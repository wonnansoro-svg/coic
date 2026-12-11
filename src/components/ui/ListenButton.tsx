import { Square, Volume2 } from 'lucide-react';

export interface ListenButtonProps {
  playing: boolean;
  onPlay: () => void;
  onStop: () => void;
  label: string;
  stopLabel: string;
  /** Couleur sur fond sombre. */
  dark?: boolean;
  className?: string;
}

/** Gros bouton « Écouter » : haut-parleur bien visible, libellé court. */
export function ListenButton({ playing, onPlay, onStop, label, stopLabel, dark = false, className = '' }: ListenButtonProps) {
  return (
    <button
      type="button"
      onClick={playing ? onStop : onPlay}
      aria-pressed={playing}
      className={`inline-flex items-center gap-3 rounded-full bg-[#F77F00] py-3 pl-3 pr-7 text-lg font-semibold text-[#0A0A0A] shadow-lg transition hover:bg-[#ff9426] cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 ${
        dark ? 'focus-visible:outline-white' : 'focus-visible:outline-[#063F24]'
      } ${className}`}
    >
      <span className="grid h-11 w-11 place-items-center rounded-full bg-[#0A0A0A] text-white">
        {playing ? <Square size={18} fill="currentColor" aria-hidden /> : <Volume2 size={22} aria-hidden />}
      </span>
      {playing ? stopLabel : label}
    </button>
  );
}
