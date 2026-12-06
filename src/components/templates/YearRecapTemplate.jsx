import MusicToggleButton from './MusicToggleButton.jsx';

function resolveTimelineItems(project) {
  if (Array.isArray(project.timelineItems) && project.timelineItems.length > 0) {
    return project.timelineItems;
  }

  const lines = String(project.messageBody || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  return lines.map((line, index) => ({
    period: `MOMEN 0${index + 1}`,
    title: line.slice(0, 60),
    note: line.length > 60 ? line : '',
  }));
}

export default function YearRecapTemplate({ project, recipientName }) {
  const timeline = resolveTimelineItems(project);

  return (
    <article className="mx-auto w-full max-w-3xl rounded-xl border border-hairline bg-card">
      {/* Header Personal */}
      <header className="border-b border-hairline px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs font-semibold text-terracotta">
            {recipientName
              ? `REKAP 2026 UNTUK ${recipientName.toUpperCase()}`
              : 'REKAP PERJALANAN 2026'}
          </span>
          <MusicToggleButton
            musicUrl={project.musicUrl}
            musicLabel={project.musicLabel}
          />
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
          {project.title}
        </h1>

        {project.subtitle && (
          <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-muted">
            {project.subtitle}
          </p>
        )}
      </header>

      {/* Timeline Kronologis 2026 */}
      {timeline.length > 0 && (
        <section className="px-5 py-7 sm:px-8">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">
              Linimasa Kenangan
            </h2>
            <span className="font-mono text-xs text-muted">
              {timeline.length} BABAK
            </span>
          </div>

          <ol className="relative ml-2 space-y-6 border-l border-hairline pl-6">
            {timeline.map((item, index) => (
              <li key={`${item.period}-${index}`} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[29px] h-2.5 w-2.5 rounded-full border border-pine bg-card"
                />
                <span className="block font-mono text-xs font-semibold text-pine">
                  {item.period}
                </span>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                {item.note && (
                  <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-muted">
                    {item.note}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Galeri Foto */}
      {project.photoUrls.length > 0 && (
        <section className="border-t border-hairline px-5 py-7 sm:px-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">
              Galeri Pilihan
            </h2>
            <span className="font-mono text-xs text-muted">
              {project.photoUrls.length} FOTO
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {project.photoUrls.map((src, index) => (
              <figure
                key={`${src.slice(0, 32)}-${index}`}
                className="m-0 overflow-hidden rounded-lg border border-hairline bg-paper"
              >
                <img
                  src={src}
                  alt={`Galeri rekap ${index + 1}`}
                  className="h-44 w-full object-cover"
                />
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Penutup Pesan */}
      {(project.messageBody || project.senderName) && (
        <section className="border-t border-hairline px-5 py-7 sm:px-8">
          <h2 className="font-display text-lg font-bold text-ink">
            Catatan Penutup
          </h2>
          {project.messageBody && (
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">
              {project.messageBody}
            </p>
          )}
          {project.senderName && (
            <p className="mt-4 font-mono text-xs font-semibold text-ink">
              — {project.senderName}
            </p>
          )}
        </section>
      )}
    </article>
  );
}
