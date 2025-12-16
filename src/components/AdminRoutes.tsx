import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export const AdminRoute = () => {
  const { user, loading } = useAuth();

  // 1. Enquanto o AuthContext verifica o LocalStorage, mostramos um carregando
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  // 2. Se terminou de carregar e não tem usuário ou não é admin, tchau!
  if (!user || !user.isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  // 3. Se passou, renderiza a rota filha (Outlet)
  return <Outlet />;
};