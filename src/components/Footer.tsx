import {Lock} from 'lucide-react';
import type {Category, PageView, StoreSettings} from '../types.ts';
import {buildWhatsappUrl} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';

interface FooterProps {
  settings: StoreSettings;
  categories: Category[];
  onNavigate: (page: PageView, categorySlug?: string) => void;
}

export function Footer({settings, categories, onNavigate}: FooterProps) {
  const waUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya ingin bertanya mengenai produk Anda.`
  );

  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-[#08182A] via-[#0E2947] to-[#1D1B38] text-slate-200 mt-16">
      <div className="brand-accent-bar h-1 w-full" />

      {/* Subtle background logo shadow watermark in footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-6 top-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] opacity-[0.08] z-0"
      >
        <img
          src={settings.logoUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain mix-blend-screen blur-[1px]"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand column */}
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-black border border-[#F59E0B]/45 overflow-hidden shrink-0 animate-header-logo">
              <img
                src={settings.logoUrl}
                alt={`Logo ${settings.storeName}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="font-display font-extrabold text-lg text-white leading-tight">
                {settings.storeName}
              </p>
              <p className="text-xs text-[#FBBF24] font-medium">{settings.slogan}</p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
            {settings.heroDescription}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>WhatsApp</span>
            </a>
            <a
              href={settings.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-xs font-bold transition-colors"
            >
              <ShopeeIcon className="w-4 h-4 text-white" />
              <span>Shopee Resmi</span>
            </a>
          </div>
        </div>

        {/* Categories */}
        <div className="md:col-span-3">
          <h3 className="font-display font-bold text-sm text-white mb-3">Kategori Produk</h3>
          <ul className="space-y-2 text-xs">
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onNavigate('products', cat.slug)}
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Navigation */}
        <div className="md:col-span-2">
          <h3 className="font-display font-bold text-sm text-white mb-3">Menu</h3>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#F59E0B]">
                Beranda
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('products')} className="hover:text-[#F59E0B]">
                Semua Produk
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('promo')} className="hover:text-[#F59E0B]">
                Promo & Bundling
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#F59E0B]">
                Tentang Kami
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('guide')} className="hover:text-[#F59E0B]">
                Cara Pemesanan
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#F59E0B]">
                Kontak
              </button>
            </li>
          </ul>
        </div>

        {/* Contact & Admin */}
        <div className="md:col-span-3">
          <h3 className="font-display font-bold text-sm text-white mb-3">Kontak Toko</h3>
          <p className="text-xs text-slate-300 mb-1">WhatsApp: {settings.whatsappNumber}</p>
          <p className="text-xs text-slate-400 mb-2">{settings.operatingHours}</p>
          <p className="text-[11px] text-[#FDE68A]/90 mb-4 leading-relaxed">
            Kurir Instan: SPX Instant · Grab Instant · Gojek Instant · Lalamove
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Dashboard Admin</span>
          </button>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} {settings.storeName}. Hak cipta dilindungi.</p>
          <p>Pemesanan terkonfirmasi setelah balasan admin WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}
