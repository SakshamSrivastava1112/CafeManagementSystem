import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import InventoryDashboard from './components/InventoryDashboard';
import ClientDashboard from './components/ClientDashboard';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for saved user session
    const savedUser = localStorage.getItem('cafeUser');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        localStorage.removeItem('cafeUser');
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('cafeUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('cafeUser');
  };

  // 🎥 Video background JSX (always running behind everything)
  const VideoBackground = () => (
    <video
      className="video-bg"
      autoPlay
      loop
      muted
      playsInline
    >
      <source src="/videos/bg.mp4" type="video/mp4" />
      Your browser does not support the video tag.
    </video>
  );

  if (loading) {
    return (
      <div className="min-h-screen moving-gradient flex items-center justify-center relative">
        <VideoBackground />
        <div className="liquid-glass rounded-3xl p-8 text-center relative z-10">
          <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading CafeSync...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-container relative">
        <VideoBackground />
        <div className="relative z-10">
          <Login onLogin={handleLogin} />
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    switch (user.role) {
      case 'ADMIN':
        return <AdminDashboard user={user} onLogout={handleLogout} />;
      case 'INVENTORY_MANAGER':
        return <InventoryDashboard user={user} onLogout={handleLogout} />;
      case 'CLIENT':
      default:
        return <ClientDashboard user={user} onLogout={handleLogout} />;
    }
  };

  return (
    <div className="app-container relative">
      <VideoBackground />
      <div className="relative z-10">{renderDashboard()}</div>
    </div>
  );
}

export default App;
