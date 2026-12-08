import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BRAND_META,
  BUNDLES,
  calculateOrderQuote,
  formatIDR,
  getCatalogItemBySku,
  getContextualAddOns,
} from '../data/catalog.js';
import { createOrder } from '../services/orderStore.js';
import PackagePicker from '../components/PackagePicker.jsx';
import CheckoutSummary from '../components/CheckoutSummary.jsx';
import CheckoutConfirmation from '../components/CheckoutConfirmation.jsx';

const FORM_ID = 'checkout-order-form';

function validateIndonesianWa(rawValue) {
  const digits = rawValue.replace(/[\s\-()]/g, '');
  return /^(\+62|62|0)8[1-9][0-9]{7,12}$/.test(digits);
}

function validateOptionalUrl(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    return Boolean(parsed.hostname && parsed.hostname.includes('.'));
  } catch {
    return false;
  }
}

function getBriefPlaceholder(sku) {
  const normalized = String(sku || '').trim().toUpperCase();
  if (normalized === 'AKD-CV-01' || normalized === 'BND-02') {
    return 'Tuliskan ringkasan riwayat pendidikan, pengalaman kerja/organisasi, keahlian, dan posisi yang dilamar (atau tempel link CV lama/Google Drive di kolom bawah).';
  }
  if (normalized === 'AKD-DOC-01') {
    return 'Jelaskan pedoman margin/font kampus, jumlah halaman, serta bagian yang perlu dirapikan. Tempel link Google Drive/dokumen di bawah jika sudah siap.';
  }
  if (
    normalized === 'AKD-PPT-01' ||
    normalized === 'AKD-PPT-02' ||
    normalized === 'BND-01'
  ) {
    return 'Jelaskan topik presentasi, nuansa warna yang diinginkan, dan target audiens. Tempel link materi/slide mentah di bawah jika ada.';
  }
  if (normalized.startsWith('WEB-') || normalized === 'BND-03') {
    return 'Tuliskan teks ucapan/bio, daftar momen/tautan, warna favorit, atau detail acara. Foto bisa lewat link Drive di bawah atau kirim via WhatsApp setelah checkout.';
  }
  return 'Jelaskan gaya tata letak yang diinginkan, pedoman margin/warna, tenggat waktu khusus, atau detail halaman.';
}

