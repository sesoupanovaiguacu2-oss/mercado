import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  ArrowLeft,
  ArrowRight,
  Info,
  Clock,
  Weight,
  Footprints,
  Sparkles,
  Barcode,
  ShoppingBag,
  HelpCircle,
} from 'lucide-react';
import { Product, CartItem, Category } from '../types';
import { formatCurrency, playScanSound, playRemoveSound, playFootstepSound } from '../utils';

interface MarketWalkthroughProps {
  products: Product[];
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (product: Product) => void;
  onTriggerCheckout: () => void;
  isMuted: boolean;
}

type AisleID = 'entrance' | 'hortifruti' | 'padaria' | 'laticinios' | 'acougue' | 'mercearia' | 'bebidas' | 'checkout';

interface AisleConfig {
  id: AisleID;
  name: string;
  alias: string;
  category: Category | null;
  emoji: string;
  color: string;
  description: string;
  ambientNote: string;
}

const AISLES: AisleConfig[] = [
  {
    id: 'entrance',
    name: 'Entrada e Recepção',
    alias: 'Saguão de Entrada',
    category: null,
    emoji: '🚪',
    color: 'border-slate-300 bg-slate-50',
    description: 'O ranger suave do portão de ferro trabalhado e o brilho morno da iluminação vintage convidam você a entrar. Retire seu cesto de vime tecido à mão para começar sua curadoria de compras rústicas.',
    ambientNote: 'Pegue um cesto para iniciar seu passeio.',
  },
  {
    id: 'hortifruti',
    name: 'Avenida das Cores',
    alias: 'Hortifruti Orgânico',
    category: 'Hortifruti',
    emoji: '🥦',
    color: 'border-emerald-600 bg-emerald-50/50',
    description: 'Cestas de madeira suspensas e caixotes rústicos expõem folhagens frescas orvalhadas, tomates vermelhos brilhantes e cítricos perfumados, colhidos hoje cedo em pequenas hortas cooperativas da região.',
    ambientNote: 'Verduras e frutas frescas com aroma de terra molhada.',
  },
  {
    id: 'padaria',
    name: 'Beco do Trigo',
    alias: 'Padaria Artesanal',
    category: 'Padaria',
    emoji: '🥖',
    color: 'border-amber-600 bg-amber-50/50',
    description: 'O aroma reconfortante de fermentação natural (levain) e açúcar mascavo envolve você. Pães de casca espessa e croissants folhados amanteigados repousam sobre linho cru e prateleiras de carvalho aquecidas.',
    ambientNote: 'Pães artesanais recém-saídos do forno de pedra.',
  },
  {
    id: 'laticinios',
    name: 'Praça do Leite',
    alias: 'Laticínios e Queijos',
    category: 'Laticínios',
    emoji: '🥛',
    color: 'border-blue-600 bg-blue-50/50',
    description: 'Uma vitrine fria de azulejos brancos clássicos protege queijos curados artesanais da Serra da Canastra, manteigas puras batidas à mão e iogurtes naturais cremosos envasados em delicados potes de vidro.',
    ambientNote: 'Laticínios nobres de pequenos produtores rurais.',
  },
  {
    id: 'acougue',
    name: 'Alameda das Carnes',
    alias: 'Cortes Especiais',
    category: 'Açougue',
    emoji: '🥩',
    color: 'border-red-600 bg-red-50/50',
    description: 'Cortes nobres selecionados com procedência certificada e sustentável. Embutidos maturados com ervas frescas e linguiças artesanais defumadas repousam sob ganchos de latão polido.',
    ambientNote: 'Cortes nobres e temperos artesanais.',
  },
  {
    id: 'mercearia',
    name: 'Estação dos Grãos',
    alias: 'Mercearia Fina',
    category: 'Mercearia',
    emoji: '🌾',
    color: 'border-purple-600 bg-purple-50/50',
    description: 'Sacos de juta transbordam grãos aromáticos, enquanto garrafas escuras de azeite extravirgem prensado a frio, cafés torrados artesanalmente e barras de chocolate de cacau fino perfumam suavemente este corredor.',
    ambientNote: 'Especiarias de alta qualidade, massas e azeites.',
  },
  {
    id: 'bebidas',
    name: 'Fonte das Bebidas',
    alias: 'Bebidas e Cervejas',
    category: 'Bebidas',
    emoji: '🥤',
    color: 'border-orange-600 bg-orange-50/50',
    description: 'Uma adega de madeira escura com cervejas de microcervejarias independentes, sucos de frutas puras prensados a frio e águas de fontes serranas. Rótulos locais contam histórias de produtores independentes.',
    ambientNote: 'Sucos prensados a frio e cervejas artesanais.',
  },
  {
    id: 'checkout',
    name: 'Área de Checkout',
    alias: 'Autoatendimento',
    category: null,
    emoji: '💳',
    color: 'border-art-ink bg-white',
    description: 'Luzes acolhedoras iluminam os elegantes caixas de autoatendimento feitos de ferro e madeira de demolição. Aproxime seu cesto, passe os itens e imprima seu Cupom Fiscal Paulista procedural.',
    ambientNote: 'Pronto para finalizar? Aproxime-se do terminal!',
  },
];

