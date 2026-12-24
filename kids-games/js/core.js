'use strict';
/* ===== כלים כלליים ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const center = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function hit(e, x, y, pad = 24) { const r = e.getBoundingClientRect(); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; }

const Store = {
  get(k, d) { try { const v = localStorage.getItem('kg_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kg_' + k, JSON.stringify(v)); } catch (e) {} }
};

/* שם הילד או הילדה: רשות. נשמר רק במכשיר (localStorage), ומשמש את ברכת הפתיחה ואת "השם שלי" במשחק הכתיבה.
   בלי שם אין ברירת מחדל: הברכה כללית, ומשחק הכתיבה מבקש ממבוגר להוסיף שם. */
const ChildName = {
  MAX: 20,
  clean(v) { return String(v == null ? '' : v).normalize('NFC').replace(/[^\p{L}\p{M}'’\- ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, this.MAX).trim(); },
  legacy: { he: 'kidname2', en: 'kidname_en', es: 'kidname_es' },   // שם שהוזן בגרסאות קודמות מתוך משחק הכתיבה
  get(lang) { return this.clean(Store.get('childName', '')) || this.clean(Store.get(this.legacy[lang || 'he'] || 'kidname2', '')); },
  set(v) {
    const n = this.clean(v);
    Store.set('childName', n);
    if (!n) Object.values(this.legacy).forEach(k => Store.set(k, ''));   // מחיקה היא מחיקה מכל מקום
    return n;
  },
  /* השם לכתיבה: רק באותיות של שפת המשחק, אחרת ריק */
  forWriting(lang) {
    const ok = lang === 'he' ? /^[\u0591-\u05C7א-ת ]+$/ : /^[A-Za-zÀ-ÖØ-öø-ÿ ]+$/;
    for (const v of [Store.get('childName', ''), Store.get(this.legacy[lang] || 'kidname2', '')]) {
      const n = this.clean(v).replace(/['’\-]/g, '');
      if (n && ok.test(n)) return n;
    }
    return '';
  }
};

const COLORS = [
  { n: 'אדום', c: '#ff4d4d' }, { n: 'כחול', c: '#3a86ff' }, { n: 'צהוב', c: '#ffd60a' }, { n: 'ירוק', c: '#2ec27e' },
  { n: 'סגול', c: '#9b5de5' }, { n: 'כתום', c: '#ff8c1a' }, { n: 'ורוד', c: '#ff70a6' }
];

/* ===== צלילים (מסונתזים, בלי קבצים) ===== */
const Sound = {
  ctx: null, master: null, on: Store.get('sound', true),
  init() {
    try { Voice.unlock(); } catch (e) {}
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = .7; this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state !== 'running') this.ctx.resume();
    } catch (e) {}
  },
  ok() { return this.on && this.ctx; },
  tone(f, d, { type = 'sine', vol = .25, at = 0, to = null, attack = .01 } = {}) {
    if (!this.ok()) return;
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + .05);
  },
  noise(d, { vol = .3, at = 0, freq = 1000, q = 1, type = 'bandpass', to = null } = {}) {
    if (!this.ok()) return;
    const c = this.ctx, t = c.currentTime + at, len = Math.max(1, Math.floor(c.sampleRate * d));
    const buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + d); f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + d + .02);
  },
  tap() { this.tone(700, .07, { type: 'triangle', vol: .12 }); },
  pop() { this.tone(450, .12, { to: 1500, vol: .3 }); this.noise(.07, { freq: 2500, vol: .25 }); },
  ding(n = 0) { const f = 880 * Math.pow(2, n / 12); this.tone(f, .4, { type: 'triangle', vol: .22 }); this.tone(f * 2, .25, { vol: .06, at: .02 }); },
  chime() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .45, { type: 'triangle', at: i * .09, vol: .2 })); },
  tada() { this.chime(); [523, 659, 784, 1047].forEach(f => this.tone(f, 1.1, { type: 'triangle', at: .45, vol: .12 })); this.sparkle(.5); },
  sparkle(at = 0) { for (let i = 0; i < 6; i++) this.tone(rand(1800, 3200), .15, { at: at + i * .06, vol: .06 }); },
  wrong() { this.tone(440, .16, { type: 'triangle', vol: .14 }); this.tone(349, .26, { type: 'triangle', vol: .14, at: .16 }); },
  boing() { this.tone(160, .35, { to: 520, vol: .22 }); },
  whoosh() { this.noise(.45, { freq: 300, to: 3000, vol: .25, q: .8 }); },
  munch() { for (let i = 0; i < 3; i++) this.noise(.08, { at: i * .11, freq: 650, vol: .4, type: 'lowpass' }); },
  coin() { this.tone(988, .08, { type: 'square', vol: .07 }); this.tone(1319, .3, { type: 'square', vol: .07, at: .08 }); },
  honk() { [0, .22].forEach(a => { this.tone(420, .15, { type: 'square', vol: .08, at: a }); this.tone(530, .15, { type: 'square', vol: .06, at: a }); }); },
  vroom() { this.tone(70, .6, { type: 'sawtooth', to: 190, vol: .1 }); },
  bark() { [0, .2].forEach(a => { this.tone(620, .12, { type: 'square', to: 330, vol: .1, at: a }); this.noise(.1, { at: a, freq: 900, vol: .18 }); }); },
  burp() {
    if (!this.ok()) return;
    const c = this.ctx, t = c.currentTime, d = 1.0;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(115, t); o.frequency.linearRampToValueAtTime(72, t + d);
    const lfo = c.createOscillator(); lfo.frequency.value = 26; const lg = c.createGain(); lg.gain.value = .5;
    const am = c.createGain(); am.gain.value = .5; lfo.connect(lg); lg.connect(am.gain);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(950, t); f.frequency.linearRampToValueAtTime(380, t + d); f.Q.value = 5;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .05); g.gain.setValueAtTime(.7, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(am); am.connect(f); f.connect(g); g.connect(this.master);
    o.start(t); lfo.start(t); o.stop(t + d + .05); lfo.stop(t + d + .05);
  }
};

