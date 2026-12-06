import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { BRAND_META, formatIDR, getCatalogItemBySku } from '../data/catalog.js';

const PREVIEW_DEFAULTS = {
  'WEB-CRD-01': {
    label: 'Kartu Ucapan Web',
    slug: 'contoh-ucapan',
    inputLabel: 'Nama Penerima (?to=Nama)',
    placeholder: 'Dinda',
    defaultName: 'Dinda',
  },
  'WEB-RCP-01': {
    label: 'Web 2026 Recap',
    slug: 'contoh-recap',
    inputLabel: 'Nama Penerima (?to=Nama)',
    placeholder: 'Aldwin',
    defaultName: 'Aldwin',
  },
  'WEB-INV-01': {
    label: 'Undangan Web Mini',
    slug: 'contoh-undangan',
    inputLabel: 'Nama Tamu Undangan (?to=Nama)',
    placeholder: 'Keluarga Pak Budi',
    defaultName: 'Keluarga Pak Budi',
  },
  'WEB-PRT-01': {
    label: 'Micro-Web Portfolio',
    slug: 'contoh-portfolio',
    inputLabel: 'Nama Perusahaan / Perekrut (?to=Nama)',
    placeholder: 'Tim HRD',
    defaultName: 'Tim HRD',
  },
};

