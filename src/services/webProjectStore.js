/**
 * Abstraksi penyimpanan proyek Web Interaktif & RSVP asinkron dual-mode:
 * - Memakai PostgreSQL Supabase (`web_projects` & `rsvp_entries`) saat env Supabase terkonfigurasi.
 * - Otomatis fallback ke localStorage saat env belum diisi.
 *
 * 4 Preset "Contoh Pratinjau Produk Resmi" disimpan sebagai konstanta read-only
 * terpisah dan TIDAK dimasukkan ke orderStore atau analitik penjualan.
 */

import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

const PROJECTS_STORAGE_KEY = 'rehat_web_projects_v1';
const RSVP_STORAGE_KEY = 'rehat_rsvp_entries_v1';

function buildStudioPlateSvg({ code, title, accent = '#1B5E4A', motif = 'arch' }) {
  const motifMarkup =
    motif === 'timeline'
      ? `<line x1="64" y1="68" x2="416" y2="68" stroke="#E2DDD2" stroke-width="2" />
         <circle cx="110" cy="68" r="7" fill="${accent}" />
         <circle cx="240" cy="68" r="7" fill="#FCFBF7" stroke="${accent}" stroke-width="2.5" />
         <circle cx="370" cy="68" r="7" fill="#C85A32" />`
      : motif === 'grid'
        ? `<rect x="64" y="54" width="104" height="58" rx="6" fill="#FCFBF7" stroke="#E2DDD2" stroke-width="1.5" />
           <rect x="188" y="54" width="104" height="58" rx="6" fill="#FCFBF7" stroke="${accent}" stroke-width="1.5" />
           <rect x="312" y="54" width="104" height="58" rx="6" fill="#FCFBF7" stroke="#E2DDD2" stroke-width="1.5" />`
        : `<path d="M168 122 V78 A72 44 0 0 1 312 78 V122" fill="none" stroke="${accent}" stroke-width="2" />
           <circle cx="240" cy="84" r="14" fill="#F7EAE4" stroke="#C85A32" stroke-width="1.5" />`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 200" width="480" height="200">
    <rect width="480" height="200" fill="#F6F4EE" />
    <rect x="16" y="16" width="448" height="168" rx="8" fill="#FCFBF7" stroke="#E2DDD2" stroke-width="1.5" />
    ${motifMarkup}
    <text x="40" y="156" font-family="monospace" font-size="12" fill="#5C5850">${code}</text>
    <text x="440" y="156" text-anchor="end" font-family="sans-serif" font-size="13" font-weight="600" fill="#1C1B18">${title}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getFutureIsoDays(daysAhead) {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  date.setHours(10, 0, 0, 0);
  return date.toISOString();
}

export const OFFICIAL_PREVIEW_SLUGS = {
  'WEB-CRD-01': 'contoh-ucapan',
  'WEB-RCP-01': 'contoh-recap',
  'WEB-INV-01': 'contoh-undangan',
  'WEB-PRT-01': 'contoh-portfolio',
};

function createOfficialPreviewProjects() {
  const longExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
  const baseTimestamp = '2026-12-01T00:00:00.000Z';

  return Object.freeze([
    Object.freeze({
      slug: 'contoh-ucapan',
      orderCode: 'PREVIEW-WEB-CRD-01',
      templateType: 'WEB-CRD-01',
      title: 'Selamat Melangkah ke Babak Baru',
      subtitle: 'Kartu ucapan digital ringkas dengan animasi buka sampul & musik lembut.',
      senderName: 'Nadia & Teman Studio',
      messageBody:
        'Terima kasih sudah bertahan sejauh ini. Semoga tahun depan membawa langkah yang lebih tenang, kesehatan yang terjaga, dan ruang istirahat yang cukup di sela kesibukan.',
      eventDateIso: '',
      eventLocation: '',
      mapsUrl: '',
      photoUrls: [
        buildStudioPlateSvg({ code: 'FOTO 01 / 03', title: 'Momen Kelulusan', motif: 'arch' }),
        buildStudioPlateSvg({ code: 'FOTO 02 / 03', title: 'Kopi Sore Bersama', accent: '#C85A32', motif: 'grid' }),
        buildStudioPlateSvg({ code: 'FOTO 03 / 03', title: 'Catatan Akhir Tahun', motif: 'timeline' }),
      ],
      timelineItems: [],
      links: [],
      whatsappNumber: '',
      musicLabel: 'Chime Hangat (Bawaan Tema)',
      musicUrl: '',
      removeWatermark: false,
      enableRsvp: false,
      expiresAt: longExpiry,
      createdAt: baseTimestamp,
      updatedAt: baseTimestamp,
      isOfficialPreview: true,
    }),
    Object.freeze({
      slug: 'contoh-recap',
      orderCode: 'PREVIEW-WEB-RCP-01',
      templateType: 'WEB-RCP-01',
      title: 'Kilas Balik Perjalanan 2026',
      subtitle: 'Rangkuman momen pilihan sepanjang empat kuartal dalam satu tautan rapi.',
      senderName: 'Raka Pratama',
      messageBody:
        'Setiap bulan menyimpan cerita kecil yang layak dirawat. Terima kasih sudah menjadi bagian dari perjalanan sepanjang 2026.',
      eventDateIso: '',
      eventLocation: '',
      mapsUrl: '',
      photoUrls: [
        buildStudioPlateSvg({ code: 'GALERI 01', title: 'Awal Semester · Jan', motif: 'timeline' }),
        buildStudioPlateSvg({ code: 'GALERI 02', title: 'Pameran Karya · Mei', accent: '#C85A32', motif: 'grid' }),
        buildStudioPlateSvg({ code: 'GALERI 03', title: 'Perjalanan Pendek · Agu', motif: 'arch' }),
        buildStudioPlateSvg({ code: 'GALERI 04', title: 'Penutup Tahun · Des', accent: '#1B5E4A', motif: 'timeline' }),
      ],
      timelineItems: [
        {
          period: 'Q1 · JAN – MAR 2026',
          title: 'Memulai Rutinitas & Proyek Pertama',
          note: 'Menyelesaikan rangkaian riset kelas dan menyusun catatan target tahunan.',
        },
        {
          period: 'Q2 · APR – JUN 2026',
          title: 'Kolaborasi & Presentasi Utama',
          note: 'Mempresentasikan prototipe tugas kelompok sekaligus belajar bekerja dalam tim kecil.',
        },
        {
          period: 'Q3 · JUL – SEP 2026',
          title: 'Magang & Perjalanan Singkat',
          note: 'Pengalaman pertama melihat alur kerja studio secara langsung dan beristirahat di akhir pekan.',
        },
        {
          period: 'Q4 · OKT – DES 2026',
          title: 'Evaluasi & Menutup Tahun dengan Tenang',
          note: 'Merangkum semua dokumentasi, foto pilihan, dan menyiapkan rencana 2027.',
        },
      ],
      links: [],
      whatsappNumber: '',
      musicLabel: 'Chime Nostalgia 2026',
      musicUrl: '',
      removeWatermark: false,
      enableRsvp: false,
      expiresAt: longExpiry,
      createdAt: baseTimestamp,
      updatedAt: baseTimestamp,
      isOfficialPreview: true,
    }),
    Object.freeze({
      slug: 'contoh-undangan',
      orderCode: 'PREVIEW-WEB-INV-01',
      templateType: 'WEB-INV-01',
      title: 'Syukuran Kelulusan & Ramah Tamah',
      subtitle: 'Undangan web mini dilengkapi hitung mundur, penunjuk arah Google Maps, dan buku ucapan.',
      senderName: 'Keluarga Besar Budi & Dinda',
      messageBody:
        'Dengan rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara syukuran kelulusan dan ramah tamah keluarga. Kehadiran serta doa Anda menjadi kebahagiaan tersendiri bagi kami.',
      eventDateIso: getFutureIsoDays(14),
      eventLocation: 'Ruang Serbaguna Taman Cibeunying, Jl. Cibeunying Selatan No. 12, Bandung',
      mapsUrl: 'https://maps.google.com/?q=Taman+Cibeunying+Bandung',
      photoUrls: [
        buildStudioPlateSvg({ code: 'UNDANGAN MINI', title: 'Syukuran & Ramah Tamah', accent: '#1B5E4A', motif: 'arch' }),
      ],
      timelineItems: [],
      links: [],
      whatsappNumber: '',
      musicLabel: 'Chime Akustik Tenang',
      musicUrl: '',
      removeWatermark: false,
      enableRsvp: true,
      expiresAt: longExpiry,
      createdAt: baseTimestamp,
      updatedAt: baseTimestamp,
      isOfficialPreview: true,
    }),
    Object.freeze({
      slug: 'contoh-portfolio',
      orderCode: 'PREVIEW-WEB-PRT-01',
      templateType: 'WEB-PRT-01',
      title: 'Raka Pratama',
      subtitle: 'Mahasiswa Semester Akhir · Fokus Administrasi Produk & Tata Letak Digital',
      senderName: 'Raka Pratama',
      messageBody:
        'Tertarik pada perancangan dokumen produk, presentasi terstruktur, dan riset antarmuka sederhana yang membantu tim mengambil keputusan lebih cepat. Terbuka untuk kesempatan magang dan proyek kolaborasi.',
      eventDateIso: '',
      eventLocation: 'Bandung, Indonesia',
      mapsUrl: '',
      photoUrls: [],
      timelineItems: [],
      links: [
        { label: 'Unduh CV ATS-Friendly (PDF · 1 Halaman)', url: 'https://drive.google.com/' },
        { label: 'Studi Kasus: Perancangan Katalog UMKM Lokal', url: 'https://github.com/' },
        { label: 'Dek Presentasi Proyek Akhir (Ringkasan)', url: 'https://docs.google.com/' },
        { label: 'Profil LinkedIn', url: 'https://linkedin.com/' },
        { label: 'Arsip Sertifikat & Kepanitiaan', url: 'https://notion.so/' },
      ],
      whatsappNumber: '6281200000000',
      musicLabel: '',
      musicUrl: '',
      removeWatermark: false,
      enableRsvp: false,
      expiresAt: longExpiry,
      createdAt: baseTimestamp,
      updatedAt: baseTimestamp,
      isOfficialPreview: true,
    }),
  ]);
}

export function normalizeSlug(rawSlug) {
  return String(rawSlug || '')
    .trim()
    .toLowerCase()
    .replace(/^\/?p\//, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeProject(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const slug = normalizeSlug(raw.slug);
  if (!slug) return null;

  return {
    slug,
    orderCode: String(raw.orderCode || '').trim(),
    templateType: raw.templateType || 'WEB-CRD-01',
    title: String(raw.title || '').trim(),
    subtitle: String(raw.subtitle || '').trim(),
    senderName: String(raw.senderName || '').trim(),
    messageBody: String(raw.messageBody || '').trim(),
    eventDateIso: String(raw.eventDateIso || '').trim(),
    eventLocation: String(raw.eventLocation || '').trim(),
    mapsUrl: String(raw.mapsUrl || '').trim(),
    photoUrls: Array.isArray(raw.photoUrls) ? raw.photoUrls.filter(Boolean) : [],
    timelineItems: Array.isArray(raw.timelineItems) ? raw.timelineItems : [],
    links: Array.isArray(raw.links)
      ? raw.links.filter((link) => link && link.label)
      : [],
    whatsappNumber: String(raw.whatsappNumber || '').trim(),
    musicLabel: String(raw.musicLabel || '').trim(),
    musicUrl: String(raw.musicUrl || '').trim(),
    removeWatermark: Boolean(raw.removeWatermark),
    enableRsvp: Boolean(raw.enableRsvp),
    expiresAt: raw.expiresAt || null,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
    isOfficialPreview: Boolean(raw.isOfficialPreview),
  };
}

export function webProjectToDbRow(project) {
  const normalized = normalizeProject(project);
  if (!normalized) return null;
  return {
    slug: normalized.slug,
    order_code: normalized.orderCode,
    template_type: normalized.templateType,
    title: normalized.title,
    subtitle: normalized.subtitle,
    sender_name: normalized.senderName,
    message_body: normalized.messageBody,
    event_date_iso: normalized.eventDateIso,
    event_location: normalized.eventLocation,
    maps_url: normalized.mapsUrl,
    photo_urls: normalized.photoUrls,
    timeline_items: normalized.timelineItems,
    links: normalized.links,
    whatsapp_number: normalized.whatsappNumber,
    music_label: normalized.musicLabel,
    music_url: normalized.musicUrl,
    remove_watermark: normalized.removeWatermark,
    enable_rsvp: normalized.enableRsvp,
    expires_at: normalized.expiresAt,
    created_at: normalized.createdAt,
    updated_at: normalized.updatedAt,
  };
}

export function dbRowToWebProject(row) {
  if (!row || typeof row !== 'object') return null;
  return normalizeProject({
    slug: row.slug,
    orderCode: row.order_code,
    templateType: row.template_type,
    title: row.title,
    subtitle: row.subtitle,
    senderName: row.sender_name,
    messageBody: row.message_body,
    eventDateIso: row.event_date_iso,
    eventLocation: row.event_location,
    mapsUrl: row.maps_url,
    photoUrls: row.photo_urls,
    timelineItems: row.timeline_items,
    links: row.links,
    whatsappNumber: row.whatsapp_number,
    musicLabel: row.music_label,
    musicUrl: row.music_url,
    removeWatermark: row.remove_watermark,
    enableRsvp: row.enable_rsvp,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isOfficialPreview: false,
  });
}

export function rsvpToDbRow(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const row = {
    slug: normalizeSlug(entry.slug),
    guest_name: String(entry.guestName || '').trim(),
    attendance: entry.attendance === 'berhalangan' ? 'berhalangan' : 'hadir',
    message: String(entry.message || '').trim(),
    created_at: entry.createdAt || new Date().toISOString(),
  };
  if (entry.id && /^[0-9a-f-]{36}$/i.test(String(entry.id))) {
    row.id = entry.id;
  }
  return row;
}

export function dbRowToRsvp(row) {
  if (!row || typeof row !== 'object') return null;
  return {
    id: String(row.id || ''),
    slug: normalizeSlug(row.slug),
    guestName: String(row.guest_name || '').trim(),
    attendance: row.attendance === 'berhalangan' ? 'berhalangan' : 'hadir',
    message: String(row.message || '').trim(),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function readStoredProjects() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(normalizeProject).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function writeStoredProjects(projects) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
}

function readStoredRsvps() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredRsvps(entries) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(entries));
}

export async function listWebProjects() {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('web_projects')
      .select('*')
      .order('updated_at', { ascending: false });
    if (error) {
      throw new Error(`Gagal memuat daftar proyek web: ${error.message}`);
    }
    return (data || []).map(dbRowToWebProject).filter(Boolean);
  }

  const projects = readStoredProjects();
  return [...projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getWebProjectBySlug(rawSlug) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) return null;

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('web_projects')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    if (error) {
      throw new Error(`Gagal memuat halaman /p/${slug}: ${error.message}`);
    }
    if (data) {
      return dbRowToWebProject(data);
    }
  } else {
    const stored = readStoredProjects();
    const matchedStored = stored.find((project) => project.slug === slug);
    if (matchedStored) {
      return matchedStored;
    }
  }

  const officialPreviews = createOfficialPreviewProjects();
  return officialPreviews.find((project) => project.slug === slug) ?? null;
}

