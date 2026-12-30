// Every emoji a game shows has a picture in art/em, so the games look the same on every phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const ctx = { window: {}, document: { createElement: () => ({}) } };
vm.createContext(ctx);
vm.runInContext(read('js/emoji-list.js'), ctx);
vm.runInContext(read('js/art.js') + ';this.Art = Art;', ctx);
const { Art } = ctx;

test('the list matches the files', () => {
  for (const k of Art.have) assert.ok(existsSync(new URL(`art/em/${k}.webp`, root)), k);
  assert.ok(existsSync(new URL('art/em/LICENSE.txt', root)));
});

test('every emoji in the games has a picture', () => {
  const plain = new Set(['📎', '✔️', '🐾', '🚌', '🚒', '🚑', '🛩️', '🚁', '🚢', '🛸', '🏍️', '🚲', '🛵', '🚜', '🎠', '🦝', '🐺', '🏃', '💃', '🤲', '🌱', '😔', '🦕', '🐋', '🤝', '🟣', '💫']);
  const missing = new Set();
  for (const f of readdirSync(new URL('js/', root)).filter(f => f.endsWith('.js') && !/he-niqqud|emoji-list/.test(f))) {
    for (const [e] of read('js/' + f).matchAll(Art.RE)) {
      if (/[\u{1F1E6}-\u{1F1FF}]/u.test(e) || plain.has(e)) continue;   // flags stay text
      if (!Art.url(e)) missing.add(`${e} (${f})`);
    }
  }
  assert.deepEqual([...missing], []);
});

test('the native app ships the pictures and the style', () => {
  const s = read('native/scripts/copy-www.mjs');
  assert.match(s, /'art'/); assert.match(s, /'art\.css'/);
});

test('style sheets close every block', () => {
  for (const f of ['styles.css', 'life.css', 'art.css']) {
    let depth = 0;
    for (const ch of read(f).replace(/\/\*[\s\S]*?\*\//g, '')) { if (ch === '{') depth++; if (ch === '}') depth--; assert.ok(depth >= 0, f + ' closes too early'); }
    assert.equal(depth, 0, f);
  }
});

test('every animation in the style sheets has its keyframes', () => {
  const css = ['styles.css', 'life.css', 'art.css'].map(read).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const known = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]));
  const words = /^(ease.*|linear|infinite|both|forwards|backwards|alternate|reverse|none|paused|running|steps|cubic-bezier|important)$/;
  const missing = new Set();
  for (const [, v] of css.matchAll(/animation(?:-name)?:([^;}]*)/g)) {
    let x = v; while (/\([^()]*\)/.test(x)) x = x.replace(/\([^()]*\)/g, ' ');
    for (const [w] of x.matchAll(/(?<![\w.-])[a-zA-Z][\w-]*/g)) if (!known.has(w) && !words.test(w)) missing.add(w);
  }
  assert.deepEqual([...missing].filter(w => !['var', 'calc'].includes(w)), []);
});

test('short game texts follow the direction of their own language', () => {
  const css = ['styles.css', 'life.css', 'art.css'].map(read).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  // forced right-to-left turned "¡Ya!" and "Go!" around in Spanish and English
  assert.doesNotMatch(css, /direction:\s*rtl/);
  const plain = css.match(/([^{}]*)\{unicode-bidi:plaintext\}/)[1];
  for (const c of ['.cr-count', '.cr-msg', '.tw-msg', '.ad-msg']) assert.ok(plain.includes(c), c);
});
