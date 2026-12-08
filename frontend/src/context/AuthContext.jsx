import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel_auth';

// Maps a user role to its default landing route after sign-in or unauthorized redirect.
export function homeFor(role) {
  return role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels';
}

// Reads persisted auth state synchronously on initial load so ProtectedRoute avoids redirect flicker.
function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || parsed.customer?.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  // Stores token, customer profile, and derived role in React state and localStorage.
  function login(data) {
    const nextAuth = {
      customer: data.customer || null,
      token: data.token || null,
      role: data.role || data.customer?.role || 'customer',
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  }

  // Clears session state and localStorage on sign-out.
  function logout() {
    const empty = { customer: null, token: null, role: null };
    setAuth(empty);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for components and pages to read auth state and actions.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
