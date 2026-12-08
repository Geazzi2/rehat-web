/**
 * Abstraksi penyimpanan pesanan asinkron dual-mode:
 * - Memakai PostgreSQL Supabase (tabel `orders`) saat env Supabase terkonfigurasi.
 * - Otomatis fallback ke localStorage saat env belum diisi.
 */

import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

const STORAGE_KEY = 'rehat_orders_v1';
const DEVICE_ORDER_CODES_KEY = 'rehat_device_order_codes_v1';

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
    label: 'Sedang Dikerjakan',
    tone: 'pine',
  },
  preview_revisi: {
    key: 'preview_revisi',
    label: 'Preview & Revisi',
    tone: 'pine',
  },
  selesai: {
    key: 'selesai',
    label: 'Selesai',
    tone: 'pine',
  },
};

export const ORDER_STATUS_STEPS = [
  ORDER_STATUSES.menunggu_pembayaran,
  ORDER_STATUSES.menunggu_verifikasi,
  ORDER_STATUSES.diproses,
  ORDER_STATUSES.preview_revisi,
  ORDER_STATUSES.selesai,
];

function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function normalizeClientUpdates(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((entry) => entry && typeof entry === 'object')
    .map((entry, idx) => ({
      id: String(entry.id || `upd-legacy-${idx}`),
      note: String(entry.note || '').trim(),
      linkUrl: normalizeExternalUrl(entry.linkUrl),
      fileName: String(entry.fileName || '').trim(),
      fileMime: String(entry.fileMime || '').trim(),
      fileDataUrl: String(entry.fileDataUrl || ''),
      createdAt: entry.createdAt || new Date().toISOString(),
    }));
}

function normalizeOrder(order) {
  if (!order || typeof order !== 'object') return null;
  return {
    orderCode: String(order.orderCode || '').trim().toUpperCase(),
    sku: String(order.sku || '').trim(),
    itemName: String(order.itemName || '').trim(),
    category: String(order.category || '').trim(),
    basePrice: Number(order.basePrice) || 0,
    selectedAddOns: Array.isArray(order.selectedAddOns)
      ? order.selectedAddOns
      : [],
    totalPrice: Number(order.totalPrice) || 0,
    finalSlaHours: Number(order.finalSlaHours) || 24,
    isExpress: Boolean(order.isExpress),
    totalRevisions: Number(order.totalRevisions) || 1,
    activeMonths:
      order.activeMonths === null || order.activeMonths === undefined
        ? null
        : Number(order.activeMonths),
    hasWatermark: Boolean(order.hasWatermark),
    customerName: String(order.customerName || '').trim(),
    customerWa: String(order.customerWa || '').trim(),
    briefText: String(order.briefText || '').trim(),
    assetLink: String(order.assetLink || '').trim(),
    webRecipientName: String(order.webRecipientName || '').trim(),
    webEventTitle: String(order.webEventTitle || '').trim(),
    attachmentName: String(order.attachmentName || ''),
    paymentProofDataUrl: String(order.paymentProofDataUrl || ''),
    status: ORDER_STATUSES[order.status]
      ? order.status
      : 'menunggu_pembayaran',
    deliverableUrl: String(order.deliverableUrl || ''),
    webSlug: String(order.webSlug || ''),
    adminNotes: String(order.adminNotes || ''),
    clientUpdates: normalizeClientUpdates(order.clientUpdates),
    createdAt: order.createdAt || new Date().toISOString(),
    updatedAt: order.updatedAt || new Date().toISOString(),
    completedAt: order.completedAt || null,
  };
}

export function orderToDbRow(order) {
  const normalized = normalizeOrder(order);
  if (!normalized) return null;
  return {
    order_code: normalized.orderCode,
    sku: normalized.sku,
    item_name: normalized.itemName,
    category: normalized.category,
    base_price: normalized.basePrice,
    selected_addons: normalized.selectedAddOns,
    total_price: normalized.totalPrice,
    final_sla_hours: normalized.finalSlaHours,
    is_express: normalized.isExpress,
    total_revisions: normalized.totalRevisions,
    active_months: normalized.activeMonths,
    has_watermark: normalized.hasWatermark,
    customer_name: normalized.customerName,
    customer_wa: normalized.customerWa,
    brief_text: normalized.briefText,
    asset_link: normalized.assetLink,
    web_recipient_name: normalized.webRecipientName,
    web_event_title: normalized.webEventTitle,
    attachment_name: normalized.attachmentName,
    payment_proof_data_url: normalized.paymentProofDataUrl,
    status: normalized.status,
    deliverable_url: normalized.deliverableUrl,
    web_slug: normalized.webSlug,
    admin_notes: normalized.adminNotes,
    client_updates: normalized.clientUpdates,
    created_at: normalized.createdAt,
    updated_at: normalized.updatedAt,
    completed_at: normalized.completedAt,
  };
}

