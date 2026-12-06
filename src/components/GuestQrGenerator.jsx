import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';

function slugifyFileSegment(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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

export default function GuestQrGenerator({ order }) {
  const [guestName, setGuestName] = useState(order.webRecipientName || '');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');
  const [copied, setCopied] = useState(false);

  const webSlug = String(order.webSlug || '').trim();

  const personalUrl = useMemo(() => {
    if (!webSlug) return '';
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://rehat.web';
    const trimmed = guestName.trim();
    const query = trimmed ? `?to=${encodeURIComponent(trimmed)}` : '';
    return `${origin}/p/${webSlug}${query}`;
  }, [webSlug, guestName]);

  const downloadFilename = useMemo(() => {
    const safeSlug = slugifyFileSegment(webSlug) || 'halaman';
    const safeGuest = slugifyFileSegment(guestName);
    return safeGuest
      ? `QR-REHAT-${safeSlug}-${safeGuest}.png`
      : `QR-REHAT-${safeSlug}.png`;
  }, [webSlug, guestName]);

  useEffect(() => {
    let active = true;
    if (!personalUrl) {
      setQrDataUrl('');
      setQrError('');
      return undefined;
    }

    QRCode.toDataURL(personalUrl, {
      width: 360,
      margin: 3,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1C1B18',
        light: '#FCFBF7',
      },
    })
      .then((url) => {
        if (!active) return;
        setQrDataUrl(url);
        setQrError('');
      })
      .catch(() => {
        if (!active) return;
        setQrError('Gagal menghasilkan gambar QR Code. Silakan coba lagi.');
      });

    return () => {
      active = false;
    };
  }, [personalUrl]);

  async function handleCopyLink() {
    if (!personalUrl) return;
    try {
      await copyText(personalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadPng() {
    if (!qrDataUrl) return;
    const anchor = document.createElement('a');
    anchor.href = qrDataUrl;
    anchor.download = downloadFilename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  return (
    <div className="border-t border-hairline p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-ink">
          Generator Nama Tamu &amp; QR Code
        </h3>
        <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-semibold text-pine">
          ADD-QRG AKTIF
        </span>
      </div>

      {!webSlug ? (
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          Generator tautan personal &amp; QR Code aktif otomatis segera setelah tautan{' '}
          <span className="font-mono text-ink">/p/:slug</span> diterbitkan tim REHAT.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
          <div className="space-y-4 md:col-span-7">
            <div>
              <label
                htmlFor="qr-guest-name-input"
                className="block font-mono text-xs font-medium text-muted"
              >
                NAMA TAMU / PENERIMA (?to=)
              </label>
              <input
                id="qr-guest-name-input"
                type="text"
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                placeholder="Contoh: Dinda atau Keluarga Pak Budi"
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-muted">
                Ketik nama penerima untuk memperbarui tautan personal dan QR Code secara langsung.
              </p>
            </div>

            <div>
              <span className="block font-mono text-xs font-medium text-muted">
                TAUTAN PERSONAL
              </span>
              <p className="mt-1 break-all rounded-lg border border-hairline bg-paper px-3 py-2 font-mono text-xs text-ink">
                {personalUrl}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center rounded-lg border border-hairline bg-card px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
              >
                {copied ? 'Tautan Tersalin' : 'Salin Tautan Personal'}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!qrDataUrl}
                className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-50"
              >
                Unduh QR Code (PNG)
              </button>
            </div>

            <p className="font-mono text-xs text-muted">
              Nama file: <span className="text-ink">{downloadFilename}</span>
            </p>
          </div>

          <div className="flex flex-col items-center justify-center border-t border-hairline pt-5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            {qrError ? (
              <p role="alert" className="text-xs font-medium text-terracotta">
                {qrError}
              </p>
            ) : qrDataUrl ? (
              <>
                <img
                  src={qrDataUrl}
                  alt={`QR Code untuk ${guestName.trim() || webSlug}`}
                  className="h-44 w-44 rounded-lg border border-hairline bg-card object-contain"
                />
                <span className="mt-2.5 text-center font-mono text-xs text-muted">
                  SIAP PINDAI · CETAK KADO / UNDANGAN
                </span>
              </>
            ) : (
              <span className="font-mono text-xs text-muted">
                Menyiapkan QR Code...
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
