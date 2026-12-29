'use strict';
/* 🙈 מחבואים – החיות מתחבאות, והקריינית שואלת איפה כל אחת */
const HIDE = (() => {
  const ANIMALS = [
    ['ארנב', 'm', '🐰'], ['חתול', 'm', '🐱'], ['כלב', 'm', '🐶'], ['דובי', 'm', '🐻'],
    ['פנדה', 'f', '🐼'], ['צפרדע', 'f', '🐸'], ['אפרוח', 'm', '🐥'], ['שועל', 'm', '🦊'],
    ['ציפור', 'f', '🐦'], ['דג', 'm', '🐟'], ['עכבר', 'm', '🐭'], ['פרפר', 'm', '🦋'],
    ['פינגווין', 'm', '🐧'], ['קוף', 'm', '🐒'], ['אריה', 'm', '🦁'], ['פיל', 'm', '🐘'],
    ['ינשוף', 'm', '🦉'], ['צב', 'm', '🐢']
  ];
  const where = ([n, g]) => `איפה ${g === 'f' ? 'מתחבאת' : 'מתחבא'} ה${n}?`;
  const found = ([n]) => `מצאת את ה${n}!`;
  const notMe = ([n]) => `זה לא אני, אני ה${n}`;
  const lines = () => [...ANIMALS.flatMap(a => [where(a), found(a), notMe(a)]),
    'אין כאן אף אחד', 'קוקו! מצאת אותי!', 'מחבואים! החיות מתחבאות...',
    'אחת, שתיים, שלוש, מוכנה או לא, הנה אני באה!', 'מצאת את כולם!', 'עוד פעם!',
    'תסתכלי טוב איפה כולם מתחבאים!', 'לא כאן...', 'הנה! מצאת!',
    'שלוש', 'שתיים', 'אחת', 'יאללה!'];
  return { ANIMALS, where, found, notMe, lines };
})();