/* ===== קריינות בעברית (אם יש קול עברי במכשיר) ===== */
const Voice = {
  /* קודם מנגנים קטע קול מוקלט מראש (audio/manifest.js), ורק אם אין – קול המכשיר */
  el: null, token: 0, fix: {}, he: null, loaded: false, missing: new Set(),
  key(t) { return String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}]/gu, '').replace(/\s+/g, ' ').trim(); },
  /* ניקוד הוא לתצוגה ולקול המכשיר. מפתח הקלטה נשאר בלי ניקוד, כמו בקובץ הקיים. */
  keys(t) {
    const k = this.key(t);
    const bare = k.replace(/[\u0591-\u05C7]/g, '');
    return bare === k ? [k] : [k, bare];
  },
  /* המשפט עם ניקוד לקול (מָצָאת / מָצָאתָ), או null */
  niqqud(t) { return typeof HeNiqqud !== 'undefined' ? HeNiqqud.say(this.key(t)) : null; },
  lookup(map, t) {
    if (!map) return null;
    for (const k of this.keys(t)) if (map[k]) return map[k];
    return null;
  },
  clip(t) {
    const lang = (typeof I18n !== 'undefined' && I18n.lang) || 'he';
    // English and Spanish: ElevenLabs recordings (audio/voices-el.js)
    const el = window.VOICE_LANG_EL && window.VOICE_LANG_EL[lang];
    const hit = this.lookup(el, t);
    if (hit) return hit;
    // רק הקלטה של אותו ניסוח. אין נפילה לניסוח של המגדר השני.
    if (lang === 'he') {
      // קודם הקלטה מנוקדת לפי המגדר (he-niqqud.js), ואם אין – ההקלטה הרגילה
      const nq = this.niqqud(t);
      if (nq && window.VOICE_MANIFEST && window.VOICE_MANIFEST[nq]) return window.VOICE_MANIFEST[nq];
      return this.lookup(window.VOICE_MANIFEST, t);
    }
    return null;
  },
  unlock() {
    // בטאבלטים צריך "לפתוח" נגן אחד בלחיצה הראשונה, ואז אפשר לנגן בו כל הזמן
    if (this.el) return;
    this.el = new Audio(); this.el.preload = 'auto';
    try {
      const n = 800, buf = new Uint8Array(44 + n), v = new DataView(buf.buffer), w = (o, str) => [...str].forEach((c, i) => buf[o + i] = c.charCodeAt(0));
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); buf.fill(128, 44);
      let bin = ''; buf.forEach(x => bin += String.fromCharCode(x));
      this.el.src = 'data:audio/wav;base64,' + btoa(bin); this.el.play().catch(() => {});
    } catch (e) {}
  },
  find() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^(he|iw)/i.test(v.lang));
    this.loaded = speechSynthesis.getVoices().length > 0;
    // מעדיפים קולות "טבעיים" אם יש במכשיר
    this.he = vs.find(v => /natural|neural|online|premium|enhanced/i.test(v.name)) || vs.find(v => /google|carmit/i.test(v.name)) || vs[0] || null;
    return this.he;
  },
  stop() {
    this.token++;
    if (this.el) { try { this.el.pause(); } catch (e) {} }
    try { speechSynthesis.cancel(); } catch (e) {}
    try { if (window.NativeTTS) window.NativeTTS.stop(); } catch (e) {}
  },
  // say('טקסט') או say(['חלק 1', 'חלק 2']) – החלקים מנוגנים ברצף
  say(parts, done) {
    if (!Sound.on) { this.stop(); if (done) done(); return; }
    parts = [].concat(parts).filter(Boolean).map(p => (typeof I18n !== 'undefined' ? I18n.t(p) : Gender.t(p)));
    this.stop(); const tok = this.token;
    const next = i => {
      if (tok !== this.token) return;
      if (i >= parts.length) { if (done) done(); return; }
      const f = this.clip(parts[i]);
      // שומר: אם קטע הקול לא נגמר (קובץ חסר, נתקע, onend שלא נקרא) – ממשיכים בכל זאת, כדי שהמשחק לא ייתקע
      let moved = false;
      const go = () => { if (moved) return; moved = true; clearTimeout(wd); next(i + 1); };
      const wd = setTimeout(go, Math.min(15000, 3000 + String(this.key(parts[i]) || '').length * 150));
      if (f && this.el) {
        this.el.onended = () => setTimeout(go, 120); this.el.onerror = () => this.tts(parts[i], go, tok);
        this.el.src = 'audio/' + f; this.el.play().catch(() => this.tts(parts[i], go, tok));
      } else { this.missing.add(this.key(parts[i])); this.tts(parts[i], go, tok); }
    };
    next(0);
  },
  localVoice(voices, code) {
    const tag = String(code).toLowerCase(), prefix = tag.split('-')[0];
    const language = v => String(v.lang || '').toLowerCase().split('-')[0].replace(/^iw$/, 'he');
    const local = voices.filter(v => v.localService === true && language(v) === prefix.replace(/^iw$/, 'he'));
    return local.find(v => String(v.lang).toLowerCase() === tag) || local[0];
  },
  tts(t, done, tok) {
    if (tok !== this.token) return;
    const lang = typeof I18n !== 'undefined' ? I18n.lang : 'he';
    const code = typeof I18n !== 'undefined' ? I18n.voiceLang() : 'he-IL';
    let txt = (lang === 'he' && this.niqqud(t)) || this.key(t); Object.entries(this.fix || {}).forEach(([a, b]) => { txt = txt.split(a).join(b); });
    this.localTTS(txt, code, lang === 'he' ? .92 : .95, done, tok);
  },
  localTTS(text, code, rate, done, tok) {
    let finished = false;
    const current = () => tok === this.token && Sound.on;
    const finish = () => { if (!finished) { finished = true; if (current() && done) done(); } };
    if (!current()) return;
    if (window.Capacitor?.isNativePlatform?.()) {
      const plugin = window.NativeTTS;
      if (!plugin) return finish();
      Promise.resolve().then(() => speakWithLocalVoice(plugin)).catch(finish);
      // Do not hand app text to the native plugin unless a local voice was identified.
      async function speakWithLocalVoice(plugin) {
        const result = await plugin.getSupportedVoices();
        const voices = result?.voices || [];
        const voice = Voice.localVoice(voices, code);
        if (!current() || finished) return;
        if (!voice || !voice.voiceURI) return finish();
        await plugin.speak({ text, lang: voice.lang, voiceURI: voice.voiceURI, rate, pitch: 1.05, category: 'ambient' });
        finish();
      }
      setTimeout(finish, 8000);
      return;
    }
    if (!('speechSynthesis' in window)) return finish();
    try {
      const voice = this.localVoice(speechSynthesis.getVoices(), code);
      if (!voice) return finish();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = voice.lang; u.voice = voice; u.rate = rate; u.pitch = 1.05; u.onend = u.onerror = finish;
      speechSynthesis.resume(); speechSynthesis.speak(u);
      setTimeout(finish, 8000);
    } catch (e) { finish(); }
  },
  /* מילה או משפט בשפה אחרת. קודם קטע ElevenLabs (voices-el.js), ואז קול המכשיר.
     בלי cancel() באותה פנייה: באנדרואיד זה בולע את הדיבור ו-onend לא נקרא. */
  foreign(text, lang, rate, done) {
    if (!Sound.on) { if (done) done(); return; }
    const prefix = String(lang || 'en').slice(0, 2).toLowerCase();
    const pack = window.VOICE_LANG_EL && window.VOICE_LANG_EL[prefix];
    const file = this.lookup(pack, text);
    if (file && this.el) {
      let finished = false, handed = false;
      const finish = () => { if (finished || handed) return; finished = true; if (done) done(); };
      const device = () => {
        if (finished || handed) return;
        handed = true;
        this.el.onerror = null; this.el.onended = null;
        this._foreignDevice(text, lang, rate, done);
      };
      this.el.onended = finish;
      this.el.onerror = device;
      this.el.src = 'audio/' + file;
      const played = this.el.play();
      if (played && played.catch) played.catch(() => device());
      setTimeout(finish, 12000);
      return;
    }
    this._foreignDevice(text, lang, rate, done);
  },
  _foreignDevice(text, lang, rate, done) {
    this.localTTS(text, lang || 'en-US', rate || .85, done, this.token);
  }
};
if ('speechSynthesis' in window) { Voice.find(); speechSynthesis.onvoiceschanged = () => Voice.find(); }


