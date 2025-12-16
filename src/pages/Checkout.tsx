import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { MapPin, CreditCard, CheckCircle, Loader2, ShieldCheck, Package } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const Checkout = () => {
  const { items } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [calculatingShipping, setCalculatingShipping] = useState(false);
  const [step, setStep] = useState<'address' | 'payment'>('address');
  const [shippingCost, setShippingCost] = useState(0);
  
  // Referência para focar no número automaticamente
  const numberInputRef = useRef<HTMLInputElement>(null);
  
  const [address, setAddress] = useState({
    street: '',
    number: '',
    neighborhood: '',
    city: '',
    state: '',
    zip: ''
  });

  useEffect(() => {
    if (items.length === 0) {
      navigate('/carrinho');
    }
  }, [items, navigate]);

  const subtotal = items.reduce((acc, item) => {
    const price = Number(item.price) || 0;
    const qtd = Number(item.quantity) || 1;
    return acc + (price * qtd);
  }, 0);

  const total = subtotal + shippingCost;

  // --- NOVA FUNÇÃO MÁGICA DE CEP ---
  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;

    // 1. Remove tudo que não é número
    value = value.replace(/\D/g, "");

    // 2. Limita a 8 caracteres
    if (value.length > 8) value = value.slice(0, 8);

    // 3. Aplica a Máscara (00000-000)
    let formattedCep = value;
    if (value.length > 5) {
      formattedCep = value.replace(/^(\d{5})(\d)/, "$1-$2");
    }

    // Atualiza o estado com a máscara
    setAddress(prev => ({ ...prev, zip: formattedCep }));

    // 4. Se tiver 8 números, busca no ViaCEP
    if (value.length === 8) {
      setCalculatingShipping(true); // Usa o loading visualmente
      try {
        const response = await fetch(`https://viacep.com.br/ws/${value}/json/`);
        const data = await response.json();

        if (data.erro) {
          toast.error("CEP não encontrado.");
          setCalculatingShipping(false);
          return;
        }

        // Preenche os campos automaticamente
        setAddress(prev => ({
          ...prev,
          zip: formattedCep,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf
        }));

        toast.success("Endereço localizado!");
        
        // Foca no campo "Número" para o usuário continuar digitando
        setTimeout(() => numberInputRef.current?.focus(), 100);

      } catch (error) {
        toast.error("Erro ao buscar CEP. Preencha manualmente.");
      } finally {
        setCalculatingShipping(false);
      }
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.street || !address.number || !address.zip) {
      toast.error("Preencha todos os campos do endereço");
      return;
    }

    setCalculatingShipping(true);
    try {
        // Envia apenas os números do CEP para o backend calcular o frete
        const cleanCep = address.zip.replace(/\D/g, "");

        const res = await api('/calculate-shipping', {
            method: 'POST',
            body: JSON.stringify({ 
                cep: cleanCep, 
                items: items 
            })
        });
        
        const data = await res.json();
        
        if (data.price !== undefined) {
            setShippingCost(Number(data.price));
            toast.success(data.isFreeShipping ? "Frete Grátis Aplicado!" : "Frete calculado com sucesso");
            setStep('payment');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            toast.error("Erro ao calcular frete");
        }
    } catch (error) {
        console.error(error);
        toast.error("Erro de conexão ao calcular frete");
    } finally {
        setCalculatingShipping(false);
    }
  };

  const handleCreateOrder = async () => {
    setLoading(true);
    try {
      const response = await api('/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map(item => ({
            id: item.id,
            name: item.name,
            price: Number(item.price) || 0,
            quantity: Number(item.quantity) || 1,
            image: item.image
          })),
          shippingCost,
          address 
        })
      });

      if (!response.ok) throw new Error('Falha ao criar pedido');
      const data = await response.json();

      if (data.init_point) {
        window.location.href = data.init_point;
      } else {
        toast.error("Erro ao conectar com Mercado Pago");
      }

    } catch (error) {
      console.error(error);
      toast.error("Erro ao processar checkout. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Finalizar Compra - Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />

        <main className="flex-1 pt-32 pb-20 container mx-auto px-4">
          
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-display font-bold mb-4">Finalizar Pedido</h1>
            <div className="flex items-center justify-center gap-4 text-sm font-medium text-muted-foreground">
              <span className={`flex items-center gap-2 ${step === 'address' ? 'text-primary' : ''}`}>
                <MapPin className="w-4 h-4" /> Endereço
              </span>
              <span className="w-8 h-[1px] bg-border" />
              <span className={`flex items-center gap-2 ${step === 'payment' ? 'text-primary' : ''}`}>
                <CreditCard className="w-4 h-4" /> Pagamento
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            
            {/* COLUNA ESQUERDA */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Etapa 1: Endereço */}
              {step === 'address' && (
                <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-left-4">
                  <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" /> Endereço de Entrega
                  </h2>
                  
                  <form id="address-form" onSubmit={handleAddressSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-1.5 block">CEP</label>
                      <div className="relative">
                        <Input 
                            placeholder="00000-000" 
                            value={address.zip}
                            onChange={handleCepChange} // <--- AQUI ESTÁ A MÁGICA
                            maxLength={9}
                            className={calculatingShipping ? "opacity-50" : ""}
                        />
                        {calculatingShipping && (
                            <div className="absolute right-3 top-2.5">
                                <Loader2 className="w-5 h-5 animate-spin text-primary"/>
                            </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-1.5 block">Rua</label>
                      <Input 
                        placeholder="Nome da rua" 
                        value={address.street}
                        onChange={e => setAddress({...address, street: e.target.value})}
                        readOnly={!!address.street} // Opcional: Bloqueia edição se veio do ViaCEP
                        className={address.street ? "bg-secondary/20" : ""}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Número</label>
                      <Input 
                        ref={numberInputRef} // Referência para focar aqui automaticamente
                        placeholder="123" 
                        value={address.number}
                        onChange={e => setAddress({...address, number: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Bairro</label>
                      <Input 
                        placeholder="Bairro" 
                        value={address.neighborhood}
                        onChange={e => setAddress({...address, neighborhood: e.target.value})}
                        readOnly={!!address.neighborhood}
                        className={address.neighborhood ? "bg-secondary/20" : ""}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Cidade</label>
                      <Input 
                        placeholder="Cidade" 
                        value={address.city}
                        onChange={e => setAddress({...address, city: e.target.value})}
                        readOnly={!!address.city}
                        className={address.city ? "bg-secondary/20" : ""}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Estado</label>
                      <Input 
                        placeholder="UF" 
                        value={address.state}
                        onChange={e => setAddress({...address, state: e.target.value})}
                        maxLength={2}
                        readOnly={!!address.state}
                        className={address.state ? "bg-secondary/20" : ""}
                      />
                    </div>

                    <div className="md:col-span-2 pt-4">
                      <Button type="submit" variant="hero" className="w-full h-12" disabled={calculatingShipping}>
                        {calculatingShipping ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Calculando...</>
                        ) : (
                            "Confirmar Endereço e Frete"
                        )}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Etapa 2: Pagamento */}
              {step === 'payment' && (
                <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-right-4">
                   <div className="flex justify-between items-center mb-6">
                      <h2 className="font-bold text-xl flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-primary" /> Pagamento
                      </h2>
                      <Button variant="ghost" size="sm" onClick={() => setStep('address')}>Alterar Endereço</Button>
                   </div>

                   <div className="bg-secondary/20 p-4 rounded-lg border border-border mb-6">
                      <p className="text-sm text-muted-foreground mb-2">Endereço de entrega:</p>
                      <p className="font-medium">{address.street}, {address.number} - {address.neighborhood}</p>
                      <p className="text-sm text-muted-foreground">{address.city}/{address.state} - {address.zip}</p>
                   </div>

                   <div className="space-y-4">
                      <div className="border border-primary/20 bg-primary/5 p-4 rounded-lg flex items-center gap-4 cursor-pointer hover:bg-primary/10 transition-colors">
                          <img src="https://logospng.org/download/mercado-pago/logo-mercado-pago-icone-1024.png" className="w-8 h-8 object-contain" alt="Mercado Pago" />
                          <div>
                              <p className="font-bold">Mercado Pago</p>
                              <p className="text-xs text-muted-foreground">Pix (Aprovação Imediata), Cartão e Boleto</p>
                          </div>
                          <CheckCircle className="w-5 h-5 text-primary ml-auto" />
                      </div>
                   </div>

                   <Button 
                      onClick={handleCreateOrder} 
                      disabled={loading}
                      className="w-full h-14 text-lg font-bold mt-6 shadow-lg shadow-green-500/20 hover:shadow-green-500/40 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {loading ? <Loader2 className="animate-spin w-5 h-5"/> : `Pagar R$ ${total.toFixed(2)}`}
                   </Button>

                   <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3 h-3"/> Ambiente Criptografado
                   </p>
                </div>
              )}
            </div>

            {/* COLUNA DIREITA: Resumo */}
            <div className="lg:col-span-1">
               <div className="bg-card border border-border rounded-xl p-6 sticky top-32">
                  <h3 className="font-bold text-lg mb-4">Resumo da Compra</h3>
                  
                  <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                     {items.map(item => {
                         const safeItemPrice = Number(item.price) || 0;
                         return (
                            <div key={item.id} className="flex gap-3 text-sm">
                                <div className="w-12 h-12 bg-secondary rounded overflow-hidden shrink-0 border border-border">
                                   {item.image ? (
                                       <img src={item.image} className="w-full h-full object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
                                   ) : (
                                       <Package className="w-full h-full p-2 text-muted-foreground"/>
                                   )}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium line-clamp-1">{item.name}</p>
                                    <p className="text-muted-foreground">{item.quantity}x R$ {safeItemPrice.toFixed(2)}</p>
                                </div>
                            </div>
                         );
                     })}
                  </div>

                  <div className="space-y-2 pt-4 border-t border-border text-sm">
                      <div className="flex justify-between text-muted-foreground">
                          <span>Subtotal</span>
                          <span>R$ {subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                          <span>Frete</span>
                          <span>
                              {step === 'address' ? '--' : 
                               shippingCost === 0 ? <span className="text-green-500 font-bold">Grátis</span> : `R$ ${shippingCost.toFixed(2)}`
                              }
                          </span>
                      </div>
                      <div className="flex justify-between font-bold text-lg text-foreground pt-2 border-t border-border mt-2">
                          <span>Total</span>
                          <span className="text-primary">R$ {step === 'address' ? subtotal.toFixed(2) : total.toFixed(2)}</span>
                      </div>
                  </div>
               </div>
            </div>

          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Checkout;