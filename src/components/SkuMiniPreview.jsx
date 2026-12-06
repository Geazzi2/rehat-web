/**
 * Strip ilustrasi skematis vektor ringan (~88px) khas masing-masing SKU REHAT.
 * Menggunakan palet murni DESIGN.md tanpa kotak ikon persegi dan tanpa nested card.
 */

export default function SkuMiniPreview({ sku }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-[88px] w-full items-center justify-center border-b border-hairline bg-paper-deep px-5"
    >
      {sku === 'AKD-DOC-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="20" y="6" width="132" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="30" y1="16" x2="86" y2="16" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="30" y1="25" x2="140" y2="25" stroke="#E2DDD2" strokeWidth="2" />
          <line x1="30" y1="33" x2="134" y2="33" stroke="#E2DDD2" strokeWidth="2" />
          <line x1="30" y1="41" x2="112" y2="41" stroke="#E2DDD2" strokeWidth="2" />
          <line x1="128" y1="50" x2="142" y2="50" stroke="#5C5850" strokeWidth="1.5" />
          <rect x="164" y="6" width="76" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="174" y1="17" x2="212" y2="17" stroke="#1B5E4A" strokeWidth="2" />
          <line x1="174" y1="27" x2="228" y2="27" stroke="#E2DDD2" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="174" y1="36" x2="228" y2="36" stroke="#E2DDD2" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="174" y1="45" x2="228" y2="45" stroke="#E2DDD2" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      )}

      {sku === 'AKD-PPT-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="44" y="6" width="172" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="56" y1="16" x2="116" y2="16" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="56" y="25" width="44" height="24" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1" />
          <rect x="108" y="25" width="44" height="24" rx="3" fill="#F6F4EE" stroke="#1B5E4A" strokeWidth="1.25" />
          <rect x="160" y="25" width="44" height="24" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1" />
          <line x1="63" y1="33" x2="77" y2="33" stroke="#1B5E4A" strokeWidth="2" />
          <line x1="115" y1="33" x2="129" y2="33" stroke="#1B5E4A" strokeWidth="2" />
          <line x1="167" y1="33" x2="181" y2="33" stroke="#1B5E4A" strokeWidth="2" />
        </svg>
      )}

      {sku === 'AKD-PPT-02' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="44" y="6" width="172" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <path d="M44 10C44 7.79 45.79 6 48 6H108V58H48C45.79 58 44 56.21 44 54V10Z" fill="#1B5E4A" />
          <line x1="54" y1="22" x2="94" y2="22" stroke="#FCFBF7" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="31" x2="84" y2="31" stroke="#FCFBF7" strokeOpacity="0.6" strokeWidth="2" />
          <line x1="120" y1="18" x2="196" y2="18" stroke="#1C1B18" strokeWidth="2" />
          <line x1="120" y1="27" x2="182" y2="27" stroke="#E2DDD2" strokeWidth="2" />
          <rect x="120" y="39" width="24" height="6" rx="1.5" fill="#1B5E4A" />
          <rect x="148" y="39" width="24" height="6" rx="1.5" fill="#1B5E4A" />
          <rect x="176" y="39" width="24" height="6" rx="1.5" fill="#C85A32" />
        </svg>
      )}

      {sku === 'AKD-CV-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="74" y="5" width="112" height="54" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="84" y1="14" x2="132" y2="14" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="84" y1="20" x2="176" y2="20" stroke="#1C1B18" strokeWidth="1" />
          <line x1="84" y1="28" x2="112" y2="28" stroke="#1B5E4A" strokeWidth="2" />
          <line x1="154" y1="28" x2="176" y2="28" stroke="#5C5850" strokeWidth="1.5" />
          <line x1="84" y1="35" x2="164" y2="35" stroke="#E2DDD2" strokeWidth="1.75" />
          <line x1="84" y1="41" x2="152" y2="41" stroke="#E2DDD2" strokeWidth="1.75" />
          <line x1="84" y1="49" x2="118" y2="49" stroke="#1B5E4A" strokeWidth="2" />
          <line x1="154" y1="49" x2="176" y2="49" stroke="#5C5850" strokeWidth="1.5" />
        </svg>
      )}

      {sku === 'WEB-CRD-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="52" y="8" width="108" height="48" rx="5" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <path d="M53 12L106 36L159 12" stroke="#1B5E4A" strokeWidth="1.5" />
          <circle cx="106" cy="36" r="6" fill="#F7EAE4" stroke="#C85A32" strokeWidth="1.5" />
          <line x1="176" y1="36" x2="176" y2="28" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="184" y1="42" x2="184" y2="22" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="192" y1="38" x2="192" y2="26" stroke="#C85A32" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="200" y1="44" x2="200" y2="20" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="208" y1="35" x2="208" y2="29" stroke="#5C5850" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {sku === 'WEB-RCP-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="54" y="6" width="152" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="80" y1="14" x2="80" y2="50" stroke="#E2DDD2" strokeWidth="1.5" />
          <circle cx="80" cy="18" r="3.5" fill="#1B5E4A" />
          <circle cx="80" cy="32" r="3.5" fill="#C85A32" />
          <circle cx="80" cy="46" r="3.5" fill="#1B5E4A" />
          <line x1="92" y1="18" x2="168" y2="18" stroke="#1C1B18" strokeWidth="2" strokeLinecap="round" />
          <line x1="92" y1="32" x2="186" y2="32" stroke="#5C5850" strokeWidth="2" strokeLinecap="round" />
          <line x1="92" y1="46" x2="154" y2="46" stroke="#E2DDD2" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {sku === 'WEB-INV-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="38" y="6" width="184" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <rect x="50" y="16" width="28" height="22" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
          <rect x="84" y="16" width="28" height="22" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
          <rect x="118" y="16" width="28" height="22" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
          <rect x="152" y="16" width="28" height="22" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
          <circle cx="200" cy="24" r="5" stroke="#1B5E4A" strokeWidth="1.75" />
          <path d="M200 29V37" stroke="#1B5E4A" strokeWidth="1.75" strokeLinecap="round" />
          <line x1="50" y1="47" x2="146" y2="47" stroke="#1B5E4A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {sku === 'WEB-PRT-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="64" y="6" width="132" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="76" y1="16" x2="124" y2="16" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="152" y="12" width="32" height="9" rx="2" fill="#1B5E4A" />
          <line x1="76" y1="28" x2="184" y2="28" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="76" y1="37" x2="184" y2="37" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="76" y1="46" x2="184" y2="46" stroke="#E2DDD2" strokeWidth="1.5" />
        </svg>
      )}

      {sku === 'BND-01' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="28" y="8" width="84" height="48" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="38" y1="18" x2="78" y2="18" stroke="#1B5E4A" strokeWidth="2" />
          <line x1="38" y1="27" x2="100" y2="27" stroke="#E2DDD2" strokeWidth="2" />
          <line x1="38" y1="36" x2="94" y2="36" stroke="#E2DDD2" strokeWidth="2" />
          <path d="M124 32H136M130 26V38" stroke="#C85A32" strokeWidth="2" strokeLinecap="round" />
          <rect x="148" y="8" width="84" height="48" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <path d="M148 12C148 9.79 149.79 8 152 8H182V56H152C149.79 56 148 54.21 148 52V12Z" fill="#1B5E4A" />
          <rect x="190" y="34" width="32" height="5" rx="1.5" fill="#C85A32" />
        </svg>
      )}

      {sku === 'BND-02' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="36" y="7" width="76" height="50" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <line x1="46" y1="16" x2="80" y2="16" stroke="#1C1B18" strokeWidth="2.5" />
          <line x1="46" y1="25" x2="102" y2="25" stroke="#E2DDD2" strokeWidth="1.75" />
          <line x1="46" y1="34" x2="96" y2="34" stroke="#E2DDD2" strokeWidth="1.75" />
          <path d="M124 32H136M130 26V38" stroke="#C85A32" strokeWidth="2" strokeLinecap="round" />
          <rect x="148" y="7" width="76" height="50" rx="4" fill="#FCFBF7" stroke="#1B5E4A" strokeWidth="1.5" />
          <rect x="158" y="15" width="26" height="7" rx="2" fill="#1B5E4A" />
          <line x1="158" y1="30" x2="214" y2="30" stroke="#E2DDD2" strokeWidth="1.75" />
          <line x1="158" y1="39" x2="214" y2="39" stroke="#E2DDD2" strokeWidth="1.75" />
        </svg>
      )}

      {sku === 'BND-03' && (
        <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
          <rect x="34" y="10" width="84" height="44" rx="5" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <path d="M35 14L76 34L117 14" stroke="#1B5E4A" strokeWidth="1.5" />
          <circle cx="76" cy="34" r="5" fill="#F7EAE4" stroke="#C85A32" strokeWidth="1.5" />
          <path d="M126 32H134M130 28V36" stroke="#C85A32" strokeWidth="1.75" strokeLinecap="round" />
          <rect x="142" y="10" width="84" height="44" rx="5" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
          <path d="M143 14L184 34L225 14" stroke="#1B5E4A" strokeWidth="1.5" />
          <circle cx="184" cy="34" r="5" fill="#F7EAE4" stroke="#C85A32" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
}
