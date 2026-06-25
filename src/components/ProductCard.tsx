import { motion } from 'motion/react';
import { Plus, Minus, Tag } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency } from '../utils';

interface ProductCardProps {
  key?: string;
  product: Product;
  quantityInCart: number;
  onAdd: (product: Product) => void;
  onRemove: (product: Product) => void;
}

export default function ProductCard({
  product,
  quantityInCart,
  onAdd,
  onRemove,
}: ProductCardProps) {
  return (
    <motion.div
      id={`product-card-${product.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, borderColor: '#1A1A1A', boxShadow: '0 8px 20px -8px rgba(26, 26, 26, 0.15)' }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`relative bg-white border p-5 flex flex-col justify-between overflow-hidden transition-all duration-300 rounded-none ${
        quantityInCart > 0
          ? 'border-art-ink ring-1 ring-art-ink/10 shadow-xs'
          : 'border-slate-200'
      }`}
    >
      {/* Category indicator pill */}
      <div className="absolute top-3 left-3 flex items-center gap-1 bg-art-bg text-art-ink/60 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1">
        {product.category}
      </div>

      {/* Cart quantity badge */}
      {quantityInCart > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 right-3 bg-art-accent text-white font-mono font-bold text-[10px] h-5 w-5 rounded-full flex items-center justify-center shadow-xs"
        >
          {quantityInCart}
        </motion.div>
      )}

      {/* Emoji & Info */}
      <div className="flex flex-col items-center pt-5 pb-3">
        <span className="text-4xl my-3 select-none filter drop-shadow-sm transition-transform hover:scale-110 duration-200" role="img" aria-label={product.name}>
          {product.emoji}
        </span>
        <h3 className="font-serif italic text-xl text-art-ink text-center tracking-tight min-h-[44px] flex items-center justify-center font-medium px-1">
          {product.name}
        </h3>
        <p className="text-[11px] text-art-ink/40 font-mono mt-0.5 tracking-wide uppercase">
          por {product.unit}
        </p>
      </div>

      {/* Action panel */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-center mb-3">
          <span className="font-serif font-medium text-art-ink text-lg italic">
            {formatCurrency(product.price)}
          </span>
        </div>

        {quantityInCart > 0 ? (
          <div className="flex items-center justify-between bg-art-bg border border-art-ink/10 p-0.5 rounded-none overflow-hidden">
            <button
              id={`btn-decrease-${product.id}`}
              onClick={() => onRemove(product)}
              className="bg-white hover:bg-art-ink hover:text-white text-art-ink h-7 w-7 rounded-none flex items-center justify-center transition-colors shadow-xs focus:outline-none"
              title="Remover uma unidade"
            >
              <Minus size={11} />
            </button>
            <span className="font-bold text-art-ink text-[11px] font-mono select-none uppercase tracking-wide">
              {quantityInCart} no cesto
            </span>
            <button
              id={`btn-increase-${product.id}`}
              onClick={() => onAdd(product)}
              className="bg-art-ink hover:bg-art-accent text-white h-7 w-7 rounded-none flex items-center justify-center transition-colors shadow-xs focus:outline-none"
              title="Adicionar mais uma unidade"
            >
              <Plus size={11} />
            </button>
          </div>
        ) : (
          <button
            id={`btn-add-${product.id}`}
            onClick={() => onAdd(product)}
            className="w-full bg-art-ink hover:bg-art-accent text-white text-[10px] font-bold tracking-widest uppercase py-2.5 px-4 rounded-none flex items-center justify-center gap-1.5 transition-colors focus:outline-none"
          >
            <Plus size={12} strokeWidth={2.5} />
            Adicionar
          </button>
        )}
      </div>
    </motion.div>
  );
}
