'use strict';
/* 🧠 משחק הזיכרון – 16 או 24 קלפים צבעוניים */
registerGame({
  lines: ['יופי!', 'מצאת!', 'כל הכבוד!', 'מצאת את כולם!'],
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
    const FACES = ['🦄', '🐶', '🐱', '🐰', '🦋', '🌈', '🍓', '🍦', '🐸', '🐼', '🌻', '🚗', '🐠', '🍉', '🐞', '🎈', '🐥', '🍭'];
    // צבע לכל זוג: FC רקע הקלף הפתוח (בהיר, שהציור ייראה), PC מסגרת חזקה באותו גוון, וכשהזוג נמצא כל הקלף נצבע בו
    const FC = ['#ffc2dc', '#bfe6ff', '#ffe98a', '#c4f2b8', '#dcc8ff', '#ffd0ad'];
    const PC = ['#ff4d8d', '#1fa8e8', '#f5b800', '#2ebd5b', '#8f5bf0', '#ff7a1a'];
    const BC = ['#ff70a6', '#4cc9f0', '#ffc300', '#2ec27e', '#9b5de5', '#ff8c1a'];

    function chooser() {
      root.innerHTML = `<div class="mem"><div class="picker"><h3>כמה קלפים? 🃏</h3><div class="opts">
        <button class="opt" data-n="16" style="--c:#4cc9f0;--i:0"><span class="oe">🟦</span>16</button>
        <button class="opt" data-n="24" style="--c:#ff70a6;--i:1"><span class="oe">🟪</span>24</button></div></div></div>`;
      $$('.opt', root).forEach(b => b.onclick = () => { Sound.pop(); play(+b.dataset.n); });
    }

    function play(n) {
      clearWin();
      root.innerHTML = '<div class="mem"><div class="mem-grid"></div></div>';
      const grid = $('.mem-grid', root), wrap = $('.mem', root);
      const similar = ['🐶', '🐱', '🐰', '🐻', '🐼', '🐹', '🐭', '🦊', '🐨', '🐷', '🐸', '🐵'];
      const faces = shuffle((s.level || 0) >= 2 ? similar : FACES).slice(0, n / 2);
      const deck = shuffle(faces.flatMap((f, i) => [{ f, fc: FC[i % FC.length], pc: PC[i % PC.length] }, { f, fc: FC[i % FC.length], pc: PC[i % PC.length] }]));
      let open = [], lock = false, found = 0;

      function layout() {
        const W = wrap.clientWidth - 24, H = wrap.clientHeight - 24, land = W >= H;
        let cols = n <= 6 ? 3 : n <= 12 ? 4 : (land ? 5 : 4), rows = Math.ceil(n / cols);
        const gap = Math.max(8, Math.min(W, H) * .022);
        const cs = Math.floor(Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows, 170));
        grid.style.gridTemplateColumns = `repeat(${cols},${cs}px)`;
        grid.style.setProperty('--cs', cs + 'px'); grid.style.setProperty('--gap', gap + 'px');
      }
      layout(); onWin('resize', layout);

      deck.forEach((d, i) => {
        const c = el('button', 'card3d', `<div class="in"><div class="b"></div><div class="f" aria-hidden="true">${d.f}</div></div>`);
        c.setAttribute('aria-label', I18n.t('קלף'));
        c.style.setProperty('--i', i); c.style.setProperty('--bc', BC[i % BC.length]); c.style.setProperty('--fc', d.fc); c.style.setProperty('--pc', d.pc);
        c.onclick = () => flip(c, d);
        grid.appendChild(c);
      });

      function flip(c, d) {
        if (lock || c.classList.contains('up')) return;
        Sound.init(); Sound.tone(500 + open.length * 200, .1, { type: 'triangle', vol: .15 });
        c.classList.add('up'); open.push([c, d]);
        if (open.length < 2) return;
        lock = true;
        const [[a, da], [b, db]] = open; open = [];
        if (da.f === db.f) {
          s.later(() => {
            a.classList.add('done'); b.classList.add('done'); Sound.ding(found); Sound.sparkle(.1);
            const p = center(b); FX.burst(p.x, p.y, ['✨', '⭐', '💖'], 10, 30);
            found++; lock = false;
            if (found === n / 2) Voice.say(pick(['יופי!', 'מצאת!', 'כל הכבוד!']), () => celebrate({ emoji: '🧠', title: 'מצאת את כולם!', stars: 3, again: () => App.restart() }));
            else if (found % 3 === 0) Voice.say(pick(['יופי!', 'מצאת!', 'כל הכבוד!']));
          }, 380);
        } else {
          s.later(() => { a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 1000);
        }
      }
    }
    const pairs = [3, 4, 6, 8][s.level || 0] || 3;  // 6, 8, 12 ו-16 קלפים: מתחילים קטן לגיל 4
    play(pairs * 2);
  }
});
