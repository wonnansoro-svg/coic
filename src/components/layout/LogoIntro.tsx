import { forwardRef } from 'react';
import { PRELOADER } from '../../content/site';

/** Couleurs de l'animation (fidèles au logo). */
export const LOGO_GREEN = '#3A9A3E';
export const LOGO_ORANGE = '#E8742A';

/** Lettres de « COIC SA » avec leur position (centre de chaque glyphe). */
const LETTERS: { ch: string; x: number }[] = [
  { ch: 'C', x: 268 },
  { ch: 'O', x: 330 },
  { ch: 'I', x: 380 },
  { ch: 'C', x: 427 },
  { ch: 'S', x: 520 },
  { ch: 'A', x: 580 },
];

/**
 * Logo COIC SA reconstruit en vecteurs, chaque élément étant ciblable par l'animation :
 * [data-dot] [data-c] [data-orange-dot] [data-ring] [data-crescent-mask] [data-bar]
 * [data-cloud] [data-leaf] [data-letter] [data-tagline]
 */
export const LogoIntroSvg = forwardRef<SVGSVGElement, { title: string }>(function LogoIntroSvg({ title }, ref) {
  return (
    <svg ref={ref} viewBox="120 -20 640 620" className="h-auto w-[min(84vw,560px)] overflow-visible" role="img" aria-label={title}>
      <defs>
        {/* Masque qui « balaie » le croissant orange autour de la gauche */}
        <mask id="crescent-sweep" maskUnits="userSpaceOnUse">
          <path
            data-crescent-mask
            d="M 470 112 C 330 95 200 160 196 238 C 192 318 320 362 470 352"
            fill="none"
            stroke="#fff"
            strokeWidth="70"
            strokeLinecap="round"
          />
        </mask>
      </defs>

      {/* Croissant orange (balayé par le masque) */}
      <path
        mask="url(#crescent-sweep)"
        fill={LOGO_ORANGE}
        d="M 470 108 C 320 92 182 158 180 236 C 178 322 318 372 474 356 C 352 350 238 312 240 236 C 242 168 340 118 470 108 Z"
      />

      {/* Point orange → anneau */}
      <circle data-orange-dot cx="318" cy="250" r="18" fill={LOGO_ORANGE} />
      <circle data-ring cx="318" cy="250" r="56" fill="none" stroke={LOGO_ORANGE} strokeWidth="46" />

      {/* Barre blanche verticale */}
      <rect data-bar x="306" y="146" width="56" height="206" fill="#FFFFFF" stroke="#A8A8A8" strokeWidth="2" />

      {/* « C » vert épais, tracé comme un trait */}
      <path
        data-c
        d="M 452 188 A 86 86 0 1 0 452 328"
        fill="none"
        stroke={LOGO_GREEN}
        strokeWidth="42"
        strokeLinecap="butt"
      />

      {/* Point vert qui tombe et rebondit */}
      <circle data-dot cx="400" cy="258" r="24" fill={LOGO_GREEN} />

      {/* Contour de la capsule de coton */}
      <path
        data-cloud
        d="M 282 110 C 296 18 486 -18 546 128 C 652 120 724 222 672 300 C 652 330 626 340 598 342"
        fill="none"
        stroke={LOGO_GREEN}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-cloud
        d="M 546 128 C 520 140 500 152 486 170"
        fill="none"
        stroke={LOGO_GREEN}
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* Deux feuilles */}
      <path data-leaf d="M 222 384 Q 330 372 432 396 Q 424 470 334 472 Q 246 462 222 384 Z" fill={LOGO_GREEN} />
      <path data-leaf d="M 644 380 Q 538 370 438 396 Q 452 470 540 470 Q 624 456 644 380 Z" fill={LOGO_GREEN} />

      {/* « COIC SA » lettre par lettre */}
      <g fontFamily="Georgia, 'Times New Roman', serif" fontWeight="900" fontSize="84" textAnchor="middle">
        {LETTERS.map((l, i) => (
          <text
            key={`${l.ch}-${i}`}
            data-letter
            x={l.x}
            y="548"
            fill={LOGO_GREEN}
            stroke="#1E1E1E"
            strokeWidth="2.5"
            paintOrder="stroke"
            style={{ letterSpacing: 0 }}
          >
            {l.ch}
          </text>
        ))}
      </g>

      {/* Slogan */}
      <text
        data-tagline
        x="424"
        y="586"
        textAnchor="middle"
        fontFamily="'Inter Tight', Arial, sans-serif"
        fontWeight="700"
        fontSize="23"
        letterSpacing="1.2"
        fill="#3A3A3A"
      >
        {PRELOADER.tagline}
      </text>
    </svg>
  );
});
