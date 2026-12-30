import {ArrowRight, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import type {CartItem} from '../types.ts';
import {formatRupiah} from '../utils/format.ts';
import {ProductImage} from './ProductImage.tsx';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onContinueShopping,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#062240]/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-panel-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#CBE6F7] bg-[#F0F9FF] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-[#083358]">
              Keranjang Belanja
            </h2>
            <p className="text-xs text-[#0C4A6E]/75 tabular-nums">
              {totalItems} item dipilih
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang belanja"
            className="p-2 rounded-lg text-[#0C4A6E] hover:bg-[#BAE6FD]/60 hover:text-[#083358]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-[#E0F2FE] flex items-center justify-center text-[#0284C7] mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-display font-bold text-base text-[#083358] mb-1">
                Keranjang Anda masih kosong
              </p>
              <p className="text-sm text-slate-500 max-w-xs mb-6">
                Tambahkan nugget, sosis, kentang frozen, donat, atau slice daging favorit Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onContinueShopping();
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1]"
              >
                Lihat Katalog Produk
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E0F2FE]">
              {items.map((item) => (
                <li key={item.id} className="py-4 flex gap-3.5">
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.name}
                    cropStyle={item.cropStyle}
                    className="w-20 h-20 rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-[#0C4A6E]/70 truncate">
                      {item.categoryLabel} <span aria-hidden="true">·</span> {item.weightOrSummary}
                    </p>
                    <h3 className="font-display font-semibold text-sm text-[#083358] leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {formatRupiah(item.unitPrice)} / {item.kind === 'bundle' ? 'paket' : 'pcs'}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2.5">
                      <div className="inline-flex items-center border border-[#BAE6FD] rounded-md overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center text-[#083358] hover:bg-[#EFF8FF]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center text-[#083358] hover:bg-[#EFF8FF] disabled:text-slate-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#083358] tabular-nums">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Hapus ${item.name}`}
                          className="p-1 text-slate-400 hover:text-[#DC2626] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer summary */}
        {items.length > 0 && (
          <div className="border-t border-[#CBE6F7] bg-[#EFF8FF] px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#0C4A6E]">
              <span>Jumlah Item</span>
              <span className="font-semibold text-[#083358] tabular-nums">{totalItems} item</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#083358]">Total Belanja</span>
              <span className="font-display font-extrabold text-xl text-[#083358] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#0C4A6E]/75">
              Ongkos kirim dihitung pada halaman checkout dan dikonfirmasi admin via WhatsApp.
            </p>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-bold shadow-sm transition-all"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClearCart}
              className="w-full text-center text-xs text-slate-500 hover:text-[#DC2626] py-1"
            >
              Kosongkan Keranjang
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
