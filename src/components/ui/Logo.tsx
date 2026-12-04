import logoUrl from '../../assets/images/logo-coic.webp';

export interface LogoProps {
  className?: string;
  alt: string;
}

/** Logo officiel COIC SA (fond blanc : toujours posé sur une pastille claire). */
export function Logo({ className = '', alt }: LogoProps) {
  return (
    <span className={`inline-flex items-center justify-center bg-white rounded-xl overflow-hidden ${className}`}>
      <img src={logoUrl} alt={alt} className="h-full w-full object-contain p-0.5" width={867} height={573} decoding="async" />
    </span>
  );
}
