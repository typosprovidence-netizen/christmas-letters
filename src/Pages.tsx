import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from './Icons';
import { characterCount, MAX_BODY, SEALS, validateDraft } from './letter';
import type { Draft, Letter } from './letter';
import { motion, motionEnd } from './motion';
import { Candle, Envelope, Paper, sealNames, trackFoil, Wax } from './Stationery';

const assets = `${import.meta.env.BASE_URL}assets/`;

export function Home() {
  return (
    <main id="main" className="home shell">
      <section className="hero-copy" onPointerMove={trackFoil} onPointerDown={trackFoil}>
        <div className="hero-ornament" aria-hidden="true"><span /><Icon name="sparkle" size={19} /><span /></div>
        <h1 className="screen-title hero-title" tabIndex={-1}>
          <span className="hero-english foil" lang="en" aria-hidden="true">Christmas<br /><em>Letters</em></span>
          <span className="hero-chinese">圣诞来信</span>
        </h1>
        <p className="hero-slogan">愿这个冬天，无人因孤独而寒冷。</p>
        <div className="hero-actions">
          <a className="button button-gold" href="#write"><Icon name="pen" size={19} />写一封圣诞来信</a>
          <a className="public-link" href="#winter-letter"><Icon name="mail" size={18} /><span>这里也有一封写给你的信</span></a>
        </div>
      </section>

      <figure className="hero-art">
        <div className="hero-photo">
          <img width="1440" height="960" fetchPriority="high" src={`${assets}winter-envelope.webp`} alt="烛光和松枝之间，一封用金色星星火漆密封的深红信封" />
        </div>
        <span className="frame-corner corner-tl" aria-hidden="true" />
        <span className="frame-corner corner-tr" aria-hidden="true" />
        <span className="frame-corner corner-bl" aria-hidden="true" />
        <span className="frame-corner corner-br" aria-hidden="true" />
      </figure>
    </main>
  );
}

type ComposeProps = { draft: Draft; setDraft: (draft: Draft) => void; onPrepare: () => string | undefined };

export function Compose({ draft, setDraft, onPrepare }: ComposeProps) {
  const [error, setError] = useState('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const count = characterCount(draft.body);
  const overLimit = count > MAX_BODY;

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft({ ...draft, [field]: value });
    setError('');
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validateDraft(draft) ?? onPrepare();
    if (problem) {
      setError(problem);
      if (!draft.body.trim() || overLimit) bodyRef.current?.focus();
    }
  }

  return (
    <main id="main" className="shell compose page">
      <header className="page-heading">
        <span className="page-ornament"><Icon name="pen" /></span>
        <h1 className="screen-title" tabIndex={-1}>写一封信</h1>
        <p>给此刻想起的那个人。</p>
      </header>
      <div className="workspace">
        <form className="compose-form" onSubmit={submit} noValidate>
          <label htmlFor="recipient">写给 <span>可选</span></label>
          <input id="recipient" value={draft.to} onChange={(event) => update('to', event.target.value)} placeholder="收信人的称呼" autoComplete="off" />
          <label htmlFor="letter-body">信件正文</label>
          <textarea id="letter-body" ref={bodyRef} value={draft.body} onChange={(event) => update('body', event.target.value)}
            placeholder="写下此刻想对 TA 说的话。一句也好，很长也好。" rows={7}
            required aria-invalid={overLimit || (error && !draft.body.trim()) ? true : undefined} aria-describedby={error ? 'body-count draft-note compose-error' : 'body-count draft-note'} />
          <span id="body-count" className={`body-count${overLimit ? ' over-limit' : ''}`}>{count.toLocaleString('zh-CN')} / {MAX_BODY.toLocaleString('zh-CN')} 字</span>
          <label htmlFor="sender">落款 <span>可选</span></label>
          <input id="sender" value={draft.from} onChange={(event) => update('from', event.target.value)} placeholder="你的署名" autoComplete="off" />
          <label className="foil-option"><input type="checkbox" checked={draft.foil} onChange={(event) => update('foil', event.target.checked)} />
            <Icon name="sparkle" size={16} /><span>为正文加上烫金</span>
          </label>
          {error && <p className="form-error" role="alert" id="compose-error">{error}</p>}
          <button className="button button-gold" type="submit"><Icon name="mail" size={19} />封装这封信</button>
          <p id="draft-note" className="draft-note">草稿只保留在当前标签页，刷新或关闭会丢失。</p>
        </form>
        <section className="preview" aria-label="信纸预览">
          <div className="preview-label"><i /><span>信纸预览</span><i /></div>
          <Paper draft={draft} preview />
        </section>
      </div>
    </main>
  );
}

type SealProps = { draft: Draft; onChoose: (seal: Draft['seal']) => void; onFinish: () => void; reduced: boolean };

