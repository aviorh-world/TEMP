// הקלטה בלי maxTotalMs (התוכי, משפטים) לא נעצרת לפני שהתחילה
// הרצה: node --test kids-games/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../js/mic-capture.js', import.meta.url), 'utf8');

/* זמן מדומה: מיקרופון ששומע קול עד loudUntil, ואחר כך שקט. frames=false מדמה מסך ברקע */
async function record(options, { loudUntil = 1500, frames = true } = {}) {
  let now = 0, id = 0; const jobs = new Map(), out = [];
  const setT = (fn, ms) => { const d = Number.isFinite(ms) ? Math.max(0, ms) : 0; jobs.set(++id, { at: now + d, fn }); return id; };   // כמו בדפדפן: אינסוף הוא 0
  const track = { stop() {} }, stream = { getTracks: () => [track] };
  class AudioContext {
    state = 'running';
    createMediaStreamSource() { return { connect() {} }; }
    createAnalyser() { return { getByteTimeDomainData(d) { for (let i = 0; i < d.length; i++) d[i] = 128 + (now < loudUntil ? (i % 2 ? 60 : -60) : 0); } }; }
    close() { return Promise.resolve(); }
  }
  class MediaRecorder {
    static isTypeSupported() { return true; }
    state = 'inactive'; on = {}; mimeType = 'audio/webm';
    addEventListener(k, f) { this.on[k] = f; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.on.dataavailable({ data: { size: 10, type: 'audio/webm' } }); this.on.stop(); }
  }
  class Blob { constructor(c) { this.size = c.reduce((n, x) => n + x.size, 0); } }
  const ctx = vm.createContext({
    AudioContext, MediaRecorder, Blob, setTimeout: setT, clearTimeout: k => jobs.delete(k), performance: { now: () => now },
    requestAnimationFrame: f => frames ? setT(() => f(now), 16) : 0, cancelAnimationFrame: k => jobs.delete(k),
    navigator: { mediaDevices: { getUserMedia: () => Promise.resolve(stream) } }
  });
  ctx.window = ctx;
  const start = vm.runInContext(src.slice(0, src.indexOf('function startMic(')) + '\nstartRecording', ctx);
  start({
    onRecorded: b => out.push(['recorded', b.size, now]), onNoSound: () => out.push(['no-sound', 0, now]),
    onUnavailable: e => out.push(['error', e.message, now])
  }, () => true, options);
  await new Promise(r => setImmediate(r));
  while (now < 60000 && !out.length) { now += 16; for (const [k, j] of [...jobs]) if (j.at <= now) { jobs.delete(k); j.fn(); } }
  return out;
}

test('without a total limit the child is recorded until they stop talking', async () => {
  const out = await record({});
  assert.equal(out.length, 1); assert.equal(out[0][0], 'recorded'); assert.ok(out[0][1] > 0); assert.ok(out[0][2] > 1500);
});
test('with a total limit it still records', async () => {
  const out = await record({ maxTotalMs: 7000 });
  assert.equal(out[0][0], 'recorded');
});
test('silence ends as no sound, not as an error', async () => {
  const out = await record({}, { loudUntil: 0 });
  assert.equal(out[0][0], 'no-sound');
});
test('when the screen stops drawing, the microphone still closes', async () => {
  const out = await record({}, { frames: false });
  assert.equal(out.length, 1); assert.ok(out[0][2] > 5000 && out[0][2] < 60000);
});
