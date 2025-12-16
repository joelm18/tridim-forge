import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, Clock, Loader2 } from 'lucide-react';

export const Dashboard = () => {
  // 1. INICIALIZAÇÃO SEGURA: Começamos com zeros.
  // Se a API falhar, o site mostra R$ 0.00 em vez de travar.
  const [stats, setStats] = useState({
    revenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    pendingOrders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('@Tridim:token');
            
            // IMPORTANTE: Ajuste o IP aqui se necessário (localhost ou seu IP real)
            // Se estiver no mesmo PC, use localhost que é mais estável
            const response = await fetch('http://localhost:3000/admin/stats', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // <--- OBRIGATÓRIO PARA NÃO DAR ERRO 403
                }
            });

            if (!response.ok) {
                throw new Error(`Erro: ${response.status}`);
            }

            const data = await response.json();
            
            // Atualiza garantindo que são números
            setStats({
                revenue: Number(data.revenue) || 0,
                totalOrders: Number(data.totalOrders) || 0,
                totalUsers: Number(data.totalUsers) || 0,
                pendingOrders: Number(data.pendingOrders) || 0
            });

        } catch (error) {
            console.error("Falha ao carregar dashboard:", error);
            // Mesmo com erro, o estado inicial (zeros) impede o crash do toFixed
        } finally {
            setLoading(false);
        }
    };

    fetchStats();
  }, []);

  if (loading) {
      return (
          <div className="flex h-64 items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary"/>
          </div>
      );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Visão Geral</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Receita */}
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm hover:border-primary/50 transition-colors">
           <div>
               <p className="text-sm text-muted-foreground font-medium mb-1">Receita Aprovada</p>
               {/* AQUI ESTAVA O ERRO: Agora usamos stats.revenue que garantimos ser número */}
               <h3 className="text-2xl font-bold text-primary">
                  R$ {stats.revenue.toFixed(2)}
               </h3>
           </div>
           <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
               <DollarSign className="w-6 h-6"/>
           </div>
        </div>

        {/* Card 2: Pedidos */}
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm hover:border-blue-500/50 transition-colors">
           <div>
               <p className="text-sm text-muted-foreground font-medium mb-1">Total Pedidos</p>
               <h3 className="text-2xl font-bold">{stats.totalOrders}</h3>
           </div>
           <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-full flex items-center justify-center">
               <ShoppingBag className="w-6 h-6"/>
           </div>
        </div>

        {/* Card 3: Clientes */}
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm hover:border-purple-500/50 transition-colors">
           <div>
               <p className="text-sm text-muted-foreground font-medium mb-1">Clientes</p>
               <h3 className="text-2xl font-bold">{stats.totalUsers}</h3>
           </div>
           <div className="w-12 h-12 bg-purple-500/10 text-purple-500 rounded-full flex items-center justify-center">
               <Users className="w-6 h-6"/>
           </div>
        </div>

        {/* Card 4: Pendentes */}
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm hover:border-orange-500/50 transition-colors">
           <div>
               <p className="text-sm text-muted-foreground font-medium mb-1">Pendentes</p>
               <h3 className="text-2xl font-bold text-orange-500">{stats.pendingOrders}</h3>
           </div>
           <div className="w-12 h-12 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center">
               <Clock className="w-6 h-6"/>
           </div>
        </div>

      </div>
    </div>
  );
};