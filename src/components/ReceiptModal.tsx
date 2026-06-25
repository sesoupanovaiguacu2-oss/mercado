import { motion, AnimatePresence } from 'motion/react';
import { X, Printer, Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Receipt } from '../types';
import { formatCurrency, generateBarcode } from '../utils';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt | null;
}

export default function ReceiptModal({
  isOpen,
  onClose,
  receipt,
}: ReceiptModalProps) {
  const [copied, setCopied] = useState(false);

  if (!receipt) return null;

  const mockBarcode = generateBarcode();

  const handleCopyText = () => {
    // Generate text representation of receipt for copying
    const lines = [
      `*** A DISPENSA CURADORIA LTDA ***`,
      `CNPJ: 12.345.678/0001-90`,
      `IE: 111.222.333.444`,
      `AV. DAS NACOES UNIDAS, 12901 - SAO PAULO - SP`,
      `------------------------------------------------`,
      `DADOS DO CUPOM FISCAL - DATA: ${receipt.date}`,
      `EXTRATO N. ${receipt.id}`,
      `------------------------------------------------`,
      `CÓD | DESCRIÇÃO | QTD | VL UN (R$) | VL TOT (R$)`,
      `------------------------------------------------`,
      ...receipt.items.map((item, index) => {
        const lineNo = String(index + 1).padStart(3, '0');
        const name = item.product.name.padEnd(16).substring(0, 16);
        const qty = String(item.quantity).padStart(3);
        const unitPrice = formatCurrency(item.product.price).replace('R$', '').trim();
        const total = formatCurrency(item.product.price * item.quantity).replace('R$', '').trim();
        return `${lineNo} | ${name} | ${qty} | ${unitPrice} | ${total}`;
      }),
      `------------------------------------------------`,
      `TOTAL: ${formatCurrency(receipt.total)}`,
      `FORMA DE PAGAMENTO: ${receipt.paymentMethod.toUpperCase()}`,
      `TRIBUTOS APROXIMADOS (LEI 12.741): ${formatCurrency(receipt.tax)}`,
      `------------------------------------------------`,
      `*** OBRIGADO PELA PREFERENCIA - VOLTE SEMPRE! ***`
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-slate-950/40 backdrop-blur-xs">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative bg-white w-full max-w-sm rounded-none shadow-2xl z-10 overflow-hidden border-2 border-art-ink my-8"
          >
            {/* Header Toolbar */}
            <div className="flex items-center justify-between bg-art-bg border-b border-art-ink/10 px-4 py-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-art-ink/60">Cupom Fiscal</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopyText}
                  className="text-art-ink/40 hover:text-art-ink p-1.5 transition-colors cursor-pointer"
                  title="Copiar texto da nota"
                >
                  {copied ? <Check size={14} className="text-art-accent" /> : <Copy size={14} />}
                </button>
                <button
                  onClick={handlePrint}
                  className="text-art-ink/40 hover:text-art-ink p-1.5 transition-colors cursor-pointer"
                  title="Imprimir"
                >
                  <Printer size={14} />
                </button>
                <button
                  id="btn-close-receipt"
                  onClick={onClose}
                  className="text-art-ink/40 hover:text-art-ink p-1.5 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Thermal Receipt Content */}
            <div className="p-6 overflow-y-auto max-h-[75vh]">
              {/* Paper scalloped top edge representation */}
              <div className="flex justify-between -mx-6 -mt-6 mb-4 h-2 bg-art-bg">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-4 h-4 bg-white rounded-full -mt-2"
                  />
                ))}
              </div>

              {/* Real Receipt Paper styling */}
              <div className="text-slate-800 font-mono text-[11px] leading-relaxed receipt-paper uppercase">
                {/* Store Info */}
                <div className="text-center space-y-0.5 border-b border-slate-300 border-dashed pb-4">
                  <h3 className="font-serif italic font-extrabold text-base tracking-tight text-art-ink leading-none">
                    ★ A Dispensa ★
                  </h3>
                  <p className="text-[10px] text-art-ink/60 font-sans normal-case">A Dispensa Curadoria Ltda.</p>
                  <p className="text-[10px] text-art-ink/60">CNPJ: 12.345.678/0001-90</p>
                  <p className="text-[10px] text-art-ink/60">IE: 111.222.333.444</p>
                  <p className="text-[10px] text-art-ink/60 normal-case">Av. das Nações Unidas, 12901 - SP</p>
                </div>

                {/* Receipt Details */}
                <div className="py-3 border-b border-slate-300 border-dashed space-y-1 text-art-ink/80">
                  <p>Extrato N. <span className="font-bold">{receipt.id}</span></p>
                  <p>Data: <span>{receipt.date}</span></p>
                  <p>Caixa: <span>002 (Terminal de Autoatendimento)</span></p>
                </div>

                {/* Items Grid Header */}
                <div className="py-2 font-bold flex justify-between border-b border-slate-300 text-art-ink">
                  <span className="w-1/12 text-left">#</span>
                  <span className="w-5/12 text-left">DESCRIÇÃO</span>
                  <span className="w-2/12 text-center">QTD</span>
                  <span className="w-2/12 text-right">UN</span>
                  <span className="w-2/12 text-right">TOT</span>
                </div>

                {/* Items List */}
                <div className="py-2 border-b border-slate-300 border-dashed space-y-2">
                  {receipt.items.map((item, index) => (
                    <div key={item.product.id} className="flex justify-between items-start">
                      <span className="w-1/12 text-left text-art-ink/30">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="w-5/12 text-left text-art-ink font-semibold truncate">
                        {item.product.emoji} {item.product.name}
                      </span>
                      <span className="w-2/12 text-center text-art-ink/70">
                        {item.quantity}
                      </span>
                      <span className="w-2/12 text-right text-art-ink/70">
                        {formatCurrency(item.product.price).replace('R$', '').trim()}
                      </span>
                      <span className="w-2/12 text-right text-art-ink font-bold">
                        {formatCurrency(item.product.price * item.quantity).replace('R$', '').trim()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals Section */}
                <div className="py-3 space-y-1.5 border-b border-slate-300 border-dashed">
                  <div className="flex justify-between text-xs font-bold text-art-ink">
                    <span>VALOR TOTAL</span>
                    <span>{formatCurrency(receipt.total)}</span>
                  </div>
                  <div className="flex justify-between text-art-ink/70">
                    <span>FORMA PGTO ({receipt.paymentMethod === 'pix' ? 'PIX' : receipt.paymentMethod === 'cash' ? 'DINHEIRO' : receipt.paymentMethod === 'credit' ? 'C.CRÉDITO' : 'C.DÉBITO'})</span>
                    <span>{formatCurrency(receipt.total)}</span>
                  </div>
                  {receipt.paymentMethod === 'cash' && (
                    <div className="flex justify-between text-art-ink/70 border-t border-slate-100 pt-1 border-dashed">
                      <span>VALOR PAGO</span>
                      <span>{formatCurrency(receipt.total)}</span>
                    </div>
                  )}
                </div>

                {/* Tax Statement and Federal Laws */}
                <div className="py-3 text-art-ink/40 text-[9px] text-center space-y-1 leading-snug">
                  <p>Trib. aprox. (Lei 12.741/12) R$ {(receipt.total * 0.18).toFixed(2).replace('.', ',')} (Federal), R$ {(receipt.total * 0.12).toFixed(2).replace('.', ',')} (Estadual)</p>
                  <p>Total de tributos incidentes: {formatCurrency(receipt.tax)} (30%)</p>
                  <p className="normal-case">Consumidor não identificado CPF/CNPJ.</p>
                </div>

                {/* Barcode and Closing */}
                <div className="py-4 flex flex-col items-center justify-center space-y-3 border-t border-slate-300 border-dashed">
                  {/* Mock Barcode rendering using variable size divs */}
                  <div className="flex items-stretch h-10 w-44 bg-white px-1 py-0.5">
                    {Array.from({ length: 48 }).map((_, i) => {
                      const widthClass = i % 4 === 0 ? 'w-[4px]' : i % 3 === 0 ? 'w-[2px]' : i % 5 === 0 ? 'w-[1px]' : 'w-[3px]';
                      const bgClass = i % 7 === 0 || i % 11 === 0 ? 'bg-transparent' : 'bg-slate-950';
                      return <div key={i} className={`${widthClass} ${bgClass} h-full`} />;
                    })}
                  </div>
                  <div className="text-center">
                    <p className="font-sans text-[10px] tracking-widest text-art-ink/40">{mockBarcode}</p>
                    <p className="font-serif italic font-extrabold text-[11px] tracking-wide text-art-ink mt-2">
                      OBRIGADO PELA PREFERÊNCIA!
                    </p>
                    <p className="font-sans text-[9px] text-art-ink/50 tracking-wide mt-0.5 normal-case">
                      Volte sempre à nossa dispensa curada.
                    </p>
                  </div>
                </div>
              </div>

              {/* Paper scalloped bottom edge representation */}
              <div className="flex justify-between -mx-6 -mb-6 mt-4 h-2 bg-art-bg">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-4 h-4 bg-white rounded-full mt-0"
                  />
                ))}
              </div>
            </div>

            {/* Print/Close Action Buttons */}
            <div className="bg-art-bg border-t border-art-ink/10 p-4 flex gap-3">
              <button
                id="btn-print-receipt-full"
                onClick={handlePrint}
                className="flex-1 bg-white hover:bg-art-ink/5 text-art-ink text-[10px] font-bold uppercase tracking-widest py-3 border border-art-ink/10 rounded-none flex items-center justify-center gap-1.5 transition-colors focus:outline-none cursor-pointer"
              >
                <Printer size={12} />
                Imprimir Cupom
              </button>
              <button
                id="btn-confirm-receipt-close"
                onClick={onClose}
                className="flex-1 bg-art-ink hover:bg-art-accent text-white text-[10px] font-bold uppercase tracking-widest py-3 rounded-none flex items-center justify-center transition-colors focus:outline-none cursor-pointer"
              >
                Fechar Nota
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
