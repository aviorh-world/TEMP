'use strict';
/* 🎵 מוזיקת רקע רכה למסך הפתיחה בלבד.
   הכול נוצר כאן ב-Web Audio: תיבת נגינה איטית בסולם פנטטוני ומשטח צלילים רך. אין קבצי מוזיקה ואין רישיון של צד שלישי.
   ברירת המחדל: מוזיקה דולקת אבל חלשה מאוד, וכפתור 🎵 גלוי מכבה אותה. כפתור הצליל הראשי (🔊) משתיק הכול. */
const Ambient = {
  enabled: Store.get('music', true),
  playing: false, started: false,
  out: null, timer: 0, endTimer: 0, step: 0, next: 0,
  VOL: 0.05,                 // חלש: בערך שליש מצלילי המשחק
  BPM: 66,
  // דו מז'ור פנטטוני (דו רה מי סול לה), שתי אוקטבות
  SCALE: [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51],
  // אקורדים: דו, לה מינור, פה, סול (שני תיבות לכל אחד)
  CHORDS: [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]],
  // מנגינה קבועה וחוזרת (אינדקס בסולם, או -1 לשקט), 8 צעדים לתיבה
  TUNE: [
    [4, -1, 2, -1, 3, -1, 2, -1], [0, -1, 1, -1, 2, -1, -1, -1],
    [2, -1, 4, -1, 5, -1, 4, -1], [3, -1, 2, -1, 1, -1, -1, -1],
    [5, -1, 4, -1, 2, -1, 3, -1], [4, -1, 2, -1, 0, -1, -1, -1],
    [1, -1, 2, -1, 4, -1, 3, -1], [2, -1, 1, -1, 0, -1, -1, -1]
  ],
  ctx() { return Sound.ctx && Sound.on ? Sound.ctx : null; },
  start() {
    const splash = $('#splash');
    if (!this.enabled || this.started || this.playing || !splash?.classList.contains('on') || splash.classList.contains('out')) return;
    const c = this.ctx(); if (!c) return;
    this.playing = this.started = true;
    this.out = c.createGain(); this.out.gain.setValueAtTime(0.0001, c.currentTime);
    this.out.gain.exponentialRampToValueAtTime(this.VOL, c.currentTime + 2.5);   // נכנסת לאט
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    lp.connect(this.out); this.out.connect(Sound.master); this.filter = lp;
    this.step = 0; this.next = c.currentTime + 0.15;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 120);
    this.endTimer = setTimeout(() => this.stop(0.4), 5500);
    this.tick();
  },
  stop(fade = 0.8) {
    if (!this.playing && !this.out) return;
    this.playing = false; clearInterval(this.timer); clearTimeout(this.endTimer);
    const c = Sound.ctx, out = this.out;
    if (!c || !out) return;
    if (fade === 0) { out.disconnect(); this.out = null; return; }
    try { out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(out.gain.value || this.VOL, c.currentTime); out.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + fade); } catch (e) {}
    setTimeout(() => { try { out.disconnect(); } catch (e) {} if (this.out === out) this.out = null; }, fade * 1000 + 50);
  },
  toggle() {
    this.enabled = !this.enabled; Store.set('music', this.enabled);
    if (this.enabled) { this.started = false; Sound.init(); this.start(); } else this.stop(0);
    this.paint();
    return this.enabled;
  },
  paint() { $$('[data-music]').forEach(b => { b.textContent = this.enabled ? '🎵' : '🔕'; b.classList.toggle('off', !this.enabled); b.setAttribute('aria-pressed', String(this.enabled)); }); },
  // מתזמנים צלילים קצת קדימה, כך שגם טלפון איטי מנגן בקצב
  tick() {
    const c = this.ctx();
    if (!c || !this.out) { if (!Sound.on) this.stop(0.2); return; }
    if (document.hidden) { this.next = c.currentTime + 0.2; return; }
    const spb = 60 / this.BPM / 2;  // שמיניות
    while (this.next < c.currentTime + 0.5) {
      const bar = Math.floor(this.step / 8) % this.TUNE.length, beat = this.step % 8;
      if (beat === 0 && bar % 2 === 0) this.pad(this.CHORDS[(bar / 2) % this.CHORDS.length], this.next, spb * 16);
      const n = this.TUNE[bar][beat];
      if (n >= 0) this.bell(this.SCALE[n], this.next, 0.55);
      this.step++; this.next += spb;
    }
  },
  bell(f, t, vol = 1, dest) {
    const c = Sound.ctx; if (!c) return;
    const g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator();
    o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 3.01;   // צליל קטן של תיבת נגינה
    const g2 = c.createGain(); g2.gain.value = 0.12;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest || this.filter);
    o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + 1.7);
  },
  pad(chord, t, d) {
    const c = Sound.ctx; if (!c || !this.out) return;
    chord.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 1) * 4;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 1.4); g.gain.setValueAtTime(0.14, t + d - 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.filter); o.start(t); o.stop(t + d + 0.05);
    });
  },
  // צליל פעמון לנגיעה במסך (גם כשהמוזיקה כבויה, כל עוד הצליל הראשי דולק)
  chime(i = 0, vol = 0.16) {
    const c = this.ctx(); if (!c) return;
    const s = this.SCALE, f = s[((i % s.length) + s.length) % s.length];
    this.bell(f, c.currentTime + 0.01, vol, Sound.master);
  }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && Sound.ctx && Ambient.playing && Ambient.out) Ambient.out.gain.setTargetAtTime(0.0001, Sound.ctx.currentTime, 0.2); else if (!document.hidden && Ambient.playing && Ambient.out && Sound.ctx) Ambient.out.gain.setTargetAtTime(Ambient.VOL, Sound.ctx.currentTime, 0.6); });
