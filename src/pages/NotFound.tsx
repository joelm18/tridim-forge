import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Box, Home, MoveLeft, SearchX } from "lucide-react"; // Ícones novos
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>404 - Página não encontrada | Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        {/* Mantém a navegação para o usuário não ficar preso */}
        <Navbar />

        <main className="flex-1 flex items-center justify-center pt-24 pb-16 px-4 relative overflow-hidden">
          {/* Efeito de fundo sutil (um brilho atrás) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -z-10" />

          <div className="max-w-2xl w-full text-center space-y-8">
            
            {/* Ícone Animado */}
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
              <div className="relative bg-card border border-border p-6 rounded-2xl shadow-xl animate-bounce duration-3000">
                <Box className="w-16 h-16 text-primary" strokeWidth={1.5} />
                {/* Pequeno ícone de erro sobreposto */}
                <div className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground p-1.5 rounded-full border-4 border-background">
                  <SearchX className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Texto Principal */}
            <div className="space-y-4">
              <h1 className="font-display text-6xl md:text-8xl font-bold tracking-tighter">
                4<span className="text-primary">0</span>4
              </h1>
              
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                Ops! Essa impressão <span className="text-gradient">falhou</span>.
              </h2>
              
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                O modelo que você está procurando não existe ou foi removido da nossa plataforma.
              </p>
            </div>

            {/* Botões de Ação */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/">
                <Button variant="hero" size="lg" className="w-full sm:w-auto">
                  <Home className="w-4 h-4 mr-2" />
                  Voltar ao Início
                </Button>
              </Link>
              
              <Link to="/produtos">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <MoveLeft className="w-4 h-4 mr-2" />
                  Ver Catálogo
                </Button>
              </Link>
            </div>

            {/* Debug Info (Opcional - só aparece visualmente discreto) */}
            <div className="pt-8 opacity-50">
              <code className="text-xs bg-muted px-2 py-1 rounded border border-border">
                Route: {location.pathname}
              </code>
            </div>

          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default NotFound;