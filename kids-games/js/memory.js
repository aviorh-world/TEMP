'use strict';
/* 🧠 משחק הזיכרון – נושאים, תצוגה מקדימה, ובונוס קומבו */
const MEMORY = (() => {
  const THEMES = {
    animals: { name: 'חיות', emo: '🐾', faces: ['🦄', '🐶', '🐱', '🐰', '🦋', '🌈', '🍓', '🍦', '🐸', '🐼', '🌻', '🐠', '🍉', '🐞', '🎈', '🐥', '🍭', '🦊'] },
    food:    { name: 'אוכל', emo: '🍎', faces: ['🍎', '🍊', '🍋', '🍇', '🍓', '🍉', '🍌', '🥝', '🍒', '🍑', '🍐', '🫐', '🍕', '🍔', '🍩', '🧁', '🍪', '🎂'] },
    cars:    { name: 'כלי תחבורה', emo: '🚗', faces: ['🚗', '🚌', '🚒', '🚑', '🏎️', '🚂', '🛩️', '🚁', '🚢', '🛸', '🚀', '✈️', '🏍️', '🚲', '🛵', '🚜', '🎠', '⛵'] },
    similar: { name: 'דומה', emo: '🐶', faces: ['🐶', '🐱', '🐰', '🐻', '🐼', '🐹', '🐭', '🦊', '🐨', '🐷', '🐸', '🐵', '🦝', '🐺', '🐮', '🐯', '🦁', '🐵'] }
  };
  const ALL = [...new Set([...THEMES.animals.faces, ...THEMES.food.faces, ...THEMES.cars.faces])];
  const lines = () => ['יופי!', 'מצאת!', 'כל הכבוד!', 'מצאת את כולם!', 'וואו, רצף!', 'בחרי נושא', 'חיות', 'אוכל', 'כלי תחבורה', 'ערבוב', 'תסתכלי טוב!'];
  return { THEMES, ALL, lines };
})();

