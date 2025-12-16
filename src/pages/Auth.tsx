import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Printer, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api'; // <--- USANDO O HELPER (IMPORTANTE)

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  // Dados do formulário
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password || (!isLogin && !name)) {
      toast.error('Por favor, preencha todos os campos');
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      
      // 1. AQUI MUDAMOS PARA USAR O 'api' HELPER
      // Isso pega o IP automaticamente do arquivo api.ts
      const response = await api(endpoint, {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro na solicitação');
      }

      if (isLogin) {
        // 2. AQUI A LÓGICA DE ADMIN QUE FALTAVA
        login(data.token, data.user);
        
        toast.success(`Bem-vindo, ${data.user.name}!`);

        // Se for admin, vai pro painel. Se não, vai pra loja.
        if (data.user.isAdmin) {
            navigate('/admin');
        } else {
            navigate('/');
        }

      } else {
        toast.success('Conta criada com sucesso! Faça login.');
        setIsLogin(true);
        setPassword('');
      }

    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{isLogin ? 'Entrar' : 'Criar Conta'} - Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center p-4 pt-24 md:pt-4 relative overflow-hidden">
        
        {/* Efeito de Fundo 3D Sutil */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
            <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
          {/* Logo */}
          <Link to="/" className="flex flex-col items-center justify-center gap-2 mb-8 hover:scale-105 transition-transform">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <Printer className="w-8 h-8 text-white" />
            </div>
            <span className="font-display text-3xl font-bold tracking-tight">Tridim</span>
          </Link>

          {/* Card */}
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-bold">
                {isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta'}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm">
                {isLogin
                  ? 'Digite suas credenciais para acessar'
                  : 'Junte-se à revolução da impressão 3D'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    type="text"
                    placeholder="Seu nome completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 h-12 bg-background/50 border-white/10 focus:border-primary/50 transition-all"
                    disabled={isLoading}
                  />
                </div>
              )}

              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  type="email"
                  placeholder="Seu e-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 bg-background/50 border-white/10 focus:border-primary/50 transition-all"
                  disabled={isLoading}
                />
              </div>

              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  type="password"
                  placeholder="Sua senha secreta"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 bg-background/50 border-white/10 focus:border-primary/50 transition-all"
                  disabled={isLoading}
                />
              </div>

              {isLogin && (
                <div className="text-right">
                  <button type="button" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                    Esqueceu a senha?
                  </button>
                </div>
              )}

              <Button 
                type="submit" 
                variant="hero" 
                size="lg" 
                className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Processando...
                    </>
                ) : (
                    <>
                        {isLogin ? 'Entrar na Conta' : 'Cadastrar Grátis'}
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                )}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="text-muted-foreground text-sm">
                {isLogin ? 'Ainda não tem conta?' : 'Já possui cadastro?'}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary hover:text-primary/80 ml-2 font-semibold transition-colors"
                >
                  {isLogin ? 'Criar agora' : 'Fazer login'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Auth;