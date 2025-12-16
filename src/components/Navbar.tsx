import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  
  const { user, signOut } = useAuth(); 
  const { totalItems } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Início', path: '/' },
    { name: 'Produtos', path: '/produtos' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-background/80 backdrop-blur-md border-b border-border h-16' : 'bg-transparent h-24'
      }`}
    >
      <div className="container mx-auto px-4 h-full flex items-center justify-between">
        
        {/* --- LADO ESQUERDO: LOGO + LINKS --- */}
        <div className="flex items-center gap-12">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground font-bold text-xl group-hover:scale-105 transition-transform shadow-lg shadow-primary/20">
                T
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-foreground">
                Tridim
              </span>
            </Link>

            {/* Desktop Navigation (Agora colado ao logo) */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    location.pathname === link.path ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

        </div>

        {/* --- LADO DIREITO: AÇÕES DO USUÁRIO --- */}
        <div className="hidden md:flex items-center gap-4">
          
          {user ? (
            <div className="flex items-center gap-4 animate-in fade-in">
                <span className="text-sm font-medium text-muted-foreground">
                    Olá, <span className="text-foreground">{user.name.split(' ')[0]}</span>
                </span>
                
                {user.isAdmin && (
                   <Link to="/admin/dashboard">
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                          <LayoutDashboard className="w-4 h-4 mr-2"/> Painel
                      </Button>
                   </Link>
                )}

                <Button 
                   variant="ghost" 
                   size="icon" 
                   onClick={signOut}
                   title="Sair"
                   className="text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                >
                    <LogOut className="w-5 h-5" />
                </Button>
            </div>
          ) : (
            <Link to="/admin/login">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                    <User className="w-4 h-4"/> Login
                </Button>
            </Link>
          )}

          <div className="w-px h-6 bg-border mx-2" /> {/* Divisória Visual */}

          <Link to="/carrinho">
            <Button variant="hero" size="icon" className="relative rounded-full w-10 h-10">
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-sm animate-in zoom-in border-2 border-background">
                  {totalItems}
                </span>
              )}
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-foreground"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu (Sem alterações na lógica, apenas visual) */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-border p-4 shadow-xl animate-in slide-in-from-top-5">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-lg font-medium p-2 rounded-lg hover:bg-secondary ${
                  location.pathname === link.path ? 'text-primary bg-secondary/50' : 'text-muted-foreground'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            <div className="h-px bg-border my-2" />
            
            <Link to="/carrinho" className="flex items-center justify-between p-2 text-lg font-medium">
              Carrinho
              <div className="flex items-center gap-2">
                 <span className="text-primary font-bold">{totalItems} itens</span>
                 <ShoppingCart className="w-5 h-5" />
              </div>
            </Link>

            {user ? (
                <>
                    {user.isAdmin && (
                        <Link to="/admin/dashboard" className="p-2 text-lg font-medium flex items-center gap-2">
                            <LayoutDashboard className="w-5 h-5"/> Painel Admin
                        </Link>
                    )}
                    <button onClick={signOut} className="p-2 text-lg font-medium text-red-500 flex items-center gap-2 text-left">
                        <LogOut className="w-5 h-5"/> Sair
                    </button>
                </>
            ) : (
                <Link to="/admin/login" className="p-2 text-lg font-medium">
                    Fazer Login
                </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};