/**
 * Abstraksi penyimpanan pesanan asinkron (localStorage untuk tahap frontend).
 * Seluruh kontrak fungsi berbentuk Promise/async dengan struktur field datar
 * agar siap dihubungkan ke Supabase tanpa mengubah komponen UI.
 */

const STORAGE_KEY = 'rehat_orders_v1';

export const ORDER_STATUSES = {
  menunggu_pembayaran: {
    key: 'menunggu_pembayaran',
    label: 'Menunggu Pembayaran',
    tone: 'muted',
  },
  menunggu_verifikasi: {
    key: 'menunggu_verifikasi',
    label: 'Menunggu Verifikasi',
    tone: 'terracotta',
  },
  diproses: {
    key: 'diproses',
    label: 'Sedang Diproses',
    tone: 'pine',
  },
  preview_revisi: {
    key: 'preview_revisi',
    label: 'Preview / Revisi',
    tone: 'pine',
  },
  selesai: {
    key: 'selesai',
    label: 'Selesai',
    tone: 'pine',
  },
};

function readRawOrders() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRawOrders(orders) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function formatDateSegment(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

export function generateOrderCode(existingOrders = [], now = new Date()) {
  const datePart = formatDateSegment(now);
  const prefix = `RHT-${datePart}-`;
  const usedCodes = new Set(existingOrders.map((order) => order.orderCode));

  const todayCount = existingOrders.filter((order) =>
    String(order.orderCode || '').startsWith(prefix),
  ).length;

  for (let seq = todayCount + 1; seq <= 999; seq += 1) {
    const candidate = `${prefix}${String(seq).padStart(3, '0')}`;
    if (!usedCodes.has(candidate)) {
      return candidate;
    }
  }

  const fallback = Math.floor(100 + Math.random() * 900);
  return `${prefix}${fallback}`;
}

export async function listOrders() {
  const orders = readRawOrders();
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getOrderByCode(orderCode) {
  if (!orderCode) return null;
  const normalized = String(orderCode).trim().toUpperCase();
  const orders = readRawOrders();
  return (
    orders.find((order) => String(order.orderCode).toUpperCase() === normalized) ??
    null
  );
}

export async function createOrder({
  sku,
  itemName,
  category,
  basePrice,
  selectedAddOns = [],
  totalPrice,
  finalSlaHours,
  isExpress = false,
  totalRevisions = 1,
  activeMonths = null,
  hasWatermark = false,
  customerName,
  customerWa,
  briefText,
  assetLink = '',
  webRecipientName = '',
  webEventTitle = '',
}) {
  const orders = readRawOrders();
  const nowIso = new Date().toISOString();
  const orderCode = generateOrderCode(orders);

  const newOrder = {
    orderCode,
    sku,
    itemName,
    category,
    basePrice: Number(basePrice) || 0,
    selectedAddOns: selectedAddOns.map((addon) => ({
      sku: addon.sku,
      name: addon.name,
      price: Number(addon.price) || 0,
    })),
    totalPrice: Number(totalPrice) || 0,
    finalSlaHours: Number(finalSlaHours) || 24,
    isExpress: Boolean(isExpress),
    totalRevisions: Number(totalRevisions) || 1,
    activeMonths: activeMonths ?? null,
    hasWatermark: Boolean(hasWatermark),
    customerName: String(customerName || '').trim(),
    customerWa: String(customerWa || '').trim(),
    briefText: String(briefText || '').trim(),
    assetLink: String(assetLink || '').trim(),
    webRecipientName: String(webRecipientName || '').trim(),
    webEventTitle: String(webEventTitle || '').trim(),
    attachmentName: '',
    paymentProofDataUrl: '',
    status: 'menunggu_pembayaran',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  orders.unshift(newOrder);
  writeRawOrders(orders);
  return newOrder;
}

export async function attachPaymentProof(
  orderCode,
  { attachmentName, paymentProofDataUrl },
) {
  const normalized = String(orderCode || '').trim().toUpperCase();
  const orders = readRawOrders();
  const index = orders.findIndex(
    (order) => String(order.orderCode).toUpperCase() === normalized,
  );

  if (index === -1) {
    throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
  }

  const updated = {
    ...orders[index],
    attachmentName: String(attachmentName || ''),
    paymentProofDataUrl: String(paymentProofDataUrl || ''),
    status: 'menunggu_verifikasi',
    updatedAt: new Date().toISOString(),
  };

  orders[index] = updated;
  writeRawOrders(orders);
  return updated;
}

export async function updateOrderStatus(orderCode, nextStatus) {
  if (!ORDER_STATUSES[nextStatus]) {
    throw new Error(`Status pesanan tidak valid: ${nextStatus}`);
  }
  const normalized = String(orderCode || '').trim().toUpperCase();
  const orders = readRawOrders();
  const index = orders.findIndex(
    (order) => String(order.orderCode).toUpperCase() === normalized,
  );

  if (index === -1) {
    throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
  }

  const updated = {
    ...orders[index],
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };

  orders[index] = updated;
  writeRawOrders(orders);
  return updated;
}
