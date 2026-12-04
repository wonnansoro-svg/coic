import { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

export type PillVariant = 'accent' | 'green' | 'dark' | 'light' | 'outline' | 'outlineLight';

export interface PillButtonProps {
  children: ReactNode;
  variant?: PillVariant;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  arrow?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

const VARIANTS: Record<PillVariant, string> = {
  accent: 'bg-[#F77F00] text-[#0A0A0A] hover:bg-[#ff9426]',
  green: 'bg-[#009E60] text-[#0A0A0A] hover:bg-[#12b673]',
  dark: 'bg-[#0A0A0A] text-white hover:bg-[#0A5C36]',
  light: 'bg-white text-[#0A0A0A] hover:bg-[#F7F5F2]',
  outline: 'border border-[#0A0A0A]/25 text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white',
  outlineLight: 'border border-white/35 text-white hover:border-white hover:bg-white hover:text-[#0A0A0A]',
};

export function PillButton({
  children,
  variant = 'accent',
  href,
  onClick,
  type = 'button',
  disabled = false,
  arrow = false,
  size = 'md',
  className = '',
  ariaLabel,
}: PillButtonProps) {
  const sizing = size === 'sm' ? 'px-4 py-2 text-xs' : 'px-6 py-3 text-sm';
  const cls = `group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${sizing} ${VARIANTS[variant]} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowUpRight
          aria-hidden="true"
          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        aria-label={ariaLabel}
        className={cls}
        onClick={
          onClick
            ? (e) => {
                e.preventDefault();
                onClick();
              }
            : undefined
        }
      >
        {content}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} aria-label={ariaLabel} className={cls}>
      {content}
    </button>
  );
}
