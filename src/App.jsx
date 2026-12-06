import { Link, Route, Routes, useParams } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import TrackerPage from './pages/TrackerPage.jsx';
import { BRAND_META } from './data/catalog.js';

function AdminPlaceholder() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
      <div className="max-w-xl rounded-xl border border-hairline bg-card p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
            /admin
          </span>
          <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
            MODUL 5 · BERIKUTNYA
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Admin Dashboard Analitik
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Modul pengelolaan antrean pesanan, pemenuhan SLA, penerbitan slug /p/:slug, dan analitik performa micro add-ons akan dibangun pada Modul 5.
        </p>
        <div className="mt-5 border-t border-hairline pt-4">
          <Link
            to="/"
            className="inline-block rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}

function WebSlugScaffold() {
  const { slug } = useParams();
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 text-ink">
      <div className="w-full max-w-xl rounded-xl border border-hairline bg-card p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
            /p/{slug}
          </span>
          <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
            MODUL 4 · BERIKUTNYA
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Template Engine Web Interaktif
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Rute dinamis untuk menampilkan halaman klien berdasarkan slug &ldquo;{slug}&rdquo; lengkap dengan masa aktif dan watermark &ldquo;{BRAND_META.defaultWatermarkText}&rdquo;.
        </p>
        <div className="mt-5 border-t border-hairline pt-4">
          <Link
            to="/"
            className="inline-block rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
          >
            Kembali ke Katalog REHAT
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout>
            <HomePage />
          </Layout>
        }
      />
      <Route
        path="/checkout"
        element={
          <Layout withMobileBarSpace>
            <CheckoutPage />
          </Layout>
        }
      />
      <Route
        path="/tracker"
        element={
          <Layout>
            <TrackerPage />
          </Layout>
        }
      />
      <Route
        path="/admin"
        element={
          <Layout>
            <AdminPlaceholder />
          </Layout>
        }
      />
      <Route path="/p/:slug" element={<WebSlugScaffold />} />
    </Routes>
  );
}
