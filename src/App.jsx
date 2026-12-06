import { useEffect, useState } from 'react';
import { Link, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import { BRAND_META, formatIDR } from './data/catalog.js';
import { ORDER_STATUSES, getOrderByCode } from './services/orderStore.js';

function TrackerPlaceholder() {
  const [searchParams] = useSearchParams();
  const orderCode = searchParams.get('code')?.trim().toUpperCase() || '';
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(!orderCode);

  useEffect(() => {
    let active = true;
    if (!orderCode) {
      setOrder(null);
      setLoaded(true);
      return undefined;
    }

    setLoaded(false);
    getOrderByCode(orderCode).then((found) => {
      if (!active) return;
      setOrder(found);
      setLoaded(true);
    });

    return () => {
      active = false;
    };
  }, [orderCode]);

  const statusMeta = order
    ? ORDER_STATUSES[order.status] ?? ORDER_STATUSES.menunggu_pembayaran
    : null;

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
      <div className="max-w-xl rounded-xl border border-hairline bg-card p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
            /tracker
          </span>
          <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
            MODUL 3 · BERIKUTNYA
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Order Tracker &amp; Nota Digital
        </h1>

        {orderCode && loaded && order ? (
          <div className="mt-4 space-y-2 border-t border-hairline pt-4 text-sm text-muted">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-mono text-base font-bold text-pine">
                {order.orderCode}
              </strong>
              <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                {statusMeta.label.toUpperCase()}
              </span>
            </div>
            <p className="m-0">
              Pemesan: <strong className="text-ink">{order.customerName}</strong>
            </p>
            <p className="m-0">
              Paket: <span className="font-mono text-ink">{order.sku}</span> —{' '}
              <strong className="text-ink">{order.itemName}</strong>
            </p>
            <p className="m-0">
              Total:{' '}
              <strong className="font-mono text-ink">
                {formatIDR(order.totalPrice)}
              </strong>{' '}
              · SLA{' '}
              <strong className="font-mono text-ink">
                {order.finalSlaHours} JAM
              </strong>
            </p>
            {order.attachmentName && (
              <p className="m-0 text-xs">
                Bukti bayar terunggah:{' '}
                <span className="font-mono text-ink">{order.attachmentName}</span>
              </p>
            )}
          </div>
        ) : orderCode && loaded ? (
          <div className="mt-3 border-t border-hairline pt-3 text-sm text-muted">
            <p className="m-0">
              Kode Order{' '}
              <strong className="font-mono font-semibold text-pine">
                {orderCode}
              </strong>{' '}
              belum ditemukan di penyimpanan lokal browser ini. Tampilan pelacakan penuh dan nota digital siap cetak akan dibangun pada Modul 3.
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Modul pelacakan status pengerjaan berdasarkan Kode Order dan tampilan nota digital transparan akan dibangun pada Modul 3.
          </p>
        )}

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
            <TrackerPlaceholder />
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
