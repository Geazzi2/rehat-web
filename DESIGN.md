---
name: REHAT — Warm Tactile Studio
description: "Kamu rehat, tampilan biar kami yang bereskan."
colors:
  brand-pine: "#1B5E4A"
  brand-pine-hover: "#154B3B"
  accent-terracotta: "#C85A32"
  accent-terracotta-soft: "#F7EAE4"
  bg-paper: "#F6F4EE"
  bg-paper-deep: "#F1EEE6"
  surface-card: "#FCFBF7"
  border-hairline: "#E2DDD2"
  ink-primary: "#1C1B18"
  ink-muted: "#5C5850"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.28
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.04em"
    fontFeature: "\"tnum\" 1"
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.brand-pine}"
    textColor: "{colors.surface-card}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.brand-pine-hover}"
    textColor: "{colors.surface-card}"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "12px 20px"
  badge-sku:
    backgroundColor: "{colors.bg-paper}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  badge-urgency:
    backgroundColor: "{colors.accent-terracotta-soft}"
    textColor: "{colors.accent-terracotta}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  card-sku:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "20px"
  input-field:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
---

# Design System: REHAT — Warm Tactile Studio

## Overview

**Creative North Star: "Warm Tactile Studio"**

REHAT membangun antarmuka seperti meja kerja studio cetak yang hangat, tertata, dan jujur. Setiap halaman menggunakan kanvas kertas hangat yang menenangkan mata, permukaan kartu tipis dengan garis tepi presisi, serta tipografi berkarakter editorial yang memisahkan judul dari data harga maupun kode SKU secara tegas.

Kepercayaan pelanggan lahir dari keterbacaan informasi ruang lingkup, kode SKU, estimasi jam (SLA), dan nominal Rupiah tanpa hiasan artifisial. Oleh karena itu sistem ini menolak tampilan generik bergaya template AI—tidak ada font Inter, tidak ada gradasi ungu atau biru, tidak ada bayangan mengambang tebal, tidak ada kotak ikon persegi di atas judul kartu, dan tidak ada kartu bersarang di dalam kartu.

**Key Characteristics:**
- Permukaan kertas hangat dan kartu tipis yang dipisahkan garis presisi `1px solid`, bukan bayangan tebal.
- Identifikasi setiap layanan melalui baris metadata monospaced berisi Kode SKU dan label SLA alih-alih kotak ikon dekoratif.
- Pemakaian warna aksen yang disiplin: hijau pinus untuk tindakan utama dan terakota khusus untuk urgensi, Express, atau Best Seller.
- Seluruh angka harga, Kode SKU, Kode Order, dan estimasi SLA dirender dengan `JetBrains Mono` serta `tabular-nums` agar sejajar saat dibandingkan.

## Colors

Palet Warm Tactile Studio memadukan nada kertas hangat berkarakter alami dengan tinta arang yang tajam, ditemani satu warna merek hijau pinus dan satu aksen terakota untuk urgensi.

### Primary
- **Brand Pine** (`--brand-pine`, `#1B5E4A`): Aksen primer untuk tombol tindakan utama (CTA checkout/pesan), tautan aktif, indikator langkah selesai, dan penanda pilihan aktif pada kalkulator modular.
- **Brand Pine Hover** (`#154B3B`): Status hover dan tekan untuk tombol primer guna menjaga kontras tetap tinggi terhadap teks terang.

### Secondary
- **Accent Terracotta** (`--accent-terracotta`, `#C85A32`): Aksen urgensi khusus untuk label **Best Seller**, opsi percepatan **Express 6 Jam** (`ADD-EXP-6`) dan **Super Kilat 3 Jam** (`ADD-EXP-3`), serta peringatan tenggat SLA.
- **Terracotta Soft Tint** (`#F7EAE4`): Latar lembut berkapasitas kecil untuk chip/badge urgensi agar teks terakota tetap mudah dibaca.

### Neutral
- **Warm Paper** (`--bg-paper`, `#F6F4EE`): Latar utama seluruh halaman aplikasi.
- **Studio Card** (`--surface-card`, `#FCFBF7`): Permukaan kartu, kolom input, nota digital, dan panel ringkasan checkout.
- **Hairline Stone** (`--border-hairline`, `#E2DDD2`): Garis tepi struktural `1px solid` untuk kartu, pemisah bagian, tabel analitik, dan garis nota.
- **Charcoal Ink** (`--ink-primary`, `#1C1B18`): Warna teks utama untuk judul, isi konten, dan angka total.
- **Muted Umber** (`--ink-muted`, `#5C5850`): Warna teks sekunder untuk keterangan ruang lingkup, catatan watermark, metadata, dan label pendukung.

### Named Rules
- **The No-AI-Gradient Rule.** Dilarang memakai gradasi ungu, biru, atau mesh neon di bagian mana pun dari antarmuka REHAT; gunakan bidang warna solid yang jujur dari palet Warm Tactile Studio.
- **The Terracotta Signal Rule.** Warna terakota hanya boleh dipakai untuk sinyal urgensi (Express/Super Kilat), label Best Seller, dan peringatan SLA—tidak boleh dipakai sebagai warna dekoratif acak.

