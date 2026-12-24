import {useState} from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Share2,
} from 'lucide-react';
import type {StoreSettings} from '../types.ts';
import {INSTANT_COURIERS, buildWhatsappUrl} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';

interface InfoPageProps {
  settings: StoreSettings;
  onShopNow: () => void;
}

export function AboutPage({settings, onShopNow}: InfoPageProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const shareMessage = `${settings.storeName} – ${settings.slogan}. Belanja nugget, sosis, kentang frozen, donat frozen, dan slice daging praktis via WhatsApp (${settings.whatsappNumber}) atau Shopee: ${settings.shopeeUrl}`;
  const shareWaUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl bg-black border border-slate-200 overflow-hidden shadow-sm shrink-0">
          <img
            src={settings.logoUrl}
            alt={`Logo ${settings.storeName}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#E53935] mb-1">Tentang Kami</p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#102B46] mb-3">
            {settings.storeName}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-3">
            RH FROZEN FOOD merupakan toko yang menyediakan berbagai pilihan makanan beku untuk memenuhi kebutuhan rumah tangga dan usaha kuliner.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
            Kami menyediakan berbagai kategori produk seperti nugget, sosis, kentang frozen, donat frozen, dan slice daging. Kami berkomitmen memberikan kemudahan berbelanja melalui website, WhatsApp, dan Shopee.
          </p>
          <p className="font-display font-bold text-[#102B46] text-base">
            “RH FROZEN FOOD – Praktis, Lezat, dan Pilihan Favorit Keluarga.”
          </p>
        </div>
      </div>

      {/* Target customers */}
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-[#102B46] mb-5">
          Melayani Berbagai Kebutuhan Anda
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display font-bold text-base text-[#102B46] mb-1.5">
              Keluarga & Ibu Rumah Tangga
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Solusi stok lauk dan camilan praktis, higienis, dan disukai anak-anak untuk sarapan maupun bekal harian.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display font-bold text-base text-[#102B46] mb-1.5">
              Mahasiswa & Anak Kos
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pilihan makanan beku terjangkau, mudah dimasak dalam hitungan menit, dan tahan lama disimpan di freezer.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display font-bold text-base text-[#102B46] mb-1.5">
              Pedagang & Reseller Kuliner
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tersedia kemasan ekonomis hingga paket bundling usaha kuliner untuk warung, kafe, dan reseller frozen food.
            </p>
          </div>
        </div>
      </div>

      {/* Share & CTA */}
      <div className="bg-[#102B46] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div>
          <h2 className="font-display font-bold text-xl mb-1">
            Bagikan {settings.storeName} ke Kerabat
          </h2>
          <p className="text-sm text-slate-300">
            Ajak keluarga dan rekan usaha belanja frozen food praktis di satu tempat.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <a
            href={shareWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold"
          >
            <Share2 className="w-4 h-4" />
            <span>Bagikan WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/30 hover:bg-white/10 text-white text-xs font-semibold"
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'Tautan Disalin' : 'Salin Link'}</span>
          </button>
          <button
            type="button"
            onClick={onShopNow}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F59E0B] text-[#102B46] text-xs font-bold"
          >
            <span>Lihat Produk</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function OrderGuidePage({settings, onShopNow}: InfoPageProps) {
  const steps = [
    {
      num: '01',
      title: 'Pilih Produk Favorit',
      desc: 'Jelajahi 50+ produk dari 5 kategori (Nugget, Sosis, Kentang Frozen, Donat Frozen, dan Slice Daging) atau gunakan fitur pencarian.',
    },
    {
      num: '02',
      title: 'Masukkan ke Keranjang',
      desc: 'Klik Tambah Keranjang atau Beli Sekarang. Sesuaikan jumlah kemasan, subtotal akan dihitung otomatis dan tersimpan di perangkat Anda.',
    },
    {
      num: '03',
      title: 'Isi Formulir Checkout',
      desc: 'Lengkapi nama, nomor WhatsApp, alamat pengiriman, kecamatan, kota/kabupaten, metode pengambilan/pengiriman, dan catatan.',
    },
    {
      num: '04',
      title: 'Konfirmasi via WhatsApp / Shopee',
      desc: 'Klik Checkout via WhatsApp untuk mengirim format pesanan otomatis ke admin kami (085875273824). Pesanan terkonfirmasi setelah balasan admin.',
    },
  ];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div>
        <p className="text-xs font-semibold text-[#E53935] mb-1">Panduan Belanja</p>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#102B46] mb-2">
          Cara Pemesanan di {settings.storeName}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Ikuti 4 langkah mudah berikut untuk berbelanja melalui website ini. Anda juga bisa memilih opsi belanja melalui toko Shopee resmi kami.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {steps.map((step) => (
          <div key={step.num} className="bg-white rounded-xl border border-slate-200 p-6">
            <p className="font-mono text-sm font-bold text-[#E53935] mb-2">{step.num}.</p>
            <h2 className="font-display font-bold text-lg text-[#102B46] mb-2">
              {step.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      {/* Instant Courier Direct Links */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display font-bold text-xl text-[#102B46]">
            Pilihan Pengiriman Instan
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Terhubung langsung ke tautan aplikasi kurir resmi untuk menjaga produk frozen food tetap segar sampai tujuan. Tarif ongkir mengikuti aplikasi kurir atau konfirmasi admin via WhatsApp.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INSTANT_COURIERS.map((courier) => (
            <a
              key={courier.id}
              href={courier.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-xl border border-slate-200 p-4 hover:border-[#F59E0B]/80 hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`${courier.brandBg} text-white text-[10px] font-extrabold px-2 py-1 rounded tracking-wide`}
                  >
                    {courier.badgeText}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#102B46]" />
                </div>
                <p className="font-display font-bold text-sm text-[#102B46]">{courier.name}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{courier.shortName}</p>
              </div>
              <span className={`text-xs font-bold ${courier.brandText} group-hover:underline`}>
                Buka Layanan
              </span>
            </a>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-base text-[#102B46]">
            Lebih nyaman berbelanja lewat marketplace?
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Catatan: Stok dan harga di toko Shopee dikelola terpisah dan dapat berbeda dari katalog website ini.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onShopNow}
            className="px-4 py-2.5 rounded-lg bg-[#102B46] text-white text-xs font-bold hover:bg-[#1B3D60]"
          >
            Mulai Belanja
          </button>
          <a
            href={settings.shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-xs font-bold transition-colors"
          >
            <ShopeeIcon className="w-4 h-4 text-white" />
            <span>Kunjungi Toko Shopee</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function ContactPage({settings}: {settings: StoreSettings}) {
  const waUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya ingin bertanya mengenai produk dan pemesanan.`
  );

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#E53935] mb-1">Hubungi Kami</p>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#102B46]">
          Kontak Resmi {settings.storeName}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Tim kami siap membantu pertanyaan stok, harga grosir usaha kuliner, dan konfirmasi pesanan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-start gap-3">
            <WhatsAppIcon className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-sm text-[#102B46]">WhatsApp Admin</h2>
              <p className="text-base font-mono font-semibold text-[#102B46] mt-0.5">
                {settings.whatsappNumber}
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-[#E53935] hover:underline"
              >
                <span>Chat Langsung via WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
            <Clock className="w-5 h-5 text-[#102B46] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-sm text-[#102B46]">Jam Layanan</h2>
              <p className="text-sm text-slate-600 mt-0.5">{settings.operatingHours}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
            <MapPin className="w-5 h-5 text-[#102B46] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-sm text-[#102B46]">Informasi Layanan</h2>
              <p className="text-sm text-slate-600 mt-0.5">{settings.storeAddress}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#102B46] text-white rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#F59E0B] mb-2">Kanal Resmi</p>
            <h2 className="font-display font-bold text-2xl mb-3">
              Pesan Cepat Melalui WhatsApp atau Shopee
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed mb-6">
              Pilih kanal yang paling nyaman bagi Anda. Untuk pesanan jumlah besar, paket usaha kuliner, atau konfirmasi pengiriman area terdekat, silakan hubungi admin kami lewat WhatsApp.
            </p>
          </div>
          <div className="space-y-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white text-sm font-bold transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>HUBUNGI WHATSAPP</span>
            </a>
            <a
              href={settings.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-sm font-bold transition-colors"
            >
              <ShopeeIcon className="w-4 h-4 text-white" />
              <span>KUNJUNGI TOKO SHOPEE</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
