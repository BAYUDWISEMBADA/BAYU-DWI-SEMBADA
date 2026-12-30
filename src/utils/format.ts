import type {
  CartItem,
  CustomerCheckoutInfo,
  InstantCourierId,
  PaymentMethodId,
  Product,
  ShippingMethod,
  StoreSettings,
} from '../types.ts';

export interface InstantCourierInfo {
  id: InstantCourierId;
  name: string;
  shortName: string;
  badgeText: string;
  brandBg: string;
  brandText: string;
  accentBorder: string;
  description: string;
  appUrl: string;
  secondaryUrlLabel?: string;
}

export const INSTANT_COURIERS: InstantCourierInfo[] = [
  {
    id: 'spx_instant',
    name: 'SPX Instant',
    shortName: 'Shopee Express Instant',
    badgeText: 'SPX',
    brandBg: 'bg-[#EE4D2D]',
    brandText: 'text-[#EE4D2D]',
    accentBorder: 'border-[#EE4D2D]',
    description: 'Pengantaran cepat melalui ekosistem Shopee / SPX Express Instant.',
    appUrl: 'https://spx.co.id',
    secondaryUrlLabel: 'Buka SPX Express',
  },
  {
    id: 'grab_instant',
    name: 'Grab Instant',
    shortName: 'GrabExpress Instant',
    badgeText: 'GRAB',
    brandBg: 'bg-[#00B14F]',
    brandText: 'text-[#00B14F]',
    accentBorder: 'border-[#00B14F]',
    description: 'Pesan kurir motor cepat langsung melalui aplikasi GrabExpress.',
    appUrl: 'https://www.grab.com/id/express/',
  },
  {
    id: 'gojek_instant',
    name: 'Gojek Instant',
    shortName: 'GoSend Instant',
    badgeText: 'GO',
    brandBg: 'bg-[#00AA13]',
    brandText: 'text-[#00AA13]',
    accentBorder: 'border-[#00AA13]',
    description: 'Kirim paket frozen food cepat menggunakan layanan GoSend Instant.',
    appUrl: 'https://www.gojek.com/gosend/',
  },
  {
    id: 'lalamove',
    name: 'Lalamove',
    shortName: 'Lalamove Instant',
    badgeText: 'LLMV',
    brandBg: 'bg-[#F26722]',
    brandText: 'text-[#F26722]',
    accentBorder: 'border-[#F26722]',
    description: 'Armada fleksibel motor & mobil untuk pesanan rumah hingga grosir.',
    appUrl: 'https://www.lalamove.com/id-id/',
  },
];

export function isInstantCourier(method: ShippingMethod): method is InstantCourierId {
  return (
    method === 'spx_instant' ||
    method === 'grab_instant' ||
    method === 'gojek_instant' ||
    method === 'lalamove'
  );
}

export function getInstantCourierInfo(method: ShippingMethod): InstantCourierInfo | undefined {
  return INSTANT_COURIERS.find((c) => c.id === method);
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return 'Rp ' + safe.toLocaleString('id-ID');
}

export function getEffectivePrice(product: Product): number {
  if (product.promoPrice !== null && product.promoPrice > 0 && product.promoPrice < product.price) {
    return product.promoPrice;
  }
  return product.price;
}

export function getDiscountPercent(originalPrice: number, promoPrice: number | null): number {
  if (!promoPrice || promoPrice <= 0 || promoPrice >= originalPrice || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - promoPrice) / originalPrice) * 100);
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '6285875273824';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  return '62' + digits;
}

