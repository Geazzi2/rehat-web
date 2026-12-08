import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { updateOrderHandover } from '../../services/orderStore.js';
import {
  listRsvpBySlug,
  listWebProjects,
  normalizeSlug,
  saveWebProject,
} from '../../services/webProjectStore.js';
import {
  isWebOrder,
  resolveWebOrderDefaults,
} from '../../utils/adminAnalytics.js';

const TEMPLATE_OPTIONS = [
  { value: 'WEB-CRD-01', label: 'WEB-CRD-01 — Kartu Ucapan Web' },
  { value: 'WEB-RCP-01', label: 'WEB-RCP-01 — Web 2026 Recap' },
  { value: 'WEB-INV-01', label: 'WEB-INV-01 — Undangan Web Mini' },
  { value: 'WEB-PRT-01', label: 'WEB-PRT-01 — Micro-Web Portfolio' },
];

function toDateInputValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toDateTimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function getDefaultExpiryDateString() {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  return toDateInputValue(date.toISOString());
}

function createEmptyFormState() {
  return {
    slug: '',
    orderCode: '',
    templateType: 'WEB-CRD-01',
    title: '',
    subtitle: '',
    senderName: '',
    messageBody: '',
    eventDateLocal: '',
    eventLocation: '',
    mapsUrl: '',
    photoUrlsText: '',
    timelineText: '',
    linksText: '',
    whatsappNumber: '',
    musicLabel: 'Chime Bawaan Tema',
    musicUrl: '',
    removeWatermark: false,
    enableRsvp: false,
    expiresDate: getDefaultExpiryDateString(),
  };
}

function projectToFormState(project) {
  return {
    slug: project.slug || '',
    orderCode: project.orderCode || '',
    templateType: project.templateType || 'WEB-CRD-01',
    title: project.title || '',
    subtitle: project.subtitle || '',
    senderName: project.senderName || '',
    messageBody: project.messageBody || '',
    eventDateLocal: toDateTimeLocalValue(project.eventDateIso),
    eventLocation: project.eventLocation || '',
    mapsUrl: project.mapsUrl || '',
    photoUrlsText: (project.photoUrls || []).join('\n'),
    timelineText: (project.timelineItems || [])
      .map((item) => [item.period, item.title, item.note].filter(Boolean).join(' | '))
      .join('\n'),
    linksText: (project.links || [])
      .map((item) => `${item.label} | ${item.url || ''}`)
      .join('\n'),
    whatsappNumber: project.whatsappNumber || '',
    musicLabel: project.musicLabel || '',
    musicUrl: project.musicUrl || '',
    removeWatermark: Boolean(project.removeWatermark),
    enableRsvp: Boolean(project.enableRsvp),
    expiresDate:
      toDateInputValue(project.expiresAt) || getDefaultExpiryDateString(),
  };
}

function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function parseLinesToLinks(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [labelPart, urlPart] = line.split('|').map((s) => s.trim());
      return {
        label: labelPart || urlPart || 'Tautan',
        url: normalizeExternalUrl(urlPart),
      };
    });
}

function parseLinesToTimeline(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const parts = line.split('|').map((s) => s.trim());
      if (parts.length >= 2) {
        return {
          period: parts[0],
          title: parts[1],
          note: parts.slice(2).join(' | '),
        };
      }
      return {
        period: `BABAK 0${index + 1}`,
        title: parts[0],
        note: '',
      };
    });
}

