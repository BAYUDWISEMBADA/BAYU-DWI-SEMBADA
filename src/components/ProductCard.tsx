import {ShoppingCart, Zap} from 'lucide-react';
import type {Product} from '../types.ts';
import {
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
  getStockStatus,
} from '../utils/format.ts';
import {ProductImage} from './ProductImage.tsx';

interface ProductCardProps {
  product: Product;
  categoryName: string;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export function ProductCard({
  product,
  categoryName,
  onSelect,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product.price, product.promoPrice);
  const stockStatus = getStockStatus(product.stock);
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="group bg-white rounded-xl overflow-hidden flex flex-col border border-slate-200/90 shadow-xs hover:border-[#F59E0B]/70 hover:shadow-[0_12px_28px_-10px_rgba(16,43,70,0.22)] hover:-translate-y-1 transition-all duration-200">
      {/* Product image */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative w-full aspect-[4/3] block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#102B46]"
        aria-label={`Lihat detail ${product.name}`}
      >
        <ProductImage
          src={product.imageUrl}
          alt={`${product.name} ${product.weight} - ${categoryName} RH Frozen Food`}
          cropStyle={product.cropStyle}
          className="w-full h-full"
          imgClassName="group-hover:scale-[1.04]"
        />
        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-[#E53935] to-[#F59E0B] text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-sm tabular-nums">
            Hemat {discount}%
          </span>
        )}
      </button>

      {/* Card content */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        {/* Unboxed quiet metadata */}
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 mb-1 truncate">
          <span className="truncate font-medium text-[#1B4A78]">{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{product.weight}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left focus-visible:outline-none"
        >
          <h3 className="font-display font-semibold text-sm sm:text-base text-[#102B46] leading-snug line-clamp-2 group-hover:text-[#E53935] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="text-xs text-slate-500 line-clamp-2 mt-1 mb-3 hidden sm:block">
          {product.description}
        </p>

        <div className="mt-auto pt-2 border-t border-slate-100">
          {/* Price baseline */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-1">
            <span className="font-display font-extrabold text-sm sm:text-base text-[#102B46] tabular-nums">
              {formatRupiah(effectivePrice)}
            </span>
            {discount > 0 && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          {/* Stock status text */}
          <p
            className={`text-[11px] font-medium mb-3 ${
              stockStatus.tone === 'out'
                ? 'text-[#E53935]'
                : stockStatus.tone === 'low'
                  ? 'text-[#B45309]'
                  : 'text-emerald-700'
            }`}
          >
            {stockStatus.label}
            {!isOutOfStock && product.stock <= 8 ? ` (${product.stock})` : ''}
          </p>

          {/* Action buttons */}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => onAddToCart(product)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gradient-to-r from-[#102B46] to-[#1B4A78] hover:from-[#163B5F] hover:to-[#245E96] text-white text-[11px] sm:text-xs font-semibold shadow-xs disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span className="truncate">Tambah Keranjang</span>
            </button>
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => onBuyNow(product)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E53935] text-[#E53935] text-[11px] sm:text-xs font-semibold hover:bg-gradient-to-r hover:from-[#E53935] hover:to-[#F97316] hover:border-transparent hover:text-white disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-none disabled:cursor-not-allowed transition-all whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Beli Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
