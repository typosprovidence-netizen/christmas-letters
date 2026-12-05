import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';

export const motion = {
  crack: 300,
  flapAt: 235,
  flap: 500,
  extractAt: 650,
  extract: 670,
  unfoldAt: 1_170,
  unfold: 720,
  readAt: 1_870,
  read: 440,
  candleAt: 2_240,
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
