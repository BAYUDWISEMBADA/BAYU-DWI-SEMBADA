import {ArrowRight, ShoppingCart} from 'lucide-react';
import type {BundlePackage, Product, StoreSettings} from '../types.ts';
import {
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/format.ts';
import {ShopeeIcon} from './BrandIcons.tsx';
import {ProductImage} from './ProductImage.tsx';

interface PromoSectionProps {
  bundles: BundlePackage[];
  products: Product[];
  settings: StoreSettings;
  onAddBundleToCart: (bundle: BundlePackage) => void;
  onViewAllPromos: () => void;
  onSelectProduct: (product: Product) => void;
  compact?: boolean;
}

export function PromoSection({
  bundles,
  products,
  settings,
  onAddBundleToCart,
  onViewAllPromos,
  onSelectProduct,
  compact = false,
}: PromoSectionProps) {
  const activeBundles = bundles.filter((b) => b.isActive);
  const promoProducts = products
    .filter((p) => p.isActive && getDiscountPercent(p.price, p.promoPrice) > 0)
    .slice(0, compact ? 4 : 12);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Campaign banner */}
      <div className="relative rounded-2xl promo-vibrant-bg text-white overflow-hidden mb-10 grid grid-cols-1 lg:grid-cols-12 shadow-xl">
        {/* Subtle background logo shadow watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-10 top-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] opacity-[0.16] z-0"
        >
          <img
            src={settings.logoUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain mix-blend-screen blur-[1px] drop-shadow-[0_0_45px_rgba(125,211,252,0.7)]"
          />
        </div>

        <div className="relative z-10 lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD] mb-2">
            Promo Frozen Food Minggu Ini
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight mb-3 text-balance">
            Belanja Lebih Hemat dengan Paket Bundling Keluarga & Usaha Kuliner
          </h2>
          <p className="text-sky-50/90 text-sm sm:text-base max-w-2xl mb-6">
            Pilihan hemat mulai dari Paket Anak Kos, Paket Nugget + Sosis, hingga Paket Usaha Kuliner dengan diskon pilihan yang dapat diperbarui admin.
          </p>
          <div className="flex flex-wrap gap-3">
            {compact ? (
              <button
                type="button"
                onClick={onViewAllPromos}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:from-[#38BDF8] hover:to-[#0EA5E9] text-white text-sm font-bold shadow-lg ring-1 ring-[#BAE6FD]/40 transition-all"
              >
                <span>Lihat Semua Promo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <a
                href="#paket-bundling"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:from-[#38BDF8] hover:to-[#0EA5E9] text-white text-sm font-bold shadow-lg ring-1 ring-[#BAE6FD]/40 transition-all"
              >
                <span>Pilih Paket Bundling</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            )}
            <a
              href={settings.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-sm font-bold shadow-lg transition-colors"
            >
              <ShopeeIcon className="w-4 h-4 text-white" />
              <span>Kunjungi Toko Shopee</span>
            </a>
          </div>
        </div>

        <div className="relative z-10 lg:col-span-4 bg-[#062240]/55 backdrop-blur-xs p-6 sm:p-8 flex flex-col justify-center gap-3 border-t lg:border-t-0 lg:border-l border-[#BAE6FD]/20">
          <div className="pb-3 border-b border-[#BAE6FD]/20">
            <p className="font-display font-bold text-base text-[#BAE6FD]">Paket Hemat Keluarga</p>
            <p className="text-xs text-sky-100 mt-0.5">Stok lauk & camilan praktis untuk seisi rumah.</p>
          </div>
          <div className="pb-3 border-b border-[#BAE6FD]/20">
            <p className="font-display font-bold text-base text-white">Paket Anak Kos</p>
            <p className="text-xs text-sky-100 mt-0.5">Ekonomis, cepat dimasak, dan tahan lama di freezer.</p>
          </div>
          <div>
            <p className="font-display font-bold text-base text-[#7DD3FC]">Paket Usaha Kuliner</p>
            <p className="text-xs text-sky-100 mt-0.5">Cocok untuk warung, kafe, dan reseller frozen food.</p>
          </div>
        </div>
      </div>

      {/* Bundling packages grid */}
      <div id="paket-bundling" className="mb-12">
        <div className="mb-6">
          <h3 className="font-display font-bold text-xl sm:text-2xl text-[#083358]">
            Paket Bundling Spesial
          </h3>
          <p className="text-sm text-[#0C4A6E]/80 mt-1">
            Langsung tambahkan paket ke keranjang belanja Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeBundles.map((bundle) => {
            const disc = getDiscountPercent(bundle.originalPrice, bundle.promoPrice);
            return (
              <article
                key={bundle.id}
                className="bg-white rounded-xl border border-[#CBE6F7] overflow-hidden flex flex-col hover:border-[#38BDF8] hover:shadow-[0_12px_28px_-10px_rgba(2,132,199,0.24)] hover:-translate-y-0.5 transition-all"
              >
                <div className="relative aspect-[16/10]">
                  <ProductImage
                    src={bundle.imageUrl}
                    alt={bundle.name}
                    cropStyle={bundle.cropStyle}
                    className="w-full h-full"
                  />
                  {disc > 0 && (
                    <span className="absolute top-3 left-3 bg-gradient-to-r from-[#0284C7] to-[#06B6D4] text-white text-xs font-bold px-2.5 py-0.5 rounded shadow-sm tabular-nums">
                      Hemat {disc}%
                    </span>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-[#0284C7] font-semibold mb-1">
                    {bundle.targetAudience}
                  </p>
                  <h4 className="font-display font-bold text-lg text-[#083358] mb-1">
                    {bundle.name}
                  </h4>
                  <p className="text-xs text-slate-600 mb-3">{bundle.description}</p>

                  <ul className="text-xs text-[#083358] space-y-1 mb-4 bg-[#EFF8FF] p-3 rounded-lg border border-[#CBE6F7]">
                    {bundle.itemsSummary.map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-3 border-t border-[#E0F2FE] flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400 line-through tabular-nums">
                        {formatRupiah(bundle.originalPrice)}
                      </p>
                      <p className="font-display font-extrabold text-lg text-[#083358] tabular-nums">
                        {formatRupiah(bundle.promoPrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddBundleToCart(bundle)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0284C7] hover:from-[#075985] hover:to-[#0369A1] text-white text-xs font-bold shadow-xs transition-all whitespace-nowrap"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-[#FACC15]" />
                      <span>Tambah Paket</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Discounted products highlight */}
      {promoProducts.length > 0 && (
        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#083358]">
                Diskon Produk Pilihan
              </h3>
              <p className="text-sm text-[#0C4A6E]/80 mt-0.5">
                Klik produk untuk melihat detail atau langsung pesan.
              </p>
            </div>
            {compact && (
              <button
                type="button"
                onClick={onViewAllPromos}
                className="text-sm font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
              >
                Lihat Semua
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {promoProducts.map((product) => {
              const disc = getDiscountPercent(product.price, product.promoPrice);
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="bg-white rounded-xl border border-[#CBE6F7] overflow-hidden text-left hover:border-[#38BDF8] hover:shadow-[0_10px_24px_-10px_rgba(2,132,199,0.22)] hover:-translate-y-0.5 transition-all group"
                >
                  <div className="relative aspect-[4/3]">
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      cropStyle={product.cropStyle}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 bg-gradient-to-r from-[#0284C7] to-[#06B6D4] text-white text-[11px] font-bold px-2 py-0.5 rounded shadow-sm tabular-nums">
                      -{disc}%
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-[11px] text-[#0C4A6E]/70">{product.weight}</p>
                    <p className="font-display font-semibold text-sm text-[#083358] line-clamp-1 mt-0.5">
                      {product.name}
                    </p>
                    <div className="flex flex-wrap items-baseline gap-x-2 mt-1">
                      <span className="font-bold text-sm text-[#0284C7] tabular-nums">
                        {formatRupiah(getEffectivePrice(product))}
                      </span>
                      <span className="text-[11px] text-slate-400 line-through tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
