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
  const plain = new Set(['📎', '✔️']);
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
