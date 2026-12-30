import {ArrowRight, ShoppingCart} from 'lucide-react';
import type {Category, StoreSettings} from '../types.ts';
import {buildWhatsappUrl} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';
import {ProductImage} from './ProductImage.tsx';

interface HeroSectionProps {
  settings: StoreSettings;
  categories: Category[];
  totalProductCount: number;
  onShopNow: () => void;
  onSelectCategory: (slug: string) => void;
}

export function HeroSection({
  settings,
  categories,
  totalProductCount,
  onShopNow,
  onSelectCategory,
}: HeroSectionProps) {
  const showcaseCats = categories.slice(0, 5);
  const waUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    'Halo RH Frozen Food, saya tertarik dengan produk makanan beku Anda.'
  );

  return (
    <section className="relative w-full hero-vibrant-bg text-white overflow-hidden">
      {/* Large living background logo watermark / shadow ("bayangan logo di belakang") */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-[28%] lg:left-[24%] top-[48%] w-[360px] h-[360px] sm:w-[490px] sm:h-[490px] lg:w-[590px] lg:h-[590px] animate-watermark-drift z-0"
      >
        <img
          src={settings.logoUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain mix-blend-screen blur-[1px] drop-shadow-[0_0_60px_rgba(56,189,248,0.65)]"
        />
      </div>

      {/* Subtle secondary shadow echo behind the right mosaic */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute -right-24 -bottom-24 w-[420px] h-[420px] opacity-[0.11] z-0 rotate-12"
      >
        <img
          src={settings.logoUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain mix-blend-screen blur-[2px] drop-shadow-[0_0_32px_rgba(125,211,252,0.5)]"
        />
      </div>

      {/* Thin top Frozen Blue accent strip */}
      <div className="brand-accent-bar h-1 w-full relative z-10" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Alive Logo + Headline + Slogan + CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-5 mb-6">
              {/* Alive Hero Logo Centerpiece */}
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center group">
                {/* Soft breathing icy frost aura glow */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[#38BDF8]/65 via-[#0EA5E9]/45 to-[#BAE6FD]/60 blur-2xl animate-logo-glow"
                />
                {/* Layered offset frost shadow echo behind the logo */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl bg-gradient-to-br from-[#38BDF8]/40 to-[#0284C7]/35 blur-[2px] opacity-85"
                />
                {/* Rotating luminous ice accent ring */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-[3px] rounded-[1.15rem] overflow-hidden"
                >
                  <div className="absolute inset-[-45%] bg-[conic-gradient(from_0deg,#BAE6FD,transparent_28%,#38BDF8_55%,transparent_80%,#BAE6FD)] animate-logo-orbit opacity-95" />
                </div>
                {/* Floating living logo frame */}
                <div className="relative w-full h-full rounded-2xl bg-black border border-[#BAE6FD]/45 shadow-[0_14px_38px_-8px_rgba(3,105,161,0.75)] animate-logo-float transition-transform duration-300 group-hover:scale-105 logo-sheen flex items-center justify-center">
                  <img
                    src={settings.logoUrl}
                    alt="Logo resmi RH FROZEN FOOD"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-1"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wider uppercase text-[#7DD3FC] mb-1 drop-shadow-sm">
                  Toko Makanan Beku Terpercaya
                </p>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] leading-tight tracking-tight text-white text-balance drop-shadow-[0_2px_14px_rgba(6,34,64,0.45)]">
                  {settings.storeName}
                </h1>
              </div>
            </div>

            <h2 className="font-display font-bold text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-[#E0F2FE] via-[#7DD3FC] to-[#38BDF8] mb-3 text-balance">
              {settings.slogan}
            </h2>

            <p className="text-sky-50/95 text-base sm:text-lg leading-relaxed max-w-xl mb-8 drop-shadow-sm">
              {settings.heroDescription}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-bold tracking-wide shadow-[0_8px_24px_-6px_rgba(14,165,233,0.7)] hover:-translate-y-0.5 transition-all whitespace-nowrap ring-1 ring-[#BAE6FD]/40"
              >
                <ShoppingCart className="w-4 h-4 text-[#FACC15]" />
                <span>BELANJA SEKARANG</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-sm font-bold tracking-wide shadow-[0_8px_24px_-6px_rgba(238,77,45,0.55)] hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <ShopeeIcon className="w-4 h-4 text-white" />
                <span>BELANJA DI SHOPEE</span>
              </a>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-white/12 hover:bg-white/22 backdrop-blur-sm border border-[#25D366]/70 hover:border-[#25D366] text-white text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>HUBUNGI WHATSAPP</span>
              </a>
            </div>
          </div>

          {/* Right column: Appetizing 5-category editorial mosaic */}
          <div className="lg:col-span-6 grid grid-cols-6 gap-3">
            {showcaseCats[0] && (
              <button
                type="button"
                onClick={() => onSelectCategory(showcaseCats[0].slug)}
                className="col-span-6 sm:col-span-4 relative rounded-xl overflow-hidden aspect-[4/3] sm:aspect-auto sm:min-h-[210px] group text-left ring-1 ring-[#BAE6FD]/35 hover:ring-[#7DD3FC] shadow-xl transition-all"
              >
                <ProductImage
                  src={showcaseCats[0].imageUrl}
                  alt={showcaseCats[0].name}
                  loading="eager"
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#062240]/90 via-[#062240]/20 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <p className="text-xs text-[#7DD3FC] font-semibold">10 Pilihan Produk</p>
                  <p className="font-display font-bold text-lg text-white leading-snug">
                    {showcaseCats[0].name}
                  </p>
                </div>
              </button>
            )}

            {showcaseCats[1] && (
              <button
                type="button"
                onClick={() => onSelectCategory(showcaseCats[1].slug)}
                className="col-span-3 sm:col-span-2 relative rounded-xl overflow-hidden aspect-[4/3] sm:aspect-auto sm:min-h-[210px] group text-left ring-1 ring-[#BAE6FD]/35 hover:ring-[#7DD3FC] shadow-xl transition-all"
              >
                <ProductImage
                  src={showcaseCats[1].imageUrl}
                  alt={showcaseCats[1].name}
                  loading="eager"
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#062240]/90 via-[#062240]/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="font-display font-bold text-base text-white leading-snug">
                    {showcaseCats[1].name}
                  </p>
                </div>
              </button>
            )}

            {showcaseCats.slice(2, 5).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className="col-span-3 sm:col-span-2 relative rounded-xl overflow-hidden aspect-[4/3] group text-left last:col-span-6 sm:last:col-span-2 ring-1 ring-[#BAE6FD]/35 hover:ring-[#7DD3FC] shadow-xl transition-all"
              >
                <ProductImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  loading="eager"
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#062240]/90 via-[#062240]/20 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <p className="font-display font-bold text-sm sm:text-base text-white leading-snug truncate">
                    {cat.name}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Full-width 4-column summary strip below hero */}
      <div className="relative z-10 border-t border-[#BAE6FD]/25 bg-gradient-to-r from-[#062240]/95 via-[#093A66]/95 to-[#0C4A6E]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          <div>
            <p className="font-display font-bold text-xl text-[#BAE6FD] tabular-nums">
              {totalProductCount}+ Produk
            </p>
            <p className="text-xs text-sky-100/85 mt-0.5">Katalog aktif siap dipesan</p>
          </div>
          <div>
            <p className="font-display font-bold text-xl text-white tabular-nums">
              {categories.length} Kategori
            </p>
            <p className="text-xs text-sky-100/85 mt-0.5">Nugget, Sosis, Kentang, Donat, Daging</p>
          </div>
          <div>
            <p className="font-display font-bold text-xl text-[#4ADE80]">Pesan Praktis</p>
            <p className="text-xs text-sky-100/85 mt-0.5">Checkout otomatis ke WhatsApp admin</p>
          </div>
          <div>
            <p className="font-display font-bold text-xl text-[#7DD3FC]">Kurir Instan</p>
            <p className="text-xs text-sky-100/85 mt-0.5">SPX, Grab, Gojek & Lalamove</p>
          </div>
        </div>
      </div>
    </section>
  );
}
