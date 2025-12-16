import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { XCircle, RefreshCw, HelpCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";

const PaymentFailure = () => {
  return (
    <>
      <Helmet>
        <title>Falha no Pagamento | Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />

        <main className="flex-1 flex items-center justify-center pt-24 pb-16 px-4 relative overflow-hidden">
          {/* Fundo Vermelho Sutil */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/10 rounded-full blur-3xl -z-10" />

          <div className="max-w-2xl w-full text-center space-y-8">
            
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full" />
              <div className="relative bg-card border border-border p-6 rounded-2xl shadow-xl">
                <XCircle className="w-16 h-16 text-red-500" />
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
                Ops! Algo deu <span className="text-red-500">errado</span>.
              </h1>
              
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                Não conseguimos processar o seu pagamento. Isso pode acontecer por saldo insuficiente, bloqueio do banco ou dados incorretos.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/checkout">
                <Button variant="hero" size="lg">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Tentar Novamente
                </Button>
              </Link>
              
              <Button variant="ghost" size="lg">
                <HelpCircle className="w-4 h-4 mr-2" />
                Falar com Suporte
              </Button>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PaymentFailure;