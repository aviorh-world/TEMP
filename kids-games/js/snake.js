'use strict';
/* 🐍 הנחש הרעב – נחש ירוק וחייכן זוחל לאט בגינה. נוגעים במסך והוא זוחל לשם (אפשר גם לגרור את האצבע והוא בא אחריה).
   אוכלים תפוחים והנחש גדל. אין פסילה: נחש שמגיע לקצה רק נתקל בעדינות, מסתובב וממשיך.
   מותר לעבור על עצמו. במקלדת: החצים מסובבים אותו. */
const SNAKE = {
  lines: ['הנחש הרעב! תאכלי תפוחים והוא יגדל', 'געי במסך, והנחש יבוא לשם', 'יופי! ממשיכים!', 'חצי דרך!', 'כמעט שם!', 'עוד תפוח אחד!',
    'הנחש גדול מספיק! ניצחת!', 'יאמי!', 'קראנץ׳!'],
  // תפוחים בפסטל. האחרון בכל שלב זהוב
  FRUIT: [
    { c: '#ff8f8f', d: '#f06f78', h: '#ffd0d0' },
    { c: '#a8e28a', d: '#86cc68', h: '#e1f7d2' },
    { c: '#ffb38a', d: '#f59868', h: '#ffe0cc' },
    { c: '#f7a8d2', d: '#e88abd', h: '#ffdcef' }
  ],
  GOLD: { c: '#ffd86b', d: '#f2c14a', h: '#fff3c4' }
};

