import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND_META, BUNDLES, SERVICES, formatIDR } from '../data/catalog.js';

export default function HeroSection({ onJumpToCategory }) {
  const [orderCode, setOrderCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  function handleTrackSubmit(event) {
    event.preventDefault();
    const cleaned = orderCode.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg('Masukkan Kode Order terlebih dahulu (mis. RHT-2026-001).');
      return;
    }
    setErrorMsg('');
    navigate(`/tracker?code=${encodeURIComponent(cleaned)}`);
  }

  return (
    <section className="border-b border-hairline bg-paper">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.75rem]">
              {BRAND_META.tagline}
            </h1>

            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-muted">
              Jasa rekayasa tata letak dokumen, dek presentasi, CV ATS-Friendly, dan halaman web interaktif mulai{' '}
              <span className="font-mono font-semibold text-ink">
                {formatIDR(BRAND_META.startingPrice)}
              </span>
              . Pilih paket dasar sesuai batas kebutuhan, lalu tambahkan micro add-ons kontekstual hanya jika diperlukan di tahap checkout.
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
                SLA Standar:{' '}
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

          <aside
            aria-label="Lacak pesanan cepat"
            className="rounded-xl border border-hairline bg-card p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-ink">
                Lacak Pesanan
              </h2>
              <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
                NOTA &amp; SLA
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              Sudah memesan? Masukkan Kode Order untuk memeriksa status pengerjaan, sisa waktu SLA, dan nota digital.
            </p>

            <form onSubmit={handleTrackSubmit} className="mt-5" noValidate>
              <label
                htmlFor="hero-order-code"
                className="block font-mono text-xs font-medium uppercase tracking-wide text-muted"
              >
                Kode Order
              </label>

              <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="hero-order-code"
                  type="text"
                  value={orderCode}
                  onChange={(e) => {
                    setOrderCode(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="RHT-2026-001"
                  autoComplete="off"
                  className={`min-w-0 flex-1 rounded-lg border bg-paper px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none ${
                    errorMsg ? 'border-terracotta' : 'border-hairline'
                  }`}
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
                >
                  Lacak
                </button>
              </div>

              {errorMsg ? (
                <p role="alert" className="mt-2 text-xs font-medium text-terracotta">
                  {errorMsg}
                </p>
              ) : (
                <p className="mt-2 text-xs text-muted">
                  Format kode dimulai dengan <span className="font-mono text-ink">RHT-</span> sesuai nota pemesanan.
                </p>
              )}
            </form>
          </aside>
        </div>
      </div>
    </section>
  );
}
