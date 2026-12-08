'use strict';
/* 🗣️ דברי איתי – שומעים מילה, אומרים אותה, ומוצאים את התמונה.
   עברית וספרדית לומדות אנגלית. אנגלית לומדת ספרדית.
   אין קבצי קול: המילה נאמרת בקול של המכשיר. המיקרופון רק בודק שנשמע קול, בלי ציון להגייה. */
const SPEAK = {
  topics: [
    { name: 'חיות', emoji: '🐶', words: [
      { e: '🐱', en: 'cat', es: 'gato' },
      { e: '🐶', en: 'dog', es: 'perro' },
      { e: '🐰', en: 'rabbit', es: 'conejo' },
      { e: '🐦', en: 'bird', es: 'pájaro' },
      { e: '🐟', en: 'fish', es: 'pez' },
      { e: '🦁', en: 'lion', es: 'león' }
    ] },
    { name: 'אוכל', emoji: '🍎', words: [
      { e: '🍎', en: 'apple', es: 'manzana' },
      { e: '🍌', en: 'banana', es: 'plátano' },
      { e: '🍕', en: 'pizza', es: 'pizza' },
      { e: '🍦', en: 'ice cream', es: 'helado' },
      { e: '💧', en: 'water', es: 'agua' },
      { e: '🍞', en: 'bread', es: 'pan' }
    ] },
    { name: 'צבעים', emoji: '🎨', words: [
      { e: '🔴', en: 'red', es: 'rojo' },
      { e: '🔵', en: 'blue', es: 'azul' },
      { e: '🟡', en: 'yellow', es: 'amarillo' },
      { e: '🟢', en: 'green', es: 'verde' },
      { e: '🩷', en: 'pink', es: 'rosa' },
      { e: '🟠', en: 'orange', es: 'naranja' }
    ] },
    { name: 'בית', emoji: '🏠', words: [
      { e: '👩', en: 'mom', es: 'mamá' },
      { e: '👨', en: 'dad', es: 'papá' },
      { e: '✋', en: 'hand', es: 'mano' },
      { e: '⚽', en: 'ball', es: 'pelota' },
      { e: '🚗', en: 'car', es: 'coche' },
      { e: '📖', en: 'book', es: 'libro' }
    ] }
  ],
  /* שפת המסך קובעת מה לומדים. אין בחירה של הילדה. */
  learn() { return (typeof I18n !== 'undefined' && I18n.lang === 'en') ? 'es' : 'en'; },
  label(w) { return this.learn() === 'es' ? w.es : w.en; },
  code() { return this.learn() === 'es' ? 'es-ES' : 'en-US'; }
};

