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
    let wi = 0, job = 0, micStop = () => {}, deafUntil = 0, micStatus = '', mineForMic = 0;
    root.innerHTML = `<div class="spk">
      <div class="spk-dots">${words.map(() => '<i></i>').join('')}</div>
      <div class="spk-phase" aria-live="polite"></div>
      <button type="button" class="spk-pic"></button>
      <div class="spk-word" dir="ltr"></div>
      <div class="spk-choices" hidden></div>
      <button type="button" class="spk-go" hidden></button>
    </div>`;
    const phase = $('.spk-phase', root), pic = $('.spk-pic', root), wordEl = $('.spk-word', root);
    const choices = $('.spk-choices', root), go = $('.spk-go', root);
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    s.cleanups.push(stopMic);

    function sayForeign(text, rate, done) { Voice.foreign(text, SPEAK.code(), rate, done); }
    const captureError = error => window.MicCapture.micMessage(error, (he, en, es) => I18n.lang === 'he' ? he : I18n.lang === 'es' ? es : en);
    function listen(onHeard) {
      stopMic();
      micStatus = '';
      if (!window.MicCapture) { phase.textContent = I18n.lang === 'he' ? 'אין גישה למיקרופון. אפשר ללחוץ על 🎤 כדי להתקדם בלי להקליט.' : I18n.lang === 'es' ? 'El micrófono no está disponible. Toca 🎤 para continuar sin grabar.' : 'Microphone is unavailable. Tap 🎤 to continue without recording.'; return; }
      mineForMic = job;
      micStop = window.MicCapture.startMic(onHeard, error => {
        if (job === mineForMic) {
          micStatus = captureError(error);
          phase.textContent = micStatus;
          go.classList.add('pulse');
        }
      }, () => !s.paused && performance.now() >= deafUntil);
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
      mineForMic = mine;
      stopMic(); Voice.stop();
      paintDots(); showPic(w);
      phase.textContent = tr('תקשיבי');
      go.hidden = false; go.classList.remove('pulse'); go.textContent = '🎤';
      go.setAttribute('aria-label', tr('עכשיו את'));
      go.setAttribute('title', tr('לחצי אם אין מיקרופון'));
      s.later(() => { if (mine === job && window.Life) Life.setPose('listen'); }, 40);
      go.onclick = () => { if (mine === job) { Sound.init(); Sound.pop(); sayPhase(); } };
      pic.onclick = () => { if (mine !== job) return; Sound.init(); sayForeign(text, .8); };
      s.later(() => { if (mine === job) sayForeign(text, .75); }, 140);
      s.later(() => { if (mine === job) sayForeign(text, .95); }, 1100);
    }
    function sayPhase() {
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      mineForMic = mine;
      let done = false;
      showPic(w); phase.textContent = tr('עכשיו את');
      go.hidden = false; go.classList.remove('pulse'); go.textContent = '🎤';
      go.setAttribute('aria-label', tr('אמרתי!'));
      go.setAttribute('title', tr('לחצי אם אין מיקרופון'));
      if (window.Life) Life.setPose('talk');
      const pass = () => {
        if (done || mine !== job || !s.alive) return;
        done = true; stopMic();
        phase.textContent = tr('יופי, אמרת!');
        Sound.chime(); praise(center(pic).x, center(pic).y, ['יופי, אמרת!']);
        s.later(findPhase, 900);
      };
      go.onclick = () => { Sound.pop(); pass(); };
      pic.onclick = () => { if (mine !== job) return; Sound.init(); deafUntil = performance.now() + 1200; sayForeign(text, .85); };
      deafUntil = performance.now() + 5000;
      listen(pass);
      sayForeign(text, .85, () => { deafUntil = performance.now() + 300; });
      s.later(() => { if (!done && mine === job) go.classList.add('pulse'); }, 2500);
    }
    function findPhase() {
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      stopMic();
      const opts = shuffle([w].concat(shuffle(topic.words.filter(x => x !== w)).slice(0, 2)));
      pic.hidden = true; phase.textContent = tr('איפה זה?');
      if (window.Life) Life.setPose('point');
      wordEl.hidden = false; wordEl.textContent = text;
      go.hidden = true; choices.hidden = false;
      choices.innerHTML = opts.map((o, i) => `<button type="button" data-i="${i}">${o.e}</button>`).join('');
      const ask = () => { if (mine === job) sayForeign(text, .9); };
      ask();
      $$('button', choices).forEach(b => b.onclick = () => {
        if (mine !== job) return;
        Sound.init();
        const pickW = opts[+b.dataset.i];
        if (pickW !== w) {
          Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          sayForeign(text, .85); return;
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
