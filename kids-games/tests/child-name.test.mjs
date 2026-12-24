// שם הילד הוא רשות: בלי שם אין ברירת מחדל, ושום משפט קבוע לא מכיל שם פרטי
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const dir = new URL('../js/', import.meta.url);
const src = f => readFileSync(new URL(f, dir), 'utf8');

function load(store = {}) {
  const ctx = vm.createContext({ Store: { get: (k, d) => (k in store ? store[k] : d), set: (k, v) => { store[k] = v; } } });
  const core = src('core.js');
  const a = core.indexOf('const ChildName = {'), b = core.indexOf('const COLORS = [');
  vm.runInContext(core.slice(a, b) + '\nthis.ChildName = ChildName;', ctx);
  return { N: ctx.ChildName, store };
}

test('no name by default, on the opening screen and in the writing game', () => {
  const { N } = load();
  for (const l of ['he', 'en', 'es']) { assert.equal(N.get(l), ''); assert.equal(N.forWriting(l), ''); }
});

test('one name serves both places, only in the letters of the game language', () => {
  const { N } = load();
  assert.equal(N.set('  נועה '), 'נועה');
  assert.equal(N.get('en'), 'נועה');
  assert.equal(N.forWriting('he'), 'נועה');
  assert.equal(N.forWriting('en'), '');
  N.set('Anne-Marie');
  assert.equal(N.forWriting('es'), 'AnneMarie');
});

test('markup is stripped from the typed name, and clearing removes older names too', () => {
  const { N, store } = load({ kidname2: 'דנה' });
  assert.equal(N.get('he'), 'דנה');
  assert.equal(N.set('<img src=x onerror=1>'), 'img srcx onerror');
  assert.equal(N.set(''), '');
  assert.equal(N.get('he'), '');
  assert.equal(store.kidname2, '');
});

test('no private name is written into the game code', () => {
  for (const f of readdirSync(dir)) assert.doesNotMatch(src(f), /(^|[^א-ת])אורי(?![א-ת])|\bOri\b/, f);
});
