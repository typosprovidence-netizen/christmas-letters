import type { ReactNode } from 'react';
import type { Seal } from './letter';

type IconName = Seal | 'mail' | 'pen' | 'back' | 'lock' | 'link' | 'share' | 'check' | 'sparkle';

const paths: Record<IconName, ReactNode> = {
  mail: <><rect x="2.5" y="4.8" width="19" height="14.4" rx="1.4"/><path d="m3 6 9 7 9-7M3 18l6-6m12 6-6-6"/></>,
  pen: <><path d="M20.8 2.5c-6.4.3-11.3 3.5-12.9 10.9l3.1 2.8c7.1-2.7 10.1-7.9 9.8-13.7ZM3 21l13-13M10 13l4 .1"/></>,
  back: <path d="M20 12H5m6 6-6-6 6-6"/>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></>,
  link: <><path d="m9 15 6-6m-2-2 2.5-2.5a3.5 3.5 0 0 1 5 5L18 12m-7 5-2.5 2.5a3.5 3.5 0 0 1-5-5L6 12"/></>,
  share: <><path d="M12 15V3m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  sparkle: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>,
  tree: <path d="m12 2 5 7h-2.5l4.3 5h-3l4.2 5H4l4.2-5h-3l4.3-5H7l5-7Zm0 17v3"/>,
  star: <path d="m12 2 1.9 7.7L21 5.5l-4.2 7.1 5.2 2.1-7.5.8L12 22l-2.5-6.5-7.5-.8 5.2-2.1L3 5.5l7.1 4.2L12 2Z"/>,
  snow: <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 3 3-3m-6 17 3-3 3 3M3.4 10.2l4.1-1.1-1.1-4.1m14.2 8.8-4.1 1.1 1.1 4.1M3.4 13.8l4.1 1.1-1.1 4.1m14.2-8.8-4.1-1.1 1.1-4.1"/>,
  candle: <><path d="M12.1 2.1c.4 1.7 3 2.9 3 5.1a3.1 3.1 0 0 1-6.2 0c0-1.8 2-3.1 3.2-5.1ZM12 10v3"/><rect x="8.2" y="13" width="7.6" height="8" rx="1"/><path d="M5 21h14"/></>,
};

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function Sprig({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 84 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
      <path d="M6 42C23 41 43 31 74 8M10 41c17-6 29-17 33-34M20 38c13 2 27 3 43-3M31 32c11-5 13-13 19-20"/>
      <path d="M16 39 12 27m9 10-2-15m6 14 2-17m2 13 4-13m3 8 7-12m3 7 6-14m0 10 10-13m-6 11 14-7m-20 12 17-3m-22 7 15 1m-22 3 16 3m-22 0 9 5m-16-2 7 6m-13-4 3 5"/>
      <circle cx="65" cy="31" r="2.5"/><circle cx="72" cy="27" r="2"/><circle cx="53" cy="34" r="1.6"/>
    </svg>
  );
}
