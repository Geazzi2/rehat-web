import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { formatIDR, getCatalogItemBySku } from '../data/catalog.js';

const BEFORE_AFTER_SAMPLES = {
  'AKD-DOC-01': {
    label: 'Dokumen & Makalah',
    beforeTitle: 'BAB 1 PENDAHULUAN latar belakang masalah',
    beforeLines: [
      'Penelitian ini membahas sistem pengelolaan jadwal praktikum di laboratorium kampus karena selama ini pencatatan masih dilakukan secara manual di kertas yang sering terselip dan tidak memiliki format spasi maupun penomoran halaman yang konsisten antar bab...',
      '1.2 Rumusan Masalah bagaimana cara merapikan struktur bab dan daftar pustaka agar sesuai pedoman kampus tanpa mengubah isi argumen penulis.',
    ],
    afterHeader: 'BAB I · PENDAHULUAN',
    afterTitle: '1.1 Latar Belakang Masalah',
    afterBody:
      'Pencatatan jadwal praktikum laboratorium memerlukan struktur dokumen yang rapi, konsisten pada margin 4-4-3-3, dan mudah ditelusuri melalui daftar isi otomatis.',
    afterMeta: ['Margin & Spasi 1.5 Seragam', 'Daftar Isi Otomatis', 'Penomoran Halaman Rapi'],
  },
  'AKD-PPT-01': {
    label: 'PPT Express Basic',
    beforeTitle: 'SLIDE 3 - PENJELASAN MATERI DISKUSI KELOMPOK',
    beforeLines: [
      'Berikut ini adalah rangkuman panjang dari buku teks halaman 42 sampai 48 mengenai tahapan riset pasar mulai dari pengumpulan kuesioner, tabulasi data mentah, sampai penyusunan kesimpulan akhir yang seluruhnya ditempel dalam satu kotak paragraf rapat.',
    ],
    afterHeader: '03 / 08 · ALUR RISET PASAR',
    afterTitle: 'Tiga Tahap Utama Pengumpulan Data',
    afterBody:
      'Materi diringkas menjadi struktur visual berpoin sehingga audiens dapat menangkap inti slide dalam 5 detik.',
    afterMeta: ['1. Kuesioner Terarah', '2. Tabulasi Bersih', '3. Intisari Temuan'],
  },
  'AKD-CV-01': {
    label: 'CV ATS-Friendly',
    beforeTitle: 'CURRICULUM VITAE - DATA PRIBADI LENGKAP',
    beforeLines: [
      'Nama: Raka Pratama | TTL: Bandung | Alamat lengkap RT 02 RW 05 | Hobi: Membaca, Musik | Pengalaman: Pernah ikut kepanitiaan kampus bagian acara dan membantu desain poster di organisasi mahasiswa tahun lalu serta magang administrasi.',
    ],
    afterHeader: 'RAKA PRATAMA · BANDUNG, ID',
    afterTitle: 'Pengalaman Relevan & Keterampilan Inti',
    afterBody:
      'Koordinator Acara — Himpunan Mahasiswa (2025): Mengelola linimasa 4 rangkaian seminar dan mengoordinasikan 12 anggota divisi operasional.',
    afterMeta: ['1 Kolom Ramah Sistem ATS', 'Hierarki Tanggal Rata Kanan', 'Poin Berbasis Peran Nyata'],
  },
  'AKD-PPT-02': {
    label: 'PPT Pro Pitch',
    beforeTitle: 'PITCH DECK PRESENTASI PROPOSAL PROGRAM',
    beforeLines: [
      'Masalah utama adalah banyak UMKM sekitar kampus belum punya katalog produk yang tertata, lalu solusi kami membuat halaman katalog ringan. Target pasar mahasiswa dan pemilik usaha kecil. Rencana implementasi dilakukan dalam 3 bulan ke depan.',
    ],
    afterHeader: 'PROPOSAL PROGRAM · RINGKASAN EKSEKUTIF',
    afterTitle: 'Dari Katalog Manual ke Pemesanan Terstruktur',
    afterBody:
      'Alur visual memisahkan konteks masalah, skema solusi, dan jadwal eksekusi dalam satu kanvas presentasi siap tayang (PDF & PPTX).',
    afterMeta: ['Hierarki Visual Pitch', 'Slide Terstruktur & Editable', 'Siap Presentasi Sidang/Lomba'],
  },
};

