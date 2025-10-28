# 🦉 Career Counselor Chatbot

This is a full-stack chatbot for Pakistani students, providing career guidance using the Groq API (Llama 3.1) and a React frontend.

## 🚀 How to Run

This project is in two parts: the `backend` (FastAPI) and the `frontend` (React). You will need to run both at the same time.

### 1. Backend Setup (FastAPI)

1.  **Navigate to the backend:**
    ```bash
    cd backend
    ```
2.  **Create a virtual environment:**
    ```bash
    python -m venv venv
    source venv/bin/activate  # (or .\venv\Scripts\activate on Windows)
    ```
3.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```
4.  **Set up environment variables:**
    * Rename `.env.example` to `.env`.
    * Add your `GROQ_API_KEY`.
    * Download your `serviceAccountKey.json` from Firebase and add the file path to `FIREBASE_KEY_PATH`.
5.  **Set up Firebase Index:**
    * The first time you run the app, the backend terminal will give you a **Firebase link** to create a database index.
    * Click this link and create the index. Wait for it to finish building (5-10 min).
6.  **Run the backend server:**
    ```bash
    uvicorn main:app --reload
    ```
    Your backend will be running at `http://localhost:8000`.

### 2. Frontend Setup (React)

1.  **Open a new terminal.**
2.  **Navigate to the frontend:**
    ```bash
    cd frontend
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    ```
4.  **Run the frontend server:**
    ```bash
    npm start  # (or npm run dev if you use Vite)
    ```
    Your frontend will open at `http://localhost:3000`.