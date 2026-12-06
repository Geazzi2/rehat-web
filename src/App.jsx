import { Link, NavLink, Route, Routes, useParams } from 'react-router-dom';
import {
  ADDONS,
  BRAND_META,
  BUNDLES,
  SERVICES,
  formatIDR,
} from './data/catalog.js';

const NAV_ITEMS = [
  { to: '/', label: 'Katalog' },
  { to: '/checkout', label: 'Checkout' },
  { to: '/tracker', label: 'Tracker' },
  { to: '/p/contoh-slug', label: 'Web /p/:slug' },
  { to: '/admin', label: 'Admin' },
];

function StudioHeader() {
  return (
    <header className="border-b border-hairline bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Link to="/" className="flex items-baseline gap-2.5 no-underline">
          <span className="font-display text-xl font-bold tracking-tight text-ink">
            {BRAND_META.name}
          </span>
          <span className="hidden text-sm text-muted sm:inline">
            {BRAND_META.fullName}
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex flex-wrap items-center gap-5">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `border-b-2 py-1 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'border-pine text-pine'
                    : 'border-transparent text-muted hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

function FoundationOverview() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <section className="max-w-2xl">
        <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.75rem]">
          {BRAND_META.tagline}
        </h1>
        <p className="mt-4 max-w-[65ch] text-[15px] leading-relaxed text-muted">
          Fondasi frontend {BRAND_META.name} ({BRAND_META.fullName}) telah siap dengan sistem desain Warm Tactile Studio dan data katalog terstruktur mulai{' '}
          <span className="font-mono font-semibold text-ink">
            {formatIDR(BRAND_META.startingPrice)}
          </span>
          . Lima rute modul aplikasi terdaftar di navigasi atas dan siap dikembangkan bertahap.
        </p>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-3">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
            Ringkasan Data Katalog Aktif
          </h2>
          <span className="font-mono text-xs text-muted">
            {SERVICES.length} LAYANAN · {BUNDLES.length} BUNDLING · {ADDONS.length} ADD-ONS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.slice(0, 3).map((item) => (
            <article
              key={item.sku}
              className="flex flex-col justify-between rounded-xl border border-hairline bg-card p-5 transition-colors duration-150 hover:border-pine"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
                    {item.sku}
                  </span>
                  <span className="font-mono text-xs font-medium text-muted">
                    {item.slaHours} JAM
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold leading-snug text-ink">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  {item.specs.join(' · ')}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
                <span className="font-mono text-base font-semibold text-ink">
                  {formatIDR(item.price)}
                </span>
                <span className="text-xs text-muted">
                  {item.revisions}x revisi
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function ModuleScaffold({ title, routeLabel, description }) {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
      <div className="max-w-xl rounded-xl border border-hairline bg-card p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
            {routeLabel}
          </span>
          <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
            TAHAP INISIASI
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        <div className="mt-5 border-t border-hairline pt-4">
          <Link
            to="/"
            className="inline-block rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
          >
            Kembali ke Ringkasan Inisiasi
          </Link>
        </div>
      </div>
    </main>
  );
}

function WebSlugScaffold() {
  const { slug } = useParams();
  return (
    <ModuleScaffold
      title="Template Engine Web Interaktif"
      routeLabel={`/p/${slug}`}
      description={`Rute dinamis untuk menampilkan halaman klien berdasarkan slug "${slug}" lengkap dengan status masa aktif dan watermark "${BRAND_META.defaultWatermarkText}".`}
    />
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <StudioHeader />
      <Routes>
        <Route path="/" element={<FoundationOverview />} />
        <Route
          path="/checkout"
          element={
            <ModuleScaffold
              title="Modular Checkout"
              routeLabel="/checkout"
              description="Modul kalkulator harga dan SLA dinamis dengan penyaringan micro add-ons kontekstual berdasarkan SKU terpilih."
            />
          }
        />
        <Route
          path="/tracker"
          element={
            <ModuleScaffold
              title="Order Tracker & Nota Digital"
              routeLabel="/tracker"
              description="Modul pelacakan status pengerjaan berdasarkan Kode Order dan tampilan nota digital transparan."
            />
          }
        />
        <Route path="/p/:slug" element={<WebSlugScaffold />} />
        <Route
          path="/admin"
          element={
            <ModuleScaffold
              title="Admin Dashboard Analitik"
              routeLabel="/admin"
              description="Modul pengelolaan antrean pesanan, pemenuhan SLA, penerbitan slug /p/:slug, dan analitik kontribusi micro add-ons."
            />
          }
        />
      </Routes>
    </div>
  );
}
