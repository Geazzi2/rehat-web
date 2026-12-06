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

const CATEGORY_LABELS = {
  akademik: 'Akademik & Karier',
  'web-interaktif': 'Web Interaktif',
  bundling: 'Bundling',
};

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

  const totalIncomingOrders = safeOrders.length;
  const verifiedOrderCount = verifiedOrders.length;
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
    pendingVerificationCount,
    waitingPaymentCount,
    verifiedRevenue,
    totalBaseRevenue,
    totalAddOnRevenue,
    averageOrderValue,
    averageBasePrice,
    addOnLiftPercent,
    addOnAttachRate,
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
