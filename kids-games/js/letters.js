'use strict';
/* ✏️ אותיות ומילים – ינשוף מדבר, מראה אות או מילה מקווקוות, והילדה מציירת עליה עם האצבע */
const LT = (() => {
  // [אות, שם האות (בלי ניקוד – כך הוא מוקלט), שם להצגה, מילה, אימוג׳י]
  const L = [
    ['א', 'אלף', 'אָלֶף', 'אריה', '🦁'], ['ב', 'בית', 'בֵּית', 'בננה', '🍌'], ['ג', 'גימל', 'גִּימֶל', 'גמל', '🐫'], ['ד', 'דלת', 'דָּלֶת', 'דג', '🐟'],
    ['ה', 'הא', 'הֵא', 'הר', '⛰️'], ['ו', 'וו', 'וָו', 'ורד', '🌹'], ['ז', 'זין', 'זַיִן', 'זברה', '🦓'], ['ח', 'חית', 'חֵית', 'חתול', '🐱'],
    ['ט', 'טית', 'טֵית', 'טלפון', '📱'], ['י', 'יוד', 'יוּד', 'יד', '✋'], ['כ', 'כף', 'כָּף', 'כדור', '⚽'], ['ל', 'למד', 'לָמֶד', 'לב', '❤️'],
    ['מ', 'מם', 'מֵם', 'מטריה', '☂️'], ['נ', 'נון', 'נוּן', 'נר', '🕯️'], ['ס', 'סמך', 'סָמֶךְ', 'סוס', '🐴'], ['ע', 'עין', 'עַיִן', 'עוגה', '🎂'],
    ['פ', 'פא', 'פֵּא', 'פרפר', '🦋'], ['צ', 'צדי', 'צָדִי', 'צב', '🐢'], ['ק', 'קוף', 'קוֹף', 'קוף', '🐒'], ['ר', 'ריש', 'רֵישׁ', 'רכבת', '🚂'],
    ['ש', 'שין', 'שִׁין', 'שמש', '☀️'], ['ת', 'תו', 'תָּו', 'תפוח', '🍎']
  ];
  const FINAL = { 'ך': ['כף סופית', 'כָּף סוֹפִית'], 'ם': ['מם סופית', 'מֵם סוֹפִית'], 'ן': ['נון סופית', 'נוּן סוֹפִית'], 'ף': ['פא סופית', 'פֵּא סוֹפִית'], 'ץ': ['צדי סופית', 'צָדִי סוֹפִית'] };
  // 10 מילים נפוצות עם איור
  const WORDS = [['בלון', '🎈'], ['אבא', '👨'], ['אמא', '👩'], ['שלום', '👋'], ['בית', '🏠'], ['כלב', '🐶'], ['חתול', '🐱'], ['שמש', '☀️'], ['פרח', '🌸'], ['אוטו', '🚗']];
  const EN_L = [['A', 'A', 'A', 'apple', '🍎'], ['B', 'B', 'B', 'ball', '🎈'], ['C', 'C', 'C', 'cat', '🐱'], ['D', 'D', 'D', 'dog', '🐶'], ['E', 'E', 'E', 'egg', '🥚'], ['F', 'F', 'F', 'fish', '🐟'], ['G', 'G', 'G', 'goat', '🐐'], ['H', 'H', 'H', 'hat', '🎩'], ['I', 'I', 'I', 'ice', '🍦'], ['J', 'J', 'J', 'jam', '🍓'], ['K', 'K', 'K', 'kite', '🪁'], ['L', 'L', 'L', 'lion', '🦁'], ['M', 'M', 'M', 'moon', '🌙'], ['N', 'N', 'N', 'nest', '🪺'], ['O', 'O', 'O', 'orange', '🍊'], ['P', 'P', 'P', 'pig', '🐷'], ['Q', 'Q', 'Q', 'queen', '👑'], ['R', 'R', 'R', 'rain', '🌧️'], ['S', 'S', 'S', 'sun', '☀️'], ['T', 'T', 'T', 'tree', '🌳'], ['U', 'U', 'U', 'umbrella', '☂️'], ['V', 'V', 'V', 'van', '🚐'], ['W', 'W', 'W', 'water', '💧'], ['X', 'X', 'X', 'fox', '🦊'], ['Y', 'Y', 'Y', 'yo-yo', '🪀'], ['Z', 'Z', 'Z', 'zoo', '🦁']];
  const ES_L = [['A', 'A', 'A', 'árbol', '🌳'], ['B', 'B', 'B', 'barco', '⛵'], ['C', 'C', 'C', 'casa', '🏠'], ['D', 'D', 'D', 'dedo', '👆'], ['E', 'E', 'E', 'estrella', '⭐'], ['F', 'F', 'F', 'flor', '🌸'], ['G', 'G', 'G', 'gato', '🐱'], ['H', 'H', 'H', 'hoja', '🍃'], ['I', 'I', 'I', 'isla', '🏝️'], ['J', 'J', 'J', 'jugo', '🧃'], ['K', 'K', 'K', 'koala', '🐨'], ['L', 'L', 'L', 'luna', '🌙'], ['M', 'M', 'M', 'mamá', '👩'], ['N', 'N', 'N', 'nube', '☁️'], ['Ñ', 'Ñ', 'Ñ', 'ñandú', '🐦'], ['O', 'O', 'O', 'oso', '🐻'], ['P', 'P', 'P', 'perro', '🐶'], ['Q', 'Q', 'Q', 'queso', '🧀'], ['R', 'R', 'R', 'rana', '🐸'], ['S', 'S', 'S', 'sol', '☀️'], ['T', 'T', 'T', 'taza', '☕'], ['U', 'U', 'U', 'uva', '🍇'], ['V', 'V', 'V', 'vaca', '🐄'], ['W', 'W', 'W', 'waffle', '🧇'], ['X', 'X', 'X', 'xilófono', '🎵'], ['Y', 'Y', 'Y', 'yoyó', '🪀'], ['Z', 'Z', 'Z', 'zapato', '👟']];
  const EN_W = [['sun', '☀️'], ['mom', '👩'], ['dad', '👨'], ['dog', '🐶'], ['cat', '🐱'], ['ball', '🎈'], ['home', '🏠'], ['car', '🚗'], ['fish', '🐟'], ['star', '⭐']];
  const ES_W = [['sol', '☀️'], ['mamá', '👩'], ['papá', '👨'], ['perro', '🐶'], ['gato', '🐱'], ['globo', '🎈'], ['casa', '🏠'], ['auto', '🚗'], ['flor', '🌸'], ['hola', '👋']];
  function pack() {
    const lang = typeof I18n !== 'undefined' ? I18n.lang : 'he';
    if (lang === 'en') return { L: EN_L, FINAL: {}, WORDS: EN_W, mark: 'Ab' };
    if (lang === 'es') return { L: ES_L, FINAL: {}, WORDS: ES_W, mark: 'Ab' };
    return { L, FINAL, WORDS, mark: 'אב' };
  }
  const PRAISE = ['כל הכבוד!', 'וואו! מושלם!', 'איזה יופי!', 'מעולה!'];
  const HALF = ['יופי! ממשיכים', 'כמעט!', 'ממש טוב!'];
  /* משפטי "השם שלי" בלי השם עצמו. כל ילד וילדה מקבלים אותם; השם מופיע בכתב על המסך. */
  const NAME_LINES = { start: 'בואי נכתוב את השם שלך!', all: 'ועכשיו כל השם, במסך אחד!', solo: 'ועכשיו לבד! את יכולה!', win: 'וואו! כתבת את השם שלך לבד!' };
  function lines() {
    const out = ['מה נלמד היום?', 'מצאי את', 'איזו מילה נכתוב?', 'ציירי אותה עם האצבע', 'ציירי על הקווים עם האצבע', 'עוד פעם! הפעם הקווים קצת יותר חלשים',
      'עוד פעם! הקווים כמעט נעלמו', 'אופס, נסי לצייר רק על האות', 'אופס, ננסה שוב', 'למדת אותיות!', 'בואי נכתוב את המילה', 'כתבת', 'עוד מילה!', ...PRAISE, ...HALF, ...Object.values(NAME_LINES)];
    const names = L.map(x => x[1]).concat(Object.values(FINAL).map(x => x[0]));
    L.forEach(([, n, , w]) => out.push(`זו האות ${n}`, `${n} כמו ${w}`));
    names.forEach(n => out.push(`האות ${n}`, `עכשיו האות ${n}`));
    WORDS.forEach(([w]) => out.push(`בואי נכתוב ${w}`, w, `כתבת ${w}!`));
    // מילות הדוגמה של האותיות (letter-words.js) נכתבות גם הן במשחק המילים
    if (typeof LETTER_WORDS !== 'undefined' && LETTER_WORDS.he) Object.values(LETTER_WORDS.he).forEach(ws => ws.forEach(([w]) => out.push(`בואי נכתוב ${w}`, w, `כתבת ${w}!`)));
    return out;
  }
  return { L, FINAL, WORDS, PRAISE, HALF, NAME_LINES, lines, pack };
})();

