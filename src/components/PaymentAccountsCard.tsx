import {useState} from 'react';
import {Check, Clock, Copy, Landmark, QrCode} from 'lucide-react';
import type {PaymentMethodId, StoreSettings} from '../types.ts';
import {isSafeImageUrl} from '../utils/format.ts';

interface PaymentAccountsCardProps {
  settings: StoreSettings;
  selectedMethod?: PaymentMethodId;
  compact?: boolean;
}

export function PaymentAccountsCard({
  settings,
  selectedMethod,
  compact = false,
}: PaymentAccountsCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const qrisNmid = settings.qrisNmid || 'ID1026523833063';
  const bcaAccount = settings.bankBcaAccount || '4240397582';
  const bniAccount = settings.bankBniAccount || '1847226406';
  const deadline = settings.paymentDeadlineText || 'Pembayaran maksimal 1 jam setelah checkout';
  const hasQrisImage = Boolean(settings.qrisImageUrl && isSafeImageUrl(settings.qrisImageUrl));

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const accounts: Array<{
    key: PaymentMethodId;
    label: string;
    subtitle: string;
    value: string;
    badgeBg: string;
    badgeText: string;
    isQris?: boolean;
  }> = [
    {
      key: 'qris',
      label: 'QRIS',
      subtitle: 'NMID Resmi',
      value: qrisNmid,
      badgeBg: 'bg-[#083358]',
      badgeText: 'QRIS',
      isQris: true,
    },
    {
      key: 'bca',
      label: 'Bank BCA',
      subtitle: 'Transfer Rekening',
      value: bcaAccount,
      badgeBg: 'bg-[#0066AE]',
      badgeText: 'BCA',
    },
    {
      key: 'bni',
      label: 'Bank BNI',
      subtitle: 'Transfer Rekening',
      value: bniAccount,
      badgeBg: 'bg-[#F15A24]',
      badgeText: 'BNI',
    },
  ];

  return (
    <div
      className={`rounded-xl border border-[#BAE6FD] bg-[#EFF8FF] ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Landmark className="w-4 h-4 text-[#0284C7] shrink-0" />
          <h3 className={`font-display font-bold text-[#083358] ${compact ? 'text-xs' : 'text-sm'}`}>
            Akun Pembayaran Resmi
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
          <Clock className="w-3 h-3 shrink-0" />
          <span>{deadline}</span>
        </span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'gap-2' : 'sm:grid-cols-3 gap-2.5'}`}>
        {accounts.map((acc) => {
          const active = selectedMethod === acc.key;
          const isCopied = copiedKey === acc.key;
          return (
            <div
              key={acc.key}
              className={`rounded-lg border p-2.5 bg-white transition-colors ${
                active
                  ? 'border-[#0284C7] ring-1 ring-[#0284C7]/40'
                  : 'border-[#CBE6F7]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`${acc.badgeBg} text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded tracking-wide shrink-0`}
                  >
                    {acc.badgeText}
                  </span>
                  <span className="text-xs font-bold text-[#083358] truncate">{acc.label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(acc.key, acc.value)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284C7] hover:text-[#083358] shrink-0"
                  aria-label={`Salin nomor ${acc.label}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700">Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-500">{acc.subtitle}</p>
              <p className="font-mono font-bold text-[#083358] text-xs sm:text-[13px] tracking-wide select-all break-all mt-0.5">
                {acc.value}
              </p>
            </div>
          );
        })}
      </div>

      {hasQrisImage ? (
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-[#CBE6F7]">
          <img
            src={settings.qrisImageUrl}
            alt={`QRIS ${settings.storeName} NMID ${qrisNmid}`}
            referrerPolicy="no-referrer"
            className="w-36 h-36 rounded-lg border border-[#CBE6F7] bg-white object-contain p-1 shrink-0"
          />
          <p className="text-xs text-slate-600 leading-relaxed">
            Scan kode QRIS di samping menggunakan aplikasi m-banking atau e-wallet, lalu kirim bukti pembayaran ke WhatsApp admin <strong>{settings.whatsappNumber}</strong>.
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-600 leading-relaxed">
          <QrCode className="w-3.5 h-3.5 text-[#0284C7] shrink-0 mt-0.5" />
          <p>
            Untuk pembayaran <strong>QRIS</strong>, konfirmasi via WhatsApp <strong>{settings.whatsappNumber}</strong> untuk menerima gambar barcode resmi (NMID <strong>{qrisNmid}</strong>). Kirim bukti transfer/bayar maksimal <strong>1 jam setelah checkout</strong> agar pesanan segera diproses.
          </p>
        </div>
      )}
    </div>
  );
}
