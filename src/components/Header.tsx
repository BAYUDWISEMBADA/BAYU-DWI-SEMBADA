import {Menu, ShoppingBag, X} from 'lucide-react';
import {useState} from 'react';
import type {PageView, StoreSettings} from '../types.ts';
import {buildWhatsappUrl} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';

interface HeaderProps {
  currentPage: PageView;
  onNavigate: (page: PageView, categorySlug?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  settings: StoreSettings;
}

export function Header({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  settings,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const navItems: Array<{label: string; page: PageView}> = [
    {label: 'Beranda', page: 'home'},
    {label: 'Produk', page: 'products'},
    {label: 'Promo', page: 'promo'},
    {label: 'Tentang', page: 'about'},
  ];

  const handleNav = (page: PageView) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {settings.showAnnouncement && !bannerDismissed && (
        <div className="announcement-vibrant-bg text-white text-xs h-8 px-4 flex items-center justify-center relative">
          <p className="truncate pr-6 max-w-5xl text-center font-medium">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Tutup pengumuman"
            className="absolute right-3 p-1 text-white/75 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand lockup with lively breathing logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102B46] rounded-md"
        >
          <div className="w-10 h-10 rounded-lg bg-black border border-[#F59E0B]/40 overflow-hidden shrink-0 animate-header-logo transition-transform duration-200 group-hover:scale-105">
            <img
              src={settings.logoUrl}
              alt="Logo RH FROZEN FOOD"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#0B223B] via-[#1B4A78] to-[#C62828] whitespace-nowrap">
            {settings.storeName}
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'border-[#E53935] text-[#102B46] font-bold'
                    : 'border-transparent hover:text-[#1B4A78] hover:border-[#F59E0B]/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <a
            href={settings.shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent text-[#EE4D2D] hover:text-[#D73211] font-semibold transition-colors"
          >
            <ShopeeIcon className="w-4 h-4" />
            <span>Shopee</span>
          </a>
        </nav>

        {/* Zone 3: Primary Cart Action + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-[#102B46] to-[#1B4A78] hover:from-[#163B5F] hover:to-[#245E96] text-white text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]"
            aria-label={`Buka keranjang belanja (${cartCount} item)`}
          >
            <ShoppingBag className="w-4 h-4 text-[#FACC15]" />
            <span className="hidden sm:inline">Keranjang</span>
            <span className="tabular-nums font-mono text-xs bg-[#E53935] text-white px-1.5 py-0.5 rounded font-bold">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#102B46] hover:bg-slate-50"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 animate-panel-enter">
          <nav className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === item.page
                    ? 'bg-[#F4F6F8] text-[#102B46] font-semibold'
                    : 'text-slate-700 hover:bg-[#F4F6F8]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('guide')}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentPage === 'guide'
                  ? 'bg-[#F4F6F8] text-[#102B46] font-semibold'
                  : 'text-slate-700 hover:bg-[#F4F6F8]'
              }`}
            >
              Cara Pemesanan
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentPage === 'contact'
                  ? 'bg-[#F4F6F8] text-[#102B46] font-semibold'
                  : 'text-slate-700 hover:bg-[#F4F6F8]'
              }`}
            >
              Kontak
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentPage === 'admin'
                  ? 'bg-[#F4F6F8] text-[#102B46] font-semibold'
                  : 'text-slate-500 hover:bg-[#F4F6F8]'
              }`}
            >
              Dashboard Admin
            </button>
            <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <a
                href={settings.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-xs font-bold transition-colors"
              >
                <ShopeeIcon className="w-4 h-4 text-white" />
                <span>Belanja di Shopee</span>
              </a>
              <a
                href={buildWhatsappUrl(settings.whatsappNumber, 'Halo RH Frozen Food, saya ingin bertanya tentang produk.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#102B46] text-white text-xs font-semibold hover:bg-[#1B3D60] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp Admin</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
