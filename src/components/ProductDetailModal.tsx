import {useState} from 'react';
import {
  Minus,
  Plus,
  Share2,
  ShoppingCart,
  Snowflake,
  X,
  Zap,
} from 'lucide-react';
import type {Product, StoreSettings} from '../types.ts';
import {
  buildWhatsappUrl,
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
  getStockStatus,
} from '../utils/format.ts';
import {ShopeeIcon} from './BrandIcons.tsx';
import {ProductImage} from './ProductImage.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  categoryName: string;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onBuyNow: (product: Product, qty: number) => void;
}

export function ProductDetailModal({
  product,
  categoryName,
  settings,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product.price, product.promoPrice);
  const stockStatus = getStockStatus(product.stock);
  const isOut = product.stock <= 0;

  const shareText = `Cek produk ${product.name} (${product.weight}) seharga ${formatRupiah(effectivePrice)} di ${settings.storeName}! Pesan via WA ${settings.whatsappNumber} atau Shopee: ${settings.shopeeUrl}`;
  const shareWaUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const askAdminUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya ingin bertanya ketersediaan stok untuk ${product.name} (${product.weight}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#062240]/65 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div
        className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#BAE6FD]/60 overflow-hidden max-h-[92vh] overflow-y-auto animate-panel-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-[#F0F9FF] border-b border-[#CBE6F7]">
          <p className="text-xs font-medium text-[#0C4A6E]/80">
            {categoryName} <span aria-hidden="true">·</span> SKU {product.sku}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="p-1.5 rounded-lg text-[#0C4A6E] hover:bg-[#BAE6FD]/60 hover:text-[#083358]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#E0F2FE] relative">
            <ProductImage
              src={product.imageUrl}
              alt={`${product.name} ${product.weight}`}
              cropStyle={product.cropStyle}
              loading="eager"
              className="w-full h-full aspect-square md:min-h-[380px]"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-gradient-to-r from-[#0284C7] to-[#06B6D4] text-white text-xs font-bold px-2.5 py-1 rounded shadow-sm tabular-nums">
                Diskon {discount}%
              </span>
            )}
          </div>

          <div className="p-6 flex flex-col">
            <p className="text-xs text-[#0C4A6E]/75 mb-1">
              {product.brand} <span aria-hidden="true">·</span> Kemasan {product.weight}
            </p>
            <h2
              id="product-detail-title"
              className="font-display font-bold text-2xl text-[#083358] leading-tight mb-3"
            >
              {product.name}
            </h2>

            <div className="flex flex-wrap items-baseline gap-3 mb-2">
              <span className="font-display font-extrabold text-2xl text-[#083358] tabular-nums">
                {formatRupiah(effectivePrice)}
              </span>
              {discount > 0 && (
                <span className="text-sm text-slate-400 line-through tabular-nums">
                  {formatRupiah(product.price)}
                </span>
              )}
            </div>

            <p
              className={`text-xs font-semibold mb-4 ${
                stockStatus.tone === 'out'
                  ? 'text-[#DC2626]'
                  : stockStatus.tone === 'low'
                    ? 'text-[#B45309]'
                    : 'text-emerald-700'
              }`}
            >
              {stockStatus.label} {!isOut ? `(${product.stock} kemasan)` : ''}
            </p>

            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {product.description}
            </p>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-xs text-[#0C4A6E] mb-5">
              <Snowflake className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#083358] mb-0.5">Saran Penyimpanan</p>
                <p>{product.storageTips}</p>
              </div>
            </div>

            {/* Quantity selector */}
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="text-sm font-medium text-[#083358]">Jumlah</span>
              <div className="flex items-center border border-[#BAE6FD] rounded-lg overflow-hidden">
                <button
                  type="button"
                  disabled={qty <= 1 || isOut}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="w-10 h-10 flex items-center justify-center text-[#083358] hover:bg-[#EFF8FF] disabled:text-slate-300"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-mono text-sm font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  disabled={qty >= product.stock || isOut}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Tambah jumlah"
                  className="w-10 h-10 flex items-center justify-center text-[#083358] hover:bg-[#EFF8FF] disabled:text-slate-300"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2.5 mt-auto">
              <button
                type="button"
                disabled={isOut}
                onClick={() => {
                  onAddToCart(product, qty);
                  setQty(1);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0284C7] hover:from-[#075985] hover:to-[#0369A1] text-white text-sm font-bold disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 transition-all"
              >
                <ShoppingCart className="w-4 h-4 text-[#FACC15]" />
                <span>Tambah ke Keranjang · {formatRupiah(effectivePrice * qty)}</span>
              </button>

              <button
                type="button"
                disabled={isOut}
                onClick={() => {
                  onBuyNow(product, qty);
                  setQty(1);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#06B6D4] hover:from-[#0284C7] hover:to-[#0891B2] text-white text-sm font-bold disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 transition-all"
              >
                <Zap className="w-4 h-4" />
                <span>Beli Sekarang (Checkout WhatsApp)</span>
              </button>

              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-sm font-bold transition-colors"
              >
                <ShopeeIcon className="w-4 h-4 text-white" />
                <span>Beli Melalui Shopee</span>
              </a>

              <p className="text-[11px] text-slate-400 text-center pt-1">
                Harga dan stok di website dapat diperbarui oleh admin. Harga & stok Shopee dapat berbeda.
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-[#E0F2FE] text-xs">
                <a
                  href={askAdminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0284C7] font-medium hover:underline"
                >
                  Tanya stok ke admin
                </a>
                <a
                  href={shareWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0C4A6E] hover:text-[#083358]"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Bagikan via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