registerGame({
  id: 'hide', name: 'מחבואים', emoji: '🙈', color: '#8ac926', say: 'מחבואים! החיות מתחבאות...',
  levels: [
    { name: 'שתיים', emoji: '🐰' },
    { name: 'שלוש', emoji: '🐱' },
    { name: 'ארבע', emoji: '🐶' },
    { name: 'חמש', emoji: '🙈' }
  ],
  lines: HIDE.lines,
  mount(root, s) {
    const { ANIMALS, where, found, notMe } = HIDE;
    const SPOTS = [
      ['🌳', 14, 46], ['🎁', 40, 78], ['☁️', 34, 16], ['🏠', 66, 44],
      ['🌷', 88, 80], ['🧺', 12, 82], ['🚗', 64, 78], ['🌲', 90, 42],
      ['⭐', 50, 12], ['🌻', 78, 16], ['🎪', 50, 50], ['🏰', 20, 20]
    ];
    const lv = s.level || 0;
    const ROUNDS = [2, 3, 4, 5][lv];
    const peekMs = [1200, 800, 500, 300][lv];
    const hideLagMs = Math.min(500, peekMs);
    const howMany = [2, 3, 4, 5][lv];
    const doShuffle = lv >= 2;
    const spotCount = [8, 8, 10, 12][lv];
    let round = 0, target = null, busy = true, hid = [], misses = 0;
    const foundAnimals = [];
    root.innerHTML = `<div class="hd"><div class="hd-top"><div class="hd-found"></div><div class="hd-ask"></div><div class="hd-prog"></div><div class="sh-dots">${'<i></i>'.repeat(ROUNDS)}</div></div><div class="hd-scene hd-lv${lv}"></div></div>`;
    const scene = $('.hd-scene', root), ask = $('.hd-ask', root), prog = $('.hd-prog', root);
    const foundBar = $('.hd-found', root);

    function updateProg() { prog.textContent = round > 0 ? `${round} / ${ROUNDS}` : ''; }
    function updateFound() {
      foundBar.innerHTML = foundAnimals.map((a, i) => `<span class="hd-found-em" style="--i:${i}">${a[2]}</span>`).join('');
    }

    function countdown(cb) {
      const overlay = el('div', 'hd-countdown', '');
      scene.appendChild(overlay);
      const nums = ['שלוש', 'שתיים', 'אחת', 'יאללה!'];
      const emos = ['3️⃣', '2️⃣', '1️⃣', '🎉'];
      let step = 0;
      function next() {
        if (step >= 4) { overlay.remove(); cb(); return; }
        overlay.innerHTML = `<span class="hd-cd-num">${emos[step]}</span>`;
        Sound.tone(400 + step * 100, .12, { type: 'triangle', vol: .15 });
        if (step < 3) Voice.say(nums[step]);
        else Voice.say(nums[step]);
        step++;
        s.later(next, 700);
      }
      next();
    }

    function hideAll() {
      busy = true;
      misses = 0;
      const spots = shuffle(SPOTS.slice(0, spotCount).map((_, i) => i));
      const who = shuffle(ANIMALS).slice(0, howMany);
      hid = SPOTS.slice(0, spotCount).map(() => null);
      who.forEach((a, i) => hid[spots[i]] = a);
      target = pick(who);
      const tall = scene.clientHeight > scene.clientWidth * 1.15;
      const PORTRAIT = [[72, 36], [28, 62], [30, 11], [26, 36], [74, 87], [26, 87], [72, 62], [74, 11], [50, 11], [78, 11], [50, 50], [20, 20]];
      const short = !tall && scene.clientHeight < 320;
      const SHORT = [[12, 28], [37, 74], [37, 28], [63, 28], [88, 74], [12, 74], [63, 74], [88, 28], [50, 12], [78, 12], [50, 50], [20, 50]];
      scene.innerHTML = SPOTS.slice(0, spotCount).map(([e, x0, y0], i) => {
        const [x, y] = tall ? (PORTRAIT[i] || [x0, y0]) : short ? (SHORT[i] || [x0, y0]) : [x0, y0];
        const peek = hid[i] ? ' has pk-' + ['top', 'left', 'right'][i % 3] : '';
        const wiggle = lv >= 2 ? ' hd-wiggle' : '';
        return `<button class="hd-spot${peek}${wiggle}" data-i="${i}" style="left:${x}%;top:${y}%;--wd:${rand(0, 3).toFixed(1)}s"><span class="hd-an">${hid[i] ? hid[i][2] : ''}</span><span class="hd-cover">${e}</span></button>`;
      }).join('');
      ask.innerHTML = `<span class="who">${target[2]}</span> איפה?`;
      $$('.sh-dots i', root).forEach((d, i) => d.classList.toggle('on', i < round));
      updateProg();
      scene.classList.add('peek'); Voice.say('תסתכלי טוב איפה כולם מתחבאים!');
      s.later(() => { scene.classList.remove('peek'); Sound.whoosh(); }, peekMs);
      s.later(() => { Voice.say(where(target)); busy = false; }, peekMs + hideLagMs);
      $$('.hd-spot', scene).forEach(b => b.onclick = () => look(+b.dataset.i, b));
    }

    function hintPeek() {
      const btn = $$('.hd-spot', scene).find(x => hid[+x.dataset.i] === target);
      if (!btn || btn.classList.contains('open') || btn.classList.contains('win')) return;
      btn.classList.add('peek');
      s.later(() => btn.classList.remove('peek'), 600);
    }

    function shakeNearby(b) {
      const bx = parseFloat(b.style.left), by = parseFloat(b.style.top);
      $$('.hd-spot', scene).forEach(sp => {
        if (sp === b || sp.classList.contains('open') || sp.classList.contains('win')) return;
        const sx = parseFloat(sp.style.left), sy = parseFloat(sp.style.top);
        if (Math.abs(sx - bx) < 30 && Math.abs(sy - by) < 30) {
          sp.classList.add('hd-shake');
          s.later(() => sp.classList.remove('hd-shake'), 500);
        }
      });
    }

    function look(i, b) {
      if (busy || b.classList.contains('open')) return;
      Sound.init(); b.classList.add('open');
      const a = hid[i], c = center(b);
      if (a === target) {
        busy = true; Sound.chime(); Sound.sparkle(.1);
        FX.burst(c.x, c.y, ['✨', '⭐', '💖'], 8, 30);
        praise(c.x, c.y, [found(a)]);
        b.classList.add('win');
        shakeNearby(b);
        foundAnimals.push(a);
        updateFound();
        s.later(() => {
          round++; Stars.add(c.x, c.y, 1); updateProg();
          if (round < ROUNDS) {
            scene.classList.add('hd-shuffle');
            s.later(() => { scene.classList.remove('hd-shuffle'); Voice.say('עוד פעם!', hideAll); }, 600);
          } else celebrate({ emoji: '🙈', title: 'מצאת את כולם!', stars: 3, again: () => { round = 0; foundAnimals.length = 0; updateFound(); hideAll(); } });
        }, 2200);
      } else if (a) {
        misses++; Sound.boing();
        Sound.tone(280, .15, { type: 'sine', vol: .12, to: 200 });
        Voice.say([notMe(a), where(target)]);
        FX.burst(c.x, c.y, ['😄'], 3, 26);
        s.later(() => {
          b.classList.remove('open');
          if (doShuffle) {
            const closed = $$('.hd-spot', scene).filter(x => !x.classList.contains('open') && !x.classList.contains('win'));
            const idxs = closed.map(x => +x.dataset.i);
            const animals = idxs.map(j => hid[j]);
            const shuffled = shuffle([...animals]);
            idxs.forEach((j, k) => { hid[j] = shuffled[k]; const an = $$('.hd-spot', scene).find(x => +x.dataset.i === j); if (an) $('.hd-an', an).textContent = shuffled[k] ? shuffled[k][2] : ''; });
          }
          if (misses >= 3) hintPeek();
          else if (misses >= 2) { $$('.lv-hint', scene).forEach(x => x.classList.remove('lv-hint')); const btn = $$('.hd-spot', scene).find(x => hid[+x.dataset.i] === target); if (btn) btn.classList.add('lv-hint'); }
        }, 2000);
      } else {
        b.classList.add('hd-empty-bounce');
        s.later(() => b.classList.remove('hd-empty-bounce'), 400);
        Sound.tone(350, .1, { type: 'triangle', vol: .08 });
        Voice.say('אין כאן אף אחד', () => b.classList.remove('open'));
      }
    }

    function startGame() {
      countdown(hideAll);
    }
    Voice.say(['מחבואים! החיות מתחבאות...', 'אחת, שתיים, שלוש, מוכנה או לא, הנה אני באה!'], startGame);
  }
});
