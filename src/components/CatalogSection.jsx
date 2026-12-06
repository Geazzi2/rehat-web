import { BRAND_META, BUNDLES, SERVICES } from '../data/catalog.js';
import ServiceCard from './ServiceCard.jsx';

const TABS = [
  {
    id: 'akademik',
    label: 'Akademik & Karier',
    count: SERVICES.filter((item) => item.category === 'akademik').length,
    summary:
      'Perapihan dokumen, dek presentasi, dan CV ATS dengan batas halaman/slide serta SLA transparan.',
  },
  {
    id: 'web-interaktif',
    label: 'Web Interaktif',
    count: SERVICES.filter((item) => item.category === 'web-interaktif').length,
    summary: `Halaman web ringan siap bagikan di tautan /p/:slug. Paket dasar menyertakan watermark kecil "${BRAND_META.defaultWatermarkText}" yang bisa dihapus melalui add-on ADD-WM (+Rp5.000).`,
  },
  {
    id: 'bundling',
    label: 'Paket Bundling',
    count: BUNDLES.length,
    summary:
      'Kombinasi layanan populer dengan harga lebih hemat dibanding pemesanan terpisah.',
  },
];

export default function CatalogSection({
  activeTab,
  onSelectTab,
  onOpenBeforeAfter,
  onOpenLivePreview,
}) {
  const currentTab = TABS.find((tab) => tab.id === activeTab) ?? TABS[0];

  const items =
    activeTab === 'bundling'
      ? BUNDLES
      : SERVICES.filter((item) => item.category === activeTab);

  return (
    <section
      id="katalog"
      className="scroll-mt-20 border-b border-hairline bg-paper"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Katalog Layanan &amp; Bundling
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-muted">
              {currentTab.summary}
            </p>
          </div>
          <span className="font-mono text-xs text-muted">
            HARGA DASAR · ADD-ON DI CHECKOUT
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Kategori layanan REHAT"
          className="mt-7 flex flex-wrap gap-2 border-b border-hairline"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition-colors duration-150 sm:px-4 ${
                  isActive
                    ? 'border-pine text-pine'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-xs ${
                    isActive
                      ? 'bg-pine text-card'
                      : 'border border-hairline bg-card text-muted'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`panel-${currentTab.id}`}
          aria-labelledby={`tab-${currentTab.id}`}
          className={`mt-7 grid grid-cols-1 gap-5 ${
            activeTab === 'bundling'
              ? 'md:grid-cols-2 lg:grid-cols-3'
              : 'md:grid-cols-2'
          }`}
        >
          {items.map((item) => (
            <ServiceCard
              key={item.sku}
              item={item}
              onOpenBeforeAfter={onOpenBeforeAfter}
              onOpenLivePreview={onOpenLivePreview}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
