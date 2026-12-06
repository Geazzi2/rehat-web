# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 19 + Vite 8 + Tailwind CSS v4 (`@tailwindcss/vite`) + React Router DOM 7 (terverifikasi kompatibel dengan Node.js `v26.14.0`).

## Users

1. **Mahasiswa & Pelajar**: membutuhkan perapihan dokumen/makalah, dek presentasi cepat, atau dek pitch tugas akhir/lomba dengan tenggat ketat (12–24 jam atau jalur Express 3–6 jam) dan anggaran terjangkau.
2. **Pencari Kerja & Calon Pemagang**: membutuhkan CV ATS-Friendly standar HRD dan Micro-Web Portfolio yang siap dibagikan ke rekruter melalui tautan singkat.
3. **Individu & Penyelenggara Acara Skala Kecil**: membutuhkan halaman web interaktif siap pakai untuk kartu ucapan digital, rekap tahunan (*Web 2026 Recap*), dan undangan mini tanpa perlu membuat situs dari nol.
4. **Operator / Admin REHAT**: mengelola pesanan masuk, progres produksi, pemenuhan SLA, nota digital, penerbitan halaman `/p/:slug`, dan analitik performa SKU serta rasio konversi add-on.

## Product Purpose

**REHAT (Rekayasa Halaman & Tampilan)** adalah usaha jasa digital yang membereskan tata letak dokumen, presentasi, profil karier, dan halaman web interaktif ringan dengan proses pemesanan terstruktur, harga masuk rendah, dan estimasi pengerjaan yang transparan.

Keberhasilan produk diukur dari:
- Kemudahan calon pelanggan membandingkan kualitas hasil (*Before-After* & *Live Preview*) lalu memilih SKU tanpa kebingungan ruang lingkup.
- Akurasi perhitungan harga total dan estimasi SLA dinamis saat memilih paket dasar, bundling, dan micro add-ons di Modular Checkout.
- Transparansi status pesanan melalui Order Tracker & Nota Digital serta keandalan penerbitan halaman web klien di `/p/:slug`.

## Positioning

- **Low-Barrier Entry & Modular Add-On Pricing**: harga dasar mulai **Rp8.000** menurunkan hambatan keputusan pembelian pertama, sementara profit utama berasal dari micro add-ons kontekstual di tahap checkout sesuai kebutuhan nyata setiap SKU (misalnya percepatan SLA, file mentah editable, penghapusan watermark, atau perpanjangan masa aktif).
- **Ruang Lingkup Terukur per SKU**: setiap layanan mencantumkan batas halaman/slide/foto, format keluaran, kuota revisi, masa aktif (khusus web), dan SLA jam secara eksplisit sejak katalog.
- **Watermark Terbuka pada Paket Web Dasar**: seluruh layanan kategori Web Interaktif & Momen Spesial pada paket dasar menyertakan watermark kecil `"Dibuat dengan REHAT"`, yang dapat dihapus secara transparan melalui add-on `ADD-WM`.

## Operating Context

### Katalog Layanan & Harga Final

#### 1. Kategori Akademik & Karier

| SKU | Nama Layanan | Harga Dasar | Ruang Lingkup & SLA | Penanda |
|---|---|---:|---|---|
| `AKD-DOC-01` | Rapihin Dokumen & Makalah | Rp8.000 | Maks 15 hal, PDF, 1x revisi, 24 jam | — |
| `AKD-PPT-01` | PPT Express Basic | Rp10.000 | Maks 8 slide, PDF, 1x revisi, 24 jam | — |
| `AKD-CV-01` | CV ATS-Friendly | Rp10.000 | 1 hal standar HRD, PDF, 1x revisi, 24 jam | — |
| `AKD-PPT-02` | PPT Pro Pitch | Rp18.000 | Maks 15 slide, PDF & PPTX, 2x revisi, 24 jam | Best Seller |

#### 2. Kategori Web Interaktif & Momen Spesial

Seluruh paket dasar pada kategori ini menyertakan watermark kecil `"Dibuat dengan REHAT"`.