registerGame({
  id: 'letters', name: 'אותיות ומילים', emoji: '✏️', color: '#7b61ff', say: 'בואי נלמד אותיות!',
  levels: [
    { name: 'אות', emoji: '✏️' },
    { name: 'מצאי', emoji: '👀' },
    { name: 'דומה', emoji: '🔤' },
    { name: 'מילה', emoji: '📖' },
    { name: 'השם שלי', emoji: '👧' }
  ],
  lines: LT.lines,
  mount(root, s) {
    const pack = LT.pack();
    const { L, FINAL, WORDS } = pack;
    const { PRAISE, HALF, NAME_LINES } = LT;   // המחמאות לא בחבילת השפה – בלעדיהן success() נופל והמסך נתקע
    const latin = I18n.lang !== 'he';
    let winOff = [];
    const clearWin = () => { winOff.forEach(f => f()); winOff = []; };
    s.cleanups.push(() => { stopPrev(); clearWin(); });
    const onWin = (ev, fn) => { window.addEventListener(ev, fn); winOff.push(() => window.removeEventListener(ev, fn)); };
    const info = ch => {
      const r = L.find(x => x[0] === ch);
      if (r) return { ch, name: r[1], show: r[2], word: r[3], emo: r[4] };
      const f = FINAL[ch]; return { ch, name: f ? f[0] : ch, show: f ? f[1] : ch, word: '', emo: '' };
    };
    const FONT = '"Varela Round", "Arial Hebrew", Arial, sans-serif';
    const ROUND = 5, NEED = (s.level || 0) === 0 ? .62 : .68;
    const plain = t => t.replace(/[֑-ׇ]/g, '');
    const read = w => (typeof heNikud === 'function' ? heNikud(w) : w);
    const nameRead = () => (/[֑-ׇ]/.test(nameSay) ? nameSay : read(kidName));

    // השם נקבע באזור ההורים או כאן, והוא רשות (ChildName ב-core.js). בלי שם מבקשים אותו ממבוגר לפני שכותבים.
    let nameSay = '', kidName = '';
    function loadName() {
      nameSay = ChildName.forWriting(I18n.lang); kidName = plain(nameSay);
      if (kidName) Voice.fix = Object.assign(Voice.fix || {}, { [kidName]: nameSay });
    }
    loadName();
    if (I18n.lang === 'he') L.forEach(r => { if (r[1] !== r[2]) Voice.fix = Object.assign(Voice.fix || {}, { [r[1]]: r[2] }); });
    // משפט שמוקלט עם השם הזה בדיוק, ואם אין כזה, המשפט הכללי
    const nameVoice = (withName, generic) => (Voice.clip(I18n.t(withName)) ? withName : generic);
    const GUIDES = [1, .5, .22, .06];          // הקווקוו של השם הולך ונעלם
    const WORD_NEED = [.70, .65, .60, .55];
    const PIC_GUIDES = [1, .35], PIC_NEED = [.68, .60];

    /* ---------- מסך בחירה ---------- */
    function chooser() {
      root.innerHTML = `<div class="picker"><h3>🦉 מה נלמד היום?</h3><div class="opts">
        <button class="opt" data-k="one" style="--c:#ffb703;--i:0"><span class="oe">${pack.mark}</span>אות אחת</button>
        <button class="opt" data-k="abc" style="--c:#7b61ff;--i:1"><span class="oe" style="color:#7b61ff;font-weight:bold">${pack.mark}</span>אותיות</button>
        <button class="opt" data-k="words" style="--c:#2ec27e;--i:2"><span class="oe">🎈</span>מילים</button>
        <button class="opt" data-k="name" style="--c:#ff70a6;--i:3"><span class="oe">${Gender.boy ? '👦' : '👧'}</span><span class="nm"></span></button></div>
        <button class="lt-rename">✏️ לשנות שם</button></div>`;
      const showName = () => { const n = $('.nm', root); n.textContent = kidName ? nameRead() : 'השם שלי'; if (kidName) n.dataset.raw = '1'; else delete n.dataset.raw; $('.lt-rename', root).hidden = !kidName; };
      showName();
      const askName = then => parentGate(() => {
        gameInput(root, I18n.t('מה השם?'), nameSay, n => {
          const before = Store.get('childName', '');
          ChildName.set(n); loadName();
          if (!kidName) { ChildName.set(before); loadName(); return; }   // לא באותיות של שפת המשחק
          showName(); if (then) then();
        });
      });
      const writeName = () => play([...kidName.replace(/\s/g, '')].map(ch => ({ kind: 'letter', ch }))
        .concat(GUIDES.map((g, i) => ({ kind: 'word', ch: kidName, guide: g, need: WORD_NEED[i], pass: i }))), 'name');
      $$('.opt', root).forEach(b => b.onclick = () => {
        Sound.pop();
        const k = b.dataset.k;
        if (k === 'one') letterPicker();
        else if (k === 'abc') play(shuffle(L.map(x => x[0])).slice(0, ROUND).map(ch => ({ kind: 'letter', ch })), 'abc');
        else if (k === 'words') wordPicker();
        else if (kidName) writeName();
        else askName(writeName);
      });
      $('.lt-rename', root).onclick = () => { Sound.tap(); askName(); };
      Voice.say('מה נלמד היום?');
    }

    function letterPicker() {
      root.innerHTML = `<div class="picker lt-abc"><h3>✏️ ${I18n.t('בחרי אות')}</h3><div class="lt-abc-grid">
        ${L.map((x, i) => `<button class="lt-let" data-i="${i}" style="--i:${i}">${x[0]}</button>`).join('')}
      </div></div>`;
      $$('.lt-let', root).forEach(b => b.onclick = () => { Sound.pop(); play([{ kind: 'letter', ch: L[+b.dataset.i][0] }], 'one'); });
      Voice.say('בחרי אות');
    }
    function examplesFor(ch) {
      const packW = (typeof LETTER_WORDS !== 'undefined' && LETTER_WORDS[I18n.lang]) || {};
      return packW[ch] || [];
    }

    /* ---------- בחירת מילה ---------- */
    function wordPicker() {
      const doneW = Store.get('wordsDone', {});
      root.innerHTML = `<div class="picker lt-words"><h3>🦉 איזו מילה נכתוב?</h3><div class="lt-wgrid">
        ${WORDS.map(([w, e], i) => `<button class="lt-wc" data-i="${i}" style="--i:${i}"><span class="we">${e}</span><span class="ww">${read(w)}</span>${doneW[w] ? '<i>⭐</i>' : ''}</button>`).join('')}
        <button class="lt-wc mine" style="--i:10"><span class="we">✍️</span><span class="ww">מילה משלי</span></button></div></div>`;
      $$('.lt-wc', root).forEach(b => b.onclick = () => {
        Sound.pop();
        if (b.classList.contains('mine')) {
          gameInput(root, I18n.t('איזו מילה?'), Store.get('lastWord', ''), raw => {
            const w = plain(raw).replace(/\s+/g, ' ');
            const wordOk = I18n.lang === 'he' ? /^[א-ת ]{1,9}$/ : /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{1,12}$/;
            if (!w || !wordOk.test(w)) return;
            Store.set('lastWord', raw);
            if (raw !== w) Voice.fix[w] = raw;
            playWord(w, '✍️', true, true);
          });
          return;
        }
        const [w, e] = WORDS[+b.dataset.i]; playWord(w, e, false, true);
      });
      Voice.say('איזו מילה נכתוב?');
    }
    // מבחירת מילים כותבים 3 מילים ברצף: אחרי כל מילה חוזרים לרשימה ("איזו מילה נכתוב?"), ורק אחרי השלישית חגיגה
    const WORDS_ROUND = 3;
    let wordsDone = 0;
    let stopPrev = () => {};   // עוצר טיימרים של הלוח הקודם (למשל "הבא" של אות שהסתיימה, כשבוחרים מילה לדוגמה)
    function playWord(w, emo, custom, fromPicker) {
      play(PIC_GUIDES.map((g, i) => ({ kind: 'word', ch: w, guide: g, need: PIC_NEED[i], pass: i, pic: emo, custom, fromPicker })), 'word');
    }

    /* ---------- משחק ---------- */
    function play(seq, mode) {
      stopPrev();
      clearWin();
      const isName = mode === 'name';
      root.innerHTML = `<div class="lt">
        <div class="lt-top"><div class="lt-owl">🦉</div><div class="lt-bubble"></div></div>
        ${isName ? `<div class="lt-name">${[...kidName.replace(/\s/g, '')].map((c, i) => `<span data-i="${i}">${c}</span>`).join('')}</div>` : ''}
        ${mode === 'abc' ? `<div class="sh-dots">${seq.map(() => '<i></i>').join('')}</div>` : `<div class="lt-pass">${seq.filter(x => x.kind === 'word').map(() => '<i>✏️</i>').join('')}</div>`}
        <div class="lt-board"><canvas class="lt-bg"></canvas><canvas class="lt-ink"></canvas><div class="lt-pic"></div><div class="lt-word"></div></div>
        ${mode === 'one' ? '<div class="lt-ex"></div>' : ''}
        <div class="lt-ctrl"><button class="lt-say" aria-label="שוב">🔊</button><button class="lt-clear" aria-label="מחק">🧽</button><button class="lt-next" aria-label="הבא">⏭️</button></div>
      </div>`;
      const board = $('.lt-board', root), bg = $('.lt-bg', root), ink = $('.lt-ink', root), wordEl = $('.lt-word', root), picEl = $('.lt-pic', root);
      const bubble = $('.lt-bubble', root), owl = $('.lt-owl', root), lt = $('.lt', root);
      const bctx = bg.getContext('2d'), ictx = ink.getContext('2d');
      const check = document.createElement('canvas'), cctx = check.getContext('2d', { willReadFrequently: true });
      let idx = 0, step = null, cur = null, W = 0, H = 0, DPR = 1, pts = [], fs = 0, done = false, hue = 0, lastP = null, drawId = null, idleT = 0, saidHalf = false, moves = 0;
      let autoNextT = 0, active = true, skipped = false, observer;
      stopPrev = () => {
        active = false; releaseStroke(); clearTimeout(autoNextT); clearTimeout(idleT);
        if (observer) observer.disconnect();
      };
      // text = מה שמוצג בבועה, voice = מה שנאמר (משפט או רשימת משפטים מוקלטים)
      function talk(text, voice) {
        bubble.textContent = text; bubble.classList.remove('bounce'); void bubble.offsetWidth; bubble.classList.add('bounce');
        owl.classList.remove('talk'); void owl.offsetWidth; owl.classList.add('talk');
        Voice.say(voice || text);
      }

      // אות בודדת: לוח ריבועי. מילה: לוח רחב
      function dimensions() {
        const r = board.getBoundingClientRect();
        const w = Math.floor(step.kind === 'word' ? Math.min(r.width - 12, 1000) : Math.min(r.width, r.height) - 12);
        const h = Math.floor(step.kind === 'word' ? Math.min(r.height - 12, w * .6) : w);
        return [w, h, Math.min(2, window.devicePixelRatio || 1)];
      }
      function size(w, h, dpr) {
        W = Math.max(1, w); H = Math.max(1, h); DPR = dpr;
        [bg, ink].forEach(c => { c.width = W * DPR; c.height = H * DPR; c.style.width = W + 'px'; c.style.height = H + 'px'; });
        bctx.setTransform(DPR, 0, 0, DPR, 0, 0); ictx.setTransform(DPR, 0, 0, DPR, 0, 0);
        check.width = W; check.height = H;
        if (step.kind === 'word') {
          bctx.font = `100px ${FONT}`; bctx.direction = 'rtl';
          const w100 = bctx.measureText(cur.ch).width || 100;
          fs = Math.round(Math.min(H * .66, W * .86 / w100 * 100));
        } else fs = Math.round(W * .74);
      }

      function place(ctx) {
        ctx.font = `${fs}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl';
        const m = ctx.measureText(cur.ch);
        return H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      }

      function drawLetter(filled) {
        const ch = cur.ch, guide = step.guide == null ? 1 : step.guide;
        bctx.clearRect(0, 0, W, H);
        bctx.strokeStyle = 'rgba(123,97,255,.10)'; bctx.lineWidth = 2;
        for (let y = H * .2; y < H; y += H * .2) { bctx.beginPath(); bctx.moveTo(W * .04, y); bctx.lineTo(W * .96, y); bctx.stroke(); }
        const y = place(bctx);
        if (filled) {
          const g = bctx.createLinearGradient(0, 0, W, H);
          ['#ff70a6', '#ffc300', '#2ec27e', '#3a86ff', '#9b5de5'].forEach((c, i) => g.addColorStop(i / 4, c));
          bctx.fillStyle = g; bctx.fillText(ch, W / 2, y);
          bctx.lineWidth = 4; bctx.strokeStyle = '#fff'; bctx.setLineDash([]); bctx.strokeText(ch, W / 2, y);
        } else {
          bctx.globalAlpha = guide;
          bctx.fillStyle = '#efeaff'; bctx.fillText(ch, W / 2, y);
          bctx.setLineDash([fs * .035, fs * .028]); bctx.lineCap = 'round'; bctx.lineWidth = Math.max(3, fs * .012);
          bctx.strokeStyle = '#7b61ff'; bctx.strokeText(ch, W / 2, y); bctx.setLineDash([]);
          bctx.globalAlpha = 1;
        }
      }

      // נקודות דגימה בתוך האות – לפיהן בודקים כמה כוסה
      function buildMask() {
        if (W < 8 || H < 8) { pts = []; ink._pts = pts; return; }
        cctx.clearRect(0, 0, W, H); cctx.fillStyle = '#000';
        const y = place(cctx); cctx.fillText(cur.ch, W / 2, y);
        const d = cctx.getImageData(0, 0, W, H).data, st = Math.max(3, Math.round(fs / 90));
        pts = [];
        for (let yy = 0; yy < H; yy += st) for (let xx = 0; xx < W; xx += st) if (d[(yy * W + xx) * 4 + 3] > 140) pts.push([xx, yy]);
        cctx.clearRect(0, 0, W, H);
        ink._pts = pts; // לבדיקות אוטומטיות
      }

      function coverage() {
        if (!pts.length) return 0;
        const d = cctx.getImageData(0, 0, W, H).data;
        let hitN = 0;
        for (const [x, y] of pts) if (d[(y * W + x) * 4 + 3] > 0) hitN++;
        return hitN / pts.length;
      }
      const need = () => step.need || NEED;

      function clearInk() { ictx.clearRect(0, 0, W, H); cctx.clearRect(0, 0, W, H); saidHalf = false; }

      const wordSay = w => step.custom ? ['בואי נכתוב את המילה', w] : `בואי נכתוב ${w}`;

      function start() {
        releaseStroke(); moves = 0; done = false; clearTimeout(autoNextT); step = seq[idx];
        cur = step.kind === 'word' ? { ch: step.ch } : info(step.ch);
        lt.classList.toggle('wordmode', step.kind === 'word');
        lt.classList.toggle('picmode', !!step.pic);
        picEl.textContent = step.pic || '';
        size(...dimensions()); buildMask(); drawLetter(false); clearInk();
        wordEl.className = 'lt-word'; wordEl.textContent = '';
        if (step.kind === 'word') {
          $$('.lt-name span', root).forEach(e => { e.classList.remove('cur'); e.classList.add('ok'); });
          $$('.lt-pass i', root).forEach((e, i) => { e.classList.toggle('on', i < step.pass); e.classList.toggle('cur', i === step.pass); });
            if (step.pic) {
            if (step.pass === 0) talk(`בואי נכתוב: ${read(step.ch)} ${step.pic}`, wordSay(step.ch));
            else talk(`${read(step.ch)} · עוד פעם! הקווים חלשים יותר 👀`, 'עוד פעם! הפעם הקווים קצת יותר חלשים');
          } else {
            const shown = nameRead();
            const lines = [
              [`עכשיו כל השם ${shown} במסך אחד! ✍️`, nameVoice(`ועכשיו נכתוב את כל השם ${kidName}, במסך אחד!`, NAME_LINES.all)],
              [`${shown} · שוב! הקווים קצת יותר חלשים 👀`, 'עוד פעם! הפעם הקווים קצת יותר חלשים'],
              [`${shown} · עוד פעם... הקווים כמעט נעלמו! 🙈`, 'עוד פעם! הקווים כמעט נעלמו'],
              [`ועכשיו לבד! כתבי ${shown} 💪`, nameVoice(`ועכשיו לבד! כתבי ${kidName}. את יכולה!`, NAME_LINES.solo)]
            ][step.pass];
            talk(lines[0], lines[1]);
          }
        } else if (isName) {
          $$('.lt-name span', root).forEach((e, i) => e.classList.toggle('cur', i === idx));
          if (idx === 0) talk(`בואי נכתוב את השם ${nameRead()}! האות הראשונה: ${cur.show}`, [nameVoice(`בואי נכתוב את השם ${kidName}!`, NAME_LINES.start), `האות ${cur.name}`]);
          else talk(`עכשיו האות ${cur.show}`, `עכשיו האות ${cur.name}`);
        } else if (mode === 'one') {
          const ex = examplesFor(cur.ch);
          const box = $('.lt-ex', root);
          if (box) {
            box.innerHTML = ex.map(([w, e], i) => `<button class="lt-ex-word" data-i="${i}"><span>${e}</span><b>${read(w)}</b><small>✍️</small></button>`).join('');
            $$('.lt-ex-word', box).forEach(b => {
              b.onclick = () => { Sound.pop(); const [w, e] = ex[+b.dataset.i]; playWord(w, e, false); };
            });
          }
          const sayBits = I18n.lang === 'he' ? [`האות ${cur.name}`, ex[0] && ex[0][0]] : [cur.ch, ex[0] && ex[0][0]];
          talk(`${cur.ch} ${ex.map(x => x[1]).join('')}`, sayBits.filter(Boolean));
        } else if (latin) {
          const line = I18n.lang === 'es' ? `${cur.ch} de ${cur.word}` : `${cur.ch} for ${cur.word}`;
          const tip = I18n.lang === 'es' ? 'Dibuja la letra con el dedo' : 'Trace the letter with your finger';
          talk(`${cur.ch} ${cur.emo} ${cur.word}`, [line, tip]);
        } else {
          talk(`${cur.ch} – ${cur.show}, כמו ${read(cur.word)} ${cur.emo}`, [`זו האות ${cur.name}`, `${cur.name} כמו ${cur.word}`, 'ציירי אותה עם האצבע']);
        }
        resetIdle();
      }

      function resetIdle() {
        clearTimeout(idleT);
        idleT = s.later(() => {
          if (!active || done || drawId !== null) return;
          if (isName && step.kind === 'word' && step.guide < .3) talk(`כתבי ${kidName} עם האצבע ☝️`, nameVoice(`כתבי ${kidName} עם האצבע`, 'ציירי על הקווים עם האצבע'));
          else talk('ציירי על הקווים עם האצבע ☝️', 'ציירי על הקווים עם האצבע');
          owl.classList.add('wiggle');
        }, 9000);
      }

      function success() {
        done = true; clearTimeout(idleT);
        drawLetter(true);
        Sound.tada();
        const r = board.getBoundingClientRect(); FX.confetti(r.left + r.width / 2, r.top + r.height / 2, 50);
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, ['⭐', '✨', '💖'], 12, 40);
        const praise = pick(PRAISE);
        const last = idx === seq.length - 1;
        let nextDelay = 3400;
        if (step.kind === 'word') {
          const pi = $$('.lt-pass i', root)[step.pass]; if (pi) pi.classList.add('on');
          if (step.pic && last) { wordEl.innerHTML = `<span>${step.pic}</span>${read(step.ch)}`; wordEl.classList.add('on'); talk(`${praise} ${read(step.ch)} ${step.pic}`, [praise, step.ch]); }
          else if (!last) { talk(`${praise} ✔️`, praise); nextDelay = 1300; }
        } else if (isName) {
          const sp = $$('.lt-name span', root)[idx]; if (sp) { sp.classList.remove('cur'); sp.classList.add('ok'); }
          talk(`${praise} ${cur.show} ✔️`, [praise, `האות ${cur.name}`]);
        } else {
          wordEl.innerHTML = `<span>${cur.emo}</span>${read(cur.word)}`; wordEl.classList.add('on');
          talk(`${praise} ${cur.ch} כמו ${read(cur.word)} ${cur.emo}`, [praise, `${cur.name} כמו ${cur.word}`]);
          const dot = $$('.sh-dots i', root)[idx]; if (dot) dot.classList.add('on');   // באות אחת אין נקודות
        }
        Stars.add(r.left + r.width / 2, r.top + r.height / 3, 1);
        autoNextT = s.later(next, nextDelay);
      }

      function next() {
        clearTimeout(autoNextT); autoNextT = 0;
        if (!active || idx >= seq.length) return;
        if (mode === 'one') {
          idx = seq.length;
          celebrate({ emoji: cur.ch, title: 'יופי של אות!', stars: 2, autoAdvance: false });
          return;
        }
        idx++;
        if (idx < seq.length) { start(); return; }
        done = true;
        if (skipped) { if (mode === 'word') wordPicker(); else chooser(); return; }
        if (isName) {
          lt.classList.remove('wordmode'); $('.lt-name', root).classList.add('win');
          Voice.say(nameVoice(`וואו! כתבת את השם שלך לבד! ${kidName}!`, NAME_LINES.win), () => celebrate({ emoji: Gender.boy ? '👦' : '👧', title: `${nameRead()}, את כותבת!`, say: nameVoice(`${kidName}, את כותבת!`, pick(PRAISE)), stars: 3, again: chooser }));
        } else if (mode === 'word') {
          const w = seq[0].ch, dw = Store.get('wordsDone', {}); dw[w] = 1; Store.set('wordsDone', dw);
          if (seq[0].fromPicker && ++wordsDone < WORDS_ROUND) {
            talk(`${read(w)} ✔️ עוד מילה!`, ['עוד מילה!']);
            s.later(wordPicker, 2200);
            return;
          }
          wordsDone = 0;
          Voice.say(seq[0].custom ? ['כתבת', w] : `כתבת ${w}!`, () => celebrate({ emoji: seq[0].pic, title: `כתבת ${read(w)}!`, autoAdvance: false, stars: 2, again: wordPicker }));
        } else celebrate({ emoji: '🦉', title: 'למדת אותיות!', stars: 3, again: chooser });
      }

      function releaseStroke() {
        const id = drawId; drawId = lastP = null;
        if (id !== null && ink.hasPointerCapture(id)) ink.releasePointerCapture(id);
      }
      // ציור עם האצבע
      const pos = e => { const r = ink.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      function seg(a, b) {
        const w = Math.max(16, fs * (step.kind === 'word' ? .13 : .1));
        const tolerance = Math.max(6, fs * .04);
        hue = (hue + 4) % 360;
        ictx.strokeStyle = `hsl(${hue} 90% 60%)`; ictx.lineWidth = w; ictx.lineCap = ictx.lineJoin = 'round';
        ictx.beginPath(); ictx.moveTo(a[0], a[1]); ictx.lineTo(b[0], b[1]); ictx.stroke();
        cctx.strokeStyle = '#000'; cctx.lineWidth = w + tolerance; cctx.lineCap = cctx.lineJoin = 'round';
        cctx.beginPath(); cctx.moveTo(a[0], a[1]); cctx.lineTo(b[0], b[1]); cctx.stroke();
      }
      ink.addEventListener('pointerdown', e => {
        if (!active || !cur || done || drawId !== null || e.button !== 0) return;
        Sound.init(); drawId = e.pointerId; try { ink.setPointerCapture(drawId); } catch (_) {}
        lastP = pos(e); seg(lastP, [lastP[0] + .1, lastP[1]]); owl.classList.remove('wiggle'); resetIdle();
      });
      ink.addEventListener('pointermove', e => {
        if (!active || e.pointerId !== drawId || done) return;
        const p = pos(e); seg(lastP, p); lastP = p;
        if (++moves % 12 === 0) {
          Sound.tone(500 + Math.random() * 500, .06, { type: 'triangle', vol: .05 });
          const cov = coverage();
          if (cov > need() * .6 && !saidHalf) { saidHalf = true; const h = pick(HALF); talk(h + ' ✨', h); }
        }
      });
      ink.addEventListener('pointerup', e => {
        if (!active || e.pointerId !== drawId) return;
        const p = pos(e); seg(lastP, p);
        releaseStroke();
        if (coverage() >= need()) success();
        else resetIdle();
      });
      const cancelStroke = e => { if (e.pointerId === drawId) { releaseStroke(); resetIdle(); } };
      ink.addEventListener('pointercancel', cancelStroke);
      ink.addEventListener('lostpointercapture', cancelStroke);

      $('.lt-say', root).onclick = () => {
        Sound.tap(); if (!active || !cur) return;
        Voice.say(step.kind === 'word' ? step.ch : latin ? cur.ch : `האות ${cur.name}`);
      };
      $('.lt-clear', root).onclick = () => { if (active && !done) { Sound.whoosh(); releaseStroke(); clearInk(); } };
      $('.lt-next', root).onclick = () => {
        if (!active || !cur || idx >= seq.length) return;
        Sound.tap(); clearTimeout(idleT); Voice.stop();
        releaseStroke();
        if (mode === 'one' && !done) {
          const i = L.findIndex(([ch]) => ch === cur.ch);
          play([{ kind: 'letter', ch: L[(i + 1) % L.length][0] }], 'one');
          return;
        }
        if (!done) skipped = true;
        next();
      };
      // Keep both the visible ink and its scoring mask aligned to the resized glyph.
      function resizeKeep() {
        if (!active || !cur) return;
        const [w, h, dpr] = dimensions();
        if (w < 8 || h < 8 || (w === W && h === H && dpr === DPR)) return;
        const snap = document.createElement('canvas'), snapC = document.createElement('canvas');
        const oldW = W, oldH = H, oldFs = fs;
        snap.width = ink.width; snap.height = ink.height; snap.getContext('2d').drawImage(ink, 0, 0);
        snapC.width = check.width; snapC.height = check.height; snapC.getContext('2d').drawImage(check, 0, 0);
        releaseStroke();
        size(w, h, dpr); buildMask(); drawLetter(done);
        const scale = oldFs ? fs / oldFs : 1;
        const rw = oldW * scale, rh = oldH * scale;
        const x = (W - rw) / 2, y = (H - rh) / 2;
        ictx.drawImage(snap, x, y, rw, rh);
        cctx.drawImage(snapC, x, y, rw, rh);
      }
      onWin('resize', resizeKeep);
      if (window.ResizeObserver) {
        observer = new ResizeObserver(resizeKeep);
        observer.observe(board);
      }

      const ready = document.fonts && document.fonts.load ? document.fonts.load(`100px ${FONT}`, 'אבג') : Promise.resolve();
      ready.catch(() => {}).then(() => { requestAnimationFrame(() => { if (s.alive && active) start(); }); });
    }
    const lv = s.level || 0;
    function same(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }
    function findLetter(hard) {
      const groups = I18n.lang === 'he'
        ? (hard ? [['ב', 'כ', 'פ', 'ד'], ['מ', 'ס', 'נ', 'ע'], ['ר', 'ד', 'ו', 'ז']] : [['א', 'ש', 'מ', 'ת'], ['ב', 'ל', 'ק', 'ס'], ['ג', 'פ', 'צ', 'ה']])
        : (hard ? [['B', 'D', 'P', 'Q'], ['M', 'N', 'U', 'H'], ['C', 'G', 'O', 'Q']] : [['A', 'M', 'S', 'T'], ['B', 'K', 'R', 'Y'], ['E', 'H', 'L', 'P']]);
      const group = pick(groups);
      // האות שמחפשים מתחלפת בכל פעם, לא תמיד הראשונה בקבוצה
      const target = pick(group.filter(ch => L.some(x => same(x[0], ch)))) || group[0];
      const real = L.find(x => same(x[0], target)) || L[0];
      const opts = shuffle(group.map(ch => L.find(x => same(x[0], ch)) || [ch, ch, ch]));
      let misses = 0, picked = false;   // picked: אחרי מענה נכון הכפתורים הישנים מתים (טאפ כפול לא שואל שוב)
      root.innerHTML = `<div class="picker"><h3>✏️ ${I18n.t('מצאי')}</h3><div class="lt-abc-grid lv-find"></div></div>`;
      const sayFind = () => Voice.say(['מצאי את', latin ? real[0] : `האות ${info(real[0]).name}`]);
      sayFind();
      opts.forEach((x, i) => {
        const b = el('button', 'lt-let', x[0]);
        b.style.setProperty('--i', i);
        b.onclick = () => {
          if (picked) return;
          if (x[0] === real[0]) { picked = true; Sound.chime(); play([{ kind: 'letter', ch: real[0] }], 'one'); return; }
          misses++; Sound.wrong();
          if (misses === 1) Voice.say('כמעט! נסי שוב'); else sayFind();
          if (misses >= 2) { const good = $$('.lt-let', root).find(el => el.textContent === real[0]); if (good) good.classList.add('lv-hint'); }
        };
        $('.lv-find', root).appendChild(b);
      });
    }
    if (lv === 0) play([{ kind: 'letter', ch: pick(L)[0] }], 'one');
    else if (lv === 3) wordPicker();   // בוחרים מילה לפי התמונה, כולל "מילה משלי"
    else if (lv === 4) chooser();      // השם שלי, אותיות, מילים ושינוי שם
    else findLetter(lv === 2);
  }
});
