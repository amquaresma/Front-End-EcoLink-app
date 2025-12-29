import React, { createContext, useState, useContext, useEffect } from 'react';
import { apiRequest } from '../utils/queryClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Tipo de dados do usuário
const userExample = {
  id: 0,
  name: '',
  email: '',
  userType: '',
  verified: false,
  ecoCoins: 0,
  reputation: 0,
  profileImage: ''
};

// Criação do contexto de autenticação
const AuthContext = createContext({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  checkAuth: async () => {},
});

// Provider do contexto de autenticação
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verificar autenticação ao iniciar
  useEffect(() => {
    checkAuth();
  }, []);

  // Função para verificar se o usuário está autenticado
  const checkAuth = async () => {
    setIsLoading(true);
    try {
      // Tentar obter o token de autenticação
      const token = await AsyncStorage.getItem('@auth_token');
      
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      
      // Buscar dados do usuário
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        // Token inválido, limpar autenticação
        await AsyncStorage.removeItem('@auth_token');
        setUser(null);
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Função de login
  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const data = await apiRequest('POST', '/api/auth/login', { email, password });
      
      // Salvar token e dados do usuário
      await AsyncStorage.setItem('@auth_token', data.token);
      setUser(data.user);
      
      return data.user;
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Função de registro
  const register = async (userData) => {
    setIsLoading(true);
    try {
      const data = await apiRequest('POST', '/api/auth/register', userData);
      
      // Salvar token e dados do usuário
      await AsyncStorage.setItem('@auth_token', data.token);
      setUser(data.user);
      
      return data.user;
    } catch (error) {
      console.error('Erro ao registrar:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Função de logout
  const logout = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.removeItem('@auth_token');
      setUser(null);
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Valor do contexto
  const contextValue = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    checkAuth
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook para acessar o contexto de autenticação
export function useAuth() {
  return useContext(AuthContext);
}