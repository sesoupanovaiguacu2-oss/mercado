import { Product } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // Hortifruti
  { id: '1', name: 'Maçã', emoji: '🍎', price: 4.50, unit: 'kg', category: 'Hortifruti' },
  { id: '2', name: 'Banana', emoji: '🍌', price: 5.90, unit: 'kg', category: 'Hortifruti' },
  { id: '3', name: 'Tomate', emoji: '🍅', price: 7.80, unit: 'kg', category: 'Hortifruti' },
  { id: '4', name: 'Brócolis', emoji: '🥦', price: 6.50, unit: 'un', category: 'Hortifruti' },
  { id: '5', name: 'Cenoura', emoji: '🥕', price: 4.20, unit: 'kg', category: 'Hortifruti' },

  // Padaria
  { id: '6', name: 'Pão Francês', emoji: '🥖', price: 1.20, unit: 'un', category: 'Padaria' },
  { id: '7', name: 'Bolo de Fubá', emoji: '🍰', price: 15.00, unit: 'un', category: 'Padaria' },
  { id: '8', name: 'Croissant', emoji: '🥐', price: 6.00, unit: 'un', category: 'Padaria' },

  // Laticínios
  { id: '9', name: 'Leite Integral', emoji: '🥛', price: 5.80, unit: 'L', category: 'Laticínios' },
  { id: '10', name: 'Queijo Prato', emoji: '🧀', price: 14.50, unit: '200g', category: 'Laticínios' },
  { id: '11', name: 'Manteiga', emoji: '🧈', price: 9.90, unit: '200g', category: 'Laticínios' },
  { id: '12', name: 'Iogurte Natural', emoji: '🥛', price: 3.50, unit: 'un', category: 'Laticínios' },

  // Açougue
  { id: '13', name: 'Alcatra Bovina', emoji: '🥩', price: 38.90, unit: 'kg', category: 'Açougue' },
  { id: '14', name: 'Peito de Frango', emoji: '🍗', price: 18.50, unit: 'kg', category: 'Açougue' },
  { id: '15', name: 'Linguiça Toscana', emoji: '🌭', price: 22.00, unit: 'kg', category: 'Açougue' },

  // Mercearia
  { id: '16', name: 'Arroz Branco', emoji: '🌾', price: 24.90, unit: '5kg', category: 'Mercearia' },
  { id: '17', name: 'Feijão Carioca', emoji: '🫘', price: 8.50, unit: '1kg', category: 'Mercearia' },
  { id: '18', name: 'Café Torrado', emoji: '☕', price: 16.90, unit: '500g', category: 'Mercearia' },
  { id: '19', name: 'Chocolate em Barra', emoji: '🍫', price: 7.20, unit: 'un', category: 'Mercearia' },
  { id: '20', name: 'Macarrão Espaguete', emoji: '🍝', price: 4.80, unit: '500g', category: 'Mercearia' },

  // Bebidas
  { id: '21', name: 'Refrigerante Cola', emoji: '🥤', price: 8.50, unit: '2L', category: 'Bebidas' },
  { id: '22', name: 'Água Mineral', emoji: '💧', price: 2.20, unit: '500ml', category: 'Bebidas' },
  { id: '23', name: 'Suco de Laranja', emoji: '🍊', price: 9.90, unit: '1L', category: 'Bebidas' },
  { id: '24', name: 'Cerveja Lata', emoji: '🍺', price: 4.50, unit: '350ml', category: 'Bebidas' }
];

export const CATEGORY_ICONS: Record<string, string> = {
  Hortifruti: '🥦',
  Padaria: '🥖',
  Laticínios: '🥛',
  Açougue: '🥩',
  Mercearia: '🌾',
  Bebidas: '🥤'
};
