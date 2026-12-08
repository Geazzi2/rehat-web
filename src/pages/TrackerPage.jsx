import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatIDR } from '../data/catalog.js';
import { buildWhatsAppSupportUrl } from '../data/paymentConfig.js';
import {
  ORDER_STATUSES,
  getOrderByCode,
  listMyDeviceOrders,
} from '../services/orderStore.js';
import OrderProgressStepper from '../components/OrderProgressStepper.jsx';
import PaymentProofUploader from '../components/PaymentProofUploader.jsx';
import HandoverHub from '../components/HandoverHub.jsx';
import ClientUpdatePanel from '../components/ClientUpdatePanel.jsx';
import DigitalReceipt from '../components/DigitalReceipt.jsx';

export default function TrackerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCode = searchParams.get('code')?.trim().toUpperCase() || '';

  const [inputCode, setInputCode] = useState(queryCode);
  const [order, setOrder] = useState(null);
  const [localOrders, setLocalOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    setInputCode(queryCode);
  }, [queryCode]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');

    Promise.all([
      listMyDeviceOrders(),
      queryCode ? getOrderByCode(queryCode) : Promise.resolve(null),
    ])
      .then(([deviceOrders, matchedOrder]) => {
        if (!active) return;
        setLocalOrders(deviceOrders);
        setOrder(matchedOrder);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err?.message ||
            'Gagal memuat data pesanan. Periksa koneksi internet Anda lalu coba muat ulang.',
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [queryCode, reloadTick]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) {
      setSearchParams({});
      return;
    }
    setSearchParams({ code: cleaned });
  }

  function handleOrderUpdated(updatedOrder) {
    setOrder(updatedOrder);
    setLocalOrders((prev) =>
      prev.map((item) =>
        item.orderCode === updatedOrder.orderCode ? updatedOrder : item,
      ),
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-12">
      {/* Header & Bar Pencarian (disembunyikan saat cetak PDF) */}
      <section className="no-print">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
            Lacak Pesanan &amp; Nota Digital
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Masukkan Kode Order untuk memantau progres 5 tahap pengerjaan, mengunggah bukti transfer, mencetak nota digital, atau mengambil hasil serah terima.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 flex max-w-2xl flex-col gap-2.5 rounded-xl border border-hairline bg-card p-4 sm:flex-row sm:items-center"
        >
          <label htmlFor="tracker-search-input" className="sr-only">
            Kode Order
          </label>
          <input
            id="tracker-search-input"
            type="text"
            value={inputCode}
            onChange={(event) => setInputCode(event.target.value)}
            placeholder="Masukkan Kode Order (mis. RHT-261208-7K4P)"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-lg border border-hairline bg-paper px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-pine px-5 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover sm:flex-none"
            >
              Lacak Pesanan
            </button>
            {queryCode && (
              <button
                type="button"
                onClick={() => {
                  setInputCode('');
                  setSearchParams({});
                }}
                className="rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-xs font-semibold text-muted transition-colors duration-150 hover:border-ink hover:text-ink"
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Konten Hasil Pencarian */}
      <div className="mt-8">
        {isLoading ? (
          <div className="no-print rounded-xl border border-hairline bg-card p-6 text-sm text-muted">
            Memuat data pesanan...
          </div>
        ) : loadError ? (
          <section
            role="alert"
            className="no-print max-w-2xl rounded-xl border border-hairline bg-card p-6"
          >
            <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
              KONEKSI TERGANGGU
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Data pesanan belum dapat dimuat
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {loadError}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setReloadTick((prev) => prev + 1)}
                className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
              >
                Muat Ulang
              </button>
              <a
                href={buildWhatsAppSupportUrl(queryCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg border border-hairline bg-card px-4 py-2.5 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
              >
                Hubungi WhatsApp Admin
              </a>
            </div>
          </section>
        ) : !queryCode ? (
          /* State tanpa kode: tampilkan riwayat pesanan nyata di perangkat ini jika ada */
          <section className="no-print rounded-xl border border-hairline bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Riwayat Pesanan di Perangkat Ini
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Menampilkan pesanan nyata yang pernah Anda buat melalui browser ini.
                </p>
              </div>
              <span className="font-mono text-xs text-muted">
                {localOrders.length} PESANAN
              </span>
            </div>

            {localOrders.length > 0 ? (
              <ul className="divide-y divide-hairline">
                {localOrders.map((item) => {
                  const statusInfo =
                    ORDER_STATUSES[item.status] ??
                    ORDER_STATUSES.menunggu_pembayaran;
                  return (
                    <li key={item.orderCode} className="py-3.5">
                      <Link
                        to={`/tracker?code=${encodeURIComponent(item.orderCode)}`}
                        className="flex flex-col gap-2 no-underline transition-colors duration-150 hover:text-pine sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-pine">
                              {item.orderCode}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                                item.isExpress
                                  ? 'bg-terracotta-soft text-terracotta'
                                  : 'border border-hairline bg-paper text-muted'
                              }`}
                            >
                              {statusInfo.label.toUpperCase()}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium text-ink">
                            {item.itemName}{' '}
                            <span className="font-mono text-xs text-muted">
                              ({item.sku})
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                          <span className="font-mono text-sm font-semibold text-ink">
                            {formatIDR(item.totalPrice)}
                          </span>
                          <span className="font-mono text-xs text-muted">
                            Buka Detail →
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="py-6">
                <p className="m-0 text-sm text-muted">
                  Belum ada riwayat pesanan tersimpan di perangkat ini. Masukkan Kode Order dari nota Anda di kolom pencarian atas, atau pilih layanan terlebih dahulu di Katalog.
                </p>
                <div className="mt-4">
                  <Link
                    to="/#katalog"
                    className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
                  >
                    Lihat Katalog Layanan
                  </Link>
                </div>
              </div>
            )}
          </section>
        ) : !order ? (
          /* State Kode Order tidak ditemukan */
          <section className="no-print max-w-2xl rounded-xl border border-hairline bg-card p-6">
            <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
              KODE TIDAK DITEMUKAN
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Pesanan <span className="font-mono">{queryCode}</span> belum tercatat
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Periksa kembali penulisan Kode Order Anda (contoh format:{' '}
              <span className="font-mono text-ink">RHT-261208-7K4P</span>). Jika Anda memesan dari perangkat berbeda atau membutuhkan pengecekan manual, silakan hubungi admin studio kami.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
              <Link
                to="/#katalog"
                className="inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
              >
                Kembali ke Katalog
              </Link>
              <a
                href={buildWhatsAppSupportUrl(queryCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg border border-hairline bg-card px-4 py-2.5 text-sm font-semibold text-ink no-underline transition-colors duration-150 hover:border-ink"
              >
                Hubungi WhatsApp Admin
              </a>
            </div>
          </section>
        ) : (
          /* State Pesanan Ditemukan */
          <div className="space-y-6">
            <OrderProgressStepper order={order} />

            {Boolean(order.adminNotes?.trim()) &&
              order.status !== 'preview_revisi' &&
              order.status !== 'selesai' && (
                <section
                  aria-label="Catatan dari Tim REHAT"
                  className="no-print rounded-xl border border-pine bg-card p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-ink">
                      Catatan dari Tim REHAT
                    </h2>
                    <span className="rounded border border-pine bg-paper px-2.5 py-0.5 font-mono text-xs font-semibold text-pine">
                      PESAN STUDIO
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                    {order.adminNotes}
                  </p>
                </section>
              )}

            {order.status === 'menunggu_pembayaran' && (
              <section
                aria-label="Selesaikan pembayaran pesanan"
                className="no-print rounded-xl border border-hairline bg-card"
              >
                <PaymentProofUploader
                  order={order}
                  onOrderUpdated={handleOrderUpdated}
                  showNominalSummary
                  inputId="tracker-payment-proof-input"
                />
              </section>
            )}

            <HandoverHub order={order} />

            <ClientUpdatePanel
              key={order.orderCode}
              order={order}
              onOrderUpdated={handleOrderUpdated}
            />

            <DigitalReceipt order={order} />
          </div>
        )}
      </div>
    </main>
  );
}
