'use strict';
/* 👀 אני רואה – משפט קצר מהמילים של "דברי איתי".
   עברית וספרדית: אנגלית. אנגלית: ספרדית. קול המכשיר, בלי ציון להגייה. */
const SENT = {
  learn() { return (typeof I18n !== 'undefined' && I18n.lang === 'en') ? 'es' : 'en'; },
  text(row) { return this.learn() === 'es' ? row.es : row.en; },
  code() { return this.learn() === 'es' ? 'es-ES' : 'en-US'; },
  see: [
    { e: '🐱', en: 'I see a cat', es: 'Veo un gato' },
    { e: '🐶', en: 'I see a dog', es: 'Veo un perro' },
    { e: '🐰', en: 'I see a rabbit', es: 'Veo un conejo' },
    { e: '🐦', en: 'I see a bird', es: 'Veo un pájaro' }
  ],
  want: [
    { e: '🍎', en: 'I want an apple', es: 'Quiero una manzana' },
    { e: '🍌', en: 'I want a banana', es: 'Quiero un plátano' },
    { e: '💧', en: 'I want water', es: 'Quiero agua' },
    { e: '🍞', en: 'I want bread', es: 'Quiero pan' }
  ],
  order: [
    { parts: ['👀', '🐱'], extra: '🐶', en: 'I see a cat', es: 'Veo un gato' },
    { parts: ['👀', '🐶'], extra: '🐰', en: 'I see a dog', es: 'Veo un perro' },
    { parts: ['😋', '🍎'], extra: '🍌', en: 'I want an apple', es: 'Quiero una manzana' },
    { parts: ['😋', '💧'], extra: '🍞', en: 'I want water', es: 'Quiero agua' }
  ]
};

