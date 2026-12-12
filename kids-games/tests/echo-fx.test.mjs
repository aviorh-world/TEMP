// בדיקות לקולות הדמויות של "התוכי החוזר" (js/echo-fx.js)
// הרצה: node --test kids-games/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FX = require('../js/echo-fx.js');
const { _ } = FX;
const SR_IN = 48000;

/* "קול" מלאכותי: דופקים בגובה f0 דרך פורמנטים, ארבע הברות עם הפסקות קצרות ביניהן */
function fakeVoice(f0 = 220, sr = SR_IN, syllables = [0.35, 0.3, 0.4, 0.45], gap = 0.16) {
  const parts = [];
  let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  syllables.forEach((dur, k) => {
    const n = Math.round(dur * sr);
    let src = new Float32Array(n), ph = 0;
    for (let i = 0; i < n; i++) {
      const f = f0 * (1 + 0.04 * Math.sin(2 * Math.PI * 3 * i / sr)) * (1 + 0.05 * k);
      ph += f / sr; if (ph >= 1) { ph -= 1; src[i] = 1; }
      src[i] += 0.02 * rnd();
    }
    src = _.biquad(src, 'peaking', 700 + 150 * k, sr, 4, 18);
    src = _.biquad(src, 'peaking', 1200 + 200 * k, sr, 5, 14);
    src = _.biquad(src, 'lowpass', 4000, sr);
    for (let i = 0; i < n; i++) src[i] *= Math.sin(Math.PI * i / n);
    parts.push(src, new Float32Array(Math.round(gap * sr)));
  });
  const all = new Float32Array(parts.reduce((a, p) => a + p.length, 0) + Math.round(0.4 * sr));
  let o = Math.round(0.3 * sr); // שקט בהתחלה, כמו במיקרופון
  parts.forEach(p => { all.set(p, o); o += p.length; });
  const p = _.peakOf(all); for (let i = 0; i < all.length; i++) all[i] *= 0.5 / p;
  return all;
}

/* גובה הקול החציוני (אוטוקורלציה) */
function pitchOf(x, sr = FX.SR) {
  const N = 1024, top = _.peakOf(x), out = [];
  for (let s = 0; s + N < x.length; s += 480) {
    let e = 0; for (let i = 0; i < N; i++) e += x[s + i] * x[s + i];
    if (Math.sqrt(e / N) < top * 0.1) continue;
    let best = 0, bl = 0;
    for (let l = Math.floor(sr / 1500); l < sr / 50; l++) {
      let c = 0; for (let i = 0; i < N - l; i++) c += x[s + i] * x[s + i + l];
      c /= e; if (c > best) { best = c; bl = l; }
    }
    if (best > 0.5) out.push(sr / bl);
  }
  out.sort((a, b) => a - b);
  return out[out.length >> 1];
}
function centroid(x, sr = FX.SR) {
  // מרכז הכובד של הספקטרום בערך: יחס בין אנרגיית ההפרשים לאנרגיה
  let e = 0, d = 0;
  for (let i = 1; i < x.length; i++) { e += x[i] * x[i]; d += (x[i] - x[i - 1]) ** 2; }
  return Math.sqrt(d / e) * sr / (2 * Math.PI);
}

const voice = fakeVoice();
const voice24 = _.trim(_.resampleTo(voice, SR_IN, FX.SR));
const base = pitchOf(voice24);

test('יש לפחות 8 דמויות, כולל צב, ארנבת, סבתא, פרה ותוכי', () => {
  const ids = FX.CHARS.map(c => c.id);
  assert.ok(ids.length >= 8);
  for (const id of ['turtle', 'bunny', 'grandma', 'cow', 'parrot']) assert.ok(ids.includes(id), id);
  for (const c of FX.CHARS) {
    assert.ok(c.e && c.name && c.rate > 0, c.id);
    for (const s of [c.pre, c.post, c.tap].filter(Boolean)) assert.ok(FX.SIGS.includes(s), `${c.id}: ${s}`);
  }
});

test('כל דמות מחזירה קול תקין, בלי חיתוך ובלי עוצמה מוגזמת', () => {
  for (const c of FX.CHARS) {
    const r = FX.render([voice, voice], SR_IN, c.id);
    assert.equal(r.sampleRate, FX.SR);
    assert.ok(r.data.length > FX.SR * 0.5, c.id);
    assert.ok(r.data.every(Number.isFinite), `${c.id} NaN`);
    const peak = _.peakOf(r.data), rms = _.activeRms(r.data);
    assert.ok(peak <= 0.9, `${c.id} peak ${peak}`);
    assert.ok(peak >= 0.3, `${c.id} too quiet, peak ${peak}`);
    assert.ok(rms <= 0.21 && rms >= 0.04, `${c.id} rms ${rms}`);
  }
});

