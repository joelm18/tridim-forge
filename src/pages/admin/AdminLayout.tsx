import { useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  LogOut, 
  Loader2,
  Store
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export const AdminLayout = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Lógica de Segurança: Chuta quem não é admin
  useEffect(() => {
    if (!loading) {
      if (!user || !user.isAdmin) {
        navigate('/'); 
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !user.isAdmin) return null;

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'Pedidos', icon: ShoppingCart, path: '/admin/pedidos' },
    { label: 'Produtos', icon: Package, path: '/admin/produtos' },
    { label: 'Usuários', icon: Users, path: '/admin/usuarios' },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6 border-b border-border">
          <h1 className="font-display font-bold text-2xl text-primary">Tridim<span className="text-foreground">Admin</span></h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link key={item.path} to={item.path}>
                <Button 
                  variant={isActive ? "secondary" : "ghost"} 
                  className={`w-full justify-start gap-3 ${isActive ? 'font-bold text-primary' : 'text-muted-foreground'}`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-2">
           <Link to="/">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Store className="w-4 h-4" />
                Ir para Loja
              </Button>
           </Link>
           <Button variant="ghost" className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={signOut}>
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
            <Outlet />
        </div>
      </main>
    </div>
  );
};