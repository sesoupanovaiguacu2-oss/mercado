import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CreditCard, Banknote, QrCode, CheckCircle2, RefreshCw, ArrowRight } from 'lucide-react';
import { CartItem, PaymentMethod } from '../types';
import { formatCurrency, playSuccessSound } from '../utils';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalPrice: number;
  onPaymentSuccess: (method: PaymentMethod, paidAmount: number) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  totalPrice,
  onPaymentSuccess,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'method' | 'paying' | 'success'>('method');
  const [method, setMethod] = useState<PaymentMethod>('pix');
  const [paidAmount, setPaidAmount] = useState<number>(totalPrice);
  const [processingText, setProcessingText] = useState('Iniciando transação...');
  const [progress, setProgress] = useState(0);
  const [pinCode, setPinCode] = useState('');
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [confetti, setConfetti] = useState<Array<{
    id: number;
    x: number;
    y: number;
    color: string;
    delay: number;
    scale: number;
    rotation: number;
    shape: 'circle' | 'square' | 'triangle';
  }>>([]);

  // Generate confetti when step changes to success
  useEffect(() => {
    if (step === 'success') {
      const colors = [
        '#3E5C45', // green-forest / --color-art-accent
        '#D9E021', // yellow / --color-art-highlight
        '#1A1A1A', // dark ink
        '#E07A5F', // terracotta
        '#81B29A', // sage green
        '#F2CC8F', // wheat
        '#E09F3E', // warm amber
      ];
      const shapes: Array<'circle' | 'square' | 'triangle'> = ['circle', 'square', 'triangle'];
      const newConfetti = Array.from({ length: 80 }).map((_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 600, // wider horizontal spread
        y: -150 - Math.random() * 250,  // initial peak height up (negative y is upwards)
        color: colors[Math.floor(Math.random() * colors.length)]!,
        delay: Math.random() * 0.3,
        scale: 0.4 + Math.random() * 0.8,
        rotation: (Math.random() - 0.5) * 1080, // high spin
        shape: shapes[Math.floor(Math.random() * shapes.length)]!,
      }));
      setConfetti(newConfetti);
    } else {
      setConfetti([]);
    }
  }, [step]);

  // Suggested bank notes in Brazil
  const bankNotes = [5, 10, 20, 50, 100, 200].filter(val => val >= totalPrice || val === 50 || val === 100 || val === 200);

  // Automatically adjust cash given when payment method is chosen
  useEffect(() => {
    if (cashGiven === 0) {
      const nextNote = [10, 20, 50, 100, 200].find(n => n >= totalPrice) || Math.ceil(totalPrice / 50) * 50;
      setCashGiven(nextNote);
    }
  }, [totalPrice, cashGiven]);

  // Handle transaction loading animation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'paying') {
      setProgress(0);
      let p = 0;
      const texts = [
        method === 'pix' ? 'Gerando QR Code Pix...' : method === 'cash' ? 'Conferindo cédulas...' : 'Conectando à operadora...',
        method === 'pix' ? 'Aguardando confirmação do banco...' : method === 'cash' ? 'Calculando troco...' : 'Processando transação com chip...',
        'Confirmando fundos...',
        'Finalizando e imprimindo cupom...'
      ];

      setProcessingText(texts[0]);

      interval = setInterval(() => {
        p += 5;
        setProgress(p);

        if (p === 25) setProcessingText(texts[1] || 'Processando...');
        if (p === 60) setProcessingText(texts[2] || 'Aprovando...');
        if (p === 85) setProcessingText(texts[3] || 'Concluindo...');

        if (p >= 100) {
          clearInterval(interval);
          playSuccessSound();
          setStep('success');
        }
      }, 150);
    }
    return () => clearInterval(interval);
  }, [step, method]);

  const handleStartPayment = () => {
    if (method === 'cash' && cashGiven < totalPrice) {
      alert(`Valor em dinheiro insuficiente! O total é ${formatCurrency(totalPrice)}`);
      return;
    }
    setStep('paying');
  };

  const handleCompleteAndShowReceipt = () => {
    onPaymentSuccess(method, method === 'cash' ? cashGiven : totalPrice);
    setStep('method'); // reset for next time
    onClose();
  };

  const changeDue = Math.max(0, cashGiven - totalPrice);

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

          {/* Confetti Celebration Overlay */}
          {step === 'success' && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
              {confetti.map((piece) => (
                <motion.div
                  key={piece.id}
                  initial={{
                    opacity: 1,
                    x: '0px',
                    y: '100px',
                    scale: 0,
                    rotate: 0,
                  }}
                  animate={{
                    opacity: [1, 1, 0.8, 0],
                    x: [0, piece.x * 0.5, piece.x],
                    y: [100, piece.y, piece.y + 350],
                    scale: [0, piece.scale, piece.scale * 0.7, 0],
                    rotate: [0, piece.rotation * 0.4, piece.rotation],
                  }}
                  transition={{
                    duration: 2.2 + Math.random() * 1.2,
                    times: [0, 0.3, 1],
                    ease: "easeOut",
                    delay: piece.delay,
                  }}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: piece.shape === 'circle' ? '12px' : '14px',
                    height: piece.shape === 'triangle' ? '0' : '12px',
                    backgroundColor: piece.shape === 'triangle' ? 'transparent' : piece.color,
                    borderRadius: piece.shape === 'circle' ? '50%' : '0px',
                    borderLeft: piece.shape === 'triangle' ? '7px solid transparent' : undefined,
                    borderRight: piece.shape === 'triangle' ? '7px solid transparent' : undefined,
                    borderBottom: piece.shape === 'triangle' ? `14px solid ${piece.color}` : undefined,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              ))}
            </div>
          )}

          {/* Modal box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative bg-white text-art-ink w-full max-w-md rounded-none shadow-2xl overflow-hidden z-10 border-2 border-art-ink"
          >
            {/* Top Bar / Header */}
            <div className="flex items-center justify-between border-b border-art-ink/10 px-6 py-4 bg-art-bg">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-none bg-art-accent animate-pulse"></span>
                <span className="font-mono text-[9px] text-art-ink/60 font-bold tracking-widest uppercase">
                  Caixa de Autoatendimento
                </span>
              </div>
              {step !== 'paying' && (
                <button
                  id="btn-close-checkout-modal"
                  onClick={onClose}
                  className="text-art-ink/60 hover:text-art-ink p-1.5 transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Container for content */}
            <div className="p-6">
              {/* STEP 1: METHOD SELECTION */}
              {step === 'method' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-art-ink/40 text-[9px] font-bold uppercase tracking-widest mb-1 font-mono">
                      Total da Compra
                    </h3>
                    <p className="text-4xl font-serif italic text-art-ink font-semibold">
                      {formatCurrency(totalPrice)}
                    </p>
                    <p className="text-[11px] text-art-ink/50 mt-1 uppercase tracking-wider font-medium">
                      {cartItems.reduce((acc, curr) => acc + curr.quantity, 0)} itens selecionados
                    </p>
                  </div>

                  {/* Payment Methods Grid */}
                  <div className="space-y-2">
                    <label className="block text-art-ink/40 text-[9px] font-bold uppercase tracking-widest mb-2 font-mono">
                      Selecione a Forma de Pagamento
                    </label>

                    {/* PIX */}
                    <button
                      id="payment-pix"
                      type="button"
                      onClick={() => setMethod('pix')}
                      className={`w-full flex items-center justify-between p-4 rounded-none border text-left transition-all cursor-pointer ${
                        method === 'pix'
                          ? 'border-art-ink bg-art-bg text-art-ink'
                          : 'border-slate-100 hover:border-art-ink bg-slate-50/50 text-art-ink/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-art-ink/5 p-2 rounded-none text-art-ink">
                          <QrCode size={18} />
                        </div>
                        <div>
                          <p className="font-serif italic font-medium text-sm">Pix Instantâneo</p>
                          <p className="text-[10px] text-art-ink/40 uppercase tracking-wide">Desconto e liberação imediata</p>
                        </div>
                      </div>
                      <div className={`h-4 w-4 rounded-none border flex items-center justify-center ${method === 'pix' ? 'border-art-ink bg-art-ink' : 'border-slate-300 bg-white'}`}>
                        {method === 'pix' && <span className="h-1.5 w-1.5 bg-white" />}
                      </div>
                    </button>

                    {/* Credit/Debit Card */}
                    <button
                      id="payment-card"
                      type="button"
                      onClick={() => setMethod('credit')}
                      className={`w-full flex items-center justify-between p-4 rounded-none border text-left transition-all cursor-pointer ${
                        method === 'credit' || method === 'debit'
                          ? 'border-art-ink bg-art-bg text-art-ink'
                          : 'border-slate-100 hover:border-art-ink bg-slate-50/50 text-art-ink/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-art-ink/5 p-2 rounded-none text-art-ink">
                          <CreditCard size={18} />
                        </div>
                        <div>
                          <p className="font-serif italic font-medium text-sm">Cartão de Crédito / Débito</p>
                          <p className="text-[10px] text-art-ink/40 uppercase tracking-wide">Inserir chip ou aproximação</p>
                        </div>
                      </div>
                      <div className={`h-4 w-4 rounded-none border flex items-center justify-center ${method === 'credit' || method === 'debit' ? 'border-art-ink bg-art-ink' : 'border-slate-300 bg-white'}`}>
                        {(method === 'credit' || method === 'debit') && <span className="h-1.5 w-1.5 bg-white" />}
                      </div>
                    </button>

                    {/* Cash */}
                    <button
                      id="payment-cash"
                      type="button"
                      onClick={() => setMethod('cash')}
                      className={`w-full flex items-center justify-between p-4 rounded-none border text-left transition-all cursor-pointer ${
                        method === 'cash'
                          ? 'border-art-ink bg-art-bg text-art-ink'
                          : 'border-slate-100 hover:border-art-ink bg-slate-50/50 text-art-ink/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-art-ink/5 p-2 rounded-none text-art-ink">
                          <Banknote size={18} />
                        </div>
                        <div>
                          <p className="font-serif italic font-medium text-sm">Dinheiro Físico</p>
                          <p className="text-[10px] text-art-ink/40 uppercase tracking-wide">Pagar em notas e receber troco</p>
                        </div>
                      </div>
                      <div className={`h-4 w-4 rounded-none border flex items-center justify-center ${method === 'cash' ? 'border-art-ink bg-art-ink' : 'border-slate-300 bg-white'}`}>
                        {method === 'cash' && <span className="h-1.5 w-1.5 bg-white" />}
                      </div>
                    </button>
                  </div>

                  {/* Contextual payment fields */}
                  {method === 'cash' && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-art-bg/30 border border-art-ink/10 rounded-none p-4 space-y-3"
                    >
                      <p className="text-[9px] font-bold text-art-ink/40 uppercase tracking-widest font-mono">
                        Quanto você vai entregar em dinheiro?
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {bankNotes.map(val => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setCashGiven(val)}
                            className={`py-2 px-1 rounded-none text-xs font-mono font-bold border transition-colors cursor-pointer ${
                              cashGiven === val
                                ? 'bg-art-ink border-art-ink text-white'
                                : 'bg-white border-slate-200 hover:border-art-ink text-art-ink'
                            }`}
                          >
                            R$ {val}
                          </button>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-2 text-[11px] uppercase tracking-wider border-t border-art-ink/10 font-mono text-art-ink/60">
                        <span>Troco Estimado:</span>
                        <span className="font-serif italic font-bold text-art-ink text-sm">
                          {formatCurrency(changeDue)}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {/* Credit/Debit specific UI */}
                  {(method === 'credit' || method === 'debit') && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-art-bg/30 border border-art-ink/10 rounded-none p-4 space-y-3"
                    >
                      <div className="flex gap-2 mb-1">
                        <button
                          type="button"
                          onClick={() => setMethod('credit')}
                          className={`flex-1 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${
                            method === 'credit'
                              ? 'bg-art-ink border-art-ink text-white'
                              : 'bg-white border-slate-200 text-art-ink/40'
                          }`}
                        >
                          Crédito
                        </button>
                        <button
                          type="button"
                          onClick={() => setMethod('debit')}
                          className={`flex-1 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${
                            method === 'debit'
                              ? 'bg-art-ink border-art-ink text-white'
                              : 'bg-white border-slate-200 text-art-ink/40'
                          }`}
                        >
                          Débito
                        </button>
                      </div>
                      <div className="border border-dashed border-art-ink/20 rounded-none p-3 text-center space-y-1">
                        <p className="text-[11px] font-serif italic text-art-ink/60">💳 Maquininha pronta para aproximação</p>
                        <p className="text-[9px] uppercase tracking-wide font-mono text-art-ink/30">ou prossiga para simular senha na tela</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Action button */}
                  <button
                    id="btn-confirm-checkout"
                    type="button"
                    onClick={handleStartPayment}
                    className="w-full bg-art-accent hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-[0.2em] py-4 rounded-none flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    Confirmar Pagamento
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* STEP 2: PROCESSING PAYMENT */}
              {step === 'paying' && (
                <div className="py-8 text-center space-y-6">
                  <div className="relative flex justify-center items-center">
                    {/* Pulsing ring */}
                    <div className="absolute h-20 w-20 rounded-none border-2 border-art-accent/10 animate-ping"></div>
                    <div className="bg-art-bg text-art-accent p-5 rounded-none border border-art-ink/10 relative z-10">
                      <RefreshCw size={28} className="animate-spin" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-base font-serif italic font-medium text-art-ink">{processingText}</p>
                    <p className="text-[10px] text-art-ink/40 font-mono uppercase tracking-widest">Aguardando autorização...</p>
                  </div>

                  {/* Progress bar */}
                  <div className="max-w-xs mx-auto">
                    <div className="w-full bg-slate-100 rounded-none h-1 overflow-hidden border border-slate-200">
                      <motion.div
                        className="bg-art-accent h-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-[9px] font-mono text-art-ink/40 mt-1.5 text-right uppercase tracking-wider">
                      {progress}% completo
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 3: SUCCESS FEEDBACK */}
              {step === 'success' && (
                <div className="py-8 text-center space-y-6">
                  <div className="flex justify-center">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', damping: 15 }}
                      className="bg-art-accent/10 text-art-accent p-5 rounded-none border border-art-accent/20"
                    >
                      <CheckCircle2 size={44} />
                    </motion.div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xl font-serif italic text-art-ink">Transação Aprovada!</h3>
                    <p className="text-xs text-art-ink/60 max-w-xs mx-auto leading-relaxed">
                      Sua compra de <strong className="text-art-ink font-serif font-bold italic">{formatCurrency(totalPrice)}</strong> foi processada com sucesso na nossa dispensa.
                    </p>
                  </div>

                  {method === 'cash' && changeDue > 0 && (
                    <div className="bg-art-bg border border-art-ink/10 rounded-none p-3.5 inline-block max-w-xs text-center">
                      <p className="text-[9px] uppercase tracking-wider font-mono text-art-ink/50">Pegue seu troco impresso:</p>
                      <p className="text-lg font-serif italic font-bold text-art-accent mt-0.5">
                        {formatCurrency(changeDue)}
                      </p>
                    </div>
                  )}

                  <div className="pt-4">
                    <button
                      id="btn-show-receipt"
                      type="button"
                      onClick={handleCompleteAndShowReceipt}
                      className="w-full bg-art-ink hover:bg-art-accent text-white font-bold text-xs uppercase tracking-[0.2em] py-4 rounded-none flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      Imprimir Cupom Fiscal
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
