import { Link } from 'react-router-dom';
import { Eye, SlidersHorizontal } from 'lucide-react';
import { BRAND_META, formatIDR } from '../data/catalog.js';
import SkuMiniPreview from './SkuMiniPreview.jsx';

function getSecondaryActionConfig(item) {
  if (item.category === 'akademik') {
    return {
      mode: 'before-after',
      previewSku: item.sku,
      label: 'Before-After',
    };
  }
  if (item.category === 'web-interaktif') {
    return {
      mode: 'live-preview',
      previewSku: item.sku,
      label: 'Live Preview',
    };
  }

  if (item.sku === 'BND-01') {
    return {
      mode: 'before-after',
      previewSku: 'AKD-PPT-02',
      label: 'Before-After',
    };
  }
  if (item.sku === 'BND-02') {
    return {
      mode: 'live-preview',
      previewSku: 'WEB-PRT-01',
      label: 'Live Preview',
    };
  }
  return {
    mode: 'live-preview',
    previewSku: 'WEB-CRD-01',
    label: 'Live Preview',
  };
}

export default function ServiceCard({
  item,
  onOpenBeforeAfter,
  onOpenLivePreview,
}) {
  const secondaryAction = getSecondaryActionConfig(item);
  const isBundle = item.type === 'bundle';

  function handleSecondaryClick() {
    if (secondaryAction.mode === 'before-after') {
      onOpenBeforeAfter(secondaryAction.previewSku, item);
    } else {
      onOpenLivePreview(secondaryAction.previewSku, item);
    }
  }

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-hairline bg-card transition-colors duration-150 hover:border-pine">
      <div>
        <SkuMiniPreview sku={item.sku} />

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
              {item.sku}
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-medium text-muted">
                SLA {item.slaHours} JAM
              </span>
              {item.isBestSeller && (
                <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                  BEST SELLER
                </span>
              )}
              {isBundle && item.savings > 0 && (
                <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                  HEMAT {formatIDR(item.savings)}
                </span>
              )}
            </div>
          </div>

          <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-ink">
            {item.name}
          </h3>

          {item.compositionLabel && (
            <p className="mt-1 font-mono text-xs text-muted">
              Isi paket: {item.compositionLabel}
            </p>
          )}

          <ul className="mt-4 space-y-1.5 text-sm text-muted">
            {item.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pine"
                />
                <span>{spec}</span>
              </li>
            ))}
          </ul>

          {item.hasWatermark && (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Paket dasar menyertakan watermark kecil{' '}
              <span className="font-mono text-ink">
                &ldquo;{BRAND_META.defaultWatermarkText}&rdquo;
              </span>{' '}
              (bisa dihapus via <span className="font-mono text-ink">ADD-WM</span>).
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-hairline px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="block text-xs text-muted">Harga dasar</span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-xl font-semibold text-ink">
                {formatIDR(item.price)}
              </span>
              {item.normalPrice && (
                <span className="font-mono text-xs text-muted line-through">
                  {formatIDR(item.normalPrice)}
                </span>
              )}
            </div>
          </div>
          <span className="font-mono text-xs text-muted">
            + ADD-ON OPSIONAL
          </span>
        </div>

        <div
          className={`mt-4 flex gap-2 ${
            isBundle ? 'flex-col' : 'flex-col sm:flex-row'
          }`}
        >
          <Link
            to={`/checkout?sku=${encodeURIComponent(item.sku)}`}
            className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-pine px-4 py-2.5 text-center text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
          >
            Pilih Paket
          </Link>
          <button
            type="button"
            onClick={handleSecondaryClick}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-hairline bg-card px-4 py-2.5 text-center text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
          >
            {secondaryAction.mode === 'before-after' ? (
              <SlidersHorizontal size={15} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{secondaryAction.label}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
