function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildDirectWhatsAppUrl(number, name) {
  const digits = String(number || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const text = `Halo ${name || ''}, saya melihat profil Micro-Web Portfolio Anda dan ingin berdiskusi lebih lanjut.`.trim();
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export default function MicroPortfolioTemplate({ project, recipientName }) {
  const waUrl = buildDirectWhatsAppUrl(project.whatsappNumber, project.title);

  return (
    <article className="mx-auto w-full max-w-2xl rounded-xl border border-hairline bg-card">
      {/* Sapaan Personal Perekrut (Opsional saat ?to=Nama ada) */}
      {recipientName && (
        <div className="border-b border-hairline bg-paper px-5 py-3.5 text-sm font-semibold text-pine sm:px-8">
          Halo, {recipientName} — terima kasih sudah berkunjung.
        </div>
      )}

      {/* Profil Profesional */}
      <header className="px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
            {project.title}
          </h1>
          {project.eventLocation && (
            <span className="font-mono text-xs text-muted">
              {project.eventLocation}
            </span>
          )}
        </div>

        {project.subtitle && (
          <p className="mt-2 text-base font-medium text-ink">
            {project.subtitle}
          </p>
        )}

        {project.messageBody && (
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
            {project.messageBody}
          </p>
        )}

        {waUrl && (
          <div className="mt-6">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              Hubungi via WhatsApp
            </a>
          </div>
        )}
      </header>

      {/* Daftar Proyek & Tautan */}
      {project.links.length > 0 && (
        <section className="border-t border-hairline px-5 py-6 sm:px-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">
              Tautan &amp; Portofolio
            </h2>
            <span className="font-mono text-xs text-muted">
              {project.links.length} TAUTAN
            </span>
          </div>

          <ul className="divide-y divide-hairline border-t border-hairline">
            {project.links.map((item, index) => {
              const safeHref = normalizeExternalUrl(item.url);
              return (
                <li key={`${item.label}-${index}`}>
                  {safeHref ? (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 py-3.5 text-sm font-medium text-ink no-underline transition-colors duration-150 hover:text-pine"
                    >
                      <span className="min-w-0">
                        <span className="mr-2 font-mono text-xs text-muted">
                          0{index + 1}
                        </span>
                        {item.label}
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold text-pine">
                        BUKA →
                      </span>
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-3 py-3.5 text-sm font-medium text-muted">
                      <span className="min-w-0">
                        <span className="mr-2 font-mono text-xs text-muted">
                          0{index + 1}
                        </span>
                        {item.label}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted">
                        TIDAK AKTIF
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </article>
  );
}
