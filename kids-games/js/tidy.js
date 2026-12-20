'use strict';
/* 🧸 מסדרים את החדר – צעצועים לקופסה, בגדים לארון, ספרים למדף */
const TIDY = (() => {
  const BINS = [['toy', '🧺', 'קופסת הצעצועים', 'צעצועים לקופסה', 'לקופסת הצעצועים'], ['cloth', '🚪', 'הארון', 'בגדים לארון', 'לארון'], ['book', '📚', 'המדף', 'ספרים למדף', 'למדף'],
    ['food', '🧊', 'המקרר', 'אוכל למקרר', 'למקרר'], ['art', '🗄️', 'המגירה', 'ציוד ציור למגירה', 'למגירה']];
  const ITEMS = [['🧸', 'toy', 'דובי'], ['🚗', 'toy', 'מכונית'], ['⚽', 'toy', 'כדור'], ['🧩', 'toy', 'פאזל'], ['🪀', 'toy', 'יויו'], ['🦆', 'toy', 'ברווז'],
    ['👕', 'cloth', 'חולצה'], ['👗', 'cloth', 'שמלה'], ['🧦', 'cloth', 'גרביים'], ['👟', 'cloth', 'נעל'], ['🧢', 'cloth', 'כובע'], ['👖', 'cloth', 'מכנסיים'],
    ['📕', 'book', 'ספר אדום'], ['📗', 'book', 'ספר ירוק'], ['📘', 'book', 'ספר כחול'], ['📙', 'book', 'ספר כתום'],
    ['🍎', 'food', 'תפוח'], ['🧃', 'food', 'מיץ'], ['🥛', 'food', 'חלב'], ['🍌', 'food', 'בננה'], ['🥕', 'food', 'גזר'], ['🧀', 'food', 'גבינה'],
    ['✏️', 'art', 'עיפרון'], ['🖍️', 'art', 'צבע'], ['📐', 'art', 'סרגל'], ['✂️', 'art', 'מספריים'], ['🖌️', 'art', 'מכחול'], ['📎', 'art', 'אטב']];
  const lines = () => ['בואי נסדר את החדר!', ...BINS.map(b => b[3]), ...BINS.map(b => `זה הולך ${b[4]}`), ...ITEMS.map(i => i[2]), 'איזה חדר נקי!', 'עוד קצת ונגמר!', 'החדר מסודר! כל הכבוד!'];
  return { BINS, ITEMS, lines };
})();

