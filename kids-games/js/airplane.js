'use strict';
/* ✈️ הטייס הקטן – מסלול טיסה בשמיים כמו מרוץ מכוניות: 3 נתיבים, יריבים, יהלומים, רוחות ותהילה. */
function drawPlane(ctx, x, y, w, h, color, face, t) {
  ctx.save(); ctx.translate(x, y);
  // body
  const bg = ctx.createLinearGradient(-w * .2, -h * .5, w * .2, h * .5);
  bg.addColorStop(0, '#fff'); bg.addColorStop(.4, color); bg.addColorStop(1, color);
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, 0, w * .36, h * .45, 0, 0, 7); ctx.fill();
  // nose cone
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath(); ctx.ellipse(0, -h * .42, w * .2, h * .12, 0, 0, 7); ctx.fill();
  // wings
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * .15, -h * .05); ctx.lineTo(-w * .6, h * .05); ctx.lineTo(-w * .6, h * .15); ctx.lineTo(-w * .12, h * .08);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * .15, -h * .05); ctx.lineTo(w * .6, h * .05); ctx.lineTo(w * .6, h * .15); ctx.lineTo(w * .12, h * .08);
  ctx.closePath(); ctx.fill();
  // wing stripe
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.fillRect(-w * .55, h * .02, w * .4, h * .03);
  ctx.fillRect(w * .15, h * .02, w * .4, h * .03);
  // tail fin
  ctx.fillStyle = '#ff4d8d';
  ctx.beginPath();
  ctx.moveTo(-w * .08, h * .35); ctx.lineTo(-w * .28, h * .48); ctx.lineTo(0, h * .44); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * .08, h * .35); ctx.lineTo(w * .28, h * .48); ctx.lineTo(0, h * .44); ctx.closePath(); ctx.fill();
  // cockpit
  ctx.fillStyle = 'rgba(255,255,255,.65)';
  ctx.beginPath(); ctx.ellipse(0, -h * .18, w * .18, h * .12, 0, 0, 7); ctx.fill();
  // propeller
  if (t != null) {
    const pa = (t || 0) * 25;
    ctx.fillStyle = '#666'; ctx.beginPath(); ctx.arc(0, -h * .48, w * .04, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(0, -h * .48); ctx.rotate(pa);
    ctx.fillStyle = 'rgba(90,90,90,.7)';
    ctx.beginPath(); ctx.ellipse(-w * .2, 0, w * .18, w * .04, 0, 0, 7); ctx.ellipse(w * .2, 0, w * .18, w * .04, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  if (face) {
    // eyes
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w * .09, -h * .08, w * .08, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .09, -h * .08, w * .08, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b2f4a'; ctx.beginPath(); ctx.arc(-w * .07, -h * .09, w * .045, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .11, -h * .09, w * .045, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w * .06, -h * .1, w * .015, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .12, -h * .1, w * .015, 0, 7); ctx.fill();
    // smile
    ctx.strokeStyle = '#3b2f4a'; ctx.lineWidth = Math.max(1.5, w * .03); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -h * .02, w * .08, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
    // blush
    ctx.fillStyle = 'rgba(255,150,180,.4)';
    ctx.beginPath(); ctx.arc(-w * .18, 0, w * .04, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * .18, 0, w * .04, 0, 7); ctx.fill();
  }
  ctx.restore();
}

const PLANE_LINES = {
  start: 'החזיקי את הטיל כדי לטוס מהר!', go: 'צאו לטיסה!', count: ['שלוש', 'שתיים', 'אחת'],
  passed: 'עקפת!', first: 'את במקום הראשון!', half: 'חצי מהדרך!', near: 'עוד קצת לנחיתה!',
  places: ['ניצחת! מקום ראשון!', 'מקום שני! כל הכבוד!', 'מקום שלישי! כל הכבוד!', 'סיימת את הטיסה! כל הכבוד!'],
  wind: 'רוח! צריך לעצור', clear: 'הרוח עברה! ממשיכים לטוס!', stoppedWell: 'כל הכבוד! עצרת ברוח!', wait: 'מחכים שהרוח תעבור',
  redStop: 'ברוח חזקה עוצרים ומחכים', beep: 'היי! יש מטוס מלפנים'
};
registerGame({
  lines: () => Object.values(PLANE_LINES).flat(),
  id: 'airplane', name: 'הטייס הקטן', emoji: '✈️', color: '#4cc9f0', say: 'הטייס הקטן! בחרי מטוס',
  levels: [
    { name: 'קצר', emoji: '✈️' },
    { name: 'עוד קצת', emoji: '🛩️' },
    { name: 'מהר', emoji: '💨' },
    { name: 'אלוף', emoji: '🏆' }
  ],
  mount(root, s) {
    const PLANE_COLORS = ['#4cc9f0', '#ff70a6', '#ffd60a', '#9b5de5', '#2ec27e', '#ff9f1c'];
    const RIVALS = [['🐻', '#c08552'], ['🐰', '#cdb4db'], ['🦊', '#ff9f1c'], ['🐸', '#90be6d'], ['🐼', '#bdb2ff']];
    const L = PLANE_LINES;

    root.innerHTML = `<div class="cr"><canvas></canvas>
      <div class="cr-hud"><div class="cr-place"><b>6</b><span>/6</span></div><div class="cr-track"><div class="cr-bar"></div><i class="flag">🏁</i></div>
        <div class="cr-gems">💎 <b>0</b></div><div class="cr-light"><i></i><i></i><i></i></div></div>
      <div class="cr-msg"></div><div class="cr-count"></div>
      <button class="cr-btn cr-left" aria-label="שמאלה">⬅️</button><button class="cr-btn cr-right" aria-label="ימינה">➡️</button>
      <div class="cr-pedals"><button class="cr-stop">✋<span>עצור</span></button><button class="cr-go">🚀<span>${I18n.lang === 'es' ? '¡Más rápido!' : 'מהר!'}</span></button></div>
    </div>`;
    const wrap = $('.cr', root), cv = $('canvas', root), ctx = cv.getContext('2d');
    const gemsEl = $('.cr-gems', root), lightEl = $('.cr-light', root), msgEl = $('.cr-msg', root), countEl = $('.cr-count', root);
    const placeEl = $('.cr-place', root), barEl = $('.cr-bar', root);
    const goBtn = $('.cr-go', root), stopBtn = $('.cr-stop', root);

    let W, H, pathW, pathX, laneW, planeY, pw, ph, DPR;
    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = wrap.clientWidth; H = wrap.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      pathW = Math.min(W * .62, 480); laneW = pathW / 3; pathX = (W - pathW) / 2;
      pw = Math.min(laneW * .56, 64, H * .13); ph = pw * 1.7;
      planeY = Math.max(H * .45, Math.min(H * .66, H - 140 - ph / 2));
    }
    resize(); s.on(window, 'resize', resize);
    const laneX = l => pathX + laneW * (l + .5);

    const CRUISE = () => H * .68, FAST = () => H * 1.0, ACC = () => H * .5, BR = () => H * 1.5, BOOST = () => H * .22;
    const raceLv = s.level || 0;
    const TRACK = () => H * [48, 70, 88, 104][raceLv];

    let myColor = PLANE_COLORS[Store.get('planeColorIdx', 0)] || PLANE_COLORS[0], running = false, started = false;
    let dist = 0, speed = 0, lane = 1, px = 0, stopped = false, turbo = false, boostT = 0;
    let winds = [], rivals = [], gems = [], parts = [], finished = 0, place = 6, lastPassMsg = 0;
    let gemCount = 0, streak = 0, lastHonk = 0, t = 0, done = false, saidHalf = false, saidNear = false, nextGem = 0;
    let msgT = 0;
    // rings to fly through for sparkle bonus
    let rings = [];

    function msg(text, ms = 1800) {
      msgEl.textContent = text; msgEl.classList.add('on'); clearTimeout(msgT);
      msgT = s.later(() => msgEl.classList.remove('on'), ms);
    }

    // ===== plane picker =====
    function planePicker() {
      running = false; started = false;
      const p = el('div', 'picker carpick', `<h3>איזה מטוס? ✈️</h3><div class="opts"></div>`);
      PLANE_COLORS.forEach((c, i) => {
        const b = el('button', 'opt'); b.style.setProperty('--c', c); b.style.setProperty('--i', i);
        const m = document.createElement('canvas'); m.width = 200; m.height = 200; const mc = m.getContext('2d');
        drawPlane(mc, 100, 100, 160, 180, c, true, 0);
        b.appendChild(m); b.onclick = () => { Sound.vroom(); myColor = c; Store.set('planeColorIdx', i); p.remove(); begin(); };
        $('.opts', p).appendChild(b);
      });
      wrap.appendChild(p);
    }

    let raceGen = 0;
    function begin() {
      const gen = ++raceGen;
      dist = 0; speed = 0; lane = 1; px = laneX(1); stopped = false; turbo = false; boostT = 0;
      winds = [.34, .68].map(f => ({ d: TRACK() * f, state: 'green', t: 0, wait: 0, triggered: false }));
      const grid = [[0, 1.5], [2, 1.5], [1, 3], [0, 4.5], [2, 4.5]];
      const bases = shuffle([.62, .7, .78, .86, .92]);
      const rivalSlow = [0.72, 0.84, 0.93, 1][raceLv];
      rivals = RIVALS.map(([e, c], i) => ({ e, c, lane: grid[i][0], x: laneX(grid[i][0]), d: grid[i][1] * ph * 1.2, speed: 0, base: bases[i] * rivalSlow, cool: 0, fin: 0, far: 1.8 + i * .7, slow: .5 + i * .03 }));
      gems = []; parts = []; finished = 0; place = 6; done = false; saidHalf = saidNear = false;
      gemCount = 0; streak = 0; gemsEl.querySelector('b').textContent = 0; nextGem = H * 1.2;
      // rainbow rings
      rings = [];
      const TR = TRACK();
      for (let i = 0; i < Math.floor(TR / (H * 8)); i++) {
        rings.push({ d: H * 4 + i * H * randi(6, 10), lane: randi(0, 2), collected: false });
      }
      running = true; started = false;
      countdown(gen, 0);
    }

    function countdown(gen, i) {
      if (gen !== raceGen) return;
      const steps = ['3', '2', '1', 'צאו לטיסה! ✈️'];
      if (i >= steps.length) {
        s.later(() => {
          if (gen !== raceGen) return;
          countEl.classList.remove('on'); msg('החזיקי 🚀 כדי לטוס מהר!', 2600);
          if (running && !done) Voice.say(L.start);
        }, 400);
        return;
      }
      countEl.textContent = steps[i]; countEl.classList.remove('on'); void countEl.offsetWidth; countEl.classList.add('on');
      if (i < 3) { Voice.say(L.count[i]); Sound.tone(520, .2, { type: 'square', vol: .08 }); }
      else { Voice.say(L.go); Sound.tone(1040, .4, { type: 'square', vol: .1 }); Sound.vroom(); started = true; goBtn.classList.add('hint'); }
      s.later(() => countdown(gen, i + 1), 1000);
    }

    // ===== controls =====
    function press(btn, down, up) {
      btn.addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); btn.classList.add('down'); try { btn.setPointerCapture(e.pointerId); } catch (_) {} down(); });
      const u = () => { btn.classList.remove('down'); up && up(); };
      btn.addEventListener('pointerup', u); btn.addEventListener('pointercancel', u);
    }
    press(goBtn, go, () => turbo = false);
    press(stopBtn, brake);
    press($('.cr-left', root), () => changeLane(-1));
    press($('.cr-right', root), () => changeLane(1));
    s.on(window, 'keydown', e => {
      if (e.repeat && e.key !== 'ArrowUp') return;
      if (e.key === 'ArrowLeft') changeLane(-1); else if (e.key === 'ArrowRight') changeLane(1);
      else if (e.key === 'ArrowUp') go(); else if (e.key === 'ArrowDown' || e.key === ' ') brake();
    });
    s.on(window, 'keyup', e => { if (e.key === 'ArrowUp') turbo = false; });
    let cvp = null;
    cv.addEventListener('pointerdown', e => {
      if (!running) return; e.preventDefault(); Sound.init(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      const q = cvp = { id: e.pointerId, sx: e.clientX, x: e.clientX, t: performance.now(), swiped: false, held: false };
      s.later(() => { if (cvp === q && !q.swiped && Math.abs(q.x - q.sx) < 25) { q.held = true; go(); } }, 260);
    });
    cv.addEventListener('pointermove', e => {
      const q = cvp; if (!q || q.id !== e.pointerId) return; q.x = e.clientX;
      if (Math.abs(e.clientX - q.sx) > 40) { changeLane(Math.sign(e.clientX - q.sx)); q.swiped = true; q.sx = e.clientX; }
    });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, e => {
      const q = cvp; if (!q || q.id !== e.pointerId) return; cvp = null;
      if (q.held) turbo = false;
      else if (!q.swiped && performance.now() - q.t < 260) { const r = cv.getBoundingClientRect(); changeLane(e.clientX - r.left < r.width / 2 ? -1 : 1); }
    }));

    function go() {
      if (!running || !started) return;
      goBtn.classList.remove('hint');
      if (stopped) { stopped = false; Sound.vroom(); }
      turbo = true;
      const AW = winds.find(w => w.triggered && w.state === 'red' && w.d > dist);
      if (AW) { msg('מחכים שהרוח תעבור 🙂'); Voice.say(L.wait); }
    }
    let stopSeq = 0;
    function brake() {
      if (!running || !started) return;
      stopped = true; turbo = false; stopBtn.classList.remove('hint');
      const windAhead = () => winds.some(x => x.triggered && x.state !== 'green' && x.d - dist > -ph && x.d - dist < H * 1.3);
      const myStop = ++stopSeq;
      s.later(() => { if (stopped && myStop === stopSeq && !windAhead() && running && !done) { stopped = false; Sound.vroom(); } }, 2500);
      const WW = winds.find(x => x.triggered && x.state !== 'green' && !x.rewarded && x.d - dist > 0 && x.d - dist < H * 1.3);
      if (WW) {
        WW.rewarded = true; msg('כל הכבוד! עצרת ברוח ⭐'); Voice.say(L.stoppedWell);
        const c = center(lightEl); Stars.add(c.x, c.y, 1); Sound.chime();
      }
    }
    function changeLane(dir) {
      if (!running || !started || done) return;
      const nl = lane + dir; if (nl < 0 || nl > 2) { Sound.boing(); return; }
      if (rivals.some(r => r.lane === nl && Math.abs(r.d - dist) < ph * 1.15)) { Sound.honk(); msg('היי! יש שם מטוס 🛩️'); return; }
      lane = nl; Sound.tone(500 + dir * 80, .1, { type: 'triangle', vol: .1 });
    }

    // ===== helpers =====
    const windCap = (front) => {
      let cap = Infinity;
      winds.forEach(w => { if (w.state === 'green') return; const gap = w.d - front - 8; if (gap > -4) cap = Math.min(cap, Math.sqrt(2 * BR() * Math.max(0, gap))); });
      return cap;
    };
    const follow = (aheadSpeed, gap) => aheadSpeed + Math.sqrt(2 * BR() * Math.max(0, gap));

    function spawnGems() {
      while (dist + H * 1.3 > nextGem && nextGem < TRACK() - H) {
        const l = randi(0, 2), n = randi(3, 5);
        if (!winds.some(w => Math.abs(w.d - nextGem) < H * .6))
          for (let i = 0; i < n; i++) gems.push({ lane: l, d: nextGem + i * ph * .9, c: pick(['#4cc9f0', '#ff70a6', '#b388ff', '#2ee8b6']) });
        nextGem += H * rand(1.4, 2.2);
      }
    }

    // ===== update =====
    function update(dt) {
      t += dt;
      if (!started) return;
      spawnGems();
      const front = dist + ph / 2, TR = TRACK();

      // wind gusts (like traffic lights)
      winds.forEach(w => {
        const ahead = w.d - front;
        if (!w.triggered && ahead < H * .95 && ahead > 0) {
          w.triggered = true; w.state = 'yellow'; w.t = 0; Sound.tone(880, .15, { type: 'square', vol: .06 });
          msg('💨 רוח חזקה! צריך לעצור', 2000); Voice.say(L.wind); stopBtn.classList.add('hint');
        }
        if (!w.triggered) return;
        w.t += dt;
        if (w.state === 'yellow' && w.t > .8) { w.state = 'red'; w.t = 0; }
        if (w.state === 'red') {
          if (speed < 6) w.wait += dt;
          if (w.wait > 2.2 || w.t > 8) {
            w.state = 'green'; stopBtn.classList.remove('hint'); Sound.chime();
            msg('🌤️ הרוח עברה! ממשיכים לטוס!', 2000); Voice.say(L.clear);
            if (stopped) { stopped = false; Sound.vroom(); }
          }
          if (speed < 4 && !w.rewarded && !w.told && ahead < ph) { w.told = true; msg('💨 ברוח חזקה עוצרים ומחכים'); Voice.say(L.redStop); }
        }
      });
      const AW = winds.find(w => w.triggered && w.d - dist > -ph * .5 && w.d - dist < H * 1.2);
      if (AW) { lightEl.classList.add('on'); lightEl.dataset.s = AW.state; } else lightEl.classList.remove('on');

      // player
      boostT = Math.max(0, boostT - dt);
      let target = done ? CRUISE() * .5 : stopped ? 0 : (turbo ? FAST() : CRUISE()) + (boostT > 0 ? BOOST() : 0);
      let cap = done ? Infinity : windCap(front);
      rivals.forEach(r => {
        if (Math.abs(r.x - px) > laneW * .6) return;
        const gap = (r.d - ph / 2) - front - ph * .25;
        if (gap > -ph) {
          cap = Math.min(cap, follow(r.speed, gap));
          if (gap < ph * 1.2 && speed > r.speed + 10 && t - lastHonk > 3.5) { lastHonk = t; Sound.honk(); msg('היי! יש מטוס מלפנים ⬅️➡️'); Voice.say(L.beep); }
        }
      });
      target = Math.min(target, cap);
      if (speed < target) speed = Math.min(target, speed + ACC() * dt);
      else speed = Math.max(target, speed - BR() * 1.6 * dt);
      speed = Math.min(speed, cap);
      dist += speed * dt;
      const tx = laneX(lane), step = laneW * 5 * dt;
      px = Math.abs(tx - px) < step ? tx : px + Math.sign(tx - px) * step;

      // rivals
      const near = dist > TR * .75;
      rivals.forEach(r => {
        const gapToMe = r.d - dist;
        let tg = r.base * H;
        if (gapToMe > H * r.far) tg = Math.min(tg, H * (near ? r.slow - .08 : r.slow));
        else if (near && gapToMe > 0) tg = Math.min(tg, H * r.slow);
        else if (near) tg = Math.min(tg, Math.max(speed * .95, H * .3));
        else if (gapToMe < 0 && gapToMe > -H * 2.5) tg = Math.min(Math.max(tg, speed * 1.04), r.base * H * 1.15);
        else if (gapToMe < -H * 3) tg *= 1.12;
        if (r.fin) tg = Math.max(0, H * .3 * (1 - (r.d - TR) / (H * 1.5)));
        let rc = r.fin ? Infinity : windCap(r.d + ph / 2);
        const others = rivals.filter(o => o !== r).map(o => ({ x: o.x, lane: o.lane, d: o.d, speed: o.speed }))
          .concat([{ x: px, lane, d: dist, speed }]);
        let blocked = null;
        others.forEach(o => {
          if (Math.abs(o.x - r.x) > laneW * .6 || o.d <= r.d) return;
          const gap = o.d - r.d - ph * 1.3;
          rc = Math.min(rc, follow(o.speed, gap));
          if (gap < ph * 1.5 && o.speed < tg - 5) blocked = o;
        });
        r.cool -= dt;
        const meBehind = Math.abs(px - r.x) < laneW * .6 && r.d - dist > 0 && r.d - dist < ph * 2.2 && speed > 5;
        if ((blocked || meBehind) && r.cool <= 0 && !r.fin) {
          const opts = shuffle([r.lane - 1, r.lane + 1].filter(l => l >= 0 && l <= 2));
          for (const nl of opts) {
            if (others.every(o => o.lane !== nl || Math.abs(o.d - r.d) > ph * 1.8) && Math.abs(laneX(nl) - px) + Math.abs(dist - r.d) > ph) { r.lane = nl; break; }
          }
          r.cool = 1.4;
        }
        tg = Math.min(tg, rc);
        r.speed += Math.max(-BR() * 1.6 * dt, Math.min(ACC() * .9 * dt, tg - r.speed));
        r.speed = Math.max(0, Math.min(r.speed, rc));
        r.d += r.speed * dt;
        const rx = laneX(r.lane), rs = laneW * 3 * dt;
        r.x = Math.abs(rx - r.x) < rs ? rx : r.x + Math.sign(rx - r.x) * rs;
        if (!r.fin && r.d >= TR) r.fin = ++finished;
      });

      // gems
      gems = gems.filter(g => {
        if (g.d < dist - H * .5) { streak = 0; return false; }
        if (Math.abs(g.d - dist) < ph * .55 && Math.abs(laneX(g.lane) - px) < laneW * .45) {
          gemCount++; streak++; boostT = 1.3;
          Sound.ding(Math.min(streak, 12));
          for (let i = 0; i < 8; i++) parts.push({ x: laneX(g.lane), y: planeY - (g.d - dist), vx: rand(-160, 160), vy: rand(-220, -40), life: .6, c: g.c });
          gemsEl.querySelector('b').textContent = gemCount;
          gemsEl.classList.remove('bump'); void gemsEl.offsetWidth; gemsEl.classList.add('bump');
          return false;
        }
        return true;
      });

      // rainbow rings
      rings.forEach(r => {
        if (r.collected) return;
        if (Math.abs(r.d - dist) < ph * .6 && Math.abs(laneX(r.lane) - px) < laneW * .5) {
          r.collected = true; boostT = 2.5;
          Sound.sparkle(.15); Sound.chime();
          msg('🌈 בונוס! טיסה מהירה!', 1800);
          const c = center(wrap); FX.burst(c.x, c.y * .6, ['🌈', '⭐', '✨'], 10, 36);
        }
      });

      parts = parts.filter(p => (p.life -= dt) > 0);
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; });

      // place and distance
      if (!done) {
        const np = 1 + rivals.filter(r => r.d > dist).length;
        if (np < place && t - lastPassMsg > 2.5) {
          lastPassMsg = t;
          if (np === 1) { msg('🥇 את במקום הראשון!', 2200); Voice.say(L.first); } else { msg('עקפת! 🎉', 1400); Voice.say(L.passed); }
          Sound.sparkle();
        }
        if (np !== place) { place = np; placeEl.querySelector('b').textContent = place; placeEl.classList.remove('bump'); void placeEl.offsetWidth; placeEl.classList.add('bump'); }
        if (!saidHalf && dist > TR * .5) { saidHalf = true; msg('חצי מהדרך! 💪'); Voice.say(L.half); }
        if (!saidNear && dist > TR * .88) { saidNear = true; msg('🏁 עוד קצת לנחיתה!'); Voice.say(L.near); }
        if (dist >= TR) finishRace();
      }
      renderTrack();
    }

    function renderTrack() {
      const TR = TRACK();
      let html = rivals.map(r => `<i style="left:${Math.min(100, r.d / TR * 100)}%">${r.e}</i>`).join('');
      html += `<i class="me" style="left:${Math.min(100, dist / TR * 100)}%;--c:${myColor}"></i>`;
      barEl.innerHTML = html;
    }

    function finishRace() {
      done = true; turbo = false;
      const myPlace = finished + 1;
      place = myPlace; placeEl.querySelector('b').textContent = place;
      const medal = ['🥇', '🥈', '🥉'][myPlace - 1] || '🏁';
      const line = L.places[Math.min(myPlace, 4) - 1];
      Sound.tada(); const c = center(wrap); FX.confetti(c.x, c.y * .6, 70);
      msg(`${medal} ${line}`, 3000);
      s.sayThen(line, () => celebrate({ emoji: medal, title: line, stars: myPlace <= 2 ? 3 : 2, again: planePicker }));
    }

    // ===== drawing =====
    const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const sy = d => planeY - (d - dist);

    function draw() {
      // sky gradient
      const skyG = ctx.createLinearGradient(0, 0, 0, H);
      skyG.addColorStop(0, '#5bb5e8'); skyG.addColorStop(.4, '#7ec8e3'); skyG.addColorStop(.7, '#a8dcf0'); skyG.addColorStop(1, '#d4f0ff');
      ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, H);

      // scrolling background clouds and decorations on sides
      const TILE = 110;
      for (let i = Math.floor((dist - (H - planeY) - 100) / TILE); i < (dist + planeY + 100) / TILE; i++) {
        for (const side of [0, 1]) {
          const r = hash(i * 2 + side), r2 = hash(i * 7 + side * 3);
          const room = pathX - 30; if (room < 30) continue;
          const x = side ? pathX + pathW + 22 + r2 * room : 8 + r2 * room;
          const y = sy(i * TILE);
          if (y < -60 || y > H + 60) continue;
          if (r < .3) {
            // small cloud puff
            ctx.fillStyle = 'rgba(255,255,255,.5)';
            const sz = 18 + r2 * 20;
            ctx.beginPath(); ctx.arc(x, y, sz, 0, 7); ctx.arc(x + sz * .6, y - sz * .3, sz * .6, 0, 7); ctx.fill();
          } else if (r < .5) {
            // bird
            ctx.strokeStyle = 'rgba(90,120,140,.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
            const flap = Math.sin(t * 5 + i) * 6;
            ctx.beginPath(); ctx.moveTo(x - 10, y + flap); ctx.quadraticCurveTo(x, y - 5, x + 10, y + flap); ctx.stroke();
          } else if (r < .65) {
            // star sparkle
            ctx.fillStyle = `rgba(255,255,200,${.3 + Math.sin(t * 3 + i) * .2})`;
            ctx.font = `${14 + r2 * 10}px serif`; ctx.textAlign = 'center'; ctx.fillText('✨', x, y);
          } else if (r < .78) {
            // balloon
            const bc = ['#ff4d6d', '#3a86ff', '#ffc300', '#9b5de5', '#ff8c1a', '#2ec27e'][Math.floor(r2 * 6)];
            ctx.fillStyle = bc; ctx.beginPath(); ctx.ellipse(x, y, 10, 14, 0, 0, 7); ctx.fill();
            ctx.strokeStyle = '#888'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x + (r2 - .5) * 8, y + 36); ctx.stroke();
          }
        }
      }

      // flight path (the "road" in the sky)
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(pathX - 20, 0, pathW + 40, H);
      const pg = ctx.createLinearGradient(pathX, 0, pathX + pathW, 0);
      pg.addColorStop(0, 'rgba(200,230,255,.35)'); pg.addColorStop(.12, 'rgba(220,240,255,.25)');
      pg.addColorStop(.5, 'rgba(240,250,255,.2)'); pg.addColorStop(.88, 'rgba(220,240,255,.25)');
      pg.addColorStop(1, 'rgba(200,230,255,.35)');
      ctx.fillStyle = pg; ctx.fillRect(pathX, 0, pathW, H);

      // path edge markers (cloud puffs along edges instead of road stripes)
      const seg = 36;
      for (let i = Math.floor((dist - (H - planeY)) / seg) - 1; i < (dist + planeY) / seg + 1; i++) {
        const ey = sy(i * seg);
        if (ey < -20 || ey > H + 20) continue;
        const pulse = .6 + Math.sin(t * 2 + i * .5) * .15;
        ctx.fillStyle = `rgba(255,255,255,${i % 2 ? pulse : pulse * .5})`;
        ctx.beginPath(); ctx.arc(pathX - 6, ey, 8, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(pathX + pathW + 6, ey, 8, 0, 7); ctx.fill();
      }
      // lane dividers (dashed wind streams)
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      const dash = 46;
      for (let l = 1; l < 3; l++) for (let i = Math.floor((dist - (H - planeY)) / (dash * 2)) - 1; i < (dist + planeY) / (dash * 2) + 1; i++) {
        const dy = sy(i * dash * 2);
        if (dy < -dash || dy > H + dash) continue;
        ctx.fillRect(pathX + laneW * l - 2, dy - dash, 4, dash);
      }

      // start and finish lines
      [0, TRACK()].forEach((fd, k) => {
        const y = sy(fd), sq = pathW / 12;
        if (y < -sq * 3 || y > H + sq * 3) return;
        // cloud arch for start/finish
        ctx.fillStyle = k ? 'rgba(255,215,0,.4)' : 'rgba(255,255,255,.5)';
        for (let c = 0; c < 8; c++) {
          ctx.beginPath(); ctx.arc(pathX + c * pathW / 7, y, sq * .8, 0, 7); ctx.fill();
        }
        if (k) { ctx.font = `${sq * 2}px serif`; ctx.textAlign = 'center'; ctx.fillText('🏁', pathX - 30, y); ctx.fillText('🏁', pathX + pathW + 30, y); }
      });

      // rainbow rings
      rings.forEach(r => {
        if (r.collected) return;
        const y = sy(r.d), x = laneX(r.lane);
        if (y < -60 || y > H + 60) return;
        const rr = laneW * .4;
        const colors = ['#ff4d4d', '#ff9f1c', '#ffd60a', '#2ec27e', '#3a86ff', '#9b5de5'];
        colors.forEach((c, i) => {
          ctx.strokeStyle = c; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x, y, rr - i * 2.5, 0, 7); ctx.stroke();
        });
        // glow
        ctx.fillStyle = `rgba(255,255,200,${.15 + Math.sin(t * 4) * .1})`;
        ctx.beginPath(); ctx.arc(x, y, rr + 5, 0, 7); ctx.fill();
      });

      // wind zones (like traffic lights, but as swirling wind)
      winds.forEach(w => {
        const y = sy(w.d);
        if (y < -60 || y > H + 60) return;
        // wind line across path
        if (w.triggered && w.state !== 'green') {
          ctx.strokeStyle = w.state === 'red' ? 'rgba(255,100,100,.5)' : 'rgba(255,220,100,.5)';
          ctx.lineWidth = 4;
          for (let i = 0; i < 5; i++) {
            const wx = pathX + i * pathW / 4, wobble = Math.sin(t * 8 + i * 2) * 12;
            ctx.beginPath(); ctx.moveTo(wx, y - 20 + wobble); ctx.quadraticCurveTo(wx + pathW / 8, y + wobble, wx + pathW / 4, y - 20 + wobble); ctx.stroke();
          }
        }
        // wind indicator on the side
        const bx = pathX + pathW + 16, bw = 34, bh = 50;
        if (w.triggered && w.state !== 'green') {
          ctx.fillStyle = 'rgba(100,120,140,.8)'; rrect(ctx, bx, y - bh / 2, bw, bh, 10); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = `${bw * .7}px serif`; ctx.textAlign = 'center'; ctx.fillText('💨', bx + bw / 2, y + 8);
        }
      });

      // gems
      gems.forEach(g => {
        const x = laneX(g.lane), y = sy(g.d); if (y < -40 || y > H + 40) return;
        const k = 1 + Math.sin(t * 6 + g.d) * .08, r = laneW * .17 * k;
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.beginPath(); ctx.ellipse(4, r + 6, r * .8, r * .2, 0, 0, 7); ctx.fill();
        // diamond shape
        ctx.fillStyle = g.c;
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .7, 0); ctx.lineTo(0, r * .6); ctx.lineTo(-r * .7, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .3, -r * .2); ctx.lineTo(0, 0); ctx.lineTo(-r * .3, -r * .2); ctx.closePath(); ctx.fill();
        if (Math.sin(t * 4 + g.d) > .7) { ctx.fillStyle = '#fff'; ctx.font = `${r}px serif`; ctx.textAlign = 'center'; ctx.fillText('✨', r * .7, -r * .8); }
        ctx.restore();
      });

      // rival planes
      rivals.forEach(r => {
        const y = sy(r.d); if (y < -ph || y > H + ph) return;
        drawPlane(ctx, r.x, y, pw, ph, r.c, false, null);
        ctx.fillStyle = '#000'; ctx.font = `${pw * .66}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(r.e, r.x, y + ph * .08); ctx.textBaseline = 'alphabetic';
      });

      // my plane
      const tilt = (laneX(lane) - px) / laneW * -.12;
      ctx.save(); ctx.translate(px, planeY); ctx.rotate(tilt);
      // exhaust trail when boosting
      if (speed > CRUISE() * 1.2) {
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        for (let i = 0; i < 3; i++) ctx.fillRect(-pw * .15 + i * pw * .15, ph * .5 + (t * 500 + i * 25) % 35, 3, 14);
      }
      drawPlane(ctx, 0, 0, pw * 1.06, ph * 1.06, myColor, true, t);
      ctx.restore();

      // particles
      parts.forEach(p => { ctx.globalAlpha = Math.max(0, p.life / .6); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
    }

    s.onFrame(dt => { if (running) update(dt); draw(); });
    px = laneX(1);
    planePicker();
  }
});
