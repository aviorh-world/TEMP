// משפט סיום שנקטע (צבע אחר, הפסקה) עדיין מביא את מסך הסיום, ופעם אחת בלבד
// הרצה: node --test kids-games/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../js/core.js', import.meta.url), 'utf8');
const body = src.slice(src.indexOf('function makeScope()'));
const code = body.slice(0, body.indexOf('\n}') + 2);

function load() {
  let now = 0, id = 0; const jobs = new Map(); let pending = null;
  const Voice = { say(p, done) { pending = done || null; }, stop() { pending = null; } };
  const ctx = vm.createContext({
    Voice, performance: { now: () => now }, cancelAnimationFrame() {}, requestAnimationFrame() { return 0; },
    setTimeout: (fn, ms) => { jobs.set(++id, { at: now + ms, fn }); return id; }, clearTimeout: k => jobs.delete(k),
    setInterval: () => 0, clearInterval() {}
  });
  const s = vm.runInContext(code + '\nmakeScope()', ctx);
  const tick = ms => { now += ms; for (const [k, j] of [...jobs]) if (j.at <= now) { jobs.delete(k); j.fn(); } };
  return { s, Voice, tick, voiceEnds: () => { const d = pending; pending = null; if (d) d(); } };
}

test('the line ends normally: the ending runs once', () => {
  const { s, tick, voiceEnds } = load(); let n = 0;
  s.sayThen('סוף', () => n++); voiceEnds(); assert.equal(n, 1); tick(20000); assert.equal(n, 1);
});
test('another line cuts it: the ending still comes', () => {
  const { s, Voice, tick } = load(); let n = 0;
  s.sayThen('סוף', () => n++); Voice.say('אדום'); tick(20000); assert.equal(n, 1);
});
test('pause in the middle: the ending waits for play, then runs once', () => {
  const { s, Voice, tick } = load(); let n = 0;
  s.sayThen('סוף', () => n++); s.paused = true; Voice.stop(); tick(20000); assert.equal(n, 0);
  s.paused = false; s.hold.splice(0).forEach(f => f()); assert.equal(n, 1);
});
test('leaving the game: nothing runs later', () => {
  const { s, tick } = load(); let n = 0;
  s.sayThen('סוף', () => n++); s.dispose(); tick(20000); assert.equal(n, 0);
});