export function SealPage({ draft, onChoose, onFinish, reduced }: SealProps) {
  const [sealing, setSealing] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (reduced && sealing) {
      window.clearTimeout(timer.current);
      onFinish();
    }
  }, [reduced, sealing, onFinish]);

  function closeEnvelope() {
    if (reduced) {
      onFinish();
      return;
    }
    setSealing(true);
    timer.current = window.setTimeout(onFinish, motion.seal);
  }

  return (
    <main id="main" className="shell page center-page seal-page" data-sealing={sealing}>
      <a className="back-link" href="#write"><Icon name="back" size={16} />返回写信</a>
      <header className="page-heading">
        <h1 className="screen-title" tabIndex={-1}>为来信封上火漆</h1>
        <p>选一枚印记，留在信封上。</p>
      </header>
      <div className="seal-scene"><Envelope seal={draft.seal} to={draft.to} /></div>
      <fieldset className="seal-options" disabled={sealing}>
        <legend className="sr-only">选择火漆图案</legend>
        {SEALS.map((seal) => (
          <label key={seal} className="seal-option">
            <input type="radio" name="wax-seal" value={seal} checked={draft.seal === seal} onChange={() => onChoose(seal)} />
            <span className="seal-choice"><Wax seal={seal} /></span>
            <span>{sealNames[seal]}</span>
          </label>
        ))}
      </fieldset>
      <button className="button button-gold" type="button" disabled={sealing} onClick={closeEnvelope}><Icon name="sparkle" size={18} />{sealing ? '正在封信…' : '封好来信'}</button>
    </main>
  );
}

async function copyText(text: string, field?: HTMLInputElement) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Older browsers and embedded views may only allow a selected field.
    }
  }
  const previousFocus = document.activeElement as HTMLElement | null;
  const input = field ?? document.createElement('input');
  if (!field) {
    input.value = text;
    input.readOnly = true;
    input.className = 'copy-proxy';
    document.body.append(input);
  }
  input.focus();
  input.select();
  input.setSelectionRange(0, input.value.length);
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // Keep the link selected for manual copying.
  } finally {
    if (!field) input.remove();
    if (copied || !field) previousFocus?.focus();
  }
  return copied;
}

export function Sent({ url, onNew }: { url: string; onNew: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const nativeShare = typeof navigator.share === 'function';

  async function copy() {
    const success = await copyText(url, field.current ?? undefined);
    setCopied(success);
    setStatus(success ? '链接已复制。' : '链接已选中，可以长按链接或使用快捷键复制。');
  }

  async function share() {
    try {
      await navigator.share({ title: '一封圣诞来信', url });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) {
        setStatus('分享菜单未能打开，你仍可以复制链接。');
      }
    }
  }

  return (
    <main id="main" className="shell page center-page sent-page">
      <div className="sent-emblem" aria-hidden="true"><Icon name="mail" size={38} /><span><Icon name="check" size={17} /></span></div>
      <header className="page-heading">
        <h1 className="screen-title" tabIndex={-1}>来信已封好</h1>
        <p>这封信，已经准备好奔向 TA 了。</p>
      </header>
      <section className="share-panel" aria-label="分享来信">
        <label htmlFor="share-link">专属来信链接</label>
        <input ref={field} id="share-link" type="url" value={url} readOnly onFocus={(event) => event.currentTarget.select()} />
        <p className="privacy"><Icon name="lock" size={15} />信件内容保存在链接里。拿到完整链接的人可以阅读并转发。新链接没有设定过期时间，请只发给你想分享的人。</p>
        <div className="button-row">
          <button className="button button-gold" type="button" onClick={copy}><Icon name={copied ? 'check' : 'link'} size={18} />{copied ? '已复制' : '复制链接'}</button>
          {nativeShare && <button className="button button-outline" type="button" onClick={share}><Icon name="share" size={18} />分享来信</button>}
        </div>
        <p className="feedback" role="status">{status}</p>
      </section>
      <a className="text-link" href="#write" onClick={onNew}>写一封新的信</a>
    </main>
  );
}

type ReceiveProps = {
  letter: Letter;
  isPublic: boolean;
  reduced: boolean;
  setWarm: (value: boolean) => void;
  onNew: () => void;
  onReply: () => void;
};