export async function saveWebProject(payload) {
  const slug = normalizeSlug(payload?.slug);
  if (!slug) {
    throw new Error('Slug halaman web wajib diisi (huruf kecil, angka, dan tanda hubung).');
  }

  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const { data: existingRow } = await supabase
      .from('web_projects')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    const existing = existingRow ? dbRowToWebProject(existingRow) : null;
    const row = webProjectToDbRow({
      ...existing,
      ...payload,
      slug,
      isOfficialPreview: false,
      createdAt: existing?.createdAt || payload?.createdAt || nowIso,
      updatedAt: nowIso,
    });

    const { data, error } = await supabase
      .from('web_projects')
      .upsert(row, { onConflict: 'slug' })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Gagal menyimpan proyek web: ${error.message}`);
    }
    return dbRowToWebProject(data);
  }

  const projects = readStoredProjects();
  const existingIndex = projects.findIndex((project) => project.slug === slug);
  const existing = existingIndex >= 0 ? projects[existingIndex] : null;

  const nextProject = normalizeProject({
    ...existing,
    ...payload,
    slug,
    isOfficialPreview: false,
    createdAt: existing?.createdAt || payload?.createdAt || nowIso,
    updatedAt: nowIso,
  });

  if (existingIndex >= 0) {
    projects[existingIndex] = nextProject;
  } else {
    projects.unshift(nextProject);
  }

  writeStoredProjects(projects);
  return nextProject;
}

export async function listRsvpBySlug(rawSlug) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) return [];

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('rsvp_entries')
      .select('*')
      .eq('slug', slug)
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Gagal memuat ucapan RSVP: ${error.message}`);
    }
    return (data || []).map(dbRowToRsvp).filter(Boolean);
  }

  const entries = readStoredRsvps();
  return entries
    .filter((entry) => entry && entry.slug === slug)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export async function addRsvpEntry(rawSlug, { guestName, attendance, message }) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) {
    throw new Error('Slug halaman tidak valid.');
  }

  const cleanName = String(guestName || '').trim();
  const cleanMessage = String(message || '').trim();
  const cleanAttendance =
    attendance === 'berhalangan' ? 'berhalangan' : 'hadir';

  if (cleanName.length < 2) {
    throw new Error('Masukkan nama Anda minimal 2 karakter.');
  }
  if (cleanMessage.length < 4) {
    throw new Error('Tuliskan ucapan singkat minimal 4 karakter.');
  }

  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const row = rsvpToDbRow({
      slug,
      guestName: cleanName.slice(0, 80),
      attendance: cleanAttendance,
      message: cleanMessage.slice(0, 400),
      createdAt: nowIso,
    });

    const { data, error } = await supabase
      .from('rsvp_entries')
      .insert(row)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Gagal menyimpan ucapan RSVP: ${error.message}`);
    }
    return dbRowToRsvp(data);
  }

  const entries = readStoredRsvps();
  const newEntry = {
    id: `rsvp-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    slug,
    guestName: cleanName.slice(0, 80),
    attendance: cleanAttendance,
    message: cleanMessage.slice(0, 400),
    createdAt: nowIso,
  };

  entries.unshift(newEntry);
  writeStoredRsvps(entries);
  return newEntry;
}
