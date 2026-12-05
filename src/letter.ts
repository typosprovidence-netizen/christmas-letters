import { unzlibSync, zlibSync } from 'fflate';

export const MAX_BODY = 4_000;
export const MAX_NAME = 80;
export const MAX_FRAGMENT = 7_600;
export const SEALS = ['tree', 'star', 'snow', 'candle'] as const;

export type Seal = (typeof SEALS)[number];
export type Draft = { to: string; body: string; from: string; foil: boolean; seal: Seal };
export type Letter = Draft & { v: 1; expiresAt?: number };
export type LetterResult = { status: 'ok'; letter: Letter } | { status: 'invalid' | 'expired' };

const MAX_JSON_BYTES = 26_000;
const PREFIX = '#letter=';
const utf8 = new TextEncoder();

export const blankDraft: Draft = { to: '', body: '', from: '', foil: false, seal: 'star' };
export const characterCount = (value: string) => Array.from(value).length;

export const publicLetter: Letter = {
  ...blankDraft,
  v: 1,
  to: '',
  from: 'typos 敬上',
  seal: 'snow',
  body: [
    '亲爱的朋友：',
    '很高兴遇见你，正在阅读这段文字的朋友。',
    '我做「圣诞来信」这个项目，最初的想法其实很简单，就是希望大家能够在这里得到一些温暖，也能够收到一份真诚的祝福。',
    '如今，我们越来越习惯独立地生活，却也可能在这样的生活中感到孤独。如果在这样的时刻，能够收到这么一封来信，真真切切地感受到有人在惦记着自己，我想，那一定是一件非常非常令人开心的事情。',
    '我也很期待圣诞节张灯结彩的样子。无论是商业街也好，广场也好，那些圣诞树、拐杖糖、灯饰、彩色丝带，还有装扮成圣诞老人的人们。',
    '每当想到这些，就会觉得圣诞节真是一个很美好的节日。',
    '也希望你在这个冬天，不会因为孤独而感到寒冷，也能收获属于自己的那份温暖。',
    '祝你圣诞快乐！',
  ].join('\\n\\n'),
};

export function validateDraft(draft: Draft): string | undefined {
  if (!draft.body.trim()) return '请先在信纸上写下一句话。';
  if (characterCount(draft.body) > MAX_BODY) {
    return `正文超过 ${MAX_BODY.toLocaleString('zh-CN')} 字，请删减后再封信。`;
  }
  if ([draft.to, draft.from].some((name) => characterCount(name) > MAX_NAME)) {
    return `收信人和寄信人的称呼各可填写 ${MAX_NAME} 字，请删减后再封信。`;
  }
}

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function encodeLetter(letter: Letter): string {
  const error = validateDraft(letter);
  if (error) throw new Error(error);

  const { v, to, body, from, foil, seal, expiresAt } = letter;
  const bytes = utf8.encode(JSON.stringify({ v, to, body, from, foil, seal, expiresAt }));
  const fragment = PREFIX + base64Url(zlibSync(bytes));
  if (fragment.length > MAX_FRAGMENT) {
    throw new Error('这封信压缩后的链接仍然太长。请删减一部分文字，或分成两封信寄出。');
  }
  return fragment;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (const byte of bytes) {
    a = (a + byte) % 65_521;
    b = (b + a) % 65_521;
  }
  return (b * 65_536) + a;
}

function isLetter(value: unknown): value is Letter {
  if (typeof value !== 'object' || value === null) return false;
  const { v, to, from, body, foil, seal, expiresAt } = value as Record<string, unknown>;
  return v === 1
    && typeof to === 'string' && characterCount(to) <= MAX_NAME
    && typeof from === 'string' && characterCount(from) <= MAX_NAME
    && typeof body === 'string' && body.trim().length > 0 && characterCount(body) <= MAX_BODY
    && typeof foil === 'boolean' && SEALS.includes(seal as Seal)
    && (expiresAt === undefined || (typeof expiresAt === 'number' && Number.isSafeInteger(expiresAt) && expiresAt > 0));
}

export function decodeLetter(fragment: string, now = Date.now()): LetterResult {
  const invalid = { status: 'invalid' } as const;
  if (!fragment.startsWith(PREFIX) || fragment.length > MAX_FRAGMENT) return invalid;

  const encoded = fragment.slice(PREFIX.length);
  if (!/^[\w-]+$/.test(encoded)) return invalid;
  try {
    const packed = Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.charCodeAt(0));
    if (packed.length < 8 || base64Url(packed) !== encoded) return invalid;
    const bytes = unzlibSync(packed, { out: new Uint8Array(MAX_JSON_BYTES + 1) });
    const checksum = new DataView(packed.buffer).getUint32(packed.length - 4);
    if (bytes.length > MAX_JSON_BYTES || adler32(bytes) !== checksum) return invalid;

    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!isLetter(value)) return invalid;
    if (value.expiresAt !== undefined && value.expiresAt <= now) return { status: 'expired' };
    return { status: 'ok', letter: value };
  } catch {
    return invalid;
  }
}

export function shareLink(fragment: string, currentLocation: string): string {
  const url = new URL(currentLocation);
  url.search = '';
  url.hash = fragment;
  return url.href;
}
