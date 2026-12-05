import { StrictMode, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import { Icon } from './Icons';
import { blankDraft, decodeLetter, encodeLetter, publicLetter, SEALS, shareLink } from './letter';
import type { Draft, Seal } from './letter';
import { motionStyle, useReducedMotion } from './motion';
import { About, Compose, Home, Receive, SealPage, Sent, Unavailable } from './Pages';
import { Snow } from './Snow';
import './styles.css';
import './animation.css';

function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [fragments, setFragments] = useState<Map<Seal, string> | null>(null);
  const sealed = fragments?.get(draft.seal);
  const [sent, setSent] = useState('');
  const [warm, setWarm] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const reduced = useReducedMotion();
  const receive = hash.startsWith('#letter');
  const isPublic = hash === '#winter-letter';
  const result = useMemo(() => {
    if (isPublic) return { status: 'ok', letter: publicLetter } as const;
    return receive ? decodeLetter(hash) : undefined;
  }, [hash, receive, isPublic]);

  useEffect(() => {
    function routeChanged() {
      setWarm(false);
      setHash(window.location.hash);
    }

    window.addEventListener('hashchange', routeChanged);
    return () => window.removeEventListener('hashchange', routeChanged);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    if (hash) document.querySelector<HTMLElement>('.screen-title')?.focus({ preventScroll: true });
  }, [hash]);

  function prepare() {
    try {
      setFragments(new Map(SEALS.map((seal) => [seal, encodeLetter({ ...draft, seal, v: 1 })])));
      window.location.hash = 'seal';
    } catch (error) {
      return error instanceof Error ? error.message : '暂时无法生成来信链接，请稍后再试。';
    }
  }

  const finish = useCallback(() => {
    if (!sealed) return;
    setSent(shareLink(sealed, window.location.href));
    window.location.hash = 'sent';
  }, [sealed]);

  function newDraft(to = '') {
    setDraft({ ...blankDraft, to });
    setFragments(null);
    setSent('');
  }

  let page = <Home />;
  if (hash === '#write' || (hash === '#seal' && !sealed) || (hash === '#sent' && !sent)) {
    page = <Compose draft={draft} setDraft={(next) => {
      setDraft(next);
      setFragments(null);
    }} onPrepare={prepare} />;
  } else if (hash === '#seal') {
    page = <SealPage draft={draft} onChoose={(seal) => setDraft({ ...draft, seal })} onFinish={finish} reduced={reduced} />;
  } else if (hash === '#sent') {
    page = <Sent url={sent} onNew={() => newDraft()} />;
  } else if (hash === '#about') {
    page = <About />;
  } else if (result?.status === 'ok') {
    page = <Receive key={hash} letter={result.letter} isPublic={isPublic} reduced={reduced}
      warm={warm} setWarm={setWarm} onNew={() => newDraft()} onReply={() => newDraft(result.letter.from)} />;
  } else if (result) {
    page = <Unavailable expired={result.status === 'expired'} />;
  }

  return (
    <div className={`site${result?.status === 'ok' ? ' site-receive' : ''}${warm ? ' site-warm' : ''}`} style={motionStyle}>
      <div className="winter-backdrop" aria-hidden="true" />
      <Snow active={snowEnabled && !reduced} />
      <div className="site-content">
        <header className="site-header shell">
          <a className="wordmark" href="#" aria-label="圣诞来信首页">
            <span className="wordmark-icon"><Icon name="sparkle" size={21} /></span>
            <span lang="en">Christmas Letters</span>
          </a>
          <nav aria-label="站点导航">
            <a href="#about" aria-current={hash === '#about' ? 'page' : undefined}>关于作品</a>
            {!reduced && <button className="snow-toggle" type="button" aria-label="雪花效果" aria-pressed={snowEnabled} onClick={() => setSnowEnabled((state) => !state)}><Icon name="snow" size={19} /></button>}
          </nav>
        </header>
        {page}
        <footer className="site-footer shell">
          <span aria-hidden="true" />
          <p lang="en">A Winter Experiment</p>
          <span aria-hidden="true" />
        </footer>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