export default function CheckoutPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const skuParam = searchParams.get('sku')?.trim().toUpperCase() || '';
  const initialItem = getCatalogItemBySku(skuParam);

  const [selectedSku, setSelectedSku] = useState(initialItem?.sku || '');
  const [showPackagePicker, setShowPackagePicker] = useState(!initialItem);
  const [selectedAddOnSkus, setSelectedAddOnSkus] = useState([]);

  const [customerName, setCustomerName] = useState('');
  const [customerWa, setCustomerWa] = useState('');
  const [briefText, setBriefText] = useState('');
  const [assetLink, setAssetLink] = useState('');
  const [webRecipientName, setWebRecipientName] = useState('');
  const [webEventTitle, setWebEventTitle] = useState('');
  const [ethicsAccepted, setEthicsAccepted] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const activeItem = useMemo(
    () => getCatalogItemBySku(selectedSku),
    [selectedSku],
  );

  const contextualAddOns = useMemo(
    () => (activeItem ? getContextualAddOns(activeItem.sku) : []),
    [activeItem],
  );

  const slaAddOns = useMemo(
    () => contextualAddOns.filter((addon) => addon.exclusiveGroup === 'sla-speed'),
    [contextualAddOns],
  );

  const featureAddOns = useMemo(
    () => contextualAddOns.filter((addon) => addon.exclusiveGroup !== 'sla-speed'),
    [contextualAddOns],
  );

  const activeSlaAddOnSku = useMemo(() => {
    const found = slaAddOns.find((addon) =>
      selectedAddOnSkus.includes(addon.sku),
    );
    return found ? found.sku : '';
  }, [slaAddOns, selectedAddOnSkus]);

  const quote = useMemo(
    () =>
      activeItem
        ? calculateOrderQuote(activeItem.sku, selectedAddOnSkus)
        : null,
    [activeItem, selectedAddOnSkus],
  );

  const isWebIncluded = Boolean(
    activeItem &&
      (activeItem.category === 'web-interaktif' ||
        activeItem.sku === 'BND-02' ||
        activeItem.sku === 'BND-03'),
  );

  const recommendedBundle = useMemo(() => {
    if (!activeItem || activeItem.type === 'bundle') return null;
    return (
      BUNDLES.find((bundle) =>
        bundle.includedItems.some((entry) => entry.sku === activeItem.sku),
      ) ?? null
    );
  }, [activeItem]);

  function handleSelectPackage(nextSku) {
    setSelectedSku(nextSku);
    setShowPackagePicker(false);
    setSearchParams({ sku: nextSku }, { replace: true });

    const nextApplicable = new Set(
      getContextualAddOns(nextSku).map((addon) => addon.sku),
    );
    setSelectedAddOnSkus((prev) => prev.filter((sku) => nextApplicable.has(sku)));
  }

  function handleSelectSlaSpeed(targetSku) {
    setSelectedAddOnSkus((prev) => {
      const withoutSla = prev.filter(
        (sku) => !slaAddOns.some((sla) => sla.sku === sku),
      );
      if (!targetSku || targetSku === activeSlaAddOnSku) {
        return withoutSla;
      }
      return [...withoutSla, targetSku];
    });
  }

  function handleToggleFeatureAddOn(targetSku) {
    setSelectedAddOnSkus((prev) =>
      prev.includes(targetSku)
        ? prev.filter((sku) => sku !== targetSku)
        : [...prev, targetSku],
    );
  }

  async function handleSubmitOrder(event) {
    event.preventDefault();
    if (!activeItem || !quote) return;

    const nextErrors = {};
    if (customerName.trim().length < 2) {
      nextErrors.customerName = 'Masukkan nama pemesan minimal 2 karakter.';
    }
    if (!validateIndonesianWa(customerWa)) {
      nextErrors.customerWa =
        'Masukkan nomor WhatsApp Indonesia yang valid (mis. 081234567890 atau 6281234567890).';
    }
    if (briefText.trim().length < 10) {
      nextErrors.briefText =
        'Tuliskan deskripsi singkat kebutuhan minimal 10 karakter agar pengerjaan tepat sasaran.';
    }
    if (!validateOptionalUrl(assetLink)) {
      nextErrors.assetLink =
        'Format tautan materi tidak valid. Gunakan URL lengkap (mis. https://drive.google.com/...).';
    }
    if (!ethicsAccepted) {
      nextErrors.ethicsAccepted =
        'Centang persetujuan etika layanan sebelum membuat pesanan.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstErrorField = Object.keys(nextErrors)[0];
      const fieldEl = document.getElementById(`field-${firstErrorField}`);
      if (fieldEl) {
        fieldEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        fieldEl.focus();
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const savedOrder = await createOrder({
        sku: activeItem.sku,
        itemName: activeItem.name,
        category: activeItem.category,
        basePrice: quote.basePrice,
        selectedAddOns: quote.activeAddOns,
        totalPrice: quote.totalPrice,
        finalSlaHours: quote.slaHours,
        isExpress: quote.isExpress,
        totalRevisions: quote.totalRevisions,
        activeMonths: quote.activeMonths,
        hasWatermark: quote.hasWatermark,
        customerName,
        customerWa,
        briefText,
        assetLink,
        webRecipientName: isWebIncluded ? webRecipientName : '',
        webEventTitle: isWebIncluded ? webEventTitle : '',
      });

      setCreatedOrder(savedOrder);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors({
        submit:
          err.message || 'Gagal menyimpan pesanan. Silakan coba kembali.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdOrder) {
    return (
      <main>
        <CheckoutConfirmation
          order={createdOrder}
          onOrderUpdated={setCreatedOrder}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 pb-20 sm:px-8 sm:py-12 lg:pb-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          Modular Checkout
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Sesuaikan paket dasar dengan micro add-ons kontekstual. Total tagihan, estimasi SLA, dan kuota revisi dihitung otomatis sebelum pesanan dibuat.
        </p>
      </div>

      {showPackagePicker || !activeItem ? (
        <div className="mt-8">
          <PackagePicker
            selectedSku={selectedSku}
            onSelectSku={handleSelectPackage}
            onClose={() => setShowPackagePicker(false)}
            showCloseButton={Boolean(activeItem)}
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: 1 Panel Kerja Datar, 4 Bagian Dipisah Garis Tipis (No Nested Cards) */}
          <form
            id={FORM_ID}
            onSubmit={handleSubmitOrder}
            noValidate
            className="rounded-xl border border-hairline bg-card lg:col-span-7 xl:col-span-8"
          >
            {/* Bagian 1: Ringkasan Paket Dasar */}
            <section className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
                      {activeItem.sku}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      SLA DEFAULT {activeItem.slaHours} JAM
                    </span>
                    {activeItem.isBestSeller && (
                      <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                        BEST SELLER
                      </span>
                    )}
                    {activeItem.savings > 0 && (
                      <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                        HEMAT {formatIDR(activeItem.savings)}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-display text-xl font-bold text-ink sm:text-2xl">
                    {activeItem.name}
                  </h2>

                  {activeItem.compositionLabel && (
                    <p className="mt-1 font-mono text-xs text-muted">
                      Komposisi bundling: {activeItem.compositionLabel}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPackagePicker(true)}
                  className="shrink-0 rounded-lg border border-hairline bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-ink"
                >
                  Ganti Paket
                </button>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-1.5 text-sm text-muted sm:grid-cols-2">
                {activeItem.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pine"
                    />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
                <span>
                  Harga dasar:{' '}
                  <strong className="font-mono font-semibold text-ink">
                    {formatIDR(activeItem.price)}
                  </strong>
                </span>
                <span>
                  Kuota revisi dasar:{' '}
                  <strong className="font-mono font-semibold text-ink">
                    {activeItem.revisions}x
                  </strong>
                </span>
                <span>
                  Output:{' '}
                  <strong className="font-medium text-ink">
                    {activeItem.deliverables.join(', ')}
                  </strong>
                </span>
              </div>

              {activeItem.hasWatermark && (
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Catatan paket dasar: halaman web menyertakan watermark kecil{' '}
                  <span className="font-mono text-ink">
                    &ldquo;{BRAND_META.defaultWatermarkText}&rdquo;
                  </span>
                  . Anda bisa menghapusnya dengan mencentang{' '}
                  <span className="font-mono text-ink">ADD-WM</span> di bawah.
                </p>
              )}
            </section>

            {/* Smart Upsell Bundling Otomatis (1 Strip Tipis, Bukan Nested Card) */}
            {recommendedBundle && (
              <div
                aria-label="Rekomendasi hemat bundling"
                className="flex flex-col gap-3 border-t border-hairline bg-paper/70 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                      HEMAT {formatIDR(recommendedBundle.savings)}
                    </span>
                    <span className="font-mono text-xs font-semibold text-ink">
                      {recommendedBundle.sku}
                    </span>
                  </div>
                  <p className="m-0 mt-1.5 text-xs leading-relaxed text-muted">
                    Lebih hemat dengan{' '}
                    <strong className="font-semibold text-ink">
                      {recommendedBundle.name}
                    </strong>{' '}
                    ({formatIDR(recommendedBundle.price)}): sudah termasuk{' '}
                    {recommendedBundle.compositionLabel}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(recommendedBundle.sku)}
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-pine bg-card px-3.5 py-2 font-mono text-xs font-semibold text-pine transition-colors duration-150 hover:bg-pine hover:text-card"
                >
                  Beralih ke {recommendedBundle.sku}
                </button>
              </div>
            )}

            {/* Bagian 2: Micro Add-Ons Kontekstual */}
            <section className="border-t border-hairline p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-ink">
                  Micro Add-Ons Kontekstual
                </h2>
                <span className="font-mono text-xs text-muted">
                  RELEVAN UNTUK {activeItem.sku}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                Seluruh add-on bersifat opsional. Hanya opsi yang sesuai untuk paket ini yang ditampilkan.
              </p>

              {/* Sub-kelompok A: Percepatan SLA (Eksklusif) */}
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ink">
                    PERCEPATAN SLA (PILIH SALAH SATU)
                  </span>
                  {activeSlaAddOnSku && (
                    <button
                      type="button"
                      onClick={() => handleSelectSlaSpeed('')}
                      className="text-xs font-semibold text-terracotta underline"
                    >
                      Kembalikan ke Reguler
                    </button>
                  )}
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    aria-pressed={!activeSlaAddOnSku}
                    onClick={() => handleSelectSlaSpeed('')}
                    className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors duration-150 ${
                      !activeSlaAddOnSku
                        ? 'border-pine bg-paper'
                        : 'border-hairline bg-card hover:border-ink'
                    }`}
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-muted">
                        REGULER
                      </span>
                      <p className="mt-1 text-sm font-semibold text-ink">
                        Standar {activeItem.slaHours} Jam
                      </p>
                    </div>
                    <span className="mt-2 font-mono text-xs font-semibold text-pine">
                      +Rp0
                    </span>
                  </button>

                  {slaAddOns.map((addon) => {
                    const isActive = activeSlaAddOnSku === addon.sku;
                    return (
                      <button
                        key={addon.sku}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleSelectSlaSpeed(addon.sku)}
                        className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors duration-150 ${
                          isActive
                            ? 'border-terracotta bg-terracotta-soft'
                            : 'border-hairline bg-card hover:border-terracotta'
                        }`}
                      >
                        <div>
                          <span
                            className={`font-mono text-xs font-semibold ${
                              isActive ? 'text-terracotta' : 'text-muted'
                            }`}
                          >
                            {addon.sku}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            {addon.name}
                          </p>
                        </div>
                        <span
                          className={`mt-2 font-mono text-xs font-semibold ${
                            isActive ? 'text-terracotta' : 'text-ink'
                          }`}
                        >
                          +{formatIDR(addon.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sub-kelompok B: Tambahan Fitur Lainnya */}
              <div className="mt-6">
                <span className="font-mono text-xs font-semibold text-ink">
                  TAMBAHAN FITUR &amp; KAPASITAS
                </span>

                <div className="mt-2.5 divide-y divide-hairline border-y border-hairline">
                  {featureAddOns.map((addon) => {
                    const isChecked = selectedAddOnSkus.includes(addon.sku);
                    return (
                      <label
                        key={addon.sku}
                        className={`flex cursor-pointer items-start justify-between gap-3 py-3.5 transition-colors duration-150 ${
                          isChecked ? 'bg-paper/80 px-2.5 -mx-2.5 rounded-lg' : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleFeatureAddOn(addon.sku)}
                            className="mt-1 h-4 w-4 shrink-0 accent-pine"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-medium text-muted">
                                {addon.sku}
                              </span>
                              <span className="text-sm font-semibold text-ink">
                                {addon.name}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted">
                              {addon.description}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 font-mono text-sm font-semibold text-ink">
                          +{formatIDR(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Bagian 3: Formulir Brief & Materi */}
            <section className="border-t border-hairline p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-ink">
                Brief &amp; Data Pemesan
              </h2>
              <p className="mt-1 text-xs text-muted">
                Isi data kontak dan catatan pengerjaan agar tim studio bisa langsung mengeksekusi setelah pembayaran terverifikasi.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="field-customerName"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    NAMA PEMESAN *
                  </label>
                  <input
                    id="field-customerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.customerName) {
                        setErrors((prev) => ({ ...prev, customerName: '' }));
                      }
                    }}
                    placeholder="Contoh: Dinda Kartika"
                    className={`mt-1.5 w-full rounded-lg border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none ${
                      errors.customerName ? 'border-terracotta' : 'border-hairline'
                    }`}
                  />
                  {errors.customerName && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-terracotta">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="field-customerWa"
                    className="block font-mono text-xs font-medium text-muted"
                  >
                    NOMOR WHATSAPP *
                  </label>
                  <input
                    id="field-customerWa"
                    type="tel"
                    inputMode="tel"
                    value={customerWa}
                    onChange={(e) => {
                      setCustomerWa(e.target.value);
                      if (errors.customerWa) {
                        setErrors((prev) => ({ ...prev, customerWa: '' }));
                      }
                    }}
                    placeholder="081234567890"
                    className={`mt-1.5 w-full rounded-lg border bg-paper px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none ${
                      errors.customerWa ? 'border-terracotta' : 'border-hairline'
                    }`}
                  />
                  {errors.customerWa && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-terracotta">
                      {errors.customerWa}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="field-briefText"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  DESKRIPSI / BRIEF KEBUTUHAN *
                </label>
                <textarea
                  id="field-briefText"
                  rows={4}
                  value={briefText}
                  onChange={(e) => {
                    setBriefText(e.target.value);
                    if (errors.briefText) {
                      setErrors((prev) => ({ ...prev, briefText: '' }));
                    }
                  }}
                  placeholder={getBriefPlaceholder(activeItem.sku)}
                  className={`mt-1.5 w-full rounded-lg border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none ${
                    errors.briefText ? 'border-terracotta' : 'border-hairline'
                  }`}
                />
                {errors.briefText && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-terracotta">
                    {errors.briefText}
                  </p>
                )}
              </div>

              <div className="mt-4">
                <label
                  htmlFor="field-assetLink"
                  className="block font-mono text-xs font-medium text-muted"
                >
                  TAUTAN MATERI (GOOGLE DRIVE / CANVA / DOKUMEN)
                </label>
                <input
                  id="field-assetLink"
                  type="url"
                  value={assetLink}
                  onChange={(e) => {
                    setAssetLink(e.target.value);
                    if (errors.assetLink) {
                      setErrors((prev) => ({ ...prev, assetLink: '' }));
                    }
                  }}
                  placeholder="https://drive.google.com/..."
                  className={`mt-1.5 w-full rounded-lg border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none ${
                    errors.assetLink ? 'border-terracotta' : 'border-hairline'
                  }`}
                />
                {errors.assetLink ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-terracotta">
                    {errors.assetLink}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-muted">
                    Opsional — boleh dikosongkan jika file/foto lebih nyaman dikirim langsung via WhatsApp setelah mendapat Kode Order.
                  </p>
                )}
              </div>

              {isWebIncluded && (
                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-hairline pt-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="field-webRecipientName"
                      className="block font-mono text-xs font-medium text-muted"
                    >
                      NAMA PENERIMA / TIM SASARAN (OPSIONAL)
                    </label>
                    <input
                      id="field-webRecipientName"
                      type="text"
                      value={webRecipientName}
                      onChange={(e) => setWebRecipientName(e.target.value)}
                      placeholder="Contoh: Nadia / Tim HRD Nusantara"
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="field-webEventTitle"
                      className="block font-mono text-xs font-medium text-muted"
                    >
                      JUDUL ACARA / TEMA HALAMAN (OPSIONAL)
                    </label>
                    <input
                      id="field-webEventTitle"
                      type="text"
                      value={webEventTitle}
                      onChange={(e) => setWebEventTitle(e.target.value)}
                      placeholder="Contoh: Rekap 2026 / Syukuran Wisuda"
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Bagian 4: Persetujuan Etika Layanan (Wajib) */}
            <section className="border-t border-hairline p-5 sm:p-6">
              <label
                htmlFor="field-ethicsAccepted"
                className="flex cursor-pointer items-start gap-3"
              >
                <input
                  id="field-ethicsAccepted"
                  type="checkbox"
                  checked={ethicsAccepted}
                  onChange={(e) => {
                    setEthicsAccepted(e.target.checked);
                    if (errors.ethicsAccepted) {
                      setErrors((prev) => ({ ...prev, ethicsAccepted: '' }));
                    }
                  }}
                  className="mt-1 h-4 w-4 shrink-0 accent-pine"
                />
                <span className="text-sm leading-relaxed text-ink">
                  Saya menyatakan bahwa materi mentah yang diserahkan adalah milik saya sendiri dan memahami bahwa{' '}
                  <strong className="font-semibold">
                    REHAT khusus menangani rekayasa tampilan, tata letak, dan formatting
                  </strong>{' '}
                  (bukan jasa joki pengerjaan isi tugas akademik atau karya ilmiah).
                </span>
              </label>

              {errors.ethicsAccepted && (
                <p role="alert" className="mt-2 text-xs font-medium text-terracotta">
                  {errors.ethicsAccepted}
                </p>
              )}

              {errors.submit && (
                <p role="alert" className="mt-3 text-xs font-medium text-terracotta">
                  {errors.submit}
                </p>
              )}
            </section>
          </form>

          {/* Kolom Kanan: Sticky Ringkasan & Kalkulator Real-Time */}
          <div className="lg:col-span-5 xl:col-span-4">
            <CheckoutSummary
              quote={quote}
              formId={FORM_ID}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}
    </main>
  );
}
