import { useCallback, useEffect, useState } from 'react';
import AdminAuthGate from '../components/AdminAuthGate.jsx';
import AdminOrdersTab from '../components/admin/AdminOrdersTab.jsx';
import AdminWebPublisherTab from '../components/admin/AdminWebPublisherTab.jsx';
import AdminAnalyticsTab from '../components/admin/AdminAnalyticsTab.jsx';
import { listOrders } from '../services/orderStore.js';
import { isSupabaseConfigured } from '../lib/supabaseClient.js';

function AdminDashboardContent({ onLogout }) {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [publisherPrefillOrder, setPublisherPrefillOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoadError('');
    try {
      const data = await listOrders();
      setOrders(data);
      return data;
    } catch (err) {
      setLoadError(
        err?.message ||
          'Gagal memuat data studio. Periksa koneksi internet Anda lalu coba muat ulang.',
      );
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const activeExpressCount = orders.filter(
    (order) => order.isExpress && order.status !== 'selesai',
  ).length;
  const supabaseActive = isSupabaseConfigured();

  const tabs = [
    { id: 'orders', label: 'Antrean Pesanan', count: orders.length },
    { id: 'publisher', label: 'Penerbit Web (/p/:slug)', count: null },
    { id: 'analytics', label: 'Analitik & CSV', count: null },
  ];

  function handleOpenInWebPublisher(order) {
    setPublisherPrefillOrder(order);
    setActiveTab('publisher');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-12 print:max-w-none print:p-0">
      <header className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
            Admin Studio REHAT
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Kelola antrean prioritas SLA, terbitkan halaman{' '}
            <span className="font-mono text-ink">/p/:slug</span>, dan pantau analitik pendapatan nyata.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`rounded border px-2.5 py-1 font-mono text-xs font-semibold ${
              supabaseActive
                ? 'border-pine bg-paper text-pine'
                : 'border-hairline bg-card text-muted'
            }`}
          >
            {supabaseActive ? 'DB: SUPABASE' : 'DB: LOKAL'}
          </span>
          {activeExpressCount > 0 && (
            <span className="rounded bg-terracotta-soft px-2.5 py-1 font-mono text-xs font-semibold text-terracotta">
              {activeExpressCount} EXPRESS AKTIF
            </span>
          )}
          <button
            type="button"
            onClick={loadOrders}
            className="rounded-lg border border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
          >
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-muted transition-colors duration-150 hover:border-terracotta hover:text-terracotta"
          >
            Keluar Sesi
          </button>
        </div>
      </header>

      {/* Navigasi 3 Tab Utama */}
      <div
        role="tablist"
        aria-label="Menu Admin Studio REHAT"
        className="no-print mt-7 flex flex-wrap gap-2 border-b border-hairline"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`admin-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`admin-panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition-colors duration-150 sm:px-4 ${
                isActive
                  ? 'border-pine text-pine'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-xs ${
                    isActive
                      ? 'bg-pine text-card'
                      : 'border border-hairline bg-card text-muted'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Panel Aktif */}
      <div
        role="tabpanel"
        id={`admin-panel-${activeTab}`}
        aria-labelledby={`admin-tab-${activeTab}`}
        className="mt-6 print:mt-0"
      >
        {isLoading ? (
          <div className="rounded-xl border border-hairline bg-card p-6 text-sm text-muted">
            Memuat data studio...
          </div>
        ) : loadError ? (
          <section
            role="alert"
            className="max-w-2xl rounded-xl border border-hairline bg-card p-6"
          >
            <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
              KONEKSI TERGANGGU
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Data studio belum dapat dimuat
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {loadError}
            </p>
            <div className="mt-5 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  loadOrders();
                }}
                className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
              >
                Muat Ulang
              </button>
            </div>
          </section>
        ) : activeTab === 'orders' ? (
          <AdminOrdersTab
            orders={orders}
            onOrdersRefresh={loadOrders}
            onOpenInWebPublisher={handleOpenInWebPublisher}
          />
        ) : activeTab === 'publisher' ? (
          <AdminWebPublisherTab
            orders={orders}
            prefillOrder={publisherPrefillOrder}
            onPrefillConsumed={() => setPublisherPrefillOrder(null)}
            onOrdersRefresh={loadOrders}
          />
        ) : (
          <AdminAnalyticsTab orders={orders} />
        )}
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <AdminAuthGate>
      {({ onLogout }) => <AdminDashboardContent onLogout={onLogout} />}
    </AdminAuthGate>
  );
}
