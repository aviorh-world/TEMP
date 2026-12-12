'use strict';
/* 🦜 קולות הדמויות של "התוכי החוזר".
   כל העיבוד נעשה כאן, בזיכרון של המכשיר: מקבלים את ההקלטה כמספרים, מחזירים קול חדש, ושום דבר לא נשמר ולא נשלח.
   הקובץ לא תלוי בדפדפן, ולכן אפשר לבדוק אותו גם ב-Node (tests/echo-fx.test.mjs).

   איך זה עובד:
   - stretch (WSOLA) משנה מהירות בלי לשנות את גובה הקול, ואחריו resample משנה את הגובה.
     כך הצב מדבר לאט אבל עדיין מובן, והעכבר מצפצף גבוה בלי להפוך לרעש.
   - אחר כך כל דמות מקבלת "תבלינים": רעד (סבתא), הד (רוח), אפנון טבעתי (רובוט), זמזום (דבורה) ועוד.
   - צלילי הדמויות (מוווו, קרררא, בופ-ביפ) מסונתזים כאן, בלי קבצי קול. */
(function (root) {
  const SR = 24000;          // מספיק לקול דיבור, וחוסך חצי מהחישוב לעומת 48000
  const TAU = Math.PI * 2;
  const MAX_SECONDS = 14;
  const VOICE_PEAK = 0.85, VOICE_RMS = 0.2, SIG_PEAK = 0.6;

  /* ---------- כלים בסיסיים ---------- */
  const at = (x, i) => (i >= 0 && i < x.length ? x[i] : 0);
  function lerpAt(x, pos) {
    const i = Math.floor(pos), f = pos - i;
    return at(x, i) * (1 - f) + at(x, i + 1) * f;
  }
  function silence(sec, sr = SR) { return new Float32Array(Math.max(0, Math.round(sec * sr))); }
  function concat(parts) {
    let n = 0; parts.forEach(p => { n += p.length; });
    const out = new Float32Array(n); let o = 0;
    parts.forEach(p => { out.set(p, o); o += p.length; });
    return out;
  }
  function peakOf(x) { let p = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > p) p = a; } return p; }
  /* עוצמה ממוצעת רק בחלקים שבהם מדברים, כדי שהשקט לא "ימהל" את המדידה */
  function activeRms(x, sr = SR) {
    const fr = Math.max(1, Math.round(0.02 * sr)), e = [];
    for (let s = 0; s + fr <= x.length; s += fr) { let a = 0; for (let i = s; i < s + fr; i++) a += x[i] * x[i]; e.push(a / fr); }
    if (!e.length) return 0;
    const top = Math.max(...e), on = e.filter(v => v > top * 0.03);
    return Math.sqrt(on.reduce((a, b) => a + b, 0) / on.length);
  }
  function scale(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
  /* כיוון עוצמה: שיא קבוע, ותקרה לעוצמה הממוצעת כדי שקולות "דחוסים" (רובוט, דרקון) לא יהיו חזקים מדי */
  function normalize(x, peak = VOICE_PEAK, maxRms = VOICE_RMS, sr = SR) {
    const p = peakOf(x); if (p < 1e-6) return x;
    scale(x, peak / p);
    const r = activeRms(x, sr); if (r > maxRms) scale(x, maxRms / r);
    for (let i = 0; i < x.length; i++) x[i] = Math.max(-0.98, Math.min(0.98, x[i]));
    return x;
  }
  function fade(x, sec = 0.01, sr = SR) {
    const n = Math.min(Math.round(sec * sr), Math.floor(x.length / 2));
    for (let i = 0; i < n; i++) { const g = i / n; x[i] *= g; x[x.length - 1 - i] *= g; }
    return x;
  }

  /* ---------- מסננים (Biquad, לפי RBJ cookbook) ---------- */
  function biquad(x, type, f, sr = SR, q = 0.707, gainDb = 0) {
    f = Math.min(f, sr * 0.49);
    const w = TAU * f / sr, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q), A = Math.pow(10, gainDb / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'bandpass') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; } // peaking
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    const y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
  }
  const lowpass = (x, f, sr) => biquad(x, 'lowpass', f, sr);
  const highpass = (x, f, sr) => biquad(x, 'highpass', f, sr);
  const peaking = (x, f, db, q = 1.2, sr = SR) => biquad(x, 'peaking', f, sr, q, db);
  const bandpass = (x, f, q = 1, sr = SR) => biquad(x, 'bandpass', f, sr, q);

  /* ---------- קצב דגימה ---------- */
  function resampleTo(x, fromSr, toSr) {
    if (fromSr === toSr) return Float32Array.from(x);
    let src = x;
    if (toSr < fromSr) src = lowpass(lowpass(x, toSr * 0.45, fromSr), toSr * 0.45, fromSr);
    const ratio = fromSr / toSr, n = Math.floor(x.length / ratio), y = new Float32Array(n);
    for (let i = 0; i < n; i++) y[i] = lerpAt(src, i * ratio);
    return y;
  }
  /* קורא את הקול בקצב rate (2 = מהיר פי 2 וגבוה באוקטבה) */
  function readAtRate(x, rate, sr = SR) {
    let src = x;
    if (rate > 1.02) { const fc = sr * 0.45 / rate; src = lowpass(lowpass(x, fc, sr), fc, sr); }
    const n = Math.floor(x.length / rate), y = new Float32Array(n);
    for (let i = 0; i < n; i++) y[i] = lerpAt(src, i * rate);
    return y;
  }

  /* מוריד שקט מההתחלה ומהסוף (המיקרופון ממשיך להקליט קצת אחרי שהילד סיים) */
  function trim(x, sr = SR) {
    const fr = Math.max(1, Math.round(0.01 * sr)), e = [];
    for (let s = 0; s + fr <= x.length; s += fr) { let a = 0; for (let i = s; i < s + fr; i++) a += x[i] * x[i]; e.push(Math.sqrt(a / fr)); }
    if (!e.length) return x;
    const thr = Math.max(Math.max(...e) * 0.06, 0.002);
    let a = e.findIndex(v => v > thr), b = e.length - 1;
    while (b > 0 && e[b] <= thr) b--;
    if (a < 0) return x;
    const pad = 6; a = Math.max(0, a - pad); b = Math.min(e.length, b + 1 + pad * 2);
    return fade(x.slice(a * fr, Math.min(x.length, b * fr)), 0.008, sr);
  }

  /* ---------- שינוי מהירות בלי לשנות גובה (WSOLA) ----------
     factor > 1 מאריך (לאט יותר), factor < 1 מקצר (מהר יותר). */
  function stretch(x, factor, sr = SR) {
    if (Math.abs(factor - 1) < 0.01) return Float32Array.from(x);
    let N = Math.round(0.04 * sr); N += N % 2;
    const Hs = N / 2, Ha = Hs / factor, delta = Math.round(0.012 * sr);
    const w = new Float32Array(N);
    for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(TAU * i / N);
    const outLen = Math.round(x.length * factor), out = new Float32Array(outLen + N), norm = new Float32Array(outLen + N);
    let prev = 0;
    for (let k = 0; k * Hs < outLen; k++) {
      const nominal = Math.round(k * Ha);
      let best = nominal;
      if (k > 0) {
        const target = prev + Hs; let bestC = -Infinity;
        for (let d = -delta; d <= delta; d += 2) {
          const p = nominal + d; if (p < 0) continue;
          let c = 0;
          for (let i = 0; i < Hs; i += 3) c += at(x, p + i) * at(x, target + i);
          if (c > bestC) { bestC = c; best = p; }
        }
      }
      const o = k * Hs;
      for (let i = 0; i < N; i++) { out[o + i] += at(x, best + i) * w[i]; norm[o + i] += w[i]; }
      prev = best;
    }
    const y = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) y[i] = out[i] / Math.max(norm[i], 0.5);
    return y;
  }

  /* גובה בחצאי טונים + מהירות (1 = רגיל, 0.5 = לאט פי 2) */
  function shift(x, semis, speed = 1, sr = SR) {
    const r = Math.pow(2, semis / 12);
    return readAtRate(stretch(x, r / speed, sr), r, sr);
  }

  /* ---------- תבלינים ---------- */
  /* רעד בגובה הקול (וויברטו) דרך קו השהיה מתנדנד */
  function vibrato(x, rate, cents, sr = SR) {
    const ratio = Math.pow(2, cents / 1200) - 1, D = ratio * sr / (TAU * rate), D0 = D + 2;
    const y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = lerpAt(x, n - (D0 + D * Math.sin(TAU * rate * n / sr)));
    return y;
  }
  /* רעד בעוצמה */
  function tremolo(x, rate, depth, sr = SR) {
    const y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = x[n] * (1 - depth / 2 + (depth / 2) * Math.sin(TAU * rate * n / sr));
    return y;
  }
  /* אפנון טבעתי: הקול המתכתי של רובוט */
  function ring(x, freq, mix, sr = SR) {
    const y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = x[n] * ((1 - mix) + mix * Math.sin(TAU * freq * n / sr));
    return y;
  }
  /* מסנן מסרק: צליל של "פח" */
  function comb(x, ms, fb, sr = SR) {
    const d = Math.max(1, Math.round(ms * sr / 1000)), y = new Float32Array(x.length);
    for (let n = 0; n < x.length; n++) y[n] = x[n] + (n >= d ? fb * y[n - d] : 0);
    return y;
  }
  /* הד עם זנב: מאריך את הקול כדי שההד יישמע עד הסוף */
  function echo(x, ms, fb, mix, tail = 1, sr = SR) {
    const d = Math.max(1, Math.round(ms * sr / 1000)), n = x.length + Math.round(tail * sr);
    const wet = new Float32Array(n), y = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const back = i >= d ? wet[i - d] : 0;
      wet[i] = at(x, i - d) + fb * back;
      y[i] = at(x, i) + mix * wet[i];
    }
    return y;
  }
  /* עיוות רך (לדרקון ולתוכי) */
  function drive(x, k) {
    const p = peakOf(x) || 1, y = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) { const v = x[i] / p; y[i] = (1 + k) * v / (1 + k * Math.abs(v)); }
    return y;
  }
  /* "פיקסלים" בקול: פחות ביטים, צליל דיגיטלי */
  function crush(x, bits, hold) {
    const p = peakOf(x) || 1, q = Math.pow(2, bits - 1), y = new Float32Array(x.length);
    let v = 0;
    for (let i = 0; i < x.length; i++) { if (i % hold === 0) v = Math.round(x[i] / p * q) / q * p; y[i] = v; }
    return y;
  }
  const mix = (a, b, gb) => { const n = Math.max(a.length, b.length), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = at(a, i) + gb * at(b, i); return y; };

  /* המילה האחרונה: הקטע שאחרי ההפסקה האחרונה (התוכי חוזר עליה) */
  function lastWord(x, sr = SR) {
    const fr = Math.round(0.01 * sr), e = [];
    for (let s = 0; s + fr <= x.length; s += fr) { let a = 0; for (let i = s; i < s + fr; i++) a += x[i] * x[i]; e.push(Math.sqrt(a / fr)); }
    if (e.length < 10) return fade(Float32Array.from(x), 0.01, sr);
    const thr = Math.max(...e) * 0.12;
    let end = e.length - 1; while (end > 0 && e[end] <= thr) end--;
    let start = Math.max(0, end - 25), quiet = 0;          // לפחות רבע שנייה
    for (let i = end; i >= Math.max(0, end - 110); i--) {  // לכל היותר כ-1.1 שניות אחורה
      quiet = e[i] <= thr ? quiet + 1 : 0;
      if (quiet >= 9) { start = i + quiet; break; }
      start = i;
    }
    start = Math.min(start, Math.max(0, end - 25));
    return fade(x.slice(Math.max(0, start - 3) * fr, Math.min(x.length, (end + 6) * fr)), 0.015, sr);
  }

  /* ---------- סינתזה של צלילי הדמויות ---------- */
  function env(n, a, r, sr = SR) {
    const g = new Float32Array(n), na = Math.max(1, Math.round(a * sr)), nr = Math.max(1, Math.round(r * sr));
    for (let i = 0; i < n; i++) g[i] = Math.min(1, i / na, (n - 1 - i) / nr);
    return g;
  }
  /* צליל "מדבר": סכום הרמוניות של f0(t), כל אחת בעוצמה לפי פורמנטים (תדרים של תנועה: אוווו, אההה) */
  function voiced(dur, f0, formants, opts = {}, sr = SR) {
    const n = Math.round(dur * sr), y = new Float32Array(n), g = env(n, opts.a || 0.05, opts.r || 0.12, sr);
    const H = 40, ph = new Float64Array(H + 1);
    for (let i = 0; i < n; i++) {
      const t = i / sr, f = f0(t), fm = typeof formants === 'function' ? formants(t) : formants;
      let s = 0;
      for (let h = 1; h <= H; h++) {
        const fh = f * h; if (fh > sr * 0.45) break;
        ph[h] += TAU * fh / sr;
        let a = opts.tilt === undefined ? 1 / h : Math.pow(h, -opts.tilt);
        let fw = 0; for (const [ff, bw, amp] of fm) fw += amp * Math.exp(-0.5 * Math.pow((fh - ff) / bw, 2));
        s += a * (fw + (opts.floor || 0.02)) * Math.sin(ph[h]);
      }
      y[i] = s * g[i];
    }
    return y;
  }
  function noise(dur, seed = 7, sr = SR) {
    const n = Math.round(dur * sr), y = new Float32Array(n); let s = seed >>> 0 || 1;
    for (let i = 0; i < n; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; y[i] = (s / 4294967295) * 2 - 1; }
    return y;
  }
  function shape(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g[i]; return x; }
  function tone(dur, f0, wave = 'sine', sr = SR) {
    const n = Math.round(dur * sr), y = new Float32Array(n); let ph = 0;
    for (let i = 0; i < n; i++) {
      const f = f0(i / sr); ph += TAU * f / sr;
      if (wave === 'square') { let s = 0; for (let h = 1; h * f < sr * 0.4 && h < 30; h += 2) s += Math.sin(ph * h) / h; y[i] = s; }
      else if (wave === 'saw') { let s = 0; for (let h = 1; h * f < sr * 0.4 && h < 40; h++) s += Math.sin(ph * h) / h; y[i] = s; }
      else y[i] = Math.sin(ph);
    }
    return y;
  }
  const glide = (pts) => t => {           // נקודות [זמן, תדר] → תדר רציף
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, f0] = pts[i - 1], [t1, f1] = pts[i]; return f0 + (f1 - f0) * (t - t0) / (t1 - t0); }
    return pts[pts.length - 1][1];
  };
  const wobble = (base, rate, cents) => t => base(t) * Math.pow(2, cents * Math.sin(TAU * rate * t) / 1200);

  const SIGS = {
    moo() {     // מוווווו: "ממ" סגור שנפתח ל"אוו", עם גלישה למטה
      const f0 = wobble(glide([[0, 140], [0.25, 150], [0.9, 105], [1.15, 90]]), 5, 25);
      const fm = t => t < 0.18 ? [[250, 90, 1]] : [[330, 110, 1], [800, 160, 0.55], [2300, 300, 0.08]];
      return lowpass(voiced(1.15, f0, fm, { a: 0.12, r: 0.3 }), 2500);
    },
    squawk() {  // קררראאק
      const f0 = wobble(glide([[0, 700], [0.08, 1150], [0.3, 900]]), 45, 120);
      const v = voiced(0.32, f0, [[1400, 400, 1], [2900, 600, 0.7]], { a: 0.01, r: 0.08, tilt: 0.6 });
      const nz = shape(bandpass(noise(0.32, 11), 2600, 1.5), env(Math.round(0.32 * SR), 0.005, 0.15));
      return drive(mix(v, nz, 0.4), 3);
    },
    squeak() {  // ציוץ-ציוץ של עכבר
      const one = (a, b, d) => shape(tone(d, glide([[0, a], [d, b]])), env(Math.round(d * SR), 0.01, 0.03));
      return concat([one(2600, 3900, 0.09), silence(0.06), one(2900, 4300, 0.11)]);
    },
    boing() {   // בוינג-בוינג של קפיצה
      const one = () => { const d = 0.28; return shape(tone(d, t => (230 + 520 * (t / d)) * (1 + 0.12 * Math.exp(-t * 9) * Math.sin(TAU * 28 * t))), env(Math.round(d * SR), 0.005, 0.1)); };
      return concat([one(), silence(0.05), one()]);
    },
    sniff() {   // הרחה-הרחה של ארנבת
      const one = () => shape(bandpass(noise(0.07, 23), 4200, 1.2), env(Math.round(0.07 * SR), 0.015, 0.04));
      return concat([one(), silence(0.07), one(), silence(0.07), one()]);
    },
    snore() {   // הצב נרדם: נחירה ושריקה קטנה
      const inD = 0.95, n = Math.round(inD * SR);
      const rattle = tremolo(tone(inD, () => 62, 'saw'), 26, 0.9), air = lowpass(noise(inD, 5), 600);
      const inhale = shape(lowpass(mix(rattle, air, 0.6), 900), env(n, 0.75, 0.12));
      const outD = 0.7, m = Math.round(outD * SR);
      const whistle = shape(tone(outD, glide([[0, 1050], [outD, 720]])), env(m, 0.08, 0.3));
      const puff = shape(highpass(noise(outD, 9), 1800), env(m, 0.05, 0.4));
      return concat([inhale, silence(0.08), mix(scale(whistle, 0.35), puff, 0.12)]);
    },
    kiss() {    // מוואה של סבתא
      const click = shape(highpass(noise(0.012, 3), 1500), env(Math.round(0.012 * SR), 0.001, 0.008));
      const hum = voiced(0.1, () => 260, [[260, 80, 1]], { a: 0.02, r: 0.02 });
      const wah = voiced(0.32, glide([[0, 300], [0.32, 230]]), t => [[400 + 900 * Math.min(1, t / 0.1), 160, 1], [1250, 220, 0.5]], { a: 0.02, r: 0.15 });
      return concat([click, hum, wah]);
    },
    beep() {    // ביפ-בופ-ביפ
      const b = (f, d) => shape(tone(d, () => f, 'square'), env(Math.round(d * SR), 0.005, 0.02));
      return lowpass(concat([b(880, 0.11), silence(0.04), b(440, 0.13), silence(0.04), b(1320, 0.09)]), 5000);
    },
    roar() {    // גררררר של דרקון
      const d = 0.95, n = Math.round(d * SR);
      const growl = tremolo(tone(d, glide([[0, 75], [0.4, 95], [d, 60]]), 'saw'), 22, 0.7);
      const breath = lowpass(noise(d, 31), 900);
      return lowpass(shape(drive(mix(growl, breath, 0.9), 8), env(n, 0.25, 0.35)), 2200);
    },
    wooo() {    // וווווו של רוח רפאים
      const d = 1.1;
      const v = voiced(d, wobble(glide([[0, 330], [0.45, 560], [d, 300]]), 6, 30), [[500, 200, 1]], { a: 0.25, r: 0.4, tilt: 2.5 });
      return echo(v, 160, 0.35, 0.45, 0.5);
    },
    buzz() {    // בזזזז של דבורה שעפה ליד האוזן
      const d = 0.8, n = Math.round(d * SR);
      const s = tone(d, wobble(() => 225, 7, 40), 'saw');
      const fly = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / n; fly[i] = Math.sin(Math.PI * t) * (0.7 + 0.3 * Math.sin(TAU * 2.5 * t)); }
      return lowpass(shape(tremolo(s, 48, 0.5), fly), 2600);
    }
  };

  /* ---------- הדמויות ----------
     rate: למקרה שאין Web Audio – משמיעים את ההקלטה המקורית בקצב הזה. level: תיקון עוצמה כדי שכל הדמויות יישמעו חזק בערך באותה מידה.
     pre/post: צליל הדמות לפני ואחרי הדיבור. tap: מה שומעים כשנוגעים בכרטיס. */
  const CHARS = [
    { id: 'parrot', e: '🦜', name: 'תוכי', rate: 1.35, level: 0.68, pre: 'squawk', tap: 'squawk', bg: '#dff7e4',
      voice(x) {   // גבוה, צרוד ואפי, וחוזר על המילה האחרונה פעמיים
        const w = lastWord(x);
        const y = shift(concat([x, silence(0.18), w, silence(0.14), w]), 6, 1.15);
        return drive(peaking(highpass(y, 450), 2700, 9, 1.6), 2.2);
      } },
    { id: 'turtle', e: '🐢', name: 'צב', rate: 0.6, post: 'snore', tap: 'snore', bg: '#e6f4d7',
      voice(x) {   // לאאאט מאוד, קצת נמוך וישנוני, ובסוף נרדם
        return lowpass(shift(x, -3, 0.5), 3200);
      } },
    { id: 'bunny', e: '🐰', name: 'ארנבת', rate: 1.3, pre: 'boing', post: 'sniff', tap: 'boing', bg: '#ffe6ef',
      voice(x) {   // גבוה, מהיר וקופצני
        return vibrato(highpass(shift(x, 7, 1.2), 300), 9, 30);
      } },
    { id: 'grandma', e: '👵', name: 'סבתא', rate: 0.9, pre: 'kiss', tap: 'kiss', bg: '#f1e8ff',
      voice(x) {   // קול רועד וקצת אפי, מדברת לאט
        const y = vibrato(shift(x, 3, 0.82), 6.5, 60);
        return lowpass(peaking(highpass(tremolo(y, 6.5, 0.35), 320), 1800, 6, 1.4), 3800);
      } },
    { id: 'cow', e: '🐮', name: 'פרה', rate: 0.65, pre: 'moo', tap: 'moo', bg: '#f3efe8',
      voice(x) {   // נמוך מאוד, איטי ומתנדנד כמו מוווו
        return lowpass(vibrato(shift(x, -8, 0.75), 3.5, 45), 3000);
      } },
    { id: 'mouse', e: '🐭', name: 'עכבר', rate: 1.8, pre: 'squeak', tap: 'squeak', bg: '#eef0f4',
      voice(x) {   // צפצוף גבוה ומהיר (כמו סנאי)
        return highpass(shift(x, 12, 1.35), 450);
      } },
    { id: 'bee', e: '🐝', name: 'דבורה', rate: 1.2, pre: 'buzz', tap: 'buzz', bg: '#fff4cc',
      voice(x) {   // מזמזמת: קול גבוה שרוטט מהר
        const y = shift(x, 5, 1.1);
        return mix(tremolo(y, 32, 0.85), ring(y, 210, 1), 0.25);
      } },
    { id: 'robot', e: '🤖', name: 'רובוט', rate: 1, pre: 'beep', tap: 'beep', bg: '#e4f7ff',
      voice(x) {   // מתכתי ודיגיטלי
        const y = comb(ring(x, 42, 0.9), 6, 0.55);
        return crush(highpass(y, 220), 6, 2);
      } },
    { id: 'ghost', e: '👻', name: 'רוח רפאים', rate: 0.85, pre: 'wooo', tap: 'wooo', bg: '#edf0ff',
      voice(x) {   // מרחפת, גלית ועם הד ארוך
        const y = vibrato(shift(x, 2, 0.8), 3, 70);
        return echo(echo(highpass(y, 220), 190, 0.45, 0.55, 1.2), 280, 0.3, 0.35, 0.6);
      } },
    { id: 'dragon', e: '🐲', name: 'דרקון', rate: 0.55, level: 0.85, pre: 'roar', tap: 'roar', bg: '#ffe9dd',
      voice(x) {   // ענק עמוק ורועם
        const y = drive(shift(x, -11, 0.9), 5);
        return lowpass(echo(y, 70, 0.25, 0.3, 0.3), 2600);
      } }
  ];
  const byId = id => CHARS.find(c => c.id === id) || CHARS[0];

  function signature(name, sr = SR) {
    const f = SIGS[name]; if (!f) return new Float32Array(0);
    const y = f(); normalize(y, SIG_PEAK, 0.16);
    return sr === SR ? y : resampleTo(y, SR, sr);
  }

  /* channels: מערך של Float32Array (ערוץ לכל רמקול), sr: קצב הדגימה שלהם.
     מחזיר { data, sampleRate } – קול אחד מוכן להשמעה. */
  function render(channels, sr, id) {
    const c = byId(id);
    const list = Array.isArray(channels) ? channels : [channels];
    const len = Math.min(list[0].length, Math.round(MAX_SECONDS * sr));
    const mono = new Float32Array(len);
    list.forEach(ch => { for (let i = 0; i < len; i++) mono[i] += ch[i] / list.length; });
    let x = trim(resampleTo(mono, sr, SR));
    if (x.length < SR * 0.05) x = concat([x, silence(0.05)]);
    // הגבלת ההגברה: הקלטה כמעט שקטה לא הופכת לרעש חזק
    const v = normalize(fade(c.voice(x), 0.01), Math.min(VOICE_PEAK, 40 * peakOf(x)), VOICE_RMS);
    if (c.level) scale(v, c.level);   // כיוון לפי השמיעה: קולות צרודים נשמעים חזקים יותר באותה עוצמה
    const parts = [];
    if (c.pre) parts.push(signature(c.pre), silence(0.12));
    parts.push(v);
    if (c.post) parts.push(silence(0.15), signature(c.post));
    return { data: concat(parts), sampleRate: SR };
  }

  const api = { SR, CHARS, byId, render, signature, SIGS: Object.keys(SIGS),
    _: { stretch, shift, readAtRate, resampleTo, trim, vibrato, tremolo, ring, comb, echo, drive, crush, lastWord, normalize, activeRms, peakOf, biquad } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.EchoFX = api;
})(typeof window !== 'undefined' ? window : globalThis);