export default function MarketWalkthrough({
  products,
  cart,
  onAddToCart,
  onRemoveFromCart,
  onTriggerCheckout,
  isMuted,
}: MarketWalkthroughProps) {
  const [activeAisleId, setActiveAisleId] = useState<AisleID>('entrance');
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [scanningProductId, setScanningProductId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-ticking shopping timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Keyboard navigation handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in some inputs (though in walk mode there are few)
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'SELECT') {
        return;
      }

      const currentIndex = AISLES.findIndex((a) => a.id === activeAisleId);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        if (currentIndex < AISLES.length - 1) {
          const nextAisle = AISLES[currentIndex + 1]!;
          changeAisle(nextAisle.id);
        }
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        if (currentIndex > 0) {
          const prevAisle = AISLES[currentIndex - 1]!;
          changeAisle(prevAisle.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeAisleId]);

  const changeAisle = (id: AisleID) => {
    if (id !== activeAisleId) {
      if (!isMuted) playFootstepSound();
      setActiveAisleId(id);
    }
  };

  const activeAisle = AISLES.find((a) => a.id === activeAisleId)!;

  // Filter products for the current aisle category
  const aisleProducts = activeAisle.category
    ? products.filter((p) => p.category === activeAisle.category)
    : [];

  // Calculate simulated basket weight (different products have different simulated weights)
  const calculateBasketWeight = () => {
    let weight = 0;
    cart.forEach((item) => {
      // Simulate weight: liquids and fruits are heavier, units are lighter
      if (item.product.category === 'Bebidas') {
        weight += 1.2 * item.quantity; // 1.2 kg per beverage average
      } else if (item.product.category === 'Hortifruti') {
        weight += 0.6 * item.quantity; // 600g per fruit portion average
      } else if (item.product.category === 'Açougue') {
        weight += 0.8 * item.quantity; // 800g per cut average
      } else {
        weight += 0.25 * item.quantity; // 250g average
      }
    });
    return parseFloat(weight.toFixed(2));
  };

  const basketWeight = calculateBasketWeight();

  // Handle adding product with laser scanning effect
  const handleScanProduct = (product: Product) => {
    setScanningProductId(product.id);
    onAddToCart(product);
    setTimeout(() => {
      setScanningProductId(null);
    }, 400); // laser scanning line animation duration
  };

  return (
    <div
      ref={containerRef}
      className="bg-white rounded-none p-6 border border-art-ink/10 shadow-xs space-y-6 select-none relative focus:outline-none"
      tabIndex={0}
    >
      {/* Dynamic Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-art-ink/10 pb-4">
        <div>
          <h2 className="text-xs font-bold text-art-ink/40 uppercase tracking-widest flex items-center gap-2">
            <span>PASSEIO INTERATIVO</span>
            <span className="bg-art-accent text-white font-mono text-[9px] font-bold py-0.5 px-2 uppercase tracking-wide">
              Simulador Ativo
            </span>
          </h2>
          <h1 className="text-xl font-serif italic font-semibold text-art-ink mt-1 flex items-center gap-2">
            <span>{activeAisle.emoji}</span>
            <span>{activeAisle.name}</span>
          </h1>
        </div>

        {/* Mini HUD Stats */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="bg-art-bg/60 border border-art-ink/5 px-3 py-1.5 flex items-center gap-2 text-art-ink/70">
            <Clock size={12} className="text-art-ink/40" />
            <div className="text-left leading-none">
              <p className="text-[8px] font-bold text-art-ink/40 uppercase tracking-wider">Tempo</p>
              <p className="font-mono text-xs font-bold mt-0.5">{formatTime(secondsElapsed)}</p>
            </div>
          </div>

          <div className="bg-art-bg/60 border border-art-ink/5 px-3 py-1.5 flex items-center gap-2 text-art-ink/70">
            <Weight size={12} className="text-art-ink/40" />
            <div className="text-left leading-none">
              <p className="text-[8px] font-bold text-art-ink/40 uppercase tracking-wider">Cesto</p>
              <p className="font-mono text-xs font-bold mt-0.5">{basketWeight} kg</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Map (Left) & Aisle Display (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* MAP & NAVIGATION HUB: 4 Cols */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-art-bg/20 border border-art-ink/10 p-4 rounded-none space-y-3 relative">
            <div className="flex items-center justify-between">
              <h3 className="text-[9px] font-bold text-art-ink/50 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                <Compass size={12} className="text-art-ink/40 animate-pulse" />
                PLANTA DE "A DISPENSA"
              </h3>
              <span className="text-[8px] font-bold text-art-ink/30 uppercase tracking-wider">Clique para andar</span>
            </div>

            {/* Interactive Blueprint Map Grid */}
            <div className="relative border border-art-ink/10 bg-white aspect-[5/4] p-3 grid grid-cols-3 grid-rows-3 gap-2 overflow-hidden">
              
              {/* Connection Paths (rendered behind) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg">
                <line x1="16%" y1="20%" x2="50%" y2="20%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="50%" y1="20%" x2="83%" y2="20%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="83%" y1="20%" x2="83%" y2="50%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="83%" y1="50%" x2="50%" y2="50%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="50%" y1="50%" x2="16%" y2="50%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="16%" y1="50%" x2="16%" y2="80%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="16%" y1="80%" x2="50%" y2="80%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="50%" y1="80%" x2="83%" y2="80%" stroke="#1A1A1A" strokeWidth="2" strokeDasharray="4 3" />
              </svg>

              {/* Map Nodes (Interactive Rooms) */}
              {AISLES.map((aisle, idx) => {
                const isActive = activeAisleId === aisle.id;
                
                // Map logical grid positions to CSS grid cell row/col
                // Entrance (Row 1, Col 1), Hortifruti (Row 1, Col 2), Padaria (Row 1, Col 3)
                // Laticinios (Row 2, Col 3), Açougue (Row 2, Col 2), Mercearia (Row 2, Col 1)
                // Bebidas (Row 3, Col 1), Checkout (Row 3, Col 2)
                let gridStyle = '';
                if (aisle.id === 'entrance') gridStyle = 'col-start-1 row-start-1';
                else if (aisle.id === 'hortifruti') gridStyle = 'col-start-2 row-start-1';
                else if (aisle.id === 'padaria') gridStyle = 'col-start-3 row-start-1';
                else if (aisle.id === 'laticinios') gridStyle = 'col-start-3 row-start-2';
                else if (aisle.id === 'acougue') gridStyle = 'col-start-2 row-start-2';
                else if (aisle.id === 'mercearia') gridStyle = 'col-start-1 row-start-2';
                else if (aisle.id === 'bebidas') gridStyle = 'col-start-1 row-start-3';
                else if (aisle.id === 'checkout') gridStyle = 'col-start-2 row-start-3';

                return (
                  <button
                    key={aisle.id}
                    onClick={() => changeAisle(aisle.id)}
                    className={`relative flex flex-col items-center justify-center border text-center transition-all p-1 cursor-pointer select-none group outline-none ${gridStyle} ${
                      isActive
                        ? 'border-art-ink bg-art-ink text-white font-bold scale-102 z-10 shadow-xs'
                        : 'border-art-ink/10 bg-art-bg/30 text-art-ink hover:bg-white hover:border-art-ink/30'
                    }`}
                  >
                    <span className="text-base select-none">{aisle.emoji}</span>
                    <span className={`text-[7px] tracking-wider uppercase font-mono mt-1 font-bold ${isActive ? 'text-art-highlight' : 'text-art-ink/60 group-hover:text-art-ink'}`}>
                      {aisle.alias.split(' ')[0]}
                    </span>

                    {/* Active Avatar Dot marker */}
                    {isActive && (
                      <motion.span
                        layoutId="active-walker-marker"
                        className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-art-accent border border-white flex items-center justify-center text-[8px] text-white font-bold select-none"
                        transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                      >
                        🚶‍♂️
                      </motion.span>
                    )}
                  </button>
                );
              })}

              {/* Decorative Staff Only Office / Stock Room Node */}
              <div className="col-start-3 row-start-3 border border-dashed border-art-ink/10 bg-slate-50 flex flex-col items-center justify-center opacity-40">
                <span className="text-xs">🔒</span>
                <span className="text-[6px] uppercase tracking-widest mt-1 font-mono text-center">Depósito</span>
              </div>
            </div>

            {/* Compass / Navigation helper */}
            <div className="bg-white border border-art-ink/5 p-2.5 text-[9px] uppercase tracking-wider text-art-ink/50 space-y-1 font-mono">
              <div className="flex justify-between items-center text-art-ink/70">
                <span className="font-bold">Navegação por Teclado:</span>
                <span className="bg-art-bg border border-art-ink/10 px-1 py-0.5 rounded-none font-sans font-bold text-art-ink">
                  A / D ou ⬅️ / ➡️
                </span>
              </div>
              <p className="leading-relaxed font-sans normal-case text-art-ink/40">
                Use as teclas direcionais para andar lentamente pelos corredores virtuais com feedback sonoro de passos.
              </p>
            </div>
          </div>
        </div>

        {/* SHELF INTERACTIVE GRAPHICS: 7 Cols */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4 min-h-[380px]">
          
          {/* Ambient description block */}
          <div className="bg-art-bg/30 border-l-2 border-art-accent p-4 space-y-1.5">
            <span className="text-[8px] font-mono font-bold text-art-accent uppercase tracking-widest">
              Ambiente de Compra
            </span>
            <p className="text-xs text-art-ink/80 leading-relaxed font-serif italic">
              "{activeAisle.description}"
            </p>
            <p className="text-[10px] text-art-ink/40 flex items-center gap-1 font-medium pt-1">
              <Info size={11} className="text-art-accent" />
              <span>{activeAisle.ambientNote}</span>
            </p>
          </div>

          {/* ACTIVE AISLE CONTENT DISPLAY */}
          <div className="flex-1 flex flex-col justify-center">
            
            {/* 1. ENTRANCE VIEW */}
            {activeAisleId === 'entrance' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-10 space-y-5"
              >
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-art-accent/10 rounded-full blur-xl scale-120 animate-pulse"></div>
                  <span className="text-6xl relative select-none">🧺</span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif italic font-semibold text-xl text-art-ink">
                    Bem-vindo(a) à Dispensa Curada!
                  </h3>
                  <p className="text-xs text-art-ink/50 max-w-md mx-auto leading-relaxed">
                    Aqui, selecionamos alimentos orgânicos, pães artesanais, laticínios nobres de pequenos produtores rurais e cortes certificados.
                  </p>
                </div>
                <button
                  onClick={() => changeAisle('hortifruti')}
                  className="bg-art-ink hover:bg-art-accent text-white font-bold text-xs uppercase tracking-[0.2em] py-3.5 px-8 rounded-none transition-all flex items-center gap-2 mx-auto cursor-pointer"
                >
                  <Footprints size={14} />
                  Pegar Cesto e Entrar
                </button>
              </motion.div>
            )}

            {/* 2. PRODUCTS SHELF VIEW (For standard aisles) */}
            {activeAisle.category && (
              <div className="space-y-6">
                
                {/* Visual Wooden Shelves Container */}
                <div className="space-y-8 py-2">
                  {/* We divide the aisle products into shelves of 2 items max per row for cozy boutique alignment */}
                  {Array.from({ length: Math.ceil(aisleProducts.length / 2) }).map((_, rowIndex) => {
                    const rowProducts = aisleProducts.slice(rowIndex * 2, rowIndex * 2 + 2);
                    
                    return (
                      <div key={rowIndex} className="space-y-1 relative">
                        {/* Shelf items row */}
                        <div className="flex justify-around items-end gap-4 px-2">
                          {rowProducts.map((product) => {
                            const cartItem = cart.find((item) => item.product.id === product.id);
                            const countInCart = cartItem ? cartItem.quantity : 0;
                            const isScanning = scanningProductId === product.id;

                            return (
                              <div
                                key={product.id}
                                className="w-5/12 text-center group flex flex-col items-center relative mb-1.5"
                              >
                                {/* Floating scan multiplier alert */}
                                <AnimatePresence>
                                  {isScanning && (
                                    <motion.div
                                      initial={{ opacity: 0, y: -20, scale: 0.7 }}
                                      animate={{ opacity: 1, y: -45, scale: 1 }}
                                      exit={{ opacity: 0 }}
                                      className="absolute bg-art-accent text-white text-[9px] font-mono font-bold py-0.5 px-2 rounded-none z-20 pointer-events-none"
                                    >
                                      +1 🛒 (SCAN!)
                                    </motion.div>
                                  )}
                                </AnimatePresence>

                                {/* Physical looking product wrapper standing on shelf */}
                                <div className="relative bg-white border border-art-ink/10 hover:border-art-ink p-4 w-full h-32 flex flex-col items-center justify-between transition-all hover:shadow-md cursor-pointer select-none group-hover:scale-101"
                                     onClick={() => handleScanProduct(product)}
                                >
                                  {/* Holographic scanner laser sweep line on active click */}
                                  {isScanning && (
                                    <motion.div
                                      initial={{ top: '0%' }}
                                      animate={{ top: '100%' }}
                                      transition={{ duration: 0.35, ease: 'linear' }}
                                      className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-lg shadow-red-500/80 z-10 pointer-events-none"
                                    />
                                  )}

                                  <span className="text-4xl filter drop-shadow-xs select-none group-hover:scale-110 transition-transform duration-300">
                                    {product.emoji}
                                  </span>

                                  <div>
                                    <h4 className="font-serif italic font-medium text-xs text-art-ink truncate max-w-[110px]">
                                      {product.name}
                                    </h4>
                                    <p className="text-[9px] text-art-ink/40 font-mono mt-0.5">
                                      {formatCurrency(product.price)} / {product.unit}
                                    </p>
                                  </div>

                                  {/* Cart Badge counter indicator */}
                                  {countInCart > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 bg-art-ink text-white font-mono text-[9px] font-bold h-5 w-5 flex items-center justify-center border border-white">
                                      {countInCart}
                                    </span>
                                  )}
                                </div>

                                {/* Hanging Price Tag Label under the wooden shelf */}
                                <div className="w-16 h-8 bg-[#FAF8F5] border-l border-r border-b border-art-ink/10 mx-auto pt-1 shadow-xs flex flex-col items-center justify-center relative">
                                  {/* Fastener strings to the shelf */}
                                  <div className="absolute -top-2 left-3 w-[1px] h-2 border-l border-dashed border-art-ink/20"></div>
                                  <div className="absolute -top-2 right-3 w-[1px] h-2 border-r border-dashed border-art-ink/20"></div>
                                  
                                  <span className="text-[9px] font-mono font-bold text-art-ink">
                                    {formatCurrency(product.price).replace('R$', '').trim()}
                                  </span>
                                  <span className="text-[7px] font-mono text-art-ink/40 uppercase tracking-widest leading-none">
                                    cod.{product.id.substring(0, 3)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Solid Wooden Gourmet Shelf Plank */}
                        <div className="h-4 w-full bg-amber-900/90 border-t border-amber-800 border-b-2 border-amber-950 flex items-center justify-center relative shadow-sm">
                          {/* Wood grains detail */}
                          <div className="absolute inset-x-0 top-0.5 h-px bg-amber-800/60 opacity-50"></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* 3. CHECKOUT COUNTER STAND VIEW */}
            {activeAisleId === 'checkout' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-8 space-y-6"
              >
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-art-accent/10 rounded-full blur-xl scale-120 animate-pulse"></div>
                  <span className="text-6xl relative select-none">💳</span>
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-serif italic font-semibold text-xl text-art-ink">
                    Terminais de Autoatendimento
                  </h3>
                  <p className="text-xs text-art-ink/50 max-w-md mx-auto leading-relaxed">
                    Você carregou <strong className="text-art-ink font-semibold">{cart.reduce((acc, curr) => acc + curr.quantity, 0)} volumes</strong> no seu cesto. Passe no scanner eletrônico para concluir a compra e obter o cupom.
                  </p>
                </div>

                {cart.length > 0 ? (
                  <button
                    onClick={onTriggerCheckout}
                    className="bg-art-accent hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-[0.2em] py-4 px-8 rounded-none transition-all flex items-center gap-2 mx-auto cursor-pointer animate-bounce"
                  >
                    <Barcode size={14} />
                    Pagar no Terminal
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <div className="bg-art-bg/50 border border-art-ink/10 p-4 max-w-sm mx-auto">
                    <p className="text-xs text-art-ink/60 font-medium">
                      Seu cesto está vazio! Volte para as prateleiras e recolha os mantimentos antes de se aproximar dos caixas.
                    </p>
                    <button
                      onClick={() => changeAisle('hortifruti')}
                      className="mt-3 text-[10px] font-bold uppercase tracking-wider text-art-ink border border-art-ink/15 py-1.5 px-4 rounded-none hover:bg-white transition-all cursor-pointer"
                    >
                      ⬅️ Voltar ao Hortifruti
                    </button>
                  </div>
                )}
              </motion.div>
            )}

          </div>

          {/* LOWER CONTROL BAR: Walk Next/Back Steps */}
          <div className="flex items-center justify-between border-t border-art-ink/10 pt-4 bg-white select-none">
            <button
              onClick={() => {
                const currentIndex = AISLES.findIndex((a) => a.id === activeAisleId);
                if (currentIndex > 0) {
                  changeAisle(AISLES[currentIndex - 1]!.id);
                }
              }}
              disabled={activeAisleId === 'entrance'}
              className={`text-[10px] font-bold uppercase tracking-wider py-2 px-4 border rounded-none flex items-center gap-1 transition-all outline-none ${
                activeAisleId === 'entrance'
                  ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                  : 'border-art-ink/10 text-art-ink hover:bg-art-bg cursor-pointer'
              }`}
            >
              <ArrowLeft size={12} />
              Voltar
            </button>

            {/* Quick Location Badge */}
            <span className="font-mono text-[9px] text-art-ink/50 font-bold uppercase tracking-widest bg-art-bg py-1 px-3 border border-art-ink/5">
              Etapa {AISLES.findIndex((a) => a.id === activeAisleId) + 1} de {AISLES.length}
            </span>

            {activeAisleId === 'checkout' ? (
              <button
                onClick={onTriggerCheckout}
                disabled={cart.length === 0}
                className={`text-[10px] font-bold uppercase tracking-wider py-2 px-4 border rounded-none flex items-center gap-1 transition-all outline-none ${
                  cart.length === 0
                    ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'bg-art-accent text-white border-art-accent hover:bg-emerald-800 cursor-pointer font-extrabold'
                }`}
              >
                <Barcode size={12} />
                Pagar Agora
              </button>
            ) : (
              <button
                onClick={() => {
                  const currentIndex = AISLES.findIndex((a) => a.id === activeAisleId);
                  if (currentIndex < AISLES.length - 1) {
                    changeAisle(AISLES[currentIndex + 1]!.id);
                  }
                }}
                className="text-[10px] font-bold uppercase tracking-wider py-2 px-4 border border-art-ink/10 text-art-ink hover:bg-art-bg rounded-none flex items-center gap-1 transition-all cursor-pointer outline-none"
              >
                Avançar
                <ArrowRight size={12} />
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