export function dbRowToOrder(row) {
  if (!row || typeof row !== 'object') return null;
  return normalizeOrder({
    orderCode: row.order_code,
    sku: row.sku,
    itemName: row.item_name,
    category: row.category,
    basePrice: row.base_price,
    selectedAddOns: row.selected_addons,
    totalPrice: row.total_price,
    finalSlaHours: row.final_sla_hours,
    isExpress: row.is_express,
    totalRevisions: row.total_revisions,
    activeMonths: row.active_months,
    hasWatermark: row.has_watermark,
    customerName: row.customer_name,
    customerWa: row.customer_wa,
    briefText: row.brief_text,
    assetLink: row.asset_link,
    webRecipientName: row.web_recipient_name,
    webEventTitle: row.web_event_title,
    attachmentName: row.attachment_name,
    paymentProofDataUrl: row.payment_proof_data_url,
    status: row.status,
    deliverableUrl: row.deliverable_url,
    webSlug: row.web_slug,
    adminNotes: row.admin_notes,
    clientUpdates: row.client_updates,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  });
}

function readRawOrders() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(normalizeOrder).filter(Boolean)
      : [];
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

export function readDeviceOrderCodes() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(DEVICE_ORDER_CODES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [
      ...new Set(
        parsed.map((code) => String(code || '').trim().toUpperCase()).filter(Boolean),
      ),
    ];
  } catch {
    return [];
  }
}

export function rememberDeviceOrderCode(orderCode) {
  const normalized = String(orderCode || '').trim().toUpperCase();
  if (!normalized || typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  const existing = readDeviceOrderCodes();
  const next = [normalized, ...existing.filter((code) => code !== normalized)];
  window.localStorage.setItem(DEVICE_ORDER_CODES_KEY, JSON.stringify(next));
}

function formatDateSegment(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

const ORDER_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function createRandomOrderSuffix(length = 4) {
  const bytes = new Uint8Array(length);
  if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < length; i += 1) {
    suffix += ORDER_CODE_ALPHABET[bytes[i] % ORDER_CODE_ALPHABET.length];
  }
  return suffix;
}

export function generateOrderCode(existingOrders = [], now = new Date()) {
  const datePart = formatDateSegment(now);
  const prefix = `RHT-${datePart}-`;
  const usedCodes = new Set(
    existingOrders.map((order) =>
      String(typeof order === 'string' ? order : order?.orderCode || '')
        .trim()
        .toUpperCase(),
    ),
  );

  for (let attempt = 0; attempt < 64; attempt += 1) {
    const candidate = `${prefix}${createRandomOrderSuffix(4)}`;
    if (!usedCodes.has(candidate)) {
      return candidate;
    }
  }

  return `${prefix}${createRandomOrderSuffix(4)}`;
}

export async function listOrders() {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Gagal memuat daftar pesanan: ${error.message}`);
    }
    return (data || []).map(dbRowToOrder).filter(Boolean);
  }

  const orders = readRawOrders();
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

/**
 * Mengambil hanya riwayat pesanan yang pernah dibuat dari perangkat ini
 * (berdasarkan daftar kode di `rehat_device_order_codes_v1`), menjaga privasi
 * pembeli agar tidak melihat pesanan pelanggan lain di mode Supabase maupun lokal.
 */
export async function listMyDeviceOrders() {
  const deviceCodes = readDeviceOrderCodes();
  if (deviceCodes.length === 0) {
    return [];
  }

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .in('order_code', deviceCodes)
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Gagal memuat riwayat pesanan perangkat: ${error.message}`);
    }
    return (data || []).map(dbRowToOrder).filter(Boolean);
  }

  const allowedSet = new Set(deviceCodes);
  const orders = readRawOrders().filter((order) =>
    allowedSet.has(String(order.orderCode).toUpperCase()),
  );
  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getOrderByCode(orderCode) {
  if (!orderCode) return null;
  const normalized = String(orderCode).trim().toUpperCase();

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_code', normalized)
      .maybeSingle();
    if (error) {
      throw new Error(`Gagal mencari pesanan ${normalized}: ${error.message}`);
    }
    return data ? dbRowToOrder(data) : null;
  }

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
  const nowIso = new Date().toISOString();
  const basePayload = {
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
    deliverableUrl: '',
    webSlug: '',
    adminNotes: '',
    clientUpdates: [],
    completedAt: null,
    status: 'menunggu_pembayaran',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (isSupabaseConfigured()) {
    const todayPrefix = `RHT-${formatDateSegment()}-`;
    const { data: todayRows, error: queryError } = await supabase
      .from('orders')
      .select('order_code')
      .like('order_code', `${todayPrefix}%`);

    if (queryError) {
      throw new Error(`Gagal menyiapkan Kode Order: ${queryError.message}`);
    }

    const existingCodes = (todayRows || []).map((row) => row.order_code);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidateCode = generateOrderCode(existingCodes);

      const row = orderToDbRow({
        ...basePayload,
        orderCode: candidateCode,
      });

      const { data, error } = await supabase
        .from('orders')
        .insert(row)
        .select('*')
        .single();

      if (!error && data) {
        const created = dbRowToOrder(data);
        rememberDeviceOrderCode(created.orderCode);
        return created;
      }

      if (error?.code === '23505') {
        existingCodes.push(candidateCode);
        continue;
      }

      throw new Error(`Gagal menyimpan pesanan ke database: ${error?.message || 'Kesalahan tidak diketahui'}`);
    }

    throw new Error('Gagal membuat Kode Order unik setelah beberapa percobaan. Silakan coba lagi.');
  }

  const orders = readRawOrders();
  const orderCode = generateOrderCode(orders);
  const newOrder = normalizeOrder({
    ...basePayload,
    orderCode,
  });

  orders.unshift(newOrder);
  writeRawOrders(orders);
  rememberDeviceOrderCode(newOrder.orderCode);
  return newOrder;
}

