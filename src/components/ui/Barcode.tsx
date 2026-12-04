export interface BarcodeProps {
  code: string;
  className?: string;
}

/** Faux code-barres décoratif, déterministe à partir du code. */
export function Barcode({ code, className = '' }: BarcodeProps) {
  let seed = 0;
  for (const ch of code) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  while (x < 120) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const w = 1 + (seed % 3);
    const gap = 1 + ((seed >> 4) % 3);
    bars.push({ x, w });
    x += w + gap;
  }
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 120 28" preserveAspectRatio="none" className="w-full h-8">
        {bars.map((bar) => (
          <rect key={bar.x} x={bar.x} y={0} width={bar.w} height={28} fill="currentColor" />
        ))}
      </svg>
      <p className="mt-1 font-mono text-[10px] tracking-[0.3em]">{code}</p>
    </div>
  );
}