registerGame({
  id: 'snake', name: 'הנחש הרעב', emoji: '🐍', color: '#7fcf9a', say: 'הנחש הרעב! תאכלי תפוחים והוא יגדל',
  levels: [
    { name: 'חמש', emoji: '🍎' },
    { name: 'שמונה', emoji: '🍏' },
    { name: 'עשר', emoji: '🍑' },
    { name: 'שתים עשרה', emoji: '⭐' }
  ],
  lines: SNAKE.lines,
  mount(root, s) {
    const lv = s.level || 0;
    const GOAL = [5, 8, 10, 12][lv];
    const PACE = [1.5, 1.65, 1.8, 1.95][lv];   // תאים בשנייה. לאט, לילדה בת 4
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.innerHTML = `<div class="sn"><div class="sn-hud"><span class="sn-goal">${Array.from({ length: GOAL }, () => '<i></i>').join('')}</span></div>
      <div class="sn-field"><canvas></canvas><div class="sn-tip" aria-hidden="true">👆</div></div></div>`;
    const wrap = $('.sn-field', root), cv = $('canvas', root), ctx = cv.getContext('2d'), tip = $('.sn-tip', root);
    const marks = $$('.sn-goal i', root);
    let W = 0, H = 0, U = 40, DPR = 1;
    let head = null, ang = 0, trail = [], len = 5, target = null, fruit = null;
    let eaten = 0, done = false, t = 0, chew = 0, bump = 0, sparks = [], idle = 0, nudges = 0, touched = false, keyTurn = 0;
    const FRUIT_EMO = ['🍎', '🍊', '🍋', '🍇', '🍓', '🫐', '🍑', '🍒', '🥝', '🍐', '🌟'];
    const ROCK_COUNT = [0, 0, 2, 3][lv];
    let rocks = [];

    function placeRocks() {
      rocks = [];
      for (let i = 0; i < ROCK_COUNT; i++) {
        const m = U * 2.5;
        rocks.push({ x: rand(m, Math.max(m + 1, W - m)), y: rand(m, Math.max(m + 1, H - m)), r: U * rand(.7, 1) });
      }
    }

    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      const r = wrap.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      U = Math.max(26, Math.min(64, Math.min(W, H) / 9));
      if (head) { head.x = Math.min(Math.max(head.x, U), W - U); head.y = Math.min(Math.max(head.y, U), H - U); }
      if (fruit && (fruit.x > W - U || fruit.y > H - U)) placeFruit();
    }

    function placeFruit() {
      const m = U * 1.3;
      let p, tries = 0;
      do {
        p = { x: rand(m, Math.max(m + 1, W - m)), y: rand(m, Math.max(m + 1, H - m)) };
        tries++;
      } while (tries < 60 && (
        (head && Math.hypot(p.x - head.x, p.y - head.y) < U * 3) ||
        rocks.some(r => Math.hypot(p.x - r.x, p.y - r.y) < r.r + U)
      ));
      if (tries >= 60) { for (let gx = m; gx < W - m; gx += U) for (let gy = m; gy < H - m; gy += U) { if ((!head || Math.hypot(gx - head.x, gy - head.y) >= U * 3) && !rocks.some(r => Math.hypot(gx - r.x, gy - r.y) < r.r + U)) { p = { x: gx, y: gy }; break; } } }
      const last = eaten === GOAL - 1;
      fruit = { ...p, k: last ? SNAKE.GOLD : SNAKE.FRUIT[eaten % SNAKE.FRUIT.length], emo: FRUIT_EMO[eaten % FRUIT_EMO.length], born: t };
    }

    function reset() {
      head = { x: W * .3, y: H * .55 }; ang = 0; len = 5; trail = [];
      for (let i = 0; i < 60; i++) trail.push({ x: head.x - i * U * .12, y: head.y });
      placeRocks();
      placeFruit();
    }

    // נגיעה: הנחש זוחל אל המקום. גרירה: הוא בא אחרי האצבע
    let down = false;
    const toLocal = e => {
      const r = cv.getBoundingClientRect(), m = U * .7;
      return { x: Math.min(Math.max(e.clientX - r.left, m), W - m), y: Math.min(Math.max(e.clientY - r.top, m), H - m) };
    };
    wrap.addEventListener('pointerdown', e => {
      e.preventDefault(); Sound.init(); down = true; touched = true; idle = 0; tip.classList.add('gone');
      target = toLocal(e);
      try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
    });
    wrap.addEventListener('pointermove', e => { if (down) target = toLocal(e); });
    ['pointerup', 'pointercancel'].forEach(ev => wrap.addEventListener(ev, () => { down = false; }));
    s.on(window, 'keydown', e => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (k) { e.preventDefault(); target = null; keyTurn = k; touched = true; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); target = null; ang = e.key === 'ArrowUp' ? -Math.PI / 2 : Math.PI / 2; }
    });
    s.on(window, 'keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keyTurn = 0; });

    function eat() {
      eaten++; len += 2; chew = .5;
      if (marks[eaten - 1]) marks[eaten - 1].classList.add('on');
      Sound.munch(); Sound.ding(eaten % 8);
      if (!calm) for (let i = 0; i < 8; i++) sparks.push({ x: fruit.x, y: fruit.y, vx: rand(-70, 70), vy: rand(-90, 10), life: .7, c: fruit.k.c });
      const r = cv.getBoundingClientRect(), px = r.left + fruit.x, py = r.top + fruit.y;
      if (eaten >= GOAL) return win(px, py);
      const q25 = Math.ceil(GOAL / 4), q50 = Math.ceil(GOAL / 2), q75 = Math.ceil(GOAL * 3 / 4);
      const say = eaten === q25 ? 'יופי! ממשיכים!' : eaten === q50 ? 'חצי דרך!' : eaten === q75 ? 'כמעט שם!' : eaten === GOAL - 1 ? 'עוד תפוח אחד!' : (Math.random() < .35 ? pick(['יאמי!', 'קראנץ׳!']) : null);
      if (say) Voice.say(say);
      placeFruit();
    }
    function win(px, py) {
      done = true; fruit = null; target = null;
      Sound.tada(); FX.confetti(px, py, 50);
      Voice.say('הנחש גדול מספיק! ניצחת!');
      s.later(() => celebrate({ emoji: '🐍', title: 'הנחש גדול מספיק! ניצחת!', stars: 3, again: () => App.restart() }), 2600);
    }

    function step(dt) {
      // פנייה רכה אל היעד, בלי סיבובים חדים
      let want = ang;
      if (target) {
        const dx = target.x - head.x, dy = target.y - head.y;
        if (Math.hypot(dx, dy) < U * .5) target = down ? target : null;
        else want = Math.atan2(dy, dx);
      }
      if (keyTurn) want = ang + keyTurn;
      let d = want - ang; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      const turn = 3.2 * dt;
      ang += Math.max(-turn, Math.min(turn, d));
      const near = target ? Math.hypot(target.x - head.x, target.y - head.y) : Infinity;
      const v = U * PACE * (near < U ? .5 : 1);
      head.x += Math.cos(ang) * v * dt; head.y += Math.sin(ang) * v * dt;
      // קצה המסך: נתקלים בעדינות, מסתובבים וממשיכים. בלי פסילה
      const m = U * .55;
      let hitWall = false;
      if (head.x < m) { head.x = m; ang = Math.PI - ang; hitWall = true; }
      if (head.x > W - m) { head.x = W - m; ang = Math.PI - ang; hitWall = true; }
      if (head.y < m) { head.y = m; ang = -ang; hitWall = true; }
      if (head.y > H - m) { head.y = H - m; ang = -ang; hitWall = true; }
      if (hitWall && bump <= 0) { bump = .45; Sound.tone(220, .18, { type: 'sine', vol: .1, to: 180 }); if (target && !down) target = null; }
      rocks.forEach(rk => {
        const dx = head.x - rk.x, dy = head.y - rk.y, dist = Math.hypot(dx, dy);
        if (dist < rk.r + U * .4) {
          const a = Math.atan2(dy, dx);
          head.x = rk.x + Math.cos(a) * (rk.r + U * .4);
          head.y = rk.y + Math.sin(a) * (rk.r + U * .4);
          ang = a; if (bump <= 0) { bump = .3; Sound.tone(200, .12, { type: 'sine', vol: .08, to: 160 }); }
          if (target && !down) target = null;
        }
      });
      trail.unshift({ x: head.x, y: head.y });
      if (trail.length > 900) trail.length = 900;
      if (fruit && Math.hypot(fruit.x - head.x, fruit.y - head.y) < U * .85) eat();
    }

    // החוליות לאורך המסלול, במרווחים קבועים
    function body() {
      const gap = U * .42, pts = [trail[0]];
      let need = gap, acc = 0;
      for (let i = 1; i < trail.length && pts.length < len * 2 + 1; i++) {
        const a = trail[i - 1], b = trail[i], seg = Math.hypot(b.x - a.x, b.y - a.y);
        acc += seg;
        while (acc >= need && pts.length < len * 2 + 1) { const k = (acc - need) / (seg || 1); pts.push({ x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k }); need += gap; }
      }
      return pts;
    }

    function drawApple(f) {
      const pulse = calm ? 1 : 1 + Math.sin((t - f.born) * 2.4) * .04;
      const r = U * .48 * pulse, x = f.x, y = f.y;
      ctx.fillStyle = 'rgba(90,110,80,.14)'; ctx.beginPath(); ctx.ellipse(x, y + r * 1.05, r * .8, r * .22, 0, 0, 7); ctx.fill();
      ctx.fillStyle = f.k.c; ctx.beginPath();
      ctx.moveTo(x, y - r * .7);
      ctx.bezierCurveTo(x + r * .9, y - r * 1.15, x + r * 1.25, y + r * .1, x + r * .55, y + r * .9);
      ctx.bezierCurveTo(x + r * .25, y + r * 1.1, x - r * .25, y + r * 1.1, x - r * .55, y + r * .9);
      ctx.bezierCurveTo(x - r * 1.25, y + r * .1, x - r * .9, y - r * 1.15, x, y - r * .7);
      ctx.fill();
      ctx.fillStyle = f.k.h; ctx.globalAlpha = .7; ctx.beginPath(); ctx.ellipse(x - r * .45, y - r * .2, r * .16, r * .3, -.4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#9c6b4a'; ctx.lineWidth = Math.max(2, r * .12); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - r * .65); ctx.quadraticCurveTo(x + r * .05, y - r * .95, x + r * .15, y - r * 1.1); ctx.stroke();
      ctx.fillStyle = '#8fd38a'; ctx.beginPath(); ctx.ellipse(x + r * .42, y - r * .98, r * .3, r * .14, -.5, 0, 7); ctx.fill();
      // פרצוף קטן וחייכן
      ctx.fillStyle = '#5a3a44';
      ctx.beginPath(); ctx.arc(x - r * .28, y + r * .1, r * .08, 0, 7); ctx.arc(x + r * .28, y + r * .1, r * .08, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a3a44'; ctx.lineWidth = Math.max(1.5, r * .07);
      ctx.beginPath(); ctx.arc(x, y + r * .25, r * .16, .2, Math.PI - .2); ctx.stroke();
    }

    function draw() {
      // דשא רך עם פרחים קטנים
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eafbe4'); g.addColorStop(1, '#d4f2cb');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = 0; i < 9; i++) { const fx = ((i * 137) % 100) / 100 * W, fy = ((i * 61 + 23) % 100) / 100 * H; ctx.beginPath(); ctx.arc(fx, fy, U * .12, 0, 7); ctx.fill(); }
      rocks.forEach(rk => {
        ctx.fillStyle = '#b5a899'; ctx.beginPath(); ctx.arc(rk.x, rk.y, rk.r, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(rk.x - rk.r * .25, rk.y - rk.r * .3, rk.r * .4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.beginPath(); ctx.ellipse(rk.x, rk.y + rk.r * .9, rk.r * .8, rk.r * .15, 0, 0, 7); ctx.fill();
      });
      if (fruit) drawApple(fruit);
      const pts = body();
      // גוף: מהזנב לראש, חוליות עגולות בירוק מנטה עם נקודות בהירות
      for (let i = pts.length - 1; i >= 1; i--) {
        const k = i / Math.max(1, pts.length - 1), r = U * (.42 - k * .16);
        const p = pts[i];
        ctx.fillStyle = i % 2 ? '#8fdcae' : '#9fe5b9'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
        if (i % 3 === 0) { ctx.fillStyle = '#d8f7e2'; ctx.beginPath(); ctx.arc(p.x, p.y, r * .35, 0, 7); ctx.fill(); }
      }
      // ראש
      const hx = head.x, hy = head.y, R = U * .52 * (bump > 0 ? 1 + Math.sin(bump * 14) * .05 : 1);
      const cx = Math.cos(ang), sy = Math.sin(ang), nx = -sy, ny = cx;
      ctx.fillStyle = '#86d6a4'; ctx.beginPath(); ctx.arc(hx, hy, R, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(hx - R * .3, hy - R * .35, R * .3, 0, 7); ctx.fill();
      // לשון שיוצאת לאט מדי פעם
      if (!calm && (chew > 0 || Math.sin(t * 1.6) > .85)) {
        ctx.strokeStyle = '#ff8fa8'; ctx.lineWidth = Math.max(2, U * .07); ctx.lineCap = 'round';
        const tx = hx + cx * R * 1.35, ty = hy + sy * R * 1.35;
        ctx.beginPath(); ctx.moveTo(hx + cx * R * .9, hy + sy * R * .9); ctx.lineTo(tx, ty);
        ctx.lineTo(tx + cx * R * .2 + nx * R * .15, ty + sy * R * .2 + ny * R * .15);
        ctx.moveTo(tx, ty); ctx.lineTo(tx + cx * R * .2 - nx * R * .15, ty + sy * R * .2 - ny * R * .15); ctx.stroke();
      }
      const blink = !calm && (t % 4.5) > 4.35;
      [-1, 1].forEach(sd => {
        const ex = hx + cx * R * .3 + nx * sd * R * .42, ey = hy + sy * R * .3 + ny * sd * R * .42;
        if (blink || bump > .2) {
          ctx.strokeStyle = '#3b2f4a'; ctx.lineWidth = Math.max(2, R * .1);
          ctx.beginPath(); ctx.arc(ex, ey, R * .18, Math.PI * .15, Math.PI * .85); ctx.stroke();
        } else {
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, R * .28, 0, 7); ctx.fill();
          ctx.fillStyle = '#3b2f4a'; ctx.beginPath(); ctx.arc(ex + cx * R * .08, ey + sy * R * .08, R * .16, 0, 7); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + cx * R * .02 - R * .05, ey + sy * R * .02 - R * .06, R * .06, 0, 7); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,150,180,.55)'; ctx.beginPath(); ctx.arc(hx - cx * R * .05 + nx * sd * R * .66, hy - sy * R * .05 + ny * sd * R * .66, R * .14, 0, 7); ctx.fill();
      });
      // חיוך (פה פתוח כשלועסים)
      ctx.strokeStyle = '#3b6b4f'; ctx.lineWidth = Math.max(2, R * .08); ctx.lineCap = 'round';
      const mx = hx + cx * R * .62, my = hy + sy * R * .62;
      ctx.beginPath();
      if (chew > 0) { ctx.fillStyle = '#e8758f'; ctx.arc(mx, my, R * (.12 + Math.abs(Math.sin(chew * 18)) * .08), 0, 7); ctx.fill(); }
      else { ctx.moveTo(mx + nx * R * .22, my + ny * R * .22); ctx.quadraticCurveTo(mx + cx * R * .14, my + sy * R * .14, mx - nx * R * .22, my - ny * R * .22); ctx.stroke(); }
      sparks.forEach(p => { ctx.globalAlpha = Math.max(0, p.life / .7); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, U * .09, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      // יעד: עיגול רך במקום שנגעו בו
      if (target && !done) { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(target.x, target.y, U * .35, 0, 7); ctx.stroke(); }
    }

    resize(); s.on(window, 'resize', resize);
    // פס "החיים" נכנס מתחת למשחק אחרי שהוא נבנה ומקטין את הקנבס בלי אירוע resize
    s.later(resize, 0); s.later(resize, 400);
    reset();

    s.onFrame(dt => {
      t += dt; chew = Math.max(0, chew - dt); bump = Math.max(0, bump - dt);
      sparks.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; }); sparks = sparks.filter(p => p.life > 0);
      // לפני הנגיעה הראשונה הנחש מחכה ומסתכל על התפוח
      if (!done && touched) step(dt);
      else if (!done && fruit) ang = Math.atan2(fruit.y - head.y, fruit.x - head.x);
      draw();
    });

    // ילדה שלא נוגעת: אחרי 10 שניות מזכירים איך משחקים
    s.every(() => {
      if (done) return;
      idle++;
      if (idle >= 10 && nudges < 3) { idle = 0; nudges++; Voice.say('געי במסך, והנחש יבוא לשם'); tip.classList.remove('gone'); }
    }, 1000);
    wrap.addEventListener('pointerdown', () => { idle = 0; });

    wrap._dbg = () => ({ head: { ...head }, fruit: fruit && { x: fruit.x, y: fruit.y }, eaten, done, W, H, U });  // לבדיקות אוטומטיות
    s.later(() => Voice.say('געי במסך, והנחש יבוא לשם'), 3600);
  }
});
