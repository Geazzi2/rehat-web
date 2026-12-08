import { BRAND_META, formatIDR } from '../data/catalog.js';
import { ORDER_STATUSES } from '../services/orderStore.js';

function formatDateTimeId(isoString) {
  if (!isoString) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function DigitalReceipt({ order }) {
  const statusMeta =
    ORDER_STATUSES[order.status] ?? ORDER_STATUSES.menunggu_pembayaran;

  const isWebOrder =
    order.category === 'web-interaktif' ||
    order.sku === 'BND-02' ||
    order.sku === 'BND-03';

  return (
    <section
      aria-label="Nota Digital Resmi REHAT"
      className="print-receipt rounded-xl border border-hairline bg-card p-5 sm:p-8"
    >
      {/* Header Studio Cetak */}
      <div className="flex flex-col gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold tracking-tight text-ink">
              {BRAND_META.name}
            </span>
            <span className="text-xs text-muted">{BRAND_META.fullName}</span>
          </div>
          <p className="mt-1 text-xs text-muted">{BRAND_META.tagline}</p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="rounded border border-hairline bg-paper px-2.5 py-0.5 font-mono text-xs font-semibold text-ink">
            NOTA DIGITAL RESMI
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-lg border border-hairline bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 6V2.5H12V6M4 11.5H2.5V7.5C2.5 6.95 2.95 6.5 3.5 6.5H12.5C13.05 6.5 13.5 6.95 13.5 7.5V11.5H12M4 9.5H12V13.5H4V9.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Cetak / Simpan Nota PDF
          </button>
        </div>
      </div>

      {/* Metadata Order & Pemesan */}
      <div className="grid grid-cols-1 gap-5 border-b border-hairline py-5 sm:grid-cols-2">
        <dl className="space-y-2 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Kode Order</dt>
            <dd className="m-0 font-mono font-semibold text-ink">
              {order.orderCode}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Tanggal &amp; Waktu</dt>
            <dd className="m-0 font-mono text-ink">
              {formatDateTimeId(order.createdAt)} WIB
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Status Pesanan</dt>
            <dd className="m-0 font-mono font-semibold text-pine">
              {statusMeta.label}
            </dd>
          </div>
          {order.completedAt && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Selesai Pada</dt>
              <dd className="m-0 font-mono text-ink">
                {formatDateTimeId(order.completedAt)} WIB
              </dd>
            </div>
          )}
        </dl>

        <dl className="space-y-2 border-t border-hairline pt-4 text-xs sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Nama Pemesan</dt>
            <dd className="m-0 text-right font-semibold text-ink">
              {order.customerName}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Nomor WhatsApp</dt>
            <dd className="m-0 font-mono text-ink">{order.customerWa}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Estimasi SLA</dt>
            <dd className="m-0 font-mono font-semibold text-ink">
              {order.finalSlaHours} JAM{order.isExpress ? ' (EXPRESS)' : ''}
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

      {/* Rincian Item & Add-On */}
      <div className="py-5">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-xs text-muted">
          <span>RINCIAN LAYANAN &amp; ADD-ON</span>
          <span>NOMINAL</span>
        </div>

        <ul className="divide-y divide-hairline">
          <li className="flex items-start justify-between gap-4 py-3 text-sm">
            <div className="min-w-0">
              <span className="font-mono text-xs text-muted">{order.sku}</span>
              <p className="m-0 font-semibold text-ink">{order.itemName}</p>
              <p className="mt-0.5 text-xs text-muted">
                Paket dasar
                {order.activeMonths !== null
                  ? ` · Aktif ${order.activeMonths} bulan`
                  : ''}
                {isWebOrder
                  ? ` · ${
                      order.hasWatermark
                        ? `Watermark "${BRAND_META.defaultWatermarkText}"`
                        : 'Tanpa Watermark'
                    }`
                  : ''}
              </p>
            </div>
            <span className="shrink-0 font-mono font-semibold text-ink">
              {formatIDR(order.basePrice)}
            </span>
          </li>

          {order.selectedAddOns.map((addon) => (
            <li
              key={addon.sku}
              className="flex items-start justify-between gap-4 py-2.5 text-sm"
            >
              <div className="min-w-0">
                <span className="font-mono text-xs text-muted">{addon.sku}</span>{' '}
                <span className="text-ink">{addon.name}</span>
              </div>
              <span className="shrink-0 font-mono font-medium text-ink">
                +{formatIDR(addon.price)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-ink pt-4">
          <span className="font-display text-base font-bold text-ink">
            Total Tagihan
          </span>
          <span className="font-mono text-2xl font-bold text-ink">
            {formatIDR(order.totalPrice)}
          </span>
        </div>
      </div>

      {/* Catatan Kaki Nota */}
      <div className="border-t border-hairline pt-4 text-xs leading-relaxed text-muted">
        <p className="m-0">
          Nota ini diterbitkan secara elektronik oleh {BRAND_META.name} ({BRAND_META.fullName}) sebagai bukti rincian pesanan, ruang lingkup, dan estimasi SLA.
        </p>
      </div>
    </section>
  );
}
