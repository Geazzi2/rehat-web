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

export function buildWhatsAppInquiryUrl() {
  const message =
    'Halo Admin REHAT, saya ingin bertanya tentang pilihan paket dan ketersediaan slot pengerjaan hari ini.';
  return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}?text=${encodeURIComponent(
    message,
  )}`;
}

const ORDER_STATUS_LABELS = {
  menunggu_pembayaran: 'Menunggu Pembayaran',
  menunggu_verifikasi: 'Menunggu Verifikasi',
  diproses: 'Sedang Dikerjakan',
  preview_revisi: 'Preview & Revisi',
  selesai: 'Selesai',
};

export function buildWhatsAppOrderChatUrl(order) {
  if (!order) return buildWhatsAppInquiryUrl();
  const statusLabel = ORDER_STATUS_LABELS[order.status] || order.status || '-';
  const lines = [
    `Halo Admin REHAT, saya ingin berdiskusi / mengirim materi terkait pesanan berikut:`,
    ``,
    `Kode Order: ${order.orderCode}`,
    `Nama: ${order.customerName}`,
    `Paket: ${order.sku} — ${order.itemName}`,
    `Status Saat Ini: ${statusLabel}`,
  ];
  return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}?text=${encodeURIComponent(
    lines.join('\n'),
  )}`;
}

function resolveAppOrigin(originOverride = '') {
  if (originOverride) return String(originOverride).replace(/\/+$/, '');
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
}

export function buildWhatsAppClientUrl(order, originOverride = '') {
  if (!order?.customerWa) return '';
  const digits = String(order.customerWa).replace(/[^0-9]/g, '');
  if (!digits) return '';
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;

  const origin = resolveAppOrigin(originOverride);
  const trackerPath = `/tracker?code=${encodeURIComponent(order.orderCode)}`;
  const trackerUrl = origin ? `${origin}${trackerPath}` : trackerPath;
  const webPath = order.webSlug ? `/p/${order.webSlug}` : '';
  const webUrl = webPath ? (origin ? `${origin}${webPath}` : webPath) : '';

  const customerName = order.customerName || 'Kak';
  const pkgLabel = `${order.sku} — ${order.itemName}`;
  let lines = [];

  switch (order.status) {
    case 'menunggu_pembayaran':
      lines = [
        `Halo ${customerName}, pengingat singkat dari tim REHAT untuk pesanan ${order.orderCode} (${pkgLabel}).`,
        `Total tagihan: ${formatIDR(order.totalPrice)}.`,
        `Jika sudah transfer ke DANA/ShopeePay, silakan unggah bukti bayar di halaman pelacakan berikut agar segera kami proses:`,
        trackerUrl,
      ];
      break;
    case 'menunggu_verifikasi':
      lines = [
        `Halo ${customerName}, bukti transfer untuk pesanan ${order.orderCode} (${pkgLabel}) sudah kami terima.`,
        `Tim studio REHAT sedang melakukan pengecekan pembayaran dan akan segera mengabari begitu pengerjaan dimulai.`,
        `Pantau status pesanan: ${trackerUrl}`,
      ];
      break;
    case 'diproses':
      lines = [
        `Halo ${customerName}, pembayaran pesanan ${order.orderCode} (${pkgLabel}) sudah terverifikasi.`,
        `Pesanan Anda kini sedang dikerjakan oleh tim REHAT sesuai estimasi SLA ${order.finalSlaHours} jam.`,
        `Pantau progres pengerjaan: ${trackerUrl}`,
      ];
      break;
    case 'preview_revisi':
      lines = [
        `Halo ${customerName}, hasil pratinjau untuk pesanan ${order.orderCode} (${pkgLabel}) sudah siap ditinjau.`,
        ...(order.deliverableUrl ? [`Tautan berkas pratinjau: ${order.deliverableUrl}`] : []),
        ...(webUrl ? [`Pratinjau halaman web: ${webUrl}`] : []),
        `Silakan cek melalui Digital Handover Hub di: ${trackerUrl}`,
        `Kabari kami bila ada penyesuaian sesuai kuota revisi paket Anda.`,
      ];
      break;
    case 'selesai':
      lines = [
        `Halo ${customerName}, terima kasih sudah mempercayakan pengerjaan ${order.orderCode} (${pkgLabel}) kepada REHAT.`,
        ...(order.deliverableUrl ? [`Tautan hasil akhir: ${order.deliverableUrl}`] : []),
        ...(webUrl ? [`Tautan halaman web aktif: ${webUrl}`] : []),
        `Nota Digital resmi dan serah terima dapat diakses kapan saja di:`,
        trackerUrl,
      ];
      break;
    default:
      lines = [
        `Halo ${customerName}, ini tim REHAT terkait pesanan ${order.orderCode} (${pkgLabel}).`,
        `Pantau detail pesanan: ${trackerUrl}`,
      ];
  }

  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppRenewalUrl(project) {
  const slug = project?.slug || '';
  const code = project?.orderCode ? ` (Kode Order: ${project.orderCode})` : '';
  const message = `Halo Admin REHAT, saya ingin mengajukan perpanjangan masa aktif 1 tahun (ADD-HST · +Rp8.000) untuk halaman /p/${slug}${code}.`;
  return `https://wa.me/${PAYMENT_CONFIG.adminWhatsApp.number}?text=${encodeURIComponent(
    message,
  )}`;
}
