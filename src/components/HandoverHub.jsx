import { Link } from 'react-router-dom';
import GuestQrGenerator from './GuestQrGenerator.jsx';

function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function HandoverHub({ order }) {
  const isHandoverReady =
    order.status === 'preview_revisi' || order.status === 'selesai';

  if (!isHandoverReady) return null;

  const hasQrAddOn = order.selectedAddOns.some(
    (addon) => addon.sku === 'ADD-QRG',
  );
  const deliverableHref = normalizeExternalUrl(order.deliverableUrl);
  const hasDeliverable = Boolean(deliverableHref);
  const hasWebSlug = Boolean(order.webSlug);

  return (
    <section
      aria-label="Digital Handover Hub"
      className="no-print rounded-xl border border-hairline bg-card"
    >
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Digital Handover Hub
            </h2>
            <p className="mt-1 text-xs text-muted">
              {order.status === 'selesai'
                ? 'Pesanan selesai. Unduh hasil akhir atau buka halaman web Anda melalui tautan di bawah ini.'
                : 'Tahap preview & revisi aktif. Periksa hasil sementara dan sampaikan catatan bila ada penyesuaian.'}
            </p>
          </div>
          <span className="rounded border border-hairline bg-paper px-2.5 py-0.5 font-mono text-xs font-semibold text-pine">
            {order.status === 'selesai' ? 'SIAP SERAH TERIMA' : 'TAHAP PREVIEW'}
          </span>
        </div>

        {order.adminNotes && (
          <div className="mt-4 border-t border-hairline pt-4">
            <span className="block font-mono text-xs font-medium text-muted">
              CATATAN TIM REHAT
            </span>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {order.adminNotes}
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
          {hasDeliverable && (
            <a
              href={deliverableHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              Unduh / Buka Hasil File
            </a>
          )}

          {hasWebSlug && (
            <Link
              to={`/p/${order.webSlug}`}
              className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold no-underline transition-colors duration-150 ${
                hasDeliverable
                  ? 'border border-hairline bg-card text-ink hover:border-ink'
                  : 'bg-pine text-card hover:bg-pine-hover'
              }`}
            >
              Buka Halaman Web (/p/{order.webSlug})
            </Link>
          )}

          {!hasDeliverable && !hasWebSlug && (
            <p className="m-0 text-sm text-muted">
              Tautan berkas akhir atau halaman web sedang disiapkan oleh tim studio REHAT.
            </p>
          )}
        </div>
      </div>

      {hasQrAddOn && <GuestQrGenerator order={order} />}
    </section>
  );
}