export function buildWhatsappUrl(phone: string, text?: string): string {
  const normalized = normalizeWhatsappNumber(phone);
  if (!text) return `https://wa.me/${normalized}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function getShippingMethodLabel(method: ShippingMethod): string {
  switch (method) {
    case 'pickup':
      return 'Ambil di Toko (Gratis)';
    case 'local_courier':
      return 'Kurir Lokal Area Terdekat';
    case 'spx_instant':
      return 'SPX Instant (Shopee Express)';
    case 'grab_instant':
      return 'Grab Instant (GrabExpress)';
    case 'gojek_instant':
      return 'Gojek Instant (GoSend)';
    case 'lalamove':
      return 'Lalamove Instant';
    case 'instant_confirm':
      return 'Pengiriman Instan / Sameday (Konfirmasi Ongkir)';
  }
}

export function calculateShipping(
  subtotal: number,
  method: ShippingMethod,
  settings: StoreSettings
): {fee: number; pendingConfirm: boolean} {
  if (method === 'pickup') {
    return {fee: 0, pendingConfirm: false};
  }
  if (isInstantCourier(method) || method === 'instant_confirm') {
    return {fee: 0, pendingConfirm: true};
  }
  if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) {
    return {fee: 0, pendingConfirm: false};
  }
  return {fee: Math.max(0, settings.localCourierFee), pendingConfirm: false};
}

export function buildCourierBookingSummary(params: {
  customer: CustomerCheckoutInfo;
  items: CartItem[];
  storeName: string;
  storeAddress: string;
}): string {
  const {customer, items, storeName, storeAddress} = params;
  const courier = getInstantCourierInfo(customer.shippingMethod);
  const fullAddress = [
    customer.address,
    customer.district ? `Kec. ${customer.district}` : '',
    customer.city,
  ]
    .filter(Boolean)
    .join(', ');
  const itemLine = items
    .map((i) => `${i.name} (${i.quantity} ${i.kind === 'bundle' ? 'paket' : 'pcs'})`)
    .join(', ');

  return [
    `Kurir: ${courier ? `${courier.name} (${courier.shortName})` : getShippingMethodLabel(customer.shippingMethod)}`,
    `Pickup: ${storeName}${storeAddress ? ` - ${storeAddress}` : ''}`,
    `Tujuan: ${customer.fullName || '-'} (${customer.whatsapp || '-'})`,
    `Alamat Tujuan: ${fullAddress || '-'}`,
    `Isi Paket: Frozen food - ${itemLine || '-'}`,
    `Catatan: ${customer.notes.trim() || 'Mohon jaga suhu tetap dingin / kirim segera.'}`,
  ].join('\n');
}

export function getPaymentMethodLabel(method?: PaymentMethodId): string {
  switch (method) {
    case 'qris':
      return 'QRIS';
    case 'bca':
      return 'Transfer Bank BCA';
    case 'bni':
      return 'Transfer Bank BNI';
    default:
      return 'QRIS / Transfer Bank (BCA / BNI)';
  }
}

export function buildCheckoutWhatsappMessage(params: {
  orderCode: string;
  customer: CustomerCheckoutInfo;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  shippingPendingConfirm: boolean;
  total: number;
  storeName: string;
  settings?: StoreSettings;
}): string {
  const {orderCode, customer, items, subtotal, shippingFee, shippingPendingConfirm, total, storeName, settings} = params;
  const lines = items.map((item, idx) => {
    const unitLabel = item.kind === 'bundle' ? 'paket' : 'pcs';
    return `${idx + 1}. ${item.name} (${item.weightOrSummary}) – ${item.quantity} ${unitLabel} × ${formatRupiah(item.unitPrice)} = ${formatRupiah(item.unitPrice * item.quantity)}`;
  });

  const fullAddress = [customer.address, customer.district ? `Kec. ${customer.district}` : '', customer.city]
    .filter(Boolean)
    .join(', ');

  const courier = getInstantCourierInfo(customer.shippingMethod);
  const ongkirText = shippingPendingConfirm
    ? courier
      ? `Sesuai tarif aplikasi ${courier.name} (dikonfirmasi admin)`
      : 'Menunggu konfirmasi admin'
    : shippingFee === 0
      ? 'Rp 0 (Gratis)'
      : formatRupiah(shippingFee);

  const qrisNmid = settings?.qrisNmid || 'ID1026523833063';
  const bcaAcc = settings?.bankBcaAccount || '4240397582';
  const bniAcc = settings?.bankBniAccount || '1847226406';
  const deadline = settings?.paymentDeadlineText || 'Pembayaran maksimal 1 jam setelah checkout';

  const paymentAccountLine =
    customer.paymentMethod === 'qris'
      ? `QRIS (NMID: ${qrisNmid})`
      : customer.paymentMethod === 'bca'
        ? `Transfer Bank BCA: ${bcaAcc}`
        : customer.paymentMethod === 'bni'
          ? `Transfer Bank BNI: ${bniAcc}`
          : `QRIS NMID ${qrisNmid} / BCA ${bcaAcc} / BNI ${bniAcc}`;

  return [
    `Halo ${storeName}, saya ingin melakukan pemesanan.`,
    `Kode Draft Pesanan: ${orderCode}`,
    '',
    `Nama: ${customer.fullName}`,
    `Nomor WhatsApp: ${customer.whatsapp}`,
    `Alamat: ${fullAddress}`,
    `Metode Pengiriman: ${getShippingMethodLabel(customer.shippingMethod)}`,
    `Metode Pembayaran: ${paymentAccountLine}`,
    `Batas Waktu: ${deadline}`,
    '',
    'DETAIL PESANAN:',
    '',
    ...lines,
    '',
    `Subtotal: ${formatRupiah(subtotal)}`,
    `Ongkir: ${ongkirText}`,
    shippingPendingConfirm
      ? `TOTAL (belum termasuk ongkir kurir): ${formatRupiah(total)}`
      : `TOTAL: ${formatRupiah(total)}`,
    '',
    `Catatan: ${customer.notes.trim() || '-'}`,
    '',
    courier
      ? `Mohon konfirmasi ketersediaan stok, titik pickup, dan pemesanan kurir ${courier.name}.`
      : 'Mohon konfirmasi ketersediaan stok dan total pembayaran.',
    customer.paymentMethod === 'qris'
      ? 'Mohon kirimkan gambar kode QRIS resmi apabila diperlukan untuk pembayaran.'
      : 'Bukti transfer akan saya kirim setelah konfirmasi admin.',
    '',
    'Terima kasih.',
  ].join('\n');
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  if (url.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getStockStatus(stock: number): {label: string; tone: 'ok' | 'low' | 'out'} {
  if (stock <= 0) return {label: 'Stok Habis', tone: 'out'};
  if (stock <= 8) return {label: 'Stok Terbatas', tone: 'low'};
  return {label: 'Stok Tersedia', tone: 'ok'};
}