export default function AdminWebPublisherTab({
  orders,
  prefillOrder,
  onPrefillConsumed,
  onOrdersRefresh,
}) {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(createEmptyFormState);
  const [publishedSlug, setPublishedSlug] = useState('');
  const [rsvpEntries, setRsvpEntries] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const webOrders = useMemo(
    () => orders.filter((order) => isWebOrder(order)),
    [orders],
  );

  async function refreshProjects() {
    try {
      const list = await listWebProjects();
      setProjects(list);
      return list;
    } catch (err) {
      setSaveError(
        err?.message || 'Gagal memuat daftar proyek web terbit. Periksa koneksi Anda.',
      );
      return [];
    }
  }

  useEffect(() => {
    refreshProjects();
  }, []);

  useEffect(() => {
    if (!prefillOrder) return;
    applyOrderAutofill(prefillOrder);
    onPrefillConsumed();
  }, [prefillOrder]);

  useEffect(() => {
    let active = true;
    const cleanSlug = normalizeSlug(publishedSlug || form.slug);
    if (!cleanSlug) {
      setRsvpEntries([]);
      return undefined;
    }

    listRsvpBySlug(cleanSlug)
      .then((entries) => {
        if (!active) return;
        setRsvpEntries(entries);
      })
      .catch(() => {
        if (!active) return;
        setRsvpEntries([]);
      });

    return () => {
      active = false;
    };
  }, [publishedSlug, form.slug]);

  function applyOrderAutofill(order) {
    if (!order) return;
    const existingBySlug = order.webSlug
      ? projects.find((project) => project.slug === normalizeSlug(order.webSlug))
      : null;

    if (existingBySlug) {
      setForm(projectToFormState(existingBySlug));
      setPublishedSlug(existingBySlug.slug);
      setSaveMessage(`Memuat proyek terbit /p/${existingBySlug.slug} dari pesanan ${order.orderCode}.`);
      setSaveError('');
      return;
    }

    const defaults = resolveWebOrderDefaults(order);
    if (!defaults) return;
    setForm(projectToFormState(defaults));
    setPublishedSlug('');
    setSaveMessage(
      `Field diisi otomatis dari pesanan ${order.orderCode} (${defaults.templateType}${
        defaults.removeWatermark ? ', Tanpa Watermark' : ''
      }${defaults.enableRsvp ? ', RSVP Aktif' : ''}).`,
    );
    setSaveError('');
  }

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (saveError) setSaveError('');
  }

  async function handlePublishSubmit(event) {
    event.preventDefault();
    const cleanSlug = normalizeSlug(form.slug);
    if (!cleanSlug) {
      setSaveError('Masukkan slug halaman yang valid (huruf kecil, angka, tanda hubung).');
      return;
    }
    if (!form.title.trim()) {
      setSaveError('Judul halaman wajib diisi.');
      return;
    }

    setIsSaving(true);
    setSaveError('');
    setSaveMessage('');

    try {
      const expiresAtIso = form.expiresDate
        ? new Date(`${form.expiresDate}T23:59:59`).toISOString()
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      const eventDateIso = form.eventDateLocal
        ? new Date(form.eventDateLocal).toISOString()
        : '';

      const photoUrls = String(form.photoUrlsText || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const saved = await saveWebProject({
        slug: cleanSlug,
        orderCode: form.orderCode.trim().toUpperCase(),
        templateType: form.templateType,
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        senderName: form.senderName.trim(),
        messageBody: form.messageBody.trim(),
        eventDateIso,
        eventLocation: form.eventLocation.trim(),
        mapsUrl: normalizeExternalUrl(form.mapsUrl),
        photoUrls,
        timelineItems:
          form.templateType === 'WEB-RCP-01'
            ? parseLinesToTimeline(form.timelineText)
            : [],
        links:
          form.templateType === 'WEB-PRT-01'
            ? parseLinesToLinks(form.linksText)
            : [],
        whatsappNumber: form.whatsappNumber.trim(),
        musicLabel:
          form.templateType === 'WEB-PRT-01' ? '' : form.musicLabel.trim(),
        musicUrl:
          form.templateType === 'WEB-PRT-01' ? '' : form.musicUrl.trim(),
        removeWatermark: Boolean(form.removeWatermark),
        enableRsvp: Boolean(form.enableRsvp),
        expiresAt: expiresAtIso,
      });

      // Sinkronkan webSlug kembali ke orderStore bila terhubung ke pesanan nyata
      if (saved.orderCode) {
        const matchedOrder = orders.find(
          (item) => item.orderCode === saved.orderCode,
        );
        if (matchedOrder) {
          await updateOrderHandover(matchedOrder.orderCode, {
            webSlug: saved.slug,
          });
          await onOrdersRefresh();
        }
      }

      await refreshProjects();
      setForm(projectToFormState(saved));
      setPublishedSlug(saved.slug);
      setSaveMessage(
        `Halaman /p/${saved.slug} berhasil diterbitkan${
          saved.orderCode ? ` dan disinkronkan ke ${saved.orderCode}` : ''
        }.`,
      );
    } catch (err) {
      setSaveError(err.message || 'Gagal menerbitkan halaman web.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Kolom Kiri: Daftar Proyek Terbit & Autofill Pesanan */}
      <aside className="rounded-xl border border-hairline bg-card lg:col-span-4">
        <div className="border-b border-hairline p-5">
          <h2 className="font-display text-lg font-bold text-ink">
            Tautkan dari Pesanan Web
          </h2>
          <p className="mt-1 text-xs text-muted">
            Pilih pesanan Web Interaktif atau Bundling ber-web untuk mengisi otomatis template, watermark, RSVP, dan masa aktif.
          </p>

          <label htmlFor="publisher-order-select" className="sr-only">
            Pilih pesanan web
          </label>
          <select
            id="publisher-order-select"
            value={form.orderCode}
            onChange={(event) => {
              const selected = webOrders.find(
                (item) => item.orderCode === event.target.value,
              );
              if (selected) {
                applyOrderAutofill(selected);
              } else {
                handleFieldChange('orderCode', '');
              }
            }}
            className="mt-3 w-full rounded-lg border border-hairline bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-pine focus:outline-none"
          >
            <option value="">— Pilih pesanan web (opsional) —</option>
            {webOrders.map((order) => (
              <option key={order.orderCode} value={order.orderCode}>
                {order.orderCode} · {order.sku} · {order.customerName}
              </option>
            ))}
          </select>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-ink">
              Proyek Klien Terbit
            </h3>
            <button
              type="button"
              onClick={() => {
                setForm(createEmptyFormState());
                setPublishedSlug('');
                setSaveMessage('');
                setSaveError('');
              }}
              className="font-mono text-xs font-semibold text-pine underline"
            >
              + Baru
            </button>
          </div>
          <p className="mt-1 text-xs text-muted">
            Hanya menampilkan proyek nyata klien (4 preset contoh resmi tidak tercampur di sini).
          </p>

          {projects.length === 0 ? (
            <p className="mt-4 border-t border-hairline pt-4 text-xs text-muted">
              Belum ada proyek web klien yang diterbitkan.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline border-t border-hairline">
              {projects.map((project) => (
                <li key={project.slug} className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setForm(projectToFormState(project));
                        setPublishedSlug(project.slug);
                        setSaveMessage('');
                        setSaveError('');
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block font-mono text-xs font-semibold text-pine">
                        /p/{project.slug}
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold text-ink">
                        {project.title}
                      </span>
                      <span className="block font-mono text-xs text-muted">
                        {project.templateType}
                        {project.removeWatermark ? ' · Tanpa WM' : ''}
                      </span>
                    </button>

                    <Link
                      to={`/p/${project.slug}`}
                      className="shrink-0 font-mono text-xs font-semibold text-muted no-underline hover:text-pine"
                    >
                      Buka →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* Kolom Kanan: Form Editor Konten + Daftar RSVP Masuk */}
      <section className="rounded-xl border border-hairline bg-card lg:col-span-8">
        <form onSubmit={handlePublishSubmit} className="p-5 sm:p-6" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                Editor Halaman Web (/p/:slug)
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Simpan perubahan untuk menerbitkan halaman klien secara langsung dan menyinkronkan slug ke pesanan.
              </p>
            </div>

            {publishedSlug && (
              <Link
                to={`/p/${publishedSlug}`}
                className="inline-flex items-center justify-center rounded-lg border border-pine bg-paper px-3.5 py-2 font-mono text-xs font-semibold text-pine no-underline transition-colors duration-150 hover:bg-pine hover:text-card"
              >
                Buka /p/{publishedSlug} →
              </Link>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pub-slug"
                className="block font-mono text-xs font-medium text-muted"
              >
                SLUG UNIK (/p/:slug) *
              </label>
              <input
                id="pub-slug"
                type="text"
                value={form.slug}
                onChange={(event) => handleFieldChange('slug', event.target.value)}
                placeholder="mis. undangan-dinda-2026"
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pub-template"
                className="block font-mono text-xs font-medium text-muted"
              >
                TEMPLATE WEB *
              </label>
              <select
                id="pub-template"
                value={form.templateType}
                onChange={(event) =>
                  handleFieldChange('templateType', event.target.value)
                }
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm font-medium text-ink focus:border-pine focus:outline-none"
              >
                {TEMPLATE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pub-title"
                className="block font-mono text-xs font-medium text-muted"
              >
                JUDUL HALAMAN / NAMA PROFIL *
              </label>
              <input
                id="pub-title"
                type="text"
                value={form.title}
                onChange={(event) => handleFieldChange('title', event.target.value)}
                placeholder="Contoh: Syukuran Kelulusan Dinda"
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pub-sender"
                className="block font-mono text-xs font-medium text-muted"
              >
                PENGIRIM / PENGUNDANG
              </label>
              <input
                id="pub-sender"
                type="text"
                value={form.senderName}
                onChange={(event) =>
                  handleFieldChange('senderName', event.target.value)
                }
                placeholder="Contoh: Keluarga Besar Dinda"
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="pub-subtitle"
              className="block font-mono text-xs font-medium text-muted"
            >
              SUBJUDUL / PERAN SINGKAT
            </label>
            <input
              id="pub-subtitle"
              type="text"
              value={form.subtitle}
              onChange={(event) =>
                handleFieldChange('subtitle', event.target.value)
              }
              placeholder="Ringkasan singkat di bawah judul"
              className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="pub-message"
              className="block font-mono text-xs font-medium text-muted"
            >
              PESAN UTAMA / BIO
            </label>
            <textarea
              id="pub-message"
              rows={3}
              value={form.messageBody}
              onChange={(event) =>
                handleFieldChange('messageBody', event.target.value)
              }
              placeholder="Tuliskan isi pesan utama, ucapan, atau bio singkat..."
              className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
            />
          </div>

          {/* Field Spesifik Undangan (WEB-INV-01) */}
          {form.templateType === 'WEB-INV-01' && (
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-hairline pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pub-event-date"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  WAKTU ACARA (COUNTDOWN)
                </label>
                <input
                  id="pub-event-date"
                  type="datetime-local"
                  value={form.eventDateLocal}
                  onChange={(event) =>
                    handleFieldChange('eventDateLocal', event.target.value)
                  }
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-sm text-ink focus:border-pine focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pub-maps-url"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  TAUTAN GOOGLE MAPS
                </label>
                <input
                  id="pub-maps-url"
                  type="text"
                  value={form.mapsUrl}
                  onChange={(event) =>
                    handleFieldChange('mapsUrl', event.target.value)
                  }
                  placeholder="maps.google.com/..."
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="pub-location"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  ALAMAT / LOKASI ACARA
                </label>
                <input
                  id="pub-location"
                  type="text"
                  value={form.eventLocation}
                  onChange={(event) =>
                    handleFieldChange('eventLocation', event.target.value)
                  }
                  placeholder="Nama gedung dan alamat lengkap"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Field Spesifik Timeline Recap (WEB-RCP-01) */}
          {form.templateType === 'WEB-RCP-01' && (
            <div className="mt-5 border-t border-hairline pt-5">
              <label
                htmlFor="pub-timeline"
                className="block font-mono text-xs font-medium text-muted"
              >
                TIMELINE 2026 (FORMAT PER BARIS: PERIODE | JUDUL | CATATAN)
              </label>
              <textarea
                id="pub-timeline"
                rows={4}
                value={form.timelineText}
                onChange={(event) =>
                  handleFieldChange('timelineText', event.target.value)
                }
                placeholder="Q1 2026 | Awal Semester | Memulai proyek pertama"
                className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none"
              />
            </div>
          )}

          {/* Field Spesifik Portfolio (WEB-PRT-01) */}
          {form.templateType === 'WEB-PRT-01' && (
            <div className="mt-5 space-y-4 border-t border-hairline pt-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pub-wa"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    NOMOR WHATSAPP KONTAK
                  </label>
                  <input
                    id="pub-wa"
                    type="tel"
                    value={form.whatsappNumber}
                    onChange={(event) =>
                      handleFieldChange('whatsappNumber', event.target.value)
                    }
                    placeholder="6281234567890"
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pub-domicile"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    DOMISILI / LOKASI
                  </label>
                  <input
                    id="pub-domicile"
                    type="text"
                    value={form.eventLocation}
                    onChange={(event) =>
                      handleFieldChange('eventLocation', event.target.value)
                    }
                    placeholder="Bandung, Indonesia"
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pub-links"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  DAFTAR TAUTAN (FORMAT PER BARIS: LABEL | URL)
                </label>
                <textarea
                  id="pub-links"
                  rows={4}
                  value={form.linksText}
                  onChange={(event) =>
                    handleFieldChange('linksText', event.target.value)
                  }
                  placeholder="Unduh CV ATS (PDF) | https://drive.google.com/..."
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Field Foto & Musik (untuk WEB-CRD-01, WEB-RCP-01, WEB-INV-01) */}
          {form.templateType !== 'WEB-PRT-01' && (
            <div className="mt-5 space-y-4 border-t border-hairline pt-5">
              <div>
                <label
                  htmlFor="pub-photos"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  DAFTAR URL FOTO (1 URL PER BARIS, OPSIONAL)
                </label>
                <textarea
                  id="pub-photos"
                  rows={3}
                  value={form.photoUrlsText}
                  onChange={(event) =>
                    handleFieldChange('photoUrlsText', event.target.value)
                  }
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pub-music-label"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    LABEL MUSIK
                  </label>
                  <input
                    id="pub-music-label"
                    type="text"
                    value={form.musicLabel}
                    onChange={(event) =>
                      handleFieldChange('musicLabel', event.target.value)
                    }
                    placeholder="Chime Bawaan Tema"
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pub-music-url"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    URL AUDIO MP3 (OPSIONAL · ADD-MUS)
                  </label>
                  <input
                    id="pub-music-url"
                    type="url"
                    value={form.musicUrl}
                    onChange={(event) =>
                      handleFieldChange('musicUrl', event.target.value)
                    }
                    placeholder="Kosongkan untuk chime bawaan"
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Pengaturan Add-On & Masa Aktif */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-hairline pt-5 sm:grid-cols-3 sm:items-end">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-ink">
              <input
                id="pub-remove-wm"
                type="checkbox"
                checked={form.removeWatermark}
                onChange={(event) =>
                  handleFieldChange('removeWatermark', event.target.checked)
                }
                className="h-4 w-4 accent-pine"
              />
              <span>Hapus Watermark (ADD-WM)</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-ink">
              <input
                id="pub-enable-rsvp"
                type="checkbox"
                checked={form.enableRsvp}
                onChange={(event) =>
                  handleFieldChange('enableRsvp', event.target.checked)
                }
                className="h-4 w-4 accent-pine"
              />
              <span>Aktifkan RSVP (ADD-RSVP)</span>
            </label>

            <div>
              <label
                htmlFor="pub-expires"
                className="block font-mono text-xs font-medium text-muted"
              >
                MASA AKTIF HINGGA
              </label>
              <input
                id="pub-expires"
                type="date"
                value={form.expiresDate}
                onChange={(event) =>
                  handleFieldChange('expiresDate', event.target.value)
                }
                className="mt-1 w-full rounded-lg border border-hairline bg-paper px-3 py-2 font-mono text-xs text-ink focus:border-pine focus:outline-none"
              />
            </div>
          </div>

          {saveError && (
            <p role="alert" className="mt-4 text-xs font-medium text-terracotta">
              {saveError}
            </p>
          )}

          {saveMessage && (
            <p className="mt-4 text-xs font-semibold text-pine">
              {saveMessage}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-60"
            >
              {isSaving ? 'Menerbitkan...' : 'Simpan & Terbitkan Halaman'}
            </button>
          </div>
        </form>

        {/* Pratinjau Daftar RSVP Masuk untuk Slug Terpilih */}
        {normalizeSlug(publishedSlug || form.slug) && (
          <div className="border-t border-hairline p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-ink">
                RSVP &amp; Ucapan Masuk (/p/{normalizeSlug(publishedSlug || form.slug)})
              </h3>
              <span className="font-mono text-xs text-muted">
                {rsvpEntries.length} ENTRI
              </span>
            </div>

            {rsvpEntries.length === 0 ? (
              <p className="mt-2 text-xs text-muted">
                Belum ada entri RSVP atau ucapan tamu yang masuk untuk slug ini.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-hairline border-t border-hairline">
                {rsvpEntries.map((entry) => (
                  <li key={entry.id} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <strong className="text-sm font-semibold text-ink">
                        {entry.guestName}
                      </strong>
                      <span
                        className={`rounded px-2 py-0.5 font-mono font-semibold ${
                          entry.attendance === 'hadir'
                            ? 'border border-hairline bg-paper text-pine'
                            : 'bg-terracotta-soft text-terracotta'
                        }`}
                      >
                        {entry.attendance === 'hadir' ? 'HADIR' : 'BERHALANGAN'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {entry.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
