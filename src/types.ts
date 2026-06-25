export interface Product {
  id: string;
  name: string;
  emoji: string;
  price: number;
  unit: string;
  category: Category;
}

export type Category = 'Hortifruti' | 'Padaria' | 'Laticínios' | 'Açougue' | 'Mercearia' | 'Bebidas';

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'cash';

export interface Receipt {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  tax: number;
}