export async function attachPaymentProof(
  orderCode,
  { attachmentName, paymentProofDataUrl },
) {
  const normalized = String(orderCode || '').trim().toUpperCase();
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('orders')
      .update({
        attachment_name: String(attachmentName || ''),
        payment_proof_data_url: String(paymentProofDataUrl || ''),
        status: 'menunggu_verifikasi',
        updated_at: nowIso,
      })
      .eq('order_code', normalized)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new Error(`Gagal menyimpan bukti pembayaran: ${error.message}`);
    }
    if (!data) {
      throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
    }
    return dbRowToOrder(data);
  }

  const orders = readRawOrders();
  const index = orders.findIndex(
    (order) => String(order.orderCode).toUpperCase() === normalized,
  );

  if (index === -1) {
    throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
  }

  const updated = normalizeOrder({
    ...orders[index],
    attachmentName: String(attachmentName || ''),
    paymentProofDataUrl: String(paymentProofDataUrl || ''),
    status: 'menunggu_verifikasi',
    updatedAt: nowIso,
  });

  orders[index] = updated;
  writeRawOrders(orders);
  return updated;
}

export async function updateOrderStatus(orderCode, nextStatus) {
  if (!ORDER_STATUSES[nextStatus]) {
    throw new Error(`Status pesanan tidak valid: ${nextStatus}`);
  }
  const normalized = String(orderCode || '').trim().toUpperCase();
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const existing = await getOrderByCode(normalized);
    if (!existing) {
      throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
    }

    const { data, error } = await supabase
      .from('orders')
      .update({
        status: nextStatus,
        completed_at:
          nextStatus === 'selesai'
            ? existing.completedAt || nowIso
            : existing.completedAt,
        updated_at: nowIso,
      })
      .eq('order_code', normalized)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Gagal memperbarui status pesanan: ${error.message}`);
    }
    return dbRowToOrder(data);
  }

  const orders = readRawOrders();
  const index = orders.findIndex(
    (order) => String(order.orderCode).toUpperCase() === normalized,
  );

  if (index === -1) {
    throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
  }

  const updated = normalizeOrder({
    ...orders[index],
    status: nextStatus,
    completedAt:
      nextStatus === 'selesai'
        ? orders[index].completedAt || nowIso
        : orders[index].completedAt,
    updatedAt: nowIso,
  });

  orders[index] = updated;
  writeRawOrders(orders);
  return updated;
}

export async function updateOrderHandover(
  orderCode,
  { deliverableUrl, webSlug, adminNotes, status, completedAt } = {},
) {
  const normalized = String(orderCode || '').trim().toUpperCase();
  if (status !== undefined && !ORDER_STATUSES[status]) {
    throw new Error(`Status pesanan tidak valid: ${status}`);
  }

  const nowIso = new Date().toISOString();

  function cleanSlugValue(rawSlug) {
    return String(rawSlug)
      .trim()
      .toLowerCase()
      .replace(/^\/?p\//, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  if (isSupabaseConfigured()) {
    const current = await getOrderByCode(normalized);
    if (!current) {
      throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
    }

    const nextStatus = status !== undefined ? status : current.status;
    const nextCompletedAt =
      completedAt !== undefined
        ? completedAt
        : nextStatus === 'selesai'
          ? current.completedAt || nowIso
          : current.completedAt;

    const patch = {
      deliverable_url:
        deliverableUrl !== undefined
          ? String(deliverableUrl).trim()
          : current.deliverableUrl,
      web_slug:
        webSlug !== undefined ? cleanSlugValue(webSlug) : current.webSlug,
      admin_notes:
        adminNotes !== undefined ? String(adminNotes).trim() : current.adminNotes,
      status: nextStatus,
      completed_at: nextCompletedAt,
      updated_at: nowIso,
    };

    const { data, error } = await supabase
      .from('orders')
      .update(patch)
      .eq('order_code', normalized)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Gagal memperbarui serah terima pesanan: ${error.message}`);
    }
    return dbRowToOrder(data);
  }

  const orders = readRawOrders();
  const index = orders.findIndex(
    (order) => String(order.orderCode).toUpperCase() === normalized,
  );

  if (index === -1) {
    throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
  }

  const current = orders[index];
  const nextStatus = status !== undefined ? status : current.status;
  const cleanedSlug =
    webSlug !== undefined ? cleanSlugValue(webSlug) : current.webSlug;

  const updated = normalizeOrder({
    ...current,
    deliverableUrl:
      deliverableUrl !== undefined
        ? String(deliverableUrl).trim()
        : current.deliverableUrl,
    webSlug: cleanedSlug,
    adminNotes:
      adminNotes !== undefined ? String(adminNotes).trim() : current.adminNotes,
    status: nextStatus,
    completedAt:
      completedAt !== undefined
        ? completedAt
        : nextStatus === 'selesai'
          ? current.completedAt || nowIso
          : current.completedAt,
    updatedAt: nowIso,
  });

  orders[index] = updated;
  writeRawOrders(orders);
  return updated;
}

