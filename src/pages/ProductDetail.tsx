import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Minus, Plus, ShoppingCart, Loader2, PackageX, Image as ImageIcon, Cuboid } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { StlViewer } from '@/components/StlViewer';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  modelUrl?: string;
  description: string;
  category: string;
  stock: number;
}

const ProductDetails = () => {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'image' | '3d'>('image');

  useEffect(() => {
    api('/products')
      .then(res => res.json())
      .then((products: Product[]) => {
         const found = products.find((p) => p.id === Number(id));
         setProduct(found || null);
         setLoading(false);
      })
      .catch(() => {
        toast.error("Erro ao carregar produto");
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity
    });
    toast.success(`${quantity}x ${product.name} adicionado ao carrinho!`);
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1) setQuantity(newQuantity);
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
            <Footer />
        </div>
    );
  }

  if (!product) {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <div className="flex-1 flex flex-col items-center justify-center gap-6 p-4 text-center">
                <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center">
                    <PackageX className="w-10 h-10 text-muted-foreground" />
                </div>
                <h1 className="text-2xl font-bold">Produto não encontrado</h1>
                <Link to="/produtos"><Button variant="outline">Voltar para a Loja</Button></Link>
            </div>
            <Footer />
        </div>
    );
  }

  return (
    <>
      <Helmet><title>{product.name} - Tridim</title></Helmet>
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        
        <main className="flex-1 pt-32 pb-16 container mx-auto px-4">
          <Link to="/produtos" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-8 transition-colors group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Voltar
          </Link>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
            
            {/* --- ÁREA VISUAL --- */}
            <div className="flex flex-col gap-4">
                <div className="relative group w-full aspect-square rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                   
                   {/* EFEITO DE FUNDO (Glow Laranja) */}
                   <div className="absolute inset-0 bg-card/40 backdrop-blur-xl z-0" />
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/10 blur-[80px] rounded-full group-hover:bg-primary/20 transition-all duration-700 -z-0" />

                   {/* Conteúdo (Imagem ou 3D) */}
                   <div className="relative z-10 w-full h-full flex items-center justify-center p-6">
                       {viewMode === 'image' ? (
                           <img 
                             src={product.image} 
                             alt={product.name} 
                             // ADICIONEI rounded-2xl AQUI
                             className="w-full h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500 rounded-2xl" 
                           />
                       ) : (
                           product.modelUrl ? (
                               <StlViewer url={product.modelUrl} />
                           ) : (
                               <div className="text-center text-muted-foreground">
                                   <PackageX className="w-10 h-10 mx-auto mb-2 opacity-50"/>
                                   Modelo 3D não disponível
                               </div>
                           )
                       )}
                   </div>
                </div>

                {/* Botões de Alternância */}
                {product.modelUrl && (
                    <div className="flex p-1 bg-secondary/50 border border-white/5 rounded-lg self-center backdrop-blur-sm">
                        <button 
                            onClick={() => setViewMode('image')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'image' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}
                        >
                            <ImageIcon className="w-4 h-4"/> Foto
                        </button>
                        <button 
                            onClick={() => setViewMode('3d')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === '3d' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}
                        >
                            <Cuboid className="w-4 h-4"/> Ver em 3D
                        </button>
                    </div>
                )}
            </div>

            {/* --- DETALHES --- */}
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
               <div>
                   <div className="flex items-center gap-2 mb-4">
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-secondary text-foreground border border-white/10 uppercase tracking-wider">
                            {product.category || 'Geral'}
                        </span>
                        {product.stock > 0 ? (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-500/10 text-green-500 border border-green-500/20 uppercase tracking-wider flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/> Em Estoque
                            </span>
                        ) : (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 uppercase tracking-wider">
                                Esgotado
                            </span>
                        )}
                   </div>
                   <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground leading-tight tracking-tight">
                       {product.name}
                   </h1>
               </div>

               <div className="flex items-baseline gap-2">
                   <span className="text-4xl font-bold text-primary drop-shadow-lg shadow-primary/20">
                       R$ {product.price.toFixed(2)}
                   </span>
               </div>

               <div className="prose prose-invert text-muted-foreground">
                   <p>{product.description || "Descrição detalhada indisponível."}</p>
               </div>

               <div className="pt-8 border-t border-white/10 space-y-6">
                   <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Seletor de Qtd */}
                      <div className="flex items-center border border-white/10 rounded-xl bg-card w-full sm:w-auto">
                         <button className="p-4 hover:bg-white/5 hover:text-primary transition-colors rounded-l-xl" onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1}><Minus className="w-4 h-4"/></button>
                         <span className="w-12 text-center font-bold text-lg tabular-nums">{quantity}</span>
                         <button className="p-4 hover:bg-white/5 hover:text-primary transition-colors rounded-r-xl" onClick={() => handleQuantityChange(1)}><Plus className="w-4 h-4"/></button>
                      </div>

                      <Button 
                         variant="hero" 
                         size="lg" 
                         className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] transition-all" 
                         onClick={handleAddToCart}
                         disabled={product.stock <= 0}
                      >
                         <ShoppingCart className="w-5 h-5 mr-2" /> 
                         {product.stock > 0 ? 'Adicionar ao Carrinho' : 'Indisponível'}
                      </Button>
                   </div>
                   
                   <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-2">
                       <span className="w-1.5 h-1.5 rounded-full bg-primary/50"/> Entrega Segura
                       <span className="w-1.5 h-1.5 rounded-full bg-primary/50"/> Garantia de Qualidade
                       <span className="w-1.5 h-1.5 rounded-full bg-primary/50"/> Suporte 3D
                   </p>
               </div>
            </div>
            
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default ProductDetails;