## Typography

**Display Font:** Bricolage Grotesque (fallback: `system-ui, sans-serif`)
**Body Font:** Plus Jakarta Sans (fallback: `system-ui, sans-serif`)
**Label/Mono Font:** JetBrains Mono (fallback: `ui-monospace, monospace`)

**Character:** Bricolage Grotesque memberi sentuhan studio desain yang tegas dan hangat pada tajuk, Plus Jakarta Sans menjaga keterbacaan antarmuka Bahasa Indonesia tetap rapi di ukuran kecil maupun formulir panjang, sedangkan JetBrains Mono bertindak sebagai mesin pencatat studio untuk kode SKU, kode order, estimasi jam, dan harga Rupiah.

### Hierarchy
- **Display** (700, `2.75rem` / `44px`, line-height `1.08`, tracking `-0.025em`): Judul utama halaman dan pernyataan posisi REHAT.
- **Headline** (700, `1.75rem` / `28px`, line-height `1.18`, tracking `-0.02em`): Judul kelompok kategori layanan dan kepala modul (Checkout, Tracker, Admin).
- **Title** (600, `1.1875rem` / `19px`, line-height `1.28`, tracking `-0.01em`): Nama layanan/bundling pada kartu katalog dan sub-bagian ringkasan nota.
- **Body** (400–500, `0.9375rem` / `15px`, line-height `1.6`, max-width `65ch`): Deskripsi ruang lingkup, rincian add-on, teks formulir, dan panduan kerja.
- **Label / Data Mono** (500–600, `0.75rem`–`0.875rem`, line-height `1.35`, `font-variant-numeric: tabular-nums`): Kode SKU (`AKD-PPT-02`), Kode Order, estimasi SLA (`24 JAM`, `6 JAM`), dan nominal Rupiah (`Rp18.000`).

### Named Rules
- **The Tabular Figures Rule.** Setiap Kode SKU, Kode Order, estimasi jam, persentase analitik, dan nominal Rupiah wajib menggunakan `JetBrains Mono` dengan `font-variant-numeric: tabular-nums` agar kolom harga dan SLA selalu lurus secara vertikal.
- **The No-Inter Rule.** Dilarang keras memuat atau memakai font `Inter` di seluruh aplikasi REHAT.

## Layout

Tata letak menggunakan kanvas kertas hangat (`--bg-paper`) dengan kontainer utama selebar maksimum `1200px`, padding horizontal `16px` pada layar ponsel dan `32px` pada desktop.

- **Katalog & Bundling**: Grid responsif `1` kolom pada ponsel (`< 640px`), `2` kolom pada tablet (`640px–1023px`), dan `2`–`3` kolom pada desktop (`>= 1024px`) dengan jarak antar kartu `16px`–`24px`.
- **Modular Checkout & Order Tracker**: Komposisi 2 kolom asimetris pada desktop (kolom kerja utama ~65% di kiri, ringkasan nota & kalkulator SLA lengket ~35% di kanan), bertumpuk menjadi 1 kolom pada layar kecil.
- **Ritme Spasi**: Gunakan skala kelipatan `4px` / `8px` (`4, 8, 16, 24, 32, 48px`) dengan ruang atas tajuk bagian selalu lebih lega dibanding ruang bawahnya agar hierarki terasa terstruktur.

## Elevation & Depth

Sistem Warm Tactile Studio sepenuhnya **datar dan taktil** (*flat tactile layering*). Kedalaman dan pemisahan hierarki dicapai melalui kontras nada kertas (`#F6F4EE` vs `#FCFBF7`) dan garis batas `1px solid #E2DDD2`, bukan melalui `box-shadow` tebal.

### Named Rules
- **The Paper-Over-Paper Rule.** Tidak ada drop-shadow tebal pada kartu, panel, atau tombol. Status interaksi (hover/aktif) ditandai oleh perubahan warna garis batas (dari `#E2DDD2` menuju `#1B5E4A` atau `#C85A32`) dan pergeseran nada latar halus.
- **The No Nested Cards Rule.** Dilarang menaruh kartu berbingkai di dalam kartu berbingkai lain. Jika sebuah kartu memiliki rincian internal (seperti daftar spesifikasi layanan atau komponen bundling), pisahkan dengan garis tipis horizontal `1px solid #E2DDD2` atau spasi tipografi saja.

## Shapes

Bahasa bentuk mengutamakan sudut membulat presisi yang terasa seperti potongan kertas karton studio—tidak terlalu tajam seperti terminal mentah dan tidak terlalu bulat seperti aplikasi mainan.

- **Kartu & Panel Utama**: Sudut lembut `12px` (`rounded-xl` / `--radius-md`) dengan border wajib `1px solid #E2DDD2`.
- **Tombol & Input**: Sudut tegas `8px` (`rounded-lg` / `--radius-sm`).
- **Tag SKU & Label SLA**: Sudut ringkas `4px` (`rounded` / `--radius-xs`), bukan kapsul penuh berlebihan, agar terbaca seperti stempel spesifikasi studio.

