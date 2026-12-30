import {ArrowRight, ShoppingCart} from 'lucide-react';
import {ASSET_IMAGES} from '../data/initialData.ts';
import type {Category, Product, StoreSettings} from '../types.ts';
import {buildWhatsappUrl} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';
import {ProductImage} from './ProductImage.tsx';

interface HeroSectionProps {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  totalProductCount: number;
  onShopNow: () => void;
  onSelectCategory: (slug: string) => void;
  onSelectProduct: (product: Product) => void;
}

const HERO_BRAND_IDS = [
  {id: 'sos-01', fallbackLabel: 'Kanzler', fallbackSub: 'Sosis Kanzler Original', fallbackImg: ASSET_IMAGES.sosisKanzler, categorySlug: 'sosis'},
  {id: 'nug-05', fallbackLabel: 'Kanzler', fallbackSub: 'Nugget Ayam Kanzler', fallbackImg: ASSET_IMAGES.nuggetKanzler, categorySlug: 'nugget'},
  {id: 'sos-03', fallbackLabel: 'Kanzler', fallbackSub: 'Sosis Kanzler Cocktail', fallbackImg: ASSET_IMAGES.sosisKanzlerCocktail, categorySlug: 'sosis'},
  {id: 'sos-04', fallbackLabel: 'Champ', fallbackSub: 'Sosis Champ Ayam', fallbackImg: ASSET_IMAGES.sosisChamp, categorySlug: 'sosis'},
  {id: 'nug-04', fallbackLabel: 'Belfoods', fallbackSub: 'Nugget Ayam Belfoods', fallbackImg: ASSET_IMAGES.nuggetBelfoods, categorySlug: 'nugget'},
  {id: 'nug-03', fallbackLabel: 'So Good', fallbackSub: 'Nugget Ayam So Good', fallbackImg: ASSET_IMAGES.nuggetSoGood, categorySlug: 'nugget'},
] as const;

export function HeroSection({
  settings,
  categories,
  products,
  totalProductCount,
  onShopNow,
  onSelectCategory,
  onSelectProduct,
}: HeroSectionProps) {
  const brandedShowcase = HERO_BRAND_IDS.map((slot) => {
    const product = products.find((p) => p.id === slot.id && p.isActive);
    return {
      ...slot,
      product,
      imageUrl: product?.imageUrl || slot.fallbackImg,
      label: product?.brand || slot.fallbackLabel,
      sub: product ? product.name : slot.fallbackSub,
    };
  });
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

          {/* Right column: Crisp 6-brand product packaging showcase */}
          <div className="lg:col-span-6 flex items-center">
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3">
              {brandedShowcase.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.product) {
                      onSelectProduct(item.product);
                    } else {
                      onSelectCategory(item.categorySlug);
                    }
                  }}
                  aria-label={`Lihat ${item.sub}`}
                  className="relative rounded-xl overflow-hidden aspect-square bg-white group text-left ring-1 ring-[#BAE6FD]/50 hover:ring-2 hover:ring-[#7DD3FC] shadow-xl shadow-[#062240]/40 hover:-translate-y-0.5 transition-all"
                >
                  <ProductImage
                    src={item.imageUrl}
                    alt={`${item.sub} - ${item.label}`}
                    cropStyle={item.product?.cropStyle}
                    loading="eager"
                    className="w-full h-full bg-white"
                    imgClassName="group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#062240]/92 via-[#062240]/55 to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <p className="font-display font-extrabold text-sm text-white leading-tight drop-shadow-sm truncate">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#BAE6FD] font-medium leading-tight truncate">
                      {item.sub}
                    </p>
                  </div>
                </button>
              ))}
            </div>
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
            <p className="text-xs text-sky-100/85 mt-0.5">Nugget, Sosis, Bakso, Camilan, Daging, Saus & lainnya</p>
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
