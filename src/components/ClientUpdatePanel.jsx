import { useRef, useState } from 'react';
import { Download, ExternalLink, MessageCircle, Paperclip, Send, X } from 'lucide-react';
import { buildWhatsAppOrderChatUrl } from '../data/paymentConfig.js';
import { appendClientUpdate } from '../services/orderStore.js';

const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

const ALLOWED_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const EXTENSION_MIME_MAP = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

function getFileExtension(fileName) {
  const parts = String(fileName || '').toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

function resolveValidatedFileMime(file) {
  const rawMime = String(file?.type || '').toLowerCase().trim();
  const ext = getFileExtension(file?.name);
  const extMime = EXTENSION_MIME_MAP[ext] || '';

  if (rawMime && ALLOWED_MIMES.has(rawMime)) {
    return rawMime;
  }
  if (extMime) {
    return extMime;
  }
  return '';
}

function normalizeHref(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

function compressImageDataUrl(dataUrl, mimeType) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1200;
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
      resolve(canvas.toDataURL(outputType, 0.84));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function formatWibDateTime(isoString) {
  if (!isoString) return '-';
  try {
    return `${new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoString))} WIB`;
  } catch {
    return isoString;
  }
}

function formatFileSizeKb(bytes) {
  if (!bytes) return '';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function ClientUpdatePanel({ order, onOrderUpdated }) {
  const [note, setNote] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [fileState, setFileState] = useState({
    name: '',
    mime: '',
    size: 0,
    dataUrl: '',
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef(null);

  const isCompleted = order.status === 'selesai';
  const isRevisionStage = order.status === 'preview_revisi';
  const updates = Array.isArray(order.clientUpdates) ? order.clientUpdates : [];
  const waChatUrl = buildWhatsAppOrderChatUrl(order);

  const panelTitle = isCompleted
    ? 'Riwayat Materi & Catatan Pesanan'
    : isRevisionStage
      ? 'Kirim Catatan Revisi & Berkas Terbaru'
      : 'Kirim Materi Tambahan / Catatan ke Admin';

  const panelSubtitle = isCompleted
    ? 'Pesanan telah selesai. Anda tetap dapat meninjau riwayat catatan maupun mengunduh kembali berkas yang pernah dikirim.'
    : isRevisionStage
      ? 'Tuliskan poin revisi atau unggah berkas tambahan agar tim studio bisa langsung menyesuaikannya sesuai kuota revisi paket Anda.'
      : 'Ada riwayat CV yang tertinggal, berkas mentah susulan, atau catatan tambahan? Kirim langsung di sini agar otomatis masuk ke layar kerja tim REHAT.';

  async function handleFileSelect(event) {
    const file = event.target.files?.[0];
    setFormError('');
    setFormSuccess('');

    if (!file) return;

    const resolvedMime = resolveValidatedFileMime(file);
    if (!resolvedMime) {
      setFormError(
        'Format file tidak didukung. Gunakan PDF, DOCX, PPTX, JPG, PNG, atau WEBP.',
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFormError(
        'Ukuran file maksimal 3 MB. Untuk berkas lebih besar, unggah ke Google Drive lalu tempel tautannya atau kirim via WhatsApp.',
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const finalDataUrl = resolvedMime.startsWith('image/')
        ? await compressImageDataUrl(rawDataUrl, resolvedMime)
        : rawDataUrl;

      setFileState({
        name: file.name,
        mime: resolvedMime,
        size: file.size,
        dataUrl: finalDataUrl,
      });
    } catch (err) {
      setFormError(err.message || 'Gagal memproses berkas yang dipilih.');
    }
  }

  function clearSelectedFile() {
    setFileState({ name: '', mime: '', size: 0, dataUrl: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const cleanNote = note.trim();
    const cleanLink = linkUrl.trim();
    if (!cleanNote && !cleanLink && !fileState.dataUrl) {
      setFormError(
        'Isi minimal salah satu: catatan, tautan materi, atau lampiran berkas sebelum mengirim.',
      );
      return;
    }

    if (cleanLink) {
      try {
        const parsed = new URL(normalizeHref(cleanLink));
        if (!parsed.hostname || !parsed.hostname.includes('.')) {
          setFormError(
            'Format tautan materi tidak valid (contoh: https://drive.google.com/...).',
          );
          return;
        }
      } catch {
        setFormError(
          'Format tautan materi tidak valid (contoh: https://drive.google.com/...).',
        );
        return;
      }
    }

    setIsSending(true);
    try {
      const updatedOrder = await appendClientUpdate(order.orderCode, {
        note: cleanNote,
        linkUrl: cleanLink ? normalizeHref(cleanLink) : '',
        fileName: fileState.name,
        fileMime: fileState.mime,
        fileDataUrl: fileState.dataUrl,
      });

      setNote('');
      setLinkUrl('');
      clearSelectedFile();
      setFormSuccess(
        'Catatan & lampiran berhasil dikirim ke tim REHAT dan langsung tercatat di riwayat bawah.',
      );
      onOrderUpdated(updatedOrder);
    } catch (err) {
      setFormError(err.message || 'Gagal mengirim pembaruan ke tim REHAT.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section
      aria-label="Kirim materi susulan dan catatan revisi"
      className="no-print rounded-xl border border-hairline bg-card"
    >
      {/* Header Panel + Tombol Chat WA Admin */}
      <div className="flex flex-col gap-3 border-b border-hairline p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-bold text-ink">
              {panelTitle}
            </h2>
            <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
              KUOTA REVISI PAKET: {Number(order.totalRevisions) || 1}X
            </span>
            {isRevisionStage && (
              <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                TAHAP REVISI
              </span>
            )}
          </div>
          <p className="mt-1 max-w-[62ch] text-xs leading-relaxed text-muted">
            {panelSubtitle}
          </p>
        </div>

        <a
          href={waChatUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-hairline bg-paper px-3.5 py-2 text-xs font-semibold text-ink no-underline transition-colors duration-150 hover:border-pine hover:text-pine"
        >
          <MessageCircle size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Chat Admin via WhatsApp</span>
        </a>
      </div>

      {/* Formulir Kirim Materi Susulan / Catatan Revisi (Aktif Selama Belum Selesai) */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6" noValidate>
          <div>
            <label
              htmlFor="client-update-note"
              className="block font-mono text-xs font-medium text-muted"
            >
              CATATAN / RIWAYAT / POIN REVISI
            </label>
            <textarea
              id="client-update-note"
              rows={3}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Tuliskan riwayat CV, detail tambahan, atau poin revisi yang diinginkan..."
              className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="client-update-link"
                className="block font-mono text-xs font-medium text-muted"
              >
                TAUTAN MATERI OPSIONAL (DRIVE / CANVA / DOKUMEN)
              </label>
              <input
                id="client-update-link"
                type="text"
                value={linkUrl}
                onChange={(event) => {
                  setLinkUrl(event.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="drive.google.com/..."
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="client-update-file"
                className="block font-mono text-xs font-medium text-muted"
              >
                UNGGAH BERKAS OPSIONAL (PDF, DOCX, PPTX, GAMBAR · MAKS 3 MB)
              </label>
              <input
                ref={fileInputRef}
                id="client-update-file"
                type="file"
                accept=".pdf,.docx,.pptx,.jpg,.jpeg,.png,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                className="mt-1.5 block w-full cursor-pointer rounded-lg border border-hairline bg-paper px-3 py-2 text-xs text-ink file:mr-3 file:rounded file:border-0 file:bg-pine file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-card"
              />
            </div>
          </div>

          {fileState.name && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-y border-hairline py-2.5 text-xs">
              <span className="inline-flex min-w-0 items-center gap-2 font-mono text-ink">
                <Paperclip size={14} strokeWidth={1.5} className="shrink-0 text-pine" aria-hidden="true" />
                <span className="truncate">{fileState.name}</span>
                {fileState.size > 0 && (
                  <span className="shrink-0 text-muted">
                    ({formatFileSizeKb(fileState.size)})
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={clearSelectedFile}
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-terracotta hover:underline"
              >
                <X size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          )}

          {formError && (
            <p role="alert" className="m-0 text-xs font-medium text-terracotta">
              {formError}
            </p>
          )}

          {formSuccess && (
            <p className="m-0 text-xs font-semibold text-pine">{formSuccess}</p>
          )}

          <div>
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-60"
            >
              <Send size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{isSending ? 'Mengirim...' : 'Kirim ke Tim REHAT'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Riwayat Kiriman Pelanggan */}
      <div className="border-t border-hairline p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-ink">
            Riwayat Kiriman Anda
          </h3>
          <span className="font-mono text-xs text-muted">
            {updates.length} KIRIMAN
          </span>
        </div>

        {updates.length === 0 ? (
          <p className="mt-2 text-xs text-muted">
            Belum ada materi susulan atau catatan revisi yang dikirim melalui halaman ini.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline border-t border-hairline">
            {updates.map((entry) => {
              const safeHref = normalizeHref(entry.linkUrl);
              const isImageFile = Boolean(
                entry.fileDataUrl &&
                  String(entry.fileMime || '').startsWith('image/'),
              );

              return (
                <li key={entry.id} className="space-y-2.5 py-4 first:pt-4 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-pine">
                      TERKIRIM KE STUDIO
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {formatWibDateTime(entry.createdAt)}
                    </span>
                  </div>

                  {entry.note && (
                    <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {entry.note}
                    </p>
                  )}

                  {safeHref && (
                    <div className="text-xs">
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 break-all font-mono text-pine underline"
                      >
                        <ExternalLink size={13} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
                        <span>{safeHref}</span>
                      </a>
                    </div>
                  )}

                  {entry.fileDataUrl && (
                    <div className="space-y-2">
                      {isImageFile && (
                        <img
                          src={entry.fileDataUrl}
                          alt={`Lampiran ${entry.fileName || 'gambar'}`}
                          className="max-h-48 w-auto rounded-lg border border-hairline bg-paper object-contain"
                        />
                      )}
                      <div>
                        <a
                          href={entry.fileDataUrl}
                          download={entry.fileName || 'lampiran-rehat'}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-paper px-3 py-1.5 font-mono text-xs font-semibold text-ink no-underline transition-colors duration-150 hover:border-pine hover:text-pine"
                        >
                          <Download size={13} strokeWidth={1.5} aria-hidden="true" />
                          <span>Unduh {entry.fileName || 'Lampiran'}</span>
                        </a>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
