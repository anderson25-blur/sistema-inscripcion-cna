import { createContext, useContext, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

function clearStoredSession() {
  try {
    localStorage.removeItem('cna_token');
    localStorage.removeItem('cna_user');
  } catch {
    // La sesión en memoria seguirá siendo controlada por el proveedor.
  }
}

function readUser() {
  try {
    const raw = localStorage.getItem('cna_user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.usuario === 'string' && typeof parsed.rol === 'string') {
      return parsed;
    }
    clearStoredSession();
    return null;
  } catch {
    clearStoredSession();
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
      try {
        localStorage.setItem('cna_token', data.token);
        localStorage.setItem('cna_user', JSON.stringify(data.user));
      } catch {
        clearStoredSession();
        throw new Error('El navegador bloqueó el almacenamiento de la sesión. Habilita el almacenamiento del sitio e inténtalo nuevamente.');
      }
      setToken(data.token);
      setUser(data.user);
      return data.user;
    },
    logout() {
      clearStoredSession();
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
