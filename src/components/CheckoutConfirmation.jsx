import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND_META, formatIDR } from '../data/catalog.js';
import { buildWhatsAppConfirmUrl } from '../data/paymentConfig.js';
import { ORDER_STATUSES } from '../services/orderStore.js';
import PaymentProofUploader from './PaymentProofUploader.jsx';
import ClientUpdatePanel from './ClientUpdatePanel.jsx';

async function copyText(value) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export default function CheckoutConfirmation({ order, onOrderUpdated }) {
  const [copiedField, setCopiedField] = useState('');

  const statusMeta =
    ORDER_STATUSES[order.status] ?? ORDER_STATUSES.menunggu_pembayaran;
  const whatsappUrl = buildWhatsAppConfirmUrl(order);

  async function handleCopy(fieldKey, value) {
    try {
      await copyText(String(value));
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? '' : current));
      }, 2000);
    } catch {
      setCopiedField('');
    }
  }

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border border-hairline bg-card px-2 py-0.5 font-mono text-xs font-semibold text-pine">
            PESANAN TERSIMPAN
          </span>
          <span
            className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
              order.status === 'menunggu_verifikasi'
                ? 'bg-terracotta-soft text-terracotta'
                : 'border border-hairline bg-card text-muted'
            }`}
          >
            {statusMeta.label.toUpperCase()}
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          Pesanan Dibuat — Lanjutkan Pembayaran
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Simpan Kode Order di bawah ini untuk memantau progres pengerjaan dan membuka nota digital Anda kapan saja.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="rounded-xl border border-hairline bg-card lg:col-span-7">
          <div className="grid grid-cols-1 gap-5 border-b border-hairline p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <span className="block font-mono text-xs text-muted">
                KODE ORDER UNIK
              </span>
              <p className="mt-1.5 font-mono text-xl font-bold text-ink">
                {order.orderCode}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('code', order.orderCode)}
                className="mt-2.5 inline-flex items-center rounded-lg border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
              >
                {copiedField === 'code' ? 'Kode Tersalin' : 'Salin Kode'}
              </button>
            </div>

            <div className="border-t border-hairline pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
              <span className="block font-mono text-xs text-muted">
                TOTAL TAGIHAN TEPAT
              </span>
              <p className="mt-1.5 font-mono text-xl font-bold text-pine">
                {formatIDR(order.totalPrice)}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('amount', String(order.totalPrice))}
                className="mt-2.5 inline-flex items-center rounded-lg border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
              >
                {copiedField === 'amount'
                  ? `Tersalin (${order.totalPrice})`
                  : 'Salin Nominal'}
              </button>
            </div>
          </div>

          <PaymentProofUploader
            order={order}
            onOrderUpdated={onOrderUpdated}
            inputId="payment-proof-input"
          />
        </div>

        <aside className="rounded-xl border border-hairline bg-card p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Ringkasan Nota Pesanan
            </h2>
            <span className="font-mono text-xs text-muted">{order.sku}</span>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Pemesan</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {order.customerName}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">WhatsApp</dt>
              <dd className="m-0 font-mono text-xs font-medium text-ink">
                {order.customerWa}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Paket Dasar</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {order.itemName} ({formatIDR(order.basePrice)})
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Estimasi SLA</dt>
              <dd className="m-0">
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                    order.isExpress
                      ? 'bg-terracotta-soft text-terracotta'
                      : 'bg-paper text-ink'
                  }`}
                >
                  {order.finalSlaHours} JAM
                </span>
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Kuota Revisi</dt>
              <dd className="m-0 font-mono text-xs font-semibold text-ink">
                {order.totalRevisions}x
              </dd>
            </div>
            {order.activeMonths !== null && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Masa Aktif Web</dt>
                <dd className="m-0 font-mono text-xs font-semibold text-ink">
                  {order.activeMonths} bulan
                </dd>
              </div>
            )}
            {(order.category === 'web-interaktif' ||
              order.sku === 'BND-02' ||
              order.sku === 'BND-03') && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Watermark</dt>
                <dd className="m-0 font-mono text-xs font-semibold text-ink">
                  {order.hasWatermark
                    ? BRAND_META.defaultWatermarkText
                    : 'Tanpa Watermark'}
                </dd>
              </div>
            )}
          </dl>

          {order.selectedAddOns.length > 0 && (
            <div className="mt-4 border-t border-hairline pt-4">
              <span className="font-mono text-xs text-muted">
                ADD-ON TERPILIH
              </span>
              <ul className="mt-2 space-y-1.5 text-xs">
                {order.selectedAddOns.map((addon) => (
                  <li
                    key={addon.sku}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-ink">
                      <span className="font-mono text-muted">{addon.sku}</span>{' '}
                      {addon.name}
                    </span>
                    <span className="font-mono font-semibold text-ink">
                      +{formatIDR(addon.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 border-t border-hairline pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-ink">Total</span>
              <span className="font-mono text-2xl font-bold text-ink">
                {formatIDR(order.totalPrice)}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                to={`/tracker?code=${encodeURIComponent(order.orderCode)}`}
                className="inline-flex w-full items-center justify-center rounded-lg bg-pine px-4 py-3 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
              >
                Lacak Pesanan Ini
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-lg border border-hairline bg-card px-4 py-3 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
              >
                Konfirmasi via WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Panel Kirim Berkas / Materi Awal Langsung Setelah Checkout (Terpisah, Bukan Nested Card) */}
      <div className="mt-6">
        <ClientUpdatePanel
          key={order.orderCode}
          order={order}
          onOrderUpdated={onOrderUpdated}
        />
      </div>
    </section>
  );
}
