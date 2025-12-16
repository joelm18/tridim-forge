import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X, Image as ImageIcon, Loader2, Cuboid, Truck } from 'lucide-react'; // <--- Adicione Truck
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  modelUrl?: string;
  description: string;
  shippingRules?: string; // <--- 1. ADICIONADO: Campo que vem do banco
}

export const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    image: '',
    modelUrl: '',
    // Estado inicial das regras
    shippingRules: {
       default: '29.90',
       sudeste: '',
       sul: '',
       norte_nordeste: '',
       centro_oeste: ''
    }
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedModel, setSelectedModel] = useState<File | null>(null);

  const fetchProducts = () => {
    setLoading(true);
    api('/products')
      .then(res => res.json())
      .then(data => {
          setProducts(data);
          setLoading(false);
      })
      .catch(() => {
          toast.error("Erro ao carregar produtos");
          setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = editingId !== null;
    
    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('stock', formData.stock);
    data.append('category', formData.category);
    data.append('image', formData.image);
    data.append('modelUrl', formData.modelUrl);

    // --- 2. ADICIONADO: Envio das regras de frete ---
    data.append('shippingRules', JSON.stringify(formData.shippingRules));

    if (selectedImage) data.append('imageFile', selectedImage);
    if (selectedModel) data.append('modelFile', selectedModel);

    try {
        const endpoint = isEditing ? `/admin/products/${editingId}` : '/admin/products';
        const method = isEditing ? 'PUT' : 'POST';
        
        const token = localStorage.getItem('@Tridim:token');
        // ATENÇÃO: Verifique se o IP está correto!
        const baseUrl = 'http://74.163.240.147:3000'; // <--- CONFIRA SEU IP AQUI

        const response = await fetch(`${baseUrl}${endpoint}`, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: data
        });

        if (!response.ok) throw new Error();

        toast.success(isEditing ? "Produto atualizado!" : "Produto criado!");
        handleCloseForm();
        fetchProducts();
    } catch (error) {
        console.error(error);
        toast.error("Erro ao salvar.");
    }
  };

  const handleDelete = async (id: number) => {
      if(!confirm("Tem certeza?")) return;
      try {
          await api(`/admin/products/${id}`, { method: 'DELETE' });
          toast.success("Excluído");
          fetchProducts();
      } catch {
          toast.error("Erro ao excluir");
      }
  };

  const startEdit = (product: Product) => {
      let rules = { default: '29.90', sudeste: '', sul: '', norte_nordeste: '', centro_oeste: '' };

      if (product.shippingRules) {
          try {
              const parsed = JSON.parse(product.shippingRules);
              rules = { ...rules, ...parsed };
          } catch (e) {}
      }

      setFormData({
          name: product.name,
          description: product.description,
          price: String(product.price),
          stock: String(product.stock),
          category: product.category,
          image: product.image,
          modelUrl: product.modelUrl || '',
          shippingRules: rules
      });
      setSelectedImage(null);
      setSelectedModel(null);
      setEditingId(product.id);
      setIsFormOpen(true);
  };

  const startNew = () => {
      setFormData({ 
          name: '', description: '', price: '', stock: '', category: '', image: '', modelUrl: '',
          shippingRules: { default: '29.90', sudeste: '', sul: '', norte_nordeste: '', centro_oeste: '' }
      });
      setSelectedImage(null);
      setSelectedModel(null);
      setEditingId(null);
      setIsFormOpen(true);
  };

  const handleCloseForm = () => {
      setIsFormOpen(false);
      setEditingId(null);
      setSelectedImage(null);
      setSelectedModel(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      if (modelInputRef.current) modelInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-3xl font-bold">Produtos</h1>
        <Button onClick={startNew} variant="hero">
            <Plus className="w-4 h-4 mr-2"/> Novo Produto
        </Button>
      </div>

      {isFormOpen && (
          <div className="bg-card border border-border p-6 rounded-xl animate-in slide-in-from-top-4 shadow-lg mb-8">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
                  <h2 className="font-bold text-xl">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
                  <Button variant="ghost" size="sm" onClick={handleCloseForm}><X className="w-4 h-4"/></Button>
              </div>
              
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* --- CAMPOS BÁSICOS --- */}
                  <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-1.5 block">Nome</label>
                      <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                  </div>
                  <div>
                      <label className="text-sm font-medium mb-1.5 block">Preço (R$)</label>
                      <Input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                  </div>
                  <div>
                      <label className="text-sm font-medium mb-1.5 block">Estoque</label>
                      <Input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} required />
                  </div>
                  <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-1.5 block">Categoria</label>
                      <Input value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required />
                  </div>

                  {/* --- UPLOADS --- */}
                  <div className="p-4 border border-dashed border-border rounded-lg bg-secondary/10">
                      <label className="text-sm font-bold mb-2 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-primary"/> Imagem
                      </label>
                      <Input 
                        type="file" accept="image/*" ref={imageInputRef}
                        onChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
                        className="cursor-pointer mb-2"
                      />
                      {editingId && formData.image && !selectedImage && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <img src={formData.image} className="w-8 h-8 rounded object-cover border" />
                              <span>Imagem atual mantida</span>
                          </div>
                      )}
                      {selectedImage && <span className="text-xs text-green-600 font-bold">Nova imagem selecionada!</span>}
                  </div>

                  <div className="p-4 border border-dashed border-border rounded-lg bg-blue-500/5">
                      <label className="text-sm font-bold mb-2 flex items-center gap-2">
                          <Cuboid className="w-4 h-4 text-blue-500"/> Modelo 3D (.stl)
                      </label>
                      <Input 
                        type="file" accept=".stl" ref={modelInputRef}
                        onChange={(e) => setSelectedModel(e.target.files?.[0] || null)}
                        className="cursor-pointer mb-2"
                      />
                      {editingId && formData.modelUrl && !selectedModel && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Cuboid className="w-4 h-4"/>
                              <span>Modelo atual mantido</span>
                          </div>
                      )}
                      {selectedModel && <span className="text-xs text-blue-600 font-bold">Novo modelo selecionado!</span>}
                  </div>
                  
                  <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-1.5 block">Descrição</label>
                      <textarea className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm min-h-[100px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
                  </div>

                  {/* --- 3. ADICIONADO: SEÇÃO DE FRETE NO JSX --- */}
                  <div className="md:col-span-2 space-y-4 pt-4 border-t border-border mt-2">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <Truck className="w-5 h-5 text-primary"/> Configuração de Frete
                    </h3>
                    <p className="text-sm text-muted-foreground">Defina o valor base do envio. Deixe vazio para usar o padrão.</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="bg-secondary/20 p-3 rounded-lg border border-border">
                            <label className="text-xs font-bold uppercase mb-1 block text-primary">Padrão (Brasil)</label>
                            <Input 
                                type="number" step="0.01" 
                                value={formData.shippingRules.default}
                                onChange={e => setFormData({...formData, shippingRules: {...formData.shippingRules, default: e.target.value}})}
                            />
                        </div>

                        <div className="bg-secondary/20 p-3 rounded-lg border border-border">
                            <label className="text-xs font-bold uppercase mb-1 block">Sudeste</label>
                            <Input 
                                type="number" step="0.01" placeholder="Ex: 15.00"
                                value={formData.shippingRules.sudeste}
                                onChange={e => setFormData({...formData, shippingRules: {...formData.shippingRules, sudeste: e.target.value}})}
                            />
                        </div>

                        <div className="bg-secondary/20 p-3 rounded-lg border border-border">
                            <label className="text-xs font-bold uppercase mb-1 block">Sul</label>
                            <Input 
                                type="number" step="0.01" placeholder="Ex: 25.00"
                                value={formData.shippingRules.sul}
                                onChange={e => setFormData({...formData, shippingRules: {...formData.shippingRules, sul: e.target.value}})}
                            />
                        </div>

                        <div className="bg-secondary/20 p-3 rounded-lg border border-border">
                            <label className="text-xs font-bold uppercase mb-1 block">Norte/Nordeste</label>
                            <Input 
                                type="number" step="0.01" placeholder="Ex: 45.00"
                                value={formData.shippingRules.norte_nordeste}
                                onChange={e => setFormData({...formData, shippingRules: {...formData.shippingRules, norte_nordeste: e.target.value}})}
                            />
                        </div>
                         <div className="bg-secondary/20 p-3 rounded-lg border border-border">
                            <label className="text-xs font-bold uppercase mb-1 block">Centro-Oeste</label>
                            <Input 
                                type="number" step="0.01" placeholder="Ex: 35.00"
                                value={formData.shippingRules.centro_oeste}
                                onChange={e => setFormData({...formData, shippingRules: {...formData.shippingRules, centro_oeste: e.target.value}})}
                            />
                        </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t border-border">
                      <Button type="button" variant="outline" onClick={handleCloseForm}>Cancelar</Button>
                      <Button type="submit" variant="hero" className="w-32">
                          {editingId ? 'Salvar' : 'Criar'}
                      </Button>
                  </div>
              </form>
          </div>
      )}

      {/* Tabela de Produtos */}
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground uppercase text-xs">
              <tr><th className="px-6 py-4">Img</th><th className="px-6 py-4">Nome</th><th className="px-6 py-4">3D</th><th className="px-6 py-4">Preço</th><th className="px-6 py-4">Ações</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? <tr><td colSpan={5} className="text-center py-8">Carregando...</td></tr> : 
               products.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4"><div className="w-10 h-10 bg-secondary rounded overflow-hidden">{p.image && <img src={p.image} className="w-full h-full object-cover"/>}</div></td>
                  <td className="px-6 py-4">{p.name}</td>
                  <td className="px-6 py-4">{p.modelUrl ? <Cuboid className="w-4 h-4 text-blue-500"/> : '-'}</td>
                  <td className="px-6 py-4">R$ {p.price.toFixed(2)}</td>
                  <td className="px-6 py-4 flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => startEdit(p)}><Pencil className="w-3 h-3"/></Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}><Trash2 className="w-3 h-3"/></Button>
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