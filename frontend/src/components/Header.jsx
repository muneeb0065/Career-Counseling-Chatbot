import React from 'react';
import './Header.css';

// 1. Accept the new 'isOpen' prop
export default function Header({ onOpenSidebar, isOpen }) {
  return (
    <header className="header">
      
      {/* 2. Add a 'hidden' class if the sidebar is open */}
      <button 
        className={`sidebar-toggle-btn ${isOpen ? 'hidden' : ''}`}
        onClick={onOpenSidebar}
      >
        {"☰"}
      </button>

      <div className="logo">
        <span className="icon">🦉</span>
        <div>
          <h1>Your Career Counselor</h1>
          <p className="tagline">Friendly career guidance & roadmaps</p>
        </div>
      </div>
    </header>
  );
}