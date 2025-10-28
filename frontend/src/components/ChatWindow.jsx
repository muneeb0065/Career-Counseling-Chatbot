import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import './ChatWindow.css';

export default function ChatWindow({ userName, messages, onUpdateMessages }) {
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(text) {
    if (!text) return;

    const newMessages = [...messages, { from: 'user', text }];
    onUpdateMessages(newMessages); 
    setTyping(true);

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: userName || 'Guest',
          message: text,
          history: messages 
        }),
      });

      if (!response.ok) {
        throw new Error('Backend request failed');
      }

      const data = await response.json();
      
      const botReply = [...newMessages, { from: 'bot', text: data.reply }];
      onUpdateMessages(botReply);

    } catch (error)
      {
      console.error('Error fetching reply:', error);
      const errorReply = [...newMessages, { 
        from: 'bot', 
        text: 'Sorry, I ran into an error. Please try again.' 
      }];
      onUpdateMessages(errorReply);
    } finally {
      setTyping(false);
    }
  }

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg-row ${m.from}`}>
            <div className="avatar">
              {/* 1. Replaced user initial with a generic icon */}
              {m.from === 'bot' ? '🦉' : '👤'}
            </div>
            <div>
              {/* 2. Conditionally render label ONLY for the bot */}
            
              <div className="label">
                {m.from === 'bot' ? 'Chatbot' : 'You'}
              </div>
              <div className="bubble">
                <ReactMarkdown>{m.text}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {typing && (
          <div className="msg-row bot">
            <div className="avatar">🦉</div>
            <div>
              <div className="label">Chatbot</div>
              <div className="bubble">
                <ReactMarkdown>...</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
        <div ref={endRef}></div>
      </div>
      <MessageInput onSend={handleSend} />
    </div>
  );
}

// This function (from our previous fix) is correct
function MessageInput({ onSend }) {
  const [text, setText] = useState('');
  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  }
  return (
    <form className="composer" onSubmit={submit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
      />
      <button type="submit" title="Send message">
        <span role="img" aria-label="send">➤</span>
      </button>
    </form>
  );
}