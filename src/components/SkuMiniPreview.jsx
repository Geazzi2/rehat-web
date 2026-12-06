/**
 * Strip ilustrasi skematis vektor ringan (~88px) khas masing-masing SKU REHAT.
 * Dilengkapi watermark format file halus di latar kiri dan lencana monogram
 * sudut kertas terintegrasi (DOC, PPT, PDF, WEB, BUNDLE) dengan palet murni DESIGN.md.
 */

const FORMAT_WATERMARKS = {
  'AKD-DOC-01': '.DOCX',
  'AKD-PPT-01': '.PPTX',
  'AKD-PPT-02': '.PPTX',
  'AKD-CV-01': 'ATS·PDF',
  'WEB-CRD-01': '/p/:slug',
  'WEB-RCP-01': '/p/:slug',
  'WEB-INV-01': '/p/:slug',
  'WEB-PRT-01': '/p/:slug',
  'BND-01': 'BUNDLE',
  'BND-02': 'BUNDLE',
  'BND-03': 'BUNDLE',
};

function MonogramBadge({ x, y, width = 26, label, bg }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="13" rx="2.5" fill={bg} />
      <text
        x={x + width / 2}
        y={y + 9.5}
        textAnchor="middle"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
        fontSize="7.5"
        fontWeight="700"
        fill="#FCFBF7"
      >
        {label}
      </text>
    </g>
  );
}

