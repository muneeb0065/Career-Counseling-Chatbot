import React from "react";
import "./Sidebar.css";

export default function Sidebar({
  isOpen,         // New prop
  onClose,        // New prop
  onOpenProfile,
  theme,
  setTheme,
  profile,
  chats,
  onSelectChat,
  onNewChat,
  onClearChat,
  onDeleteChat,
  onSignOut,
}) {
  const userName = profile.name || "Guest";
  const userEducation = profile.education || "Click to set profile"; // New text

  return (
    // The class is now dynamic based on the 'isOpen' prop
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
      {/* Top section with close button */}
      <div className="sidebar-header">
        <button className="sidebar-toggle-btn" onClick={onClose}>
          {"✕"}
        </button>
      </div>

      {/* Profile Section - Now clickable! */}

      {/* Re-add "New Chat" button */}
      <button className="btn new-chat-btn" onClick={onNewChat}>
        + New Chat
      </button>

      {/* Chat History */}
      <div className="chat-history">
        <h4>History</h4>
        {chats.length === 0 ? (
          <p className="muted">No chats yet</p>
        ) : (
          <ul>
            {chats.map((chat, idx) => (
              <li key={idx} className="chat-item">
                <span onClick={() => onSelectChat(idx)}>
                  {chat.title || `Chat ${idx + 1}`}
                </span>
                <button
                  className="delete-chat"
                  onClick={() => onDeleteChat(idx)}
                >
                  🗑
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Clear All Chats */}
      {chats.length > 0 && (
        <button className="clear-btn btn" onClick={onClearChat}>
          🗑 Clear All Chats
        </button>
      )}

      {/* Bottom Controls (Theme & Sign Out) */}
      <div className="sidebar-footer">
        <div className="theme-switch">
          <label>Theme: </label>
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <button className="signout-btn btn" onClick={onSignOut}>
          Sign Out
        </button>
      </div>
    </aside>
  );
}