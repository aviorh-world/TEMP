'use strict';
/* בדיקה אם הילד או הילדה אמרו את המילה. הזיהוי רק במכשיר עצמו (ראו למטה).
   אם אין זיהוי במכשיר, המשחק משמיע את ההקלטה ומחמיא, בלי לשפוט. */
(function (root) {
  const STOP = new Set(['a', 'an', 'the', 'el', 'la', 'los', 'las', 'un', 'una', 'i', 'me', 'my', 'yo', 'es', 'um', 'uh', 'eh']);
  /* טעויות שכיחות של מנוע דיבור ושל ילדים. המפתח הוא המילה אחרי קיפול. */
  const ALIASES = {
    cat: ['kat', 'cats', 'kitty', 'kitten', 'cut'],
    dog: ['dogs', 'doggie', 'doggy', 'puppy', 'dock', 'dug'],
    rabbit: ['rabit', 'rabbits', 'wabbit', 'bunny'],
    bird: ['birds', 'burd', 'birdie', 'bert'],
    fish: ['fishes', 'fishy', 'fiss'],
    lion: ['lions', 'line', 'lyon', 'lyin'],
    apple: ['apples', 'aple', 'appel'],
    banana: ['bananas', 'bananna', 'nana'],
    pizza: ['piza', 'peetza', 'pissa'],
    icecream: ['ice cream', 'i scream', 'ice scream', 'nice cream', 'icecreem'],
    'ice cream': ['icecream', 'i scream', 'ice scream', 'nice cream', 'icecreem'],
    water: ['watter', 'wader', 'wata'],
    bread: ['bred'],
    red: ['read', 'redd'],
    blue: ['blew', 'blu'],
    yellow: ['yello', 'yelow', 'yelo'],
    green: ['grean', 'gren'],
    pink: ['pinc'],
    orange: ['orenge', 'ornage'],
    mom: ['mum', 'mommy', 'mummy', 'mama', 'ma'],
    dad: ['daddy', 'dada', 'papa'],
    hand: ['hands', 'han'],
    ball: ['bal', 'bawl', 'balls'],
    car: ['kar', 'cars', 'carr'],
    book: ['buk', 'books', 'bock'],
    gato: ['gatos', 'gata'],
    perro: ['pero', 'perros', 'perra'],
    conejo: ['conexo', 'coneo', 'conejos'],
    pajaro: ['pajaros', 'paxaro', 'pajaro'],
    pez: ['pes', 'peces'],
    leon: ['leones', 'leon'],
    manzana: ['mansana', 'manzanas'],
    platano: ['platano', 'banana', 'banano'],
    helado: ['elado', 'jelado', 'gelado'],
    agua: ['awa', 'agwa'],
    pan: ['pam'],
    rojo: ['roho', 'rojos'],
    azul: ['asul'],
    amarillo: ['amarilo', 'amario', 'amariyo'],
    verde: ['berde'],
    rosa: ['rossa'],
    naranja: ['naraja', 'naranga'],
    mama: ['mami', 'mama'],
    papa: ['papi', 'papa'],
    mano: ['manos'],
    pelota: ['pelotas'],
    coche: ['coches', 'auto'],
    libro: ['libros', 'livro']
  };

  function fold(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ñ/g, 'n')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a) return b.length;
    if (!b) return a.length;
    let prev = new Array(b.length + 1);
    let cur = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      cur[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      const swap = prev; prev = cur; cur = swap;
    }
    return prev[b.length];
  }

  function formsOf(goal) {
    const flat = goal.replace(/ /g, '');
    const extra = []
      .concat(ALIASES[goal] || [], ALIASES[flat] || [])
      .map(fold);
    return new Set([goal, flat].concat(extra));
  }

  function fuzzy(heard, goal, blockers) {
    if (!heard || !goal || heard === goal) return heard === goal;
    if (blockers.has(heard)) return false;
    if (heard[0] !== goal[0]) return false;
    const n = Math.max(heard.length, goal.length);
    if (n < 3) return false;
    const lim = n <= 5 ? 1 : 2;
    if (Math.abs(heard.length - goal.length) > lim) return false;
    return levenshtein(heard, goal) <= lim;
  }

  function matchesOne(transcript, target, blockers) {
    const goal = fold(target);
    const heard = fold(transcript);
    if (!goal || !heard) return false;
    const forms = formsOf(goal);
    const heardFlat = heard.replace(/ /g, '');
    if (forms.has(heard) || forms.has(heardFlat)) return true;
    const tokens = heard.split(' ').filter(Boolean);
    const goalTokens = goal.split(' ').filter(Boolean);
    if (goalTokens.every(t => tokens.some(h => h === t || forms.has(h)))) return true;
    if (goalTokens.length === 1) {
      const g = goalTokens[0];
      if (tokens.some(t => t === g || t === g + 's' || t === g + 'es' || forms.has(t))) return true;
    }
    // חלק מהמילה (ילדים קטנים): "בנאנ" ל-banana, "אפל" ל-apple. רק במילה ארוכה, ומחצית ממנה לפחות
    if (goalTokens.length === 1 && goal.length >= 5 && tokens.some(t => t.length >= 3 && t.length * 2 >= goal.length && goal.startsWith(t) && !blockers.has(t))) return true;
    const content = tokens.filter(t => !STOP.has(t));
    const use = content.length ? content : tokens;
    if (use.length > 3) return false;
    const blob = use.join('');
    const goalFlat = goal.replace(/ /g, '');
    if (fuzzy(blob, goalFlat, blockers) || forms.has(blob)) return true;
    if (goalTokens.length === 1 && use.some(t => fuzzy(t, goalFlat, blockers))) return true;
    if (goalTokens.length > 1 && goalTokens.every(t => use.some(h => h === t || fuzzy(h, t, blockers)))) return true;
    return false;
  }

  function blockerSet(target, blockers) {
    const goal = fold(target);
    const set = new Set();
    (blockers || []).forEach(w => {
      const f = fold(w);
      if (!f || f === goal) return;
      set.add(f);
      set.add(f.replace(/ /g, ''));
    });
    return set;
  }

  function matches(transcripts, target, blockers) {
    const set = blockerSet(target, blockers);
    const list = [].concat(transcripts || []);
    return list.some(t => matchesOne(t, target, set));
  }

  /* זיהוי מילה רק במכשיר עצמו. קול הילד או הילדה לא יוצא מהמכשיר אף פעם.
     באפליקציה (אנדרואיד 13 ומעלה): מזהה הדיבור של המכשיר במצב "רק במכשיר" (createOnDeviceSpeechRecognizer),
       ומקבל את ההקלטה עצמה אחרי שהיא נגמרה. רק אם חבילת השפה כבר מותקנת במכשיר.
     בדפדפן: Web Speech API עם processLocally, רק כשהדפדפן אומר שהזיהוי המקומי לשפה הזו מוכן.
     אחרת: אין זיהוי. המשחק משמיע את ההקלטה ומחמיא, בלי לשפוט נכון או לא נכון. */
  function local(Ctor) {
    return typeof Ctor === 'function' && !!Ctor.prototype && 'processLocally' in Ctor.prototype;
  }
  function webCtor() { return root.SpeechRecognition || root.webkitSpeechRecognition; }
  function nativeApp() {
    const C = root.Capacitor;
    try { return !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) { return false; }
  }
  function available() {
    if (nativeApp()) return !!root.NativeSpeech;
    return local(webCtor());
  }

  const ready = {};      // lang -> 'native' | 'web' | null
  let webBroken = false; // אחרי שגיאה של הזיהוי המקומי בדפדפן לא מנסים שוב באותה הפעלה

  function withTimeout(p, ms, fallback) {
    return new Promise(res => {
      let done = false;
      const t = setTimeout(() => { if (!done) { done = true; res(fallback); } }, ms);
      Promise.resolve(p).then(v => { if (!done) { done = true; clearTimeout(t); res(v); } },
        () => { if (!done) { done = true; clearTimeout(t); res(fallback); } });
    });
  }

  /* בודקים פעם אחת לכל שפה איזה זיהוי מקומי יש. מחזיר Promise של 'native' | 'web' | null */
  function prepare(lang) {
    lang = lang || 'en-US';
    if (lang in ready) return Promise.resolve(ready[lang]);
    let job;
    if (nativeApp()) {
      // באפליקציה לא משתמשים בזיהוי של ה-WebView: באנדרואיד הוא לא עובד או שולח לשרת
      const N = root.NativeSpeech;
      job = !N || typeof N.available !== 'function' ? Promise.resolve(null)
        : withTimeout(N.available({ lang }), 4000, null).then(r => r && r.available ? 'native' : null);
    } else {
      const C = webCtor();
      if (!local(C)) job = Promise.resolve(null);
      else if (typeof C.available === 'function') {
        job = withTimeout(C.available({ langs: [lang], processLocally: true }), 4000, 'unavailable').then(st => st === 'available' ? 'web' : null);
      } else if (typeof C.availableOnDevice === 'function') {
        job = withTimeout(C.availableOnDevice(lang), 4000, 'unavailable').then(st => st === 'available' ? 'web' : null);
      } else job = Promise.resolve('web'); // דפדפן בלי בדיקה: מנסים, ובשגיאה מוותרים
    }
    return job.then(kind => { ready[lang] = kind || null; return ready[lang]; }, () => { ready[lang] = null; return null; });
  }
  function kindFor(lang) {
    const k = ready[lang || 'en-US'];
    if (k === 'web' && webBroken) return null;
    return k || null;
  }

  function blocked(code) {
    return /^(not-allowed|service-not-allowed|audio-capture|language-not-supported|network|timeout|Unavailable)$/i.test(code || '');
  }

  function judge(alts, target, blockers) {
    const list = (alts || []).filter(t => fold(t));
    if (!list.length) return 'unknown';
    return matches(list, target, blockers) ? 'match' : 'miss';
  }

  /* "אוזן" לניסיון אחד. start() כשההקלטה מתחילה, finish(blob, cb) כשהיא נגמרה.
     cb מקבל match / miss / unknown. unknown = לא יודעים (אז מחמיאים). */
  function ear(opts) {
    opts = opts || {};
    const lang = opts.lang || 'en-US';
    const kind = kindFor(lang);
    if (kind === 'web') return webEar(opts, lang);
    if (kind === 'native') return nativeEar(opts, lang);
    return null;
  }

  function webEar(opts, lang) {
    const Ctor = webCtor();
    let rec = null, alts = [], ended = false, waiting = null, failed = false;
    const settle = () => {
      if (!waiting) return;
      const cb = waiting; waiting = null;
      cb(failed ? 'unknown' : judge(alts, opts.target, opts.blockers));
    };
    return {
      start() {
        try {
          rec = new Ctor();
          rec.lang = lang;
          rec.processLocally = true; // רק במכשיר
          rec.interimResults = false;
          rec.maxAlternatives = 5;
          rec.continuous = true;
          rec.onresult = ev => {
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              const res = ev.results[i];
              for (let j = 0; j < res.length; j++) if (res[j] && res[j].transcript) alts.push(res[j].transcript);
            }
          };
          rec.onerror = ev => {
            const code = (ev && ev.error) || '';
            if (code === 'no-speech' || code === 'aborted') return;
            failed = true;
            if (blocked(code)) webBroken = true;
          };
          rec.onend = () => { ended = true; settle(); };
          rec.start();
        } catch (e) { failed = true; webBroken = true; ended = true; }
      },
      finish(blob, cb) {
        waiting = cb;
        if (ended || !rec) { settle(); return; }
        try { rec.stop(); } catch (e) { ended = true; settle(); return; }
        setTimeout(settle, 2500); // אם onend לא הגיע
      },
      cancel() {
        waiting = null;
        if (rec) { try { rec.onresult = rec.onerror = rec.onend = null; rec.abort(); } catch (e) {} }
      }
    };
  }

  function nativeEar(opts, lang) {
    let cancelled = false;
    return {
      start() {},
      finish(blob, cb) {
        toPcm16(blob, 16000).then(pcm => {
          if (cancelled) return null;
          if (!pcm) return { results: [] };
          return withTimeout(root.NativeSpeech.recognize({ pcm, sampleRate: 16000, lang }), 9000, { results: [], error: 'timeout' });
        }).then(r => {
          if (cancelled || !r) return;
          cb(r.error && !(r.results && r.results.length) ? 'unknown' : judge(r.results, opts.target, opts.blockers));
        }, () => { if (!cancelled) cb('unknown'); });
      },
      cancel() { cancelled = true; }
    };
  }

  /* ההקלטה (webm/mp4) → PCM 16 ביט, מונו, 16kHz, בבסיס 64. הכול במכשיר. */
  function toPcm16(blob, rate) {
    const AC = root.AudioContext || root.webkitAudioContext;
    const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!blob || !AC || !OAC || typeof blob.arrayBuffer !== 'function') return Promise.resolve(null);
    return blob.arrayBuffer().then(buf => new Promise((res, rej) => {
      const ac = new AC();
      const close = () => { try { const c = ac.close(); if (c && c.catch) c.catch(() => {}); } catch (e) {} };
      const ok = audio => { close(); res(audio); }, bad = e => { close(); rej(e); };
      try { const p = ac.decodeAudioData(buf, ok, bad); if (p && p.then) p.then(ok, bad); } catch (e) { bad(e); }
    })).then(audio => {
      const len = Math.max(1, Math.ceil(audio.duration * rate));
      const off = new OAC(1, len, rate);
      const src = off.createBufferSource();
      src.buffer = audio; src.connect(off.destination); src.start(0);
      return off.startRendering();
    }).then(out => pcmBase64(out.getChannelData(0), Math.round(rate * .3)), () => null);
  }
  function pcmBase64(f32, padSamples) {
    const n = f32.length + (padSamples || 0);
    const bytes = new Uint8Array(n * 2);
    for (let i = 0; i < f32.length; i++) {
      const v = Math.max(-1, Math.min(1, f32[i]));
      const x = v < 0 ? v * 32768 : v * 32767;
      const y = x | 0;
      bytes[i * 2] = y & 255; bytes[i * 2 + 1] = (y >> 8) & 255;
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    return typeof btoa === 'function' ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64');
  }

  root.SpeakCheck = { fold, matches, available, blocked, prepare, kindFor, ear, judge, pcmBase64, _reset() { Object.keys(ready).forEach(k => delete ready[k]); webBroken = false; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SpeakCheck;
})(typeof globalThis !== 'undefined' ? globalThis : window);
