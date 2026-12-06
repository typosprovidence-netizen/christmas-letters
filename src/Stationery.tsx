import type { PointerEvent } from 'react';
import { Icon, Sprig } from './Icons';
import type { Draft, Seal } from './letter';

export const sealNames: Record<Seal, string> = {
  tree: '圣诞树',
  star: '星星',
  snow: '雪花',
  candle: '蜡烛',
};

export function trackFoil(event: PointerEvent<HTMLElement>) {
  const region = event.currentTarget;
  const bounds = region.getBoundingClientRect();
  const x = Math.min(100, Math.max(0, (event.clientX - bounds.left) / bounds.width * 100));
  region.style.setProperty('--foil-x', `${x}%`);
}

export function Paper({ draft, preview = false, isPublic = false }: { draft: Draft; preview?: boolean; isPublic?: boolean }) {
  const body = draft.body.trim() ? draft.body : '';
  const signature = draft.from.trim() ? draft.from : preview ? '你的署名' : '';
  return (
    <article className={`paper${preview ? ' paper-preview' : ''}${isPublic ? ' paper-public' : ''}`} onPointerMove={trackFoil} onPointerDown={trackFoil}>
      <Sprig className="paper-sprig paper-sprig-top" />
      <Sprig className="paper-sprig paper-sprig-bottom" />
      <div className="paper-mark"><Icon name="sparkle" size={22} /></div>
      {(draft.to.trim() || preview) && (
        <p className="paper-to">{draft.to.trim() ? <>致 <span>{draft.to}</span></> : '致想念的人'}</p>
      )}
      <div className={`paper-body${draft.foil ? ' foil foil-on-paper' : ''}${!body ? ' paper-placeholder' : ''}`}>
        {isPublic
          ? body.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)
          : body || '你写下的话，会出现在这张信纸上。'}
      </div>
      {signature && <p className="paper-from">{isPublic ? signature : `—— ${signature}`}</p>}
    </article>
  );
}

export function Wax({ seal }: { seal: Seal }) {
  return <span className="wax" aria-hidden="true"><Icon name={seal} size={32} /></span>;
}

export function Envelope({ seal, to, onOpen, opening = false }: { seal: Seal; to?: string; onOpen?: () => void; opening?: boolean }) {
  return (
    <div className="envelope">
      <div className="envelope-float">
        <div className="envelope-base" aria-hidden="true" />
        <div className="envelope-flap" aria-hidden="true">
          <Sprig className="envelope-sprig envelope-sprig-left" />
          <Sprig className="envelope-sprig envelope-sprig-right" />
        </div>
        <div className="envelope-insert" aria-hidden="true">
          <div className="insert-sheet"><Icon name="sparkle" size={19} /></div>
          <div className="insert-fold" />
        </div>
        <div className="envelope-pocket" aria-hidden="true" />
        {to?.trim() && <span className="envelope-address">致 {to}</span>}
        {onOpen ? (
          <button className="envelope-seal seal-control" type="button" onClick={onOpen} aria-label="拆开火漆">
            <Wax seal={seal} />
          </button>
        ) : <span className="envelope-seal">
          <Wax seal={seal} />
          {opening && <span className="wax-break" aria-hidden="true">
            <svg className="wax-crack" viewBox="0 0 100 100" fill="none">
              <path pathLength="1" d="M53 2 46 20 59 32 48 47 57 58 40 77 46 87 42 98 M48 47 32 53 24 65" />
            </svg>
            <span className="wax-piece wax-piece-left"><Wax seal={seal} /></span>
            <span className="wax-piece wax-piece-right"><Wax seal={seal} /></span>
          </span>}
        </span>}
      </div>
    </div>
  );
}

export function Candle({ lit, disabled, onToggle }: { lit: boolean; disabled: boolean; onToggle: () => void }) {
  return (
    <button className="candle" type="button" data-lit={lit} disabled={disabled} onClick={onToggle} aria-label="烛光" aria-pressed={lit}>
      <span className="candle-art" aria-hidden="true">
        <span className="flame-glow" /><span className="candle-flame" /><span className="candle-wick" />
        <span className="candle-wax" /><span className="candle-dish" />
      </span>
    </button>
  );
}