test('שינוי גובה ומהירות עובדים בנפרד', () => {
  const up = pitchOf(_.shift(voice24, 12, 1));
  assert.ok(Math.abs(up / base - 2) < 0.1, `octave up ${up}/${base}`);
  const down = pitchOf(_.shift(voice24, -8, 1));
  assert.ok(Math.abs(down / base - Math.pow(2, -8 / 12)) < 0.05, `down ${down}/${base}`);
  const slow = _.stretch(voice24, 2);
  assert.ok(Math.abs(slow.length / voice24.length - 2) < 0.01);
  assert.ok(Math.abs(pitchOf(slow) / base - 1) < 0.04, 'stretch keeps pitch');
});

test('כל דמות נשמעת אחרת (גובה, אורך או צבע)', () => {
  const feats = FX.CHARS.map(c => {
    const y = c.voice(voice24);
    return { id: c.id, len: y.length / voice24.length, f0: pitchOf(y) || 0, cen: centroid(y) };
  });
  const byId = Object.fromEntries(feats.map(f => [f.id, f]));
  assert.ok(byId.turtle.len > 1.8, 'turtle is slow');
  assert.ok(byId.mouse.len < 0.85 && byId.mouse.f0 > base * 1.8, 'mouse is fast and high');
  assert.ok(byId.cow.f0 < base * 0.7 && byId.dragon.f0 < base * 0.6, 'cow and dragon are low');
  assert.ok(byId.bunny.f0 > base * 1.3, 'bunny is high');
  for (let i = 0; i < feats.length; i++) for (let j = i + 1; j < feats.length; j++) {
    const a = feats[i], b = feats[j];
    const same = Math.abs(a.len - b.len) < 0.05 && Math.abs(a.f0 - b.f0) < base * 0.06 && Math.abs(a.cen - b.cen) / a.cen < 0.08;
    assert.ok(!same, `${a.id} ~ ${b.id}`);
  }
});

test('התוכי חוזר על המילה האחרונה', () => {
  const w = _.lastWord(voice24);
  const sec = w.length / FX.SR;
  assert.ok(sec > 0.25 && sec < 1.2, `last word ${sec}s`);
  const parrot = FX.byId('parrot').voice(voice24);
  assert.ok(parrot.length > voice24.length * 1.15, 'parrot repeats');
});

test('צלילי הדמויות מסונתזים ולא חזקים מדי', () => {
  for (const name of FX.SIGS) {
    const s = FX.signature(name);
    assert.ok(s.length > FX.SR * 0.1, name);
    assert.ok(s.every(Number.isFinite), name);
    assert.ok(_.peakOf(s) <= 0.61 && _.peakOf(s) > 0.2, `${name} ${_.peakOf(s)}`);
  }
});

test('הקלטה שקטה או קצרה מאוד לא שוברת כלום, וההקלטה המקורית לא משתנה', () => {
  const copy = Float32Array.from(voice);
  FX.render([voice], SR_IN, 'robot');
  assert.deepEqual(voice, copy);
  for (const input of [new Float32Array(1000), new Float32Array(SR_IN).fill(0.0001), Float32Array.from({ length: 200 }, (_, i) => Math.sin(i))]) {
    for (const c of FX.CHARS) {
      const r = FX.render([input], SR_IN, c.id);
      assert.ok(r.data.every(Number.isFinite), c.id);
      assert.ok(_.peakOf(r.data) <= 0.9, c.id);
    }
  }
  // רחש כמעט שקט לא מוגבר לרעש חזק (צליל הדמות עצמו כן נשמע)
  for (const c of FX.CHARS) {
    const r = FX.render([new Float32Array(SR_IN).map((_, i) => 0.0002 * Math.sin(i * 0.3))], SR_IN, c.id);
    const v = r.data.subarray(c.pre ? FX.signature(c.pre).length + Math.round(0.12 * FX.SR) : 0, c.post ? r.data.length - FX.signature(c.post).length - Math.round(0.15 * FX.SR) : r.data.length);
    assert.ok(_.peakOf(v) < 0.05, `${c.id} boosted noise ${_.peakOf(v)}`);
  }
});

test('הקלטה ארוכה מעובדת מהר מספיק', () => {
  const long = new Float32Array(SR_IN * 12);
  for (let k = 0; k < 6; k++) long.set(voice.subarray(0, Math.min(voice.length, SR_IN * 2)), k * SR_IN * 2);
  for (const id of ['turtle', 'cow', 'ghost']) {
    const t = performance.now();
    const r = FX.render([long], SR_IN, id);
    const ms = performance.now() - t;
    assert.ok(ms < 3000, `${id} ${ms}ms`);
    assert.ok(r.data.length / r.sampleRate < 40, `${id} length`);
  }
});