/* ===== בן או בת: כל הטקסטים והקריינות נכתבים בלשון נקבה, ובמצב "בן" מומרים ללשון זכר ===== */
/* ?first=1 בכתובת: מראה את מסך הפתיחה כמו בהפעלה הראשונה, לפני שבחרו. לבדיקה בלבד, הבחירה השמורה לא נמחקת */
const savedGender = typeof location !== 'undefined' && /[?&]first=1\b/.test(location.search || '') ? '' : Store.get('gender', '');
const Gender = {
  boy: savedGender === 'boy',
  chosen: savedGender === 'boy' || savedGender === 'girl',
  // צירופים שלמים קודם (כי "את" יכולה להיות גם מילת יחס), ואחר כך מילים בודדות
  PHRASES: [
    ['עכשיו את', 'עכשיו אתה'], ['את אלופה של', 'אתה אלוף של'], ['את אלופה', 'אתה אלוף'], ['את גאונה', 'אתה גאון'], ['את יכולה', 'אתה יכול'],
    ['את בלשית אמיתית', 'אתה בלש אמיתי'], ['את מוזיקאית אמיתית', 'אתה מוזיקאי אמיתי'], ['את רופאה מצוינת', 'אתה רופא מצוין'],
    ['את השפית הכי טובה', 'אתה השף הכי טוב'], ['את במקום הראשון', 'אתה במקום הראשון'], ['את כותבת', 'אתה כותב'],
    ['את מוכרת מצוינת', 'אתה מוכר מצוין'], ['את מצחצחת אלופה', 'אתה מצחצח אלוף'], ['את טבחית מעולה', 'אתה טבח מעולה'],
    ['את חברה אמיתית', 'אתה חבר אמיתי'], ['את ילדה טובה', 'אתה ילד טוב'],
    ['מוכנה או לא, הנה אני באה', 'מוכן או לא, הנה אני בא'], ['מוכנה או לא', 'מוכן או לא'], ['שאת רוצה', 'שאתה רוצה'], ['איזו חכמה', 'איזה חכם'], ['איזו דייגת', 'איזה דייג'], ['ברוכה הבאה', 'ברוך הבא'], ['תודה דוקטורית', 'תודה דוקטור'],
    ['רופאה לחיות', 'רופא לחיות'], ['כל הכבוד, שפית', 'כל הכבוד, שף'], ['עשית המון מעשים טובים', 'עשית המון מעשים טובים']
  ],
  WORDS: {
    'בואי': 'בוא', 'לחצי': 'לחץ', 'גררי': 'גרור', 'ציירי': 'צייר', 'כתבי': 'כתוב', 'חפשי': 'חפש', 'נסי': 'נסה', 'תסתכלי': 'תסתכל',
    'קפצי': 'קפוץ', 'החזיקי': 'החזק', 'תני': 'תן', 'בחרי': 'בחר', 'נגעי': 'גע', 'עזרי': 'עזור', 'תזרקי': 'תזרוק', 'מצאי': 'מצא',
    'חברי': 'חבר', 'סעי': 'סע', 'עקפי': 'עקוף', 'פוצצי': 'פוצץ', 'חתכי': 'חתוך', 'תוציאי': 'תוציא', 'תקשיבי': 'תקשיב', 'עקבי': 'עקוב',
    'שימי': 'שים', 'שטפי': 'שטוף', 'צחצחי': 'צחצח', 'תפסי': 'תפוס', 'תעזרי': 'תעזור', 'הקשיבי': 'הקשב', 'תבחרי': 'תבחר', 'חשבי': 'חשוב',
    'תגידי': 'תגיד', 'תחבקי': 'תחבק', 'נשמי': 'נשום', 'תאכלי': 'תאכל', 'החליקי': 'החלק', 'שפית': 'שף', 'אלופה': 'אלוף', 'גאונה': 'גאון', 'מקשיבה': 'מקשיב', 'אמרי': 'אמור', 'געי': 'גע', 'דברי': 'דבר', 'שמעי': 'שמע', 'אחרייך': 'אחריך', 'ספרי': 'ספור', 'תלבישי': 'תלביש', 'בקשי': 'בקש'
  },
  re: null, pre: null,
  m(t) {
    if (!t) return t;
    // צירוף שלם בלבד, כדי ש"עכשיו את" לא יתפוס את "עכשיו אתה"
    if (!this.pre) this.pre = this.PHRASES.map(([a, b]) => [new RegExp('(^|[^א-ת])' + a.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&') + '(?=[^א-ת]|$)', 'g'), b]);
    for (const [re, b] of this.pre) t = t.replace(re, (_, p) => p + b);
    // מותר ו' בתחילת המילה ("ונגעי" ← "וגע")
    if (!this.re) this.re = new RegExp(`(^|[^א-ת])(ו?)(${Object.keys(this.WORDS).join('|')})(?=[^א-ת]|$)`, 'g');
    return t.replace(this.re, (_, pre, vav, w) => pre + vav + this.WORDS[w]);
  },
  t(s) { return this.boy ? this.m(s) : s; },
  set(boy) { this.boy = !!boy; this.chosen = true; Store.set('gender', this.boy ? 'boy' : 'girl'); if (typeof I18n !== 'undefined') I18n.touch(document.body); else this.sweep(document.body); },
  // מעבר על הטקסט שמוצג במסך – כך גם הודעות ובועות עוברות ללשון זכר בלי לגעת בכל משחק
  sweep(node) {
    if (!this.boy || !node) return;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { if (n.parentElement && n.parentElement.closest('[data-raw]')) continue; const v = this.m(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  },
  watch() {
    new MutationObserver(ms => {
      ms.forEach(m => {
        if (m.type === 'characterData') { I18n.touch(m.target.parentNode || m.target); Art.touch(m.target); }
        // קודם תרגום, שמזהה משפטים שלמים, ורק אחריו החלפת האימוג'י בציורים
        m.addedNodes.forEach(a => { I18n.touch(a.nodeType === 3 ? a.parentNode : a); Art.touch(a); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    I18n.touch(document.body); Art.touch(document.body);
  }
};

/* ===== אפקטים ===== */
const FX = {
  layer: null,
  init() { this.layer = el('div', 'fx-layer'); document.body.appendChild(this.layer); },
  confetti(x, y, n = 40) {
    if (typeof Motion !== 'undefined' && (Motion.calm || Motion.confetti(x, y, n))) return;
    const cs = ['#ff4d8d', '#ffd23f', '#3a86ff', '#2ec27e', '#9b5de5', '#ff8c1a', '#4cc9f0'];
    for (let i = 0; i < n; i++) {
      const p = el('i', 'confetti');
      p.style.cssText = `left:${x}px;top:${y}px;background:${pick(cs)};--dx:${rand(-45, 45)}vmin;--up:${rand(-40, -15)}vmin;--dy:${rand(20, 70)}vmin;--r:${rand(-720, 720)}deg;animation-duration:${rand(1.1, 1.9)}s`;
      if (Math.random() < .3) p.style.borderRadius = '50%';
      this.layer.appendChild(p); setTimeout(() => p.remove(), 2000);
    }
  },
  burst(x, y, items = ['✨', '⭐', '💖'], n = 9, size = 34) {
    const w = el('i', 'shock'); w.style.left = x + 'px'; w.style.top = y + 'px'; this.layer.appendChild(w); setTimeout(() => w.remove(), 620);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-.3, .3), d = rand(70, 150);
      const p = el('span', 'particle', pick(items));
      p.style.cssText = `left:${x}px;top:${y}px;--s:${size * rand(.7, 1.2)}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--r:${rand(-180, 180)}deg`;
      this.layer.appendChild(p); setTimeout(() => p.remove(), 1100);
    }
  },
  text(x, y, t, c) {
    const p = el('div', 'ftext', t); p.style.left = x + 'px'; p.style.top = y + 'px'; if (c) p.style.setProperty('--c', c);
    this.layer.appendChild(p); setTimeout(() => p.remove(), 1400);
  },
  rain(items, n = 30, dur = 3) {
    for (let i = 0; i < n; i++) {
      const p = el('span', 'rainfx', pick(items));
      p.style.cssText = `left:${rand(0, 100)}vw;--s:${rand(22, 48)}px;--r:${rand(-360, 360)}deg;animation-duration:${rand(dur * .6, dur * 1.2)}s;animation-delay:${rand(0, dur * .5)}s`;
      this.layer.appendChild(p); setTimeout(() => p.remove(), dur * 1900);
    }
  }
};

/* ===== כוכבים (נשמרים במכשיר) ===== */
const Stars = {
  n: Store.get('stars', 0),
  recount() {
    const all = Store.get('levels', {});
    let total = 0;
    for (const id in all) { const st = all[id].stars || []; for (const v of st) total += (v || 0); }
    this.n = total;
    Store.set('stars', this.n);
  },
  render() { $$('#mstars b,#gstars b').forEach(b => b.textContent = this.n); },
  add(x, y, k = 1) {
    if (k <= 0) return;
    const target = $('#game').classList.contains('on') ? $('#gstars') : $('#mstars');
    const curId = (typeof App !== 'undefined' && App.cur) ? App.cur.id : null;
    for (let i = 0; i < k; i++) {
      setTimeout(() => {
        const s = el('span', 'flystar', '⭐'); s.style.left = x + 'px'; s.style.top = y + 'px'; FX.layer.appendChild(s);
        const c = center(target), dx = c.x - x, dy = c.y - y, at = (px, py, z, r) => `translate(calc(-50% + ${px}px),calc(-50% + ${py}px)) scale(${z}) rotate(${r}deg)`;
        // קפיצה למעלה, רגע של זוהר, ואז קשת אל מונה הכוכבים
        if (typeof Motion !== 'undefined') Motion.run(s, [
          { transform: at(0, 0, .2, -40), easing: 'cubic-bezier(.2,1.5,.4,1)' }, { transform: at(0, -46, 1.7, 0), offset: .34, easing: 'cubic-bezier(.5,0,.8,.5)' },
          { transform: at(dx * .5 - 30, dy * .42 - 60, 1.25, 180), offset: .7, easing: 'cubic-bezier(.3,.3,.8,1)' }, { transform: at(dx, dy, .5, 360) }], { duration: 820, fill: 'forwards' });
        setTimeout(() => {
          s.remove(); this.recount(); this.render();
          if (curId) {
            const p = Store.get('progress', {});
            p[curId] = (p[curId] || 0) + 1;
            Store.set('progress', p);
          }
          target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); Sound.coin();
        }, 820);
      }, i * 180);
    }
  }
};

/* ===== גרירה עם אצבע/עכבר ===== */
function draggable(node, { onDrop, onTap, onStart } = {}) {
  let sx = 0, sy = 0, id = null, moved = false;
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', e => {
    if (id !== null || node.dataset.locked) return;
    id = e.pointerId; try { node.setPointerCapture(id); } catch (_) {}
    sx = e.clientX; sy = e.clientY; moved = false;
    node.style.animation = 'none'; node.style.transition = 'none'; node.classList.add('dragging');
    Sound.tap(); onStart && onStart(node);
  });
  node.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) > 10) moved = true;
    node.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`;
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null; node.classList.remove('dragging');
    if (!moved && onTap) { node.style.transform = ''; node.style.animation = ''; onTap(node); return; }
    const ok = onDrop ? onDrop(e.clientX, e.clientY, node) : false;
    if (!ok) { node.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)'; node.style.transform = ''; node.style.animation = ''; }
  };
  const cancel = e => {
    if (e.pointerId !== id) return;
    id = null; node.classList.remove('dragging');
    node.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)'; node.style.transform = ''; node.style.animation = '';
  };
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', cancel);
}

/* ===== "מרחב" של משחק: טיימרים שנעצרים ביציאה ===== */
function makeScope() {
  const s = { alive: true, paused: false, hold: [], timers: new Set(), cleanups: [], raf: 0 };
  s.later = (fn, ms) => {
    const t = setTimeout(() => {
      s.timers.delete(t);
      if (!s.alive) return;
      if (s.paused) { s.hold.push(fn); return; }
      fn();
    }, ms);
    s.timers.add(t); return t;
  };
  s.every = (fn, ms) => { const t = setInterval(() => { if (s.alive && !s.paused) fn(); }, ms); s.timers.add(t); return t; };
  s.wait = ms => new Promise(r => s.later(r, ms));
  s.onFrame = fn => {
    let last = performance.now();
    const loop = now => {
      if (!s.alive) return;
      if (s.paused) { last = now; s.raf = requestAnimationFrame(loop); return; }
      // הזמן של הפריים הראשון יכול להיות מעט לפני הרגע שבו ביקשנו אותו: זמן שלילי שבר ציורים והקפיא את המשחק
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
      s.raf = requestAnimationFrame(loop); fn(dt, now);
    };
    s.raf = requestAnimationFrame(loop);
  };
  s.on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); s.cleanups.push(() => t.removeEventListener(ev, fn, opt)); };
  s.dispose = () => {
    s.alive = false; s.hold = []; s.timers.forEach(t => { clearTimeout(t); clearInterval(t); }); cancelAnimationFrame(s.raf);
    s.cleanups.forEach(f => f()); try { Voice.stop(); } catch (e) {}
  };
  return s;
}

/* ===== מסך "כל הכבוד" ===== */
function celebrate({ emoji = '🏆', title = 'כל הכבוד!', say, stars = 3, again, autoAdvance = true, color = '#ffd23f', slot = null } = {}) {
  if (App.overlay && App.overlay.isConnected && App.overlay.classList.contains('celebrate')) return;
  const o = el('div', 'celebrate');
  o.style.setProperty('--c', color);
  const shown = typeof I18n !== 'undefined' ? I18n.t(title) : title;
  // slot: במשחק בלי מסך שלבים (דפי צביעה) הכוכבים נשמרים לפי הפריט שנגמר
  const g = App.cur, lv = slot != null ? slot : App.level, staged = !!(g && g.levels && g.levels.length);
  let next = null;
  let prevBest = 0;
  if (g && lv != null && (staged || slot != null) && typeof Levels !== 'undefined') {
    prevBest = Levels.read(g.id).stars[lv] || 0;
    Levels.complete(g.id, lv, stars);
    if (staged && autoAdvance && lv + 1 < g.levels.length && Levels.unlocked(g, lv + 1) && !Levels.paid(g, lv + 1)) next = lv + 1;
  }
  const delta = Math.max(0, Math.min(3, stars) - prevBest);
  const last = staged && (lv == null || lv + 1 >= g.levels.length);
  if (last) o.classList.add('finale');
  const backLabel = typeof I18n !== 'undefined' ? I18n.t('לשלבים') : 'לשלבים';
  const againLabel = typeof I18n !== 'undefined' ? I18n.t('שוב') : 'שוב';
  const nextLabel = typeof I18n !== 'undefined' ? I18n.t('הבא') : 'הבא';
  const heroKid = (typeof Life !== 'undefined') ? `<div class="ce-kid">${Life.kid({ pose: 'cheer', wear: '' })}</div>` : '';
  let btns = staged ? `<button class="tostages" aria-label="${backLabel}">🗺️</button>` : '<button class="tostages" aria-label="חזרה">🏠</button>';
  if (again) btns += `<button class="ce-again" aria-label="${againLabel}">🔁</button>`;
  if (next != null) btns += `<button class="ce-next" aria-label="${nextLabel}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15,9 L39,24 L15,39Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg></button>`;
  o.innerHTML = `<div class="ce-hero">${heroKid}<div class="ce">${emoji}</div></div><h2>${shown}</h2>
    <div class="cstars">${Array.from({ length: Math.min(3, stars) }, (_, i) => `<span style="--i:${i}">⭐</span>`).join('')}</div>
    <div class="ce-btns">${btns}</div>`;
  document.body.appendChild(o);
  Sound.tada(); Voice.say(say || title);
  FX.confetti(innerWidth / 2, innerHeight * .35, last ? 120 : 70);
  setTimeout(() => FX.confetti(innerWidth * .2, innerHeight * .3, 40), 400);
  if (delta > 0) setTimeout(() => { const c = center($('.cstars', o)); if (c) Stars.add(c.x, c.y, delta); }, 700);
  const dismiss = () => { if (!o.isConnected) return; o.remove(); if (App.overlay === o) App.overlay = null; };
  const goNext = () => { dismiss(); if (next != null) App.play(g, next); else if (staged) App.open(g); else App.menu(); };
  $('.tostages', o).onclick = () => { Sound.tap(); dismiss(); if (staged) App.open(g); else App.menu(); };
  const againBtn = $('.ce-again', o);
  if (againBtn) againBtn.onclick = () => { Sound.tap(); dismiss(); again(); };
  const nextBtn = $('.ce-next', o);
  if (nextBtn) nextBtn.onclick = () => { Sound.tap(); goNext(); };
  if (!again && !nextBtn) o._timer = setTimeout(goNext, 2600);
  App.overlay = o;
}

/* ===== רישום משחקים ===== */
const GAMES = [];
function registerGame(g) { GAMES.push(g); }
/* כל המשפטים שהמשחקים אומרים – מהרשימה הזו מקליטים את קטעי הקול (tools/make-voice.mjs) */
/* מאגר מחמאות משותף – כדי שהעידוד יישמע מגוון */
const PRAISE = ['כל הכבוד!', 'מעולה!', 'איזה יופי!', 'וואו!', 'את אלופה!', 'מדהים!', 'יופי של עבודה!', 'נהדר!', 'ממש טוב!', 'את גאונה!', 'איזו חכמה!', 'בדיוק ככה!'];
const TRY_AGAIN = ['כמעט! נסי שוב', 'לא נורא, ננסה שוב', 'נסי עוד פעם, את יכולה!'];
let lastPraise = '';
function praise(x, y, extra) {
  let p; do { p = pick(PRAISE); } while (p === lastPraise); lastPraise = p;
  Voice.say(extra ? [p].concat(extra) : p);
  if (x != null) { FX.burst(x, y, ['⭐', '✨', '💖'], 9, 32); FX.text(x, y - 40, typeof I18n !== 'undefined' ? I18n.t(p) : p, pick(['#ff4d8d', '#9b5de5', '#2ec27e', '#ff8c1a'])); }
  return p;
}
function gameInput(container, label, defaultVal, cb) {
  const overlay = el('div', 'gi-overlay');
  overlay.innerHTML = `<div class="gi-box"><h3>${label}</h3><input class="gi-inp" type="text" dir="auto" autocomplete="off" maxlength="20"><div class="gi-btns"><button class="gi-ok">✅</button><button class="gi-no">❌</button></div></div>`;
  container.appendChild(overlay);
  const inp = $('.gi-inp', overlay);
  inp.value = defaultVal || '';
  requestAnimationFrame(() => inp.focus());
  const close = () => overlay.remove();
  const submit = () => { const v = inp.value.trim(); close(); if (v) cb(v); };
  $('.gi-ok', overlay).onclick = submit;
  $('.gi-no', overlay).onclick = close;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') close(); });
}
const CORE_LINES = ['בואי נשחק!', ...PRAISE, ...TRY_AGAIN];
function allLines() {
  const out = new Set();
  CORE_LINES.concat(...GAMES.map(g => [g.say || g.name].concat(typeof g.lines === 'function' ? g.lines() : (g.lines || []))))
    .forEach(t => { const k = Voice.key(t); if (k) out.add(k); });
  return [...out];
}
