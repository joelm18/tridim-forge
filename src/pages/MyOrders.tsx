import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Package, Clock, CheckCircle2, XCircle, Calendar, ArrowRight, Loader2, ShoppingBag, RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api'; // Usando nosso helper
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface Order {
  id: number;
  displayId: string;
  total: number;
  status: string;
  createdAt: string;
  paymentId: string;
  items: OrderItem[];
}

const MyOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchOrders = async () => {
      try {
        const response = await api('/orders');
        if (response.ok) {
            const data = await response.json();
            setOrders(data);
        }
      } catch (error) {
        console.error("Erro ao buscar pedidos");
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCheckStatus = async (orderId: number) => {
    setUpdatingId(orderId);
    try {
        const response = await api('/orders/check-status', {
            method: 'POST',
            body: JSON.stringify({ orderId })
        });
        
        const data = await response.json();

        if (data.status === 'approved') {
            toast.success("Pagamento confirmado! Pedido atualizado.");
            fetchOrders(); // Recarrega a lista
        } else {
            toast.info("Pagamento ainda não identificado.");
        }
    } catch (error) {
        toast.error("Erro ao verificar status.");
    } finally {
        setUpdatingId(null);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'approved': 
        return {
            text: 'Pago / Em Produção',
            className: 'text-green-600 bg-green-500/10 border-green-500/20',
            icon: <CheckCircle2 className="w-3.5 h-3.5" />
        };
      case 'pending': 
        return {
            text: 'Aguardando Pagamento',
            className: 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20',
            icon: <Clock className="w-3.5 h-3.5" />
        };
      case 'rejected': 
      case 'cancelled':
        return {
            text: 'Cancelado',
            className: 'text-red-600 bg-red-500/10 border-red-500/20',
            icon: <XCircle className="w-3.5 h-3.5" />
        };
      default: 
        return {
            text: status,
            className: 'text-muted-foreground bg-secondary',
            icon: <Package className="w-3.5 h-3.5" />
        };
    }
  };

  return (
    <>
      <Helmet><title>Meus Pedidos - Tridim</title></Helmet>
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        
        <main className="flex-1 pt-24 pb-16 container mx-auto px-4">
          <div className="flex items-center gap-4 mb-8">
             <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Package className="w-6 h-6 text-primary" />
             </div>
             <div>
                <h1 className="font-display text-3xl font-bold">Meus Pedidos</h1>
                <p className="text-muted-foreground">Acompanhe o status das suas impressões 3D</p>
             </div>
          </div>

          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary"/>
                <p className="text-muted-foreground animate-pulse">Buscando seus pedidos...</p>
             </div>
          ) : orders.length === 0 ? (
             <div className="text-center py-20 border rounded-2xl border-dashed bg-secondary/20">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">Nenhum pedido encontrado</h3>
                <Link to="/produtos">
                   <Button variant="hero">
                    Explorar Produtos <ArrowRight className="w-4 h-4 ml-2"/>
                   </Button>
                </Link>
             </div>
          ) : (
             <div className="space-y-6">
                {orders.map((order, index) => {
                   const statusConfig = getStatusConfig(order.status);
                   return (
                   <div key={order.id} className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-all shadow-sm">
                      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6 pb-6 border-b border-border/50">
                         <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Número</span>
                            <span className="font-display font-bold text-xl">#{order.displayId}</span>
                         </div>
                         
                         <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Data</span>
                            <div className="flex items-center gap-2 text-sm">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                {new Date(order.createdAt).toLocaleDateString()}
                            </div>
                         </div>

                         <div className="flex flex-col gap-1 items-start md:items-end">
                             <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Status</span>
                             <div className="flex items-center gap-2">
                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${statusConfig.className}`}>
                                   {statusConfig.icon}
                                   {statusConfig.text}
                                </div>
                                
                                {order.status === 'pending' && (
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 rounded-full"
                                        onClick={() => handleCheckStatus(order.id)}
                                        disabled={updatingId === order.id}
                                        title="Verificar Pagamento"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 ${updatingId === order.id ? 'animate-spin' : ''}`} />
                                    </Button>
                                )}
                             </div>
                         </div>
                      </div>

                      <div className="space-y-4">
                         {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-center text-sm">
                               <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-md bg-secondary/50 flex items-center justify-center overflow-hidden">
                                      {item.image ? <img src={item.image} className="w-full h-full object-cover" /> : <Package className="w-5 h-5" />}
                                  </div>
                                  <span className="font-medium">{item.quantity}x {item.name}</span>
                               </div>
                               <span className="text-muted-foreground">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                            </div>
                         ))}
                      </div>

                      <div className="flex justify-end items-center mt-6 pt-4 border-t border-border/50">
                         <div className="text-right">
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total</p>
                            <p className="font-display text-2xl font-bold text-gradient">
                               R$ {order.total.toFixed(2).replace('.', ',')}
                            </p>
                         </div>
                      </div>
                   </div>
                )})}
             </div>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
};

export default MyOrders;