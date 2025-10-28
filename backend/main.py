import os
import requests
from fastapi import FastAPI, HTTPException
# NEW imports
from pydantic import BaseModel, Field
from typing import List, Optional
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import firebase_admin
from firebase_admin.firestore import Query
from firebase_admin import credentials, firestore

# ... (Load environment variables, Firebase setup, Groq setup - all same) ...
env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path)

firebase_key_path = os.getenv("FIREBASE_KEY_PATH")
if firebase_key_path:
    cred = credentials.Certificate(firebase_key_path)
    try:
        firebase_admin.initialize_app(cred)
    except ValueError:
        pass  # App already initialized
    db = firestore.client()
else:
    db = None

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("❌ GROQ_API_KEY not found in .env file")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"


# FastAPI app
app = FastAPI(title="Career Counselor Chatbot (Groq API)")

# CORS Middleware (as before)
origins = ["http://localhost:3000", "*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- UPDATED PYDANTIC MODELS ---
# We need a model for the messages in the history
class ChatMessage(BaseModel):
    # 'from' is a reserved word, so we use 'alias'
    from_role: str = Field(..., alias='from')
    text: str

# Update ChatRequest to accept the history list
class ChatRequest(BaseModel):
    user: str
    message: str
    history: Optional[List[ChatMessage]] = None


@app.get("/")
async def root():
    return {"message": "🚀 Career Counselor Chatbot (Groq API) is running!"}

# --- UPDATED /chat ENDPOINT ---
@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        # --- THIS IS THE NEW, MORE DETAILED PROMPT ---
        system_prompt = (
            "You are an expert career counselor chatbot (🦉) for Pakistani students 🇵🇰. "
            "Your advice MUST be motivational, practical, and step-by-step. "
            "\n\n"
            "**CRITICAL FORMATTING RULES:**\n"
            "1.  **Use Emojis:** Use emojis 🎯, 💡, 📚, etc., to make the advice engaging and friendly.\n"
            "2.  **Use Headings:** Always use `## Headings` to break up main topics.\n"
            "3.  **Use Lists:** Use bullet points (`*`) or numbered lists (`1.`) for steps, options, or lists.\n"
            "4.  **Use Bolding:** Use `**bold text**` for key terms and important concepts.\n\n"
            "Give a helpful, visually appealing, and well-structured answer."
        )
        # --- END OF NEW PROMPT ---

        
        # 2. Build the message list for the API
        messages_for_api = [{"role": "system", "content": system_prompt}]

        # 3. Add the previous chat history (if it exists)
        if request.history:
            for old_message in request.history:
                # Convert 'from_role' ("user" or "bot") to API role ("user" or "assistant")
                role = "assistant" if old_message.from_role == "bot" else "user"
                messages_for_api.append({"role": role, "content": old_message.text})
        
        # 4. Add the user's new message
        messages_for_api.append({"role": "user", "content": request.message})

        # Payload for Groq API
        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": messages_for_api,  # Use our new dynamic list
            "temperature": 0.7,
            "max_tokens": 512
        }
        
        # ... (rest of the function remains the same) ...
        
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }

        # Send request
        response = requests.post(GROQ_API_URL, headers=headers, json=payload)
        data = response.json()

        # Validate response
        if "choices" not in data:
            raise Exception(data)

        reply = data["choices"][0]["message"]["content"]

        # Save to Firebase (optional)
        if db:
            db.collection("chats").add({
                "user": request.user,
                "question": request.message,
                "response": reply,
                "timestamp": firestore.SERVER_TIMESTAMP
            })

        return {"reply": reply}

    except Exception as e:
        print("❌ Error:", e)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history/{user}")
async def get_history(user: str):
    # ... (This endpoint remains unchanged)
    if not db:
        raise HTTPException(status_code=500, detail="Firebase is not configured")
    
    try:
        docs = db.collection("chats") \
                 .where("user", "==", user) \
                 .order_by("timestamp", direction=Query.ASCENDING) \
                 .stream()

        history_messages = []
        for doc in docs:
            data = doc.to_dict()
            if data.get("question"):
                history_messages.append({"from": "user", "text": data["question"]})
            if data.get("response"):
                history_messages.append({"from": "bot", "text": data["response"]})

        if not history_messages:
            return []

        return [{
            "title": "Full History",
            "messages": history_messages
        }]

    except Exception as e:
        print(f"❌ Error fetching history for {user}:", e)
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {e}")