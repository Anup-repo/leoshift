'use client';

import { useState, useSyncExternalStore } from 'react';

// Hardcoded credentials — only 2 executives have access
const USERS = [
  { email: 'admin@leoshift.in', password: 'LeoExec#1' },
  { email: 'exec@leoshift.in',  password: 'LeoExec#2' },
];

const SESSION_KEY = 'ls_admin_auth';

// sessionStorage never changes from outside this tab, so the listener list only
// needs to be notified by our own setSession() calls (login/logout).
let listeners = [];
function subscribeToSession(callback) {
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((l) => l !== callback);
  };
}
function getSessionSnapshot() {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
}
function getServerSessionSnapshot() {
  return false;
}
function setSession(value) {
  if (value) sessionStorage.setItem(SESSION_KEY, 'true');
  else sessionStorage.removeItem(SESSION_KEY);
  listeners.forEach((l) => l());
}

export default function AdminAuthWrapper({ children }) {
  const authed = useSyncExternalStore(subscribeToSession, getSessionSnapshot, getServerSessionSnapshot);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      const match = USERS.find(
        (u) => u.email === email.trim().toLowerCase() && u.password === password
      );
      if (match) {
        setSession(true);
      } else {
        setError('Invalid email or password.');
      }
      setLoading(false);
    }, 400); // small delay to feel real
  };

  const handleLogout = () => {
    setSession(false);
    setEmail('');
    setPassword('');
  };

  if (!authed) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-logo">
            <span className="admin-login-logo-icon">🚚</span>
            <span className="admin-login-logo-text">LeoShift</span>
          </div>
          <h2 className="admin-login-title">Executive Login</h2>
          <p className="admin-login-subtitle">Sign in to access the order dashboard</p>

          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="admin-form-group">
              <label>Email</label>
              <input
                type="email"
                className="admin-input"
                placeholder="you@leoshift.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="admin-form-group" style={{ position: 'relative' }}>
              <label>Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                className="admin-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                className="admin-pw-toggle"
                onClick={() => setShowPw((p) => !p)}
                tabIndex={-1}
              >
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>

            {error && <p className="admin-login-error">{error}</p>}

            <button type="submit" className="admin-login-btn" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <p className="admin-login-footer">Restricted access • LeoShift Internal</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="admin-logout-bar">
        <span className="admin-logout-user">⚡ Executive Dashboard</span>
        <button className="admin-logout-btn" onClick={handleLogout}>Sign Out</button>
      </div>
      {children}
    </>
  );
}