registerGame({
  id: 'sentence', name: 'אני רואה', emoji: '👀', color: '#48bfe3', say: 'בואי נגיד משפט!',
  levels: [
    { name: 'אני רואה', emoji: '👀' },
    { name: 'אני רוצה', emoji: '😋' },
    { name: 'לפי הסדר', emoji: '🔢' }
  ],
  lines: ['בואי נגיד משפט!', 'שימי לפי הסדר', 'יופי של משפט!', 'תקשיבי', 'עכשיו את', 'אמרתי!', 'יופי, אמרת!'],
  mount(root, s) {
    const lv = s.level || 0;
    const rows = shuffle(lv === 1 ? SENT.want : lv === 2 ? SENT.order : SENT.see);
    const tr = t => (typeof I18n !== 'undefined' ? I18n.t(t) : t);
    let i = 0, job = 0, micStop = () => {}, deafUntil = 0;
    root.innerHTML = `<div class="spk">
      <div class="spk-dots">${rows.map(() => '<i></i>').join('')}</div>
      <div class="spk-phase"></div>
      <button type="button" class="spk-pic"></button>
      <div class="spk-slots" hidden></div>
      <div class="spk-word" dir="ltr"></div>
      <div class="spk-choices" hidden></div>
      <button type="button" class="spk-go" hidden></button>
    </div>`;
    const phase = $('.spk-phase', root), pic = $('.spk-pic', root), slots = $('.spk-slots', root);
    const wordEl = $('.spk-word', root), choices = $('.spk-choices', root), go = $('.spk-go', root);
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    s.cleanups.push(stopMic);

    function sayLine(text, rate, done) { Voice.foreign(text, SENT.code(), rate, done); }
    function listen(onHeard) {
      stopMic();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      let stopped = false;
      micStop = () => { stopped = true; };
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(stream => {
        if (stopped || !s.alive) { stream.getTracks().forEach(t => t.stop()); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
        const data = new Uint8Array(an.fftSize);
        let loud = 0, last = performance.now(), raf = 0;
        const loop = now => {
          if (stopped || !s.alive) return;
          an.getByteTimeDomainData(data);
          let sum = 0;
          for (let k = 0; k < data.length; k++) { const v = (data[k] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / data.length);
          const dt = Math.min(80, now - last); last = now;
          if (!s.paused && now >= deafUntil && rms > .07) loud += dt; else loud *= .55;
          if (loud > 450) { onHeard(); return; }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        micStop = () => { stopped = true; cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); };
      }).catch(() => {});
    }
    function paintDots() { $$('.spk-dots i', root).forEach((d, n) => d.classList.toggle('on', n < i)); }

    function sayPhase(row) {
      const text = SENT.text(row), mine = ++job, emoji = row.e || row.parts.join('');
      let done = false;
      stopMic();
      pic.hidden = false; pic.textContent = emoji; slots.hidden = true; choices.hidden = true;
      phase.textContent = tr('עכשיו את'); wordEl.textContent = text;
      go.hidden = true; go.classList.remove('pulse');
      const pass = () => {
        if (done || mine !== job || !s.alive) return;
        done = true; stopMic(); Sound.chime();
        praise(center(pic).x, center(pic).y, ['יופי, אמרת!']);
        i++; paintDots();
        s.later(next, 900);
      };
      go.onclick = () => { Sound.pop(); pass(); };
      pic.onclick = () => {
        if (mine !== job) return;
        Sound.init(); deafUntil = performance.now() + 2200;
        Voice.stop(); sayLine(text, .85, () => { deafUntil = performance.now() + 400; });
      };
      const arm = () => { if (done || mine !== job || !s.alive) return; deafUntil = performance.now() + 600; listen(pass); };
      Voice.say('עכשיו את', arm);
      s.later(arm, 2200);
      s.later(() => { if (done || mine !== job) return; go.hidden = false; go.textContent = tr('אמרתי!'); go.classList.add('pulse'); }, 4000);
    }

    function pickPhase(row) {
      const text = SENT.text(row), mine = ++job;
      const pool = (lv === 1 ? SENT.want : SENT.see).map(r => r.e);
      const opts = shuffle([row.e].concat(shuffle(pool.filter(e => e !== row.e)).slice(0, 2)));
      pic.hidden = true; slots.hidden = true; go.hidden = true;
      wordEl.textContent = text; phase.textContent = tr('איפה זה?');
      choices.hidden = false;
      choices.innerHTML = opts.map(e => `<button type="button">${e}</button>`).join('');
      Voice.say('תקשיבי', () => { if (mine === job) sayLine(text, .9); });
      $$('button', choices).forEach(b => b.onclick = () => {
        if (mine !== job) return;
        Sound.init();
        if (b.textContent !== row.e) {
          Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          Voice.stop(); sayLine(text, .85); return;
        }
        job++; Sound.ding(i % 6);
        s.later(() => sayPhase(row), 350);
      });
    }

    function orderPhase(row) {
      const text = SENT.text(row), mine = ++job;
      let at = 0, misses = 0;
      pic.hidden = true; go.hidden = true; choices.hidden = false;
      slots.hidden = false;
      wordEl.textContent = text; phase.textContent = tr('שימי לפי הסדר');
      const paintSlots = () => { slots.innerHTML = row.parts.map((p, n) => `<i class="${n < at ? 'on' : ''}">${n < at ? p : ''}</i>`).join(''); };
      const tray = () => {
        const left = row.parts.slice(at).concat([row.extra]);
        choices.innerHTML = shuffle(left).map(e => `<button type="button">${e}</button>`).join('');
        $$('button', choices).forEach(b => b.onclick = () => tap(b));
      };
      const tap = b => {
        if (mine !== job) return;
        Sound.init();
        if (b.textContent !== row.parts[at]) {
          misses++; Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          Voice.stop(); sayLine(text, .85);
          if (misses >= 2) { const hint = $$('button', choices).find(x => x.textContent === row.parts[at]); if (hint) hint.classList.add('lv-hint'); }
          return;
        }
        at++; Sound.ding(at); paintSlots();
        if (at >= row.parts.length) { job++; s.later(() => sayPhase(row), 400); return; }
        tray();
      };
      paintSlots(); tray();
      Voice.say('שימי לפי הסדר', () => { if (mine === job) sayLine(text, .9); });
    }

    function next() {
      if (i >= rows.length) { celebrate({ emoji: '👀', title: 'יופי של משפט!', stars: 3, again: () => App.restart() }); return; }
      paintDots();
      const row = rows[i];
      if (row.parts) orderPhase(row); else pickPhase(row);
    }
    Voice.say('בואי נגיד משפט!');
    s.later(next, 700);
  }
});
