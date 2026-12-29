// בדיקות למשחקים החינמיים ולנעילת שלבים (js/access.js, js/levels.js)
// הרצה: node --test kids-games/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');

/* טוען את access.js ו-levels.js כמו בדפדפן, עם חנות ורכישה מזויפות */
function load({ premium = false, progress = {} } = {}) {
  const store = { levels: progress };
  const ctx = vm.createContext({
    Store: { get: (k, d) => (k in store ? store[k] : d), set: (k, v) => { store[k] = v; } },
    Billing: { allowsPremium: () => premium }
  });
  vm.runInContext(src('access.js'), ctx);
  vm.runInContext(src('levels.js'), ctx);
  return { ctx, run: code => vm.runInContext(code, ctx) };
}

const cars = { id: 'cars', levels: [{}, {}, {}, {}] };

test('free games: balloons and hide out, cars and restaurant in', () => {
  const { run } = load();
  assert.deepEqual([...run('FREE_GAMES')].sort(),
    ['airplane', 'cars', 'coloring', 'dog', 'dots', 'echo', 'letters', 'math', 'memory', 'restaurant', 'shapes', 'snake', 'story']);
  for (const id of ['balloons', 'hide']) assert.equal(run(`Access.canPlay('${id}')`), false, id);
  for (const id of ['cars', 'restaurant', 'memory']) assert.equal(run(`Access.canPlay('${id}')`), true, id);
});

test('car race: only the first stage is free', () => {
  const { run } = load();
  assert.equal(run(`Access.canPlayLevel('cars', 0)`), true);
  for (const i of [1, 2, 3]) assert.equal(run(`Access.canPlayLevel('cars', ${i})`), false, 'stage ' + i);
});

test('car race: all stages open after the purchase', () => {
  const { run } = load({ premium: true });
  for (const i of [0, 1, 2, 3]) assert.equal(run(`Access.canPlayLevel('cars', ${i})`), true, 'stage ' + i);
});

test('other free games keep every stage open', () => {
  const { run } = load();
  for (const i of [0, 1, 2, 3]) assert.equal(run(`Access.canPlayLevel('restaurant', ${i})`), true);
});

test('a locked game stays locked at every stage', () => {
  const { run } = load();
  assert.equal(run(`Access.canPlayLevel('balloons', 0)`), false);
});

test('Levels.paid: finishing stage 1 does not open stage 2 without the purchase', () => {
  const { ctx, run } = load({ progress: { cars: { done: [1], stars: [3] } } });
  ctx.g = cars;
  assert.equal(run('Levels.unlocked(g, 1)'), true);   // ההתקדמות פותחת
  assert.equal(run('Levels.paid(g, 0)'), false);
  assert.equal(run('Levels.paid(g, 1)'), true);       // הרכישה עדיין נועלת
});

test('Levels.paid: nothing is paid-locked after the purchase', () => {
  const { ctx, run } = load({ premium: true });
  ctx.g = cars;
  assert.equal(run('Levels.paid(g, 1)'), false);
});
