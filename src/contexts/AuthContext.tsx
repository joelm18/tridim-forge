import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';

interface User {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<void>;
  signOut: () => void; // <--- ADICIONAMOS ISSO NA TIPAGEM
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('@Tridim:user');
    const token = localStorage.getItem('@Tridim:token');

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, pass: string) => {
    const res = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass }),
    });

    if (!res.ok) throw new Error('Falha no login');

    const data = await res.json();

    localStorage.setItem('@Tridim:token', data.token);
    localStorage.setItem('@Tridim:user', JSON.stringify(data.user));
    
    setUser(data.user);
  };

  // --- NOVA FUNÇÃO DE LOGOUT ---
  const signOut = () => {
    localStorage.removeItem('@Tridim:token');
    localStorage.removeItem('@Tridim:user');
    setUser(null);
    window.location.href = '/'; // Força recarregamento para limpar estados
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);