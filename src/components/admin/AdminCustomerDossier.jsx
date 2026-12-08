import { BRAND_META, formatIDR } from '../../data/catalog.js';
import { ORDER_STATUSES } from '../../services/orderStore.js';
import {
  VERIFIED_STATUS_KEYS,
  maskCustomerName,
  maskWhatsApp,
} from '../../utils/adminAnalytics.js';

function formatWibDateTime(isoString) {
  if (!isoString) return '-';
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoString));
    return `${formatted} WIB`;
  } catch {
    return String(isoString);
  }
}

function normalizeExternalHref(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function resolveDossierStatusBadge(status) {
  const label = (ORDER_STATUSES[status]?.label || status || '').toUpperCase();
  if (VERIFIED_STATUS_KEYS.has(status)) {
    return {
      text: `LUNAS · ${label}`,
      className: 'border border-pine bg-paper text-pine',
    };
  }
  if (status === 'menunggu_verifikasi') {
    return {
      text: 'MENUNGGU VERIFIKASI',
      className: 'bg-terracotta-soft text-terracotta',
    };
  }
  return {
    text: 'BELUM BAYAR',
    className: 'border border-hairline bg-paper text-muted',
  };
}

export default function AdminCustomerDossier({
  orders = [],
  metrics,
  scopeLabel,
  maskClientData = true,
  includePaymentProofs = true,
  supabaseLive = false,
  printedAtLabel = '-',
}) {
  return (
    <div className="space-y-6">
      {/* 1. Kop Lampiran Resmi */}
      <section
        aria-label="Kop lampiran data pelanggan resmi"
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
              LAMPIRAN DATA PELANGGAN &amp; BUKTI TRANSAKSI NYATA
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Dokumentasi rinci per transaksi mencakup identitas pemesan, spesifikasi paket/add-on, brief kebutuhan, bukti pembayaran, dan catatan serah terima.
            </p>
          </div>

          <dl className="m-0 space-y-1.5 font-mono text-xs sm:text-right">
            <div>
              <dt className="inline text-muted">CAKUPAN DATA: </dt>
              <dd className="m-0 inline font-semibold text-ink">
                {scopeLabel}
              </dd>
            </div>
            <div>
              <dt className="inline text-muted">PERIODE DATA: </dt>
              <dd className="m-0 inline font-semibold text-ink">
                {metrics.dateRangeLabel}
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

        {/* Strip Ringkasan 3 Kolom */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 print:grid-cols-3">
          <div className="border-b border-hairline pb-3 sm:border-r sm:border-b-0 sm:pr-4 sm:pb-0 print:border-r print:border-b-0 print:pr-4 print:pb-0">
            <span className="block font-mono text-xs text-muted">
              JUMLAH TRANSAKSI TERLAMPIR
            </span>
            <p className="mt-1.5 mb-0 font-mono text-xl font-bold text-ink">
              {orders.length} Pesanan
            </p>
            <span className="font-mono text-xs text-muted">
              {metrics.verifiedOrderCount} lunas · {metrics.unpaidOrderCount}{' '}
              belum bayar/verifikasi
            </span>
          </div>

          <div className="border-b border-hairline pb-3 sm:border-r sm:border-b-0 sm:pr-4 sm:pb-0 print:border-r print:border-b-0 print:pr-4 print:pb-0">
            <span className="block font-mono text-xs text-muted">
              OMZET TERVERIFIKASI (LUNAS)
            </span>
            <p className="mt-1.5 mb-0 font-mono text-xl font-bold text-pine">
              {formatIDR(metrics.verifiedRevenue)}
            </p>
            <span className="font-mono text-xs text-muted">
              Dasar: {formatIDR(metrics.totalBaseRevenue)} · Add-On:{' '}
              {formatIDR(metrics.totalAddOnRevenue)}
            </span>
          </div>

          <div>
            <span className="block font-mono text-xs text-muted">
              TAGIHAN BELUM BAYAR (TIDAK MASUK OMZET)
            </span>
            <p className="mt-1.5 mb-0 font-mono text-xl font-bold text-ink">
              {formatIDR(metrics.unpaidPotentialRevenue)}
            </p>
            <span className="font-mono text-xs text-muted">
              {metrics.unpaidOrderCount} pesanan belum terverifikasi
            </span>
          </div>
        </div>
      </section>

      {/* 2. Daftar Blok Profil Transaksi Pelanggan */}
      {orders.length === 0 ? (
        <section className="print-section rounded-xl border border-hairline bg-card p-6 text-sm text-muted">
          Tidak ada data transaksi pada filter status pembayaran ini. Ubah filter status pembayaran di atas untuk menampilkan lampiran pelanggan.
        </section>
      ) : (
        <div className="space-y-5">
          {orders.map((order, index) => {
            const seqNumber = String(index + 1).padStart(2, '0');
            const badge = resolveDossierStatusBadge(order.status);
            const displayName = maskClientData
              ? maskCustomerName(order.customerName)
              : order.customerName;
            const displayWa = maskClientData
              ? maskWhatsApp(order.customerWa)
              : order.customerWa;
            const assetHref = normalizeExternalHref(order.assetLink);
            const deliverableHref = normalizeExternalHref(order.deliverableUrl);
            const clientUpdates = Array.isArray(order.clientUpdates)
              ? order.clientUpdates
              : [];
            const latestUpdate = clientUpdates[0] || null;
            const addOns = Array.isArray(order.selectedAddOns)
              ? order.selectedAddOns
              : [];

            return (
              <article
                key={order.orderCode}
                aria-label={`Profil transaksi ${order.orderCode}`}
                className="print-section rounded-xl border border-hairline bg-card p-5 sm:p-6"
              >
                {/* Header Transaksi */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-muted">
                      #{seqNumber}
                    </span>
                    <span className="font-mono text-sm font-bold text-ink">
                      {order.orderCode}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-xs font-semibold print-color-exact ${badge.className}`}
                    >
                      {badge.text}
                    </span>
                  </div>

                  <div className="space-y-0.5 font-mono text-xs text-muted sm:text-right">
                    <span className="block">
                      Order: {formatWibDateTime(order.createdAt)}
                    </span>
                    {order.completedAt && (
                      <span className="block text-pine">
                        Selesai: {formatWibDateTime(order.completedAt)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Grid 2 Kolom: Data Pelanggan & Rincian Paket */}
                <div className="mt-4 grid grid-cols-1 gap-5 border-t border-hairline pt-4 sm:grid-cols-2 print:grid-cols-2">
                  <div>
                    <span className="block font-mono text-xs font-semibold text-muted">
                      DATA PELANGGAN
                    </span>
                    <dl className="mt-2.5 space-y-1.5 text-xs">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Nama Pemesan</dt>
                        <dd className="m-0 text-right font-semibold text-ink">
                          {displayName}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Nomor WhatsApp</dt>
                        <dd className="m-0 font-mono text-ink">{displayWa}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Estimasi SLA</dt>
                        <dd className="m-0 font-mono font-semibold text-ink">
                          {order.finalSlaHours} JAM
                          {order.isExpress ? ' (EXPRESS)' : ''}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Kuota Revisi</dt>
                        <dd className="m-0 font-mono font-semibold text-ink">
                          {order.totalRevisions}x
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="border-t border-hairline pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5 print:border-t-0 print:border-l print:pt-0 print:pl-5">
                    <span className="block font-mono text-xs font-semibold text-muted">
                      RINCIAN PAKET &amp; NOMINAL
                    </span>
                    <ul className="mt-2.5 space-y-1.5 text-xs">
                      <li className="flex items-baseline justify-between gap-2">
                        <span className="text-ink">
                          <span className="font-mono text-muted">
                            {order.sku}
                          </span>{' '}
                          · {order.itemName}
                        </span>
                        <span className="shrink-0 font-mono font-semibold text-ink">
                          {formatIDR(order.basePrice)}
                        </span>
                      </li>
                      {addOns.map((addon) => (
                        <li
                          key={addon.sku}
                          className="flex items-baseline justify-between gap-2"
                        >
                          <span className="text-muted">
                            + <span className="font-mono">{addon.sku}</span>{' '}
                            {addon.name}
                          </span>
                          <span className="shrink-0 font-mono text-ink">
                            +{formatIDR(addon.price)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-hairline pt-2.5">
                      <span className="font-mono text-xs font-semibold text-ink">
                        TOTAL TAGIHAN
                      </span>
                      <span className="font-mono text-sm font-bold text-ink">
                        {formatIDR(order.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Brief Kebutuhan Klien */}
                <div className="mt-4 border-t border-hairline pt-4">
                  <span className="block font-mono text-xs font-semibold text-muted">
                    BRIEF KEBUTUHAN KLIEN
                  </span>
                  <p className="mt-1.5 mb-0 whitespace-pre-wrap text-xs leading-relaxed text-ink">
                    {order.briefText || '-'}
                  </p>

                  {(assetHref ||
                    order.webRecipientName ||
                    order.webEventTitle) && (
                    <dl className="mt-2.5 space-y-1 text-xs">
                      {assetHref && (
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-mono text-muted">
                            Tautan Materi:
                          </dt>
                          <dd className="m-0 break-all">
                            <a
                              href={assetHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-pine underline"
                            >
                              {assetHref}
                            </a>
                          </dd>
                        </div>
                      )}
                      {order.webRecipientName && (
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-mono text-muted">
                            Penerima Web:
                          </dt>
                          <dd className="m-0 font-medium text-ink">
                            {order.webRecipientName}
                          </dd>
                        </div>
                      )}
                      {order.webEventTitle && (
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-mono text-muted">
                            Judul / Tema Web:
                          </dt>
                          <dd className="m-0 font-medium text-ink">
                            {order.webEventTitle}
                          </dd>
                        </div>
                      )}
                    </dl>
                  )}
                </div>

                {/* Grid 2 Kolom: Bukti Pembayaran & Serah Terima / Interaksi */}
                <div className="mt-4 grid grid-cols-1 gap-5 border-t border-hairline pt-4 sm:grid-cols-2 print:grid-cols-2">
                  <div>
                    <span className="block font-mono text-xs font-semibold text-muted">
                      BUKTI PEMBAYARAN
                    </span>
                    {!order.paymentProofDataUrl ? (
                      <p className="mt-1.5 mb-0 text-xs text-muted">
                        Belum ada bukti transfer yang diunggah.
                      </p>
                    ) : !includePaymentProofs ? (
                      <p className="mt-1.5 mb-0 text-xs text-muted">
                        File tercatat ({order.attachmentName || 'bukti-transfer'}), gambar disembunyikan oleh pengaturan cetak.
                      </p>
                    ) : (
                      <div className="mt-2">
                        <p className="m-0 font-mono text-xs text-ink">
                          File: {order.attachmentName || 'bukti-transfer'}
                        </p>
                        <img
                          src={order.paymentProofDataUrl}
                          alt={`Bukti transfer ${order.orderCode}`}
                          className="print-dossier-proof mt-2 max-h-52 w-auto rounded border border-hairline bg-paper object-contain"
                        />
                      </div>
                    )}
                  </div>

                  <div className="border-t border-hairline pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5 print:border-t-0 print:border-l print:pt-0 print:pl-5">
                    <span className="block font-mono text-xs font-semibold text-muted">
                      SERAH TERIMA &amp; INTERAKSI
                    </span>
                    <div className="mt-2 space-y-2 text-xs">
                      {deliverableHref && (
                        <div>
                          <span className="block font-mono text-muted">
                            Tautan Hasil File:
                          </span>
                          <a
                            href={deliverableHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-all font-mono text-pine underline"
                          >
                            {deliverableHref}
                          </a>
                        </div>
                      )}

                      {order.webSlug && (
                        <div>
                          <span className="font-mono text-muted">
                            Halaman Web:{' '}
                          </span>
                          <span className="font-mono font-semibold text-pine">
                            /p/{order.webSlug}
                          </span>
                        </div>
                      )}

                      {order.adminNotes && (
                        <div>
                          <span className="block font-mono text-muted">
                            Catatan Tim REHAT:
                          </span>
                          <p className="m-0 whitespace-pre-wrap leading-relaxed text-ink">
                            {order.adminNotes}
                          </p>
                        </div>
                      )}

                      <div>
                        <span className="block font-mono text-muted">
                          Materi Susulan / Revisi Klien:{' '}
                          <strong className="text-ink">
                            {clientUpdates.length} kiriman
                          </strong>
                        </span>
                        {latestUpdate && (
                          <div className="mt-1 space-y-0.5 text-ink">
                            {latestUpdate.note && (
                              <p className="m-0 whitespace-pre-wrap leading-relaxed">
                                Terbaru: &ldquo;{latestUpdate.note}&rdquo;
                              </p>
                            )}
                            {latestUpdate.fileName && (
                              <span className="block font-mono text-muted">
                                Lampiran: {latestUpdate.fileName}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {!deliverableHref &&
                        !order.webSlug &&
                        !order.adminNotes &&
                        clientUpdates.length === 0 && (
                          <p className="m-0 text-muted">
                            Belum ada catatan serah terima atau kiriman susulan.
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 3. Baris Rekap Penutup Lampiran */}
      <section
        aria-label="Rekap penutup lampiran pelanggan"
        className="print-section rounded-xl border border-hairline bg-card p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <span className="block font-mono text-xs font-semibold text-muted">
              REKAP PENUTUP LAMPIRAN
            </span>
            <p className="mt-1 mb-0 text-xs leading-relaxed text-muted">
              Seluruh profil pelanggan, rincian paket, dan bukti pembayaran di atas bersumber langsung dari database sistem operasional{' '}
              <strong className="text-ink">
                {BRAND_META.name} ({BRAND_META.fullName})
              </strong>{' '}
              tanpa data fiktif.
            </p>
          </div>
          <div className="shrink-0 font-mono text-xs sm:text-right">
            <span className="block text-muted">
              TERLAMPIR: <strong className="text-ink">{orders.length} TRANSAKSI</strong>
            </span>
            <span className="mt-0.5 block text-pine">
              OMZET LUNAS:{' '}
              <strong>{formatIDR(metrics.verifiedRevenue)}</strong>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
