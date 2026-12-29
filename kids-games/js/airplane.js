'use strict';
/* ✈️ הטייס הקטן – מטוס חמוד טס בשמיים ואוסף יהלומים. נוגעים/גוררים את האצבע והמטוס עף לשם.
   ברמות גבוהות יש עננים שצריך לעקוף (רק נתקלים בעדינות, בלי פסילה). */
const AIRPLANE = {
  lines: ['הטייס הקטן! אספי את היהלומים', 'הזיזי את האצבע כדי לטוס', 'יופי! ממשיכים!',
    'חצי דרך!', 'כמעט שם!', 'עוד יהלום אחד!', 'אספת את כולם! כל הכבוד!', 'ברק!', 'נוצץ!'],
  GEMS: [
    { c: '#ff70a6', h: '#ffc2dc', s: '#d4467a' },
    { c: '#4cc9f0', h: '#b8eeff', s: '#2a9ec8' },
    { c: '#ffd60a', h: '#fff3a0', s: '#d4a900' },
    { c: '#9b5de5', h: '#d6c2ff', s: '#6e3ab8' },
    { c: '#2ec27e', h: '#b0f0d0', s: '#1a9a5a' }
  ],
  GOLD: { c: '#ffd700', h: '#fff9c4', s: '#c8a600' }
};

