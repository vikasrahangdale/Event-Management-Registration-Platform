import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getStoredSession());
  const [loading, setLoading] = useState(false);

  const loginOrganization = async (credentials) => {
    setLoading(true);
    try {
      const nextSession = await authService.loginOrganization(credentials);
      setSession(nextSession);
      return nextSession;
    } finally {
      setLoading(false);
    }
  };

  const signupOrganization = async (payload) => {
    setLoading(true);
    try {
      const data = await authService.signupOrganization(payload);
      const nextSession = { role: data.role, token: data.token, user: data.user };
      setSession(nextSession);
      return nextSession;
    } finally {
      setLoading(false);
    }
  };

  const loginAdmin = async (credentials) => {
    setLoading(true);
    try {
      const nextSession = await authService.loginAdmin(credentials);
      setSession(nextSession);
      return nextSession;
    } finally {
      setLoading(false);
    }
  };

  const updateSessionUser = (patch) => {
    if (!session) return;
    const updated = {
      ...session,
      user: { ...session.user, ...patch },
    };
    authService.saveStoredSession(updated);
    setSession(updated);
  };

  const logout = () => {
    authService.logout();
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        role: session?.role || null,
        isAuthenticated: Boolean(session?.user),
        loading,
        loginOrganization,
        signupOrganization,
        loginAdmin,
        updateSessionUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
