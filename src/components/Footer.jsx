import { Link } from 'react-router-dom';
import { BRAND_META } from '../data/catalog.js';

export default function Footer() {
  return (
    <footer className="no-print border-t border-hairline bg-paper">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-lg font-bold text-ink">
                {BRAND_META.name}
              </span>
              <span className="text-xs text-muted">{BRAND_META.fullName}</span>
            </div>
            <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-muted">
              {BRAND_META.tagline}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Khusus rekayasa tampilan, tata letak, dan formatting dari materi mentah klien. Bukan jasa joki tugas atau penulisan karya ilmiah.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-semibold text-ink">
              Navigasi
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-muted no-underline transition-colors duration-150 hover:text-pine"
                >
                  Katalog Layanan
                </Link>
              </li>
              <li>
                <Link
                  to="/checkout"
                  className="text-muted no-underline transition-colors duration-150 hover:text-pine"
                >
                  Modular Checkout
                </Link>
              </li>
              <li>
                <Link
                  to="/tracker"
                  className="text-muted no-underline transition-colors duration-150 hover:text-pine"
                >
                  Lacak Pesanan &amp; Nota
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-muted no-underline transition-colors duration-150 hover:text-pine"
                >
                  Admin Studio
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display text-sm font-semibold text-ink">
              Transparansi Layanan
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li>
                Harga dasar mulai{' '}
                <span className="font-mono font-medium text-ink">Rp8.000</span>{' '}
                dengan opsi micro add-ons opsional di tahap checkout.
              </li>
              <li>
                Paket dasar Web Interaktif menyertakan watermark kecil{' '}
                <span className="font-mono text-ink">
                  &ldquo;{BRAND_META.defaultWatermarkText}&rdquo;
                </span>
                .
              </li>
              <li>
                Seluruh pratinjau pada katalog adalah contoh pratinjau produk, bukan testimoni atau klaim klien fiktif.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-hairline pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            &copy; {new Date().getFullYear()} {BRAND_META.name} — {BRAND_META.fullName}.
          </span>
          <span className="font-mono text-xs text-muted">
            WARM TACTILE STUDIO · TRANSPARAN SEJAK KATALOG
          </span>
        </div>
      </div>
    </footer>
  );
}