registerGame({
  lines: MEMORY.lines,
  id: 'memory', name: 'משחק הזיכרון', emoji: '🧠', color: '#9b5de5', say: 'משחק הזיכרון! מצאי את הזוגות',
  levels: [
    { name: 'קל', emoji: '🟦' },
    { name: 'עוד קצת', emoji: '🟪' },
    { name: 'דומה', emoji: '🐶' },
    { name: 'אלוף', emoji: '⭐' }
  ],
  mount(root, s) {
    let winOff = [];
    const clearWin = () => { winOff.forEach(f => f()); winOff = []; };
    s.cleanups.push(clearWin);
    const onWin = (ev, fn) => { window.addEventListener(ev, fn); winOff.push(() => window.removeEventListener(ev, fn)); };
    const FC = ['#ffc2dc', '#bfe6ff', '#ffe98a', '#c4f2b8', '#dcc8ff', '#ffd0ad'];
    const PC = ['#ff4d8d', '#1fa8e8', '#f5b800', '#2ebd5b', '#8f5bf0', '#ff7a1a'];
    const BC = ['#ff70a6', '#4cc9f0', '#ffc300', '#2ec27e', '#9b5de5', '#ff8c1a'];
    const lv = s.level || 0;
    const pairs = [3, 4, 6, 8][lv] || 3;
    const n = pairs * 2;
    const previewMs = [3000, 2200, 1600, 1200][lv];

    function chooser() {
      const { THEMES } = MEMORY;
      const keys = lv >= 2 ? ['similar', 'animals', 'food', 'cars'] : ['animals', 'food', 'cars'];
      root.innerHTML = `<div class="mem"><div class="picker lt-words"><h3>🧠 בחרי נושא</h3><div class="lt-wgrid opts">${
        keys.map((k, i) => `<button class="lt-wc opt" data-k="${k}" style="--c:${['#ff70a6', '#ffd60a', '#4cc9f0', '#9b5de5'][i]};--i:${i}"><span class="we">${THEMES[k].emo}</span><span class="ww">${THEMES[k].name}</span></button>`).join('')
      }<button class="lt-wc opt" data-k="mix" style="--c:#2ec27e;--i:${keys.length}"><span class="we">🌈</span><span class="ww">ערבוב</span></button></div></div></div>`;
      $$('.opt', root).forEach(b => b.onclick = () => { Sound.pop(); play(b.dataset.k); });
      Voice.say('בחרי נושא');
    }

    function play(themeKey) {
      clearWin();
      const { THEMES, ALL } = MEMORY;
      const pool = themeKey === 'mix' ? ALL : (THEMES[themeKey] || THEMES.animals).faces;
      const faces = shuffle([...pool]).slice(0, pairs);
      const deck = shuffle(faces.flatMap((f, i) => [{ f, fc: FC[i % FC.length], pc: PC[i % PC.length] }, { f, fc: FC[i % FC.length], pc: PC[i % PC.length] }]));
      let open = [], lock = true, found = 0, combo = 0;

      root.innerHTML = '<div class="mem"><div class="mem-grid"></div></div>';
      const grid = $('.mem-grid', root), wrap = $('.mem', root);

      function layout() {
        const W = wrap.clientWidth - 24, H = wrap.clientHeight - 24, land = W >= H;
        let cols = n <= 6 ? 3 : n <= 12 ? 4 : (land ? 5 : 4);
        const gap = Math.max(8, Math.min(W, H) * .022);
        const cs = Math.floor(Math.min((W - gap * (cols - 1)) / cols, (H - gap * (Math.ceil(n / cols) - 1)) / Math.ceil(n / cols), 170));
        grid.style.gridTemplateColumns = `repeat(${cols},${cs}px)`;
        grid.style.setProperty('--cs', cs + 'px'); grid.style.setProperty('--gap', gap + 'px');
      }
      layout(); onWin('resize', layout);

      const cards = deck.map((d, i) => {
        const c = el('button', 'card3d', `<div class="in"><div class="b"></div><div class="f" aria-hidden="true">${d.f}</div></div>`);
        c.setAttribute('aria-label', I18n.t('קלף'));
        c.style.setProperty('--i', i); c.style.setProperty('--bc', BC[i % BC.length]); c.style.setProperty('--fc', d.fc); c.style.setProperty('--pc', d.pc);
        c.onclick = () => flip(c, d);
        grid.appendChild(c);
        return c;
      });

      // תצוגה מקדימה: מראים את כל הקלפים לכמה שניות
      cards.forEach(c => c.classList.add('up'));
      Voice.say('תסתכלי טוב!');
      s.later(() => {
        cards.forEach(c => { if (!c.classList.contains('done')) c.classList.remove('up'); });
        lock = false;
      }, previewMs);

      function flip(c, d) {
        if (lock || c.classList.contains('up')) return;
        Sound.init();
        const pitch = 400 + (d.f.codePointAt(0) % 8) * 80 + open.length * 150;
        Sound.tone(pitch, .1, { type: 'triangle', vol: .15 });
        c.classList.add('up'); open.push([c, d]);
        if (open.length < 2) return;
        lock = true;
        const [[a, da], [b, db]] = open; open = [];
        if (da.f === db.f) {
          s.later(() => {
            a.classList.add('done'); b.classList.add('done'); Sound.ding(found); Sound.sparkle(.1);
            const pa = center(a), pb = center(b);
            FX.burst(pa.x, pa.y, [da.f, '✨', '⭐'], 8, 28);
            FX.burst(pb.x, pb.y, [db.f, '✨', '💖'], 8, 28);
            found++; combo++;
            lock = false;
            if (found === pairs) {
              Voice.say(pick(['יופי!', 'מצאת!', 'כל הכבוד!']), () => celebrate({ emoji: '🧠', title: 'מצאת את כולם!', stars: 3, again: () => { found = 0; combo = 0; chooser(); } }));
            } else if (combo >= 2) {
              Voice.say(pick(['וואו, רצף!', 'כל הכבוד!', 'יופי!']));
            } else if (found % 3 === 0) {
              Voice.say(pick(['יופי!', 'מצאת!', 'כל הכבוד!']));
            }
          }, 380);
        } else {
          combo = 0;
          s.later(() => { a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 1000);
        }
      }
    }
    chooser();
  }
});