## Components

Setiap komponen dirancang terasa taktil, ringan, dan langsung memaparkan informasi transaksi tanpa ornamen tak perlu.

### Buttons
- **Shape:** Sudut tegas (`8px` radius).
- **Primary:** Latar `#1B5E4A` dengan teks `#FCFBF7`, padding `12px 20px`, bobot font `600`, transisi latar `150ms ease`.
- **Hover / Focus:** Latar bergeser ke `#154B3B`; fokus keyboard menampilkan cincin fokus jelas `2px solid #1B5E4A` dengan `outline-offset: 2px`.
- **Secondary / Ghost:** Latar `#FCFBF7`, teks `#1C1B18`, border `1px solid #E2DDD2`; pada hover border berubah menjadi `#1C1B18`.

### Chips & Metadata Labels
- **SKU Stamp:** Latar `#F6F4EE`, teks `#5C5850`, border `1px solid #E2DDD2`, font `JetBrains Mono` (`12px`, uppercase, `tabular-nums`), sudut `4px`, padding `4px 8px`.
- **SLA Label:** Teks monospaced (`12px`, `tabular-nums`) menampilkan estimasi jam standar (`24 JAM` / `12 JAM`) dengan warna `#5C5850` atau bergeser ke `#C85A32` saat opsi Express aktif.
- **Urgency / Best Seller Tag:** Latar `#F7EAE4`, teks `#C85A32`, font `JetBrains Mono` (`11px`, uppercase, tracking `0.04em`), sudut `4px`, padding `4px 8px`.

### Cards / SKU Containers
- **Corner Style:** Sudut lembut (`12px` radius).
- **Background:** `#FCFBF7` di atas latar halaman `#F6F4EE`.
- **Shadow Strategy:** Tanpa drop-shadow (`box-shadow: none`).
- **Border:** `1px solid #E2DDD2` pada kondisi diam; berubah ke `1px solid #1B5E4A` ketika dipilih atau di-hover pada kartu interaktif.
- **Internal Padding:** `20px`–`24px`.
- **Header Anatomy (Signature Rule):** Baris teratas kartu wajib menampilkan **Kode SKU monospaced** di kiri dan **label SLA** (serta tag Best Seller jika berlaku) di kanan—dilarang meletakkan kotak ikon persegi di atas judul kartu.

### Inputs / Fields
- **Style:** Latar `#FCFBF7`, teks `#1C1B18`, border `1px solid #E2DDD2`, radius `8px`, padding `10px 14px`.
- **Focus:** Border bergeser ke `#1B5E4A` dengan cincin fokus halus `0 0 0 3px rgba(27, 94, 74, 0.14)`.
- **Error / Disabled:** Status error memakai border `#C85A32` dan teks panduan `#C85A32`; status nonaktif memakai latar `#F6F4EE` dengan teks `#5C5850`.

### Navigation
- **Style:** Bilah navigasi atas datar berlatar `#F6F4EE` dengan batas bawah `1px solid #E2DDD2`, menampilkan wordmark `REHAT` (Bricolage Grotesque, tebal) di kiri dan tautan modul (`Katalog`, `Checkout`, `Tracker`, `Admin`) di kanan.
- **Active State:** Tautan aktif ditandai warna teks `#1B5E4A` dan garis bawah presisi `2px` tanpa pil berkilau.

## Do's and Don'ts

### Do:
- **Do** gunakan latar `#F6F4EE` dan kartu `#FCFBF7` dengan border `1px solid #E2DDD2` sebagai fondasi seluruh modul.
- **Do** awali setiap kartu layanan/bundling dengan baris **Kode SKU monospaced** (`JetBrains Mono`) dan **label SLA** (`12 JAM` / `24 JAM`).
- **Do** terapkan `JetBrains Mono` + `tabular-nums` pada seluruh Kode SKU, Kode Order, estimasi jam, dan nominal Rupiah (`Rp8.000`).
- **Do** cadangkan warna terakota (`#C85A32`) khusus untuk sinyal urgensi, percepatan Express/Super Kilat, dan label Best Seller.
- **Do** pisahkan seksi internal di dalam sebuah kartu menggunakan garis tipis `1px solid #E2DDD2` atau spasi vertikal.

### Don't:
- **Don't** gunakan font `Inter` di file CSS, HTML, maupun konfigurasi Tailwind.
- **Don't** gunakan gradasi ungu, gradasi biru, atau efek neon/glassmorphism di bagian mana pun.
- **Don't** buat kotak ikon persegi dekoratif di atas judul kartu layanan atau fitur.
- **Don't** pakai drop-shadow tebal atau menumpuk kartu berbingkai di dalam kartu lain (*no nested cards*).
- **Don't** tampilkan testimoni fiktif, angka statistik buatan, atau copywriting promosi klise AI.