registerGame({
  id: 'airplane', name: 'הטייס הקטן', emoji: '✈️', color: '#4cc9f0', say: 'הטייס הקטן! אספי את היהלומים',
  levels: [
    { name: 'חמש', emoji: '💎' },
    { name: 'שמונה', emoji: '💎' },
    { name: 'שתים עשרה', emoji: '🌟' },
    { name: 'חמש עשרה', emoji: '⭐' }
  ],
  lines: () => AIRPLANE.lines,
  mount(root, s) {
    const lv = s.level || 0;
    const GOAL = [5, 8, 12, 15][lv];
    const SPEED = [180, 210, 240, 260][lv];
    const CLOUD_COUNT = [0, 0, 3, 5][lv];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.innerHTML = `<div class="sn"><div class="sn-hud"><span class="sn-goal">${Array.from({ length: GOAL }, () => '<i></i>').join('')}</span></div>
      <div class="sn-field"><canvas></canvas><div class="sn-tip" aria-hidden="true">👆</div></div></div>`;
    const wrap = $('.sn-field', root), cv = $('canvas', root), ctx = cv.getContext('2d'), tip = $('.sn-tip', root);
    const marks = $$('.sn-goal i', root);

    let W = 0, H = 0, U = 40, DPR = 1;
    let plane = null, target = null;
    let gems = [], clouds = [], sparks = [], trail = [];
    let eaten = 0, done = false, t = 0, idle = 0, nudges = 0, touched = false;
    let propAng = 0, tilt = 0, lastDir = 1;
    // decorative background birds
    let bgBirds = [];

    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      const r = wrap.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      U = Math.max(22, Math.min(56, Math.min(W, H) / 10));
      if (plane) { plane.x = Math.min(Math.max(plane.x, U), W - U); plane.y = Math.min(Math.max(plane.y, U), H - U); }
    }

    function placeGem(i) {
      const m = U * 2;
      let p, tries = 0;
      do {
        p = { x: rand(m, Math.max(m + 1, W - m)), y: rand(m, Math.max(m + 1, H - m)) };
        tries++;
      } while (tries < 40 && (
        (plane && Math.hypot(p.x - plane.x, p.y - plane.y) < U * 3) ||
        clouds.some(c => Math.hypot(p.x - c.x, p.y - c.y) < c.r + U * 1.5)
      ));
      const last = i === GOAL - 1;
      return { ...p, k: last ? AIRPLANE.GOLD : AIRPLANE.GEMS[i % AIRPLANE.GEMS.length], born: t, idx: i };
    }

    function placeClouds() {
      clouds = [];
      for (let i = 0; i < CLOUD_COUNT; i++) {
        const m = U * 3;
        clouds.push({ x: rand(m, Math.max(m + 1, W - m)), y: rand(m, Math.max(m + 1, H - m)), r: U * rand(1.5, 2.2), speed: rand(.3, .8), phase: rand(0, 6.28) });
      }
    }

    function reset() {
      plane = { x: W * .3, y: H * .5 };
      eaten = 0; done = false; trail = []; sparks = [];
      placeClouds();
      gems = [];
      for (let i = 0; i < GOAL; i++) gems.push(placeGem(i));
      bgBirds = Array.from({ length: 4 }, (_, i) => ({ x: rand(0, W), y: rand(H * .05, H * .3), speed: rand(20, 50), phase: rand(0, 6.28), size: rand(.6, 1) }));
    }

    // input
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
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (dirs[e.key]) {
        e.preventDefault(); touched = true;
        const [dx, dy] = dirs[e.key];
        target = { x: plane.x + dx * U * 3, y: plane.y + dy * U * 3 };
      }
    });

    function collectGem(gem) {
      eaten++;
      if (marks[eaten - 1]) marks[eaten - 1].classList.add('on');
      Sound.ding(eaten % 8); Sound.sparkle(.1);
      if (!calm) for (let i = 0; i < 10; i++) sparks.push({ x: gem.x, y: gem.y, vx: rand(-80, 80), vy: rand(-100, 20), life: .8, c: gem.k.c });
      const r = cv.getBoundingClientRect(), px = r.left + gem.x, py = r.top + gem.y;
      FX.burst(px, py, ['✨', '💎', '⭐'], 8, 28);
      if (eaten >= GOAL) return win(px, py);
      const q25 = Math.ceil(GOAL / 4), q50 = Math.ceil(GOAL / 2), q75 = Math.ceil(GOAL * 3 / 4);
      const say = eaten === q25 ? 'יופי! ממשיכים!' : eaten === q50 ? 'חצי דרך!' : eaten === q75 ? 'כמעט שם!' : eaten === GOAL - 1 ? 'עוד יהלום אחד!' : (Math.random() < .3 ? pick(['ברק!', 'נוצץ!']) : null);
      if (say) Voice.say(say);
    }

    function win(px, py) {
      done = true; target = null;
      Sound.tada(); FX.confetti(px, py, 60);
      s.sayThen('אספת את כולם! כל הכבוד!', () => celebrate({ emoji: '✈️', title: 'אספת את כולם! כל הכבוד!', stars: 3, again: () => App.restart() }));
    }

    function step(dt) {
      if (!target) return;
      const dx = target.x - plane.x, dy = target.y - plane.y, dist = Math.hypot(dx, dy);
      if (dist < 2) { if (!down) target = null; return; }
      const speed = Math.min(SPEED, dist * 4);
      const mx = dx / dist * speed * dt, my = dy / dist * speed * dt;
      plane.x += mx; plane.y += my;
      if (dx !== 0) lastDir = dx > 0 ? 1 : -1;
      tilt += (Math.atan2(dy, Math.abs(dx)) * .3 - tilt) * 5 * dt;
      // wall bounce
      const m = U * .6;
      if (plane.x < m) { plane.x = m; if (target) target.x = Math.max(m, target.x); }
      if (plane.x > W - m) { plane.x = W - m; if (target) target.x = Math.min(W - m, target.x); }
      if (plane.y < m) { plane.y = m; if (target) target.y = Math.max(m, target.y); }
      if (plane.y > H - m) { plane.y = H - m; if (target) target.y = Math.min(H - m, target.y); }
      // cloud collision
      clouds.forEach(cl => {
        const cdx = plane.x - cl.x, cdy = plane.y - cl.y, cd = Math.hypot(cdx, cdy);
        if (cd < cl.r * .7 + U * .4) {
          const a = Math.atan2(cdy, cdx), push = cl.r * .7 + U * .4;
          plane.x = cl.x + Math.cos(a) * push;
          plane.y = cl.y + Math.sin(a) * push;
          Sound.tone(260, .1, { type: 'sine', vol: .08, to: 200 });
        }
      });
      // sparkle trail
      if (!calm && speed > 30) trail.push({ x: plane.x - mx * 2, y: plane.y + U * .3, life: .6, c: '#fff3a0' });
      // collect gems
      for (let i = gems.length - 1; i >= 0; i--) {
        if (Math.hypot(gems[i].x - plane.x, gems[i].y - plane.y) < U * 1.1) {
          collectGem(gems[i]); gems.splice(i, 1);
        }
      }
    }

    // ===== drawing =====
    function drawSky() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#7ec8e3'); g.addColorStop(.5, '#a8dcf0'); g.addColorStop(1, '#d4f0ff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // sun
      const sx = W * .88, sy = H * .1, sr = U * 1.2;
      ctx.fillStyle = 'rgba(255,240,150,.2)'; ctx.beginPath(); ctx.arc(sx, sy, sr * 2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,150,.35)'; ctx.beginPath(); ctx.arc(sx, sy, sr * 1.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe06e'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx - sr * .3, sy - sr * .3, sr * .25, 0, 7); ctx.fill();
    }

    function drawBgClouds() {
      const puffs = (x, y, s) => {
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath();
        ctx.arc(x, y, s * .7, 0, 7); ctx.arc(x + s * .6, y - s * .3, s * .5, 0, 7);
        ctx.arc(x + s * 1.1, y, s * .6, 0, 7); ctx.arc(x + s * .5, y + s * .2, s * .4, 0, 7);
        ctx.fill();
      };
      for (let i = 0; i < 5; i++) {
        const x = ((i * W * .28 + t * 12 * (1 + i * .15)) % (W + 300)) - 150;
        puffs(x, H * (.08 + (i % 3) * .06), U * (.8 + (i % 2) * .4));
      }
    }

    function drawBirds() {
      ctx.strokeStyle = '#5a7a8a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      bgBirds.forEach(b => {
        const bx = (b.x + b.speed * t) % (W + 60) - 30;
        const flap = Math.sin(t * 6 + b.phase) * 8 * b.size;
        ctx.beginPath();
        ctx.moveTo(bx - 8 * b.size, b.y + flap);
        ctx.quadraticCurveTo(bx, b.y - 4 * b.size, bx + 8 * b.size, b.y + flap);
        ctx.stroke();
      });
    }

    function drawObstacleClouds() {
      clouds.forEach(cl => {
        const wobble = Math.sin(t * cl.speed + cl.phase) * 4;
        ctx.fillStyle = 'rgba(220,230,240,.85)';
        ctx.beginPath();
        ctx.arc(cl.x + wobble, cl.y, cl.r * .5, 0, 7);
        ctx.arc(cl.x + cl.r * .35 + wobble, cl.y - cl.r * .2, cl.r * .4, 0, 7);
        ctx.arc(cl.x - cl.r * .3 + wobble, cl.y - cl.r * .15, cl.r * .35, 0, 7);
        ctx.arc(cl.x + wobble, cl.y + cl.r * .15, cl.r * .45, 0, 7);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath(); ctx.arc(cl.x - cl.r * .15 + wobble, cl.y - cl.r * .2, cl.r * .2, 0, 7); ctx.fill();
      });
    }

    function drawGem(gem) {
      const age = t - gem.born, pulse = calm ? 1 : 1 + Math.sin(age * 3) * .08;
      const born = Math.min(1, age * 3), sz = U * .7 * pulse * born;
      const { c, h, s: sh } = gem.k;
      const gx = gem.x, gy = gem.y + (calm ? 0 : Math.sin(age * 2) * U * .12);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.beginPath(); ctx.ellipse(gem.x, gem.y + U * .6, sz * .5, sz * .15, 0, 0, 7); ctx.fill();
      // diamond shape
      ctx.save(); ctx.translate(gx, gy);
      const rot = calm ? 0 : Math.sin(age * 1.5) * .15;
      ctx.rotate(rot);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, -sz); ctx.lineTo(sz * .7, 0); ctx.lineTo(0, sz * .6); ctx.lineTo(-sz * .7, 0); ctx.closePath();
      ctx.fill();
      // highlight facet
      ctx.fillStyle = h; ctx.globalAlpha = .6;
      ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz * .3, -sz * .15); ctx.lineTo(0, 0); ctx.lineTo(-sz * .3, -sz * .15); ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      // bottom facet
      ctx.fillStyle = sh; ctx.globalAlpha = .4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sz * .7, 0); ctx.lineTo(0, sz * .6); ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      // sparkle
      if (!calm) {
        const sp = Math.sin(age * 5 + gem.idx) * .5 + .5;
        ctx.fillStyle = `rgba(255,255,255,${sp * .8})`;
        ctx.beginPath(); ctx.arc(-sz * .2, -sz * .5, sz * .12, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    function drawPlane() {
      const px = plane.x, py = plane.y, S = U * 1.3;
      propAng += 25; // fast spin
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(lastDir, 1);
      ctx.rotate(tilt * lastDir);

      // shadow below
      ctx.fillStyle = 'rgba(0,0,0,.1)';
      ctx.beginPath(); ctx.ellipse(0, S * .9, S * .6, S * .12, 0, 0, 7); ctx.fill();

      // body
      const bg = ctx.createLinearGradient(0, -S * .3, 0, S * .3);
      bg.addColorStop(0, '#e8f4ff'); bg.addColorStop(.5, '#4cc9f0'); bg.addColorStop(1, '#2a9ec8');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, 0, S * .55, S * .28, 0, 0, 7);
      ctx.fill();

      // nose
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.ellipse(S * .5, 0, S * .15, S * .18, 0, 0, 7);
      ctx.fill();

      // cockpit window
      ctx.fillStyle = '#fff';
      ctx.globalAlpha = .7;
      ctx.beginPath();
      ctx.ellipse(S * .2, -S * .08, S * .18, S * .12, -.2, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;

      // top wing
      ctx.fillStyle = '#3a86ff';
      ctx.beginPath();
      ctx.moveTo(-S * .1, -S * .2);
      ctx.lineTo(S * .15, -S * .2);
      ctx.lineTo(S * .05, -S * .6);
      ctx.lineTo(-S * .2, -S * .6);
      ctx.closePath();
      ctx.fill();

      // bottom wing
      ctx.fillStyle = '#2d6dcc';
      ctx.beginPath();
      ctx.moveTo(-S * .1, S * .2);
      ctx.lineTo(S * .15, S * .2);
      ctx.lineTo(S * .05, S * .5);
      ctx.lineTo(-S * .2, S * .5);
      ctx.closePath();
      ctx.fill();

      // tail
      ctx.fillStyle = '#ff4d8d';
      ctx.beginPath();
      ctx.moveTo(-S * .45, 0);
      ctx.lineTo(-S * .65, -S * .35);
      ctx.lineTo(-S * .65, -S * .05);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-S * .45, 0);
      ctx.lineTo(-S * .65, S * .2);
      ctx.lineTo(-S * .65, S * .05);
      ctx.closePath();
      ctx.fill();

      // propeller
      ctx.fillStyle = '#666';
      ctx.beginPath(); ctx.arc(S * .58, 0, S * .04, 0, 7); ctx.fill();
      ctx.save();
      ctx.translate(S * .58, 0);
      ctx.rotate(propAng);
      ctx.fillStyle = 'rgba(100,100,100,.7)';
      ctx.beginPath();
      ctx.ellipse(0, -S * .2, S * .04, S * .2, 0, 0, 7);
      ctx.ellipse(0, S * .2, S * .04, S * .2, 0, 0, 7);
      ctx.fill();
      ctx.restore();

      // eyes (cute face on the plane body)
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(S * .28, -S * .04, S * .07, 0, 7); ctx.fill();
      ctx.fillStyle = '#3b2f4a';
      const blink = !calm && (t % 4.2) > 4.05;
      if (blink) {
        ctx.lineWidth = S * .03; ctx.strokeStyle = '#3b2f4a';
        ctx.beginPath(); ctx.arc(S * .28, -S * .04, S * .04, .2, Math.PI - .2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(S * .3, -S * .04, S * .04, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(S * .32, -S * .06, S * .015, 0, 7); ctx.fill();
      }

      // smile
      ctx.strokeStyle = '#3b2f4a'; ctx.lineWidth = S * .025; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(S * .32, S * .04, S * .06, .3, Math.PI - .3); ctx.stroke();

      // blush
      ctx.fillStyle = 'rgba(255,150,180,.4)';
      ctx.beginPath(); ctx.arc(S * .38, S * .06, S * .04, 0, 7); ctx.fill();

      ctx.restore();
    }

    function drawTrail() {
      trail.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / .6) * .6;
        ctx.fillStyle = p.c;
        const sz = U * .08 * (p.life / .6);
        ctx.beginPath(); ctx.arc(p.x, p.y, sz, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function drawSparks() {
      sparks.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / .8);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, U * .1, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function draw() {
      drawSky();
      drawBgClouds();
      drawBirds();
      drawObstacleClouds();
      gems.forEach(g => drawGem(g));
      drawTrail();
      drawPlane();
      drawSparks();
      // target indicator
      if (target && !done) {
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(target.x, target.y, U * .3, 0, 7); ctx.stroke();
      }
    }

    resize(); s.on(window, 'resize', resize);
    s.later(resize, 0); s.later(resize, 400);
    reset();

    s.onFrame(dt => {
      t += dt;
      trail.forEach(p => p.life -= dt); trail = trail.filter(p => p.life > 0);
      sparks.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; p.life -= dt; }); sparks = sparks.filter(p => p.life > 0);
      if (!done && touched) step(dt);
      draw();
    });

    // idle nudge
    s.every(() => {
      if (done) return;
      idle++;
      if (idle >= 10 && nudges < 3) { idle = 0; nudges++; Voice.say('הזיזי את האצבע כדי לטוס'); tip.classList.remove('gone'); }
    }, 1000);
    wrap.addEventListener('pointerdown', () => { idle = 0; });

    s.later(() => Voice.say('הזיזי את האצבע כדי לטוס'), 3600);
  }
});
