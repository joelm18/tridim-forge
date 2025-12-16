// Define a URL base (pode vir do .env ou usar 74.163.240.147)
export const API_URL = import.meta.env.VITE_API_URL || 'http://74.163.240.147:3000';

export const api = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('@Tridim:token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
};