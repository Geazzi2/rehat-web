import { formatIDR } from './catalog.js';

/**
 * Konfigurasi Pembayaran E-Wallet (DANA & ShopeePay) & Kontak Admin REHAT.
 * Isi nomor WhatsApp admin, nomor HP e-wallet, dan nama akun Anda di bawah ini.
 */
export const PAYMENT_CONFIG = {
  isPlaceholderConfig: false,
  adminWhatsApp: {
    number: '6285813073763',
    display: '0858-1307-3763',
    label: 'Admin Studio REHAT',
  },
  paymentMethods: [
    {
      id: 'dana',
      label: 'DANA',
      accountNumber: '085813073763',
      accountName: 'Aldwin Fernando',
      qrImage: '/qr-dana.png',
      scanHint:
        'Scan via aplikasi DANA, atau transfer ke nomor di atas dari DANA / menu Top Up DANA di m-banking.',
    },
    {
      id: 'shopeepay',
      label: 'ShopeePay',
      accountNumber: '085813073763',
      accountName: 'Aldwin Fernando',
      qrImage: '/qr-shopeepay.png',
      scanHint:
        'Scan via aplikasi Shopee / ShopeePay, atau transfer ke nomor di atas dari ShopeePay / menu Top Up ShopeePay di m-banking.',
    },
  ],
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