function PreviewCanvas({ previewSku, recipientName }) {
  const cleanName = recipientName.trim();

  if (previewSku === 'WEB-CRD-01') {
    const displayName = cleanName || 'Sahabat Terbaik';
    return (
      <div className="bg-paper p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <span className="font-mono text-xs text-muted">KARTU UCAPAN DIGITAL</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-pine">
            <span className="h-2 w-2 animate-pulse rounded-full bg-pine" />
            MUSIK TEMA AKTIF
          </span>
        </div>

        <div className="mt-5">
          <p className="font-mono text-xs text-terracotta">
            UNTUK: {displayName.toUpperCase()}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold text-ink">
            Selamat melangkah ke babak baru, {displayName}.
          </h3>
          <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-muted">
            Semoga setiap rencana di tahun ini berjalan tenang, sehat, dan membawa kabar baik di waktu yang tepat.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-hairline pt-4">
          {['Slot Foto 01', 'Slot Foto 02', 'Slot Foto 03'].map((slot) => (
            <div
              key={slot}
              className="flex h-16 items-center justify-center rounded border border-hairline bg-card font-mono text-xs text-muted"
            >
              {slot}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (previewSku === 'WEB-RCP-01') {
    const displayName = cleanName || 'Kamu';
    const milestones = [
      { period: 'JAN – MAR', title: 'Awal Tahun & Resolusi Pertama' },
      { period: 'APR – JUN', title: 'Proyek & Perjalanan Pertengahan' },
      { period: 'JUL – SEP', title: 'Momen Paling Berkesan' },
      { period: 'OKT – DES', title: 'Catatan Penutup 2026' },
    ];
    return (
      <div className="bg-paper p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <span className="font-mono text-xs font-semibold text-terracotta">
            2026 TIMELINE RECAP
          </span>
          <span className="font-mono text-xs text-muted">MAKS 8 FOTO · AKTIF 3 BLN</span>
        </div>

        <h3 className="mt-4 font-display text-2xl font-bold text-ink">
          Kilas Balik 2026 untuk {displayName}
        </h3>
        <p className="mt-1 text-sm text-muted">
          Rangkaian momen pilihan dalam satu tautan rapi yang mudah dibagikan.
        </p>

        <ol className="mt-5 space-y-2.5 border-t border-hairline pt-4">
          {milestones.map((item) => (
            <li
              key={item.period}
              className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2 last:border-b-0 last:pb-0"
            >
              <span className="font-mono text-xs font-semibold text-pine">
                {item.period}
              </span>
              <span className="text-sm font-medium text-ink">{item.title}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (previewSku === 'WEB-INV-01') {
    const displayName = cleanName || 'Bapak/Ibu/Saudara';
    return (
      <div className="bg-paper p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <span className="font-mono text-xs text-muted">UNDANGAN WEB MINI</span>
          <span className="font-mono text-xs font-semibold text-pine">
            PETA MAPS &amp; COUNTDOWN
          </span>
        </div>

        <p className="mt-4 font-mono text-xs text-muted">
          KEPADA YTH. {displayName.toUpperCase()}
        </p>
        <h3 className="mt-1.5 font-display text-2xl font-bold text-ink">
          Syukuran Kelulusan &amp; Ramah Tamah
        </h3>
        <p className="mt-1.5 text-sm text-muted">
          Sabtu, 19 Desember 2026 · Pukul 10.00 WIB · Ruang Serbaguna Taman Cibeunying
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2 border-y border-hairline py-3 text-center">
          <div>
            <span className="block font-mono text-lg font-semibold text-ink">13</span>
            <span className="font-mono text-xs text-muted">HARI</span>
          </div>
          <div>
            <span className="block font-mono text-lg font-semibold text-ink">06</span>
            <span className="font-mono text-xs text-muted">JAM</span>
          </div>
          <div>
            <span className="block font-mono text-lg font-semibold text-ink">45</span>
            <span className="font-mono text-xs text-muted">MENIT</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>Tautan penunjuk arah Google Maps siap klik</span>
          <span className="font-mono font-semibold text-pine">BUKA PETA →</span>
        </div>
      </div>
    );
  }

  // WEB-PRT-01 (dan BND-02) — sapaan personal natural untuk lamaran magang/kerja
  const visitorLabel = cleanName || 'Tim HRD';
  const portfolioLinks = [
    { label: '01 · Unduh CV ATS-Friendly (PDF)', meta: '1 HALAMAN' },
    { label: '02 · Ringkasan Proyek & Studi Kasus', meta: '3 KARYA' },
    { label: '03 · Repositori GitHub / Portofolio Desain', meta: 'TAUTAN' },
    { label: '04 · Profil LinkedIn', meta: 'TAUTAN' },
    { label: '05 · Sertifikat & Pengalaman Organisasi', meta: 'TAUTAN' },
  ];

  return (
    <div className="bg-paper p-5 sm:p-7">
      <div className="border-b border-hairline pb-3 text-sm font-semibold text-pine">
        Halo, {visitorLabel} — terima kasih sudah berkunjung.
      </div>

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-display text-2xl font-bold text-ink">
            Raka Pratama
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            Mahasiswa Semester Akhir · Fokus Administrasi Produk &amp; Riset UI
          </p>
        </div>
        <span className="rounded bg-pine px-3 py-1.5 font-mono text-xs font-semibold text-card">
          TOMBOL WA AKTIF
        </span>
      </div>

      <ul className="mt-5 divide-y divide-hairline border-t border-hairline">
        {portfolioLinks.map((link) => (
          <li
            key={link.label}
            className="flex items-center justify-between gap-2 py-2.5 text-sm"
          >
            <span className="font-medium text-ink">{link.label}</span>
            <span className="font-mono text-xs text-muted">{link.meta}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LivePreviewModal({ previewSku, sourceItem, onClose }) {
  const config =
    PREVIEW_DEFAULTS[previewSku] ?? PREVIEW_DEFAULTS['WEB-CRD-01'];
  const [recipientName, setRecipientName] = useState(config.defaultName);

  const targetItem = getCatalogItemBySku(previewSku) ?? sourceItem;
  const encodedParam = recipientName.trim()
    ? `?to=${encodeURIComponent(recipientName.trim())}`
    : '';
  const simulatedUrl = `/p/${config.slug}${encodedParam}`;

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-preview-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-hairline bg-card text-ink"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
                {targetItem.sku}
              </span>
              <span className="font-mono text-xs text-muted">
                CONTOH PRATINJAU PRODUK
              </span>
            </div>
            <h2
              id="live-preview-modal-title"
              className="mt-2 font-display text-xl font-bold text-ink"
            >
              Live Preview: {config.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela live preview"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-paper text-ink transition-colors duration-150 hover:border-ink"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 4L12 12M12 4L4 12"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <div>
            <label
              htmlFor="preview-recipient-input"
              className="block font-mono text-xs font-medium text-muted"
            >
              {config.inputLabel}
            </label>
            <input
              id="preview-recipient-input"
              type="text"
              value={recipientName}
              onChange={(event) => setRecipientName(event.target.value)}
              placeholder={config.placeholder}
              className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
            />
          </div>

          {/* Simulated mini browser bar + live preview viewport */}
          <div className="mt-4 overflow-hidden rounded-lg border border-hairline">
            <div className="flex items-center justify-between gap-2 border-b border-hairline bg-card px-3.5 py-2">
              <span className="truncate font-mono text-xs text-muted">
                rehat.web{simulatedUrl}
              </span>
              <span className="shrink-0 font-mono text-xs font-medium text-pine">
                LIVE
              </span>
            </div>

            <PreviewCanvas
              previewSku={previewSku}
              recipientName={recipientName}
            />

            <div className="flex items-center justify-between gap-2 border-t border-hairline bg-card px-4 py-2 text-xs text-muted">
              <span className="font-mono text-xs text-muted">
                {BRAND_META.defaultWatermarkText}
              </span>
              <span>Bisa dihapus via ADD-WM (+Rp5.000)</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-hairline bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="text-xs text-muted">
            Paket dipilih:{' '}
            <strong className="font-semibold text-ink">{sourceItem.name}</strong>{' '}
            (<span className="font-mono font-semibold text-ink">{formatIDR(sourceItem.price)}</span>)
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={simulatedUrl}
              onClick={onClose}
              className="rounded-lg border border-hairline bg-card px-4 py-2 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
            >
              Buka Layar Penuh
            </Link>
            <Link
              to={`/checkout?sku=${encodeURIComponent(sourceItem.sku)}`}
              onClick={onClose}
              className="rounded-lg bg-pine px-4 py-2 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              Pilih &amp; Kustomisasi
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
