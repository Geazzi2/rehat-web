/**
 * REHAT (Rekayasa Halaman & Tampilan)
 * Single Source of Truth untuk seluruh SKU layanan, paket bundling,
 * micro add-ons kontekstual, dan kalkulator harga + SLA dinamis.
 */

export const BRAND_META = {
  name: 'REHAT',
  fullName: 'Rekayasa Halaman & Tampilan',
  tagline: 'Kamu rehat, tampilan biar kami yang bereskan.',
  pricingStrategy: 'Low-Barrier Entry & Modular Add-On Pricing',
  startingPrice: 8000,
  defaultWatermarkText: 'Dibuat dengan REHAT',
};

export const SERVICE_CATEGORIES = [
  {
    id: 'akademik',
    label: 'Akademik & Karier',
    description: 'Perapihan dokumen, dek presentasi, dan CV siap kirim dengan ruang lingkup terukur.',
    hasDefaultWatermark: false,
  },
  {
    id: 'web-interaktif',
    label: 'Web Interaktif & Momen Spesial',
    description: 'Halaman web siap bagikan di /p/:slug. Paket dasar menyertakan watermark kecil "Dibuat dengan REHAT".',
    hasDefaultWatermark: true,
  },
  {
    id: 'bundling',
    label: 'Bundling',
    description: 'Kombinasi paket pilihan dengan harga hemat dibanding pemesanan terpisah.',
    hasDefaultWatermark: false,
  },
];

export const SERVICES = [
  // Kategori Akademik & Karier
  {
    sku: 'AKD-DOC-01',
    type: 'service',
    category: 'akademik',
    name: 'Rapihin Dokumen & Makalah',
    price: 8000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['PDF'],
    specs: ['Maks 15 halaman', 'Output PDF', '1x revisi'],
    activeMonths: null,
    hasWatermark: false,
    isBestSeller: false,
  },
  {
    sku: 'AKD-PPT-01',
    type: 'service',
    category: 'akademik',
    name: 'PPT Express Basic',
    price: 10000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['PDF'],
    specs: ['Maks 8 slide', 'Output PDF', '1x revisi'],
    activeMonths: null,
    hasWatermark: false,
    isBestSeller: false,
  },
  {
    sku: 'AKD-CV-01',
    type: 'service',
    category: 'akademik',
    name: 'CV ATS-Friendly',
    price: 10000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['PDF'],
    specs: ['1 halaman standar HRD', 'Output PDF', '1x revisi'],
    activeMonths: null,
    hasWatermark: false,
    isBestSeller: false,
  },
  {
    sku: 'AKD-PPT-02',
    type: 'service',
    category: 'akademik',
    name: 'PPT Pro Pitch',
    price: 18000,
    slaHours: 24,
    revisions: 2,
    deliverables: ['PDF', 'PPTX'],
    specs: ['Maks 15 slide', 'Output PDF & PPTX', '2x revisi'],
    activeMonths: null,
    hasWatermark: false,
    isBestSeller: true,
  },

  // Kategori Web Interaktif & Momen Spesial
  {
    sku: 'WEB-CRD-01',
    type: 'service',
    category: 'web-interaktif',
    name: 'Kartu Ucapan Web',
    price: 8000,
    slaHours: 12,
    revisions: 1,
    deliverables: ['Web Link /p/:slug'],
    specs: ['1 halaman animasi', 'Maks 3 foto', 'Musik tema', 'Aktif 1 bulan'],
    activeMonths: 1,
    hasWatermark: true,
    watermarkText: BRAND_META.defaultWatermarkText,
    isBestSeller: false,
  },
  {
    sku: 'WEB-RCP-01',
    type: 'service',
    category: 'web-interaktif',
    name: 'Web 2026 Recap',
    price: 12000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['Web Link /p/:slug'],
    specs: ['Timeline 2026', 'Maks 8 foto', 'Aktif 3 bulan'],
    activeMonths: 3,
    hasWatermark: true,
    watermarkText: BRAND_META.defaultWatermarkText,
    isBestSeller: true,
  },
  {
    sku: 'WEB-INV-01',
    type: 'service',
    category: 'web-interaktif',
    name: 'Undangan Web Mini',
    price: 15000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['Web Link /p/:slug'],
    specs: ['Info acara', 'Countdown', 'Peta Maps', 'Aktif 1 bulan'],
    activeMonths: 1,
    hasWatermark: true,
    watermarkText: BRAND_META.defaultWatermarkText,
    isBestSeller: false,
  },
  {
    sku: 'WEB-PRT-01',
    type: 'service',
    category: 'web-interaktif',
    name: 'Micro-Web Portfolio',
    price: 15000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['Web Link /p/:slug'],
    specs: ['Profil', 'Maks 5 link', 'Tombol WA', 'Aktif 3 bulan'],
    activeMonths: 3,
    hasWatermark: true,
    watermarkText: BRAND_META.defaultWatermarkText,
    isBestSeller: false,
  },
];

