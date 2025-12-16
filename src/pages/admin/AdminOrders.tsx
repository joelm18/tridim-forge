import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { 
  Package, Truck, CheckCircle, Clock, Printer, 
  Wrench, FileDown, ChevronDown, ChevronUp, Search 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
  image: string;
  productId: string; // Para buscar o STL se precisar
}

interface User {
  name: string;
  email: string;
}

interface Order {
  id: number;
  displayId: string;
  total: number;
  status: string;
  createdAt: string;
  user: User;
  items: OrderItem[];
}

// Mapa de Status para Cores e Ícones
const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  pending:    { label: 'Pendente',   color: 'bg-yellow-500/10 text-yellow-500', icon: Clock },
  approved:   { label: 'A Fazer',    color: 'bg-green-500/10 text-green-500',   icon: CheckCircle },
  production: { label: 'Imprimindo', color: 'bg-blue-500/10 text-blue-500',     icon: Printer },
  finishing:  { label: 'Acabamento', color: 'bg-purple-500/10 text-purple-500', icon: Wrench },
  ready:      { label: 'Embalado',   color: 'bg-orange-500/10 text-orange-500', icon: Package },
  shipped:    { label: 'Enviado',    color: 'bg-gray-500/10 text-gray-500',     icon: Truck },
  delivered:  { label: 'Entregue',   color: 'bg-primary/10 text-primary',       icon: CheckCircle },
};

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  const fetchOrders = () => {
    setLoading(true);
    api('/admin/orders')
      .then(res => res.json())
      .then(data => {
          setOrders(data);
          setLoading(false);
      })
      .catch(() => {
          toast.error("Erro ao carregar pedidos");
          setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    // Atualização Otimista (Muda na tela antes de confirmar no banco)
    const oldOrders = [...orders];
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

    try {
        await api(`/admin/orders/${orderId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: newStatus })
        });
        toast.success(`Status atualizado para: ${STATUS_MAP[newStatus]?.label}`);
    } catch {
        toast.error("Erro ao atualizar status");
        setOrders(oldOrders); // Reverte se der erro
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-3xl font-bold">Gerenciar Pedidos</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/30 px-3 py-1 rounded-full border border-border">
            <Package className="w-4 h-4" />
            Total: {orders.length} pedidos
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Pedido</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status / Ação</th>
                <th className="px-6 py-4 text-right">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Carregando pedidos...</td></tr>
              ) : orders.map((order) => {
                const StatusIcon = STATUS_MAP[order.status]?.icon || Package;
                
                return (
                <>
                  <tr key={order.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-primary">
                        #{order.displayId || order.id}
                    </td>
                    
                    <td className="px-6 py-4">
                        <div className="flex flex-col">
                            <span className="font-medium">{order.user?.name || 'Visitante'}</span>
                            <span className="text-xs text-muted-foreground">{order.user?.email}</span>
                        </div>
                    </td>

                    <td className="px-6 py-4 text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                        <span className="text-xs block">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </td>

                    <td className="px-6 py-4 font-bold">
                        R$ {order.total.toFixed(2)}
                    </td>

                    <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                            {/* Seletor de Status */}
                            <Select 
                                defaultValue={order.status} 
                                onValueChange={(val) => handleStatusChange(order.id, val)}
                            >
                                <SelectTrigger className={`w-[140px] h-8 text-xs font-bold border-0 ${STATUS_MAP[order.status]?.color || 'bg-secondary'}`}>
                                    <div className="flex items-center gap-2">
                                        <StatusIcon className="w-3.5 h-3.5" />
                                        <SelectValue />
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="approved">A Fazer</SelectItem>
                                    <SelectItem value="production">Imprimindo</SelectItem>
                                    <SelectItem value="finishing">Acabamento</SelectItem>
                                    <SelectItem value="ready">Embalado</SelectItem>
                                    <SelectItem value="shipped">Enviado</SelectItem>
                                    <SelectItem value="delivered">Concluído</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => toggleExpand(order.id)}>
                            {expandedOrderId === order.id ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
                        </Button>
                    </td>
                  </tr>

                  {/* ÁREA EXPANDIDA: ITENS DO PEDIDO */}
                  {expandedOrderId === order.id && (
                      <tr className="bg-secondary/10 animate-in slide-in-from-top-2">
                          <td colSpan={6} className="px-6 py-4">
                              <div className="bg-card border border-border rounded-lg p-4 shadow-inner">
                                  <h4 className="font-bold mb-3 text-sm uppercase text-muted-foreground flex items-center gap-2">
                                      <FileDown className="w-4 h-4"/> Itens para Produção
                                  </h4>
                                  <div className="grid gap-3">
                                      {order.items.map((item, idx) => (
                                          <div key={idx} className="flex items-center justify-between p-2 bg-background border border-border rounded-md">
                                              <div className="flex items-center gap-3">
                                                  <div className="w-10 h-10 bg-secondary rounded overflow-hidden">
                                                      <img src={item.image} className="w-full h-full object-cover" onError={(e)=>e.currentTarget.style.display='none'}/>
                                                  </div>
                                                  <div>
                                                      <p className="font-medium text-sm">{item.name}</p>
                                                      <p className="text-xs text-muted-foreground">Qtd: {item.quantity}</p>
                                                  </div>
                                              </div>
                                              
                                              {/* Futuro: Botão para baixar o STL deste produto específico */}
                                              <Button variant="outline" size="sm" className="h-7 text-xs" title="Ver Produto na Loja">
                                                  Ver Produto
                                              </Button>
                                          </div>
                                      ))}
                                  </div>
                                  
                                  {/* Área de Endereço (Simplificada por enquanto) */}
                                  <div className="mt-4 pt-4 border-t border-border">
                                      <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Dados de Entrega</p>
                                      <p className="text-sm">Endereço será exibido aqui (Requer atualização no backend para salvar endereço no Order)</p>
                                  </div>
                              </div>
                          </td>
                      </tr>
                  )}
                </>
              )})}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};