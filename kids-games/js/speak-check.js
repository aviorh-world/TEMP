'use strict';
/* בדיקה אם הילד אמר את המילה. רק Web Speech API של הדפדפן.
   אין שליחה לשרת שלנו. אם אין זיהוי, המשחק עובר להקלטה ולהמשך. */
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

  /* זיהוי דיבור רק כשהוא רץ במכשיר עצמו (processLocally). זיהוי שנשלח לשרת לא בשימוש בכלל,
     כדי שהקול של הילד או הילדה לא יוצא מהמכשיר. בלי זיהוי מקומי המשחק עובר להקלטה ושמיעה חוזרת. */
  function local(Ctor) {
    return typeof Ctor === 'function' && !!Ctor.prototype && 'processLocally' in Ctor.prototype;
  }
  function available() {
    return local(root.SpeechRecognition || root.webkitSpeechRecognition);
  }

  function blocked(code) {
    return /^(not-allowed|service-not-allowed|audio-capture|language-not-supported|network|timeout|Unavailable)$/i.test(code || '');
  }

  function errorNamed(code) {
    const err = new Error(code || 'recognition');
    err.name = code || 'Unavailable';
    return err;
  }

  /* מתחילים זיהוי. lang הוא שפת המילה (en-US כשלומדים אנגלית).
     מחזיר פונקציית עצירה. onMatch / onMiss / onUnavailable נקראים פעם אחת. */
  function listen(opts) {
    opts = opts || {};
    const onStart = opts.onStart || function () {};
    const onMatch = opts.onMatch || function () {};
    const onMiss = opts.onMiss || function () {};
    const onUnavailable = opts.onUnavailable || function () {};
    const Ctor = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!local(Ctor)) {
      onUnavailable(errorNamed('Unavailable'));
      return function () {};
    }
    // לפני הפעם הראשונה: ההסבר להורים (אם יש). אם ההורה בחר בלי מיקרופון, ממשיכים בלי
    const MC = root.MicCapture;
    if (MC && MC.parentNote && !opts._parentOk) {
      let inner = null, gone = false;
      const cancel = MC.parentNote(() => { if (!gone) inner = listen(Object.assign({}, opts, { _parentOk: true })); },
        () => { if (!gone) onUnavailable(errorNamed('not-allowed')); });
      return function () { gone = true; cancel(); if (inner) inner(); };
    }
    let rec;
    try { rec = new Ctor(); }
    catch (e) { onUnavailable(e); return function () {}; }
    let settled = false, alts = [], timer = 0, safety = 0;
    const halt = () => {
      clearTimeout(timer);
      clearTimeout(safety);
      try {
        rec.onstart = rec.onresult = rec.onerror = rec.onend = null;
        rec.abort();
      } catch (e) {}
    };
    const finish = (kind, err) => {
      if (settled) return;
      settled = true;
      halt();
      if (kind === 'match') onMatch(alts.slice());
      else if (kind === 'unavailable') onUnavailable(err || errorNamed('Unavailable'));
      else onMiss(alts.slice());
    };
    const judge = () => finish(matches(alts, opts.target, opts.blockers) ? 'match' : 'miss');
    rec.lang = opts.lang || 'en-US';
    rec.processLocally = true;  // רק במכשיר. אם חבילת השפה לא מותקנת מגיעה שגיאה, ועוברים להקלטה
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = true;
    rec.onstart = () => {
      clearTimeout(safety);
      timer = setTimeout(judge, 9000);
      onStart();
    };
    rec.onresult = ev => {
      let final = false;
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        for (let j = 0; j < res.length; j++) if (res[j] && res[j].transcript) alts.push(res[j].transcript);
        if (res.isFinal) final = true;
      }
      if (final) judge();
    };
    rec.onerror = ev => {
      if (settled) return;
      const code = (ev && ev.error) || '';
      if (code === 'aborted') return;
      if (blocked(code)) finish('unavailable', errorNamed(code));
      else finish('miss');
    };
    rec.onend = () => { if (!settled) judge(); };
    safety = setTimeout(() => finish('unavailable', errorNamed('timeout')), 15000);
    try { rec.start(); }
    catch (e) { finish('unavailable', e); return function () {}; }
    return () => { if (!settled) { settled = true; halt(); } };
  }

  root.SpeakCheck = { fold, matches, available, blocked, listen };
})(typeof globalThis !== 'undefined' ? globalThis : window);
