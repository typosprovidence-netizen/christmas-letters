import assert from 'node:assert/strict';
import test from 'node:test';
import { zlibSync } from 'fflate';
import { blankDraft, characterCount, decodeLetter, encodeLetter, MAX_BODY, MAX_FRAGMENT, SEALS, shareLink } from '../src/letter.ts';
import type { Letter } from '../src/letter.ts';

const example: Letter = {
  ...blankDraft,
  v: 1,
  to: '小雪 ☃️',
  from: '朋友 & 家人',
  body: '圣诞快乐！🎄\n\n<em>原样保留</em> # % & ? \\',
  foil: true,
};

function addRawData(data: string) {
  const packed = zlibSync(new TextEncoder().encode(data));
  return '#letter=' + Buffer.from(packed).toString('base64url');
}

test('round-trips Chinese, line breaks, emoji, punctuation and every wax seal', () => {
  for (const seal of SEALS) {
    const letter = { ...example, seal };
    const hash = encodeLetter(letter);
    assert.match(hash, /^#letter=[\w-]+$/);
    assert.deepEqual(decodeLetter(hash), { status: 'ok', letter });
  }
});

test('keeps the deployment base path and shares through the fragment alone', () => {
  const fragment = encodeLetter(example);
  const url = new URL(shareLink(fragment, 'https://example.test/winter/?preview=1#sent'));
  assert.equal(url.pathname, '/winter/');
  assert.equal(url.search, '');
  assert.equal(url.hash, fragment);
});

test('allows a long compressible letter and handles full Unicode code points', () => {
  const letter = { ...example, body: '雪🎄'.repeat(MAX_BODY / 2) };
  assert.equal(characterCount(letter.body), MAX_BODY);
  assert.deepEqual(decodeLetter(encodeLetter(letter)), { status: 'ok', letter });
});

test('reports empty bodies, field limits and a link that is too long', () => {
  assert.throws(() => encodeLetter({ ...example, body: '  ' }), /先.*写/);
  assert.throws(() => encodeLetter({ ...example, body: '雪'.repeat(MAX_BODY + 1) }), /超过/);
  assert.throws(() => encodeLetter({ ...example, to: '人'.repeat(81) }), /称呼/);

  let seed = 0x12345678;
  const body = Array.from({ length: MAX_BODY }, () => {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return String.fromCodePoint(0x4e00 + ((seed >>> 8) % 0x4fff));
  }).join('');
  assert.throws(() => encodeLetter({ ...example, body }), /链接仍然太长/);
});

test('rejects malformed, damaged, oversized, unsupported or invalid payloads', () => {
  const hash = encodeLetter(example);
  const packed = Buffer.from(hash.slice('#letter='.length), 'base64url');
  packed[packed.length - 1] ^= 1;
  const invalid = [
    '',
    '#letter=%',
    '#letter=AAA',
    '#letter=' + packed.toString('base64url'),
    hash.slice(0, -5),
    '#letter=' + 'a'.repeat(MAX_FRAGMENT),
    addRawData(' '.repeat(27_000) + JSON.stringify(example)),
    addRawData(JSON.stringify({ ...example, seal: 'heart' })),
    addRawData(JSON.stringify({ ...example, v: 2 })),
    addRawData(JSON.stringify({ ...example, body: '<p>'.repeat(1400) })),
  ];
  for (const value of invalid) assert.deepEqual(decodeLetter(value), { status: 'invalid' });
});

test('detects explicit expired payloads while new links have no expiration date', () => {
  assert.deepEqual(decodeLetter(encodeLetter({ ...example, expiresAt: 500 }), 500), { status: 'expired' });
  assert.equal(decodeLetter(encodeLetter({ ...example, expiresAt: 500 }), 499).status, 'ok');
  assert.equal(decodeLetter(encodeLetter(example), Number.MAX_SAFE_INTEGER).status, 'ok');
});
