import { useState } from 'react';
import { BRAND_META, formatIDR } from '../data/catalog.js';
import { formatEstimatedCompletionWib } from '../utils/slaTime.js';

function QuoteBreakdown({ quote }) {
  const { baseItem, activeAddOns } = quote;
  const projectedWib = formatEstimatedCompletionWib(quote.slaHours);

  return (
    <div className="space-y-4">
      <div className="space-y-2.5 text-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="font-mono text-xs text-muted">{baseItem.sku}</span>
            <p className="m-0 font-medium text-ink">{baseItem.name}</p>
          </div>
          <span className="shrink-0 font-mono text-sm font-semibold text-ink">
            {formatIDR(quote.basePrice)}
          </span>
        </div>

        {activeAddOns.length > 0 ? (
          <ul className="space-y-2 border-t border-hairline pt-2.5">
            {activeAddOns.map((addon) => (
              <li
                key={addon.sku}
                className="flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <span
                    className={`font-mono font-medium ${
                      addon.isUrgency ? 'text-terracotta' : 'text-muted'
                    }`}
                  >
                    {addon.sku}
                  </span>{' '}
                  <span className="text-ink">{addon.name}</span>
                </div>
                <span
                  className={`shrink-0 font-mono font-semibold ${
                    addon.isUrgency ? 'text-terracotta' : 'text-ink'
                  }`}
                >
                  +{formatIDR(addon.price)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-hairline pt-2.5 text-xs text-muted">
            Belum ada micro add-on dipilih. Harga mengikuti paket dasar.
          </p>
        )}
      </div>

      <dl className="space-y-2 border-t border-hairline pt-3 text-xs">
        <div className="flex items-start justify-between gap-2">
          <dt className="text-muted">Estimasi Selesai</dt>
          <dd className="m-0 text-right">
            <span
              className={`inline-block rounded px-2 py-0.5 font-mono font-semibold ${
                quote.isExpress
                  ? 'bg-terracotta-soft text-terracotta'
                  : 'bg-paper text-ink'
              }`}
            >
              {quote.slaHours} JAM{quote.isExpress ? ' · EXPRESS' : ''}
            </span>
            {projectedWib && (
              <span className="mt-1 block font-mono text-xs text-muted">
                {projectedWib}
              </span>
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">Total Kuota Revisi</dt>
          <dd className="m-0 font-mono font-semibold text-ink">
            {quote.totalRevisions}x
          </dd>
        </div>

        {quote.activeMonths !== null && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Masa Aktif Tautan</dt>
            <dd className="m-0 font-mono font-semibold text-ink">
              {quote.activeMonths} bulan
            </dd>
          </div>
        )}

        {baseItem.hasWatermark && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Watermark Web</dt>
            <dd
              className={`m-0 font-mono font-semibold ${
                quote.hasWatermark ? 'text-muted' : 'text-pine'
              }`}
            >
              {quote.hasWatermark
                ? BRAND_META.defaultWatermarkText
                : 'Tanpa Watermark'}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export default function CheckoutSummary({
  quote,
  formId,
  isSubmitting,
}) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  if (!quote) return null;

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Ringkasan pesanan dan kalkulator harga"
        className="hidden lg:block"
      >
        <div className="sticky top-20 rounded-xl border border-hairline bg-card p-6">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-4">
            <h2 className="font-display text-xl font-bold text-ink">
              Ringkasan Pesanan
            </h2>
            <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
              REAL-TIME
            </span>
          </div>

          <div className="mt-4">
            <QuoteBreakdown quote={quote} />
          </div>

          <div className="mt-5 border-t border-hairline pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-ink">
                Total Tagihan
              </span>
              <span className="font-mono text-2xl font-bold text-ink">
                {formatIDR(quote.totalPrice)}
              </span>
            </div>

            <button
              type="submit"
              form={formId}
              disabled={isSubmitting}
              className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-pine px-4 py-3 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-60"
            >
              {isSubmitting
                ? 'Menyimpan Pesanan...'
                : 'Buat Pesanan & Dapatkan Kode Order'}
            </button>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Kode Order unik (<span className="font-mono text-ink">RHT-</span>) dan instruksi pembayaran muncul segera setelah tombol ditekan.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Bottom Bar (< 1024px) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-card lg:hidden">
        {mobileExpanded && (
          <div className="max-h-[55vh] overflow-y-auto border-b border-hairline bg-card px-4 py-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-display text-base font-bold text-ink">
                Rincian Tagihan &amp; SLA
              </span>
              <button
                type="button"
                onClick={() => setMobileExpanded(false)}
                className="font-mono text-xs font-semibold text-pine"
              >
                Tutup
              </button>
            </div>
            <QuoteBreakdown quote={quote} />
          </div>
        )}

        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted">Total</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-xs font-semibold ${
                  quote.isExpress
                    ? 'bg-terracotta-soft text-terracotta'
                    : 'bg-paper text-muted'
                }`}
              >
                {quote.slaHours} JAM
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-ink">
                {formatIDR(quote.totalPrice)}
              </span>
              <button
                type="button"
                aria-expanded={mobileExpanded}
                onClick={() => setMobileExpanded((prev) => !prev)}
                className="text-xs font-semibold text-pine underline"
              >
                {mobileExpanded ? 'Sembunyikan' : 'Lihat Rincian'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            form={formId}
            disabled={isSubmitting}
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-60"
          >
            {isSubmitting ? 'Menyimpan...' : 'Buat Pesanan'}
          </button>
        </div>
      </div>
    </>
  );
}