export async function appendClientUpdate(
  orderCode,
  { note = '', linkUrl = '', fileName = '', fileMime = '', fileDataUrl = '' } = {},
) {
  const normalized = String(orderCode || '').trim().toUpperCase();
  const cleanNote = String(note || '').trim();
  const cleanLinkUrl = normalizeExternalUrl(linkUrl);
  const cleanFileDataUrl = String(fileDataUrl || '');

  if (!cleanNote && !cleanLinkUrl && !cleanFileDataUrl) {
    throw new Error(
      'Isi minimal salah satu: catatan, tautan materi, atau lampiran berkas sebelum mengirim.',
    );
  }

  const nowIso = new Date().toISOString();
  const newEntry = {
    id: `upd-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    note: cleanNote,
    linkUrl: cleanLinkUrl,
    fileName: String(fileName || '').trim(),
    fileMime: String(fileMime || '').trim(),
    fileDataUrl: cleanFileDataUrl,
    createdAt: nowIso,
  };

  if (isSupabaseConfigured()) {
    const current = await getOrderByCode(normalized);
    if (!current) {
      throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
    }

    const nextUpdates = [newEntry, ...(current.clientUpdates || [])];
    const { data, error } = await supabase
      .from('orders')
      .update({
        client_updates: nextUpdates,
        updated_at: nowIso,
      })
      .eq('order_code', normalized)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Gagal mengirim catatan/berkas susulan: ${error.message}`);
    }
    return dbRowToOrder(data);
  }

  const orders = readRawOrders();
  const index = orders.findIndex(
    (order) => String(order.orderCode).toUpperCase() === normalized,
  );

  if (index === -1) {
    throw new Error(`Pesanan ${normalized} tidak ditemukan.`);
  }

  const current = orders[index];
  const updated = normalizeOrder({
    ...current,
    clientUpdates: [newEntry, ...(current.clientUpdates || [])],
    updatedAt: nowIso,
  });

  orders[index] = updated;
  writeRawOrders(orders);
  return updated;
}

