'use client';

// A compact engraved platinum seal mark used at the rail head and the footer
// imprint. Pure SVG so it stays crisp at any size.
export function Seal({ size = 44, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Seal of the Court"
    >
      <defs>
        <radialGradient id="sealMetal" cx="38%" cy="34%" r="75%">
          <stop offset="0%" stopColor="#eef0f6" />
          <stop offset="48%" stopColor="#c6cad6" />
          <stop offset="100%" stopColor="#7e8290" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="url(#sealMetal)" strokeWidth="1.4" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(214,217,226,0.35)" strokeWidth="0.6" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="url(#sealMetal)" strokeWidth="0.9" />
      {/* engraved laurel ticks */}
      {Array.from({ length: 36 }).map((_, i) => {
        const a = (i / 36) * Math.PI * 2;
        const r1 = 42;
        const r2 = i % 3 === 0 ? 37 : 39.5;
        return (
          <line
            key={i}
            x1={50 + r1 * Math.cos(a)}
            y1={50 + r1 * Math.sin(a)}
            x2={50 + r2 * Math.cos(a)}
            y2={50 + r2 * Math.sin(a)}
            stroke="rgba(214,217,226,0.45)"
            strokeWidth="0.6"
          />
        );
      })}
      {/* balance column motif */}
      <line x1="50" y1="30" x2="50" y2="68" stroke="url(#sealMetal)" strokeWidth="2" />
      <line x1="30" y1="40" x2="70" y2="40" stroke="url(#sealMetal)" strokeWidth="1.6" />
      <path d="M30 40 L24 54 A8 7 0 0 0 36 54 Z" fill="none" stroke="url(#sealMetal)" strokeWidth="1.2" />
      <path d="M70 40 L64 54 A8 7 0 0 0 76 54 Z" fill="none" stroke="url(#sealMetal)" strokeWidth="1.2" />
      <circle cx="50" cy="30" r="3" fill="url(#sealMetal)" />
      <rect x="42" y="68" width="16" height="3" fill="url(#sealMetal)" />
    </svg>
  );
}
