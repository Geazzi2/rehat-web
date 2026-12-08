/**
 * Utilitas murni untuk Admin Operations, Analitik Bisnis, Ekspor CSV (RFC 4180 + UTF-8 BOM),
 * dan pemetaan default Penerbit Halaman Web (/p/:slug).
 * 100% menghitung dari data pesanan nyata (tanpa data dummy/fiktif).
 */

import { ORDER_STATUSES } from '../services/orderStore.js';

export const VERIFIED_STATUS_KEYS = new Set([
  'diproses',
  'preview_revisi',
  'selesai',
]);

export const UNPAID_STATUS_KEYS = new Set([
  'menunggu_pembayaran',
  'menunggu_verifikasi',
]);

export function filterOrdersByPaymentScope(orders = [], scope = 'all') {
  const safeOrders = Array.isArray(orders) ? orders : [];
  if (scope === 'paid') {
    return safeOrders.filter((order) => VERIFIED_STATUS_KEYS.has(order?.status));
  }
  if (scope === 'unpaid') {
    return safeOrders.filter((order) => UNPAID_STATUS_KEYS.has(order?.status));
  }
  return [...safeOrders];
}

const CATEGORY_LABELS = {
  akademik: 'Akademik & Karier',
  'web-interaktif': 'Web Interaktif',
  bundling: 'Bundling',
};

function getWibDateKey(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    return year && month && day ? `${year}-${month}-${day}` : '';
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function formatWibShortDay(dateKey) {
  if (!dateKey) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
    }).format(new Date(`${dateKey}T12:00:00+07:00`));
  } catch {
    return dateKey;
  }
}

