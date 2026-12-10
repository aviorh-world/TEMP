'use strict';
/* 🎣 הדייג – דגים שוחים בבריכה, והקריינית מבקשת לתפוס דג בצבע מסוים, דג עם מספר,
   או כמה דגים. נגיעה בדג מורידה חכה ומעלה אותו לדלי. טעות = הדג מתנער והקריינית אומרת מה הוא. */
const FISHING = (() => {
  const COLS = [
    { c: '#ff4d4d', n: 'אדום', p: 'אדומים' }, { c: '#3a86ff', n: 'כחול', p: 'כחולים' },
    { c: '#ffd23f', n: 'צהוב', p: 'צהובים' }, { c: '#2ec27e', n: 'ירוק', p: 'ירוקים' },
    { c: '#ff8c1a', n: 'כתום', p: 'כתומים' }, { c: '#9b5de5', n: 'סגול', p: 'סגולים' },
    { c: '#ff70b8', n: 'ורוד', p: 'ורודים' }
  ];
  const NUM = ['אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע'];
  const HOW = { 2: 'שני', 3: 'שלושה', 4: 'ארבעה', 5: 'חמישה' };
  const lines = () => ['הדייג! תפסי את הדגים שאני מבקשת', 'תפסי דג', 'תפסי את הדג עם המספר', 'תפסי', 'דגים', 'זה דג', 'זה המספר',
    'הדלי מלא דגים! איזו דייגת!',
    ...COLS.map(c => c.n), ...COLS.map(c => c.p), ...NUM, ...Object.values(HOW)];
  return { COLS, NUM, HOW, lines };
})();