registerGame({
  id: 'speak', name: 'דברי איתי', emoji: '🗣️', color: '#4cc9f0', say: 'דברי איתי! תקשיבי ואז תגידי',
  levels: SPEAK.topics.map(t => ({ name: t.name, emoji: t.emoji })),
  lines: ['דברי איתי! תקשיבי ואז תגידי', 'תקשיבי', 'עכשיו את', 'אמרתי!', 'איפה זה?', 'יופי, אמרת!', 'דיברת!'],
  mount(root, s) {
    const topic = SPEAK.topics[s.level || 0] || SPEAK.topics[0];
    const words = shuffle(topic.words);
    const tr = t => (typeof I18n !== 'undefined' ? I18n.t(t) : t);
    let wi = 0, job = 0, micStop = () => {}, deafUntil = 0;
    root.innerHTML = `<div class="spk">
      <div class="spk-dots">${words.map(() => '<i></i>').join('')}</div>
      <div class="spk-phase"></div>
      <button type="button" class="spk-pic"></button>
      <div class="spk-word" dir="ltr"></div>
      <div class="spk-choices" hidden></div>
      <button type="button" class="spk-go" hidden></button>
    </div>`;
    const phase = $('.spk-phase', root), pic = $('.spk-pic', root), wordEl = $('.spk-word', root);
    const choices = $('.spk-choices', root), go = $('.spk-go', root);
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    s.cleanups.push(stopMic);

    function sayForeign(text, rate, done) {
      const mine = job;
      if (!s.alive) return;
      if (!Sound.on || !('speechSynthesis' in window)) { if (done && mine === job) done(); return; }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = SPEAK.code(); u.rate = rate; u.pitch = 1.05;
      const prefix = SPEAK.learn();
      const voices = speechSynthesis.getVoices().filter(v => (v.lang || '').toLowerCase().startsWith(prefix));
      const voice = voices.find(v => /natural|neural|premium|enhanced/i.test(v.name)) || voices[0];
      if (voice) u.voice = voice;
      const finish = () => { if (mine === job && s.alive && done) done(); };
      u.onend = finish; u.onerror = finish;
      speechSynthesis.speak(u);
    }
    function hear(text, then) {
      Voice.say('תקשיבי', () => sayForeign(text, .72, () => s.later(() => sayForeign(text, .95, then), 260)));
    }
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
          for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / data.length);
          const dt = Math.min(80, now - last); last = now;
          if (!s.paused && now >= deafUntil && rms > .07) loud += dt; else loud *= .55;
          if (loud > 450) { onHeard(); return; }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        micStop = () => {
          stopped = true; cancelAnimationFrame(raf);
          stream.getTracks().forEach(t => t.stop());
          ctx.close().catch(() => {});
        };
      }).catch(() => {});
    }

    function paintDots() {
      $$('.spk-dots i', root).forEach((d, i) => d.classList.toggle('on', i < wi));
    }
    function showPic(w) {
      pic.hidden = false; wordEl.hidden = false; choices.hidden = true;
      pic.textContent = w.e; wordEl.textContent = SPEAK.label(w);
    }

    function round() {
      if (wi >= words.length) {
        celebrate({ emoji: '🗣️', title: 'דיברת!', stars: 3, again: () => App.restart() });
        return;
      }
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      stopMic(); Voice.stop();
      paintDots(); showPic(w);
      phase.textContent = tr('תקשיבי');
      go.hidden = false; go.classList.remove('pulse'); go.textContent = tr('עכשיו את');
      go.onclick = () => { if (mine === job) { Sound.pop(); sayPhase(); } };
      pic.onclick = () => { if (mine !== job) return; Sound.init(); Voice.stop(); sayForeign(text, .8); };
      hear(text);
    }
    function sayPhase() {
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      let done = false;
      showPic(w); phase.textContent = tr('עכשיו את');
      go.hidden = true; go.classList.remove('pulse');
      const pass = spoke => {
        if (done || mine !== job || !s.alive) return;
        done = true; stopMic();
        Sound.chime(); praise(center(pic).x, center(pic).y, ['יופי, אמרת!']);
        s.later(findPhase, 900);
      };
      go.onclick = () => { Sound.pop(); pass(false); };
      pic.onclick = () => {
        if (mine !== job) return;
        Sound.init(); deafUntil = performance.now() + 1800;
        Voice.stop(); sayForeign(text, .85, () => { deafUntil = performance.now() + 400; });
      };
      const arm = () => {
        if (done || mine !== job || !s.alive) return;
        deafUntil = performance.now() + 600;
        listen(() => pass(true));
      };
      Voice.say('עכשיו את', arm);
      s.later(arm, 2200);
      s.later(() => {
        if (done || mine !== job) return;
        go.hidden = false; go.textContent = tr('אמרתי!'); go.classList.add('pulse');
      }, 4000);
    }
    function findPhase() {
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      stopMic();
      const opts = shuffle([w].concat(shuffle(topic.words.filter(x => x !== w)).slice(0, 2)));
      pic.hidden = true; phase.textContent = tr('איפה זה?');
      wordEl.hidden = false; wordEl.textContent = text;
      go.hidden = true; choices.hidden = false;
      choices.innerHTML = opts.map((o, i) => `<button type="button" data-i="${i}">${o.e}</button>`).join('');
      const ask = () => { if (mine === job) sayForeign(text, .9); };
      Voice.say('איפה זה?', ask);
      $$('button', choices).forEach(b => b.onclick = () => {
        if (mine !== job) return;
        Sound.init();
        const pickW = opts[+b.dataset.i];
        if (pickW !== w) {
          Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          Voice.stop(); sayForeign(text, .85); return;
        }
        job++; Sound.ding(wi % 8);
        const c = center(b); FX.burst(c.x, c.y, ['⭐', '✨', w.e], 8, 28);
        wi++; paintDots();
        s.later(round, 700);
      });
    }
    round();
  }
});
