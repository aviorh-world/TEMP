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

    const fishSVG = c => { const fin = Art.mix(c, '#ffffff', .35), dark = Art.mix(c, '#5a2060', .2); return Art.shade(`<svg viewBox="0 0 120 70">
      <g class="fi-tail"><path d="M88,35 C98,14 114,6 117,12 Q110,24 110,35 Q110,46 117,58 C114,64 98,56 88,35Z" fill="${fin}"/><path d="M97,30 L109,18 M98,40 L109,52" stroke="${dark}" stroke-width="2.5" opacity=".4" stroke-linecap="round"/></g>
      <path d="M40,12 Q56,-6 78,8 L74,18Z" fill="${fin}"/><path d="M52,60 Q60,72 74,66 L68,56Z" fill="${fin}"/>
      <ellipse cx="54" cy="36" rx="46" ry="28" fill="${c}"/><path d="M22,54 Q54,70 90,50 Q74,64 54,64 Q34,64 22,54Z" fill="#fff" opacity=".35"/>
      <g stroke="${dark}" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"><path d="M62,24 q7,7 0,15 M76,28 q6,6 0,13 M66,44 q6,5 0,11"/></g>
      <path class="fi-fin" d="M50,40 Q64,38 66,50 Q54,54 48,46Z" fill="${fin}"/>
      <ellipse cx="36" cy="18" rx="15" ry="5" fill="#fff" opacity=".5" transform="rotate(-18 36 18)"/>
      <circle cx="27" cy="29" r="9.500" fill="#fff"/><circle cx="25.500" cy="29.500" r="6" fill="#2b2133"/><circle cx="23.500" cy="27" r="2.200" fill="#fff"/>
      <path d="M12,42 Q18,48 24,43" stroke="#2b2133" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="33" cy="43" rx="5" ry="3" fill="#ff7a9c" opacity=".55"/></svg>`); };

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
        e.onpointerdown = ev => { ev.stopPropagation(); ev.preventDefault(); tapFish(f); };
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
      const c = center(pond); FX.burst(c.x, c.y * .8, ['⭐', '✨', '💖'], 9, 32);
      s.sayThen(pick(PRAISE), () => {
        r++;
        if (r < ROUNDS) newRound();
        else celebrate({ emoji: '🎣', title: 'הדלי מלא דגים! איזו דייגת!', stars: 3, again: () => App.restart() });
      });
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
