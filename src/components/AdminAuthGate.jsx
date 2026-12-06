import { useState } from 'react';
import { ADMIN_ACCESS_CONFIG } from '../data/paymentConfig.js';

function readSessionUnlocked() {
  if (typeof window === 'undefined' || !window.sessionStorage) return false;
  return (
    window.sessionStorage.getItem(ADMIN_ACCESS_CONFIG.sessionStorageKey) ===
    'unlocked'
  );
}

export default function AdminAuthGate({ children }) {
  const [isUnlocked, setIsUnlocked] = useState(readSessionUnlocked);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const expected = ADMIN_ACCESS_CONFIG.getExpectedPin();
    if (pinInput.trim() === expected) {
      window.sessionStorage.setItem(
        ADMIN_ACCESS_CONFIG.sessionStorageKey,
        'unlocked',
      );
      setIsUnlocked(true);
      setPinInput('');
      setErrorMsg('');
      return;
    }

    setErrorMsg('PIN tidak sesuai. Periksa kembali PIN studio Anda.');
  }

  function handleLogout() {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(ADMIN_ACCESS_CONFIG.sessionStorageKey);
    }
    setIsUnlocked(false);
    setPinInput('');
    setErrorMsg('');
  }

  if (isUnlocked) {
    return typeof children === 'function'
      ? children({ onLogout: handleLogout })
      : children;
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-md rounded-xl border border-hairline bg-card p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
            /admin
          </span>
          <span className="font-mono text-xs text-muted">PIN STUDIO</span>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-ink">
          Akses Admin REHAT
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Akses khusus tim studio. Atur{' '}
          <span className="font-mono text-ink">VITE_ADMIN_PIN</span> di variabel lingkungan sebelum deploy.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-pin-input"
              className="block font-mono text-xs font-medium text-muted"
            >
              MASUKKAN PIN ADMIN
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              value={pinInput}
              onChange={(event) => {
                setPinInput(event.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="••••••"
              className={`mt-1.5 w-full rounded-lg border bg-paper px-3.5 py-2.5 font-mono text-base text-ink placeholder:text-muted focus:border-pine focus:outline-none ${
                errorMsg ? 'border-terracotta' : 'border-hairline'
              }`}
            />
            {errorMsg && (
              <p role="alert" className="mt-2 text-xs font-medium text-terracotta">
                {errorMsg}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-card transition-colors duration-150 hover:bg-pine-hover"
          >
            Masuk Dashboard Admin
          </button>
        </form>
      </div>
    </main>
  );
}