const DELIVERABLE_EXTENSION_MIME_MAP = {
  pdf: 'application/pdf',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ppt: 'application/vnd.ms-powerpoint',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  zip: 'application/zip',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

const DELIVERABLE_ALLOWED_MIMES = new Set([
  ...Object.values(DELIVERABLE_EXTENSION_MIME_MAP),
  'image/jpg',
  'application/x-zip-compressed',
]);

export function sanitizeDeliverableFileName(rawName) {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return 'file-hasil';

  const lastDot = trimmed.lastIndexOf('.');
  const hasExt = lastDot > 0 && lastDot < trimmed.length - 1;
  const rawBase = hasExt ? trimmed.slice(0, lastDot) : trimmed;
  const rawExt = hasExt
    ? trimmed
        .slice(lastDot + 1)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
    : '';

  const safeBase =
    rawBase
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'file-hasil';

  return rawExt ? `${safeBase}.${rawExt}` : safeBase;
}

export function validateDeliverableFile(
  file,
  { supabaseMode = isSupabaseConfigured() } = {},
) {
  if (!file) {
    throw new Error('Pilih file hasil pengerjaan terlebih dahulu.');
  }

  const rawName = String(file.name || '').trim();
  const lastDot = rawName.lastIndexOf('.');
  const ext =
    lastDot > 0 && lastDot < rawName.length - 1
      ? rawName.slice(lastDot + 1).toLowerCase()
      : '';
  const rawMime = String(file.type || '').toLowerCase().trim();

  let resolvedMime = '';
  if (ext && DELIVERABLE_EXTENSION_MIME_MAP[ext]) {
    if (
      rawMime &&
      rawMime !== 'application/octet-stream' &&
      DELIVERABLE_ALLOWED_MIMES.has(rawMime)
    ) {
      resolvedMime =
        rawMime === 'image/jpg'
          ? 'image/jpeg'
          : rawMime === 'application/x-zip-compressed'
            ? 'application/zip'
            : rawMime;
    } else {
      resolvedMime = DELIVERABLE_EXTENSION_MIME_MAP[ext];
    }
  } else if (!ext && rawMime && DELIVERABLE_ALLOWED_MIMES.has(rawMime)) {
    resolvedMime =
      rawMime === 'image/jpg'
        ? 'image/jpeg'
        : rawMime === 'application/x-zip-compressed'
          ? 'application/zip'
          : rawMime;
  }

  if (!resolvedMime) {
    throw new Error(
      'Format file tidak didukung. Gunakan PDF, PPTX, PPT, DOCX, DOC, ZIP, PNG, JPG, atau WEBP.',
    );
  }

  const maxMb = supabaseMode ? 25 : 3;
  const maxBytes = maxMb * 1024 * 1024;
  if (Number(file.size) > maxBytes) {
    throw new Error(
      `Ukuran file melebihi batas maksimal ${maxMb} MB${
        supabaseMode ? '' : ' pada mode penyimpanan lokal'
      }.`,
    );
  }

  return {
    resolvedMime,
    safeFileName: sanitizeDeliverableFileName(rawName),
    maxMb,
  };
}

function readDeliverableAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () =>
      reject(new Error('Gagal membaca berkas hasil di browser.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadDeliverableFile(orderCode, file) {
  const cleanOrderCode =
    String(orderCode || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '') || 'ORDER';
  const supabaseMode = isSupabaseConfigured();
  const { resolvedMime, safeFileName } = validateDeliverableFile(file, {
    supabaseMode,
  });

  if (supabaseMode) {
    const storagePath = `${cleanOrderCode}/${Date.now()}-${safeFileName}`;
    const { error } = await supabase.storage
      .from('deliverables')
      .upload(storagePath, file, {
        upsert: true,
        contentType: resolvedMime,
      });

    if (error) {
      throw new Error(
        `Gagal mengunggah file hasil ke Storage: ${error.message}`,
      );
    }

    const { data } = supabase.storage
      .from('deliverables')
      .getPublicUrl(storagePath);

    if (!data?.publicUrl) {
      throw new Error(
        'File terunggah, tetapi tautan publik Storage tidak ditemukan.',
      );
    }

    return {
      url: data.publicUrl,
      fileName: file.name || safeFileName,
      storageMode: 'supabase-storage',
    };
  }

  const dataUrl = await readDeliverableAsDataUrl(file);
  return {
    url: dataUrl,
    fileName: file.name || safeFileName,
    storageMode: 'local-data-url',
  };
}
