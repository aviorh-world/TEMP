'use strict';
/* 🌀 התנועה המשותפת לכל המשחקים: מעבר בין מסכים, תגובה למגע, קונפטי והתפוצצות של הצלחה.
   הכול ב-transform/opacity דרך Web Animations, ובמכשיר שמבקש פחות תנועה (או בלי תמיכה) פשוט לא קורה כלום. */
const Motion = {
  get calm() { return typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion:reduce)').matches; },
  at: null,
  can(el) { return !!(el && el.animate) && !this.calm; },
  run(el, frames, opt) { return this.can(el) ? el.animate(frames, opt) : null; },
  /* מסך חדש נפתח כעיגול מהמקום שנגעו בו, מעל וילון בצבע המשחק עם הציור שלו */
  open(screen, color, emoji) {
    if (!this.can(screen)) return;
    $$('.curtain').forEach(c => c.remove());
    const p = this.at || { x: innerWidth / 2, y: innerHeight / 2 }, x = p.x, y = p.y;
    const cur = el('div', 'curtain', `<span>${emoji || ''}</span>`); cur.style.setProperty('--c', color || '#8a6cf0');
    document.body.prepend(cur);
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    this.run(cur.firstChild, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'ease-out' });
    const a = screen.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 460, delay: 190, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'backwards' });
    const done = () => cur.remove(); a.onfinish = done; a.oncancel = done; setTimeout(done, 1200);
  },
  // מעבר עדין בתוך אותו משחק (מסך שלבים ← משחק). בלי שינוי גודל, כי משחקים מודדים את עצמם בדיוק אז
  swap(root) { this.run(root, [{ transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,1.2,.4,1)' }); },
  back(screen) { this.run(screen, [{ transform: 'scale(1.06)', opacity: .2 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'ease-out' }); },
  /* כל דבר שלוחצים עליו נמעך וחוזר בקפיצה. scale נפרד מ-transform, כך שלא דורסים אנימציה של המשחק */
  PRESS: 'button,.food,.tray,.tile,.opt,.lv-node,.td-item,.card3d,.sm-pad,.key,.ld-sock',
  press(e) {
    this.at = { x: e.clientX, y: e.clientY };
    if (this.calm) return;
    const ring = el('i', 'touch-ring'); ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
    document.body.appendChild(ring);
    const a = this.run(ring, [{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 420, easing: 'ease-out' });
    if (a) a.onfinish = () => ring.remove(); else ring.remove();
    const b = e.target.closest && e.target.closest(this.PRESS);
    if (!b || b.disabled) return;
    this.run(b, [{ scale: 1 }, { scale: .88 }], { duration: 90, fill: 'forwards', easing: 'ease-out', id: 'press' });
    let timer = 0;
    const up = () => {
      clearTimeout(timer);
      removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      if (b.getAnimations) b.getAnimations().forEach(x => { if (x.id === 'press') x.cancel(); });
      this.run(b, [{ scale: .88 }, { scale: 1.09 }, { scale: .97 }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
    };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    timer = setTimeout(up, 170);   // בגרירה הפריט חוזר לגודלו מיד, ולא נשאר מכווץ מתחת לאצבע
  },
  /* ---------- קונפטי על קנבס אחד, עם כוח משיכה ---------- */
  bits: [], raf: 0, cv: null,
  confetti(x, y, n) {
    if (!this.cv) { this.cv = el('canvas'); this.cv.id = 'confetti'; document.body.appendChild(this.cv); }
    const c = this.cv.getContext && this.cv.getContext('2d'); if (!c) return false;
    const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, k = Math.min(W, H) / 420;
    if (this.cv.width !== W * d || this.cv.height !== H * d) { this.cv.width = W * d; this.cv.height = H * d; }
    const cs = ['#ff5c93', '#ffd23f', '#4f9dff', '#3fd08a', '#a06bf2', '#ff9a3c', '#52d3f5'];
    for (let i = 0; i < n && this.bits.length < 260; i++) {
      const a = rand(-Math.PI * .92, -Math.PI * .08), v = rand(4, 12.5) * k;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.15, s: rand(7, 13) * k, c: pick(cs), r: rand(0, 6), vr: rand(-.22, .22), f: rand(0, 6), vf: rand(.1, .24), k: randi(0, 2), t: 0 });
    }
    if (this.raf) return true;
    let last = performance.now();
    const step = now => {
      const dt = Math.min(3, (now - last) / 16.7); last = now;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      this.bits = this.bits.filter(b => {
        b.t += dt; b.vy += .24 * k * dt; b.vx *= Math.pow(.985, dt); b.vy *= Math.pow(.982, dt);
        b.x += (b.vx + Math.sin(b.f) * .8) * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.f += b.vf * dt;
        if (b.y > H + 30 || b.t > 210) return false;
        c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(1, Math.cos(b.f) * .85 + .15); c.globalAlpha = b.t > 160 ? (210 - b.t) / 50 : 1; c.fillStyle = b.c;
        if (b.k === 0) { c.beginPath(); c.arc(0, 0, b.s * .5, 0, 7); c.fill(); }
        else if (b.k === 1) c.fillRect(-b.s * .5, -b.s * .7, b.s, b.s * 1.4);
        else { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5, z = i % 2 ? b.s * .32 : b.s * .75; c.lineTo(Math.sin(q) * z, -Math.cos(q) * z); } c.fill(); }
        c.restore(); return true;
      });
      if (this.bits.length) this.raf = requestAnimationFrame(step); else { this.raf = 0; c.clearRect(0, 0, W, H); this.cv.remove(); this.cv = null; }
    };
    this.raf = requestAnimationFrame(step);
    return true;
  },
  init() { document.addEventListener('pointerdown', e => this.press(e), { capture: true, passive: true }); }
};
window.Motion = Motion;
