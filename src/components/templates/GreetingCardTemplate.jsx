import { useState } from 'react';
import MusicToggleButton from './MusicToggleButton.jsx';

export default function GreetingCardTemplate({ project, recipientName }) {
  const [isOpened, setIsOpened] = useState(false);

  const displayRecipient = recipientName || 'Sahabat Terbaik';
  const paragraphs = String(project.messageBody || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto w-full max-w-2xl rounded-xl border border-hairline bg-card">
      {/* Baris Utilitas Atas */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-8">
        <span className="font-mono text-xs font-medium text-muted">
          UNTUK: <strong className="text-ink">{displayRecipient}</strong>
        </span>
        <MusicToggleButton
          musicUrl={project.musicUrl}
          musicLabel={project.musicLabel}
        />
      </div>

      {!isOpened ? (
        /* Tahap Sampul Kartu */
        <div className="px-5 py-12 text-center sm:px-10 sm:py-16">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
            Ada kartu ucapan untuk {displayRecipient}.
          </h1>

          {project.subtitle && (
            <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-muted">
              {project.subtitle}
            </p>
          )}

          {project.senderName && (
            <p className="mt-5 font-mono text-xs text-muted">
              DARI: <span className="text-ink">{project.senderName}</span>
            </p>
          )}

          <div className="mt-8">
            <button
              type="button"
              onClick={() => setIsOpened(true)}
              className="inline-flex items-center justify-center rounded-lg bg-pine px-6 py-3 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
            >
              Buka Kartu Ucapan
            </button>
          </div>
        </div>
      ) : (
        /* Tahap Isi Surat Editorial + Galeri Foto */
        <div>
          <div className="px-5 py-8 sm:px-8 sm:py-10">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
              {project.title}
            </h1>

            <p className="mt-3 font-mono text-xs font-semibold text-terracotta">
              Halo, {displayRecipient}
            </p>

            <div className="mt-5 space-y-4 text-base leading-relaxed text-ink">
              {paragraphs.map((text, idx) => (
                <p key={idx} className="m-0 max-w-[60ch]">
                  {text}
                </p>
              ))}
            </div>

            {project.senderName && (
              <div className="mt-8 border-t border-hairline pt-4">
                <span className="block font-mono text-xs text-muted">
                  SALAM HANGAT
                </span>
                <p className="mt-1 font-display text-lg font-semibold text-ink">
                  {project.senderName}
                </p>
              </div>
            )}
          </div>

          {project.photoUrls.length > 0 && (
            <div className="border-t border-hairline px-5 py-6 sm:px-8">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-ink">
                  Galeri Momen
                </h2>
                <span className="font-mono text-xs text-muted">
                  {project.photoUrls.length} FOTO
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {project.photoUrls.map((src, index) => (
                  <figure
                    key={`${src.slice(0, 32)}-${index}`}
                    className="m-0 overflow-hidden rounded-lg border border-hairline bg-paper"
                  >
                    <img
                      src={src}
                      alt={`Momen ${index + 1} untuk ${displayRecipient}`}
                      className="h-40 w-full object-cover sm:h-32"
                    />
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end border-t border-hairline px-5 py-3.5 sm:px-8">
            <button
              type="button"
              onClick={() => setIsOpened(false)}
              className="text-xs font-semibold text-muted underline transition-colors duration-150 hover:text-ink"
            >
              Tutup Sampul Kartu
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
