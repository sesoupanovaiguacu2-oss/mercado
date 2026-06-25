import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Plus,
  Search,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Info,
  Calendar,
  XCircle,
  HelpCircle,
} from 'lucide-react';

import { Product, CartItem, Category, PaymentMethod, Receipt } from './types';
import { INITIAL_PRODUCTS, CATEGORY_ICONS } from './data';
import { formatCurrency, playScanSound, playRemoveSound } from './utils';

import ProductCard from './components/ProductCard';
import AddCustomProductModal from './components/AddCustomProductModal';
import CheckoutModal from './components/CheckoutModal';
import ReceiptModal from './components/ReceiptModal';
import MarketWalkthrough from './components/MarketWalkthrough';

export default function App() {
  // State for products list (Initial catalog + user custom products)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('virtual_supermarket_products');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  // State for active view mode: classic list grid or virtual walking tour
  const [viewMode, setViewMode] = useState<'classic' | 'walk'>('classic');

  // State for Cart Items
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('virtual_supermarket_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // UI Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Todas'>('Todas');

  // Modals visibility
  const [isCustomProductOpen, setIsCustomProductOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Active compiled receipt
  const [activeReceipt, setActiveReceipt] = useState<Receipt | null>(null);

  // Persistence side-effects
  useEffect(() => {
    localStorage.setItem('virtual_supermarket_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('virtual_supermarket_cart', JSON.stringify(cart));
  }, [cart]);

  // Audio trigger settings
  const [isMuted, setIsMuted] = useState(false);

  // Add Item to cart
  const handleAddToCart = (product: Product) => {
    if (!isMuted) playScanSound();
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  // Remove single quantity or full item from cart
  const handleRemoveFromCart = (product: Product) => {
    if (!isMuted) playRemoveSound();
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter((item) => item.product.id !== product.id);
      }
      return prev.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );
    });
  };

  // Delete full item row from cart
  const handleDeleteFromCart = (product: Product) => {
    if (!isMuted) playRemoveSound();
    setCart((prev) => prev.filter((item) => item.product.id !== product.id));
  };

  // Add a brand new user custom product to shelf
  const handleAddCustomProduct = (newProduct: Omit<Product, 'id'>) => {
    const productWithId: Product = {
      ...newProduct,
      id: `custom-${Date.now()}`,
    };
    setProducts((prev) => [productWithId, ...prev]);
  };

  // Total checkout process success callback
  const handlePaymentSuccess = (paymentMethod: PaymentMethod, paidAmount: number) => {
    const total = cart.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
    const tax = total * 0.30; // 30% average Brazilian taxes

    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    };
    const dateStr = new Intl.DateTimeFormat('pt-BR', options).format(new Date());

    const generatedReceipt: Receipt = {
      id: Math.floor(100000 + Math.random() * 900000).toString(),
      date: dateStr,
      items: [...cart],
      total,
      paymentMethod,
      tax,
    };

    setActiveReceipt(generatedReceipt);
    setCart([]); // Reset Cart
    setIsCheckoutOpen(false);
    setIsReceiptOpen(true);
  };

  // Completely wipe storage and restart catalog
  const handleResetCatalog = () => {
    if (confirm('Tem certeza de que deseja restaurar as prateleiras padrão e esvaziar seu carrinho?')) {
      setProducts(INITIAL_PRODUCTS);
      setCart([]);
      setSearchQuery('');
      setSelectedCategory('Todas');
      localStorage.removeItem('virtual_supermarket_products');
      localStorage.removeItem('virtual_supermarket_cart');
    }
  };

  // Cart math calculations
  const totalItemsCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const cartSubtotal = cart.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
  const cartTaxesEstimate = cartSubtotal * 0.30; // standard simulated tax rates
  const finalPrice = cartSubtotal;

  // Filter products by category and search string
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Spending analytics grouped by category
  const categoryBudgets = cart.reduce((acc, curr) => {
    const cat = curr.product.category;
    const amt = curr.product.price * curr.quantity;
    acc[cat] = (acc[cat] || 0) + amt;
    return acc;
  }, {} as Record<Category, number>);

  // Pre-calculated styling colors for categories in budgets panel
  const CATEGORY_COLORS: Record<Category, { bg: string; text: string; fill: string }> = {
    Hortifruti: { bg: 'bg-emerald-50', text: 'text-emerald-700', fill: 'bg-emerald-500' },
    Padaria: { bg: 'bg-amber-50', text: 'text-amber-700', fill: 'bg-amber-500' },
    Laticínios: { bg: 'bg-blue-50', text: 'text-blue-700', fill: 'bg-blue-500' },
    Açougue: { bg: 'bg-red-50', text: 'text-red-700', fill: 'bg-red-500' },
    Mercearia: { bg: 'bg-purple-50', text: 'text-purple-700', fill: 'bg-purple-500' },
    Bebidas: { bg: 'bg-orange-50', text: 'text-orange-700', fill: 'bg-orange-500' },
  };

  return (
    <div className="min-h-screen bg-art-bg flex flex-col antialiased md:pl-16 relative">
      {/* 1. Vertical rail for desktop screens */}
      <div className="hidden md:flex flex-col items-center justify-center bg-art-ink text-art-bg border-r border-art-ink w-16 h-full min-h-screen fixed left-0 top-0 py-8 select-none z-30">
        <span
          className="font-sans text-[10px] tracking-[0.4em] uppercase whitespace-nowrap rotate-180 opacity-80 select-none"
          style={{ writingMode: 'vertical-rl' }}
        >
          MERCADO SELECIONADO • ESTOQUE 2026
        </span>
      </div>

      {/* Upper Brand Nav */}
      <header className="sticky top-0 z-40 bg-white/95 border-b border-art-ink/10 backdrop-blur-md px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-art-ink text-white p-2.5 rounded-none flex items-center justify-center">
            <ShoppingBag size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-semibold italic text-art-ink tracking-tight flex items-baseline gap-2">
              A Dispensa
              <span className="text-[9px] uppercase font-mono tracking-widest bg-art-bg text-art-ink/60 py-0.5 px-2 rounded-none border border-art-ink/10">
                Autoatendimento
              </span>
            </h1>
            <p className="text-[11px] text-art-ink/50 uppercase tracking-wider font-medium">
              Curadoria de produtos frescos, locais e artesanais
            </p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 border border-art-ink/10 rounded-none hover:bg-art-bg text-art-ink flex items-center gap-1.5 transition-colors focus:outline-none"
            title={isMuted ? 'Ativar som dos beeps' : 'Silenciar som'}
          >
            {isMuted ? '🔈 Sem Beep' : '🔊 Com Beep'}
          </button>
          <button
            onClick={handleResetCatalog}
            className="text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 border border-art-ink/10 rounded-none hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-art-ink flex items-center gap-1.5 transition-colors focus:outline-none"
            title="Resetar para a prateleira original"
          >
            <RotateCcw size={12} />
            Resetar
          </button>
          <button
            id="btn-open-create-product"
            onClick={() => setIsCustomProductOpen(true)}
            className="bg-art-ink hover:bg-art-accent text-white text-[10px] font-bold tracking-widest uppercase px-4 py-2.5 rounded-none flex items-center gap-1.5 transition-all focus:outline-none"
          >
            <Plus size={13} strokeWidth={2.5} />
            Novo Produto
          </button>
        </div>
      </header>

      {/* Main Grid Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: SEARCH, CATEGORIES, SHELVES - Takes 7 Cols */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* View Mode Tabs Selector */}
          <div className="flex bg-white border border-art-ink/10 p-1 rounded-none shadow-xs">
            <button
              onClick={() => setViewMode('classic')}
              className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest text-center cursor-pointer transition-all ${
                viewMode === 'classic'
                  ? 'bg-art-ink text-white shadow-xs'
                  : 'text-art-ink/50 hover:text-art-ink hover:bg-art-bg/30'
              }`}
            >
              📋 Prateleiras Clássicas
            </button>
            <button
              onClick={() => setViewMode('walk')}
              className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest text-center cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                viewMode === 'walk'
                  ? 'bg-art-ink text-white shadow-xs'
                  : 'text-art-ink/50 hover:text-art-ink hover:bg-art-bg/30'
              }`}
            >
              🚶‍♂️ Passeio Virtual pelo Mercado
              <span className={`text-[8px] px-1.5 py-0.5 rounded-none font-mono ${viewMode === 'walk' ? 'bg-art-accent text-white' : 'bg-art-bg text-art-ink/60'}`}>
                NOVO
              </span>
            </button>
          </div>

          {viewMode === 'walk' ? (
            <MarketWalkthrough
              products={products}
              cart={cart}
              onAddToCart={handleAddToCart}
              onRemoveFromCart={handleRemoveFromCart}
              onTriggerCheckout={() => setIsCheckoutOpen(true)}
              isMuted={isMuted}
            />
          ) : (
            <>
              {/* Search and Categories Toolbar card */}
              <div className="bg-white rounded-none p-6 border border-art-ink/10 shadow-xs space-y-5">
                <h2 className="text-xs font-bold text-art-ink/40 uppercase tracking-widest flex items-center gap-2">
                  <span>EXPLORAR PRATELEIRAS</span>
                  <span className="bg-art-bg text-art-ink/60 normal-case font-mono text-[10px] font-bold py-0.5 px-2">
                    {products.length} catalogados
                  </span>
                </h2>

                {/* Search Input wrapper */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-3 text-art-ink/40" size={16} />
                  <input
                    id="search-products-input"
                    type="text"
                    placeholder="Pesquisar por nome... (ex: Maçã, Leite, Carne...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-art-bg/30 border border-art-ink/10 focus:border-art-ink focus:bg-white rounded-none pl-10 pr-4 py-2.5 text-xs text-art-ink outline-none transition-all placeholder:text-art-ink/30 font-medium"
                  />
                </div>

                {/* Horizontal Category selector */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-art-ink/40 uppercase tracking-widest block">
                    Filtrar por Categoria
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-0.5 scrollbar-none border-b border-slate-100">
                    {['Todas', 'Hortifruti', 'Padaria', 'Laticínios', 'Açougue', 'Mercearia', 'Bebidas'].map((cat) => {
                      const isSelected = selectedCategory === cat;
                      const icon = cat === 'Todas' ? '📦' : CATEGORY_ICONS[cat];
                      return (
                        <button
                          key={cat}
                          id={`category-filter-${cat}`}
                          onClick={() => setSelectedCategory(cat as any)}
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-none text-[11px] font-bold uppercase tracking-wider whitespace-nowrap border transition-all ${
                            isSelected
                              ? 'bg-art-ink border-art-ink text-white shadow-xs'
                              : 'bg-white border-slate-200 text-art-ink/60 hover:border-art-ink hover:text-art-ink'
                          }`}
                        >
                          <span className="text-sm">{icon}</span>
                          <span>{cat}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Shelves Cards Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-art-ink/10 pb-2">
                  <h3 className="text-art-ink/70 font-serif italic text-lg">
                    Seção: <span className="font-bold font-serif">{selectedCategory}</span>
                  </h3>
                  {searchQuery && (
                    <span className="text-[11px] font-mono uppercase tracking-wider text-art-ink/40">
                      Encontrados: <strong>{filteredProducts.length}</strong>
                    </span>
                  )}
                </div>

                {filteredProducts.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-dashed border-art-ink/20 rounded-none p-12 text-center"
                  >
                    <div className="text-4xl mb-3 select-none">🌾</div>
                    <h4 className="font-serif italic text-xl text-art-ink mb-1.5">Nenhum item na seção</h4>
                    <p className="text-xs text-art-ink/50 max-w-sm mx-auto mb-4 leading-relaxed">
                      Não temos "{searchQuery}" nessa categoria. Deseja criar este produto e adicioná-lo à nossa prateleira artesanal?
                    </p>
                    <button
                      onClick={() => setIsCustomProductOpen(true)}
                      className="bg-art-ink hover:bg-art-accent text-white text-[10px] font-bold tracking-widest uppercase py-2.5 px-4 rounded-none inline-flex items-center gap-1.5 transition-colors focus:outline-none"
                    >
                      <Plus size={12} strokeWidth={2.5} />
                      Criar {searchQuery || 'Novo Produto'}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    layout
                    className="grid grid-cols-2 sm:grid-cols-3 gap-5"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredProducts.map((product) => {
                        const cartItem = cart.find((item) => item.product.id === product.id);
                        return (
                          <ProductCard
                            key={product.id}
                            product={product}
                            quantityInCart={cartItem ? cartItem.quantity : 0}
                            onAdd={handleAddToCart}
                            onRemove={handleRemoveFromCart}
                          />
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Column: BASKET / SHOPPING CART - Takes 5 Cols */}
        <div className="lg:col-span-5 lg:sticky lg:top-[96px] space-y-6">
          <div className="bg-white rounded-none border border-art-ink/10 shadow-xs overflow-hidden flex flex-col">
            {/* Cart Header */}
            <div className="bg-art-ink text-white px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="bg-white/10 text-art-highlight h-8 w-8 rounded-none flex items-center justify-center">
                  <ShoppingBag size={16} />
                </div>
                <div>
                  <h2 className="font-serif italic text-2xl font-light text-white leading-none">Sua Cesta</h2>
                  <p className="text-[9px] uppercase tracking-wider text-white/50 mt-1 font-mono">
                    {totalItemsCount} {totalItemsCount === 1 ? 'item selecionado' : 'itens selecionados'}
                  </p>
                </div>
              </div>

              {cart.length > 0 && (
                <button
                  id="btn-empty-cart"
                  onClick={() => {
                    if (confirm('Deseja realmente esvaziar o cesto de compras?')) {
                      setCart([]);
                    }
                  }}
                  className="text-[10px] font-bold uppercase tracking-widest text-red-300 hover:text-red-200 transition-colors py-1 px-2 hover:bg-white/5"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Cart Body: Items list */}
            <div className="p-6 divide-y divide-slate-100 max-h-[380px] overflow-y-auto bg-art-bg/10">
              {cart.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="text-4xl mb-4 select-none opacity-40">🧺</div>
                  <h3 className="font-serif italic text-lg text-art-ink/70 mb-1">Cesto vazio</h3>
                  <p className="text-xs text-art-ink/40 max-w-xs mx-auto leading-relaxed">
                    Clique no botão <strong className="text-art-ink font-semibold">Adicionar</strong> nos produtos das prateleiras para encher o seu cesto.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 pb-3">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.div
                        id={`cart-item-${item.product.id}`}
                        key={item.product.id}
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -15 }}
                        className="flex items-center justify-between bg-white p-3 rounded-none border border-art-ink/5 hover:border-art-ink/20 transition-all shadow-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl bg-art-bg h-9 w-9 flex items-center justify-center select-none">
                            {item.product.emoji}
                          </span>
                          <div>
                            <h4 className="font-serif italic font-medium text-sm text-art-ink">
                              {item.product.name}
                            </h4>
                            <p className="text-[10px] text-art-ink/40 font-mono mt-0.5">
                              {formatCurrency(item.product.price)} / {item.product.unit}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Item subtotal */}
                          <span className="font-serif italic font-medium text-art-ink text-sm">
                            {formatCurrency(item.product.price * item.quantity)}
                          </span>

                          {/* Quick modifier controls */}
                          <div className="flex items-center gap-1.5 bg-art-bg p-0.5 border border-art-ink/10">
                            <button
                              id={`cart-item-decrease-${item.product.id}`}
                              onClick={() => handleRemoveFromCart(item.product)}
                              className="text-art-ink hover:bg-art-ink hover:text-white p-1"
                            >
                              <Plus size={9} className="rotate-45" />
                            </button>
                            <span className="text-[11px] font-bold text-art-ink font-mono w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              id={`cart-item-increase-${item.product.id}`}
                              onClick={() => handleAddToCart(item.product)}
                              className="text-art-ink hover:bg-art-ink hover:text-white p-1"
                            >
                              <Plus size={9} />
                            </button>
                          </div>

                          {/* Trash row delete */}
                          <button
                            id={`cart-item-delete-${item.product.id}`}
                            onClick={() => handleDeleteFromCart(item.product)}
                            className="text-art-ink/20 hover:text-red-600 p-1 transition-colors"
                            title="Remover produto completamente"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Spending Budget Analysis (Visual segmented progress tracker) */}
            {cart.length > 0 && (
              <div className="bg-art-bg/30 border-t border-b border-art-ink/10 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[9px] font-bold text-art-ink/50 uppercase tracking-widest flex items-center gap-1.5">
                    <Info size={11} className="text-art-ink/40" />
                    Distribuição de Gastos
                  </h3>
                  <span className="text-[9px] font-mono text-art-ink/40 font-bold uppercase tracking-wider">
                    Proporção %
                  </span>
                </div>

                {/* Segmented Bar */}
                <div className="w-full h-1.5 bg-art-ink/10 rounded-none flex overflow-hidden">
                  {(Object.entries(categoryBudgets) as [Category, number][]).map(([cat, amt]) => {
                    const ratio = (amt / cartSubtotal) * 100;
                    const colors = CATEGORY_COLORS[cat] || { fill: 'bg-slate-500' };
                    return (
                      <div
                        key={cat}
                        className={`${colors.fill} h-full transition-all duration-500`}
                        style={{ width: `${ratio}%` }}
                        title={`${cat}: ${formatCurrency(amt)} (${ratio.toFixed(0)}%)`}
                      />
                    );
                  })}
                </div>

                {/* Legend list of expenditure */}
                <div className="grid grid-cols-2 gap-2 text-[9px]">
                  {(Object.entries(categoryBudgets) as [Category, number][]).map(([cat, amt]) => {
                    const ratio = (amt / cartSubtotal) * 100;
                    const colors = CATEGORY_COLORS[cat] || { text: 'text-slate-600', bg: 'bg-slate-100' };
                    return (
                      <div key={cat} className="flex items-center justify-between p-1.5 bg-white border border-art-ink/5">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-1.5 w-1.5 rounded-none ${CATEGORY_COLORS[cat]?.fill}`} />
                          <span className="font-bold text-art-ink/70 uppercase tracking-wider">{cat}</span>
                        </div>
                        <span className="font-mono text-art-ink/80 font-bold">
                          {formatCurrency(amt)} ({ratio.toFixed(0)}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cart Footer / Totals & Checkout */}
            <div className="bg-art-bg/40 p-6 space-y-4 border-t border-art-ink/5">
              <div className="space-y-2 font-mono text-[11px] uppercase tracking-wide">
                <div className="flex justify-between text-art-ink/50">
                  <span>Subtotal</span>
                  <span className="font-bold">{formatCurrency(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-art-ink/50">
                  <span>Tributos Estimados (30%)</span>
                  <span>{formatCurrency(cartTaxesEstimate)}</span>
                </div>
                <div className="border-t border-art-ink/10 my-2 pt-3 flex justify-between items-baseline">
                  <span className="text-art-ink font-serif italic text-sm font-semibold normal-case">Valor Total:</span>
                  <span className="font-serif font-bold text-art-ink text-2xl italic">
                    {formatCurrency(finalPrice)}
                  </span>
                </div>
              </div>

              {cart.length > 0 ? (
                <button
                  id="btn-trigger-checkout"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full bg-art-accent hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-[0.2em] py-4 rounded-none flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShoppingBag size={14} />
                  Finalizar Pedido
                  <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  disabled
                  className="w-full bg-art-ink/5 text-art-ink/30 text-xs font-bold uppercase tracking-widest py-4 rounded-none flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  Adicione produtos para prosseguir
                </button>
              )}
              <p className="text-center font-sans text-[9px] uppercase tracking-wider text-art-ink/40 mt-1">
                Entrega estimada: 45 min
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Global Interactive Modals */}

      {/* 1. Modal for adding custom products */}
      <AddCustomProductModal
        isOpen={isCustomProductOpen}
        onClose={() => setIsCustomProductOpen(false)}
        onAddProduct={handleAddCustomProduct}
      />

      {/* 2. Modal for simulating payment checkout terminal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        totalPrice={finalPrice}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* 3. Modal for showing thermal printed receipt */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        receipt={activeReceipt}
      />

      {/* Footer copyright */}
      <footer className="mt-auto bg-white border-t border-art-ink/10 py-8 text-center text-[11px] text-art-ink/40 space-y-1">
        <p className="font-serif italic">© 2026 A Dispensa • Atendimento de Autoatendimento Selecionado.</p>
        <p className="font-sans normal-case text-[9px] text-art-ink/30">
          Esta é uma simulação educacional sem fins comerciais. Todos os preços e produtos são ilustrativos.
        </p>
      </footer>
    </div>
  );
}
