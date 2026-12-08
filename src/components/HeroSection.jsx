import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  FileUser,
  Globe,
  MapPin,
  Presentation,
  Search,
} from 'lucide-react';
import {
  BRAND_META,
  BUNDLES,
  SERVICES,
  formatIDR,
  getCatalogItemBySku,
} from '../data/catalog.js';

const SHOWCASE_TABS = [
  {
    id: 'dokumen',
    label: 'Dokumen',
    sku: 'AKD-DOC-01',
    icon: FileText,
  },
  {
    id: 'pitch',
    label: 'Pitch Slide',
    sku: 'AKD-PPT-02',
    icon: Presentation,
  },
  {
    id: 'cv',
    label: 'CV ATS',
    sku: 'AKD-CV-01',
    icon: FileUser,
  },
  {
    id: 'undangan',
    label: 'Web Undangan',
    sku: 'WEB-INV-01',
    icon: Globe,
  },
];

function ShowcaseCanvas({ activeTabId }) {
  if (activeTabId === 'dokumen') {
    return (
      <div className="mx-auto w-full max-w-md rounded-lg border border-hairline bg-card p-4">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-xs">
          <span className="font-semibold text-pine">BAB I · PENDAHULUAN</span>
          <span className="text-muted">HAL. 04</span>
        </div>
        <div className="mt-3 grid grid-cols-12 gap-3">
          <div className="col-span-8 space-y-2 border-l-2 border-hairline pl-3">
            <p className="m-0 font-display text-sm font-bold text-ink">
              1.1 Latar Belakang Masalah
            </p>
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-sm bg-hairline" />
              <div className="h-1.5 w-11/12 rounded-sm bg-hairline" />
              <div className="h-1.5 w-4/5 rounded-sm bg-hairline" />
            </div>
            <p className="m-0 pt-1 font-display text-xs font-semibold text-ink">
              1.2 Rumusan Masalah
            </p>
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-sm bg-hairline" />
              <div className="h-1.5 w-3/4 rounded-sm bg-hairline" />
            </div>
          </div>
          <div className="col-span-4 border-l border-hairline pl-2.5 font-mono text-xs">
            <span className="block font-semibold text-pine">ISI</span>
            <div className="mt-2 space-y-1.5 text-muted">
              <div className="flex justify-between">
                <span>1.1</span>
                <span className="text-ink">04</span>
              </div>
              <div className="flex justify-between">
                <span>1.2</span>
                <span className="text-ink">06</span>
              </div>
              <div className="flex justify-between">
                <span>2.1</span>
                <span className="text-ink">09</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTabId === 'pitch') {
    return (
      <div className="mx-auto grid w-full max-w-md grid-cols-12 overflow-hidden rounded-lg border border-hairline bg-card">
        <div className="col-span-5 flex flex-col justify-between bg-pine p-3.5 text-card">
          <span className="font-mono text-xs text-card/80">PITCH 16:9</span>
          <p className="m-0 mt-3 font-display text-sm font-bold leading-snug text-card">
            Katalog Modular Siap Presentasi
          </p>
          <span className="mt-4 font-mono text-xs text-card/80">PDF + PPTX</span>
        </div>
        <div className="col-span-7 flex flex-col justify-between p-3.5">
          <div>
            <span className="font-mono text-xs font-semibold text-pine">
              MASALAH → SOLUSI
            </span>
            <div className="mt-2 space-y-1.5">
              <div className="h-1.5 w-full rounded-sm bg-hairline" />
              <div className="h-1.5 w-5/6 rounded-sm bg-hairline" />
            </div>
          </div>
          <div className="mt-4 border-t border-hairline pt-2.5">
            <span className="block font-mono text-xs text-muted">
              LINIMASA 3 BULAN
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              <div className="h-2 rounded-sm bg-pine" />
              <div className="h-2 rounded-sm bg-pine" />
              <div className="h-2 rounded-sm bg-terracotta" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTabId === 'cv') {
    return (
      <div className="mx-auto w-full max-w-md rounded-lg border border-hairline bg-card p-4">
        <div className="flex items-baseline justify-between border-b border-ink pb-2">
          <div>
            <p className="m-0 font-display text-sm font-bold text-ink">
              RAKA PRATAMA
            </p>
            <p className="m-0 font-mono text-xs text-muted">
              Bandung · raka@email.id
            </p>
          </div>
          <span className="rounded bg-pine px-2 py-0.5 font-mono text-xs text-card">
            ATS 1 HAL
          </span>
        </div>
        <div className="mt-3 space-y-2.5 text-xs">
          <div>
            <span className="font-mono font-semibold text-pine">
              PENGALAMAN
            </span>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-semibold text-ink">Koordinator Acara</span>
              <span className="font-mono text-muted">2025–2026</span>
            </div>
            <div className="mt-1.5 space-y-1">
              <div className="h-1.5 w-full rounded-sm bg-hairline" />
              <div className="h-1.5 w-5/6 rounded-sm bg-hairline" />
            </div>
          </div>
          <div className="border-t border-hairline pt-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono font-semibold text-pine">
                PENDIDIKAN
              </span>
              <span className="font-mono text-muted">2023–2027</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Web Undangan
  return (
    <div className="mx-auto w-full max-w-md rounded-lg border border-hairline bg-card p-4">
      <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-xs">
        <span className="text-muted">KEPADA YTH. DINDA</span>
        <span className="font-semibold text-pine">/p/:slug</span>
      </div>
      <p className="m-0 mt-3 font-display text-base font-bold text-ink">
        Syukuran Kelulusan &amp; Ramah Tamah
      </p>
      <div className="mt-3 grid grid-cols-4 gap-1.5 text-center font-mono">
        {[
          { v: '14', l: 'HARI' },
          { v: '06', l: 'JAM' },
          { v: '32', l: 'MNT' },
          { v: '18', l: 'DTK' },
        ].map((unit) => (
          <div
            key={unit.l}
            className="rounded border border-hairline bg-paper py-1.5"
          >
            <span className="block text-sm font-bold text-ink">{unit.v}</span>
            <span className="block text-xs text-muted">{unit.l}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2 text-xs text-pine">
        <span className="inline-flex items-center gap-1 font-medium">
          <MapPin size={13} strokeWidth={1.5} aria-hidden="true" />
          Taman Cibeunying, Bandung
        </span>
        <span className="font-mono font-semibold">MAPS →</span>
      </div>
    </div>
  );
}

export default function HeroSection({ onJumpToCategory }) {
  const [activeShowcaseId, setActiveShowcaseId] = useState('dokumen');
  const [orderCode, setOrderCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const currentTab =
    SHOWCASE_TABS.find((tab) => tab.id === activeShowcaseId) ?? SHOWCASE_TABS[0];
  const showcaseItem = getCatalogItemBySku(currentTab.sku);

  function handleTrackSubmit(event) {
    event.preventDefault();
    const cleaned = orderCode.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg('Masukkan Kode Order terlebih dahulu (mis. RHT-261208-7K4P).');
      return;
    }
    setErrorMsg('');
    navigate(`/tracker?code=${encodeURIComponent(cleaned)}`);
  }

  return (
    <section className="border-b border-hairline bg-paper">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri: Headline, Subjudul Faktual & Lompat Cepat */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.75rem]">
              {BRAND_META.tagline}
            </h1>

            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-muted">
              Jasa rekayasa tata letak dokumen, dek presentasi, CV ATS-Friendly, dan halaman web interaktif mulai{' '}
              <span className="font-mono font-semibold text-ink">
                {formatIDR(BRAND_META.startingPrice)}
              </span>
              . Pilih paket dasar sesuai batas kebutuhan, lalu tambahkan micro add-ons kontekstual hanya jika diperlukan di checkout.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onJumpToCategory('akademik')}
                className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-3 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
              >
                Lihat Akademik &amp; Karier
              </button>
              <button
                type="button"
                onClick={() => onJumpToCategory('web-interaktif')}
                className="inline-flex items-center justify-center rounded-lg border border-hairline bg-card px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
              >
                Lihat Web Interaktif
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline pt-5 text-xs text-muted">
              <span>
                Mulai{' '}
                <strong className="font-mono font-semibold text-ink">
                  {formatIDR(BRAND_META.startingPrice)}
                </strong>
              </span>
              <span>
                Katalog:{' '}
                <strong className="font-mono font-semibold text-ink">
                  {SERVICES.length} SKU + {BUNDLES.length} BUNDLING
                </strong>
              </span>
              <span>
                SLA:{' '}
                <strong className="font-mono font-semibold text-ink">
                  12–24 JAM
                </strong>{' '}
                (Express{' '}
                <strong className="font-mono font-semibold text-terracotta">
                  3–6 JAM
                </strong>
                )
              </span>
            </div>
          </div>

          {/* Kolom Kanan: Etalase Studio Interaktif (4 Tab) */}
          <aside
            aria-label="Etalase Studio Interaktif"
            className="overflow-hidden rounded-xl border border-hairline bg-card lg:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3 sm:px-5">
              <span className="font-display text-sm font-bold text-ink">
                Etalase Karya Studio
              </span>
              <span className="font-mono text-xs text-muted">
                CONTOH PRATINJAU PRODUK
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Pilih contoh karya studio"
              className="grid grid-cols-2 border-b border-hairline bg-card sm:grid-cols-4"
            >
              {SHOWCASE_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.id === activeShowcaseId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveShowcaseId(tab.id)}
                    className={`inline-flex items-center justify-center gap-1.5 border-b-2 px-2.5 py-2.5 text-xs font-semibold transition-colors duration-150 ${
                      isActive
                        ? 'border-pine bg-paper text-pine'
                        : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              className="studio-dot-grid flex min-h-[224px] items-center justify-center p-4 sm:p-5"
            >
              <ShowcaseCanvas activeTabId={activeShowcaseId} />
            </div>

            {showcaseItem && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-card px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono font-medium text-muted">
                    {showcaseItem.sku}
                  </span>
                  <span className="font-mono font-semibold text-ink">
                    Mulai {formatIDR(showcaseItem.price)}
                  </span>
                  <span className="font-mono text-muted">
                    · SLA {showcaseItem.slaHours} JAM
                  </span>
                </div>

                <Link
                  to={`/checkout?sku=${encodeURIComponent(showcaseItem.sku)}`}
                  className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-pine no-underline hover:underline"
                >
                  <span>Pesan SKU ini</span>
                  <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            )}
          </aside>
        </div>

        {/* Bar Horizontal Ramping: Lacak Pesanan Cepat */}
        <form
          onSubmit={handleTrackSubmit}
          noValidate
          className="mt-9 border-t border-hairline pt-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="hero-order-code"
              className="inline-flex items-center gap-2 text-sm font-medium text-ink"
            >
              <Search
                size={15}
                strokeWidth={1.5}
                className="shrink-0 text-pine"
                aria-hidden="true"
              />
              <span>Sudah memesan? Lacak progres &amp; nota digital:</span>
            </label>

            <div className="flex w-full gap-2 sm:w-auto sm:min-w-[340px]">
              <input
                id="hero-order-code"
                type="text"
                value={orderCode}
                onChange={(event) => {
                  setOrderCode(event.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Masukkan Kode Order (mis. RHT-261208-7K4P)"
                autoComplete="off"
                className={`min-w-0 flex-1 rounded-lg border bg-card px-3.5 py-2 font-mono text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none sm:text-sm ${
                  errorMsg ? 'border-terracotta' : 'border-hairline'
                }`}
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-pine px-4 py-2 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
              >
                Lacak
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="mt-2 text-xs font-medium text-terracotta sm:text-right">
              {errorMsg}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
