import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';

export const motion = {
  crack: 180,
  splitAt: 165,
  split: 255,
  flapAt: 300,
  flap: 470,
  extractAt: 720,
  extract: 660,
  unfoldAt: 1_120,
  unfold: 545,
  warmAt: 1_550,
  exitAt: 1_650,
  exit: 360,
  readAt: 1_900,
  read: 510,
  candleAt: 2_070,
  seal: 980,
  send: 1_000,
};

export const motionEnd = motion.readAt + motion.read;

export const motionStyle = Object.fromEntries(
  Object.entries(motion).map(([name, duration]) => [`--motion-${name}`, `${duration}ms`]),
) as CSSProperties;

const reducedQuery = '(prefers-reduced-motion: reduce)';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedQuery).matches);
  useEffect(() => {
    const media = window.matchMedia(reducedQuery);
    const update = () => setReduced(media.matches);
    if (media.addEventListener) {
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);
  return reduced;
}
