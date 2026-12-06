import { useMemo, useState } from 'react';
import { formatIDR } from '../../data/catalog.js';
import {
  buildOrdersCsv,
  computeBusinessAnalytics,
} from '../../utils/adminAnalytics.js';

export default function AdminAnalyticsTab({ orders }) {
  const [exportFeedback, setExportFeedback] = useState('');

  const metrics = useMemo(() => computeBusinessAnalytics(orders), [orders]);

  function handleExportCsv() {
    const csvContent = buildOrdersCsv(orders);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const now = new Date();
    const yyyymmdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      '0',
    )}${String(now.getDate()).padStart(2, '0')}`;
    const filename = `REHAT-Transaksi-${yyyymmdd}.csv`;

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setExportFeedback(`File ${filename} siap diunduh (${orders.length} baris transaksi).`);
  }

  return (
    <div className="space-y-6">
      {/* Header Analitik & Ekspor CSV */}
      <section className="rounded-xl border border-hairline bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Analitik Bisnis Real-Time
            </h2>
            <p className="mt-1 max-w-[64ch] text-xs leading-relaxed text-muted">
              Metrik omzet, AOV, dan attach rate dihitung 100% dari pesanan nyata berstatus{' '}
              <strong className="text-ink">
                Terverifikasi / Lunas (Sedang Dikerjakan, Preview &amp; Revisi, Selesai)
              </strong>
              . Pesanan menunggu bayar/verifikasi dipisahkan agar laporan keuangan akurat.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
            >
              Ekspor Data Transaksi (CSV)
            </button>
          </div>
        </div>

        {exportFeedback && (
          <p className="mt-3 font-mono text-xs font-semibold text-pine">
            {exportFeedback}
          </p>
        )}

        {/* 4 Metrik Utama (1 Panel, Dipisah Garis Tipis — No Nested Cards) */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-b border-hairline pb-4 sm:border-b-0 sm:border-r sm:pr-4 sm:pb-0">
            <span className="block font-mono text-xs text-muted">
              OMZET TERVERIFIKASI
            </span>
            <p className="mt-2 font-mono text-2xl font-bold text-ink">
              {formatIDR(metrics.verifiedRevenue)}
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              {metrics.verifiedOrderCount} lunas · {metrics.totalIncomingOrders}{' '}
              total masuk
            </p>
          </div>

          <div className="border-b border-hairline pb-4 sm:border-b-0 lg:border-r lg:pr-4 sm:pb-0">
            <span className="block font-mono text-xs text-muted">
              AOV VS HARGA DASAR
            </span>
            <p className="mt-2 font-mono text-2xl font-bold text-ink">
              {formatIDR(metrics.averageOrderValue)}
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              Dasar rata-rata: {formatIDR(metrics.averageBasePrice)}
            </p>
          </div>

          <div className="border-b border-hairline pb-4 sm:border-b-0 sm:border-r sm:pr-4 sm:pb-0">
            <span className="block font-mono text-xs text-muted">
              KENAIKAN DARI ADD-ON
            </span>
            <p className="mt-2 font-mono text-2xl font-bold text-pine">
              +{metrics.addOnLiftPercent}%
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              Kontribusi: {formatIDR(metrics.totalAddOnRevenue)}
            </p>
          </div>

          <div>
            <span className="block font-mono text-xs text-muted">
              ADD-ON ATTACH RATE
            </span>
            <p className="mt-2 font-mono text-2xl font-bold text-ink">
              {metrics.addOnAttachRate}%
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              Menunggu verifikasi: {metrics.pendingVerificationCount}
            </p>
          </div>
        </div>
      </section>

      {/* Distribusi Pendapatan per Kategori (Bar Horizontal HTML/CSS) */}
      <section className="rounded-xl border border-hairline bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
          <h3 className="font-display text-lg font-bold text-ink">
            Distribusi Pendapatan per Kategori
          </h3>
          <span className="font-mono text-xs text-muted">
            TRANSAKSI TERVERIFIKASI
          </span>
        </div>

        <div className="mt-5 space-y-4">
          {metrics.revenueByCategory.map((category) => (
            <div key={category.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-ink">
                  {category.label}{' '}
                  <span className="font-mono text-xs font-normal text-muted">
                    ({category.count} pesanan)
                  </span>
                </span>
                <span className="font-mono text-sm font-semibold text-ink">
                  {formatIDR(category.revenue)}{' '}
                  <span className="text-xs font-normal text-muted">
                    ({category.sharePercent}%)
                  </span>
                </span>
              </div>

              <div
                aria-label={`${category.label}: ${category.sharePercent}%`}
                className="mt-2 h-3 w-full overflow-hidden rounded border border-hairline bg-paper"
              >
                <div
                  style={{ width: `${category.sharePercent}%` }}
                  className="h-full bg-pine transition-all duration-300"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Peringkat SKU Terlaris & Micro Add-On Terlaris */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-hairline bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
            <h3 className="font-display text-lg font-bold text-ink">
              Peringkat SKU Terlaris
            </h3>
            <span className="font-mono text-xs text-muted">
              {metrics.topSkus.length} SKU
            </span>
          </div>

          {metrics.topSkus.length === 0 ? (
            <p className="mt-4 text-xs text-muted">
              Belum ada transaksi terverifikasi untuk dihitung. Ubah status pesanan di Tab Antrean ke &ldquo;Sedang Dikerjakan&rdquo; atau &ldquo;Selesai&rdquo;.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-hairline">
              {metrics.topSkus.map((item, index) => (
                <li
                  key={item.sku}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-muted">
                      #{index + 1} · {item.sku}
                    </span>
                    <p className="m-0 truncate font-semibold text-ink">
                      {item.name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block font-mono text-sm font-semibold text-ink">
                      {formatIDR(item.revenue)}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {item.count}x terjual
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-hairline bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
            <h3 className="font-display text-lg font-bold text-ink">
              Micro Add-On Terlaris
            </h3>
            <span className="font-mono text-xs text-muted">
              {metrics.topAddOns.length} ADD-ON
            </span>
          </div>

          {metrics.topAddOns.length === 0 ? (
            <p className="mt-4 text-xs text-muted">
              Belum ada micro add-on pada transaksi terverifikasi saat ini.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-hairline">
              {metrics.topAddOns.map((addon, index) => (
                <li
                  key={addon.sku}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-muted">
                      #{index + 1} · {addon.sku}
                    </span>
                    <p className="m-0 truncate font-semibold text-ink">
                      {addon.name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block font-mono text-sm font-semibold text-pine">
                      +{formatIDR(addon.revenue)}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {addon.count}x dipilih
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