| SKU | Nama Layanan | Harga Dasar | Ruang Lingkup & SLA | Penanda |
|---|---|---:|---|---|
| `WEB-CRD-01` | Kartu Ucapan Web | Rp8.000 | 1 hal animasi, maks 3 foto, musik tema, aktif 1 bln, 12 jam | — |
| `WEB-RCP-01` | Web 2026 Recap | Rp12.000 | Timeline 2026, maks 8 foto, aktif 3 bln, 24 jam | Best Seller |
| `WEB-INV-01` | Undangan Web Mini | Rp15.000 | Info acara, countdown, peta Maps, aktif 1 bln, 24 jam | — |
| `WEB-PRT-01` | Micro-Web Portfolio | Rp15.000 | Profil, maks 5 link, tombol WA, aktif 3 bln, 24 jam | — |

#### 3. Kategori Bundling

| SKU | Nama Paket | Komposisi | Harga Normal | Harga Bundling | Hemat |
|---|---|---|---:|---:|---:|
| `BND-01` | Paket Siap Presentasi | `AKD-DOC-01` + `AKD-PPT-02` | Rp26.000 | Rp22.000 | Rp4.000 |
| `BND-02` | Paket Siap Magang | `AKD-CV-01` + `WEB-PRT-01` | Rp25.000 | Rp21.000 | Rp4.000 |
| `BND-03` | Paket Akhir Tahun Duo | 2x `WEB-CRD-01` | Rp16.000 | Rp13.000 | Rp3.000 |

#### 4. Micro Add-Ons Modular

| Kelompok | SKU | Nama Add-On | Harga | Cakupan Kontekstual & Aturan |
|---|---|---|---:|---|
| Universal | `ADD-EXP-6` | Express 6 Jam | +Rp7.000 | Semua SKU; mempercepat SLA menjadi 6 jam (saling eksklusif dengan `ADD-EXP-3`) |
| Universal | `ADD-EXP-3` | Super Kilat 3 Jam | +Rp12.000 | Semua SKU; mempercepat SLA menjadi 3 jam (saling eksklusif dengan `ADD-EXP-6`) |
| Universal | `ADD-REV` | Ekstra Revisi +2x | +Rp4.000 | Semua SKU; menambah +2x kuota revisi |
| Akademik | `ADD-SRC` | File Mentah Editable | +Rp5.000 | `AKD-DOC-01`, `AKD-PPT-01`, `AKD-CV-01`, `BND-01`, `BND-02` (`AKD-PPT-02` sudah mencakup PPTX) |
| Akademik | `ADD-SPK` | Naskah Presentasi | +Rp5.000 | `AKD-PPT-01`, `AKD-PPT-02`, `BND-01` |
| Akademik | `ADD-SLD` | Ekstra Kapasitas | +Rp4.000 | `AKD-DOC-01`, `AKD-PPT-01`, `AKD-PPT-02`, `BND-01` |
| Akademik | `ADD-CL` | Cover Letter | +Rp5.000 | `AKD-CV-01`, `BND-02` |
| Web Interaktif | `ADD-MUS` | Custom Lagu | +Rp3.000 | `WEB-CRD-01`, `WEB-RCP-01`, `WEB-INV-01`, `BND-03` (dikecualikan dari `WEB-PRT-01` & `BND-02`) |
| Web Interaktif | `ADD-QRG` | Generator Nama Tamu + QR Code | +Rp4.000 | `WEB-CRD-01`, `WEB-RCP-01`, `WEB-INV-01`, `BND-03` |
| Web Interaktif | `ADD-RSVP` | Form RSVP & Ucapan | +Rp5.000 | Khusus `WEB-INV-01` |
| Web Interaktif | `ADD-FOT` | Ekstra Galeri | +Rp4.000 | Seluruh SKU Web Interaktif & bundling yang memuat SKU web (`BND-02`, `BND-03`) |
| Web Interaktif | `ADD-WM` | Hapus Watermark REHAT | +Rp5.000 | Seluruh SKU Web Interaktif & bundling yang memuat SKU web (`BND-02`, `BND-03`) |
| Web Interaktif | `ADD-HST` | Perpanjangan 1 Tahun | +Rp8.000 | Seluruh SKU Web Interaktif & bundling yang memuat SKU web (`BND-02`, `BND-03`) |

## Capabilities and Constraints

### 5 Modul Aplikasi