export const BUNDLES = [
  {
    sku: 'BND-01',
    type: 'bundle',
    category: 'bundling',
    name: 'Paket Siap Presentasi',
    includedItems: [
      { sku: 'AKD-DOC-01', qty: 1 },
      { sku: 'AKD-PPT-02', qty: 1 },
    ],
    compositionLabel: 'AKD-DOC-01 + AKD-PPT-02',
    normalPrice: 26000,
    price: 22000,
    savings: 4000,
    slaHours: 24,
    revisions: 2,
    deliverables: ['PDF Dokumen', 'PDF & PPTX Presentasi'],
    specs: ['Rapihin Dokumen & Makalah (maks 15 hal)', 'PPT Pro Pitch (maks 15 slide, PDF & PPTX)', 'Hemat Rp4.000'],
    activeMonths: null,
    hasWatermark: false,
    isBestSeller: false,
  },
  {
    sku: 'BND-02',
    type: 'bundle',
    category: 'bundling',
    name: 'Paket Siap Magang',
    includedItems: [
      { sku: 'AKD-CV-01', qty: 1 },
      { sku: 'WEB-PRT-01', qty: 1 },
    ],
    compositionLabel: 'AKD-CV-01 + WEB-PRT-01',
    normalPrice: 25000,
    price: 21000,
    savings: 4000,
    slaHours: 24,
    revisions: 1,
    deliverables: ['PDF CV ATS-Friendly', 'Web Link /p/:slug Portfolio'],
    specs: ['CV ATS-Friendly (1 hal standar HRD)', 'Micro-Web Portfolio (aktif 3 bulan)', 'Hemat Rp4.000'],
    activeMonths: 3,
    hasWatermark: true,
    watermarkText: BRAND_META.defaultWatermarkText,
    isBestSeller: false,
  },
  {
    sku: 'BND-03',
    type: 'bundle',
    category: 'bundling',
    name: 'Paket Akhir Tahun Duo',
    includedItems: [{ sku: 'WEB-CRD-01', qty: 2 }],
    compositionLabel: '2x WEB-CRD-01',
    normalPrice: 16000,
    price: 13000,
    savings: 3000,
    slaHours: 12,
    revisions: 1,
    deliverables: ['2x Web Link /p/:slug Kartu Ucapan'],
    specs: ['2x Kartu Ucapan Web (1 hal animasi, maks 3 foto/kartu)', 'Aktif 1 bulan per tautan', 'Hemat Rp3.000'],
    activeMonths: 1,
    hasWatermark: true,
    watermarkText: BRAND_META.defaultWatermarkText,
    isBestSeller: false,
  },
];

const ALL_CATALOG_SKUS = [
  ...SERVICES.map((item) => item.sku),
  ...BUNDLES.map((item) => item.sku),
];

const WEB_ENABLED_SKUS = [
  'WEB-CRD-01',
  'WEB-RCP-01',
  'WEB-INV-01',
  'WEB-PRT-01',
  'BND-02',
  'BND-03',
];

const WEB_MOMENT_SKUS = ['WEB-CRD-01', 'WEB-RCP-01', 'WEB-INV-01', 'BND-03'];

