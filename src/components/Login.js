import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'CLIENT'
  });

  // Check backend connection on component mount
  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    try {
      const response = await api.getMenu();
      setBackendStatus(response.success ? 'connected' : 'disconnected');
    } catch (error) {
      setBackendStatus('disconnected');
    }
  };

  const demoCredentials = [
    { role: 'ADMIN', username: 'admin', password: 'admin123', color: 'from-red-500 to-pink-600' },
    { role: 'INVENTORY_MANAGER', username: 'inventory', password: 'inv123', color: 'from-blue-500 to-cyan-600' },
    { role: 'CLIENT', username: 'client1', password: 'client123', color: 'from-green-500 to-teal-600' }
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    const result = await api.login({ 
      username: username.trim(), 
      password: password.trim() 
    });
    
    if (result.success) {
      onLogin(result.user);
    } else {
      setError(result.error || 'Login failed. Check credentials and backend connection.');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    if (!username || !password || !registerData.name || !registerData.email || !registerData.phone) {
      setError('Please fill in all fields');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (registerData.name.length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }

    if (!registerData.email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (registerData.phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');

    const result = await api.register({
      username: username.trim(),
      password: password.trim(),
      name: registerData.name.trim(),
      email: registerData.email.trim(),
      phone: registerData.phone.trim(),
      role: registerData.role
    });

    if (result.success) {
      setError('✅ Registration successful! Please login with your new account.');
      setIsRegistering(false);
      setUsername('');
      setPassword('');
      setRegisterData({ name: '', email: '', phone: '', role: 'CLIENT' });
    } else {
      setError(result.error || 'Registration failed. Username may already exist.');
    }
    setLoading(false);
  };

  const fillDemoCredentials = (cred) => {
    setUsername(cred.username);
    setPassword(cred.password);
    setError('');
  };

  return (
    <div className="min-h-screen moving-gradient flex items-center justify-center p-4">
      <div className="liquid-glass rounded-3xl p-8 w-full max-w-md">
        {/* Backend Status */}
        <div className={`mb-4 p-3 rounded-2xl text-center text-sm font-semibold ${
          backendStatus === 'connected' 
            ? 'bg-green-500/20 text-green-200 border border-green-500/30' 
            : 'bg-red-500/20 text-red-200 border border-red-500/30'
        }`}>
          {backendStatus === 'connected' ? '✅ Backend Connected' : '❌ Backend Disconnected - Start Java Server'}
        </div>

        {/* App Header */}
        <div className="text-center mb-8 float">
          <div className="w-24 h-24 bg-white/20 rounded-3xl shadow-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/30">
            <span className="text-4xl">☕</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-2">CafeSync</h1>
          <p className="text-white/80 text-lg">Premium Cafe Management</p>
        </div>

        {/* Login Form */}
        <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="👤 Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:scale-105 transition-transform"
              required
            />
            
            <input
              type="password"
              placeholder="🔒 Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:scale-105 transition-transform"
              required
            />

            {isRegistering && (
              <>
                <input
                  type="text"
                  placeholder="📛 Full Name"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                  className="w-full px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:scale-105 transition-transform"
                  required
                />
                <input
                  type="email"
                  placeholder="📧 Email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                  className="w-full px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:scale-105 transition-transform"
                  required
                />
                <input
                  type="tel"
                  placeholder="📞 Phone"
                  value={registerData.phone}
                  onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                  className="w-full px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:scale-105 transition-transform"
                  required
                />
                <select
                  value={registerData.role}
                  onChange={(e) => setRegisterData({...registerData, role: e.target.value})}
                  className="w-full px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <option value="CLIENT" className="text-gray-800">👤 Client</option>
                  <option value="INVENTORY_MANAGER" className="text-gray-800">📦 Inventory Manager</option>
                </select>
              </>
            )}
          </div>

          {error && (
            <div className={`p-4 rounded-2xl text-center font-semibold ${
              error.includes('✅') 
                ? 'bg-green-500/20 text-green-200 border border-green-500/30' 
                : 'bg-red-500/20 text-red-200 border border-red-500/30'
            }`}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || backendStatus !== 'connected'}
            className="w-full py-4 bg-white/30 hover:bg-white/40 text-white rounded-2xl font-semibold backdrop-blur-sm border border-white/30 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                Processing...
              </span>
            ) : (
              isRegistering ? '🚀 Create Account' : '🔑 Sign In'
            )}
          </button>
        </form>

        {/* Toggle Register/Login */}
        <div className="text-center mt-6">
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}
            className="text-white/80 hover:text-white text-sm font-medium border border-white/30 rounded-2xl px-4 py-2 hover:bg-white/10 transition-colors"
          >
            {isRegistering ? '← Back to Login' : '📝 Create New Account'}
          </button>
        </div>

        {/* Demo Credentials */}
        <div className="mt-8">
          <p className="text-white/60 text-center text-sm mb-3">Quick Login:</p>
          <div className="grid grid-cols-1 gap-2">
            {demoCredentials.map((cred, index) => (
              <button
                key={index}
                onClick={() => fillDemoCredentials(cred)}
                disabled={backendStatus !== 'connected'}
                className={`w-full py-3 bg-gradient-to-r ${cred.color} text-white rounded-2xl text-sm font-semibold opacity-90 hover:opacity-100 hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {cred.role} → {cred.username}
              </button>
            ))}
          </div>
        </div>

        {/* Connection Help */}
        {backendStatus !== 'connected' && (
          <div className="mt-6 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-2xl">
            <p className="text-yellow-200 text-sm text-center">
              💡 Make sure Java backend is running on port 8080
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;