1. **Katalog (`/`):** Menampilkan seluruh layanan Akademik & Karier, Web Interaktif & Momen Spesial, serta Bundling dilengkapi pratinjau *Before-After* dan *Live Preview* yang akurat terhadap ruang lingkup masing-masing SKU.
2. **Modular Checkout (`/checkout`):** Kalkulator harga dan SLA dinamis yang menyaring micro add-ons kontekstual sesuai SKU terpilih, menegakkan aturan eksklusivitas kecepatan SLA (`ADD-EXP-6` vs `ADD-EXP-3`), dan merangkum rincian pesanan.
3. **Order Tracker & Nota Digital (`/tracker`):** Pencarian status pengerjaan berdasarkan Kode Order, linimasa progres, dan nota digital transparan berisi SKU, add-on aktif, nominal, serta estimasi selesai.
4. **Template Engine Web Interaktif (`/p/:slug`):** Merender halaman web interaktif milik klien berdasarkan slug unik dengan dukungan masa aktif, fitur add-on (seperti custom lagu, QR tamu, RSVP, galeri ekstra), dan status watermark `"Dibuat dengan REHAT"`.
5. **Admin Dashboard Analitik (`/admin`):** Pengelolaan antrean pesanan, pembaruan status SLA, penerbitan slug halaman web, dan analitik performa SKU serta kontribusi pendapatan micro add-ons.

### Batasan Ketat

- **Anti-Fabrikasi**: Dilarang membuat data palsu, testimoni fiktif, klaim jumlah klien/proyek yang tidak nyata, atau metrik pencapaian buatan.
- **Anti-Copywriting Klise AI**: Dilarang menggunakan kalimat promosi hiperbolis atau klise generik (misalnya "solusi revolusioner", "tingkatkan ke level berikutnya", atau jargon kosong). Gunakan bahasa Indonesia yang lugas, jujur, dan spesifik pada keluaran kerja.
- **Keputusan Terbuka (Belum Ditetapkan)**: Integrasi backend/database produksi, gerbang pembayaran otomatis, dan saluran notifikasi eksternal (WhatsApp API/email) belum ditentukan pada tahap inisiasi frontend ini.

## Brand Commitments

- **Nama Resmi**: REHAT — *Rekayasa Halaman & Tampilan*
- **Tagline Resmi**: *"Kamu rehat, tampilan biar kami yang bereskan."*
- **Watermark Default Paket Web**: `"Dibuat dengan REHAT"`
- **Nada Suara**: Tenang, lugas, transparan pada harga dan batas kerja, ramah tanpa berlebihan.
- **Komitmen Visual Mengikat**: Mengikuti sistem desain *"Warm Tactile Studio"* yang didokumentasikan secara terpisah pada `DESIGN.md`.

## Evidence on Hand

- **Data Produk Terkonfirmasi**: Daftar lengkap 8 SKU layanan, 3 SKU bundling, 13 SKU micro add-ons, aturan relevansi kontekstual, dan arsitektur 5 modul aplikasi sebagaimana tertulis pada dokumen ini dan diwujudkan dalam `src/data/catalog.js`.
- **Ketidakadaan Bukti yang Wajib Dihormati**: Belum tersedia testimoni pelanggan nyata, tangkapan layar portofolio klien terpublikasi, atau riwayat transaksi riil. Setiap bagian yang kelak menampilkan pratinjau/demo wajib secara eksplisit ditandai sebagai contoh pratinjau produk, bukan klaim klien atau testimoni palsu.

## Product Principles

1. **Kejelasan Sebelum Klik Bayar**: Setiap kartu layanan dan halaman checkout wajib memaparkan SKU, harga, batas kapasitas, kuota revisi, dan SLA tanpa biaya tersembunyi.
2. **Add-On yang Kontekstual, Bukan Memaksa**: Hanya tampilkan micro add-ons yang relevan secara fungsional terhadap layanan yang dipilih agar checkout tetap cepat dan membantu.
3. **Kejujuran Bukti**: Tunjukkan hasil kerja nyata (Before-After & Live Preview) alih-alih menggantinya dengan angka klaim atau testimoni fiktif.
4. **Disiplin SLA sebagai Janji Utama**: Setiap percepatan (`ADD-EXP-6`, `ADD-EXP-3`) langsung mengubah kalkulasi jam estimasi secara konsisten dari checkout hingga nota digital dan pelacakan.

## Accessibility & Inclusion

- Seluruh antarmuka berbahasa Indonesia (`lang="id"`), dapat dibaca jelas pada layar ponsel maupun desktop, menjaga rasio kontras teks yang memadai pada permukaan terang, serta menggunakan angka tabular (`tabular-nums`) untuk seluruh harga, kode SKU, kode order, dan estimasi jam agar mudah dipindai tanpa pergeseran visual.
