import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { api } from '@/lib/api';

export const Products = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/products')
      .then(res => res.json())
      .then(data => { setProducts(data); setLoading(false); })
      .catch(err => console.error(err));
  }, []);

  return (
    <>
      <Helmet><title>Loja - Tridim</title></Helmet>
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 pb-16 container mx-auto px-4">
          <h1 className="font-display text-4xl font-bold mb-8 text-center">Nossos <span className="text-gradient">Produtos</span></h1>
          
          {loading ? (
             <div className="text-center">Carregando catálogo...</div>
          ) : products.length === 0 ? (
             <div className="text-center text-muted-foreground">Nenhum produto cadastrado ainda.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                <ProductCard key={product.id} {...product} />
                ))}
            </div>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
};
export default Products;