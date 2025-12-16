import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { CheckCircle2, Home, ShoppingBag, Printer, Loader2 } from "lucide-react"; // Adicionei Loader2
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useEffect, useState } from "react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("payment_id");
  const { clearCart } = useCart();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifyOrder = async () => {
      if (!paymentId) {
        setIsVerifying(false);
        return;
      }

      const token = localStorage.getItem('@Tridim:token');
      try {
        // Chama nosso backend para validar no Mercado Pago e atualizar o banco
        await fetch('http://74.163.240.147:3000/orders/verify', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ paymentId })
        });
        
        // Limpa o carrinho local apenas se der sucesso
        clearCart();
      } catch (error) {
        console.error("Erro ao verificar pedido", error);
      } finally {
        // Encerra o loading independente do resultado
        setIsVerifying(false);
      }
    };

    // Pequeno delay proposital para o usuário ver a animação de "Processando"
    // senão é muito rápido e parece bug
    setTimeout(() => {
        verifyOrder();
    }, 1500);
    
  }, [paymentId]);

  return (
    <>
      <Helmet>
        <title>{isVerifying ? "Processando..." : "Pedido Confirmado!"} | Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />

        <main className="flex-1 flex items-center justify-center pt-24 pb-16 px-4 relative overflow-hidden">
          {/* Fundo Condicional */}
          {!isVerifying && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl -z-10 animate-in fade-in duration-1000" />
          )}

          <div className="max-w-2xl w-full text-center space-y-8">
            
            {/* Ícone Animado Condicional */}
            <div className="relative inline-block">
              {isVerifying ? (
                 // --- ESTADO CARREGANDO ---
                 <div className="relative bg-card border border-border p-8 rounded-full shadow-xl">
                    <Loader2 className="w-16 h-16 text-primary animate-spin" />
                 </div>
              ) : (
                 // --- ESTADO SUCESSO ---
                 <>
                    <div className="absolute inset-0 bg-green-500/20 blur-xl rounded-full animate-pulse" />
                    <div className="relative bg-card border border-border p-6 rounded-2xl shadow-xl animate-in zoom-in duration-300">
                        <Printer className="w-16 h-16 text-green-500 animate-bounce" />
                        <div className="absolute -bottom-2 -right-2 bg-background p-1.5 rounded-full border border-border">
                        <CheckCircle2 className="w-6 h-6 text-green-500 fill-green-500/20" />
                        </div>
                    </div>
                 </>
              )}
            </div>

            {/* Texto Principal Condicional */}
            <div className="space-y-4">
              <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight">
                {isVerifying ? (
                    "Confirmando..."
                ) : (
                    <>Pedido <span className="text-green-500">Confirmado!</span></>
                )}
              </h1>
              
              <h2 className="text-xl text-muted-foreground">
                {isVerifying 
                    ? "Estamos validando seu pagamento junto ao banco."
                    : "Sua impressão 3D vai começar em breve."
                }
              </h2>
              
              {paymentId && !isVerifying && (
                <div className="inline-block bg-secondary/50 px-4 py-2 rounded-lg border border-border animate-in fade-in slide-in-from-bottom-4">
                  <code className="text-sm text-muted-foreground">ID do Pedido: {paymentId}</code>
                </div>
              )}
              
              {!isVerifying && (
                  <p className="text-muted-foreground max-w-md mx-auto animate-in fade-in slide-in-from-bottom-5">
                    Enviamos os detalhes da compra para o seu e-mail. Obrigado por escolher a Tridim!
                  </p>
              )}
            </div>

            {/* Botões (Só aparecem depois de carregar) */}
            {!isVerifying && (
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 animate-in fade-in slide-in-from-bottom-6">
                <Link to="/">
                    <Button variant="hero" size="lg">
                    <Home className="w-4 h-4 mr-2" />
                    Voltar ao Início
                    </Button>
                </Link>
                
                <Link to="/produtos">
                    <Button variant="outline" size="lg">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Continuar Comprando
                    </Button>
                </Link>
                </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PaymentSuccess;