import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, MoveHorizontal, X } from 'lucide-react';
import { formatIDR, getCatalogItemBySku } from '../data/catalog.js';

const SKU_MODAL_META = {
  'AKD-DOC-01': {
    label: 'Dokumen & Makalah',
    beforeFile: 'DRAFT_MAKALAH_FINAL_V2.DOCX',
    beforeNote: 'Margin acak · Spasi padat · Penomoran tidak seragam',
  },
  'AKD-PPT-01': {
    label: 'PPT Express Basic',
    beforeFile: 'PRESENTASI_KELOMPOK.PPTX',
    beforeNote: 'Tembok teks 1 paragraf · Bullet default menumpuk',
  },
  'AKD-CV-01': {
    label: 'CV ATS-Friendly',
    beforeFile: 'CV_LAMA_2025.DOCX',
    beforeNote: 'Biodata tak relevan · Tanpa hierarki pemindaian HRD',
  },
  'AKD-PPT-02': {
    label: 'PPT Pro Pitch',
    beforeFile: 'DRAFT_PROPOSAL_AWAL.PPTX',
    beforeNote: 'Masalah, solusi & jadwal menumpuk di satu slide polos',
  },
};

function BeforeMockup({ sku }) {
  const meta = SKU_MODAL_META[sku] ?? SKU_MODAL_META['AKD-DOC-01'];

  return (
    <div className="flex h-full flex-col justify-between bg-paper-deep p-4 sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-hairline pb-2">
          <span className="truncate font-mono text-xs font-semibold text-muted">
            {meta.beforeFile}
          </span>
          <span className="shrink-0 rounded bg-ink px-2 py-0.5 font-mono text-xs text-paper">
            SEBELUM
          </span>
        </div>

        {sku === 'AKD-DOC-01' && (
          <div className="mt-3 space-y-2 text-xs leading-snug text-muted">
            <p className="m-0 font-bold uppercase text-ink">
              BAB 1 PENDAHULUAN latar belakang masalah
            </p>
            <p className="m-0">
              Penelitian ini membahas pengelolaan jadwal praktikum laboratorium kampus karena selama ini pencatatan masih dilakukan manual di lembar kertas yang sering terselip dan tidak memiliki spasi maupun penomoran halaman konsisten antar bab.
            </p>
            <p className="m-0 pl-2 font-semibold text-ink">
              1.2 Rumusan Masalah (tanpa 1.1)
            </p>
            <p className="m-0">
              Bagaimana merapikan margin 4-4-3-3, daftar isi, dan hierarki sub-bab sesuai pedoman tanpa mengubah isi argumen penulis?
            </p>
          </div>
        )}

        {sku === 'AKD-PPT-01' && (
          <div className="mt-3 space-y-2 text-xs leading-snug text-muted">
            <p className="m-0 font-bold text-ink">
              SLIDE 3 - PENJELASAN MATERI DISKUSI KELOMPOK
            </p>
            <p className="m-0">
              Rangkuman panjang dari buku teks halaman 42 sampai 48 mengenai tahapan riset pasar mulai dari pengumpulan kuesioner, tabulasi data mentah, hingga penyusunan kesimpulan akhir ditempel penuh dalam satu kotak teks rapat.
            </p>
            <ul className="m-0 list-disc space-y-0.5 pl-4">
              <li>Menyusun pertanyaan kuesioner lapangan</li>
              <li>Mengelompokkan tabulasi jawaban responden</li>
              <li>Menarik kesimpulan ringkas untuk diskusi</li>
            </ul>
          </div>
        )}

        {sku === 'AKD-CV-01' && (
          <div className="mt-3 space-y-2 text-xs leading-snug text-muted">
            <p className="m-0 font-bold uppercase text-ink">
              CURRICULUM VITAE - DATA PRIBADI LENGKAP
            </p>
            <p className="m-0">
              Nama: Raka Pratama | TTL: Bandung, 12 Mei 2004 | Alamat Lengkap: Jl. Melati RT 02 RW 05 Kec. Sukajadi | Hobi: Membaca, Musik, Futsal | Status: Belum Menikah.
            </p>
            <p className="m-0">
              Pengalaman: Pernah ikut kepanitiaan seminar kampus di divisi acara tahun lalu, bantu bikin poster kegiatan himpunan, dan pernah magang administrasi kantor selama liburan semester.
            </p>
          </div>
        )}

        {sku === 'AKD-PPT-02' && (
          <div className="mt-3 space-y-2 text-xs leading-snug text-muted">
            <p className="m-0 font-bold uppercase text-ink">
              PROPOSAL PROGRAM - RINGKASAN LENGKAP
            </p>
            <p className="m-0">
              Masalah: Banyak UMKM sekitar kampus belum punya katalog tertata sehingga pembeli bingung harga dan waktu pengerjaan.
            </p>
            <p className="m-0">
              Solusi: Membuat katalog ringkas dengan rincian SKU &amp; harga modular agar pemesanan cepat.
            </p>
            <p className="m-0">
              Jadwal: Bulan 1 riset kebutuhan, Bulan 2 bangun antarmuka &amp; uji, Bulan 3 peluncuran bertahap ke mahasiswa.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 border-t border-hairline pt-2 font-mono text-xs text-muted">
        {meta.beforeNote}
      </div>
    </div>
  );
}

function AfterMockup({ sku }) {
  if (sku === 'AKD-DOC-01') {
    return (
      <div className="flex h-full flex-col justify-between bg-card p-4 sm:p-6">
        <div>
          {/* Running Header A4 */}
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-2">
            <span className="font-mono text-xs font-semibold text-pine">
              BAB I · PENDAHULUAN
            </span>
            <span className="rounded bg-pine px-2 py-0.5 font-mono text-xs font-medium text-card">
              SESUDAH · A4
            </span>
          </div>

          {/* Simulasi Margin & Hierarki Bab + Ringkasan Daftar Isi */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="border-l-2 border-hairline pl-3 sm:col-span-8">
              <h3 className="font-display text-base font-bold text-ink">
                1.1 Latar Belakang Masalah
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Pengelolaan jadwal praktikum laboratorium memerlukan struktur dokumen rapi dengan margin 4-4-3-3 dan spasi 1.5 yang konsisten antar bab.
              </p>
              <h4 className="mt-3 font-display text-sm font-semibold text-ink">
                1.2 Rumusan Masalah
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Menyelaraskan tata letak bab dan daftar isi otomatis tanpa mengubah argumen penulis.
              </p>
            </div>

            <div className="border-t border-hairline pt-3 sm:col-span-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
              <span className="block font-mono text-xs font-semibold text-pine">
                DAFTAR ISI
              </span>
              <ul className="mt-2 space-y-1.5 font-mono text-xs text-muted">
                <li className="flex justify-between gap-2">
                  <span>1.1 Latar</span>
                  <span className="text-ink">04</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>1.2 Rumusan</span>
                  <span className="text-ink">06</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>2.1 Tinjauan</span>
                  <span className="text-ink">09</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-hairline pt-2 font-mono text-xs text-muted">
          <span>Margin 4-4-3-3 · Spasi 1.5</span>
          <span className="font-semibold text-ink">Hal. 04</span>
        </div>
      </div>
    );
  }

  if (sku === 'AKD-PPT-01') {
    return (
      <div className="flex h-full flex-col justify-between bg-card p-4 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-2">
            <span className="font-mono text-xs font-semibold text-pine">
              03 / 08 · ALUR RISET PASAR
            </span>
            <span className="rounded bg-pine px-2 py-0.5 font-mono text-xs font-medium text-card">
              SLIDE 16:9
            </span>
          </div>

          <h3 className="mt-4 font-display text-xl font-bold leading-snug text-ink">
            Tiga Tahap Utama Pengumpulan Data
          </h3>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-hairline pt-4">
            {[
              {
                num: '01',
                title: 'Kuesioner',
                desc: 'Pertanyaan terarah ke responden inti.',
              },
              {
                num: '02',
                title: 'Tabulasi',
                desc: 'Rekap jawaban bersih bebas duplikasi.',
              },
              {
                num: '03',
                title: 'Intisari',
                desc: 'Poin temuan siap dipresentasikan.',
              },
            ].map((col) => (
              <div key={col.num}>
                <span className="block font-mono text-lg font-bold text-pine">
                  {col.num}
                </span>
                <p className="mt-1 font-display text-xs font-semibold text-ink sm:text-sm">
                  {col.title}
                </p>
                <p className="mt-1 text-xs leading-snug text-muted">
                  {col.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-hairline pt-2 font-mono text-xs text-muted">
          <span>3 Poin Visual · Bebas Tembok Teks</span>
          <span className="text-ink">PDF</span>
        </div>
      </div>
    );
  }

  if (sku === 'AKD-CV-01') {
    return (
      <div className="flex h-full flex-col justify-between bg-card p-4 sm:p-6">
        <div>
          {/* Header CV 1 Kolom ATS */}
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-ink pb-2.5">
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-ink">
                RAKA PRATAMA
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} strokeWidth={1.5} aria-hidden="true" />
                  Bandung
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Mail size={12} strokeWidth={1.5} aria-hidden="true" />
                  raka@email.id
                </span>
              </div>
            </div>
            <span className="rounded bg-pine px-2 py-0.5 font-mono text-xs font-medium text-card">
              ATS 1 HAL
            </span>
          </div>

          {/* Seksi Pengalaman */}
          <div className="mt-3">
            <span className="block font-mono text-xs font-semibold text-pine">
              PENGALAMAN RELEVAN
            </span>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <strong className="text-xs font-semibold text-ink sm:text-sm">
                Koordinator Acara — Himpunan Mahasiswa
              </strong>
              <span className="shrink-0 font-mono text-xs text-muted">
                2025 – 2026
              </span>
            </div>
            <ul className="mt-1 space-y-1 pl-4 text-xs leading-snug text-muted list-disc">
              <li>Mengelola linimasa 4 rangkaian seminar bersama 12 anggota divisi.</li>
              <li>Menyusun dokumentasi evaluasi dan materi publikasi acara.</li>
            </ul>
          </div>

          {/* Seksi Pendidikan */}
          <div className="mt-3 border-t border-hairline pt-2.5">
            <span className="block font-mono text-xs font-semibold text-pine">
              PENDIDIKAN
            </span>
            <div className="mt-1 flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                S1 Sistem Informasi — Universitas Negeri
              </span>
              <span className="shrink-0 font-mono text-muted">2023 – 2027</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2 font-mono text-xs text-muted">
          <span>Struktur 1 Kolom Standar HRD</span>
          <span className="text-ink">PDF</span>
        </div>
      </div>
    );
  }

  // AKD-PPT-02 (Pitch Deck Split Pinus + Linimasa 3 Bulan)
  return (
    <div className="grid h-full grid-cols-1 bg-card sm:grid-cols-12">
      {/* Blok Aksen Hijau Pinus Kiri */}
      <div className="flex flex-col justify-between bg-pine p-4 text-card sm:col-span-5 sm:p-5">
        <div>
          <span className="font-mono text-xs text-card/80">
            PITCH DECK · 16:9
          </span>
          <h3 className="mt-3 font-display text-lg font-bold leading-snug text-card">
            Dari Katalog Manual ke Pemesanan Terstruktur
          </h3>
        </div>
        <span className="mt-3 font-mono text-xs text-card/80">
          PDF &amp; PPTX EDITABLE
        </span>
      </div>

      {/* Sisi Kanan: Masalah -> Solusi & Batang Linimasa 3 Bulan */}
      <div className="flex flex-col justify-between p-4 sm:col-span-7 sm:p-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-pine">
            <span>MASALAH</span>
            <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>SOLUSI</span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-3 border-b border-hairline pb-3 text-xs leading-snug">
            <div>
              <span className="font-semibold text-ink">Tanpa Ruang Lingkup</span>
              <p className="mt-0.5 text-muted">
                Pembeli ragu karena harga dan estimasi jam tidak tertulis jelas.
              </p>
            </div>
            <div>
              <span className="font-semibold text-pine">Katalog Modular</span>
              <p className="mt-0.5 text-muted">
                SKU transparan dengan kalkulator SLA otomatis di checkout.
              </p>
            </div>
          </div>

          {/* Batang Linimasa 3 Bulan */}
          <div className="mt-3">
            <span className="block font-mono text-xs font-semibold text-muted">
              LINIMASA EKSEKUSI 3 BULAN
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { month: 'BLN 1', label: 'Riset SKU', tone: 'bg-pine' },
                { month: 'BLN 2', label: 'Prototipe', tone: 'bg-pine' },
                { month: 'BLN 3', label: 'Rilis Beta', tone: 'bg-terracotta' },
              ].map((bar) => (
                <div key={bar.month}>
                  <div className={`h-2 w-full rounded-sm ${bar.tone}`} />
                  <span className="mt-1 block font-mono text-xs font-semibold text-ink">
                    {bar.month}
                  </span>
                  <span className="block text-xs text-muted">{bar.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 border-t border-hairline pt-2 font-mono text-xs text-muted">
          Hierarki Editorial · Siap Sidang &amp; Lomba
        </div>
      </div>
    </div>
  );
}

export default function BeforeAfterModal({ previewSku, sourceItem, onClose }) {
  const [splitPercent, setSplitPercent] = useState(50);

  const targetItem = getCatalogItemBySku(previewSku) ?? sourceItem;
  const skuKey = SKU_MODAL_META[previewSku] ? previewSku : 'AKD-DOC-01';
  const meta = SKU_MODAL_META[skuKey];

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
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-hairline bg-card text-ink"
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
              Perbandingan Before-After: {meta.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pratinjau"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-paper text-ink transition-colors duration-150 hover:border-ink"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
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
          <div className="relative mt-3 min-h-[340px] select-none overflow-hidden rounded-lg border border-hairline bg-paper sm:min-h-[350px]">
            {/* AFTER layer (base, grid stretches full height flush with BEFORE layer) */}
            <div className="grid min-h-[340px] sm:min-h-[350px]">
              <AfterMockup sku={skuKey} />
            </div>

            {/* BEFORE layer (clipped left portion) */}
            <div
              aria-hidden="true"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              className="pointer-events-none absolute inset-0"
            >
              <BeforeMockup sku={skuKey} />
            </div>

            {/* Vertical Divider Handle */}
            <div
              aria-hidden="true"
              style={{ left: `${splitPercent}%` }}
              className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-pine"
            >
              <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-pine bg-card text-pine">
                <MoveHorizontal size={16} strokeWidth={1.5} />
              </div>
            </div>

            {/* Full-area interactive range overlay */}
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
