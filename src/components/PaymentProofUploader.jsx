import { useEffect, useState } from 'react';
import { formatIDR } from '../data/catalog.js';
import { PAYMENT_CONFIG } from '../data/paymentConfig.js';
import { attachPaymentProof } from '../services/orderStore.js';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);
const EXTENSION_MIME_MAP = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

function getFileExtension(fileName) {
  const parts = String(fileName || '').toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

function resolveValidatedImageMime(file) {
  const rawMime = String(file?.type || '').toLowerCase().trim();
  if (rawMime && ALLOWED_MIMES.has(rawMime)) {
    return rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  }
  const ext = getFileExtension(file?.name);
  return EXTENSION_MIME_MAP[ext] || '';
}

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
  const methods = PAYMENT_CONFIG.paymentMethods || [];
  const [activeMethodId, setActiveMethodId] = useState(
    methods[0]?.id || 'dana',
  );
  const [failedQrIds, setFailedQrIds] = useState({});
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
  const [hasNewFileSelected, setHasNewFileSelected] = useState(false);

  const activeMethod =
    methods.find((method) => method.id === activeMethodId) ?? methods[0];

  useEffect(() => {
    setSelectedFileName(order.attachmentName || '');
    setPreviewDataUrl(order.paymentProofDataUrl || '');
    setUploadSuccess(order.status === 'menunggu_verifikasi');
    setHasNewFileSelected(false);
    setUploadError('');
  }, [
    order.orderCode,
    order.attachmentName,
    order.paymentProofDataUrl,
    order.status,
  ]);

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

  const needsFreshProof =
    order.status === 'menunggu_pembayaran' &&
    Boolean(order.paymentProofDataUrl) &&
    !hasNewFileSelected;

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    setUploadError('');
    setUploadSuccess(false);

    if (!file) return;

    const resolvedMime = resolveValidatedImageMime(file);
    if (!resolvedMime) {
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
      const compactDataUrl = await compressImageDataUrl(rawDataUrl, resolvedMime);
      setSelectedFileName(file.name);
      setPreviewDataUrl(compactDataUrl);
      setHasNewFileSelected(true);
    } catch (err) {
      setUploadError(err.message || 'Gagal memuat pratinjau gambar.');
    }
  }

  async function handleSubmitProof(event) {
    event.preventDefault();
    if (needsFreshProof) {
      setUploadError(
        'Bukti sebelumnya perlu diperbarui. Pilih tangkapan layar bukti transfer terbaru terlebih dahulu.',
      );
      return;
    }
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
      setHasNewFileSelected(false);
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

  const cleanAccountNumber = activeMethod
    ? String(activeMethod.accountNumber || '').replace(/[\s\-()]/g, '')
    : '';
  const qrFailed = activeMethod ? Boolean(failedQrIds[activeMethod.id]) : true;

  return (
    <div>
      {/* Instruksi Pembayaran E-Wallet (DANA / ShopeePay) */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            Instruksi Pembayaran
          </h2>
          <span className="font-mono text-xs text-muted">
            E-WALLET · QR LANGSUNG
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

        {/* Switcher Metode Pembayaran (DANA | ShopeePay) */}
        {methods.length > 0 && (
          <div
            role="tablist"
            aria-label="Pilih metode e-wallet"
            className="mt-4 flex flex-wrap gap-2 border-b border-hairline"
          >
            {methods.map((method) => {
              const isSelected = method.id === activeMethod?.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveMethodId(method.id)}
                  className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                    isSelected
                      ? 'border-pine text-pine'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {method.label}
                </button>
              );
            })}
          </div>
        )}

        {activeMethod && (
          <div
            role="tabpanel"
            className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start"
          >
            {/* Kolom Gambar QR Asli */}
            <div className="flex flex-col items-center sm:col-span-5">
              {!qrFailed ? (
                <div className="w-full max-w-[220px] rounded-lg border border-hairline bg-card p-2.5">
                  <img
                    src={activeMethod.qrImage}
                    alt={`QR Pembayaran ${activeMethod.label} REHAT`}
                    onError={() =>
                      setFailedQrIds((prev) => ({
                        ...prev,
                        [activeMethod.id]: true,
                      }))
                    }
                    className="h-auto w-full rounded object-contain"
                  />
                </div>
              ) : (
                <div className="flex w-full max-w-[220px] flex-col items-center justify-center rounded-lg border border-hairline bg-paper px-4 py-8 text-center">
                  <span className="font-mono text-xs font-semibold text-muted">
                    QR {activeMethod.label.toUpperCase()}
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Gambar QR tidak dapat dimuat. Gunakan tombol Salin Nomor di samping untuk transfer langsung.
                  </p>
                </div>
              )}

              {!qrFailed && (
                <a
                  href={activeMethod.qrImage}
                  download={`QR-REHAT-${activeMethod.label}.png`}
                  className="mt-2.5 font-mono text-xs font-semibold text-pine underline"
                >
                  Unduh Gambar QR ({activeMethod.label})
                </a>
              )}
            </div>

            {/* Kolom Detail Nomor & Instruksi */}
            <div className="space-y-3 border-t border-hairline pt-4 sm:col-span-7 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
              <div>
                <span className="font-mono text-xs text-muted">
                  NOMOR {activeMethod.label.toUpperCase()}
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-bold text-ink">
                    {activeMethod.accountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(`account-${activeMethod.id}`, cleanAccountNumber)
                    }
                    className="rounded-lg border border-hairline bg-paper px-2.5 py-1 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
                  >
                    {copiedField === `account-${activeMethod.id}`
                      ? 'Nomor Tersalin'
                      : 'Salin Nomor'}
                  </button>
                </div>
                <p className="mt-1.5 text-sm font-medium text-ink">
                  a.n. {activeMethod.accountName}
                </p>
              </div>

              <p className="border-t border-hairline pt-3 text-xs leading-relaxed text-muted">
                {activeMethod.scanHint}
              </p>

              <p className="text-xs text-muted">
                Pastikan nominal transfer sesuai tagihan{' '}
                <strong className="font-mono font-semibold text-ink">
                  {formatIDR(order.totalPrice)}
                </strong>{' '}
                lalu unggah tangkapan layar bukti bayar di bawah ini.
              </p>
            </div>
          </div>
        )}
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
          Unggah tangkapan layar bukti pembayaran DANA atau ShopeePay (PNG, JPG, atau WEBP, maks 2 MB) agar status pesanan langsung masuk antrean verifikasi.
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
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="mt-2 block w-full cursor-pointer rounded-lg border border-hairline bg-paper px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-pine file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-card"
          />
        </div>

        {needsFreshProof && (
          <p className="mt-3 text-xs font-medium text-terracotta">
            Bukti sebelumnya perlu diperbarui. Pilih tangkapan layar bukti transfer terbaru sebelum mengirim ulang.
          </p>
        )}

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
            disabled={isUploading || !previewDataUrl || needsFreshProof}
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