export function Receive({ letter, isPublic, reduced, setWarm, onNew, onReply }: ReceiveProps) {
  const [phase, setPhase] = useState<'closed' | 'opening' | 'read'>('closed');
  const [lit, setLit] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const isReading = phase === 'read';

  const finishOpening = useCallback(() => {
    setWarm(true);
    setLit(true);
    setPhase('read');
  }, [setWarm]);

  function startOpening() {
    if (phase !== 'closed') return;
    if (reduced) finishOpening();
    else setPhase('opening');
  }

  function toggleCandle() {
    setLit(!lit);
    setWarm(!lit);
  }

  useEffect(() => {
    if (phase !== 'opening') return;
    if (reduced) {
      finishOpening();
      return;
    }

    skip.current?.focus({ preventScroll: true });
    const glow = window.setTimeout(() => setWarm(true), motion.warmAt);
    const wick = window.setTimeout(() => setLit(true), motion.candleAt);
    const finish = window.setTimeout(finishOpening, motionEnd + 120);
    return () => {
      window.clearTimeout(glow);
      window.clearTimeout(wick);
      window.clearTimeout(finish);
    };
  }, [phase, reduced, setWarm, finishOpening]);

  useEffect(() => {
    if (!isReading) return;
    heading.current?.focus({ preventScroll: true });
  }, [isReading]);

  return (
    <main id="main" className="shell page center-page receive-page" data-phase={phase}>
      {!isReading && <div className="receive-stage">
        <header className="page-heading receive-heading">
          <span className="page-ornament"><Icon name="sparkle" /></span>
          <h1 className="screen-title" tabIndex={-1}>{isPublic ? '一封冬日公开信' : '你有一封圣诞来信'}</h1>
          <p>{isPublic ? '来自创作者 typos' : letter.from.trim() ? `寄自 ${letter.from}` : '有人为你留下了几句话。'}</p>
        </header>
        <div className="receive-scene">
          <Envelope seal={letter.seal} to={letter.to} opening={phase === 'opening'} onOpen={phase === 'closed' ? startOpening : undefined} />
        </div>
        <div className="receive-controls">
          <button className="button button-outline" type="button" onClick={startOpening} disabled={phase === 'opening'}><Icon name="mail" size={19} />{phase === 'closed' ? '拆开来信' : '正在拆信…'}</button>
          <button className="text-link skip-motion" type="button" ref={skip} onClick={finishOpening}>跳过动画</button>
        </div>
      </div>}
      {phase !== 'closed' && <div className="reading" inert={!isReading} aria-hidden={!isReading} onAnimationEnd={(event) => {
        if (phase === 'opening' && event.target === event.currentTarget) finishOpening();
      }}>
        <header className="reading-heading">
          <h1 className={isReading ? 'screen-title' : ''} tabIndex={-1} ref={heading}>{isPublic ? '一封冬日公开信' : '打开你的来信'}</h1>
          {isPublic && <p>来自创作者 typos</p>}
        </header>
        <Candle lit={lit} disabled={!isReading} onToggle={toggleCandle} />
        <Paper draft={letter} isPublic={isPublic} />
        <div className="reading-actions button-row">
          {isPublic ? (
            <a className="button button-gold" href="#write"><Icon name="pen" size={18} />也写一封信</a>
          ) : (
            <>
              <a className="button button-gold" href="#write" onClick={onNew}><Icon name="pen" size={18} />写一封新的信</a>
              <a className="button button-outline" href="#write" onClick={onReply}><Icon name="mail" size={18} />给寄信人回信</a>
            </>
          )}
        </div>
      </div>}
    </main>
  );
}

export function Unavailable({ expired }: { expired: boolean }) {
  return (
    <main id="main" className="shell page center-page empty-page">
      <header className="page-heading">
        <span className="page-ornament"><Icon name="mail" size={28} /></span>
        <h1 className="screen-title" tabIndex={-1}>{expired ? '这封来信已过期' : '这封来信暂时打不开'}</h1>
        <p>{expired ? '可以请寄信人再送你一封。' : '链接可能复制得不完整。可以请寄信人重新发给你。'}</p>
      </header>
      <a className="button button-gold" href="#"><Icon name="back" size={18} />回到首页</a>
    </main>
  );
}

export function About() {
  const nickname = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');

  async function copyName() {
    const copied = await copyText('typos', nickname.current ?? undefined);
    setStatus(copied ? '昵称已复制。' : '可以长按已选中的昵称复制。');
  }

  return (
    <main id="main" className="shell page center-page about-page">
      <header className="page-heading">
        <h1 className="screen-title" tabIndex={-1}>关于作品</h1>
      </header>
      <article className="about-note">
        <img className="avatar" src={`${assets}typos.png`} alt="typos 的圣诞帽像素头像" width="88" height="88" />
        <h2 lang="en">typos</h2>
        <div className="about-copy">
          <p>你好，很高兴你来到了这里。</p>
          <p>我是 typos，一个对世界保持好奇的人。</p>
          <p>平时喜欢探索一些有趣的事物，思考关于人、技术与世界的问题，偶尔也会用代码把脑袋里的想法变成现实。</p>
          <p>「圣诞来信」就是其中一个小小的想法。</p>
          <p>我想试试看，互联网除了传递信息，能不能也传递一点温暖。</p>
          <p>愿这个冬天，无人因孤独而寒冷。</p>
          <p className="about-signature">—— typos</p>
        </div>
        <div className="author-actions">
          <label htmlFor="nickname">小红书昵称</label>
          <input id="nickname" ref={nickname} readOnly value="typos" onFocus={(event) => event.currentTarget.select()} />
          <button type="button" className="text-link" onClick={copyName}>复制昵称</button>
        </div>
        <p className="feedback" role="status">{status}</p>
      </article>
      <a className="text-link" href="#"><Icon name="back" size={16} />回到首页</a>
    </main>
  );
}
