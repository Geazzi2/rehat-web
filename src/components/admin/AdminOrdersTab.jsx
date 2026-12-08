import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink } from 'lucide-react';
import { formatIDR } from '../../data/catalog.js';
import { buildWhatsAppClientUrl } from '../../data/paymentConfig.js';
import {
  ORDER_STATUSES,
  ORDER_STATUS_STEPS,
  updateOrderHandover,
  uploadDeliverableFile,
} from '../../services/orderStore.js';
import {
  isWebOrder,
  sortOrdersBySlaPriority,
} from '../../utils/adminAnalytics.js';

const STATUS_FILTERS = [
  { key: 'semua', label: 'Semua' },
  ...ORDER_STATUS_STEPS.map((step) => ({ key: step.key, label: step.label })),
];

function formatShortDate(iso) {
  if (!iso) return '-';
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
    return iso;
  }
}

function formatWibDateTime(iso) {
  if (!iso) return '-';
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
    return `${formatted} WIB`;
  } catch {
    return iso;
  }
}

function normalizeExternalHref(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function AdminOrdersTab({
  orders,
  onOrdersRefresh,
  onOpenInWebPublisher,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('semua');
  const [selectedCode, setSelectedCode] = useState('');

  const [formStatus, setFormStatus] = useState('menunggu_pembayaran');
  const [formDeliverableUrl, setFormDeliverableUrl] = useState('');
  const [formWebSlug, setFormWebSlug] = useState('');
  const [formAdminNotes, setFormAdminNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isUploadingDeliverable, setIsUploadingDeliverable] = useState(false);
  const [deliverableUploadSuccess, setDeliverableUploadSuccess] = useState('');
  const [deliverableUploadError, setDeliverableUploadError] = useState('');
  const deliverableInputRef = useRef(null);

  const prioritizedOrders = useMemo(
    () => sortOrdersBySlaPriority(orders),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prioritizedOrders.filter((order) => {
      if (statusFilter !== 'semua' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(order.orderCode || '').toLowerCase().includes(q) ||
        String(order.customerName || '').toLowerCase().includes(q) ||
        String(order.customerWa || '').toLowerCase().includes(q) ||
        String(order.sku || '').toLowerCase().includes(q)
      );
    });
  }, [prioritizedOrders, searchQuery, statusFilter]);

  const selectedOrder = useMemo(() => {
    if (filteredOrders.length === 0) return null;
    return (
      filteredOrders.find((order) => order.orderCode === selectedCode) ??
      filteredOrders[0]
    );
  }, [filteredOrders, selectedCode]);

  useEffect(() => {
    if (!selectedOrder) return;
    setSelectedCode(selectedOrder.orderCode);
    setFormStatus(selectedOrder.status);
    setFormDeliverableUrl(selectedOrder.deliverableUrl || '');
    setFormWebSlug(selectedOrder.webSlug || '');
    setFormAdminNotes(selectedOrder.adminNotes || '');
    setSaveFeedback('');
    setSaveError('');
  }, [
    selectedOrder?.orderCode,
    selectedOrder?.status,
    selectedOrder?.deliverableUrl,
    selectedOrder?.webSlug,
    selectedOrder?.adminNotes,
  ]);

  useEffect(() => {
    setIsUploadingDeliverable(false);
    setDeliverableUploadSuccess('');
    setDeliverableUploadError('');
    if (deliverableInputRef.current) {
      deliverableInputRef.current.value = '';
    }
  }, [selectedOrder?.orderCode]);

  async function handleDeliverableFileChange(event) {
    const file = event.target.files?.[0];
    setDeliverableUploadError('');
    setDeliverableUploadSuccess('');
    if (!file || !selectedOrder) return;

    setIsUploadingDeliverable(true);
    try {
      const result = await uploadDeliverableFile(selectedOrder.orderCode, file);
      setFormDeliverableUrl(result.url);
      setDeliverableUploadSuccess(
        `File ${result.fileName} berhasil diunggah dan tautannya otomatis terisi. Klik 'Simpan Status & Serah Terima' untuk meneruskannya ke klien.`,
      );
    } catch (err) {
      setDeliverableUploadError(
        err?.message || 'Gagal mengunggah file hasil pengerjaan.',
      );
      if (deliverableInputRef.current) {
        deliverableInputRef.current.value = '';
      }
    } finally {
      setIsUploadingDeliverable(false);
    }
  }

  function handleRequestPaymentReupload() {
    setFormStatus('menunggu_pembayaran');
    setFormAdminNotes(
      'Bukti transfer belum terbaca jelas atau nominal belum sesuai. Mohon unggah ulang tangkapan layar bukti pembayaran melalui halaman lacak ini.',
    );
    setSaveError('');
    setSaveFeedback(
      'Template minta ulang bukti bayar terisi. Klik "Simpan Status & Serah Terima" untuk meneruskannya ke halaman lacak klien.',
    );
  }

  async function handleSaveOrderUpdate(event) {
    event.preventDefault();
    if (!selectedOrder) return;

    setIsSaving(true);
    setSaveFeedback('');
    setSaveError('');

    try {
      const normalizedDeliverable = normalizeExternalHref(formDeliverableUrl);
      const updated = await updateOrderHandover(selectedOrder.orderCode, {
        status: formStatus,
        deliverableUrl: normalizedDeliverable,
        webSlug: formWebSlug,
        adminNotes: formAdminNotes,
      });
      await onOrdersRefresh();
      setFormDeliverableUrl(updated.deliverableUrl || '');
      setFormWebSlug(updated.webSlug || '');
      setSaveFeedback(
        `Perubahan untuk ${updated.orderCode} tersimpan (Status: ${ORDER_STATUSES[updated.status]?.label}).`,
      );
    } catch (err) {
      setSaveError(err.message || 'Gagal menyimpan pembaruan pesanan.');
    } finally {
      setIsSaving(false);
    }
  }

  if (orders.length === 0) {
    return (
      <section className="rounded-xl border border-hairline bg-card p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-ink">
          Antrean Pesanan Masih Kosong
        </h2>
        <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-muted">
          Belum ada pesanan nyata yang masuk di perangkat ini. Pesanan baru yang dibuat melalui halaman Modular Checkout akan otomatis muncul di sini dan diurutkan berdasarkan prioritas SLA.
        </p>
        <div className="mt-5">
          <Link
            to="/checkout"
            className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
          >
            Buka Modular Checkout
          </Link>
        </div>
      </section>
    );
  }

  const clientWaUrl = selectedOrder
    ? buildWhatsAppClientUrl(selectedOrder)
    : '';

  return (
    <div className="space-y-5">
      {/* Bar Pencarian & Filter Status */}
      <section
        aria-label="Filter dan pencarian antrean pesanan"
        className="rounded-xl border border-hairline bg-card p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <label htmlFor="admin-order-search" className="sr-only">
              Cari Kode Order, Nama, atau WhatsApp
            </label>
            <input
              id="admin-order-search"
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari Kode Order (RHT-...), nama pemesan, WA, atau SKU..."
              className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
            />
          </div>
          <span className="shrink-0 font-mono text-xs text-muted">
            MENAMPILKAN {filteredOrders.length} DARI {orders.length} PESANAN
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-hairline pt-3.5">
          {STATUS_FILTERS.map((filter) => {
            const isActive = statusFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatusFilter(filter.key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'border-pine bg-pine text-card'
                    : 'border-hairline bg-paper text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-card p-6 text-sm text-muted">
          Tidak ada pesanan yang cocok dengan filter atau kata kunci pencarian saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Daftar Antrean Prioritas SLA (Kiri) */}
          <section
            aria-label="Daftar antrean pesanan"
            className="rounded-xl border border-hairline bg-card lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-3.5 sm:px-5">
              <h2 className="font-display text-base font-bold text-ink">
                Antrean Prioritas SLA
              </h2>
              <span className="font-mono text-xs text-terracotta">
                EXPRESS DI ATAS
              </span>
            </div>

            <ul className="divide-y divide-hairline">
              {filteredOrders.map((order) => {
                const isSelected = selectedOrder?.orderCode === order.orderCode;
                const statusInfo =
                  ORDER_STATUSES[order.status] ??
                  ORDER_STATUSES.menunggu_pembayaran;
                const showUrgentExpress =
                  order.isExpress && order.status !== 'selesai';
                const clientUpdateCount = Array.isArray(order.clientUpdates)
                  ? order.clientUpdates.length
                  : 0;

                return (
                  <li key={order.orderCode}>
                    <button
                      type="button"
                      onClick={() => setSelectedCode(order.orderCode)}
                      className={`flex w-full flex-col gap-2 px-4 py-3.5 text-left transition-colors duration-150 sm:px-5 ${
                        isSelected
                          ? 'bg-paper'
                          : 'hover:bg-paper/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs font-bold ${
                            isSelected ? 'text-pine' : 'text-ink'
                          }`}
                        >
                          {order.orderCode}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {clientUpdateCount > 0 && (
                            <span className="rounded border border-pine bg-paper px-2 py-0.5 font-mono text-xs font-semibold text-pine">
                              {clientUpdateCount} BALASAN KLIEN
                            </span>
                          )}
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                              showUrgentExpress
                                ? 'bg-terracotta-soft text-terracotta'
                                : 'border border-hairline bg-paper text-muted'
                            }`}
                          >
                            {order.finalSlaHours} JAM
                            {showUrgentExpress ? ' · EXPRESS' : ''}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <p className="m-0 truncate text-sm font-semibold text-ink">
                            {order.customerName}
                          </p>
                          <p className="m-0 truncate text-xs text-muted">
                            <span className="font-mono">{order.sku}</span> ·{' '}
                            {order.itemName}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-semibold text-ink">
                          {formatIDR(order.totalPrice)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-mono font-medium ${
                            order.status === 'menunggu_verifikasi'
                              ? 'text-terracotta'
                              : order.status === 'selesai'
                                ? 'text-pine'
                                : 'text-muted'
                          }`}
                        >
                          {statusInfo.label}
                        </span>
                        <span className="font-mono text-xs text-muted">
                          {formatShortDate(order.createdAt)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Panel Detail & Aksi Pesanan (Kanan) */}
          {selectedOrder && (
            <section
              aria-label="Detail pesanan terpilih"
              className="rounded-xl border border-hairline bg-card lg:col-span-7"
            >
              {/* Header Detail */}
              <div className="flex flex-col gap-3 border-b border-hairline p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                      {selectedOrder.orderCode}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {selectedOrder.sku}
                    </span>
                    {selectedOrder.isExpress && (
                      <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                        EXPRESS {selectedOrder.finalSlaHours} JAM
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2.5 font-display text-xl font-bold text-ink">
                    {selectedOrder.itemName} — {selectedOrder.customerName}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-muted">
                    WA: {selectedOrder.customerWa} · Total:{' '}
                    <strong className="text-ink">
                      {formatIDR(selectedOrder.totalPrice)}
                    </strong>{' '}
                    · Revisi: {selectedOrder.totalRevisions}x
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {clientWaUrl && (
                    <a
                      href={clientWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-lg border border-hairline bg-paper px-3.5 py-2 text-xs font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
                    >
                      Chat WhatsApp Klien
                    </a>
                  )}
                  {isWebOrder(selectedOrder) && (
                    <button
                      type="button"
                      onClick={() => onOpenInWebPublisher(selectedOrder)}
                      className="inline-flex items-center justify-center rounded-lg bg-pine px-3.5 py-2 text-xs font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
                    >
                      Buka di Penerbit Web
                    </button>
                  )}
                </div>
              </div>

              {/* Brief, Add-Ons & Materi */}
              <div className="space-y-4 border-b border-hairline p-5 sm:p-6">
                <div>
                  <span className="block font-mono text-xs font-medium text-muted">
                    MICRO ADD-ONS TERPILIH
                  </span>
                  {selectedOrder.selectedAddOns.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {selectedOrder.selectedAddOns.map((addon) => (
                        <li
                          key={addon.sku}
                          className="rounded border border-hairline bg-paper px-2.5 py-1 font-mono text-xs text-ink"
                        >
                          {addon.sku} · {addon.name} (+{formatIDR(addon.price)})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-muted">
                      Paket dasar tanpa add-on tambahan.
                    </p>
                  )}
                </div>

                <div className="border-t border-hairline pt-4">
                  <span className="block font-mono text-xs font-medium text-muted">
                    BRIEF KEBUTUHAN KLIEN
                  </span>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                    {selectedOrder.briefText}
                  </p>
                </div>

                {(selectedOrder.assetLink ||
                  selectedOrder.webRecipientName ||
                  selectedOrder.webEventTitle) && (
                  <dl className="space-y-2 border-t border-hairline pt-4 text-xs">
                    {selectedOrder.assetLink && (
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="font-mono text-muted">TAUTAN MATERI</dt>
                        <dd className="m-0 break-all">
                          <a
                            href={normalizeExternalHref(selectedOrder.assetLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-pine underline"
                          >
                            {selectedOrder.assetLink}
                          </a>
                        </dd>
                      </div>
                    )}
                    {selectedOrder.webRecipientName && (
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="font-mono text-muted">NAMA PENERIMA</dt>
                        <dd className="m-0 font-medium text-ink">
                          {selectedOrder.webRecipientName}
                        </dd>
                      </div>
                    )}
                    {selectedOrder.webEventTitle && (
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="font-mono text-muted">JUDUL / TEMA</dt>
                        <dd className="m-0 font-medium text-ink">
                          {selectedOrder.webEventTitle}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}

                {/* Pratinjau Bukti Pembayaran */}
                <div className="border-t border-hairline pt-4">
                  <span className="block font-mono text-xs font-medium text-muted">
                    BUKTI TRANSFER
                  </span>
                  {selectedOrder.paymentProofDataUrl ? (
                    <div className="mt-2">
                      <p className="m-0 font-mono text-xs text-ink">
                        File: {selectedOrder.attachmentName || 'bukti-transfer'}
                      </p>
                      <img
                        src={selectedOrder.paymentProofDataUrl}
                        alt={`Bukti transfer ${selectedOrder.orderCode}`}
                        className="mt-2 max-h-64 w-auto rounded-lg border border-hairline bg-paper object-contain"
                      />
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-muted">
                      Belum ada bukti transfer yang diunggah oleh pemesan.
                    </p>
                  )}
                </div>

                {/* Materi Susulan & Catatan Revisi Klien */}
                <div className="border-t border-hairline pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="block font-mono text-xs font-medium text-muted">
                      MATERI SUSULAN &amp; CATATAN REVISI KLIEN
                    </span>
                    {Array.isArray(selectedOrder.clientUpdates) &&
                      selectedOrder.clientUpdates.length > 0 && (
                        <span className="font-mono text-xs font-semibold text-pine">
                          {selectedOrder.clientUpdates.length} KIRIMAN
                        </span>
                      )}
                  </div>

                  {Array.isArray(selectedOrder.clientUpdates) &&
                  selectedOrder.clientUpdates.length > 0 ? (
                    <ul className="mt-2.5 divide-y divide-hairline">
                      {selectedOrder.clientUpdates.map((entry, idx) => {
                        const normalizedLink = normalizeExternalHref(
                          entry.linkUrl,
                        );
                        const isImageFile =
                          String(entry.fileMime || '').startsWith('image/') ||
                          String(entry.fileDataUrl || '').startsWith(
                            'data:image/',
                          );

                        return (
                          <li
                            key={entry.id || `${selectedOrder.orderCode}-upd-${idx}`}
                            className="space-y-2 py-3 first:pt-1 last:pb-0"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs text-muted">
                                {formatWibDateTime(entry.createdAt)}
                              </span>
                            </div>

                            {entry.note && (
                              <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                                {entry.note}
                              </p>
                            )}

                            {normalizedLink && (
                              <div className="flex items-start gap-1.5 text-xs">
                                <ExternalLink
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                <a
                                  href={normalizedLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="break-all font-mono text-pine underline"
                                >
                                  {normalizedLink}
                                </a>
                              </div>
                            )}

                            {entry.fileDataUrl && (
                              <div className="space-y-2 pt-1">
                                {isImageFile && (
                                  <img
                                    src={entry.fileDataUrl}
                                    alt={entry.fileName || 'Lampiran klien'}
                                    className="max-h-56 w-auto rounded-lg border border-hairline bg-paper object-contain"
                                  />
                                )}
                                <div>
                                  <a
                                    href={entry.fileDataUrl}
                                    download={
                                      entry.fileName || 'lampiran-klien'
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-paper px-3 py-1.5 font-mono text-xs font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
                                  >
                                    <Download
                                      className="h-3.5 w-3.5 shrink-0 text-pine"
                                      strokeWidth={1.5}
                                      aria-hidden="true"
                                    />
                                    <span>
                                      Unduh Lampiran
                                      {entry.fileName
                                        ? ` (${entry.fileName})`
                                        : ''}
                                    </span>
                                  </a>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-muted">
                      Belum ada materi susulan atau catatan revisi dari klien.
                    </p>
                  )}
                </div>
              </div>

              {/* Form Status & Serah Terima */}
              <form
                onSubmit={handleSaveOrderUpdate}
                className="space-y-4 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-ink">
                    Pembaruan Status &amp; Serah Terima
                  </h3>
                  <Link
                    to={`/tracker?code=${encodeURIComponent(selectedOrder.orderCode)}`}
                    className="font-mono text-xs font-semibold text-pine underline"
                  >
                    Lihat di Tracker →
                  </Link>
                </div>

                <div>
                  <label
                    htmlFor="admin-status-select"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    STATUS PENGERJAAN (5 TAHAP)
                  </label>
                  <select
                    id="admin-status-select"
                    value={formStatus}
                    onChange={(event) => setFormStatus(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm font-medium text-ink focus:border-pine focus:outline-none"
                  >
                    {ORDER_STATUS_STEPS.map((step) => (
                      <option key={step.key} value={step.key}>
                        {step.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-deliverable-url"
                      className="block font-mono text-xs font-medium text-muted"
                    >
                      TAUTAN HASIL FILE (DELIVERABLE URL)
                    </label>
                    <input
                      id="admin-deliverable-url"
                      type="text"
                      value={formDeliverableUrl}
                      onChange={(event) =>
                        setFormDeliverableUrl(event.target.value)
                      }
                      placeholder="drive.google.com/..."
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-web-slug"
                      className="block font-mono text-xs font-medium text-muted"
                    >
                      SLUG HALAMAN WEB (/p/:slug)
                    </label>
                    <input
                      id="admin-web-slug"
                      type="text"
                      value={formWebSlug}
                      onChange={(event) => setFormWebSlug(event.target.value)}
                      placeholder="mis. syukuran-dinda"
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-deliverable-file"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    ATAU UNGGAH FILE HASIL LANGSUNG (PDF, PPTX, DOCX, ZIP, GAMBAR · MAKS 25 MB)
                  </label>
                  <input
                    ref={deliverableInputRef}
                    id="admin-deliverable-file"
                    type="file"
                    disabled={isUploadingDeliverable}
                    accept=".pdf,.pptx,.ppt,.docx,.doc,.zip,.png,.jpg,.jpeg,.webp,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,application/zip,image/png,image/jpeg,image/webp"
                    onChange={handleDeliverableFileChange}
                    className="mt-1.5 block w-full cursor-pointer rounded-lg border border-hairline bg-paper px-3 py-2 text-xs text-ink file:mr-3 file:rounded file:border-0 file:bg-pine file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-card disabled:opacity-60"
                  />

                  {isUploadingDeliverable && (
                    <p className="mt-1.5 mb-0 font-mono text-xs text-muted">
                      Mengunggah file hasil...
                    </p>
                  )}

                  {deliverableUploadError && (
                    <p
                      role="alert"
                      className="mt-1.5 mb-0 text-xs font-medium text-terracotta"
                    >
                      {deliverableUploadError}
                    </p>
                  )}

                  {deliverableUploadSuccess && (
                    <p className="mt-1.5 mb-0 text-xs font-semibold text-pine">
                      {deliverableUploadSuccess}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-notes-input"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    CATATAN TIM REHAT (TAMPIL DI HALAMAN LACAK KLIEN)
                  </label>
                  <textarea
                    id="admin-notes-input"
                    rows={3}
                    value={formAdminNotes}
                    onChange={(event) => setFormAdminNotes(event.target.value)}
                    placeholder="Contoh: File PDF & PPTX siap diunduh. Silakan kabari bila ada revisi."
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                  />
                </div>

                {saveError && (
                  <p role="alert" className="m-0 text-xs font-medium text-terracotta">
                    {saveError}
                  </p>
                )}

                {saveFeedback && (
                  <p className="m-0 text-xs font-semibold text-pine">
                    {saveFeedback}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSaving || isUploadingDeliverable}
                    className="inline-flex items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover disabled:opacity-60"
                  >
                    {isSaving
                      ? 'Menyimpan...'
                      : isUploadingDeliverable
                        ? 'Menunggu Unggahan...'
                        : 'Simpan Status & Serah Terima'}
                  </button>

                  {selectedOrder.status === 'menunggu_verifikasi' && (
                    <button
                      type="button"
                      onClick={handleRequestPaymentReupload}
                      className="inline-flex items-center justify-center rounded-lg border border-terracotta bg-terracotta-soft px-4 py-2.5 text-sm font-semibold text-terracotta transition-colors duration-150 hover:bg-terracotta hover:text-card"
                    >
                      Minta Ulang Bukti Bayar
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
