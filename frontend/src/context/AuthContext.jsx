import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const isTokenValid = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const payload = JSON.parse(atob(padded));
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return Boolean(payload.id);
  } catch {
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem('token');
    if (isTokenValid(token)) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return true;
    }
    if (token) {
      localStorage.removeItem('token');
    }
    return false;
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (isTokenValid(token)) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else if (token) {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setIsAuthenticated(false);
    }

    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const requestUrl = error.config?.url || '';
        const isAuthEndpoint =
          requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');

        if (error.response && error.response.status === 401 && !isAuthEndpoint) {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
          setIsAuthenticated(false);
        }
        return Promise.reject(error);
      }
    );

    const handleStorageChange = (event) => {
      if (event.key === 'token') {
        const valid = isTokenValid(event.newValue);
        setIsAuthenticated(valid);
        if (valid) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${event.newValue}`;
        } else {
          delete axios.defaults.headers.common['Authorization'];
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = (token) => {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};