export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  material: 'PLA' | 'ABS' | 'PETG' | 'TPU' | 'Resina';
  colors: string[];
  sizes: string[];
  productionDays: number;
  inStock: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}
