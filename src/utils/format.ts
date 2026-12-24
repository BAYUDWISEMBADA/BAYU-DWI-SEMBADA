import type {CartItem, CustomerCheckoutInfo, Product, ShippingMethod, StoreSettings} from '../types.ts';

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
  if (method === 'instant_confirm') {
    return {fee: 0, pendingConfirm: true};
  }
  if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) {
    return {fee: 0, pendingConfirm: false};
  }
  return {fee: Math.max(0, settings.localCourierFee), pendingConfirm: false};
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
}): string {
  const {orderCode, customer, items, subtotal, shippingFee, shippingPendingConfirm, total, storeName} = params;
  const lines = items.map((item, idx) => {
    const unitLabel = item.kind === 'bundle' ? 'paket' : 'pcs';
    return `${idx + 1}. ${item.name} (${item.weightOrSummary}) – ${item.quantity} ${unitLabel} × ${formatRupiah(item.unitPrice)} = ${formatRupiah(item.unitPrice * item.quantity)}`;
  });

  const fullAddress = [customer.address, customer.district ? `Kec. ${customer.district}` : '', customer.city]
    .filter(Boolean)
    .join(', ');

  const ongkirText = shippingPendingConfirm
    ? 'Menunggu konfirmasi admin'
    : shippingFee === 0
      ? 'Rp 0 (Gratis)'
      : formatRupiah(shippingFee);

  return [
    `Halo ${storeName}, saya ingin melakukan pemesanan.`,
    `Kode Draft Pesanan: ${orderCode}`,
    '',
    `Nama: ${customer.fullName}`,
    `Nomor WhatsApp: ${customer.whatsapp}`,
    `Alamat: ${fullAddress}`,
    `Metode: ${getShippingMethodLabel(customer.shippingMethod)}`,
    '',
    'DETAIL PESANAN:',
    '',
    ...lines,
    '',
    `Subtotal: ${formatRupiah(subtotal)}`,
    `Ongkir: ${ongkirText}`,
    `TOTAL: ${formatRupiah(total)}`,
    '',
    `Catatan: ${customer.notes.trim() || '-'}`,
    '',
    'Mohon konfirmasi ketersediaan stok dan total pembayaran.',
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
