import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ProfileModal from './components/ProfileModal';
import './App.css';

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [profileOpen, setProfileOpen] =useState(false);
  const [profile, setProfile] = useState(JSON.parse(localStorage.getItem('profile') || '{}'));

  const [chats, setChats] = useState([]); 
  const [currentChatIndex, setCurrentChatIndex] = useState(0);

  // --- THIS IS THE FIX ---
  // 1. Read the saved state from localStorage. Default to 'true' (open) if nothing is saved.
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const savedState = localStorage.getItem('sidebarOpen');
    return savedState ? JSON.parse(savedState) : true;
  });

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // 2. Add a new useEffect to SAVE the sidebar state whenever it changes
  useEffect(() => {
    localStorage.setItem('sidebarOpen', JSON.stringify(isSidebarOpen));
  }, [isSidebarOpen]);
  // --- END OF FIX ---


  // This useEffect (for fetching history) is correct
  useEffect(() => {
    if (profile.name) {
      fetch(`http://localhost:8000/history/${profile.name}`)
        .then(res => res.json())
        .then(data_from_db => {
          const newChats = [{ title: "New Chat", messages: [] }];
          if (data_from_db && data_from_db.length > 0) {
            newChats.push(...data_from_db);
          }
          setChats(newChats);
          setCurrentChatIndex(0);
        })
        .catch(err => {
          console.error("Failed to fetch history:", err);
          setChats([{ title: "New Chat", messages: [] }]);
          setCurrentChatIndex(0);
        });
    } else {
      setChats([{ title: "Welcome Chat", messages: [] }]);
      setCurrentChatIndex(0);
    }
  }, [profile.name]);

  const handleProfileClose = () => {
    const p = JSON.parse(localStorage.getItem('profile') || '{}');
    setProfile(p);
    setProfileOpen(false);
  };

  const handleNewChat = () => {
    const newChat = { title: "New Chat", messages: [] };
    const newChats = [newChat, ...chats];
    setChats(newChats);
    setCurrentChatIndex(0);
  };

  const handleSelectChat = (index) => setCurrentChatIndex(index);

  const handleDeleteChat = (index) => {
    const newChats = chats.filter((_, i) => i !== index);
    setChats(newChats);
    
    if (currentChatIndex === index) setCurrentChatIndex(0);
    else if (currentChatIndex > index) setCurrentChatIndex(currentChatIndex - 1);
    
    if (newChats.length === 0) {
      setChats([{ title: "New Chat", messages: [] }]);
      setCurrentChatIndex(0);
    }
  };

  const handleClearChats = () => {
    setChats([{ title: "New Chat", messages: [] }]);
    setCurrentChatIndex(0);
  };

  const handleUpdateMessages = (newMessages) => {
    const newChats = chats.map((chat, index) => {
      if (index === currentChatIndex) {
        let newTitle = chat.title;
        if (
          newMessages.length > 0 &&
          newMessages[0].from === "user" &&
          chat.title === "New Chat"
        ) {
          const firstMessage = newMessages[0].text;
          newTitle = firstMessage.slice(0, 25) + (firstMessage.length > 25 ? "..." : "");
        }
        return { ...chat, title: newTitle, messages: newMessages };
      }
      return chat;
    });
    setChats(newChats);
  };

  const handleSignOut = () => {
    localStorage.removeItem('profile');
    setProfile({});
    alert('Profile signed out successfully!');
  };

  return (
    <div className="app-container">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)} // This now saves its state
        
        onOpenProfile={() => setProfileOpen(true)}
        theme={theme}
        setTheme={setTheme}
        profile={profile}
        chats={chats}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onClearChat={handleClearChats}
        onSignOut={handleSignOut}
      />
      <div className="main-area">
        <Header 
          onOpenSidebar={() => setIsSidebarOpen(true)} // This now saves its state
          isOpen={isSidebarOpen}
        />
        {chats.length > 0 && chats[currentChatIndex] ? (
          <ChatWindow
            key={currentChatIndex}
            userName={profile.name || 'Guest'}
            messages={chats[currentChatIndex].messages}
            onUpdateMessages={handleUpdateMessages}
          />
        ) : (
          <div className="empty-chat">
            {profile.name ? "Start a new chat!" : "Please set your profile to begin."}
          </div>
        )}
      </div>
      {profileOpen && <ProfileModal onClose={handleProfileClose} />}
    </div>
  );
}