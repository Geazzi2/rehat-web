import { formatIDR } from './catalog.js';

/**
 * Konfigurasi Pembayaran & Kontak Admin REHAT
 * CATATAN: Ganti nilai rekening, QRIS, dan nomor WhatsApp di file ini
 * dengan data resmi REHAT sebelum peluncuran produksi (live).
 */
export const PAYMENT_CONFIG = {
  isPlaceholderConfig: true,
  configNote:
    'Data rekening, QRIS, dan nomor WhatsApp di bawah ini adalah konfigurasi siap-ganti dari src/data/paymentConfig.js sebelum live.',
  adminWhatsApp: {
    number: '6281200000000',
    display: '+62 812-0000-0000',
    label: 'Admin Studio REHAT',
  },
  bankTransfer: {
    bankName: 'BCA',
    accountNumber: '1234567890',
    accountHolder: 'REHAT Studio Digital (Konfigurasi Pra-Live)',
  },
  qris: {
    merchantName: 'REHAT — Rekayasa Halaman & Tampilan',
    nmidLabel: 'ID-CONFIG-PRA-LIVE',
    instruction:
      'Pindai QRIS lewat m-banking atau e-wallet (GoPay, OVO, DANA, ShopeePay), lalu masukkan nominal persis sesuai tagihan.',
  },
};

export function buildWhatsAppConfirmUrl(order) {
  if (!order) return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}`;

  const addOnLines =
    order.selectedAddOns && order.selectedAddOns.length > 0
      ? order.selectedAddOns
          .map((addon) => `- ${addon.sku} ${addon.name} (+${formatIDR(addon.price)})`)
          .join('\n')
      : '- Tidak ada add-on tambahan';

  const lines = [
    `Halo Admin REHAT, saya ingin konfirmasi pesanan berikut:`,
    ``,
    `Kode Order: ${order.orderCode}`,
    `Nama: ${order.customerName}`,
    `Paket: ${order.sku} — ${order.itemName}`,
    `Add-On:`,
    addOnLines,
    `Estimasi SLA: ${order.finalSlaHours} Jam`,
    `Total Tagihan: ${formatIDR(order.totalPrice)}`,
    ``,
    `Bukti pembayaran / materi menyusul atau sudah saya unggah di halaman checkout.`,
  ];

  return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}?text=${encodeURIComponent(
    lines.join('\n'),
  )}`;
}

export function buildWhatsAppSupportUrl(orderCode = '') {
  const cleaned = String(orderCode || '').trim().toUpperCase();
  const message = cleaned
    ? `Halo Admin REHAT, saya ingin menanyakan status pesanan dengan Kode Order: ${cleaned}.`
    : 'Halo Admin REHAT, saya membutuhkan bantuan terkait pelacakan pesanan.';
  return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}?text=${encodeURIComponent(
    message,
  )}`;
}

export const ADMIN_ACCESS_CONFIG = {
  sessionStorageKey: 'rehat_admin_session_v1',
  getExpectedPin() {
    const envPin =
      typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_PIN
        ? String(import.meta.env.VITE_ADMIN_PIN).trim()
        : '';
    return envPin || '202600';
  },
};

export function buildWhatsAppClientUrl(order) {
  if (!order?.customerWa) return '';
  const digits = String(order.customerWa).replace(/[^0-9]/g, '');
  if (!digits) return '';
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const message = `Halo ${order.customerName}, ini tim REHAT terkait pesanan ${order.orderCode} (${order.sku} — ${order.itemName}).`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppRenewalUrl(project) {
  const slug = project?.slug || '';
  const code = project?.orderCode ? ` (Kode Order: ${project.orderCode})` : '';
  const message = `Halo Admin REHAT, saya ingin mengajukan perpanjangan masa aktif 1 tahun (ADD-HST · +Rp8.000) untuk halaman /p/${slug}${code}.`;
  return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}?text=${encodeURIComponent(
    message,
  )}`;
}
