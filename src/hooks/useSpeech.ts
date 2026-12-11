import { useCallback, useEffect, useRef, useState } from 'react';
import { Locale } from '../types/cms';

const LANG: Record<Locale, string> = { fr: 'fr-FR', en: 'en-US' };

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Lecture en cours sur la page : une seule voix à la fois, tous composants confondus. */
let currentOwner: symbol | null = null;
const listeners = new Set<() => void>();

/**
 * Lecture à voix haute (Web Speech API) pour un public qui lit peu.
 * `speak` lit une ou plusieurs phrases ; `active` vaut l'index de la phrase lue
 * (ou null en silence), pour surligner l'élément correspondant.
 */
export function useSpeech(locale: Locale) {
  const owner = useRef(Symbol('speech'));
  /** Chaque lecture a son numéro : une lecture coupée ne reprend jamais. */
  const run = useRef(0);
  const [available, setAvailable] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    setAvailable(supported());
    // Si un autre composant prend la parole, celui-ci se tait.
    const onOther = () => {
      if (currentOwner !== owner.current) setActive(null);
    };
    listeners.add(onOther);
    return () => {
      listeners.delete(onOther);
      if (currentOwner === owner.current && supported()) window.speechSynthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    run.current += 1;
    if (supported()) window.speechSynthesis.cancel();
    if (currentOwner === owner.current) currentOwner = null;
    setActive(null);
  }, []);

  // Changer de langue coupe la lecture en cours.
  useEffect(() => stop, [locale, stop]);

  /** Lit les phrases dans l'ordre ; `indexes` donne l'index à surligner pour chacune. */
  const speak = useCallback(
    (sentences: string[], indexes: number[] = sentences.map((_, i) => i)) => {
      if (!supported()) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const id = ++run.current;
      currentOwner = owner.current;
      listeners.forEach((l) => l());
      const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
      const next = (i: number) => {
        if (run.current !== id) return;
        if (i >= sentences.length || currentOwner !== owner.current) {
          if (currentOwner === owner.current) currentOwner = null;
          return setActive(null);
        }
        const u = new SpeechSynthesisUtterance(sentences[i]);
        u.lang = LANG[locale];
        u.rate = 0.9;
        if (voice) u.voice = voice;
        u.onstart = () => setActive(indexes[i] ?? i);
        u.onend = () => next(i + 1);
        u.onerror = () => {
          if (run.current === id) setActive(null);
        };
        synth.speak(u);
      };
      next(0);
    },
    [locale]
  );

  return { available, active, playing: active !== null, speak, stop };
}
