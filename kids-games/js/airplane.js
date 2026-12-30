'use strict';
/* ✈️ הטייס הקטן – טיסה בחלל חשוך, חופשית, עם ירי שמפוצץ בלונים! */
function drawPlane(ctx, x, y, w, h, color, face, t) {
  ctx.save(); ctx.translate(x, y);
  const bg = ctx.createLinearGradient(-w * .2, -h * .5, w * .2, h * .5);
  bg.addColorStop(0, '#fff'); bg.addColorStop(.4, color); bg.addColorStop(1, color);
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, 0, w * .36, h * .45, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath(); ctx.ellipse(0, -h * .42, w * .2, h * .12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * .15, -h * .05); ctx.lineTo(-w * .6, h * .05); ctx.lineTo(-w * .6, h * .15); ctx.lineTo(-w * .12, h * .08);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * .15, -h * .05); ctx.lineTo(w * .6, h * .05); ctx.lineTo(w * .6, h * .15); ctx.lineTo(w * .12, h * .08);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.fillRect(-w * .55, h * .02, w * .4, h * .03);
  ctx.fillRect(w * .15, h * .02, w * .4, h * .03);
  ctx.fillStyle = '#ff4d8d';
  ctx.beginPath();
  ctx.moveTo(-w * .08, h * .35); ctx.lineTo(-w * .28, h * .48); ctx.lineTo(0, h * .44); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * .08, h * .35); ctx.lineTo(w * .28, h * .48); ctx.lineTo(0, h * .44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.65)';
  ctx.beginPath(); ctx.ellipse(0, -h * .18, w * .18, h * .12, 0, 0, 7); ctx.fill();
  if (t != null) {
    const pa = (t || 0) * 25;
    ctx.fillStyle = '#999'; ctx.beginPath(); ctx.arc(0, -h * .48, w * .04, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(0, -h * .48); ctx.rotate(pa);
    ctx.fillStyle = 'rgba(180,180,220,.7)';
    ctx.beginPath(); ctx.ellipse(-w * .2, 0, w * .18, w * .04, 0, 0, 7); ctx.ellipse(w * .2, 0, w * .18, w * .04, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  if (face) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w * .09, -h * .08, w * .08, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .09, -h * .08, w * .08, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b2f4a'; ctx.beginPath(); ctx.arc(-w * .07, -h * .09, w * .045, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .11, -h * .09, w * .045, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w * .06, -h * .1, w * .015, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .12, -h * .1, w * .015, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3b2f4a'; ctx.lineWidth = Math.max(1.5, w * .03); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -h * .02, w * .08, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,180,.4)';
    ctx.beginPath(); ctx.arc(-w * .18, 0, w * .04, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .18, 0, w * .04, 0, 7); ctx.fill();
  }
  ctx.restore();
}