export default function BeforeAfterModal({ previewSku, sourceItem, onClose }) {
  const [splitPercent, setSplitPercent] = useState(50);

  const targetItem = getCatalogItemBySku(previewSku) ?? sourceItem;
  const sample =
    BEFORE_AFTER_SAMPLES[previewSku] ?? BEFORE_AFTER_SAMPLES['AKD-DOC-01'];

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
      aria-labelledby="before-after-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-hairline bg-card text-ink"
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
              id="before-after-modal-title"
              className="mt-2 font-display text-xl font-bold text-ink"
            >
              Perbandingan Before-After: {sample.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pratinjau"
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
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono font-medium text-muted">
              KIRI: SEBELUM (MATERI MENTAH)
            </span>
            <span className="font-mono font-semibold text-pine">
              KANAN: SESUDAH (REHAT) · {splitPercent}%
            </span>
          </div>

          {/* Interactive Comparison Stage */}
          <div className="relative mt-3 min-h-[300px] select-none overflow-hidden rounded-lg border border-hairline bg-paper sm:min-h-[320px]">
            {/* AFTER layer (base) */}
            <div className="flex min-h-[300px] flex-col justify-between bg-card p-5 sm:min-h-[320px] sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
                  <span className="font-mono text-xs font-semibold text-pine">
                    {sample.afterHeader}
                  </span>
                  <span className="rounded bg-pine px-2 py-0.5 font-mono text-xs font-medium text-card">
                    SESUDAH · REHAT
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                  {sample.afterTitle}
                </h3>
                <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted">
                  {sample.afterBody}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-2 border-t border-hairline pt-4 sm:grid-cols-3">
                {sample.afterMeta.map((point) => (
                  <div
                    key={point}
                    className="font-mono text-xs font-medium text-ink"
                  >
                    {point}
                  </div>
                ))}
              </div>
            </div>

            {/* BEFORE layer (clipped left portion) */}
            <div
              aria-hidden="true"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-[#EAE5D9] p-5 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#CFC8B9] pb-2">
                  <span className="font-mono text-xs font-semibold text-muted">
                    DRAFT_MENTAH_FINAL_V2.DOCX
                  </span>
                  <span className="rounded bg-ink px-2 py-0.5 font-mono text-xs text-paper">
                    SEBELUM
                  </span>
                </div>

                <p className="mt-4 text-sm font-bold uppercase leading-tight tracking-tight text-[#45413B]">
                  {sample.beforeTitle}
                </p>

                <div className="mt-2 space-y-2 text-xs leading-snug text-[#5C5850]">
                  {sample.beforeLines.map((line) => (
                    <p key={line} className="m-0">
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-[#CFC8B9] pt-2 text-xs text-[#6E695F]">
                Spasi tidak konsisten · Tanpa hierarki visual · Margin belum seragam
              </div>
            </div>

            {/* Vertical Divider Handle */}
            <div
              aria-hidden="true"
              style={{ left: `${splitPercent}%` }}
              className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-pine"
            >
              <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-pine bg-card text-pine">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M5.5 4.5L2.5 8L5.5 11.5M10.5 4.5L13.5 8L10.5 11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Full-area interactive range overlay for effortless drag & keyboard control */}
            <input
              type="range"
              min={5}
              max={95}
              value={splitPercent}
              onChange={(event) => setSplitPercent(Number(event.target.value))}
              aria-label="Geser perbandingan sebelum dan sesudah REHAT"
              className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="before-after-range-visible"
              className="text-xs text-muted"
            >
              Geser slider di atas atau atur posisi pembanding:
            </label>
            <div className="flex items-center gap-3">
              <input
                id="before-after-range-visible"
                type="range"
                min={5}
                max={95}
                value={splitPercent}
                onChange={(event) => setSplitPercent(Number(event.target.value))}
                className="w-40 accent-pine"
              />
              <span className="w-10 text-right font-mono text-xs font-semibold text-ink">
                {splitPercent}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-hairline bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="text-xs text-muted">
            Paket dipilih:{' '}
            <strong className="font-semibold text-ink">{sourceItem.name}</strong>{' '}
            (<span className="font-mono font-semibold text-ink">{formatIDR(sourceItem.price)}</span>)
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-hairline bg-card px-4 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
            >
              Tutup
            </button>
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
