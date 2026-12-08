import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { buildWhatsAppInquiryUrl } from '../data/paymentConfig.js';

const FAQ_ITEMS = [
  {
    id: 'mbanking',
    question:
      'Bagaimana jika saya hanya punya m-banking (BCA/Mandiri/BRI/BNI) untuk bayar ke DANA atau ShopeePay?',
    answer:
      'Bisa langsung bayar dari m-banking Anda. Gunakan menu Top Up / Transfer e-Wallet (Virtual Account DANA atau ShopeePay) ke nomor tujuan yang tampil setelah membuat pesanan, lalu unggah tangkapan layar bukti transfernya di halaman konfirmasi atau Tracker.',
  },
  {
    id: 'drive',
    question: 'Bagaimana jika file materi saya belum ada di Google Drive?',
    answer:
      'Kolom Tautan Materi saat checkout bersifat opsional dan boleh dikosongkan. Setelah menekan tombol Buat Pesanan dan mendapatkan Kode Order (RHT-), Anda bisa langsung mengunggah berkas PDF/DOCX/PPTX, CV lama, atau foto mentah (maks 3 MB) di halaman konfirmasi checkout maupun halaman Tracker, atau mengirimkannya lewat WhatsApp Admin.',
  },
  {
    id: 'express',
    question:
      'Apa bedanya paket reguler dengan Express 3 Jam / 6 Jam, dan bagaimana cek antrean?',
    answer:
      'Paket reguler selesai dalam 12–24 jam (tergantung SKU). Jika tenggat Anda mepet, centang add-on Express 6 Jam (+Rp7.000) atau Super Kilat 3 Jam (+Rp12.000) agar pesanan otomatis naik ke urutan prioritas teratas tim studio. Anda bisa menanyakan ketersediaan slot Express hari ini lewat WhatsApp sebelum order.',
  },
  {
    id: 'revisi',
    question:
      'Bagaimana mekanisme kuota revisi jika ada bagian yang ingin disesuaikan?',
    answer:
      'Setiap paket sudah mencakup kuota revisi (1x atau 2x sesuai SKU) dan bisa ditambah +2x melalui add-on ADD-REV (+Rp4.000). Saat status masuk tahap Preview & Revisi, Anda cukup menyampaikan catatan perubahan minor tata letak atau teks agar langsung kami rapikan sebelum serah terima akhir.',
  },
  {
    id: 'privasi',
    question: 'Apakah dokumen, CV, dan foto pribadi saya aman?',
    answer:
      'Ya. Seluruh berkas mentah, data kontak CV, dan foto klien hanya digunakan untuk menyelesaikan pesanan Anda dan tidak pernah dipublikasikan sebagai portofolio tanpa izin tertulis. Di halaman Tracker, perangkat lain tidak dapat melihat riwayat pesanan Anda tanpa mengetahui Kode Order secara persis.',
  },
];

export default function FaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);
  const inquiryUrl = buildWhatsAppInquiryUrl();

  function handleToggle(itemId) {
    setOpenId((current) => (current === itemId ? '' : itemId));
  }

  return (
    <section
      aria-label="Pertanyaan yang sering ditanyakan"
      className="border-t border-hairline bg-paper"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
            Pertanyaan yang Sering Ditanyakan
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Jawaban singkat seputar pembayaran, pengiriman materi mentah, jalur Express, dan keamanan data Anda.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-hairline bg-card">
          <div className="divide-y divide-hairline">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => handleToggle(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-paper/60 sm:px-6"
                  >
                    <span className="font-display text-base font-semibold text-ink">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className={`shrink-0 text-muted transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-pine' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6"
                    >
                      <p className="m-0 max-w-[70ch]">{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 border-t border-hairline bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="m-0 text-sm font-medium text-ink">
              Masih ragu pilih paket atau mau cek slot Express hari ini?
            </p>
            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover"
            >
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Tanya Admin via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
