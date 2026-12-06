import { ShieldCheck } from 'lucide-react';

const ORDER_STEPS = [
  {
    step: '01',
    title: 'Pilih Paket',
    detail:
      'Tentukan SKU layanan atau paket bundling sesuai jumlah halaman, slide, atau jenis halaman web serta estimasi SLA.',
  },
  {
    step: '02',
    title: 'Centang Add-On',
    detail:
      'Tambahkan opsi kontekstual di checkout bila perlu: Express 3–6 jam, file mentah editable, atau hapus watermark.',
  },
  {
    step: '03',
    title: 'Transfer & Lacak',
    detail:
      'Kirim materi mentah beserta bukti bayar, lalu pantau progres 5 tahap pengerjaan memakai Kode Order RHT-.',
  },
  {
    step: '04',
    title: 'Terima Hasil & Nota',
    detail:
      'Unduh dokumen jadi atau tautan /p/:slug bersama nota digital resmi dan kuota revisi sesuai paket.',
  },
];

export default function WorkflowAndEthics() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
            Alur Pemesanan &amp; Etika Layanan
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Empat langkah ringkas dari memilih SKU hingga menerima hasil akhir dengan estimasi jam yang jelas.
          </p>
        </div>

        {/* 1 Panel Ledger Studio Horizontal Terpadu (4 Kolom Dipisah Garis Tipis) */}
        <ol className="mt-8 grid grid-cols-1 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {ORDER_STEPS.map((item) => (
            <li key={item.step} className="p-5 sm:p-6">
              <span className="block font-mono text-2xl font-bold tracking-tight text-pine">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.detail}
              </p>
            </li>
          ))}
        </ol>

        {/* Pita Kontras Hijau Pinus Solid — Etika & Privasi */}
        <div className="mt-8 rounded-xl bg-pine p-6 text-card sm:p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
            <div className="md:col-span-4">
              <span className="inline-flex items-center gap-1.5 rounded bg-card/15 px-2.5 py-1 font-mono text-xs font-semibold text-card">
                <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
                ETIKA &amp; PRIVASI
              </span>
              <h3 className="mt-3 font-display text-xl font-bold text-card sm:text-2xl">
                Rekayasa Tampilan, Bukan Jasa Joki
              </h3>
            </div>

            <div className="space-y-3 border-t border-card/20 pt-5 text-sm leading-relaxed text-card/90 md:col-span-8 md:border-t-0 md:border-l md:pt-0 md:pl-7">
              <p className="m-0">
                <strong className="font-semibold text-card">
                  Khusus formatting &amp; rekayasa halaman:
                </strong>{' '}
                REHAT hanya menata ulang tata letak, tipografi, struktur slide, CV, dan halaman web berdasarkan materi mentah yang disiapkan klien. Kami tidak menerima pengerjaan isi tugas akademik, skripsi, atau penulisan karya ilmiah atas nama klien.
              </p>
              <p className="m-0">
                <strong className="font-semibold text-card">
                  Kerahasiaan berkas &amp; data:
                </strong>{' '}
                Seluruh dokumen, foto, dan data pribadi klien hanya digunakan untuk menyelesaikan pesanan dan tidak dipublikasikan sebagai portofolio tanpa persetujuan tertulis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
