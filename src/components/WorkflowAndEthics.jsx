const ORDER_STEPS = [
  {
    step: '1',
    title: 'Pilih Paket',
    detail:
      'Tentukan SKU layanan atau paket bundling sesuai jumlah halaman, slide, atau jenis halaman web serta estimasi SLA.',
  },
  {
    step: '2',
    title: 'Centang Add-On',
    detail:
      'Tambahkan opsi kontekstual di checkout bila perlu: Express 3–6 jam, file mentah editable, atau hapus watermark.',
  },
  {
    step: '3',
    title: 'Transfer & Lacak',
    detail:
      'Kirim materi mentah beserta konfirmasi pembayaran, lalu pantau progres pengerjaan memakai Kode Order RHT-.',
  },
  {
    step: '4',
    title: 'Terima Hasil & Nota',
    detail:
      'Unduh dokumen siap kirim atau tautan /p/:slug bersama nota digital dan kuota revisi sesuai paket.',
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

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ORDER_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-xl border border-hairline bg-card p-5"
            >
              <span className="inline-block rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-semibold text-pine">
                LANGKAH {item.step}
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

        <div className="mt-8 rounded-xl border border-hairline bg-card p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
            <div className="md:col-span-4">
              <span className="inline-block rounded bg-terracotta-soft px-2 py-0.5 font-mono text-xs font-semibold text-terracotta">
                ETIKA &amp; PRIVASI
              </span>
              <h3 className="mt-2.5 font-display text-xl font-semibold text-ink">
                Rekayasa Tampilan, Bukan Jasa Joki
              </h3>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-muted md:col-span-8 md:border-l md:border-hairline md:pl-6">
              <p className="m-0">
                <strong className="font-semibold text-ink">
                  Khusus formatting &amp; rekayasa halaman:
                </strong>{' '}
                REHAT hanya menata ulang tata letak, tipografi, struktur slide, CV, dan halaman web berdasarkan materi mentah yang disiapkan klien. Kami tidak menerima pengerjaan isi tugas akademik, skripsi, atau penulisan karya ilmiah atas nama klien.
              </p>
              <p className="m-0">
                <strong className="font-semibold text-ink">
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
