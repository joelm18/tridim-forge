import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from './AuthContext';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  selectedColor?: string;
  selectedSize?: string;
  material?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  totalItems: number; // <--- ADICIONADO AQUI
  loading: boolean;
}

const CartContext = createContext<CartContextType>({} as CartContextType);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // 1. Carregar carrinho
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        try {
          const res = await api('/cart');
          const data = await res.json();
          if (data.items) setItems(data.items);
        } catch (error) {
          console.error("Erro ao carregar cart do backend");
        }
      } else {
        const saved = localStorage.getItem('@Tridim:cart');
        if (saved) setItems(JSON.parse(saved));
      }
    };
    loadCart();
  }, [user]);

  // 2. Salvar carrinho
  useEffect(() => {
    localStorage.setItem('@Tridim:cart', JSON.stringify(items));

    if (user && items.length > 0) {
      const syncBackend = async () => {
        try {
          await api('/cart/sync', {
            method: 'POST',
            body: JSON.stringify({ items }),
          });
        } catch (error) {
          console.warn("Sync falhou");
        }
      };
      const timeout = setTimeout(syncBackend, 500);
      return () => clearTimeout(timeout);
    }
  }, [items, user]);

  // --- FUNÇÕES ---

  const addItem = (newItem: CartItem) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === newItem.id);
      if (existingItem) {
        return currentItems.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...currentItems, newItem];
    });
  };

  const removeItem = (id: number) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
    toast.info("Item removido.");
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) return;
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  // Cálculos dinâmicos
  const cartTotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  // A CORREÇÃO: Calculamos o total de itens (soma das quantidades)
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        cartTotal,
        totalItems, // <--- EXPORTANDO AQUI
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);