import { Link } from 'react-router-dom';
import { ShoppingCart, Eye, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

// Definimos exatamente o que esperamos receber
interface ProductCardProps {
  id: number;
  name: string;
  price: number;
  image: string;
  category?: string;
  stock?: number;
}

export const ProductCard = ({ id, name, price, image, category, stock }: ProductCardProps) => {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Evita navegar para a página de detalhes ao clicar no botão
    e.stopPropagation();

    addItem({
      id,
      name,
      price,
      image,
      quantity: 1
    });
    
    toast.success('Produto adicionado ao carrinho!');
  };

  return (
    <div className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
      {/* Imagem */}
      <div className="relative aspect-square overflow-hidden bg-secondary/50">
        {image ? (
            <img 
              src={image} 
              alt={name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
        ) : (
            <div className="w-full h-full flex items-center justify-center">
                <Package className="w-12 h-12 text-muted-foreground/50" />
            </div>
        )}
        
        {/* Badges / Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Link to={`/produto/${id}`}>
                <Button size="icon" variant="secondary" className="rounded-full hover:scale-110 transition-transform">
                    <Eye className="w-5 h-5" />
                </Button>
            </Link>
        </div>

        {category && (
            <div className="absolute top-3 left-3">
                <span className="px-2 py-1 text-xs font-bold bg-background/90 backdrop-blur text-foreground rounded-full shadow-sm">
                    {category}
                </span>
            </div>
        )}
      </div>

      {/* Informações */}
      <div className="p-5 flex flex-col flex-1">
        <Link to={`/produto/${id}`} className="block group-hover:text-primary transition-colors">
            <h3 className="font-display font-bold text-lg mb-1 line-clamp-1">{name}</h3>
        </Link>
        
        <div className="mt-auto flex items-center justify-between pt-4">
            <div className="flex flex-col">
                <span className="text-xs text-muted-foreground font-medium uppercase">Preço</span>
                <span className="text-xl font-bold text-primary">
                    R$ {Number(price).toFixed(2).replace('.', ',')}
                </span>
            </div>

            <Button 
                onClick={handleAddToCart} 
                size="icon" 
                className="rounded-full shadow-md shadow-primary/20 hover:shadow-primary/40 h-10 w-10 shrink-0"
                disabled={stock !== undefined && stock <= 0}
            >
                <ShoppingCart className="w-5 h-5" />
            </Button>
        </div>
      </div>
    </div>
  );
};