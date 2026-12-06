import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND_META, formatIDR } from '../data/catalog.js';
import {
  PAYMENT_CONFIG,
  buildWhatsAppConfirmUrl,
} from '../data/paymentConfig.js';
import { ORDER_STATUSES, attachPaymentProof } from '../services/orderStore.js';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

async function copyText(value) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function compressImageDataUrl(dataUrl, mimeType) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const outputType = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
      resolve(canvas.toDataURL(outputType, 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function CheckoutConfirmation({ order, onOrderUpdated }) {
  const [copiedField, setCopiedField] = useState('');
  const [selectedFileName, setSelectedFileName] = useState(
    order.attachmentName || '',
  );
  const [previewDataUrl, setPreviewDataUrl] = useState(
    order.paymentProofDataUrl || '',
  );
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(
    order.status === 'menunggu_verifikasi',
  );

  const statusMeta =
    ORDER_STATUSES[order.status] ?? ORDER_STATUSES.menunggu_pembayaran;
  const whatsappUrl = buildWhatsAppConfirmUrl(order);

  async function handleCopy(fieldKey, value) {
    try {
      await copyText(String(value));
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? '' : current));
      }, 2000);
    } catch {
      setCopiedField('');
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    setUploadError('');
    setUploadSuccess(false);

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Format file harus berupa gambar PNG, JPG, atau WEBP.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Ukuran gambar maksimal 2 MB agar unggahan cepat dan stabil.');
      return;
    }

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const compactDataUrl = await compressImageDataUrl(rawDataUrl, file.type);
      setSelectedFileName(file.name);
      setPreviewDataUrl(compactDataUrl);
    } catch (err) {
      setUploadError(err.message || 'Gagal memuat pratinjau gambar.');
    }
  }

  async function handleSubmitProof(event) {
    event.preventDefault();
    if (!previewDataUrl) {
      setUploadError('Pilih file gambar bukti transfer terlebih dahulu.');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      const updated = await attachPaymentProof(order.orderCode, {
        attachmentName: selectedFileName || 'bukti-pembayaran.png',
        paymentProofDataUrl: previewDataUrl,
      });
      setUploadSuccess(true);
      onOrderUpdated(updated);
    } catch (err) {
      setUploadError(
        err.message || 'Gagal menyimpan bukti pembayaran. Coba gambar berukuran lebih kecil.',
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border border-hairline bg-card px-2 py-0.5 font-mono text-xs font-semibold text-pine">
            PESANAN TERSIMPAN
          </span>
          <span
            className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
              order.status === 'menunggu_verifikasi'
                ? 'bg-terracotta-soft text-terracotta'
                : 'border border-hairline bg-card text-muted'
            }`}
          >
            {statusMeta.label.toUpperCase()}
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          Pesanan Dibuat — Lanjutkan Pembayaran
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Simpan Kode Order di bawah ini untuk memantau progres pengerjaan dan membuka nota digital Anda kapan saja.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Kolom Kiri: Kode Order, Instruksi Bayar & Unggah Bukti */}
        <div className="rounded-xl border border-hairline bg-card lg:col-span-7">
          {/* Blok 1: Kode Order & Nominal */}
          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <span className="block font-mono text-xs text-muted">
                KODE ORDER UNIK
              </span>
              <p className="mt-1.5 font-mono text-xl font-bold text-ink">
                {order.orderCode}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('code', order.orderCode)}
                className="mt-2.5 inline-flex items-center rounded-lg border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
              >
                {copiedField === 'code' ? 'Kode Tersalin' : 'Salin Kode'}
              </button>
            </div>

            <div className="border-t border-hairline pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
              <span className="block font-mono text-xs text-muted">
                TOTAL TAGIHAN TEPAT
              </span>
              <p className="mt-1.5 font-mono text-xl font-bold text-pine">
                {formatIDR(order.totalPrice)}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('amount', String(order.totalPrice))}
                className="mt-2.5 inline-flex items-center rounded-lg border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
              >
                {copiedField === 'amount'
                  ? `Tersalin (${order.totalPrice})`
                  : 'Salin Nominal'}
              </button>
            </div>
          </div>

          {/* Blok 2: Instruksi Pembayaran */}
          <div className="border-t border-hairline p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Instruksi Pembayaran
              </h2>
              <span className="font-mono text-xs text-muted">
                TRANSFER BANK / QRIS
              </span>
            </div>

            {PAYMENT_CONFIG.isPlaceholderConfig && (
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {PAYMENT_CONFIG.configNote}
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-6 border-t border-hairline pt-4 sm:grid-cols-12">
              <div className="space-y-3 sm:col-span-7">
                <div>
                  <span className="font-mono text-xs text-muted">
                    TRANSFER BANK ({PAYMENT_CONFIG.bankTransfer.bankName})
                  </span>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-lg font-bold text-ink">
                      {PAYMENT_CONFIG.bankTransfer.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'account',
                          PAYMENT_CONFIG.bankTransfer.accountNumber,
                        )
                      }
                      className="rounded border border-hairline bg-paper px-2 py-0.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
                    >
                      {copiedField === 'account' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    a.n. {PAYMENT_CONFIG.bankTransfer.accountHolder}
                  </p>
                </div>

                <div className="border-t border-hairline pt-3 text-xs leading-relaxed text-muted">
                  <strong className="font-semibold text-ink">
                    QRIS ({PAYMENT_CONFIG.qris.merchantName}):
                  </strong>{' '}
                  {PAYMENT_CONFIG.qris.instruction}
                </div>
              </div>

              {/* QRIS visual schematic (clean inline SVG, zero broken image) */}
              <div className="flex flex-col items-center justify-center border-t border-hairline pt-4 sm:col-span-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                <svg
                  width="116"
                  height="116"
                  viewBox="0 0 116 116"
                  fill="none"
                  role="img"
                  aria-label="Ilustrasi QRIS konfigurasi pra-live REHAT"
                  className="text-ink"
                >
                  <rect
                    x="1"
                    y="1"
                    width="114"
                    height="114"
                    rx="6"
                    fill="#F6F4EE"
                    stroke="#E2DDD2"
                    strokeWidth="2"
                  />
                  <rect x="14" y="14" width="26" height="26" stroke="currentColor" strokeWidth="4" />
                  <rect x="22" y="22" width="10" height="10" fill="currentColor" />
                  <rect x="76" y="14" width="26" height="26" stroke="currentColor" strokeWidth="4" />
                  <rect x="84" y="22" width="10" height="10" fill="currentColor" />
                  <rect x="14" y="76" width="26" height="26" stroke="currentColor" strokeWidth="4" />
                  <rect x="22" y="84" width="10" height="10" fill="currentColor" />
                  <rect x="48" y="16" width="8" height="8" fill="#1B5E4A" />
                  <rect x="60" y="28" width="8" height="8" fill="currentColor" />
                  <rect x="48" y="48" width="20" height="20" fill="#1B5E4A" />
                  <rect x="20" y="52" width="12" height="8" fill="currentColor" />
                  <rect x="76" y="52" width="10" height="10" fill="currentColor" />
                  <rect x="92" y="52" width="10" height="16" fill="currentColor" />
                  <rect x="52" y="78" width="12" height="10" fill="currentColor" />
                  <rect x="76" y="76" width="12" height="12" fill="#1B5E4A" />
                  <rect x="92" y="90" width="10" height="12" fill="currentColor" />
                  <rect x="52" y="94" width="16" height="8" fill="currentColor" />
                </svg>
                <span className="mt-2 font-mono text-xs text-muted">
                  {PAYMENT_CONFIG.qris.nmidLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Blok 3: Unggah Bukti Pembayaran */}
          <form
            onSubmit={handleSubmitProof}
            className="border-t border-hairline p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-ink">
              Unggah Bukti Transfer
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Unggah tangkapan layar transfer atau struk QRIS (PNG, JPG, atau WEBP, maks 2 MB) agar status pesanan langsung masuk antrean verifikasi.
            </p>

            <div className="mt-4">
              <label
                htmlFor="payment-proof-input"
                className="block font-mono text-xs font-medium text-muted"
              >
                PILIH FILE BUKTI PEMBAYARAN
              </label>
              <input
                id="payment-proof-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="mt-2 block w-full cursor-pointer rounded-lg border border-hairline bg-paper px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-pine file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-card"
              />
            </div>

            {previewDataUrl && (
              <div className="mt-4 border-t border-hairline pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-muted">
                    PRATINJAU: <strong className="text-ink">{selectedFileName}</strong>
                  </span>
                  {uploadSuccess && (
                    <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono font-semibold text-terracotta">
                      MENUNGGU VERIFIKASI
                    </span>
                  )}
                </div>
                <img
                  src={previewDataUrl}
                  alt={`Pratinjau bukti pembayaran ${selectedFileName}`}
                  className="mt-3 max-h-60 w-auto rounded-lg border border-hairline bg-paper object-contain"
                />
              </div>
            )}

            {uploadError && (
              <p role="alert" className="mt-3 text-xs font-medium text-terracotta">
                {uploadError}
              </p>
            )}

            {uploadSuccess && (
              <p className="mt-3 text-xs font-semibold text-pine">
                Bukti transfer tersimpan. Status pesanan diperbarui menjadi Menunggu Verifikasi.
              </p>
            )}

            <div className="mt-4">
              <button
                type="submit"
                disabled={isUploading || !previewDataUrl}
                className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-50"
              >
                {isUploading
                  ? 'Mengunggah...'
                  : uploadSuccess
                    ? 'Perbarui Bukti Pembayaran'
                    : 'Kirim Bukti Pembayaran'}
              </button>
            </div>
          </form>
        </div>

        {/* Kolom Kanan: Ringkasan Nota & 2 Tombol Aksi Akhir */}
        <aside className="rounded-xl border border-hairline bg-card p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Ringkasan Nota Pesanan
            </h2>
            <span className="font-mono text-xs text-muted">{order.sku}</span>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Pemesan</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {order.customerName}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">WhatsApp</dt>
              <dd className="m-0 font-mono text-xs font-medium text-ink">
                {order.customerWa}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Paket Dasar</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {order.itemName} ({formatIDR(order.basePrice)})
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Estimasi SLA</dt>
              <dd className="m-0">
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                    order.isExpress
                      ? 'bg-terracotta-soft text-terracotta'
                      : 'bg-paper text-ink'
                  }`}
                >
                  {order.finalSlaHours} JAM
                </span>
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Kuota Revisi</dt>
              <dd className="m-0 font-mono text-xs font-semibold text-ink">
                {order.totalRevisions}x
              </dd>
            </div>
            {order.activeMonths !== null && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Masa Aktif Web</dt>
                <dd className="m-0 font-mono text-xs font-semibold text-ink">
                  {order.activeMonths} bulan
                </dd>
              </div>
            )}
            {(order.category === 'web-interaktif' ||
              order.sku === 'BND-02' ||
              order.sku === 'BND-03') && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Watermark</dt>
                <dd className="m-0 font-mono text-xs font-semibold text-ink">
                  {order.hasWatermark
                    ? BRAND_META.defaultWatermarkText
                    : 'Tanpa Watermark'}
                </dd>
              </div>
            )}
          </dl>

          {order.selectedAddOns.length > 0 && (
            <div className="mt-4 border-t border-hairline pt-4">
              <span className="font-mono text-xs text-muted">
                ADD-ON TERPILIH
              </span>
              <ul className="mt-2 space-y-1.5 text-xs">
                {order.selectedAddOns.map((addon) => (
                  <li
                    key={addon.sku}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-ink">
                      <span className="font-mono text-muted">{addon.sku}</span>{' '}
                      {addon.name}
                    </span>
                    <span className="font-mono font-semibold text-ink">
                      +{formatIDR(addon.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 border-t border-hairline pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-ink">Total</span>
              <span className="font-mono text-2xl font-bold text-ink">
                {formatIDR(order.totalPrice)}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                to={`/tracker?code=${encodeURIComponent(order.orderCode)}`}
                className="inline-flex w-full items-center justify-center rounded-lg bg-pine px-4 py-3 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
              >
                Lacak Pesanan Ini
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-lg border border-hairline bg-card px-4 py-3 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
              >
                Konfirmasi via WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