const PLANE_LINES = {
  intro: 'הטייס הקטן! בחרי מטוס וטוסי בחלל!',
  go: 'צאו לטיסה!', count: ['שלוש', 'שתיים', 'אחת'],
  shoot: 'לחצי על הכפתור כדי לירות!',
  pop: 'פוצצת בלון!', combo: 'רצף פיצוצים!', great: 'מעולה!',
  hit: 'אאוץ! בלון פגע בך!', careful: 'היזהרי מהבלונים!',
  gem: 'יהלום!', star: 'כוכב בונוס!',
  half: 'חצי מהדרך!', near: 'כמעט סיימת!',
  win: 'כל הכבוד! סיימת את הטיסה!', perfect: 'מושלם! בלי פגיעות!'
};
registerGame({
  lines: () => Object.values(PLANE_LINES).flat(),
  id: 'airplane', name: 'הטייס הקטן', emoji: '✈️', color: '#1a1a2e', say: 'הטייס הקטן! בחרי מטוס וטוסי בחלל!',
  levels: [
    { name: 'קל', emoji: '✈️' },
    { name: 'בינוני', emoji: '🛩️' },
    { name: 'מהיר', emoji: '💨' },
    { name: 'אלוף', emoji: '🏆' }
  ],
  mount(root, s) {
    const PLANE_COLORS = ['#4cc9f0', '#ff70a6', '#ffd60a', '#9b5de5', '#2ec27e', '#ff9f1c'];
    const BCOLORS = ['#ff4d6d', '#3a86ff', '#ffc300', '#9b5de5', '#ff8c1a', '#2ec27e', '#ff70a6', '#00f5d4'];
    const L = PLANE_LINES;
    const lv = s.level || 0;

    root.innerHTML = `<div class="ap"><canvas></canvas>
      <div class="ap-hud">
        <div class="ap-score">💎 <b>0</b></div>
        <div class="ap-track"><div class="ap-bar"></div><i>🏁</i></div>
        <div class="ap-pops">🎈 <b>0</b></div>
      </div>
      <div class="ap-msg"></div><div class="cr-count"></div>
      <button class="ap-fire" aria-label="ירי">💥<span>ירי!</span></button>
    </div>`;
    const wrap = $('.ap', root), cv = $('canvas', root), ctx = cv.getContext('2d');
    const scoreEl = $('.ap-score', root), popsEl = $('.ap-pops', root);
    const msgEl = $('.ap-msg', root), countEl = $('.cr-count', root);
    const barEl = $('.ap-bar', root), fireBtn = $('.ap-fire', root);

    let W, H, pw, ph, DPR;
    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = wrap.clientWidth; H = wrap.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      pw = Math.min(60, W * .12, H * .1); ph = pw * 1.7;
    }
    resize(); s.on(window, 'resize', resize);

    const SPEED = () => H * [.5, .8, 1.15, 1.5][lv];
    const DIST = () => H * [28, 42, 58, 78][lv];
    const BRATE = () => [1.4, 1.0, .65, .4][lv];
    const BSPEED = () => H * [.16, .25, .34, .44][lv];

    let myColor = PLANE_COLORS[Store.get('planeColorIdx', 0)] || PLANE_COLORS[0];
    let running = false, started = false, done = false;
    let px, py, dist = 0, t = 0;
    let bullets = [], balloons = [], gems = [], parts = [], stars = [];
    let gemCount = 0, popCount = 0, hits = 0, popStreak = 0;
    let nextBalloon = 0, nextGem = 0, shakeT = 0, slowT = 0;
    let msgTimer = 0, saidHalf = false, saidNear = false;

    // star field (parallax layers)
    for (let i = 0; i < 120; i++) stars.push({ x: Math.random() * 2000, y: Math.random() * 2000, r: .5 + Math.random() * 2, s: .2 + Math.random() * .8, b: .3 + Math.random() * .7 });

    function msg(text, ms = 1800) {
      msgEl.textContent = text; msgEl.classList.add('on'); clearTimeout(msgTimer);
      msgTimer = s.later(() => msgEl.classList.remove('on'), ms);
    }

    // ===== plane picker =====
    function planePicker() {
      running = false; started = false; done = false;
      const p = el('div', 'ap-pick');
      p.innerHTML = `<h3>🚀 בחרי מטוס!</h3><div class="ap-pick-grid"></div>`;
      const grid = $('.ap-pick-grid', p);
      PLANE_COLORS.forEach((c, i) => {
        const b = el('button', 'ap-pick-btn');
        b.style.setProperty('--pc', c);
        const sz = 160, dpr = 2;
        const m = document.createElement('canvas'); m.width = sz * dpr; m.height = sz * dpr;
        m.style.width = sz + 'px'; m.style.height = sz + 'px';
        const mc = m.getContext('2d');
        mc.scale(dpr, dpr);
        const cx = sz / 2, cy = sz / 2 + 4;
        const glow = mc.createRadialGradient(cx, cy, 10, cx, cy, 55);
        glow.addColorStop(0, c + '44'); glow.addColorStop(1, 'transparent');
        mc.fillStyle = glow; mc.beginPath(); mc.arc(cx, cy, 55, 0, 7); mc.fill();
        drawPlane(mc, cx, cy, 72, 90, c, true, 0);
        b.appendChild(m);
        b.onclick = () => { Sound.vroom(); myColor = c; Store.set('planeColorIdx', i); p.remove(); begin(); };
        grid.appendChild(b);
      });
      wrap.appendChild(p);
    }

    let gen = 0;
    function begin() {
      const g = ++gen;
      dist = 0; t = 0; gemCount = 0; popCount = 0; hits = 0; popStreak = 0;
      px = W / 2; py = H * .72;
      bullets = []; balloons = []; gems = []; parts = [];
      nextBalloon = 1; nextGem = 2; shakeT = 0; slowT = 0;
      saidHalf = saidNear = false; done = false;
      scoreEl.querySelector('b').textContent = 0;
      popsEl.querySelector('b').textContent = 0;
      running = true; started = false;
      countdown(g, 0);
    }

    function countdown(g, i) {
      if (g !== gen) return;
      const steps = ['3', '2', '1', 'צאו לטיסה! 🚀'];
      if (i >= steps.length) {
        s.later(() => {
          if (g !== gen) return;
          countEl.classList.remove('on');
          msg('💥 לחצי על כפתור הירי!', 2600);
          if (running && !done) Voice.say(L.shoot);
        }, 400);
        return;
      }
      countEl.textContent = steps[i]; countEl.classList.remove('on'); void countEl.offsetWidth; countEl.classList.add('on');
      if (i < 3) { Voice.say(L.count[i]); Sound.tone(520, .2, { type: 'square', vol: .08 }); }
      else { Voice.say(L.go); Sound.tone(1040, .4, { type: 'square', vol: .1 }); Sound.vroom(); started = true; }
      s.later(() => countdown(g, i + 1), 1000);
    }

    // ===== controls: drag to move =====
    let dragging = null;
    cv.addEventListener('pointerdown', e => {
      if (!running || !started) return;
      e.preventDefault(); Sound.init();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      const r = cv.getBoundingClientRect();
      dragging = { id: e.pointerId, ox: e.clientX - r.left - px, oy: e.clientY - r.top - py };
    });
    cv.addEventListener('pointermove', e => {
      if (!dragging || dragging.id !== e.pointerId) return;
      const r = cv.getBoundingClientRect();
      px = Math.max(pw, Math.min(W - pw, e.clientX - r.left - dragging.ox));
      py = Math.max(ph, Math.min(H - ph * .6, e.clientY - r.top - dragging.oy));
    });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, e => {
      if (dragging && dragging.id === e.pointerId) dragging = null;
    }));

    // keyboard
    const keys = {};
    s.on(window, 'keydown', e => {
      keys[e.key] = true;
      if (e.key === ' ' || e.key === 'ArrowUp') shoot();
    });
    s.on(window, 'keyup', e => keys[e.key] = false);

    // fire button
    fireBtn.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); Sound.init();
      fireBtn.classList.add('down');
      shoot();
    });
    fireBtn.addEventListener('pointerup', () => fireBtn.classList.remove('down'));
    fireBtn.addEventListener('pointercancel', () => fireBtn.classList.remove('down'));

    let lastShot = 0;
    function shoot() {
      if (!running || !started || done) return;
      if (t - lastShot < .15) return;
      lastShot = t;
      Sound.tone(800 + Math.random() * 200, .08, { type: 'square', vol: .06 });
      bullets.push({ x: px - 6, y: py - ph * .5 });
      bullets.push({ x: px + 6, y: py - ph * .5 });
    }

    // ===== update =====
    function update(dt) {
      t += dt;
      if (!started) return;

      // keyboard movement
      const ms = H * .8 * dt;
      if (keys.ArrowLeft) px = Math.max(pw, px - ms);
      if (keys.ArrowRight) px = Math.min(W - pw, px + ms);

      // distance
      const spd = slowT > 0 ? SPEED() * .4 : SPEED();
      dist += spd * dt;
      slowT = Math.max(0, slowT - dt);
      shakeT = Math.max(0, shakeT - dt);

      // spawn balloons
      nextBalloon -= dt;
      if (nextBalloon <= 0 && !done) {
        nextBalloon = BRATE() * (.5 + Math.random());
        const sz = 20 + Math.random() * 25;
        balloons.push({
          x: pw + Math.random() * (W - pw * 2), y: -sz,
          r: sz, c: pick(BCOLORS),
          vy: BSPEED() * (.7 + Math.random() * .6),
          vx: (Math.random() - .5) * H * .08,
          wobble: Math.random() * 7, wobbleAmp: 10 + Math.random() * 20
        });
      }

      // spawn gems
      nextGem -= dt;
      if (nextGem <= 0 && !done) {
        nextGem = 2.5 + Math.random() * 3;
        gems.push({
          x: pw + Math.random() * (W - pw * 2), y: -20,
          vy: BSPEED() * .5,
          c: pick(['#4cc9f0', '#ff70a6', '#b388ff', '#2ee8b6', '#ffd60a']),
          star: Math.random() < .15
        });
      }

      // move bullets
      bullets.forEach(b => b.y -= H * 1.6 * dt);
      bullets = bullets.filter(b => b.y > -20);

      // move balloons
      balloons.forEach(b => {
        b.y += b.vy * dt;
        b.x += b.vx * dt + Math.sin(t * 3 + b.wobble) * b.wobbleAmp * dt;
        b.x = Math.max(b.r, Math.min(W - b.r, b.x));
      });

      // bullet-balloon collision
      balloons = balloons.filter(b => {
        for (let i = bullets.length - 1; i >= 0; i--) {
          const dx = bullets[i].x - b.x, dy = bullets[i].y - b.y;
          if (dx * dx + dy * dy < (b.r + 8) * (b.r + 8)) {
            bullets.splice(i, 1);
            popBalloon(b);
            return false;
          }
        }
        // balloon hits plane
        const dx = b.x - px, dy = b.y - py;
        if (dx * dx + dy * dy < (b.r + pw * .3) * (b.r + pw * .3)) {
          hitByBalloon(b);
          return false;
        }
        return b.y < H + b.r + 20;
      });

      // gems
      gems = gems.filter(g => {
        g.y += g.vy * dt;
        const dx = g.x - px, dy = g.y - py;
        if (dx * dx + dy * dy < (pw * .5 + 18) * (pw * .5 + 18)) {
          collectGem(g);
          return false;
        }
        return g.y < H + 30;
      });

      // particles
      parts = parts.filter(p => (p.life -= dt) > 0);
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; });

      // progress
      const D = DIST();
      if (!done) {
        if (!saidHalf && dist > D * .5) { saidHalf = true; msg('חצי מהדרך! 💪', 2000); Voice.say(L.half); }
        if (!saidNear && dist > D * .88) { saidNear = true; msg('🏁 כמעט סיימת!', 2000); Voice.say(L.near); }
        barEl.style.width = Math.min(100, dist / D * 100) + '%';
        if (dist >= D) finish();
      }
    }

    function popBalloon(b) {
      popCount++; popStreak++;
      popsEl.querySelector('b').textContent = popCount;
      popsEl.classList.remove('bump'); void popsEl.offsetWidth; popsEl.classList.add('bump');
      Sound.tone(600 + popCount * 15, .12, { type: 'triangle', vol: .08 });
      for (let i = 0; i < 10; i++) parts.push({
        x: b.x, y: b.y, vx: rand(-200, 200), vy: rand(-250, -50),
        life: .5, c: b.c, sz: 3 + Math.random() * 4
      });
      if (popStreak === 3) { msg('רצף! 🔥', 1200); Voice.say(L.combo); }
      else if (popStreak === 5) { msg('מעולה! 🌟', 1200); Voice.say(L.great); }
      else if (popStreak % 5 === 0 && popStreak > 5) { Sound.chime(); msg('💥 ' + popStreak + ' ברצף!', 1200); }
    }

    function hitByBalloon(b) {
      hits++; popStreak = 0; slowT = 1.5; shakeT = .5;
      Sound.boing();
      for (let i = 0; i < 6; i++) parts.push({
        x: b.x, y: b.y, vx: rand(-120, 120), vy: rand(-150, 50),
        life: .4, c: b.c, sz: 5
      });
      if (hits === 1) { msg('אאוץ! 🎈 בלון פגע בך!', 2000); Voice.say(L.hit); }
      else if (hits <= 3) { msg('היזהרי מהבלונים! 🎈', 1600); Voice.say(L.careful); }
      else { msg('אאוץ! 💫', 1200); }
    }

    function collectGem(g) {
      gemCount += g.star ? 3 : 1;
      scoreEl.querySelector('b').textContent = gemCount;
      scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump');
      Sound.ding(Math.min(gemCount, 12));
      if (g.star) {
        Sound.sparkle(.1);
        msg('⭐ כוכב בונוס!', 1200); Voice.say(L.star);
        for (let i = 0; i < 12; i++) parts.push({ x: g.x, y: g.y, vx: rand(-180, 180), vy: rand(-200, -40), life: .6, c: '#ffd60a', sz: 4 });
      } else {
        for (let i = 0; i < 6; i++) parts.push({ x: g.x, y: g.y, vx: rand(-140, 140), vy: rand(-180, -30), life: .5, c: g.c, sz: 3 });
      }
    }

    function finish() {
      done = true;
      const perfect = hits === 0;
      const line = perfect ? L.perfect : L.win;
      const st = perfect ? 3 : hits <= 2 ? 2 : 1;
      Sound.tada(); const c = center(wrap); FX.confetti(c.x, c.y * .6, 70);
      msg((perfect ? '✨ ' : '🏁 ') + line, 3000);
      s.sayThen(line, () => celebrate({ emoji: perfect ? '✨' : '🏆', title: line, stars: st, again: planePicker }));
    }

    // ===== drawing =====
    function draw() {
      // dark space background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#05051a'); bg.addColorStop(.5, '#0a0a2e'); bg.addColorStop(1, '#12123a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // parallax stars
      stars.forEach(st => {
        const sx = ((st.x + dist * st.s * .02) % (W + 40)) - 20;
        const sy2 = ((st.y + dist * st.s * .05) % (H + 40)) - 20;
        const twinkle = .5 + Math.sin(t * (2 + st.s) + st.x) * .5;
        ctx.globalAlpha = st.b * twinkle;
        ctx.fillStyle = st.s > .6 ? '#fff' : '#aac';
        ctx.beginPath(); ctx.arc(sx, sy2, st.r, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // occasional nebula glow
      const nebX = ((dist * .02) % (W * 2)) - W * .5;
      ctx.fillStyle = 'rgba(100,50,180,.04)';
      ctx.beginPath(); ctx.arc(W * .3 + nebX * .3, H * .4, H * .35, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(50,100,200,.03)';
      ctx.beginPath(); ctx.arc(W * .7 - nebX * .2, H * .6, H * .25, 0, 7); ctx.fill();

      // screen shake
      if (shakeT > 0) {
        const amp = shakeT * 8;
        ctx.save(); ctx.translate(rand(-amp, amp), rand(-amp, amp));
      }

      // bullets (laser beams)
      bullets.forEach(b => {
        ctx.fillStyle = '#0ff';
        ctx.shadowColor = '#0ff'; ctx.shadowBlur = 8;
        ctx.fillRect(b.x - 2, b.y - 10, 4, 10);
        ctx.shadowBlur = 0;
      });

      // balloons
      balloons.forEach(b => {
        ctx.save(); ctx.translate(b.x, b.y);
        // glow
        ctx.fillStyle = b.c + '30';
        ctx.beginPath(); ctx.arc(0, 0, b.r + 8, 0, 7); ctx.fill();
        // main balloon
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.ellipse(0, 0, b.r * .85, b.r, 0, 0, 7); ctx.fill();
        // highlight
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.ellipse(-b.r * .2, -b.r * .3, b.r * .25, b.r * .35, -.3, 0, 7); ctx.fill();
        // knot
        ctx.fillStyle = b.c; ctx.beginPath();
        ctx.moveTo(-3, b.r); ctx.lineTo(3, b.r); ctx.lineTo(0, b.r + 6); ctx.closePath(); ctx.fill();
        // string
        ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, b.r + 6);
        ctx.quadraticCurveTo(Math.sin(t * 4 + b.wobble) * 8, b.r + 20, 0, b.r + 30); ctx.stroke();
        ctx.restore();
      });

      // gems
      gems.forEach(g => {
        const k = 1 + Math.sin(t * 6 + g.x) * .1;
        ctx.save(); ctx.translate(g.x, g.y);
        if (g.star) {
          ctx.fillStyle = '#ffd60a';
          ctx.shadowColor = '#ffd60a'; ctx.shadowBlur = 12;
          ctx.font = `${22 * k}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('⭐', 0, 0);
          ctx.shadowBlur = 0;
        } else {
          const r = 12 * k;
          ctx.fillStyle = g.c;
          ctx.shadowColor = g.c; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .7, 0); ctx.lineTo(0, r * .6); ctx.lineTo(-r * .7, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.5)';
          ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .3, -r * .2); ctx.lineTo(0, 0); ctx.lineTo(-r * .3, -r * .2); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      });

      // particles
      parts.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / .6);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz || 4, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // engine trail
      if (started && !done) {
        for (let i = 0; i < 4; i++) {
          const ex = px + rand(-pw * .12, pw * .12);
          const ey = py + ph * .5 + rand(0, 16);
          const er = 2 + Math.random() * 4;
          ctx.fillStyle = `rgba(${i < 2 ? '0,255,255' : '100,180,255'},${.3 + Math.random() * .3})`;
          ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill();
        }
      }

      // my plane
      const tilt = keys.ArrowLeft ? .12 : keys.ArrowRight ? -.12 : 0;
      ctx.save(); ctx.translate(px, py); ctx.rotate(tilt);
      drawPlane(ctx, 0, 0, pw * 1.1, ph * 1.1, myColor, true, t);
      ctx.restore();

      if (shakeT > 0) ctx.restore();

      // slow overlay
      if (slowT > 0) {
        ctx.fillStyle = `rgba(255,0,80,${slowT * .06})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    s.onFrame(dt => { if (running) update(dt); draw(); });
    px = W / 2; py = H * .72;
    planePicker();
  }
});