registerGame({
  id: 'fishing', name: 'הדייג', emoji: '🎣', color: '#2bb3e6', say: 'הדייג! תפסי את הדגים שאני מבקשת',
  levels: [
    { name: 'צבעים', emoji: '🐟' },
    { name: 'מספרים', emoji: '🔢' },
    { name: 'כמה דגים', emoji: '🪣' },
    { name: 'גם וגם', emoji: '🌈' }
  ],
  lines: FISHING.lines,
  mount(root, s) {
    const { COLS, NUM, HOW } = FISHING;
    const lv = s.level || 0;
    const ROUNDS = [5, 5, 3, 3][lv];
    root.innerHTML = `<div class="fi"><div class="fi-top"><button class="fi-ask" aria-label="שוב"></button><div class="fi-dots">${Array.from({ length: ROUNDS }, () => '<i></i>').join('')}</div></div>
      <div class="fi-pond"><div class="fi-weed w1">🌿</div><div class="fi-weed w2">🪸</div><div class="fi-weed w3">🌿</div></div>
      <div class="fi-bucket"><span class="fi-be">🪣</span><b class="fi-cnt">0</b></div></div>`;
    const pond = $('.fi-pond', root), ask = $('.fi-ask', root), cntEl = $('.fi-cnt', root), bucket = $('.fi-bucket', root);
    let fish = [], r = 0, want = null, got = 0, misses = 0, busy = false, total = 0, idleT = 0, nudges = 0;

    const fishSVG = c => `<svg viewBox="0 0 120 70"><path d="M92,35 L118,12 L114,35 L118,58Z" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="54" cy="35" rx="46" ry="28" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="3"/>
      <path d="M50,9 Q62,-2 72,10" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="3"/>
      <ellipse cx="54" cy="44" rx="30" ry="12" fill="rgba(255,255,255,.28)"/>
      <circle cx="26" cy="28" r="8" fill="#fff"/><circle cx="24" cy="28" r="4.5" fill="#2b2133"/><circle cx="23" cy="26" r="1.6" fill="#fff"/>
      <path d="M12,40 Q17,45 22,41" stroke="#2b2133" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

    function sayAsk() {
      if (!want) return;
      if (want.kind === 'color') Voice.say(['תפסי דג', want.col.n]);
      else if (want.kind === 'num') Voice.say(['תפסי את הדג עם המספר', NUM[want.num - 1]]);
      else if (want.kind === 'count') Voice.say(['תפסי', HOW[want.n], 'דגים']);
      else Voice.say(['תפסי', HOW[want.n], 'דגים', want.col.p]);
    }
    function paintAsk() {
      const mini = c => `<span class="fi-mini">${fishSVG(c)}</span>`;
      let h = '🎣 ';
      if (want.kind === 'color') h += mini(want.col.c);
      else if (want.kind === 'num') h += `<span class="fi-num">${want.num}</span>`;
      else {
        const c = want.col ? want.col.c : '#b8c4d6';
        h += Array.from({ length: want.n }, (_, i) => `<span class="fi-slot${i < got ? ' on' : ''}">${mini(c)}</span>`).join('');
      }
      ask.innerHTML = h;
    }
    ask.onclick = () => { Sound.tap(); idleT = 0; sayAsk(); };

    function matches(f) {
      if (want.kind === 'color') return f.col === want.col;
      if (want.kind === 'num') return f.num === want.num;
      if (want.kind === 'count') return true;
      return f.col === want.col;
    }

    function spawn(list) {
      fish.forEach(f => f.el.remove()); fish = [];
      const W = pond.clientWidth || 600, H = pond.clientHeight || 400;
      const sz = Math.max(70, Math.min(130, W / 6));
      list.forEach((d, i) => {
        const e = el('button', 'fi-fish', `<span class="fi-body">${fishSVG(d.col.c)}</span>${d.num ? `<b class="fi-n">${d.num}</b>` : ''}`);
        e.style.width = sz + 'px'; e.style.height = sz * .6 + 'px'; e.style.setProperty('--i', i);
        e.setAttribute('aria-label', d.num ? String(d.num) : I18n.t(d.col.n));
        const lane = (i + .5) / list.length;
        const f = { ...d, el: e, w: sz, x: rand(0, Math.max(1, W - sz)), y: 12 + lane * Math.max(40, H - sz * .6 - 24),
          vx: (Math.random() < .5 ? -1 : 1) * rand(26, 46) * (lv >= 2 ? 1.2 : 1), ph: rand(0, 6), out: false };
        e.onclick = ev => { ev.stopPropagation(); tapFish(f); };
        pond.appendChild(e); fish.push(f);
      });
    }

    function newRound() {
      got = 0; misses = 0; busy = false; idleT = 0; nudges = 0;
      const cols = shuffle(COLS);
      let list = [];
      if (lv === 0) {
        want = { kind: 'color', col: cols[0] };
        const others = cols.slice(1, 3 + Math.min(1, r));
        list = [want.col, ...others, ...others.slice(0, 1 + (r > 1 ? 1 : 0))].map(col => ({ col }));
      } else if (lv === 1) {
        const nums = shuffle([1, 2, 3, 4, 5]).slice(0, 4);
        want = { kind: 'num', num: nums[0] };
        list = nums.map((num, i) => ({ col: cols[i % cols.length], num }));
      } else if (lv === 2) {
        want = { kind: 'count', n: [2, 3, 4][r] || 3 };
        list = Array.from({ length: want.n + 2 }, (_, i) => ({ col: cols[i % 5] }));
      } else {
        want = { kind: 'both', col: cols[0], n: [2, 3, 3][r] || 2 };
        const others = cols.slice(1, 4);
        list = [...Array(want.n).fill(want.col), ...others, others[0]].map(col => ({ col }));
      }
      spawn(shuffle(list));
      paintAsk();
      s.later(sayAsk, r === 0 ? 1600 : 500);
    }

    function hintNow() {
      fish.forEach(f => f.el.classList.remove('lv-hint'));
      const g = fish.find(f => !f.out && matches(f));
      if (g) { void g.el.offsetWidth; g.el.classList.add('lv-hint'); }
    }

    function tapFish(f) {
      Sound.init(); idleT = 0;
      if (busy || f.out || !want) return;
      if (!matches(f)) {
        misses++; Sound.boing();
        f.el.classList.remove('shake'); void f.el.offsetWidth; f.el.classList.add('shake');
        f.vx = -f.vx * 1.4;
        if (want.kind === 'num') Voice.say(['זה המספר', NUM[f.num - 1]]);
        else Voice.say(['זה דג', f.col.n]);
        if (misses >= 2) hintNow();
        return;
      }
      catchIt(f);
    }

    function catchIt(f) {
      busy = true; f.out = true;
      const pr = pond.getBoundingClientRect(), fr = f.el.getBoundingClientRect();
      const line = el('div', 'fi-line'); line.style.left = (fr.left - pr.left + fr.width / 2) + 'px';
      pond.appendChild(line); void line.offsetWidth;
      line.style.height = (fr.top - pr.top + fr.height * .35) + 'px';
      Sound.whoosh();
      s.later(() => {
        f.el.classList.add('up'); line.style.height = '0px';
        Sound.tone(300, .25, { to: 900, vol: .12 });
      }, 380);
      s.later(() => {
        line.remove(); f.el.remove();
        got++; total++; cntEl.textContent = total;
        bucket.classList.remove('bump'); void bucket.offsetWidth; bucket.classList.add('bump');
        const c = center(bucket); FX.burst(c.x, c.y - 20, ['💧', '✨', '🐟'], 7, 26);
        Sound.ding(got + 3);
        misses = 0; fish.forEach(q => q.el.classList.remove('lv-hint'));
        const need = want.n || 1;
        paintAsk();
        if (got >= need) roundDone();
        else { busy = false; Voice.say(NUM[got - 1]); }
      }, 1000);
    }

    function roundDone() {
      $$('.fi-dots i', root)[r].classList.add('on');
      const c = center(pond); praise(c.x, c.y * .8);
      s.later(() => {
        r++;
        if (r < ROUNDS) newRound();
        else celebrate({ emoji: '🎣', title: 'הדלי מלא דגים! איזו דייגת!', stars: 3, again: () => App.restart() });
      }, 1900);
    }

    s.onFrame((dt, now) => {
      const W = pond.clientWidth, H = pond.clientHeight;
      fish.forEach(f => {
        if (f.out) return;
        f.x += f.vx * dt;
        if (f.x < 0) { f.x = 0; f.vx = Math.abs(f.vx); }
        if (f.x > W - f.w) { f.x = Math.max(0, W - f.w); f.vx = -Math.abs(f.vx); }
        if (Math.abs(f.vx) > 50) f.vx *= 1 - dt * .8;   // אחרי בהלה – נרגע
        f.y = Math.min(f.y, Math.max(8, H - f.w * .6 - 8));
        const bob = Math.sin(now / 600 + f.ph) * 6;
        f.el.style.transform = `translate(${f.x.toFixed(1)}px,${(f.y + bob).toFixed(1)}px)`;
        f.el.classList.toggle('right', f.vx > 0);
      });
    });

    // ילדה שלא נוגעת: אחרי 12 שניות מזכירים מה צריך, ובפעם השנייה גם מאירים דג נכון
    s.every(() => {
      if (busy || !want) return;
      idleT++;
      if (idleT >= 12 && nudges < 3) { idleT = 0; nudges++; sayAsk(); if (nudges >= 2) hintNow(); }
    }, 1000);

    // הבריכה מקבלת גודל רק אחרי שהפס התחתון נכנס – מחכים רגע לפני הדגים הראשונים
    s.later(newRound, 60);
  }
});