function formatWibFullDate(dateKey) {
  if (!dateKey) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${dateKey}T12:00:00+07:00`));
  } catch {
    return dateKey;
  }
}

/**
 * Menyamarkan nama pelanggan untuk keperluan laporan publik/PDF
 * (mis. "Diah Octaviani" -> "D*** O********").
 */
export function maskCustomerName(name) {
  const cleaned = String(name || '').trim();
  if (!cleaned) return '-';
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (word.length <= 1) return '*';
      return `${word[0]}${'*'.repeat(word.length - 1)}`;
    })
    .join(' ');
}

/**
 * Menyamarkan nomor WhatsApp untuk laporan publik/PDF
 * (mis. "089603263546" -> "0896-****-3546").
 */
export function maskWhatsApp(wa) {
  const digits = String(wa || '').replace(/\D/g, '');
  if (!digits) return '-';
  if (digits.length >= 8) {
    return `${digits.slice(0, 4)}-****-${digits.slice(-4)}`;
  }
  if (digits.length >= 4) {
    return `${digits.slice(0, 2)}-****-${digits.slice(-2)}`;
  }
  return '****';
}

/**
 * Mengurutkan pesanan berdasarkan prioritas operasional SLA:
 * 1. Pesanan aktif (bukan 'selesai') dengan isExpress: true paling atas (3 JAM sebelum 6 JAM).
 * 2. Pesanan aktif reguler (terbaru di atas).
 * 3. Pesanan selesai di bagian bawah (terbaru di atas).
 */
export function sortOrdersBySlaPriority(orders = []) {
  return [...orders].sort((a, b) => {
    const aDone = a.status === 'selesai' ? 1 : 0;
    const bDone = b.status === 'selesai' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;

    if (aDone === 0) {
      const aExpress = a.isExpress ? 0 : 1;
      const bExpress = b.isExpress ? 0 : 1;
      if (aExpress !== bExpress) return aExpress - bExpress;

      if (a.isExpress && b.isExpress) {
        const aSla = Number(a.finalSlaHours) || 24;
        const bSla = Number(b.finalSlaHours) || 24;
        if (aSla !== bSla) return aSla - bSla;
      }
    }

    const aTime = new Date(a.createdAt || 0).getTime();
    const bTime = new Date(b.createdAt || 0).getTime();
    return bTime - aTime;
  });
}

export function isWebOrder(order) {
  if (!order) return false;
  return (
    order.category === 'web-interaktif' ||
    order.sku === 'BND-02' ||
    order.sku === 'BND-03'
  );
}

export function resolveWebOrderDefaults(order) {
  if (!order) return null;

  let templateType = 'WEB-CRD-01';
  if (order.sku?.startsWith('WEB-')) {
    templateType = order.sku;
  } else if (order.sku === 'BND-02') {
    templateType = 'WEB-PRT-01';
  } else if (order.sku === 'BND-03') {
    templateType = 'WEB-CRD-01';
  }

  const addOnSkus = new Set(
    (order.selectedAddOns || []).map((addon) => addon.sku),
  );
  const removeWatermark = addOnSkus.has('ADD-WM') || !order.hasWatermark;
  const enableRsvp = addOnSkus.has('ADD-RSVP');

  const months = Number(order.activeMonths) || 1;
  const expiryDate = new Date();
  expiryDate.setMonth(expiryDate.getMonth() + months);

  const defaultSlug =
    order.webSlug ||
    `${String(order.customerName || 'halaman')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')}-${String(order.orderCode || '')
      .slice(-3)
      .toLowerCase()}`;

  return {
    slug: defaultSlug,
    orderCode: order.orderCode || '',
    templateType,
    title:
      order.webEventTitle ||
      (templateType === 'WEB-PRT-01'
        ? order.customerName || 'Profil Portofolio'
        : order.itemName || 'Halaman Spesial'),
    subtitle: '',
    senderName: order.customerName || '',
    messageBody: order.briefText || '',
    eventDateIso: '',
    eventLocation: '',
    mapsUrl: '',
    photoUrls: [],
    timelineItems: [],
    links: [],
    whatsappNumber: templateType === 'WEB-PRT-01' ? order.customerWa || '' : '',
    musicLabel: templateType === 'WEB-PRT-01' ? '' : 'Chime Bawaan Tema',
    musicUrl: '',
    removeWatermark,
    enableRsvp,
    expiresAt: expiryDate.toISOString(),
  };
}

export function computeBusinessAnalytics(orders = []) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const verifiedOrders = safeOrders.filter((order) =>
    VERIFIED_STATUS_KEYS.has(order.status),
  );
  const unpaidOrders = safeOrders.filter((order) =>
    UNPAID_STATUS_KEYS.has(order.status),
  );

  const totalIncomingOrders = safeOrders.length;
  const verifiedOrderCount = verifiedOrders.length;
  const unpaidOrderCount = unpaidOrders.length;
  const pendingVerificationCount = safeOrders.filter(
    (order) => order.status === 'menunggu_verifikasi',
  ).length;
  const waitingPaymentCount = safeOrders.filter(
    (order) => order.status === 'menunggu_pembayaran',
  ).length;

  const verifiedRevenue = verifiedOrders.reduce(
    (sum, order) => sum + (Number(order.totalPrice) || 0),
    0,
  );
  const unpaidPotentialRevenue = unpaidOrders.reduce(
    (sum, order) => sum + (Number(order.totalPrice) || 0),
    0,
  );
  const totalBaseRevenue = verifiedOrders.reduce(
    (sum, order) => sum + (Number(order.basePrice) || 0),
    0,
  );
  const totalAddOnRevenue = Math.max(0, verifiedRevenue - totalBaseRevenue);

  const averageOrderValue =
    verifiedOrderCount > 0 ? Math.round(verifiedRevenue / verifiedOrderCount) : 0;
  const averageBasePrice =
    verifiedOrderCount > 0 ? Math.round(totalBaseRevenue / verifiedOrderCount) : 0;

  const addOnLiftPercent =
    averageBasePrice > 0
      ? Number((((averageOrderValue - averageBasePrice) / averageBasePrice) * 100).toFixed(1))
      : 0;

  const ordersWithAddOns = verifiedOrders.filter(
    (order) => Array.isArray(order.selectedAddOns) && order.selectedAddOns.length > 0,
  ).length;

  const addOnAttachRate =
    verifiedOrderCount > 0
      ? Number(((ordersWithAddOns / verifiedOrderCount) * 100).toFixed(1))
      : 0;

  const conversionRatePercent =
    totalIncomingOrders > 0
      ? Number(((verifiedOrderCount / totalIncomingOrders) * 100).toFixed(1))
      : 0;

  // Performa SLA aktual untuk pesanan selesai
  const completedOrders = safeOrders.filter((order) => order.status === 'selesai');
  const completedOrderCount = completedOrders.length;
  let measuredCompletedCount = 0;
  let totalCompletionHours = 0;
  let onTimeCompletedCount = 0;

  for (const order of completedOrders) {
    if (!order.createdAt || !order.completedAt) continue;
    const startMs = new Date(order.createdAt).getTime();
    const endMs = new Date(order.completedAt).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
      continue;
    }
    const durationHours = (endMs - startMs) / (1000 * 60 * 60);
    measuredCompletedCount += 1;
    totalCompletionHours += durationHours;
    if (durationHours <= (Number(order.finalSlaHours) || 24)) {
      onTimeCompletedCount += 1;
    }
  }

  const averageCompletionHours =
    measuredCompletedCount > 0
      ? Number((totalCompletionHours / measuredCompletedCount).toFixed(1))
      : null;

  const slaOnTimeRatePercent =
    measuredCompletedCount > 0
      ? Number(((onTimeCompletedCount / measuredCompletedCount) * 100).toFixed(1))
      : null;

  // Tren harian kronologis berdasarkan tanggal kalender WIB (Asia/Jakarta)
  const dailyMap = new Map();
  for (const order of safeOrders) {
    const dateKey = getWibDateKey(order.createdAt);
    if (!dateKey) continue;
    const isVerified = VERIFIED_STATUS_KEYS.has(order.status);
    const bucket = dailyMap.get(dateKey) || {
      dateKey,
      label: formatWibShortDay(dateKey),
      totalOrders: 0,
      verifiedOrders: 0,
      revenue: 0,
    };
    bucket.totalOrders += 1;
    if (isVerified) {
      bucket.verifiedOrders += 1;
      bucket.revenue += Number(order.totalPrice) || 0;
    }
    dailyMap.set(dateKey, bucket);
  }

  const dailyTrend = [...dailyMap.values()].sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey),
  );

  const dateRangeLabel =
    dailyTrend.length === 0
      ? 'Belum ada transaksi'
      : dailyTrend.length === 1
        ? formatWibFullDate(dailyTrend[0].dateKey)
        : `${formatWibFullDate(dailyTrend[0].dateKey)} – ${formatWibFullDate(
            dailyTrend[dailyTrend.length - 1].dateKey,
          )}`;

  // Distribusi pendapatan per kategori
  const categoryTotals = {
    akademik: { key: 'akademik', label: CATEGORY_LABELS.akademik, revenue: 0, count: 0 },
    'web-interaktif': {
      key: 'web-interaktif',
      label: CATEGORY_LABELS['web-interaktif'],
      revenue: 0,
      count: 0,
    },
    bundling: { key: 'bundling', label: CATEGORY_LABELS.bundling, revenue: 0, count: 0 },
  };

  const skuMap = new Map();
  const addOnMap = new Map();

  for (const order of verifiedOrders) {
    const catKey = categoryTotals[order.category] ? order.category : 'akademik';
    categoryTotals[catKey].revenue += Number(order.totalPrice) || 0;
    categoryTotals[catKey].count += 1;

    const existingSku = skuMap.get(order.sku) || {
      sku: order.sku,
      name: order.itemName,
      count: 0,
      revenue: 0,
    };
    existingSku.count += 1;
    existingSku.revenue += Number(order.totalPrice) || 0;
    skuMap.set(order.sku, existingSku);

    for (const addon of order.selectedAddOns || []) {
      const existingAddOn = addOnMap.get(addon.sku) || {
        sku: addon.sku,
        name: addon.name,
        count: 0,
        revenue: 0,
      };
      existingAddOn.count += 1;
      existingAddOn.revenue += Number(addon.price) || 0;
      addOnMap.set(addon.sku, existingAddOn);
    }
  }

  const revenueByCategory = Object.values(categoryTotals).map((item) => ({
    ...item,
    sharePercent:
      verifiedRevenue > 0
        ? Number(((item.revenue / verifiedRevenue) * 100).toFixed(1))
        : 0,
  }));

  const topSkus = [...skuMap.values()].sort(
    (a, b) => b.count - a.count || b.revenue - a.revenue,
  );

  const topAddOns = [...addOnMap.values()].sort(
    (a, b) => b.count - a.count || b.revenue - a.revenue,
  );

  return {
    totalIncomingOrders,
    verifiedOrderCount,
    unpaidOrderCount,
    conversionRatePercent,
    pendingVerificationCount,
    waitingPaymentCount,
    completedOrderCount,
    averageCompletionHours,
    slaOnTimeRatePercent,
    verifiedRevenue,
    unpaidPotentialRevenue,
    totalBaseRevenue,
    totalAddOnRevenue,
    averageOrderValue,
    averageBasePrice,
    addOnLiftPercent,
    addOnAttachRate,
    dailyTrend,
    dateRangeLabel,
    revenueByCategory,
    topSkus,
    topAddOns,
  };
}

/**
 * RFC 4180 CSV escaping: bungkus dengan tanda kutip ganda bila mengandung koma,
 * tanda kutip, atau baris baru, dan gandakan tanda kutip internal.
 */
export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersCsv(orders = []) {
  const headers = [
    'Kode Order',
    'Tanggal',
    'Nama Pemesan',
    'WA',
    'SKU',
    'Nama Paket',
    'Kategori',
    'Harga Dasar',
    'Daftar Add-On',
    'Total Tagihan',
    'SLA (Jam)',
    'Status',
    'Tanggal Selesai',
  ];

  const rows = orders.map((order) => {
    const addOnSummary = (order.selectedAddOns || [])
      .map((addon) => `${addon.sku} ${addon.name}`)
      .join('; ');
    const statusLabel =
      ORDER_STATUSES[order.status]?.label || order.status || '';
    const categoryLabel =
      CATEGORY_LABELS[order.category] || order.category || '';

    return [
      order.orderCode || '',
      order.createdAt || '',
      order.customerName || '',
      order.customerWa || '',
      order.sku || '',
      order.itemName || '',
      categoryLabel,
      Number(order.basePrice) || 0,
      addOnSummary,
      Number(order.totalPrice) || 0,
      Number(order.finalSlaHours) || 0,
      statusLabel,
      order.completedAt || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvBody = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  return `\uFEFF${csvBody}`;
}