export default function SkuMiniPreview({ sku }) {
  const watermark = FORMAT_WATERMARKS[sku] || 'REHAT';

  return (
    <div
      aria-hidden="true"
      className="relative flex h-[88px] w-full items-center justify-center overflow-hidden border-b border-hairline bg-paper-deep px-5"
    >
      <span className="pointer-events-none absolute top-2 left-3.5 select-none font-mono text-xl font-bold tracking-tight text-hairline">
        {watermark}
      </span>

      <div className="relative z-10 flex items-center justify-center">
        {sku === 'AKD-DOC-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="20" y="6" width="132" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={118} y={10} width={28} label="DOC" bg="#1B5E4A" />
            <line x1="30" y1="16" x2="86" y2="16" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="30" y1="26" x2="140" y2="26" stroke="#E2DDD2" strokeWidth="2" />
            <line x1="30" y1="34" x2="134" y2="34" stroke="#E2DDD2" strokeWidth="2" />
            <line x1="30" y1="42" x2="112" y2="42" stroke="#E2DDD2" strokeWidth="2" />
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
            <MonogramBadge x={182} y={10} width={28} label="PPT" bg="#C85A32" />
            <line x1="56" y1="16" x2="116" y2="16" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="56" y="26" width="44" height="24" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1" />
            <rect x="108" y="26" width="44" height="24" rx="3" fill="#F6F4EE" stroke="#1B5E4A" strokeWidth="1.25" />
            <rect x="160" y="26" width="44" height="24" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1" />
            <line x1="63" y1="34" x2="77" y2="34" stroke="#1B5E4A" strokeWidth="2" />
            <line x1="115" y1="34" x2="129" y2="34" stroke="#1B5E4A" strokeWidth="2" />
            <line x1="167" y1="34" x2="181" y2="34" stroke="#1B5E4A" strokeWidth="2" />
          </svg>
        )}

        {sku === 'AKD-PPT-02' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="44" y="6" width="172" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <path d="M44 10C44 7.79 45.79 6 48 6H108V58H48C45.79 58 44 56.21 44 54V10Z" fill="#1B5E4A" />
            <MonogramBadge x={182} y={10} width={28} label="PPT" bg="#C85A32" />
            <line x1="54" y1="22" x2="94" y2="22" stroke="#FCFBF7" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="54" y1="31" x2="84" y2="31" stroke="#FCFBF7" strokeOpacity="0.6" strokeWidth="2" />
            <line x1="120" y1="18" x2="172" y2="18" stroke="#1C1B18" strokeWidth="2" />
            <line x1="120" y1="27" x2="182" y2="27" stroke="#E2DDD2" strokeWidth="2" />
            <rect x="120" y="39" width="24" height="6" rx="1.5" fill="#1B5E4A" />
            <rect x="148" y="39" width="24" height="6" rx="1.5" fill="#1B5E4A" />
            <rect x="176" y="39" width="24" height="6" rx="1.5" fill="#C85A32" />
          </svg>
        )}

        {sku === 'AKD-CV-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="68" y="5" width="124" height="54" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={158} y={9} width={28} label="PDF" bg="#1C1B18" />
            <line x1="78" y1="15" x2="132" y2="15" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="78" y1="24" x2="182" y2="24" stroke="#1C1B18" strokeWidth="1" />
            <line x1="78" y1="31" x2="112" y2="31" stroke="#1B5E4A" strokeWidth="2" />
            <line x1="156" y1="31" x2="182" y2="31" stroke="#5C5850" strokeWidth="1.5" />
            <line x1="78" y1="38" x2="168" y2="38" stroke="#E2DDD2" strokeWidth="1.75" />
            <line x1="78" y1="44" x2="152" y2="44" stroke="#E2DDD2" strokeWidth="1.75" />
            <line x1="78" y1="51" x2="118" y2="51" stroke="#1B5E4A" strokeWidth="2" />
            <line x1="156" y1="51" x2="182" y2="51" stroke="#5C5850" strokeWidth="1.5" />
          </svg>
        )}

        {sku === 'WEB-CRD-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="48" y="8" width="112" height="48" rx="5" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <path d="M49 12L104 36L159 12" stroke="#1B5E4A" strokeWidth="1.5" />
            <circle cx="104" cy="36" r="6" fill="#F7EAE4" stroke="#C85A32" strokeWidth="1.5" />
            <MonogramBadge x={126} y={39} width={28} label="WEB" bg="#1B5E4A" />
            <line x1="176" y1="36" x2="176" y2="28" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="184" y1="42" x2="184" y2="22" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="192" y1="38" x2="192" y2="26" stroke="#C85A32" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="200" y1="44" x2="200" y2="20" stroke="#1B5E4A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="208" y1="35" x2="208" y2="29" stroke="#5C5850" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}

        {sku === 'WEB-RCP-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="52" y="6" width="156" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={174} y={10} width={28} label="WEB" bg="#1B5E4A" />
            <line x1="78" y1="14" x2="78" y2="50" stroke="#E2DDD2" strokeWidth="1.5" />
            <circle cx="78" cy="18" r="3.5" fill="#1B5E4A" />
            <circle cx="78" cy="32" r="3.5" fill="#C85A32" />
            <circle cx="78" cy="46" r="3.5" fill="#1B5E4A" />
            <line x1="90" y1="18" x2="162" y2="18" stroke="#1C1B18" strokeWidth="2" strokeLinecap="round" />
            <line x1="90" y1="32" x2="186" y2="32" stroke="#5C5850" strokeWidth="2" strokeLinecap="round" />
            <line x1="90" y1="46" x2="154" y2="46" stroke="#E2DDD2" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}

        {sku === 'WEB-INV-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="36" y="6" width="188" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={190} y={10} width={28} label="WEB" bg="#1B5E4A" />
            <rect x="48" y="18" width="28" height="20" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
            <rect x="82" y="18" width="28" height="20" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
            <rect x="116" y="18" width="28" height="20" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
            <rect x="150" y="18" width="28" height="20" rx="3" fill="#F6F4EE" stroke="#E2DDD2" strokeWidth="1.25" />
            <circle cx="204" cy="35" r="4.5" stroke="#1B5E4A" strokeWidth="1.75" />
            <path d="M204 39.5V46" stroke="#1B5E4A" strokeWidth="1.75" strokeLinecap="round" />
            <line x1="48" y1="47" x2="144" y2="47" stroke="#1B5E4A" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}

        {sku === 'WEB-PRT-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="62" y="6" width="136" height="52" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={164} y={10} width={28} label="WEB" bg="#1B5E4A" />
            <line x1="74" y1="16" x2="124" y2="16" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="74" y1="28" x2="186" y2="28" stroke="#E2DDD2" strokeWidth="1.5" />
            <line x1="74" y1="37" x2="186" y2="37" stroke="#E2DDD2" strokeWidth="1.5" />
            <line x1="74" y1="46" x2="186" y2="46" stroke="#E2DDD2" strokeWidth="1.5" />
          </svg>
        )}

        {sku === 'BND-01' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="24" y="8" width="88" height="48" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={78} y={12} width={28} label="DOC" bg="#1B5E4A" />
            <line x1="34" y1="20" x2="68" y2="20" stroke="#1B5E4A" strokeWidth="2" />
            <line x1="34" y1="31" x2="100" y2="31" stroke="#E2DDD2" strokeWidth="2" />
            <line x1="34" y1="40" x2="90" y2="40" stroke="#E2DDD2" strokeWidth="2" />
            <path d="M124 32H136M130 26V38" stroke="#C85A32" strokeWidth="2" strokeLinecap="round" />
            <rect x="148" y="8" width="88" height="48" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <path d="M148 12C148 9.79 149.79 8 152 8H180V56H152C149.79 56 148 54.21 148 52V12Z" fill="#1B5E4A" />
            <MonogramBadge x={202} y={12} width={28} label="PPT" bg="#C85A32" />
            <rect x="188" y="38" width="38" height="5" rx="1.5" fill="#C85A32" />
          </svg>
        )}

        {sku === 'BND-02' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="30" y="7" width="82" height="50" rx="4" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <MonogramBadge x={78} y={11} width={28} label="PDF" bg="#1C1B18" />
            <line x1="40" y1="18" x2="68" y2="18" stroke="#1C1B18" strokeWidth="2.5" />
            <line x1="40" y1="30" x2="102" y2="30" stroke="#E2DDD2" strokeWidth="1.75" />
            <line x1="40" y1="39" x2="94" y2="39" stroke="#E2DDD2" strokeWidth="1.75" />
            <path d="M124 32H136M130 26V38" stroke="#C85A32" strokeWidth="2" strokeLinecap="round" />
            <rect x="148" y="7" width="82" height="50" rx="4" fill="#FCFBF7" stroke="#1B5E4A" strokeWidth="1.5" />
            <MonogramBadge x={196} y={11} width={28} label="WEB" bg="#1B5E4A" />
            <line x1="158" y1="30" x2="218" y2="30" stroke="#E2DDD2" strokeWidth="1.75" />
            <line x1="158" y1="39" x2="218" y2="39" stroke="#E2DDD2" strokeWidth="1.75" />
          </svg>
        )}

        {sku === 'BND-03' && (
          <svg viewBox="0 0 260 64" className="h-14 w-auto max-w-full" fill="none">
            <rect x="30" y="10" width="86" height="44" rx="5" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <path d="M31 14L73 34L115 14" stroke="#1B5E4A" strokeWidth="1.5" />
            <circle cx="73" cy="34" r="5" fill="#F7EAE4" stroke="#C85A32" strokeWidth="1.5" />
            <MonogramBadge x={108} y={25} width={44} label="2×WEB" bg="#1B5E4A" />
            <rect x="144" y="10" width="86" height="44" rx="5" fill="#FCFBF7" stroke="#E2DDD2" strokeWidth="1.5" />
            <path d="M145 14L187 34L229 14" stroke="#1B5E4A" strokeWidth="1.5" />
            <circle cx="187" cy="34" r="5" fill="#F7EAE4" stroke="#C85A32" strokeWidth="1.5" />
          </svg>
        )}
      </div>
    </div>
  );
}
