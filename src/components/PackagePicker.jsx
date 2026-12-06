import { BUNDLES, SERVICES, formatIDR } from '../data/catalog.js';

const PACKAGE_GROUPS = [
  {
    id: 'akademik',
    label: 'Akademik & Karier',
    items: SERVICES.filter((item) => item.category === 'akademik'),
  },
  {
    id: 'web-interaktif',
    label: 'Web Interaktif & Momen Spesial',
    items: SERVICES.filter((item) => item.category === 'web-interaktif'),
  },
  {
    id: 'bundling',
    label: 'Paket Bundling',
    items: BUNDLES,
  },
];

export default function PackagePicker({
  selectedSku,
  onSelectSku,
  onClose,
  showCloseButton = false,
}) {
  return (
    <section
      aria-label="Pilih paket layanan"
      className="rounded-xl border border-hairline bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">
            Pilih Paket Layanan
          </h2>
          <p className="mt-1 text-sm text-muted">
            Pilih salah satu SKU atau paket bundling untuk mulai menghitung add-on dan estimasi SLA.
          </p>
        </div>

        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-hairline bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
          >
            Batal Ganti
          </button>
        )}
      </div>

      <div className="divide-y divide-hairline">
        {PACKAGE_GROUPS.map((group) => (
          <div key={group.id} className="px-5 py-5 sm:px-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-ink">
                {group.label}
              </h3>
              <span className="font-mono text-xs text-muted">
                {group.items.length} SKU
              </span>
            </div>

            <div className="divide-y divide-hairline border-t border-hairline">
              {group.items.map((item) => {
                const isSelected = item.sku === selectedSku;
                return (
                  <button
                    key={item.sku}
                    type="button"
                    onClick={() => onSelectSku(item.sku)}
                    className={`flex w-full flex-col gap-2 py-3.5 text-left transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between sm:px-3 ${
                      isSelected
                        ? 'bg-paper text-pine'
                        : 'hover:bg-paper/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
                          {item.sku}
                        </span>
                        <span className="font-mono text-xs text-muted">
                          SLA {item.slaHours} JAM
                        </span>
                        {item.isBestSeller && (
                          <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                            BEST SELLER
                          </span>
                        )}
                        {item.savings > 0 && (
                          <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                            HEMAT {formatIDR(item.savings)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 font-display text-base font-semibold text-ink">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.specs.join(' · ')}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <span className="font-mono text-base font-semibold text-ink">
                        {formatIDR(item.price)}
                      </span>
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isSelected ? 'text-pine' : 'text-muted'
                        }`}
                      >
                        {isSelected ? 'TERPILIH' : 'PILIH →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
