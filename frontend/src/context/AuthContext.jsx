import { createContext, useContext, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

function readUser() {
  try {
    const raw = localStorage.getItem('cna_user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.usuario === 'string' && typeof parsed.rol === 'string' ? parsed : null;
  } catch {
    localStorage.removeItem('cna_user');
    localStorage.removeItem('cna_token');
    return null;
  }
}

function readToken() {
  try {
    return localStorage.getItem('cna_token');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [token, setToken] = useState(readToken);

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(token && user?.usuario && user?.rol),
    async login(usuario, password) {
      const data = await authService.login(usuario, password);
      if (!data?.token || !data?.user?.usuario || !data?.user?.rol) {
        throw new Error('El servidor no devolvió una sesión válida. Contacta al administrador del sistema.');
      }
      localStorage.setItem('cna_token', data.token);
      localStorage.setItem('cna_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data.user;
    },
    logout() {
      localStorage.removeItem('cna_token');
      localStorage.removeItem('cna_user');
      setToken(null);
      setUser(null);
    },
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
