import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { BRAND_META, formatIDR } from '../../data/catalog.js';
import { isSupabaseConfigured } from '../../lib/supabaseClient.js';
import { ORDER_STATUSES } from '../../services/orderStore.js';
import {
  VERIFIED_STATUS_KEYS,
  buildOrdersCsv,
  computeBusinessAnalytics,
  filterOrdersByPaymentScope,
  maskCustomerName,
  maskWhatsApp,
} from '../../utils/adminAnalytics.js';
import AdminCustomerDossier from './AdminCustomerDossier.jsx';

const SCOPE_META = {
  all: {
    csvSuffix: 'Semua',
    reportLabel: 'SEMUA PESANAN MASUK (OMZET HANYA DARI LUNAS)',
  },
  paid: {
    csvSuffix: 'Lunas',
    reportLabel: 'HANYA PESANAN LUNAS / TERVERIFIKASI',
  },
  unpaid: {
    csvSuffix: 'BelumBayar',
    reportLabel: 'HANYA PESANAN BELUM BAYAR / MENUNGGU VERIFIKASI',
  },
};

function formatWibDateTime(isoOrDate) {
  if (!isoOrDate) return '-';
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoOrDate));
    return `${formatted} WIB`;
  } catch {
    return String(isoOrDate);
  }
}

