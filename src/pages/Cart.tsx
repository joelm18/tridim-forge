import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Minus, Plus, Trash2, ArrowRight, Truck, Package } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

export const Cart = () => {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  const navigate = useNavigate();
  const [zipCode, setZipCode] = useState('');
  const [shippingCost, setShippingCost] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // --- CÁLCULO SEGURO DO TOTAL ---
  // Blindagem: Converte tudo para número e se falhar usa 0
  const subtotal = items.reduce((acc, item) => {
    const price = Number(item.price) || 0;
    const qtd = Number(item.quantity) || 1;
    return acc + (price * qtd);
  }, 0);

  const total = subtotal + (shippingCost || 0);

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    if (zipCode.length < 8) {
      toast.error('Digite um CEP válido');
      return;
    }
    
    setIsCalculating(true);
    // Simulação de cálculo de frete
    setTimeout(() => {
      const mockFrete = subtotal > 300 ? 0 : 29.90; // Frete grátis acima de 300
      setShippingCost(mockFrete);
      setIsCalculating(false);
      if (mockFrete === 0) toast.success('Frete Grátis aplicado!');
      else toast.success(`Frete calculado: R$ ${mockFrete.toFixed(2)}`);
    }, 1000);
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    navigate('/checkout');
  };

  return (
    <>
      <Helmet>
        <title>Carrinho de Compras - Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />

        <main className="flex-1 pt-32 pb-20 container mx-auto px-4">
          <h1 className="text-3xl font-display font-bold mb-8">Seu Carrinho</h1>

          {items.length === 0 ? (
            <div className="text-center py-20 bg-secondary/20 rounded-2xl border border-dashed border-border">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Seu carrinho está vazio</h2>
              <p className="text-muted-foreground mb-8">Parece que você ainda não escolheu seus modelos 3D.</p>
              <Link to="/produtos">
                <Button variant="hero" size="lg">
                  Começar a Comprar
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-12">
              
              {/* LISTA DE ITENS */}
              <div className="lg:col-span-2 space-y-6">
                {items.map((item) => {
                    // BLINDAGEM INDIVIDUAL DO ITEM
                    const safePrice = Number(item.price) || 0;

                    return (
                        <div key={item.id} className="flex gap-4 p-4 bg-card border border-border rounded-xl hover:border-primary/50 transition-colors">
                            {/* Imagem com Fallback */}
                            <div className="w-24 h-24 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border">
                            {item.image ? (
                                <img 
                                    src={item.image} 
                                    alt={item.name} 
                                    className="w-full h-full object-cover" 
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        e.currentTarget.parentElement?.classList.add('flex', 'items-center', 'justify-center');
                                        // Adiciona icone via CSS ou DOM se quiser, mas esconder já evita o ícone de imagem quebrada feio
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Package className="w-8 h-8 text-muted-foreground" />
                                </div>
                            )}
                            </div>

                            <div className="flex-1 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <div>
                                <h3 className="font-bold text-lg line-clamp-1">{item.name}</h3>
                                <p className="text-sm text-muted-foreground">PLA Premium</p>
                                </div>
                                <button 
                                onClick={() => removeItem(item.id)}
                                className="text-muted-foreground hover:text-red-500 transition-colors p-1"
                                title="Remover item"
                                >
                                <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex justify-between items-end mt-4">
                                <div className="flex items-center border border-border rounded-lg bg-secondary/30">
                                <button 
                                    className="p-2 hover:bg-secondary hover:text-primary transition-colors"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >
                                    <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
                                <button 
                                    className="p-2 hover:bg-secondary hover:text-primary transition-colors"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                >
                                    <Plus className="w-3 h-3" />
                                </button>
                                </div>
                                
                                <div className="text-right">
                                <p className="text-xs text-muted-foreground">Unit: R$ {safePrice.toFixed(2)}</p>
                                <p className="font-bold text-lg text-primary">
                                    R$ {(safePrice * item.quantity).toFixed(2)}
                                </p>
                                </div>
                            </div>
                            </div>
                        </div>
                    );
                })}
                
                <Button variant="ghost" className="text-muted-foreground hover:text-red-500" onClick={clearCart}>
                    Limpar Carrinho
                </Button>
              </div>

              {/* RESUMO DO PEDIDO */}
              <div className="lg:col-span-1">
                <div className="bg-card border border-border rounded-xl p-6 sticky top-32">
                  <h3 className="font-display font-bold text-xl mb-6">Resumo do Pedido</h3>
                  
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>R$ {subtotal.toFixed(2)}</span>
                    </div>
                    
                    <div className="pt-4 border-t border-border">
                        <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                            <Truck className="w-4 h-4 text-primary"/> Calcular Frete
                        </label>
                        <form onSubmit={handleCalculateShipping} className="flex gap-2">
                            <Input 
                                placeholder="00000-000" 
                                className="bg-background"
                                value={zipCode}
                                onChange={(e) => setZipCode(e.target.value)}
                                maxLength={9}
                            />
                            <Button type="submit" variant="outline" disabled={isCalculating}>
                                {isCalculating ? '...' : 'OK'}
                            </Button>
                        </form>
                    </div>

                    <div className="flex justify-between text-muted-foreground pt-2">
                      <span>Frete</span>
                      <span>
                        {shippingCost === null ? '--' : 
                         shippingCost === 0 ? <span className="text-green-500 font-bold">Grátis</span> : 
                         `R$ ${shippingCost.toFixed(2)}`}
                      </span>
                    </div>

                    <div className="flex justify-between text-xl font-bold pt-4 border-t border-border text-foreground">
                      <span>Total</span>
                      <span className="text-primary">R$ {total.toFixed(2)}</span>
                    </div>
                  </div>

                  <Button onClick={handleCheckout} className="w-full h-12 text-lg font-bold" variant="hero">
                    Finalizar Compra <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                  
                  <p className="text-xs text-center text-muted-foreground mt-4">
                    Pagamento seguro via Mercado Pago
                  </p>
                </div>
              </div>

            </div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Cart;