import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Sparkles } from 'lucide-react';
import { Product, Category } from '../types';

interface AddCustomProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
}

const CATEGORIES: Category[] = ['Hortifruti', 'Padaria', 'Laticínios', 'Açougue', 'Mercearia', 'Bebidas'];
const POPULAR_EMOJIS = ['🍕', '🍔', '🍟', '🍩', '🍿', '🍦', '🍪', '🍍', '🍉', '🥑', '🍗', '🍜', '🍤', '🥫', '🧼', '🧴', '🧻', '🧃', '🧉', '🍋'];

export default function AddCustomProductModal({
  isOpen,
  onClose,
  onAddProduct,
}: AddCustomProductModalProps) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🍕');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('un');
  const [category, setCategory] = useState<Category>('Mercearia');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Por favor, informe o nome do produto.');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setError('Por favor, informe um preço válido maior que R$ 0,00.');
      return;
    }

    onAddProduct({
      name: name.trim(),
      emoji,
      price: numPrice,
      unit: unit || 'un',
      category,
    });

    // Reset form
    setName('');
    setEmoji('🍕');
    setPrice('');
    setUnit('un');
    setCategory('Mercearia');
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative bg-white w-full max-w-md rounded-none shadow-2xl overflow-hidden z-10 border-2 border-art-ink"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-art-bg border-b border-art-ink/10 px-6 py-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-art-accent" />
                <h2 className="font-serif italic font-semibold text-art-ink text-lg">Criar Novo Produto</h2>
              </div>
              <button
                id="btn-close-custom-product-modal"
                onClick={onClose}
                className="text-art-ink/50 hover:text-art-ink p-1.5 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 text-red-800 text-[11px] font-bold uppercase tracking-wider p-3 rounded-none border border-red-200">
                  {error}
                </div>
              )}

              {/* Name Input */}
              <div>
                <label className="block text-[9px] font-bold text-art-ink/40 uppercase tracking-widest mb-1.5 font-mono">
                  Nome do Produto
                </label>
                <input
                  type="text"
                  placeholder="Ex: Pizza Calabresa, Detergente..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-art-bg/30 border border-art-ink/10 focus:border-art-ink focus:bg-white rounded-none px-4 py-2.5 text-xs text-art-ink outline-none transition-colors"
                  maxLength={30}
                  required
                />
              </div>

              {/* Emoji Selector */}
              <div>
                <label className="block text-[9px] font-bold text-art-ink/40 uppercase tracking-widest mb-1.5 font-mono">
                  Escolha um Emoji ou Símbolo
                </label>
                <div className="flex gap-2.5 items-center bg-art-bg/30 border border-art-ink/10 rounded-none p-3">
                  <span className="text-3xl bg-white w-14 h-14 rounded-none flex items-center justify-center border border-art-ink/10 shadow-xs select-none">
                    {emoji}
                  </span>
                  <div className="grid grid-cols-6 gap-1.5 max-h-[85px] overflow-y-auto flex-1 pr-1">
                    {POPULAR_EMOJIS.map((e) => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => setEmoji(e)}
                        className={`text-xl p-1 rounded-none hover:bg-white transition-all border select-none cursor-pointer ${
                          emoji === e ? 'border-art-ink bg-white' : 'border-transparent'
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Price & Unit Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-art-ink/40 uppercase tracking-widest mb-1.5 font-mono">
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-art-bg/30 border border-art-ink/10 focus:border-art-ink focus:bg-white rounded-none px-4 py-2.5 text-xs font-mono text-art-ink outline-none transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-art-ink/40 uppercase tracking-widest mb-1.5 font-mono">
                    Unidade de Venda
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-art-bg/30 border border-art-ink/10 focus:border-art-ink focus:bg-white rounded-none px-4 py-2.5 text-xs text-art-ink outline-none transition-colors font-mono"
                  >
                    <option value="un">Unidade (un)</option>
                    <option value="kg">Quilo (kg)</option>
                    <option value="L">Litro (L)</option>
                    <option value="200g">Pote 200g</option>
                    <option value="500g">Pacote 500g</option>
                    <option value="1kg">Pacote 1kg</option>
                  </select>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[9px] font-bold text-art-ink/40 uppercase tracking-widest mb-1.5 font-mono">
                  Categoria
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`text-[10px] py-2 px-1 font-bold uppercase tracking-wider border transition-all text-center rounded-none cursor-pointer ${
                        category === cat
                          ? 'bg-art-ink border-art-ink text-white'
                          : 'bg-art-bg/30 border-art-ink/5 text-art-ink/60 hover:border-art-ink/30'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-art-bg hover:bg-art-ink/5 text-art-ink/70 text-[10px] font-bold uppercase tracking-widest py-3 rounded-none transition-colors focus:outline-none cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-art-accent hover:bg-emerald-800 text-white text-[10px] font-bold tracking-widest uppercase py-3 rounded-none flex items-center justify-center gap-1.5 transition-colors focus:outline-none cursor-pointer"
                >
                  <Plus size={14} strokeWidth={2.5} />
                  Criar Produto
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