function formatWibLedgerDate(isoString) {
  if (!isoString) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function AdminAnalyticsTab({ orders }) {
  const [reportMode, setReportMode] = useState('executive');
  const [paymentScope, setPaymentScope] = useState('all');
  const [maskClientData, setMaskClientData] = useState(true);
  const [includePaymentProofs, setIncludePaymentProofs] = useState(true);
  const [exportFeedback, setExportFeedback] = useState('');

  const allCount = orders.length;
  const paidCount = useMemo(
    () => filterOrdersByPaymentScope(orders, 'paid').length,
    [orders],
  );
  const unpaidCount = useMemo(
    () => filterOrdersByPaymentScope(orders, 'unpaid').length,
    [orders],
  );

  const scopedOrders = useMemo(
    () => filterOrdersByPaymentScope(orders, paymentScope),
    [orders, paymentScope],
  );
  const scopedMetrics = useMemo(
    () => computeBusinessAnalytics(scopedOrders),
    [scopedOrders],
  );

  const scopeInfo = SCOPE_META[paymentScope] || SCOPE_META.all;
  const supabaseLive = isSupabaseConfigured();
  const printedAtLabel = useMemo(
    () => formatWibDateTime(new Date()),
    [orders, paymentScope, reportMode],
  );

  const maxDailyRevenue = useMemo(() => {
    if (scopedMetrics.dailyTrend.length === 0) return 1;
    return Math.max(...scopedMetrics.dailyTrend.map((day) => day.revenue), 0);
  }, [scopedMetrics.dailyTrend]);

  const maxDailyOrders = useMemo(() => {
    if (scopedMetrics.dailyTrend.length === 0) return 1;
    return Math.max(
      ...scopedMetrics.dailyTrend.map((day) => day.totalOrders),
      1,
    );
  }, [scopedMetrics.dailyTrend]);

  function handleExportCsv() {
    const csvContent = buildOrdersCsv(scopedOrders);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const now = new Date();
    const yyyymmdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      '0',
    )}${String(now.getDate()).padStart(2, '0')}`;
    const filename = `REHAT-Transaksi-${scopeInfo.csvSuffix}-${yyyymmdd}.csv`;

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setExportFeedback(
      `File ${filename} siap diunduh (${scopedOrders.length} baris transaksi).`,
    );
  }

  function handlePrintReport() {
    window.print();
  }

  const conversionSubtext =
    paymentScope === 'paid'
      ? `${scopedMetrics.verifiedOrderCount} Lunas pada filter · Total masuk keseluruhan: ${allCount}`
      : paymentScope === 'unpaid'
        ? `${scopedMetrics.unpaidOrderCount} Belum bayar · Total masuk keseluruhan: ${allCount}`
        : `${scopedMetrics.verifiedOrderCount} Lunas / ${scopedMetrics.totalIncomingOrders} Masuk`;

  return (
    <div className="space-y-6">
      {/* Bar Aksi Atas (Disembunyikan Saat Cetak PDF) */}
      <section
        aria-label="Kontrol filter pembayaran, mode PDF, dan ekspor CSV"
        className="no-print rounded-xl border border-hairline bg-card p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Laporan Eksekutif &amp; Analitik Real-Time
            </h2>
            <p className="mt-1 max-w-[66ch] text-xs leading-relaxed text-muted">
              Pisahkan transaksi lunas dan belum bayar secara tegas. Omzet terverifikasi hanya menghitung pesanan berstatus{' '}
              <strong className="text-ink">
                Sedang Dikerjakan, Preview &amp; Revisi, atau Selesai
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrintReport}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
            >
              <Printer size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>
                {reportMode === 'customer_dossier'
                  ? 'Cetak / Simpan Lampiran Pelanggan (PDF)'
                  : 'Cetak / Simpan Laporan Eksekutif (PDF)'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-hairline bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
            >
              <Download size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Ekspor Data Transaksi (CSV)</span>
            </button>
          </div>
        </div>

        {/* Pemilih Mode Dokumen PDF (2 Opsi) */}
        <div className="mt-4 border-t border-hairline pt-4">
          <span className="block font-mono text-xs font-semibold text-muted">
            MODE DOKUMEN PDF
          </span>
          <div
            role="group"
            aria-label="Pilih mode dokumen PDF"
            className="mt-2 flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={reportMode === 'executive'}
              onClick={() => setReportMode('executive')}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                reportMode === 'executive'
                  ? 'border-pine bg-pine text-card'
                  : 'border-hairline bg-paper text-ink hover:border-ink'
              }`}
            >
              <FileSpreadsheet size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Opsi 1: Laporan Eksekutif &amp; Analitik</span>
            </button>

            <button
              type="button"
              aria-pressed={reportMode === 'customer_dossier'}
              onClick={() => setReportMode('customer_dossier')}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                reportMode === 'customer_dossier'
                  ? 'border-pine bg-pine text-card'
                  : 'border-hairline bg-paper text-ink hover:border-ink'
              }`}
            >
              <FileText size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Opsi 2: Lampiran Data Pelanggan &amp; Bukti Transaksi</span>
            </button>
          </div>
        </div>

        {/* Filter Status Pembayaran (3 Opsi) */}
        <div className="mt-4 border-t border-hairline pt-4">
          <span className="block font-mono text-xs font-semibold text-muted">
            FILTER STATUS PEMBAYARAN
          </span>
          <div
            role="group"
            aria-label="Filter status pembayaran"
            className="mt-2 flex flex-wrap gap-2"
          >
            {[
              { key: 'all', label: `Semua Pesanan (${allCount})` },
              { key: 'paid', label: `Sudah Membayar / Lunas (${paidCount})` },
              {
                key: 'unpaid',
                label: `Belum Membayar / Verifikasi (${unpaidCount})`,
              },
            ].map((option) => {
              const isActive = paymentScope === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setPaymentScope(option.key);
                    setExportFeedback('');
                  }}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors duration-150 ${
                    isActive
                      ? 'border-ink bg-ink text-card'
                      : 'border-hairline bg-paper text-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pengaturan Privasi, Lampiran Bukti & Tip Cetak */}
        <div className="mt-4 space-y-2.5 border-t border-hairline pt-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <label
              htmlFor="admin-mask-privacy-toggle"
              className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink"
            >
              <input
                id="admin-mask-privacy-toggle"
                type="checkbox"
                checked={maskClientData}
                onChange={(event) => setMaskClientData(event.target.checked)}
                className="h-4 w-4 shrink-0 accent-pine"
              />
              <span>Sensor Privasi Data Klien (Untuk Laporan Publik)</span>
            </label>

            {reportMode === 'customer_dossier' && (
              <label
                htmlFor="admin-include-proofs-toggle"
                className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink"
              >
                <input
                  id="admin-include-proofs-toggle"
                  type="checkbox"
                  checked={includePaymentProofs}
                  onChange={(event) =>
                    setIncludePaymentProofs(event.target.checked)
                  }
                  className="h-4 w-4 shrink-0 accent-pine"
                />
                <span>Sertakan Gambar Bukti Transfer</span>
              </label>
            )}
          </div>

          <p className="m-0 text-xs text-muted">
            Tip PDF rapi: pada dialog cetak browser, aktifkan{' '}
            <strong className="text-ink">
              Grafis latar belakang (Background graphics)
            </strong>{' '}
            dan matikan{' '}
            <strong className="text-ink">Header dan footer</strong>.
          </p>

          {exportFeedback && (
            <p className="m-0 font-mono text-xs font-semibold text-pine">
              {exportFeedback}
            </p>
          )}
        </div>
      </section>

      {/* Area Dokumen Siap Cetak PDF A4 */}
      <div className="print-report space-y-6">
        {reportMode === 'customer_dossier' ? (
          <AdminCustomerDossier
            orders={scopedOrders}
            metrics={scopedMetrics}
            scopeLabel={scopeInfo.reportLabel}
            maskClientData={maskClientData}
            includePaymentProofs={includePaymentProofs}
            supabaseLive={supabaseLive}
            printedAtLabel={printedAtLabel}
          />
        ) : (
          <>
            {/* 1. Kop Laporan Resmi + Ringkasan 6 KPI Utama */}
            <section
              aria-label="Kop laporan operasional resmi"
              className="print-section rounded-xl border border-hairline bg-card p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-display text-2xl font-bold tracking-tight text-ink">
                      {BRAND_META.name}
                    </span>
                    <span className="text-xs font-medium text-muted">
                      {BRAND_META.fullName}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-bold tracking-[-0.01em] text-ink sm:text-xl">
                    LAPORAN OPERASIONAL &amp; HASIL PENJUALAN
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Ringkasan eksekutif kinerja layanan, efektivitas micro add-on, SLA aktual, dan buku besar transaksi.
                  </p>
                </div>

                <dl className="m-0 space-y-1.5 font-mono text-xs sm:text-right">
                  <div>
                    <dt className="inline text-muted">CAKUPAN DATA: </dt>
                    <dd className="m-0 inline font-semibold text-ink">
                      {scopeInfo.reportLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-muted">PERIODE DATA: </dt>
                    <dd className="m-0 inline font-semibold text-ink">
                      {scopedMetrics.dateRangeLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-muted">SUMBER DATA: </dt>
                    <dd className="m-0 inline font-semibold text-pine">
                      {supabaseLive
                        ? 'POSTGRESQL SUPABASE (LIVE)'
                        : 'PENYIMPANAN LOKAL'}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-muted">WAKTU CETAK: </dt>
                    <dd className="m-0 inline text-ink">{printedAtLabel}</dd>
                  </div>
                </dl>
              </div>

              {/* 2. Ringkasan 6 KPI Utama (Grid Dipisah Garis Tipis — No Nested Cards) */}
              <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="border-b border-hairline pb-4 sm:border-r sm:pr-5">
                  <span className="block font-mono text-xs text-muted">
                    OMZET TERVERIFIKASI
                  </span>
                  <p className="mt-2 mb-0 font-mono text-2xl font-bold text-ink">
                    {formatIDR(scopedMetrics.verifiedRevenue)}
                  </p>
                  {paymentScope === 'unpaid' ? (
                    <p className="mt-1 mb-0 font-mono text-xs text-terracotta">
                      Potensi tagihan belum bayar:{' '}
                      {formatIDR(scopedMetrics.unpaidPotentialRevenue)} (bukan
                      omzet)
                    </p>
                  ) : (
                    <p className="mt-1 mb-0 font-mono text-xs text-muted">
                      Dasar: {formatIDR(scopedMetrics.totalBaseRevenue)} ·
                      Add-On: {formatIDR(scopedMetrics.totalAddOnRevenue)}
                    </p>
                  )}
                </div>

                <div className="border-b border-hairline pb-4 lg:border-r lg:pr-5">
                  <span className="block font-mono text-xs text-muted">
                    KONVERSI PEMBAYARAN
                  </span>
                  <p className="mt-2 mb-0 font-mono text-2xl font-bold text-ink">
                    {scopedMetrics.conversionRatePercent}%
                  </p>
                  <p className="mt-1 mb-0 font-mono text-xs text-muted">
                    {conversionSubtext}
                  </p>
                </div>

                <div className="border-b border-hairline pb-4 sm:border-r sm:pr-5 lg:border-r-0 lg:pr-0">
                  <span className="block font-mono text-xs text-muted">
                    AOV VS HARGA DASAR
                  </span>
                  <p className="mt-2 mb-0 font-mono text-2xl font-bold text-ink">
                    {formatIDR(scopedMetrics.averageOrderValue)}
                  </p>
                  <p className="mt-1 mb-0 font-mono text-xs text-muted">
                    Harga dasar rata-rata:{' '}
                    {formatIDR(scopedMetrics.averageBasePrice)}
                  </p>
                </div>

                <div className="border-b border-hairline pb-4 lg:border-b-0 lg:border-r lg:pr-5 lg:pb-0">
                  <span className="block font-mono text-xs text-muted">
                    KENAIKAN OMZET DARI ADD-ON
                  </span>
                  <p className="mt-2 mb-0 font-mono text-2xl font-bold text-pine">
                    +{scopedMetrics.addOnLiftPercent}%
                  </p>
                  <p className="mt-1 mb-0 font-mono text-xs text-muted">
                    Tambahan nilai: {formatIDR(scopedMetrics.totalAddOnRevenue)}
                  </p>
                </div>

                <div className="border-b border-hairline pb-4 sm:border-b-0 sm:border-r sm:pr-5 sm:pb-0">
                  <span className="block font-mono text-xs text-muted">
                    ADD-ON ATTACH RATE
                  </span>
                  <p className="mt-2 mb-0 font-mono text-2xl font-bold text-ink">
                    {scopedMetrics.addOnAttachRate}%
                  </p>
                  <p className="mt-1 mb-0 font-mono text-xs text-muted">
                    Verifikasi: {scopedMetrics.pendingVerificationCount} · Belum
                    bayar: {scopedMetrics.waitingPaymentCount}
                  </p>
                </div>

                <div>
                  <span className="block font-mono text-xs text-muted">
                    PERFORMA SLA AKTUAL
                  </span>
                  <p className="mt-2 mb-0 font-mono text-2xl font-bold text-ink">
                    {scopedMetrics.averageCompletionHours !== null
                      ? `${scopedMetrics.averageCompletionHours} Jam`
                      : '—'}
                  </p>
                  <p className="mt-1 mb-0 font-mono text-xs text-muted">
                    {scopedMetrics.slaOnTimeRatePercent !== null
                      ? `${scopedMetrics.slaOnTimeRatePercent}% tepat waktu (${scopedMetrics.completedOrderCount} selesai)`
                      : 'Belum ada pesanan selesai terukur'}
                  </p>
                </div>
              </div>
            </section>

            {/* 3. Grafik Tren Harian (WIB) & Distribusi Pendapatan per Kategori */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section
                aria-label="Grafik tren pesanan dan omzet harian"
                className="print-section rounded-xl border border-hairline bg-card p-5 sm:p-6 lg:col-span-7"
              >
                <div className="border-b border-hairline pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-ink">
                      Tren Pesanan &amp; Omzet Harian (WIB)
                    </h3>
                    <span className="font-mono text-xs text-muted">
                      {scopedMetrics.dailyTrend.length} HARI AKTIF
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 rounded-sm bg-pine print-color-exact"
                      />
                      <span>Omzet Terverifikasi</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 rounded-sm bg-terracotta print-color-exact"
                      />
                      <span>Order Belum Verifikasi</span>
                    </span>
                  </div>
                </div>

                {scopedMetrics.dailyTrend.length === 0 ? (
                  <p className="mt-4 text-xs text-muted">
                    Belum ada data transaksi harian pada filter status pembayaran ini.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {scopedMetrics.dailyTrend.map((day) => {
                      const barPercent =
                        maxDailyRevenue > 0
                          ? Math.round((day.revenue / maxDailyRevenue) * 100)
                          : Math.round(
                              (day.totalOrders / maxDailyOrders) * 100,
                            );
                      const visibleWidth =
                        day.revenue > 0 || day.totalOrders > 0
                          ? Math.max(barPercent, 4)
                          : 0;

                      return (
                        <div key={day.dateKey}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-mono font-semibold text-ink">
                                {day.label}
                              </span>
                              <span className="font-mono text-muted">
                                {day.totalOrders} masuk · {day.verifiedOrders}{' '}
                                lunas
                              </span>
                            </div>
                            <span className="font-mono font-semibold text-ink">
                              {formatIDR(day.revenue)}
                            </span>
                          </div>

                          <div
                            aria-label={`Tren ${day.label}: ${formatIDR(day.revenue)}`}
                            className="mt-1.5 h-3 w-full overflow-hidden rounded bg-paper print-color-exact"
                          >
                            <div
                              style={{ width: `${visibleWidth}%` }}
                              className={`h-full transition-all duration-300 print-color-exact ${
                                day.revenue > 0 ? 'bg-pine' : 'bg-terracotta'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section
                aria-label="Distribusi pendapatan per kategori"
                className="print-section rounded-xl border border-hairline bg-card p-5 sm:p-6 lg:col-span-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                  <h3 className="font-display text-lg font-bold text-ink">
                    Distribusi per Kategori
                  </h3>
                  <span className="font-mono text-xs text-muted">
                    TERVERIFIKASI
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {scopedMetrics.revenueByCategory.map((category) => (
                    <div key={category.key}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <span className="font-semibold text-ink">
                          {category.label}{' '}
                          <span className="font-mono font-normal text-muted">
                            ({category.count})
                          </span>
                        </span>
                        <span className="font-mono font-semibold text-ink">
                          {formatIDR(category.revenue)}{' '}
                          <span className="font-normal text-muted">
                            ({category.sharePercent}%)
                          </span>
                        </span>
                      </div>

                      <div
                        aria-label={`${category.label}: ${category.sharePercent}%`}
                        className="mt-1.5 h-3 w-full overflow-hidden rounded bg-paper print-color-exact"
                      >
                        <div
                          style={{ width: `${category.sharePercent}%` }}
                          className="h-full bg-pine transition-all duration-300 print-color-exact"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* 4. Peringkat SKU Terlaris, Micro Add-On Terlaris & Unit Economics Mini */}
            <section
              aria-label="Peringkat produk dan ringkasan unit economics"
              className="print-section rounded-xl border border-hairline bg-card"
            >
              <div className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
                    <h3 className="font-display text-lg font-bold text-ink">
                      Peringkat SKU Terlaris
                    </h3>
                    <span className="font-mono text-xs text-muted">
                      {scopedMetrics.topSkus.length} SKU
                    </span>
                  </div>

                  {scopedMetrics.topSkus.length === 0 ? (
                    <p className="mt-4 text-xs text-muted">
                      Belum ada transaksi terverifikasi pada filter ini.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-hairline">
                      {scopedMetrics.topSkus.map((item, index) => (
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
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
                    <h3 className="font-display text-lg font-bold text-ink">
                      Micro Add-On Terlaris
                    </h3>
                    <span className="font-mono text-xs text-muted">
                      {scopedMetrics.topAddOns.length} ADD-ON
                    </span>
                  </div>

                  {scopedMetrics.topAddOns.length === 0 ? (
                    <p className="mt-4 text-xs text-muted">
                      Belum ada micro add-on pada transaksi terverifikasi saat ini.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-hairline">
                      {scopedMetrics.topAddOns.map((addon, index) => (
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
                </div>
              </div>

              {/* Ringkasan Unit Economics Mini */}
              <div className="border-t border-hairline p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">
                    Ringkasan Unit Economics Operasional
                  </h3>
                  <span className="font-mono text-xs text-muted">
                    ZERO-COST INFRASTRUCTURE
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-hairline pt-4 sm:grid-cols-3">
                  <div className="border-b border-hairline pb-3 sm:border-r sm:border-b-0 sm:pr-4 sm:pb-0">
                    <span className="block font-mono text-xs text-muted">
                      TOTAL OMZET TERVERIFIKASI
                    </span>
                    <p className="mt-1.5 mb-0 font-mono text-lg font-bold text-ink">
                      {formatIDR(scopedMetrics.verifiedRevenue)}
                    </p>
                  </div>
                  <div className="border-b border-hairline pb-3 sm:border-r sm:border-b-0 sm:pr-4 sm:pb-0">
                    <span className="block font-mono text-xs text-muted">
                      BIAYA INFRASTRUKTUR CLOUD
                    </span>
                    <p className="mt-1.5 mb-0 font-mono text-lg font-bold text-ink">
                      {formatIDR(0)}
                    </p>
                    <span className="font-mono text-xs text-muted">
                      Free Tier Vercel + Supabase
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-xs text-muted">
                      LABA KOTOR OPERASIONAL
                    </span>
                    <p className="mt-1.5 mb-0 font-mono text-lg font-bold text-pine">
                      {formatIDR(scopedMetrics.verifiedRevenue)}
                    </p>
                    <span className="font-mono text-xs text-muted">
                      Margin infrastruktur 100%
                    </span>
                  </div>
                </div>

                <p className="mt-4 mb-0 border-t border-hairline pt-3 text-xs leading-relaxed text-muted">
                  Catatan: Margin di atas khusus menghitung biaya infrastruktur cloud (Free Tier Vercel + Supabase) dan belum mencakup biaya operasional non-cloud seperti kuota internet, listrik, maupun alokasi tenaga tim.
                </p>
              </div>
            </section>

            {/* 5. Buku Besar Transaksi (Transaction Ledger) */}
            <section
              aria-label="Buku besar transaksi"
              className="print-ledger-section rounded-xl border border-hairline bg-card p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Buku Besar Transaksi (Transaction Ledger)
                  </h3>
                  <p className="mt-0.5 mb-0 text-xs text-muted">
                    {paymentScope === 'paid'
                      ? 'Menampilkan khusus transaksi yang telah membayar & terverifikasi lunas.'
                      : paymentScope === 'unpaid'
                        ? 'Menampilkan khusus transaksi belum bayar / menunggu verifikasi (tidak dihitung sebagai omzet).'
                        : 'Seluruh riwayat pesanan masuk beserta pemisahan nominal omzet terverifikasi vs tagihan belum bayar.'}
                  </p>
                </div>
                <span className="font-mono text-xs text-muted">
                  {scopedOrders.length} TRANSAKSI
                </span>
              </div>

              {scopedOrders.length === 0 ? (
                <p className="mt-4 text-xs text-muted">
                  Tidak ada transaksi yang cocok dengan filter status pembayaran saat ini.
                </p>
              ) : (
                <div className="print-table-wrap mt-4 overflow-x-auto">
                  <table className="print-table w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-hairline font-mono text-muted">
                        <th className="py-2.5 pr-3 font-semibold">KODE ORDER</th>
                        <th className="py-2.5 pr-3 font-semibold">
                          TANGGAL WIB
                        </th>
                        <th className="py-2.5 pr-3 font-semibold">
                          PEMESAN &amp; WA
                        </th>
                        <th className="py-2.5 pr-3 font-semibold">
                          SKU &amp; ADD-ON
                        </th>
                        <th className="py-2.5 pr-3 font-semibold">STATUS</th>
                        <th className="py-2.5 text-right font-semibold">
                          NOMINAL
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {scopedOrders.map((order) => {
                        const statusLabel =
                          ORDER_STATUSES[order.status]?.label || order.status;
                        const isVerified = VERIFIED_STATUS_KEYS.has(
                          order.status,
                        );
                        const displayName = maskClientData
                          ? maskCustomerName(order.customerName)
                          : order.customerName;
                        const displayWa = maskClientData
                          ? maskWhatsApp(order.customerWa)
                          : order.customerWa;
                        const addOnCodes = (order.selectedAddOns || [])
                          .map((addon) => addon.sku)
                          .join(', ');

                        return (
                          <tr key={order.orderCode} className="align-top">
                            <td className="py-3 pr-3 font-mono font-semibold whitespace-nowrap text-ink">
                              {order.orderCode}
                            </td>
                            <td className="py-3 pr-3 font-mono whitespace-nowrap text-muted">
                              {formatWibLedgerDate(order.createdAt)}
                            </td>
                            <td className="py-3 pr-3">
                              <span className="block font-medium text-ink">
                                {displayName}
                              </span>
                              <span className="font-mono text-muted">
                                {displayWa}
                              </span>
                            </td>
                            <td className="py-3 pr-3">
                              <span className="block font-medium text-ink">
                                <span className="font-mono text-muted">
                                  {order.sku}
                                </span>{' '}
                                · {order.itemName}
                              </span>
                              {addOnCodes && (
                                <span className="font-mono text-muted">
                                  + {addOnCodes}
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <span
                                className={`font-mono font-semibold ${
                                  isVerified
                                    ? 'text-pine'
                                    : order.status === 'menunggu_verifikasi'
                                      ? 'text-terracotta'
                                      : 'text-muted'
                                }`}
                              >
                                {statusLabel}
                              </span>
                            </td>
                            <td className="py-3 text-right font-mono font-semibold whitespace-nowrap text-ink">
                              {formatIDR(order.totalPrice)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      {paymentScope === 'paid' && (
                        <tr className="border-t-2 border-ink">
                          <td
                            colSpan={5}
                            className="pt-3 pr-3 font-mono text-xs font-bold text-ink"
                          >
                            TOTAL OMZET TERVERIFIKASI (
                            {scopedMetrics.verifiedOrderCount} TRANSAKSI LUNAS)
                          </td>
                          <td className="pt-3 text-right font-mono text-sm font-bold whitespace-nowrap text-pine">
                            {formatIDR(scopedMetrics.verifiedRevenue)}
                          </td>
                        </tr>
                      )}

                      {paymentScope === 'unpaid' && (
                        <tr className="border-t-2 border-ink">
                          <td
                            colSpan={5}
                            className="pt-3 pr-3 font-mono text-xs font-bold text-terracotta"
                          >
                            TOTAL POTENSI TAGIHAN BELUM BAYAR (
                            {scopedMetrics.unpaidOrderCount} TRANSAKSI · BUKAN
                            OMZET)
                          </td>
                          <td className="pt-3 text-right font-mono text-sm font-bold whitespace-nowrap text-terracotta">
                            {formatIDR(scopedMetrics.unpaidPotentialRevenue)}
                          </td>
                        </tr>
                      )}

                      {paymentScope === 'all' && (
                        <>
                          <tr className="border-t-2 border-ink">
                            <td
                              colSpan={5}
                              className="pt-3 pr-3 font-mono text-xs font-bold text-ink"
                            >
                              TOTAL OMZET TERVERIFIKASI (
                              {scopedMetrics.verifiedOrderCount} LUNAS)
                            </td>
                            <td className="pt-3 text-right font-mono text-sm font-bold whitespace-nowrap text-pine">
                              {formatIDR(scopedMetrics.verifiedRevenue)}
                            </td>
                          </tr>
                          <tr>
                            <td
                              colSpan={5}
                              className="pt-1.5 pr-3 font-mono text-xs text-muted"
                            >
                              Potensi Tagihan Belum Bayar (
                              {scopedMetrics.unpaidOrderCount} Belum Verifikasi
                              · Tidak Masuk Omzet)
                            </td>
                            <td className="pt-1.5 text-right font-mono text-xs font-semibold whitespace-nowrap text-muted">
                              {formatIDR(scopedMetrics.unpaidPotentialRevenue)}
                            </td>
                          </tr>
                        </>
                      )}
                    </tfoot>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
