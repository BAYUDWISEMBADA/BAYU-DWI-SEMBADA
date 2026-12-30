import {useEffect, useRef, useState} from 'react';
import {
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import type {BundlePackage, Category, PageView, Product, StoreSettings} from '../types.ts';
import {
  buildWhatsappUrl,
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  isError?: boolean;
  showActions?: boolean;
}

interface ChatAssistantProps {
  products: Product[];
  categories: Category[];
  bundles: BundlePackage[];
  settings: StoreSettings;
  onNavigate: (page: PageView, categorySlug?: string) => void;
}

export function ChatAssistant({
  products,
  categories,
  bundles,
  settings,
  onNavigate,
}: ChatAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Halo! Selamat datang di RH Frozen Food. Ada yang bisa kami bantu hari ini?',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  const waUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `Halo ${settings.storeName}, saya ingin bertanya lebih lanjut mengenai produk dan pemesanan.`
  );

  const appendMessage = (msg: Omit<ChatMessage, 'id'>) => {
    setMessages((prev) => [...prev, {...msg, id: `msg-${Date.now()}-${Math.random()}`}]);
  };

  const handleQuickAction = (action: 'products' | 'prices' | 'promo' | 'guide' | 'admin') => {
    const activeProducts = products.filter((p) => p.isActive);

    if (action === 'products') {
      const catLines = categories
        .map((c) => {
          const count = activeProducts.filter((p) => p.categorySlug === c.slug).length;
          return `• ${c.name} (${count} produk)`;
        })
        .join('\n');
      appendMessage({role: 'user', text: 'Lihat Produk'});
      appendMessage({
        role: 'assistant',
        text: `Kami memiliki ${activeProducts.length} produk aktif dalam ${categories.length} kategori:\n${catLines}\n\nAnda dapat memilih kategori langsung di halaman Katalog Produk.`,
        showActions: true,
      });
      return;
    }

    if (action === 'prices') {
      const cheapest = [...activeProducts]
        .sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
        .slice(0, 5)
        .map((p) => `• ${p.name} (${p.weight}): ${formatRupiah(getEffectivePrice(p))}`)
        .join('\n');
      appendMessage({role: 'user', text: 'Tanya Harga'});
      appendMessage({
        role: 'assistant',
        text: `Berikut beberapa contoh harga termurah saat ini (dapat diperbarui admin):\n${cheapest}\n\nKetik nama produk atau merek (mis. Kanzler, Champ, Beef Shortplate) untuk cek harga spesifik.`,
      });
      return;
    }

    if (action === 'promo') {
      const activeBundles = bundles.filter((b) => b.isActive);
      const promoList = activeBundles
        .map((b) => `• ${b.name}: ${formatRupiah(b.promoPrice)} (normal ${formatRupiah(b.originalPrice)})`)
        .join('\n');
      const discountedCount = activeProducts.filter(
        (p) => getDiscountPercent(p.price, p.promoPrice) > 0
      ).length;
      appendMessage({role: 'user', text: 'Promo Hari Ini'});
      appendMessage({
        role: 'assistant',
        text: `Tersedia ${discountedCount} produk diskon pilihan dan paket bundling hemat:\n${promoList}\n\nBuka menu Promo untuk langsung menambah paket ke keranjang.`,
        showActions: true,
      });
      return;
    }

    if (action === 'guide') {
      appendMessage({role: 'user', text: 'Cara Pemesanan'});
      appendMessage({
        role: 'assistant',
        text: `Cara pesan di ${settings.storeName}:\n1. Pilih produk & klik Tambah Keranjang.\n2. Buka Keranjang lalu klik Lanjut ke Checkout.\n3. Isi alamat & metode pengiriman.\n4. Klik Checkout via WhatsApp untuk kirim format pesanan otomatis ke ${settings.whatsappNumber}.\n\nPesanan terkonfirmasi setelah admin membalas. Anda juga bisa berbelanja di toko Shopee resmi kami.`,
        showActions: true,
      });
      return;
    }

    appendMessage({role: 'user', text: 'Hubungi Admin'});
    appendMessage({
      role: 'assistant',
      text: `Silakan hubungi admin ${settings.storeName} melalui WhatsApp ${settings.whatsappNumber} (${settings.operatingHours}) atau kunjungi toko Shopee resmi kami.`,
      showActions: true,
    });
  };

  const buildCatalogSummary = (): string => {
    const catMap = new Map(categories.map((c) => [c.slug, c.name]));
    const productLines = products
      .filter((p) => p.isActive)
      .map((p) => {
        const eff = getEffectivePrice(p);
        const disc = getDiscountPercent(p.price, p.promoPrice);
        return `- ${p.name} [${catMap.get(p.categorySlug) || p.categorySlug}, ${p.weight}]: ${formatRupiah(eff)}${disc > 0 ? ` (promo dari ${formatRupiah(p.price)}, hemat ${disc}%)` : ''}, stok ${p.stock}`;
      })
      .join('\n');
    const bundleLines = bundles
      .filter((b) => b.isActive)
      .map(
        (b) =>
          `- Paket: ${b.name} (${b.itemsSummary.join(', ')}) = ${formatRupiah(b.promoPrice)} (normal ${formatRupiah(b.originalPrice)})`
      )
      .join('\n');
    return `PRODUK:\n${productLines}\n\nPAKET BUNDLING:\n${bundleLines}`;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const historySnapshot = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({role: m.role, text: m.text}));

    appendMessage({role: 'user', text: trimmed});
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          catalogSummary: buildCatalogSummary(),
          storeInfo: `Nama toko: ${settings.storeName}. Slogan: ${settings.slogan}. WhatsApp: ${settings.whatsappNumber} (${waUrl}). Shopee resmi: ${settings.shopeeUrl}. Jam layanan: ${settings.operatingHours}. Kurir lokal: ${formatRupiah(settings.localCourierFee)} (gratis di atas ${formatRupiah(settings.freeShippingThreshold)}).`,
        }),
      });

      const data = (await response.json()) as {reply?: string; error?: string};
      if (!response.ok || !data.reply) {
        appendMessage({
          role: 'assistant',
          text:
            data.error ||
            `Maaf, asisten belum dapat menjawab saat ini. Silakan hubungi admin melalui WhatsApp ${settings.whatsappNumber}.`,
          isError: true,
          showActions: true,
        });
        return;
      }

      appendMessage({role: 'assistant', text: data.reply, showActions: true});
    } catch {
      appendMessage({
        role: 'assistant',
        text: `Koneksi ke asisten terganggu. Silakan gunakan tombol cepat di atas atau hubungi WhatsApp admin ${settings.whatsappNumber}.`,
        isError: true,
        showActions: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating trigger button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Buka RH Assistant"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#083358] hover:from-[#0EA5E9] hover:to-[#0C4A6E] text-white border border-[#7DD3FC]/40 shadow-lg shadow-[#0284C7]/35 transition-all"
        >
          <MessageCircle className="w-5 h-5 text-[#7DD3FC]" />
          <span className="font-display font-bold text-xs sm:text-sm whitespace-nowrap">
            RH Assistant
          </span>
        </button>
      )}

      {/* Chat panel */}
      {isOpen && (
        <div
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 max-h-[min(560px,calc(100vh-5rem))] bg-white rounded-2xl shadow-2xl shadow-[#083358]/25 border border-[#BAE6FD] flex flex-col overflow-hidden animate-panel-enter"
          role="dialog"
          aria-label="RH Assistant Customer Service"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#062C4F] via-[#083358] to-[#0369A1] text-white px-4 py-3 flex items-center justify-between border-b border-[#7DD3FC]/30">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-black border border-[#7DD3FC]/50 overflow-hidden shrink-0 shadow-sm">
                <img
                  src={settings.logoUrl}
                  alt="RH Assistant"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm leading-tight truncate">
                  RH Assistant
                </p>
                <p className="text-[11px] text-[#BAE6FD] truncate">
                  Bantuan Produk & Pemesanan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup RH Assistant"
              className="p-1.5 rounded-lg text-[#BAE6FD] hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-[#EFF8FF] min-h-[220px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white rounded-br-sm shadow-xs'
                      : msg.isError
                        ? 'bg-red-50 text-[#DC2626] border border-red-200 rounded-bl-sm'
                        : 'bg-white text-[#083358] border border-[#CBE6F7] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.showActions && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('products');
                        setIsOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-md bg-white border border-[#BAE6FD] text-[11px] font-semibold text-[#083358] hover:bg-[#E0F2FE]"
                    >
                      Buka Katalog
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('promo');
                        setIsOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-md bg-white border border-[#BAE6FD] text-[11px] font-semibold text-[#083358] hover:bg-[#E0F2FE]"
                    >
                      Lihat Promo
                    </button>
                    <a
                      href={settings.shopeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EE4D2D] hover:bg-[#D73211] text-white text-[11px] font-bold"
                    >
                      <ShopeeIcon className="w-3.5 h-3.5 text-white" />
                      <span>Shopee</span>
                    </a>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#083358] hover:bg-[#0C4A6E] text-white text-[11px] font-bold"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>WhatsApp Admin</span>
                    </a>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#CBE6F7] rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs text-[#0369A1]">
                  Mengetik jawaban...
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 border-t border-[#CBE6F7] bg-[#F5FBFF] flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => handleQuickAction('products')}
              className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[11px] font-semibold text-[#083358] whitespace-nowrap shrink-0 transition-colors"
            >
              1. Lihat Produk
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('prices')}
              className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[11px] font-semibold text-[#083358] whitespace-nowrap shrink-0 transition-colors"
            >
              2. Tanya Harga
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('promo')}
              className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[11px] font-semibold text-[#083358] whitespace-nowrap shrink-0 transition-colors"
            >
              3. Promo Hari Ini
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('guide')}
              className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[11px] font-semibold text-[#083358] whitespace-nowrap shrink-0 transition-colors"
            >
              4. Cara Pemesanan
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('admin')}
              className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[11px] font-semibold text-[#0284C7] whitespace-nowrap shrink-0 transition-colors"
            >
              5. Hubungi Admin
            </button>
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-2.5 border-t border-[#CBE6F7] bg-white flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan produk atau harga..."
              aria-label="Tulis pesan untuk RH Assistant"
              maxLength={600}
              className="flex-1 px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-xs sm:text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Kirim pesan"
              className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0284C7] to-[#0369A1] hover:from-[#0EA5E9] hover:to-[#0284C7] disabled:bg-[#CBE6F7] disabled:from-[#CBE6F7] disabled:to-[#CBE6F7] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
