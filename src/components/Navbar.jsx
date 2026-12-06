import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BRAND_META } from '../data/catalog.js';

const NAV_LINKS = [
  { to: '/', label: 'Katalog' },
  { to: '/tracker', label: 'Lacak Pesanan' },
  { to: '/admin', label: 'Admin' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function handleOrderClick(event) {
    event.preventDefault();
    setMenuOpen(false);

    if (location.pathname === '/') {
      const target = document.getElementById('katalog');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    navigate('/#katalog');
  }

  return (
    <header className="no-print sticky top-0 z-20 border-b border-hairline bg-paper">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8 sm:py-3.5">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 flex-col no-underline sm:flex-row sm:items-baseline sm:gap-2.5"
        >
          <span className="font-display text-lg font-bold leading-none tracking-tight text-ink sm:text-xl">
            {BRAND_META.name}
          </span>
          <span className="text-xs leading-tight text-muted">
            {BRAND_META.fullName}
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `border-b-2 py-1 text-sm font-medium no-underline transition-colors duration-150 ${
                  isActive
                    ? 'border-pine text-pine'
                    : 'border-transparent text-muted hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="/#katalog"
            onClick={handleOrderClick}
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-pine px-3 py-2 text-xs font-semibold text-card no-underline transition-colors duration-150 hover:bg-pine-hover sm:px-4 sm:text-sm"
          >
            Pesan Sekarang
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-card text-ink transition-colors duration-150 hover:border-ink md:hidden"
          >
            {menuOpen ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.5 5H15.5M2.5 9H15.5M2.5 13H15.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Navigasi seluler"
          className="border-t border-hairline bg-card px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors duration-150 ${
                      isActive
                        ? 'bg-paper text-pine'
                        : 'text-muted hover:bg-paper hover:text-ink'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