export const ADDONS = [
  // Universal
  {
    sku: 'ADD-EXP-6',
    scope: 'universal',
    name: 'Express 6 Jam',
    price: 7000,
    description: 'Percepat pengerjaan ke estimasi selesai 6 jam.',
    exclusiveGroup: 'sla-speed',
    slaOverrideHours: 6,
    isUrgency: true,
    applicableSkus: ALL_CATALOG_SKUS,
  },
  {
    sku: 'ADD-EXP-3',
    scope: 'universal',
    name: 'Super Kilat 3 Jam',
    price: 12000,
    description: 'Prioritas antrean tercepat dengan estimasi selesai 3 jam.',
    exclusiveGroup: 'sla-speed',
    slaOverrideHours: 3,
    isUrgency: true,
    applicableSkus: ALL_CATALOG_SKUS,
  },
  {
    sku: 'ADD-REV',
    scope: 'universal',
    name: 'Ekstra Revisi +2x',
    price: 4000,
    description: 'Menambah kuota revisi sebanyak +2 kali di luar paket dasar.',
    extraRevisions: 2,
    isUrgency: false,
    applicableSkus: ALL_CATALOG_SKUS,
  },

  // Akademik
  {
    sku: 'ADD-SRC',
    scope: 'akademik',
    name: 'File Mentah Editable',
    price: 5000,
    description: 'Sertakan berkas sumber yang dapat disunting ulang (DOCX/PPTX).',
    isUrgency: false,
    applicableSkus: ['AKD-DOC-01', 'AKD-PPT-01', 'AKD-CV-01', 'BND-01', 'BND-02'],
  },
  {
    sku: 'ADD-SPK',
    scope: 'akademik',
    name: 'Naskah Presentasi',
    price: 5000,
    description: 'Catatan pembicara (speaker notes) terstruktur per slide.',
    isUrgency: false,
    applicableSkus: ['AKD-PPT-01', 'AKD-PPT-02', 'BND-01'],
  },
  {
    sku: 'ADD-SLD',
    scope: 'akademik',
    name: 'Ekstra Kapasitas',
    price: 4000,
    description: 'Tambahan batas halaman dokumen atau jumlah slide presentasi.',
    isUrgency: false,
    applicableSkus: ['AKD-DOC-01', 'AKD-PPT-01', 'AKD-PPT-02', 'BND-01'],
  },
  {
    sku: 'ADD-CL',
    scope: 'akademik',
    name: 'Cover Letter',
    price: 5000,
    description: 'Surat lamaran kerja/magang yang serasi dengan format CV ATS.',
    isUrgency: false,
    applicableSkus: ['AKD-CV-01', 'BND-02'],
  },

  // Web Interaktif
  {
    sku: 'ADD-MUS',
    scope: 'web-interaktif',
    name: 'Custom Lagu',
    price: 3000,
    description: 'Ganti musik tema bawaan dengan lagu pilihan sendiri.',
    isUrgency: false,
    applicableSkus: WEB_MOMENT_SKUS,
  },
  {
    sku: 'ADD-QRG',
    scope: 'web-interaktif',
    name: 'Generator Nama Tamu + QR Code',
    price: 4000,
    description: 'Buat tautan personal nama penerima dan QR Code siap tempel di kado atau undangan fisik.',
    isUrgency: false,
    applicableSkus: WEB_MOMENT_SKUS,
  },
  {
    sku: 'ADD-RSVP',
    scope: 'web-interaktif',
    name: 'Form RSVP & Ucapan',
    price: 5000,
    description: 'Formulir konfirmasi kehadiran tamu beserta buku ucapan digital.',
    isUrgency: false,
    applicableSkus: ['WEB-INV-01'],
  },
  {
    sku: 'ADD-FOT',
    scope: 'web-interaktif',
    name: 'Ekstra Galeri',
    price: 4000,
    description: 'Tambahan slot foto pada galeri atau timeline halaman web.',
    isUrgency: false,
    applicableSkus: WEB_ENABLED_SKUS,
  },
  {
    sku: 'ADD-WM',
    scope: 'web-interaktif',
    name: 'Hapus Watermark REHAT',
    price: 5000,
    description: 'Menghilangkan label "Dibuat dengan REHAT" dari halaman web.',
    removesWatermark: true,
    isUrgency: false,
    applicableSkus: WEB_ENABLED_SKUS,
  },
  {
    sku: 'ADD-HST',
    scope: 'web-interaktif',
    name: 'Perpanjangan 1 Tahun',
    price: 8000,
    description: 'Memperpanjang masa aktif halaman /p/:slug selama +12 bulan.',
    extendsHostingMonths: 12,
    isUrgency: false,
    applicableSkus: WEB_ENABLED_SKUS,
  },
];

