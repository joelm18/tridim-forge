import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Clock, Check, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";

const PaymentPending = () => {
  return (
    <>
      <Helmet>
        <title>Pagamento em Análise | Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />

        <main className="flex-1 flex items-center justify-center pt-24 pb-16 px-4 relative overflow-hidden">
          {/* Fundo Amarelo Sutil */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-yellow-500/10 rounded-full blur-3xl -z-10" />

          <div className="max-w-2xl w-full text-center space-y-8">
            
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full animate-pulse" />
              <div className="relative bg-card border border-border p-6 rounded-2xl shadow-xl">
                <Clock className="w-16 h-16 text-yellow-500" />
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
                Pagamento em <span className="text-yellow-500">Análise</span>
              </h1>
              
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                Estamos aguardando a confirmação do pagamento. Assim que for aprovado, você receberá um e-mail e iniciaremos a produção.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/">
                <Button variant="hero" size="lg">
                  <Check className="w-4 h-4 mr-2" />
                  Entendido
                </Button>
              </Link>
              
              <Link to="/produtos">
                <Button variant="ghost" size="lg">
                  Ver mais produtos
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PaymentPending;