registerGame({
  id: 'tidy', name: 'מסדרים את החדר', emoji: '🧸', color: '#ffb703', say: 'בואי נסדר את החדר!',
  levels: [
    { name: 'מעט', emoji: '🧸' },
    { name: 'שש', emoji: '👕' },
    { name: 'שמונה', emoji: '📚' },
    { name: 'עשר', emoji: '✨' }
  ],
  lines: TIDY.lines,
  mount(root, s) {
    const { BINS, ITEMS } = TIDY;
    const COUNTS = [[4, 4], [5, 6], [6, 7], [7, 8, 10]][s.level || 0];
    const BIN_SETS = [['toy', 'cloth', 'book'], ['toy', 'cloth', 'food'], ['toy', 'book', 'art'], ['cloth', 'food', 'art']];
    let round = 0, left = 0, misses = 0, curBins;
    function pickBins() { curBins = BIN_SETS[(round + randi(0, BIN_SETS.length - 1)) % BIN_SETS.length]; }
    pickBins();
    root.innerHTML = `<div class="td"><div class="sh-dots">${COUNTS.map(() => '<i></i>').join('')}</div>
      <div class="td-floor"></div>
      <div class="td-bins"></div></div>`;
    const floor = $('.td-floor', root);

    function start() {
      pickBins();
      const binsEl = $('.td-bins', root);
      binsEl.innerHTML = curBins.map(k => { const b = BINS.find(x => x[0] === k); return `<div class="td-bin" data-k="${k}"><span class="be">${b[1]}</span><span class="bn">${b[2].replace('ה', '')}</span><span class="bc"></span></div>`; }).join('');
      const n = COUNTS[round];
      const byK = k => shuffle(ITEMS.filter(i => i[1] === k));
      const pool = shuffle([].concat(...curBins.map(k => byK(k).slice(0, Math.ceil(n / curBins.length))))).slice(0, n);
      left = n; floor.innerHTML = ''; $$('.td-bin .bc', root).forEach(c => c.textContent = '');
      floor.classList.remove('clean');
      // פיזור על רשת עם תזוזה קטנה – בלי חפצים שמסתירים זה את זה
      const cols = n > 8 ? 4 : 3, rows = Math.ceil(n / cols), cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i));
      pool.forEach(([e, k, name], i) => {
        const it = el('div', 'td-item', e), cIdx = cells[i];
        it.style.left = (7 + (cIdx % cols) * (76 / (cols - 1 || 1)) + rand(-3, 3)) + '%';  // שוליים לשני הצדדים גם כשהפריט מסובב
        it.style.top = (6 + Math.floor(cIdx / cols) * (64 / Math.max(1, rows - 1)) + rand(-4, 4)) + '%'; it.style.setProperty('--r', randi(-35, 35) + 'deg'); it.style.setProperty('--i', i);
        floor.appendChild(it);
        draggable(it, {
          onTap: () => Voice.say(name),
          onDrop: (x, y) => {
            const bin = $$('.td-bin', root).filter(b => hit(b, x, y, 24)).sort((a, b) => { const ca = center(a), cb = center(b); return Math.hypot(ca.x - x, ca.y - y) - Math.hypot(cb.x - x, cb.y - y); })[0];
            if (!bin) return false;
            if (bin.dataset.k !== k) {
              misses++; Sound.wrong(); bin.classList.remove('shake'); void bin.offsetWidth; bin.classList.add('shake');
              Voice.say(`זה הולך ${BINS.find(b => b[0] === k)[4]}`);
              if (misses >= 2) { const good = $$('.td-bin', root).find(b => b.dataset.k === k); if (good) good.classList.add('lv-hint'); }
              return false;
            }
            // החפץ קופץ מהמקום שבו שחררו אותו אל תוך המיכל, ונוחת בקפיצה קטנה
            const br = bin.getBoundingClientRect(), fly = el('span', 'td-fly', e);
            fly.style.left = x + 'px'; fly.style.top = y + 'px';
            fly.style.setProperty('--dx', (br.left + br.width / 2 - x) + 'px'); fly.style.setProperty('--dy', (br.top + br.height * .35 - y) + 'px');
            FX.layer.appendChild(fly); setTimeout(() => fly.remove(), 520);
            it.remove(); left--;
            misses = 0; $$('.td-bin', root).forEach(b => b.classList.remove('lv-hint'));
            s.later(() => { bin.classList.remove('ok'); void bin.offsetWidth; bin.classList.add('ok'); if (typeof Ambient !== 'undefined') Ambient.chime(n - left, .2); }, 420);
            $('.bc', bin).textContent += e;
            const c = center(bin); Sound.ding(n - left);
            if (left === 2) { FX.burst(c.x, c.y, ['✨'], 6, 24); Voice.say('עוד קצת ונגמר!'); }
            else if (left > 0) { if ((n - left) % 2 === 0) praise(c.x, c.y - 30, [name]); else { Voice.say(name); FX.burst(c.x, c.y, ['✨'], 6, 24); } }
            if (left === 0) done();
            return true;
          }
        });
      });
      $$('.sh-dots i', root).forEach((d, i) => d.classList.toggle('on', i < round));
      Voice.say(round === 0 ? ['בואי נסדר את החדר!', ...curBins.map(k => BINS.find(b => b[0] === k)[3])] : 'בואי נסדר את החדר!');
    }
    function done() {
      floor.classList.add('clean'); Sound.tada();
      const c = center(floor); FX.rain(['✨', '⭐', '🫧'], 30, 2); Voice.say('איזה חדר נקי!'); Stars.add(c.x, c.y, 1);
      s.later(() => {
        round++;
        if (round < COUNTS.length) start();
        else celebrate({ emoji: '🧹', title: 'החדר מסודר! כל הכבוד!', stars: 3, again: () => App.restart() });
      }, 2600);
    }
    start();
  }
});