export const ALL_CATALOG_ITEMS = [...SERVICES, ...BUNDLES];

/**
 * Format angka nominal menjadi format Rupiah ringkas tanpa spasi: Rp8.000
 */
export function formatIDR(amount) {
  const numeric = Number(amount) || 0;
  const formatted = Math.abs(Math.round(numeric))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return numeric < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function getCatalogItemBySku(sku) {
  return ALL_CATALOG_ITEMS.find((item) => item.sku === sku) ?? null;
}

export function getAddOnBySku(sku) {
  return ADDONS.find((addon) => addon.sku === sku) ?? null;
}

export function getContextualAddOns(sku) {
  if (!sku) return [];
  return ADDONS.filter((addon) => addon.applicableSkus.includes(sku));
}

/**
 * Menghitung ringkasan harga, SLA, kuota revisi, masa aktif, dan status watermark
 * secara deterministik untuk Modular Checkout & Nota Digital.
 */
export function calculateOrderQuote(sku, selectedAddOnSkus = []) {
  const baseItem = getCatalogItemBySku(sku);
  if (!baseItem) {
    return null;
  }

  const applicableMap = new Map(
    getContextualAddOns(sku).map((addon) => [addon.sku, addon]),
  );

  // Deduplikasi dan terapkan aturan exclusiveGroup (pilihan terakhir menang)
  const resolvedByExclusiveGroup = new Map();
  const orderedUniqueSkus = [];

  for (const addOnSku of selectedAddOnSkus) {
    const addon = applicableMap.get(addOnSku);
    if (!addon) continue;

    if (addon.exclusiveGroup) {
      resolvedByExclusiveGroup.set(addon.exclusiveGroup, addon.sku);
    }
    if (!orderedUniqueSkus.includes(addon.sku)) {
      orderedUniqueSkus.push(addon.sku);
    }
  }

  const activeAddOns = orderedUniqueSkus
    .map((addOnSku) => applicableMap.get(addOnSku))
    .filter((addon) => {
      if (!addon) return false;
      if (!addon.exclusiveGroup) return true;
      return resolvedByExclusiveGroup.get(addon.exclusiveGroup) === addon.sku;
    });

  const addOnsTotal = activeAddOns.reduce((sum, addon) => sum + addon.price, 0);
  const totalPrice = baseItem.price + addOnsTotal;

  let slaHours = baseItem.slaHours;
  let isExpress = false;
  let totalRevisions = baseItem.revisions;
  let activeMonths = baseItem.activeMonths;
  let hasWatermark = Boolean(baseItem.hasWatermark);

  for (const addon of activeAddOns) {
    if (typeof addon.slaOverrideHours === 'number') {
      slaHours = Math.min(slaHours, addon.slaOverrideHours);
      isExpress = true;
    }
    if (typeof addon.extraRevisions === 'number') {
      totalRevisions += addon.extraRevisions;
    }
    if (typeof addon.extendsHostingMonths === 'number' && typeof activeMonths === 'number') {
      activeMonths += addon.extendsHostingMonths;
    }
    if (addon.removesWatermark) {
      hasWatermark = false;
    }
  }

  return {
    baseItem,
    activeAddOns,
    basePrice: baseItem.price,
    addOnsTotal,
    totalPrice,
    slaHours,
    isExpress,
    totalRevisions,
    activeMonths,
    hasWatermark,
  };
}
