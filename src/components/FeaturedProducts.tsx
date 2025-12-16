import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/ProductCard';
import { api } from '@/lib/api';

// Definimos o tipo para o TypeScript não reclamar
interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
}

export const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/products')
      .then(res => res.json())
      .then(data => {
        // Pega os 4 primeiros produtos
        setProducts(data.slice(0, 4));
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro ao carregar destaques:", err);
        setLoading(false);
      });
  }, []);

  return (
    <section className="py-24 bg-background">
      <div className="container px-4 mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div className="animate-in slide-in-from-left-4 duration-500">
            <h2 className="font-display text-4xl font-bold mb-4">
              Destaques da <span className="text-gradient">Coleção</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl">
              Os modelos mais populares impressos com precisão e acabamento premium.
            </p>
          </div>
          
          <Link to="/produtos">
            <Button variant="ghost" className="group">
              Ver todo o catálogo
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {loading ? (
           <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
           </div>
        ) : products.length > 0 ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
             {products.map((product, index) => (
               <div 
                 key={product.id} 
                 className="animate-in fade-in zoom-in duration-500"
                 style={{ animationDelay: `${index * 100}ms` }}
               >
                 {/* A CORREÇÃO ESTÁ AQUI: Usamos {...product} */}
                 {/* Isso envia id={product.id}, name={product.name}, etc. separadamente */}
                 <ProductCard 
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    image={product.image}
                    category={product.category}
                    stock={product.stock}
                 />
               </div>
             ))}
           </div>
        ) : (
           <div className="text-center py-20 bg-secondary/20 rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">Nenhum produto em destaque no momento.</p>
           </div>
        )}
      </div>
    </section>
  );
};