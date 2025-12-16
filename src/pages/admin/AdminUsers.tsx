import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Shield, ShieldAlert, Trash2, User, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

interface UserData {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
}

export const AdminUsers = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  const fetchUsers = () => {
    setLoading(true);
    api('/admin/users')
      .then(res => res.json())
      .then(data => {
          setUsers(data);
          setLoading(false);
      })
      .catch(() => {
          toast.error("Erro ao carregar usuários");
          setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleAdmin = async (id: number, currentStatus: boolean) => {
    if (id === currentUser?.id) {
        toast.error("Você não pode alterar sua própria permissão.");
        return;
    }

    try {
        await api(`/admin/users/${id}/role`, {
            method: 'PATCH',
            body: JSON.stringify({ isAdmin: !currentStatus })
        });
        toast.success(`Permissão atualizada para ${!currentStatus ? 'Admin' : 'Cliente'}`);
        fetchUsers();
    } catch {
        toast.error("Erro ao alterar permissão");
    }
  };

  const deleteUser = async (id: number) => {
      if (id === currentUser?.id) {
        toast.error("Você não pode se excluir.");
        return;
      }
      
      if (!confirm("Tem certeza? Isso apagará o histórico de compras e dados deste usuário permanentemente.")) {
        return;
      }
      
      try {
          await api(`/admin/users/${id}`, { method: 'DELETE' });
          toast.success("Usuário removido com sucesso");
          fetchUsers();
      } catch {
          toast.error("Erro ao remover usuário");
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-3xl font-bold">Gestão de Usuários</h1>
        <div className="text-sm text-muted-foreground">
            Total: {users.length} usuários
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground uppercase text-xs">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Usuário</th>
                <th className="px-6 py-4">Permissão</th>
                <th className="px-6 py-4">Data Registro</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                  <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                          Carregando usuários...
                      </td>
                  </tr>
              ) : users.map((u) => (
                <tr key={u.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">#{u.id}</td>
                  
                  <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium flex items-center gap-2">
                            {u.name}
                            {currentUser?.id === u.id && (
                                <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                    Você
                                </span>
                            )}
                        </span>
                        <span className="text-xs text-muted-foreground">{u.email}</span>
                      </div>
                  </td>

                  <td className="px-6 py-4">
                    {u.isAdmin ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 border border-purple-500/20">
                            <Shield className="w-3.5 h-3.5"/> Admin
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-muted-foreground border border-border">
                            <User className="w-3.5 h-3.5"/> Cliente
                        </span>
                    )}
                  </td>

                  <td className="px-6 py-4 text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                        {/* Botão Promover/Rebaixar */}
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => toggleAdmin(u.id, u.isAdmin)}
                            disabled={u.id === currentUser?.id}
                            title={u.isAdmin ? "Tornar Cliente" : "Tornar Admin"}
                            className={u.isAdmin ? "hover:bg-red-50 hover:text-red-600 hover:border-red-200" : "hover:bg-green-50 hover:text-green-600 hover:border-green-200"}
                        >
                            {u.isAdmin ? <ShieldAlert className="w-4 h-4"/> : <Shield className="w-4 h-4"/>}
                        </Button>

                        {/* Botão Excluir */}
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-muted-foreground hover:text-red-600 hover:bg-red-50"
                            onClick={() => deleteUser(u.id)}
                            disabled={u.id === currentUser?.id}
                            title="Excluir Usuário"
                        >
                            <Trash2 className="w-4 h-4"/>
                        </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};