import { useEffect, useState } from 'react';
import {
  addRsvpEntry,
  listRsvpBySlug,
} from '../../services/webProjectStore.js';
import MusicToggleButton from './MusicToggleButton.jsx';

function computeRemaining(targetIso) {
  if (!targetIso) return null;
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) return null;

  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { isPast: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { isPast: false, days, hours, minutes, seconds };
}

function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function formatEventDateId(iso) {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatEntryDateId(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function padTwo(value) {
  return String(value).padStart(2, '0');
}

export default function MiniInvitationTemplate({ project, recipientName }) {
  const [countdown, setCountdown] = useState(() =>
    computeRemaining(project.eventDateIso),
  );
  const [rsvpList, setRsvpList] = useState([]);
  const [guestName, setGuestName] = useState(recipientName || '');
  const [attendance, setAttendance] = useState('hadir');
  const [message, setMessage] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const [rsvpSuccess, setRsvpSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (recipientName) {
      setGuestName(recipientName);
    }
  }, [recipientName]);

  useEffect(() => {
    setCountdown(computeRemaining(project.eventDateIso));
    if (!project.eventDateIso) return undefined;

    const timer = window.setInterval(() => {
      setCountdown(computeRemaining(project.eventDateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [project.eventDateIso]);

  useEffect(() => {
    let active = true;
    if (!project.enableRsvp) return undefined;

    listRsvpBySlug(project.slug)
      .then((entries) => {
        if (!active) return;
        setRsvpList(entries);
      })
      .catch(() => {
        if (!active) return;
        setRsvpList([]);
      });

    return () => {
      active = false;
    };
  }, [project.slug, project.enableRsvp]);

  async function handleRsvpSubmit(event) {
    event.preventDefault();
    setRsvpError('');
    setRsvpSuccess(false);
    setIsSubmitting(true);

    try {
      const created = await addRsvpEntry(project.slug, {
        guestName,
        attendance,
        message,
      });
      setRsvpList((prev) => [created, ...prev]);
      setMessage('');
      setRsvpSuccess(true);
    } catch (err) {
      setRsvpError(err.message || 'Gagal mengirim konfirmasi kehadiran.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <article className="mx-auto w-full max-w-2xl rounded-xl border border-hairline bg-card">
      {/* Header Undangan & Musik */}
      <header className="border-b border-hairline px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs font-medium text-muted">
            KEPADA YTH.{' '}
            <strong className="text-ink">
              {recipientName || 'Bapak/Ibu/Saudara/i'}
            </strong>
          </span>
          <MusicToggleButton
            musicUrl={project.musicUrl}
            musicLabel={project.musicLabel}
          />
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
          {project.title}
        </h1>

        {project.messageBody && (
          <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-muted">
            {project.messageBody}
          </p>
        )}

        {project.senderName && (
          <p className="mt-4 font-mono text-xs font-semibold text-pine">
            PENGUNDANG: {project.senderName}
          </p>
        )}
      </header>

      {/* Countdown Real-Time */}
      {countdown && (
        <section
          aria-label="Hitung mundur waktu acara"
          className="border-b border-hairline bg-paper/60 px-5 py-6 sm:px-8"
        >
          {countdown.isPast ? (
            <p className="m-0 text-center font-mono text-xs font-semibold text-pine">
              ACARA SEDANG BERLANGSUNG ATAU TELAH SELESAI
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'HARI', value: padTwo(countdown.days) },
                { label: 'JAM', value: padTwo(countdown.hours) },
                { label: 'MENIT', value: padTwo(countdown.minutes) },
                { label: 'DETIK', value: padTwo(countdown.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-lg border border-hairline bg-card px-2 py-3"
                >
                  <span className="block font-mono text-2xl font-bold text-ink sm:text-3xl">
                    {unit.value}
                  </span>
                  <span className="mt-1 block font-mono text-xs text-muted">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Detail Waktu, Lokasi & Peta Maps */}
      <section className="px-5 py-6 sm:px-8">
        <h2 className="font-display text-lg font-bold text-ink">
          Waktu &amp; Lokasi Acara
        </h2>

        <dl className="mt-4 space-y-3 text-sm">
          {project.eventDateIso && (
            <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-mono text-xs text-muted">WAKTU</dt>
              <dd className="m-0 font-mono text-xs font-semibold text-ink sm:text-right">
                {formatEventDateId(project.eventDateIso)} WIB
              </dd>
            </div>
          )}

          {project.eventLocation && (
            <div className="flex flex-col gap-0.5 border-t border-hairline pt-3 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-mono text-xs text-muted">LOKASI</dt>
              <dd className="m-0 max-w-[44ch] text-sm font-medium text-ink sm:text-right">
                {project.eventLocation}
              </dd>
            </div>
          )}
        </dl>

        {normalizeExternalUrl(project.mapsUrl) && (
          <div className="mt-5">
            <a
              href={normalizeExternalUrl(project.mapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              Buka Lokasi di Google Maps
            </a>
          </div>
        )}
      </section>

      {/* Form RSVP & Buku Ucapan Live (khusus enableRsvp === true) */}
      {project.enableRsvp && (
        <section
          aria-label="Konfirmasi kehadiran dan buku ucapan"
          className="border-t border-hairline px-5 py-7 sm:px-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">
              Konfirmasi Kehadiran &amp; Ucapan
            </h2>
            <span className="font-mono text-xs text-muted">
              {rsvpList.length} UCAPAN
            </span>
          </div>

          <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="rsvp-guest-name"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  NAMA TAMU *
                </label>
                <input
                  id="rsvp-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(event) => {
                    setGuestName(event.target.value);
                    if (rsvpError) setRsvpError('');
                  }}
                  placeholder="Contoh: Keluarga Pak Budi"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                />
              </div>

              <div>
                <span className="block font-mono text-xs font-medium text-muted">
                  STATUS KEHADIRAN *
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {[
                    { value: 'hadir', label: 'Hadir' },
                    { value: 'berhalangan', label: 'Berhalangan' },
                  ].map((option) => {
                    const isSelected = attendance === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setAttendance(option.value)}
                        className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                          isSelected
                            ? 'border-pine bg-pine text-card'
                            : 'border-hairline bg-paper text-ink hover:border-ink'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="rsvp-message"
                className="block font-mono text-xs font-medium text-muted"
              >
                UCAPAN &amp; DOA *
              </label>
              <textarea
                id="rsvp-message"
                rows={3}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (rsvpError) setRsvpError('');
                }}
                placeholder="Tuliskan ucapan singkat untuk tuan rumah..."
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
            </div>

            {rsvpError && (
              <p role="alert" className="m-0 text-xs font-medium text-terracotta">
                {rsvpError}
              </p>
            )}

            {rsvpSuccess && (
              <p className="m-0 text-xs font-semibold text-pine">
                Terima kasih, konfirmasi kehadiran dan ucapan Anda telah tersimpan.
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-60"
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>

          {/* Daftar Ucapan */}
          <div className="mt-6 border-t border-hairline pt-5">
            {rsvpList.length === 0 ? (
              <p className="m-0 text-xs text-muted">
                Belum ada ucapan yang masuk. Jadilah yang pertama menuliskan ucapan di atas.
              </p>
            ) : (
              <ul className="divide-y divide-hairline">
                {rsvpList.map((entry) => (
                  <li key={entry.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-semibold text-ink">
                          {entry.guestName}
                        </strong>
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                            entry.attendance === 'hadir'
                              ? 'bg-paper text-pine border border-hairline'
                              : 'bg-terracotta-soft text-terracotta'
                          }`}
                        >
                          {entry.attendance === 'hadir' ? 'HADIR' : 'BERHALANGAN'}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-muted">
                        {formatEntryDateId(entry.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {entry.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </article>
  );
}
