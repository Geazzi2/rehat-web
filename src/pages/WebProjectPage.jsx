import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BRAND_META } from '../data/catalog.js';
import { buildWhatsAppRenewalUrl } from '../data/paymentConfig.js';
import { getWebProjectBySlug } from '../services/webProjectStore.js';
import GreetingCardTemplate from '../components/templates/GreetingCardTemplate.jsx';
import YearRecapTemplate from '../components/templates/YearRecapTemplate.jsx';
import MiniInvitationTemplate from '../components/templates/MiniInvitationTemplate.jsx';
import MicroPortfolioTemplate from '../components/templates/MicroPortfolioTemplate.jsx';

function sanitizeRecipientParam(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

function formatDateId(iso) {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function renderTemplate(project, recipientName) {
  switch (project.templateType) {
    case 'WEB-RCP-01':
      return (
        <YearRecapTemplate project={project} recipientName={recipientName} />
      );
    case 'WEB-INV-01':
      return (
        <MiniInvitationTemplate
          project={project}
          recipientName={recipientName}
        />
      );
    case 'WEB-PRT-01':
      return (
        <MicroPortfolioTemplate
          project={project}
          recipientName={recipientName}
        />
      );
    case 'WEB-CRD-01':
    default:
      return (
        <GreetingCardTemplate
          project={project}
          recipientName={recipientName}
        />
      );
  }
}

export default function WebProjectPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const recipientName = sanitizeRecipientParam(searchParams.get('to'));

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');

    getWebProjectBySlug(slug)
      .then((found) => {
        if (!active) return;
        setProject(found);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err?.message ||
            'Gagal memuat halaman. Periksa koneksi internet Anda lalu coba muat ulang.',
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, reloadTick]);

  useEffect(() => {
    if (!project) return;
    document.title = `${project.title} — ${BRAND_META.name}`;
    return () => {
      document.title = `${BRAND_META.name} — ${BRAND_META.fullName}`;
    };
  }, [project]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 text-sm text-muted">
        Memuat halaman...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 text-ink">
        <main
          role="alert"
          className="w-full max-w-lg rounded-xl border border-hairline bg-card p-6 sm:p-8"
        >
          <span className="inline-block rounded bg-terracotta-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-terracotta">
            KONEKSI TERGANGGU
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink sm:text-3xl">
            Halaman belum dapat dimuat
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            {loadError}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
            <button
              type="button"
              onClick={() => setReloadTick((prev) => prev + 1)}
              className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
            >
              Muat Ulang
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-hairline bg-card px-4 py-2.5 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
            >
              Kembali ke Katalog REHAT
            </Link>
          </div>
        </main>
      </div>
    );
  }

  /* Kondisi 1: Slug tidak ditemukan (404) */
  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 text-ink">
        <main className="w-full max-w-lg rounded-xl border border-hairline bg-card p-6 sm:p-8">
          <span className="inline-block rounded border border-hairline bg-paper px-2.5 py-0.5 font-mono text-xs font-semibold text-muted">
            404 · HALAMAN TIDAK DITEMUKAN
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink sm:text-3xl">
            Tautan /p/{slug} tidak tersedia
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Periksa kembali ejaan tautan yang Anda buka. Halaman mungkin belum diterbitkan atau sudah tidak terdaftar.
          </p>
          <div className="mt-6 border-t border-hairline pt-5">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              Kembali ke Katalog REHAT
            </Link>
          </div>
        </main>
      </div>
    );
  }

  /* Kondisi 2: Masa aktif sudah lewat (expiresAt < sekarang) */
  const isExpired = Boolean(
    project.expiresAt &&
      !Number.isNaN(new Date(project.expiresAt).getTime()) &&
      new Date(project.expiresAt).getTime() < Date.now(),
  );

  if (isExpired) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 text-ink">
        <main className="w-full max-w-lg rounded-xl border border-hairline bg-card p-6 sm:p-8">
          <span className="inline-block rounded bg-terracotta-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-terracotta">
            MASA AKTIF BERAKHIR
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink sm:text-3xl">
            Halaman /p/{project.slug} telah melewati masa aktif
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Masa aktif halaman ini berakhir pada{' '}
            <strong className="font-mono font-semibold text-ink">
              {formatDateId(project.expiresAt)}
            </strong>
            . Pemilik halaman dapat mengaktifkan kembali selama 1 tahun melalui add-on{' '}
            <span className="font-mono text-ink">ADD-HST</span> (+Rp8.000).
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
            <a
              href={buildWhatsAppRenewalUrl(project)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              Hubungi Admin untuk Perpanjangan (ADD-HST)
            </a>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-hairline bg-card px-4 py-2.5 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </main>
      </div>
    );
  }

  /* Kondisi 3: Halaman Aktif */
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      {project.isOfficialPreview && (
        <div className="border-b border-hairline bg-card">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                Contoh Pratinjau Produk REHAT
              </span>
              <span className="font-mono text-xs text-muted">
                {project.templateType}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <Link
                to="/"
                className="font-medium text-muted no-underline transition-colors duration-150 hover:text-ink"
              >
                Katalog
              </Link>
              <Link
                to={`/checkout?sku=${encodeURIComponent(project.templateType)}`}
                className="rounded-lg bg-pine px-3 py-1.5 font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
              >
                Pesan Template Ini
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {renderTemplate(project, recipientName)}
      </main>

      {/* Viral Loop Watermark: hilang 100% jika removeWatermark === true */}
      {!project.removeWatermark && (
        <footer className="px-4 pb-8 pt-2 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded border border-hairline bg-card px-3 py-1.5 font-mono text-xs font-medium text-muted no-underline transition-colors duration-150 hover:border-pine hover:text-pine"
          >
            <span>{BRAND_META.defaultWatermarkText}</span>
          </Link>
        </footer>
      )}
    </div>
  );
}
