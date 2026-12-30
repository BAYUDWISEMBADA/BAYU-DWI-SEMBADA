import {useState} from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import type {
  CartItem,
  CustomerCheckoutInfo,
  OrderRecord,
  PaymentMethodId,
  ShippingMethod,
  StoreSettings,
} from '../types.ts';
import {
  INSTANT_COURIERS,
  buildCheckoutWhatsappMessage,
  buildCourierBookingSummary,
  buildWhatsappUrl,
  calculateShipping,
  formatRupiah,
  getInstantCourierInfo,
  getShippingMethodLabel,
} from '../utils/format.ts';
import {ShopeeIcon, WhatsAppIcon} from './BrandIcons.tsx';
import {PaymentAccountsCard} from './PaymentAccountsCard.tsx';
import {ProductImage} from './ProductImage.tsx';

interface CheckoutPageProps {
  items: CartItem[];
  settings: StoreSettings;
  onBackToCatalog: () => void;
  onSubmitOrder: (order: OrderRecord) => void;
}

export function CheckoutPage({
  items,
  settings,
  onBackToCatalog,
  onSubmitOrder,
}: CheckoutPageProps) {
  const [customer, setCustomer] = useState<CustomerCheckoutInfo>({
    fullName: '',
    whatsapp: '',
    address: '',
    district: '',
    city: '',
    notes: '',
    shippingMethod: 'local_courier',
    paymentMethod: 'qris',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerCheckoutInfo, string>>>({});
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedCourier, setCopiedCourier] = useState(false);

  const selectedInstantCourier = getInstantCourierInfo(customer.shippingMethod);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const shipping = calculateShipping(subtotal, customer.shippingMethod, settings);
  const total = subtotal + shipping.fee;

  const validate = (): boolean => {
    const next: Partial<Record<keyof CustomerCheckoutInfo, string>> = {};
    if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
      next.fullName = 'Nama lengkap wajib diisi.';
    }
    const phoneDigits = customer.whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      next.whatsapp = 'Masukkan nomor WhatsApp yang valid (minimal 9 digit).';
    }
    if (!customer.address.trim() || customer.address.trim().length < 5) {
      next.address = 'Alamat lengkap wajib diisi.';
    }
    if (!customer.district.trim()) {
      next.district = 'Kecamatan wajib diisi.';
    }
    if (!customer.city.trim()) {
      next.city = 'Kota atau kabupaten wajib diisi.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;

    const codeSuffix = String(Date.now()).slice(-5);
    const orderCode = `RH-${codeSuffix}`;

    const message = buildCheckoutWhatsappMessage({
      orderCode,
      customer,
      items,
      subtotal,
      shippingFee: shipping.fee,
      shippingPendingConfirm: shipping.pendingConfirm,
      total,
      storeName: settings.storeName,
      settings,
    });

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderCode,
      createdAt: new Date().toISOString(),
      customer: {...customer},
      items: items.map((item) => ({...item})),
      subtotal,
      shippingFee: shipping.fee,
      shippingPendingConfirm: shipping.pendingConfirm,
      total,
      status: 'Menunggu Konfirmasi WA',
      whatsappMessage: message,
    };

    onSubmitOrder(newOrder);
    setSubmittedOrder(newOrder);

    // Open WhatsApp link safely using an anchor click (works better than window.open in iframes)
    const waUrl = buildWhatsappUrl(settings.whatsappNumber, message);
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleCopyMessage = async () => {
    if (!submittedOrder) return;
    try {
      await navigator.clipboard.writeText(submittedOrder.whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyCourierSummary = async (orderOrDraft: {
    customer: CustomerCheckoutInfo;
    items: CartItem[];
  }) => {
    const summary = buildCourierBookingSummary({
      customer: orderOrDraft.customer,
      items: orderOrDraft.items,
      storeName: settings.storeName,
      storeAddress: settings.storeAddress,
    });
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedCourier(true);
      setTimeout(() => setCopiedCourier(false), 2200);
    } catch {
      setCopiedCourier(false);
    }
  };

  if (submittedOrder) {
    const waUrl = buildWhatsappUrl(settings.whatsappNumber, submittedOrder.whatsappMessage);
    const orderedCourier = getInstantCourierInfo(submittedOrder.customer.shippingMethod);
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-[#CBE6F7] p-6 sm:p-8 shadow-sm">
          <div className="flex items-start gap-3 mb-5">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-0.5">
                Draft Pesanan Disiapkan · {submittedOrder.orderCode}
              </p>
              <h1 className="font-display font-bold text-2xl text-[#083358]">
                Silakan Lanjutkan Konfirmasi di WhatsApp
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Pesanan Anda <strong>belum dibayar otomatis</strong> dan baru dianggap terkonfirmasi setelah admin{' '}
                {settings.storeName} mengonfirmasi ketersediaan stok serta total pembayaran.
              </p>
            </div>
          </div>

          {orderedCourier && (
            <div className="rounded-xl border border-[#BAE6FD] bg-[#EFF8FF] p-4 mb-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`${orderedCourier.brandBg} text-white text-[11px] font-extrabold px-2.5 py-1.5 rounded-lg tracking-wide shrink-0`}
                  >
                    {orderedCourier.badgeText}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#083358]">
                      Kurir Dipilih: {orderedCourier.name} ({orderedCourier.shortName})
                    </p>
                    <p className="text-xs text-slate-600">
                      Tarif ongkir mengikuti jarak di aplikasi kurir. Salin detail pickup/tujuan lalu buka aplikasi {orderedCourier.name}.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={orderedCourier.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg ${orderedCourier.brandBg} text-white text-xs font-bold hover:opacity-90 transition-opacity`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{orderedCourier.secondaryUrlLabel || `Buka ${orderedCourier.name}`}</span>
                </a>
                {orderedCourier.id === 'spx_instant' && (
                  <a
                    href={settings.shopeeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EE4D2D] text-white text-xs font-bold hover:bg-[#D73211] transition-colors"
                  >
                    <ShopeeIcon className="w-3.5 h-3.5 text-white" />
                    <span>Buka Shopee Resmi</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyCourierSummary(submittedOrder)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#BAE6FD] text-[#083358] text-xs font-semibold hover:bg-[#E0F2FE] transition-colors"
                >
                  {copiedCourier ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCourier ? 'Detail Disalin' : 'Salin Detail untuk Kurir'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="mb-5">
            <PaymentAccountsCard
              settings={settings}
              selectedMethod={submittedOrder.customer.paymentMethod}
            />
          </div>

          <div className="bg-[#EFF8FF] border border-[#CBE6F7] rounded-xl p-4 mb-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-[#083358]">Isi Pesan WhatsApp Otomatis</p>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#083358]"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin Pesan'}</span>
              </button>
            </div>
            <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">
              {submittedOrder.whatsappMessage}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#083358] hover:from-[#0EA5E9] hover:to-[#0C4A6E] text-white text-sm font-bold transition-all shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>Buka WhatsApp ({settings.whatsappNumber})</span>
            </a>
            <a
              href={settings.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-sm font-bold transition-colors"
            >
              <ShopeeIcon className="w-4 h-4 text-white" />
              <span>Belanja di Shopee</span>
            </a>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E0F2FE] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Catatan: Draft pesanan ini juga tersimpan pada riwayat lokal browser untuk tampilan dashboard admin demo.
            </p>
            <button
              type="button"
              onClick={onBackToCatalog}
              className="text-sm font-semibold text-[#0284C7] hover:text-[#083358] hover:underline"
            >
              Kembali Belanja
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7] mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display font-bold text-2xl text-[#083358] mb-2">
          Belum ada produk di keranjang
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Pilih produk frozen food terlebih dahulu sebelum mengisi formulir checkout WhatsApp.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0EA5E9] hover:to-[#0284C7] text-white text-sm font-bold transition-all shadow-sm"
        >
          Mulai Belanja Sekarang
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0369A1] hover:text-[#083358] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Katalog</span>
      </button>

      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#083358]">
          Checkout & Pemesanan WhatsApp
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Lengkapi data penerima di bawah ini. Pesanan akan dikirim ke WhatsApp admin untuk konfirmasi stok dan pembayaran.
        </p>
      </div>

      <form onSubmit={handleCheckoutSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form column */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#CBE6F7] p-5 sm:p-7 space-y-5 shadow-xs">
          <h2 className="font-display font-bold text-lg text-[#083358] border-b border-[#E0F2FE] pb-3">
            Data Pemesan & Pengiriman
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="chk-name" className="block text-xs font-semibold text-[#083358] mb-1.5">
                Nama Lengkap <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="chk-name"
                type="text"
                value={customer.fullName}
                onChange={(e) => setCustomer((prev) => ({...prev, fullName: e.target.value}))}
                placeholder="Contoh: Rina Wijaya"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none"
              />
              {errors.fullName && <p className="text-xs text-[#DC2626] mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="chk-wa" className="block text-xs font-semibold text-[#083358] mb-1.5">
                Nomor WhatsApp <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="chk-wa"
                type="tel"
                value={customer.whatsapp}
                onChange={(e) => setCustomer((prev) => ({...prev, whatsapp: e.target.value}))}
                placeholder="Contoh: 081234567890"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none"
              />
              {errors.whatsapp && <p className="text-xs text-[#DC2626] mt-1">{errors.whatsapp}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="chk-address" className="block text-xs font-semibold text-[#083358] mb-1.5">
              Alamat Lengkap <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="chk-address"
              rows={3}
              value={customer.address}
              onChange={(e) => setCustomer((prev) => ({...prev, address: e.target.value}))}
              placeholder="Nama jalan, nomor rumah, RT/RW, patokan lokasi"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none resize-none"
            />
            {errors.address && <p className="text-xs text-[#DC2626] mt-1">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="chk-district" className="block text-xs font-semibold text-[#083358] mb-1.5">
                Kecamatan <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="chk-district"
                type="text"
                value={customer.district}
                onChange={(e) => setCustomer((prev) => ({...prev, district: e.target.value}))}
                placeholder="Nama kecamatan"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none"
              />
              {errors.district && <p className="text-xs text-[#DC2626] mt-1">{errors.district}</p>}
            </div>

            <div>
              <label htmlFor="chk-city" className="block text-xs font-semibold text-[#083358] mb-1.5">
                Kota / Kabupaten <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="chk-city"
                type="text"
                value={customer.city}
                onChange={(e) => setCustomer((prev) => ({...prev, city: e.target.value}))}
                placeholder="Nama kota / kabupaten"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none"
              />
              {errors.city && <p className="text-xs text-[#DC2626] mt-1">{errors.city}</p>}
            </div>
          </div>

          {/* Shipping method */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#083358]">
                Metode Pengambilan / Pengiriman
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284C7]">
                <Truck className="w-3.5 h-3.5" />
                <span>Tersedia 4 kurir instan</span>
              </span>
            </div>

            {/* 4 Instant Couriers Grid */}
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-2">
                Pengiriman Instan (Terhubung langsung ke tautan aplikasi kurir)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {INSTANT_COURIERS.map((courier) => {
                  const selected = customer.shippingMethod === courier.id;
                  return (
                    <label
                      key={courier.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        selected
                          ? `${courier.accentBorder} bg-[#EFF8FF] shadow-xs`
                          : 'border-[#CBE6F7] hover:border-[#7DD3FC] bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingMethod"
                        value={courier.id}
                        checked={selected}
                        onChange={() =>
                          setCustomer((prev) => ({...prev, shippingMethod: courier.id}))
                        }
                        className="mt-1.5 accent-[#0284C7]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`${courier.brandBg} text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded tracking-wide shrink-0`}
                          >
                            {courier.badgeText}
                          </span>
                          <span className="text-sm font-bold text-[#083358] truncate">
                            {courier.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {courier.shortName} · Tarif sesuai aplikasi
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {selectedInstantCourier && (
                <div className="mt-3 rounded-xl border border-[#BAE6FD] bg-[#EFF8FF] p-3.5 space-y-2.5">
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>{selectedInstantCourier.name}:</strong> {selectedInstantCourier.description}{' '}
                    Pemesanan dan tarif ongkir mengikuti jarak pada aplikasi kurir (tidak dipotong otomatis di website). Anda bisa langsung membuka aplikasi kurir atau konfirmasi titik pickup bersama admin via WhatsApp.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={selectedInstantCourier.appUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg ${selectedInstantCourier.brandBg} text-white text-xs font-bold hover:opacity-90 transition-opacity`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>
                        {selectedInstantCourier.secondaryUrlLabel || `Buka ${selectedInstantCourier.name}`}
                      </span>
                    </a>
                    {selectedInstantCourier.id === 'spx_instant' && (
                      <a
                        href={settings.shopeeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EE4D2D] text-white text-xs font-bold hover:bg-[#D73211] transition-colors"
                      >
                        <ShopeeIcon className="w-3.5 h-3.5 text-white" />
                        <span>Shopee Resmi</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopyCourierSummary({customer, items})}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#BAE6FD] text-[#083358] text-xs font-semibold hover:bg-[#E0F2FE] transition-colors"
                    >
                      {copiedCourier ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCourier ? 'Detail Disalin' : 'Salin Detail untuk Kurir'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Other delivery options */}
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-2">
                Opsi Lainnya
              </p>
              <div className="space-y-2">
                {(['local_courier', 'pickup'] as ShippingMethod[]).map((method) => {
                  const selected = customer.shippingMethod === method;
                  const calc = calculateShipping(subtotal, method, settings);
                  return (
                    <label
                      key={method}
                      className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                        selected
                          ? 'border-[#0284C7] bg-[#EFF8FF]'
                          : 'border-[#CBE6F7] hover:border-[#7DD3FC]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={method}
                          checked={selected}
                          onChange={() => setCustomer((prev) => ({...prev, shippingMethod: method}))}
                          className="accent-[#0284C7]"
                        />
                        <span className="text-sm font-medium text-[#083358]">
                          {getShippingMethodLabel(method)}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#0369A1] tabular-nums shrink-0">
                        {calc.fee === 0 ? 'Gratis' : formatRupiah(calc.fee)}
                      </span>
                    </label>
                  );
                })}
              </div>
              {settings.freeShippingThreshold > 0 && (
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Kurir lokal gratis untuk belanja minimal {formatRupiah(settings.freeShippingThreshold)}.
                </p>
              )}
            </div>
          </div>

          {/* Payment method selector */}
          <div className="space-y-2.5 pt-2 border-t border-[#E0F2FE]">
            <p className="text-xs font-semibold text-[#083358]">
              Metode Pembayaran
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  {id: 'qris', label: 'QRIS', badge: 'QRIS', bg: 'bg-[#083358]', sub: `NMID ${settings.qrisNmid || 'ID1026523833063'}`},
                  {id: 'bca', label: 'Bank BCA', badge: 'BCA', bg: 'bg-[#0066AE]', sub: settings.bankBcaAccount || '4240397582'},
                  {id: 'bni', label: 'Bank BNI', badge: 'BNI', bg: 'bg-[#F15A24]', sub: settings.bankBniAccount || '1847226406'},
                ] as Array<{id: PaymentMethodId; label: string; badge: string; bg: string; sub: string}>
              ).map((pm) => {
                const selected = (customer.paymentMethod || 'qris') === pm.id;
                return (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? 'border-[#0284C7] bg-[#EFF8FF] shadow-xs'
                        : 'border-[#CBE6F7] hover:border-[#7DD3FC] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.id}
                      checked={selected}
                      onChange={() =>
                        setCustomer((prev) => ({...prev, paymentMethod: pm.id}))
                      }
                      className="mt-1 accent-[#0284C7]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`${pm.bg} text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded tracking-wide shrink-0`}>
                          {pm.badge}
                        </span>
                        <span className="text-xs font-bold text-[#083358]">{pm.label}</span>
                      </div>
                      <p className="font-mono text-[10px] text-slate-600 mt-1 truncate">{pm.sub}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            <p className="text-[11px] font-semibold text-amber-800">
              {settings.paymentDeadlineText || 'Pembayaran maksimal 1 jam setelah checkout'}.
            </p>
          </div>

          <div>
            <label htmlFor="chk-notes" className="block text-xs font-semibold text-[#083358] mb-1.5">
              Catatan Pesanan (Opsional)
            </label>
            <textarea
              id="chk-notes"
              rows={2}
              value={customer.notes}
              onChange={(e) => setCustomer((prev) => ({...prev, notes: e.target.value}))}
              placeholder="Contoh: Kirim sore setelah jam 17.00, minta tambahan ice gel bila ada"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#BAE6FD] text-sm text-[#083358] focus:bg-white focus:border-[#0284C7] focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Summary column */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#CBE6F7] p-5 sm:p-6 lg:sticky lg:top-24 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E0F2FE] pb-3">
            <h2 className="font-display font-bold text-lg text-[#083358]">
              Ringkasan Pesanan
            </h2>
            <span className="text-xs text-[#0369A1] font-semibold tabular-nums">{totalQty} item</span>
          </div>

          <ul className="divide-y divide-[#E0F2FE] max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="py-3 flex gap-3 items-center">
                <ProductImage
                  src={item.imageUrl}
                  alt={item.name}
                  cropStyle={item.cropStyle}
                  className="w-12 h-12 rounded-md shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#083358] truncate">{item.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {item.quantity} × {formatRupiah(item.unitPrice)}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#083358] tabular-nums shrink-0">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-3 border-t border-[#CBE6F7] text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#083358]">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-slate-600">
              <span>Ongkos Kirim</span>
              <span className="tabular-nums font-medium text-[#083358] text-right">
                {shipping.pendingConfirm
                  ? selectedInstantCourier
                    ? `Tarif aplikasi ${selectedInstantCourier.name}`
                    : 'Konfirmasi admin'
                  : shipping.fee === 0
                    ? 'Rp 0 (Gratis)'
                    : formatRupiah(shipping.fee)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#CBE6F7] gap-2">
              <span className="font-display font-bold text-base text-[#083358]">
                {selectedInstantCourier ? 'Total Produk' : 'Total Pembayaran'}
              </span>
              <span className="font-display font-extrabold text-xl text-[#0284C7] tabular-nums">
                {formatRupiah(total)}
              </span>
            </div>
          </div>

          <PaymentAccountsCard
            settings={settings}
            selectedMethod={customer.paymentMethod || 'qris'}
            compact
          />

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#083358] hover:from-[#0EA5E9] hover:to-[#0C4A6E] text-white text-sm font-bold tracking-wide transition-all shadow-sm"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
            <span>CHECKOUT VIA WHATSAPP</span>
          </button>

          <a
            href={settings.shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-sm font-bold transition-colors"
          >
            <ShopeeIcon className="w-4 h-4 text-white" />
            <span>BELANJA DI SHOPEE</span>
          </a>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Pembayaran tidak diproses otomatis di website ini. Pesanan baru dianggap terkonfirmasi setelah admin memberikan konfirmasi stok dan total akhir melalui WhatsApp {settings.whatsappNumber}.
          </p>
        </div>
      </form>
    </section>
  );
}
