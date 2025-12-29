import { QueryClient } from '@tanstack/react-query';

// Configuração do cliente para consultas à API
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutos
    },
  },
});

// Função auxiliar para verificar respostas da API
async function throwIfResNotOk(res) {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: 'Erro desconhecido' }));
    throw new Error(errorData.message || `Erro ${res.status}: ${res.statusText}`);
  }
  return res;
}

// Função para fazer requisições à API
export async function apiRequest(method, endpoint, data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const res = await fetch(endpoint, options);
  await throwIfResNotOk(res);
  
  return res.json();
}

// Função para criar funções de consulta baseadas em endpoints
export const getQueryFn = (options = { on401: 'throw' }) => {
  return async ({ queryKey }) => {
    const [endpoint] = queryKey;
    
    try {
      const res = await fetch(endpoint);
      
      if (res.status === 401 && options.on401 === 'returnNull') {
        return null;
      }
      
      await throwIfResNotOk(res);
      return res.json();
    } catch (error) {
      console.error(`Erro ao buscar ${endpoint}:`, error);
      throw error;
    }
  };
};