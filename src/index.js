import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Root render setup
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {/* Video background layer */}
    <div className="video-bg-container">
      <video
        className="video-bg"
        src="/videos/bg.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
    </div>

    {/* App content layered on top */}
    <div className="app-content relative z-10">
      <App />
    </div>
  </React.StrictMode>
);

// Performance logging (optional)
reportWebVitals();
