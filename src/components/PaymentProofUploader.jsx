import { useEffect, useState } from 'react';
import { formatIDR } from '../data/catalog.js';
import { PAYMENT_CONFIG } from '../data/paymentConfig.js';
import { attachPaymentProof } from '../services/orderStore.js';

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
      const scale = Math.min(
        1,
        maxDim / Math.max(img.width || 1, img.height || 1),
      );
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

export default function PaymentProofUploader({
  order,
  onOrderUpdated,
  showNominalSummary = false,
  inputId = 'payment-proof-input',
}) {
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

  useEffect(() => {
    setSelectedFileName(order.attachmentName || '');
    setPreviewDataUrl(order.paymentProofDataUrl || '');
    setUploadSuccess(order.status === 'menunggu_verifikasi');
    setUploadError('');
  }, [order.orderCode, order.attachmentName, order.paymentProofDataUrl, order.status]);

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
      setUploadError(
        'Ukuran gambar maksimal 2 MB agar unggahan cepat dan stabil.',
      );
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
        err.message ||
          'Gagal menyimpan bukti pembayaran. Coba gambar berukuran lebih kecil.',
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div>
      {/* Instruksi Pembayaran */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            Instruksi Pembayaran
          </h2>
          <span className="font-mono text-xs text-muted">
            TRANSFER BANK / QRIS
          </span>
        </div>

        {showNominalSummary && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-y border-hairline py-3">
            <div>
              <span className="block font-mono text-xs text-muted">
                NOMINAL TAGIHAN TEPAT
              </span>
              <span className="font-mono text-lg font-bold text-pine">
                {formatIDR(order.totalPrice)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('amount', String(order.totalPrice))}
              className="rounded-lg border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
            >
              {copiedField === 'amount'
                ? `Tersalin (${order.totalPrice})`
                : 'Salin Nominal'}
            </button>
          </div>
        )}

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

      {/* Form Unggah Bukti Pembayaran */}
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
            htmlFor={inputId}
            className="block font-mono text-xs font-medium text-muted"
          >
            PILIH FILE BUKTI PEMBAYARAN
          </label>
          <input
            id={inputId}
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
  );
}
