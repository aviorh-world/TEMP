'use strict';
/* 🗣️ דברי איתי – שומעים מילה, אומרים אותה בקול, ואז מוצאים את התמונה.
   עברית וספרדית לומדות אנגלית. אנגלית לומדת ספרדית.
   אם יש זיהוי דיבור בדפדפן, בודקים שהמילה נאמרה (בלי לשלוח קול אלינו).
   בלי זיהוי: מקליטים, משמיעים לילד, וכפתור "אמרתי!". תמיד אפשר להמשיך. */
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
  learn() { return (typeof I18n !== 'undefined' && I18n.lang === 'en') ? 'es' : 'en'; },
  label(w) { return this.learn() === 'es' ? w.es : w.en; },
  code() { return this.learn() === 'es' ? 'es-ES' : 'en-US'; },
  blockers(text) {
    const out = [];
    this.topics.forEach(topic => topic.words.forEach(w => {
      if (w.en !== text) out.push(w.en);
      if (w.es !== text) out.push(w.es);
    }));
    return out;
  }
};

const SPEAK_TRIES = 3;

registerGame({
  id: 'speak', name: 'דברי איתי', emoji: '🗣️', color: '#4cc9f0', say: 'תקשיבי למילה.',
  levels: SPEAK.topics.map(t => ({ name: t.name, emoji: t.emoji })),
  lines: [
    'דברי איתי! תקשיבי ואז תגידי',
    'תקשיבי למילה.',
    'עכשיו אמרי את המילה בקול רם!',
    'יופי! אמרת את המילה!',
    'כמעט! בואי נשמע שוב.',
    'אמרי את המילה בקול רם. אחר כך לחצי אמרתי.',
    'תורך לומר את המילה',
    'בואו נשמע אותך! אמרי את המילה ואז נשמע את ההקלטה שלך.',
    'מקשיבה... דברי עכשיו.',
    'שומעים אותך! הנה ההקלטה שלך.',
    'המיקרופון לא הקליט קול. אפשר לנסות שוב או להמשיך בלי הקלטה.',
    'לא ניתן להקליט במכשיר הזה. אפשר לנסות שוב או להמשיך בלי הקלטה.',
    'לא ניתן להשמיע את ההקלטה. אפשר לנסות שוב או להמשיך בלי הקלטה.',
    'כל הכבוד!',
    'להמשיך בלי הקלטה',
    'ניסיון נוסף',
    'געי במילה כדי לשמוע אותה שוב.',
    'יופי! עכשיו נמצא את התמונה.',
    'אמרתי!',
    'עוד פעם',
    'איפה זה?'
  ],
  mount(root, s) {
    const topic = SPEAK.topics[s.level || 0] || SPEAK.topics[0];
    const words = shuffle(topic.words);
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let wi = 0, job = 0, speakGen = 0, misses = 0, mode = 'speech';
    let micStop = () => {}, recStop = () => {}, playbackUrl = null, playbackAudio = null, deafUntil = 0;
    const clearPlayback = () => {
      if (playbackAudio) { playbackAudio.pause(); playbackAudio.onended = playbackAudio.onerror = null; playbackAudio = null; }
      if (playbackUrl) { URL.revokeObjectURL(playbackUrl); playbackUrl = null; }
    };
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    const stopRec = () => { const f = recStop; recStop = () => {}; f(); };
    root.innerHTML = `<div class="spk" data-step="listen">
      <div class="spk-top">
        <div class="spk-dots">${words.map(() => '<i></i>').join('')}</div>
        <div class="spk-flow" aria-hidden="true"><span data-k="listen">👂</span><b></b><span data-k="say">🎤</span><b></b><span data-k="find">🖼️</span></div>
      </div>
      <div class="spk-phase" aria-live="polite"></div>
      <div class="spk-main">
        <button type="button" class="spk-pic"></button>
        <div class="spk-word" dir="ltr"></div>
        <button type="button" class="spk-mic" hidden>🎤</button>
        <div class="spk-choices" hidden></div>
      </div>
      <div class="spk-actions" hidden><button type="button" class="spk-said" hidden></button><button type="button" class="spk-retry" hidden></button></div>
    </div>`;
    const box = $('.spk', root), phase = $('.spk-phase', root), pic = $('.spk-pic', root), wordEl = $('.spk-word', root);
    const mic = $('.spk-mic', root), choices = $('.spk-choices', root), actions = $('.spk-actions', root);
    const said = $('.spk-said', root), retry = $('.spk-retry', root);
    s.cleanups.push(stopMic, stopRec, clearPlayback);

    function canRecord() {
      return !!(window.MicCapture && typeof window.MicCapture.startRecording === 'function' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }
    function pickMode() {
      if (window.SpeakCheck && SpeakCheck.available()) return 'speech';
      if (canRecord()) return 'record';
      return 'confirm';
    }
    mode = pickMode();

    function hush() { speakGen++; try { Voice.stop(); } catch (e) {} }
    function live(fn) {
      if (!s.alive) return;
      if (s.paused) s.hold.push(fn);
      else fn();
    }
    function sayHe(text, done) {
      const gen = speakGen;
      Voice.say(text, () => { if (gen === speakGen && s.alive) { if (done) done(); } });
    }
    function sayForeign(text, rate, done) {
      const gen = speakGen;
      Voice.foreign(text, SPEAK.code(), rate, () => { if (gen === speakGen && s.alive) { if (done) done(); } });
    }
    function pose(name) {
      const apply = () => { if (s.alive && window.Life) Life.setPose(name); };
      if (document.querySelector('#game .life-strip .kid')) apply();
      else s.later(apply, 0);
    }
    function paintDots() { $$('.spk-dots i', root).forEach((d, i) => d.classList.toggle('on', i < wi)); }
    function paintFlow(key) {
      $$('.spk-flow span', root).forEach(el => el.classList.toggle('on', el.dataset.k === key));
    }
    function step(name) { box.dataset.step = name; }
    function showWord(w) {
      pic.hidden = false; wordEl.hidden = false; choices.hidden = true;
      pic.textContent = w.e; wordEl.textContent = SPEAK.label(w);
    }
    function hideTalk() {
      mic.hidden = true; actions.hidden = true; said.hidden = true; retry.hidden = true;
    }
    function armReplay(w) {
      const again = () => { if (job && s.alive) hearAgain(w); };
      pic.onclick = again;
      wordEl.onclick = again;
      wordEl.setAttribute('role', 'button');
      wordEl.setAttribute('tabindex', '0');
      wordEl.setAttribute('aria-label', tr('געי במילה כדי לשמוע אותה שוב.'));
      wordEl.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); wordEl.click(); } };
    }
    function disarmReplay() { pic.onclick = null; wordEl.onclick = null; }

    function round() {
      if (wi >= words.length) {
        celebrate({ emoji: '🗣️', title: 'דיברת!', stars: 3, again: () => App.restart() });
        return;
      }
      misses = 0;
      const w = words[wi];
      job++;
      stopMic(); stopRec(); clearPlayback(); hush();
      paintDots();
      teach(w);
    }

    function teach(w) {
      const text = SPEAK.label(w), mine = job;
      showWord(w);
      hideTalk();
      step('listen');
      paintFlow('listen');
      phase.textContent = tr('תקשיבי למילה.');
      pose('talk');
      mic.setAttribute('aria-label', tr('עכשיו אמרי את המילה בקול רם!'));
      armReplay(w);
      sayHe('תקשיבי למילה.', () => sayForeign(text, .72, () => { if (mine === job) promptSay(w); }));
    }

    function hearAgain(w) {
      if (!s.alive) return;
      stopMic(); stopRec(); clearPlayback();
      hush();
      const text = SPEAK.label(w);
      showWord(w);
      hideTalk();
      step('listen');
      paintFlow('listen');
      phase.textContent = tr('תקשיבי למילה.');
      pose('talk');
      armReplay(w);
      sayForeign(text, .72, () => promptSay(w));
    }

    function promptSay(w) {
      if (!s.alive) return;
      const text = SPEAK.label(w);
      showWord(w);
      step('say');
      paintFlow('say');
      pose('ear');
      phase.textContent = tr('עכשיו אמרי את המילה בקול רם!');
      if (mode === 'confirm') {
        mic.hidden = true;
        showConfirm(w, false);
        sayHe('אמרי את המילה בקול רם. אחר כך לחצי אמרתי.');
        return;
      }
      actions.hidden = true; said.hidden = true; retry.hidden = true;
      mic.hidden = false;
      mic.disabled = false;
      mic.setAttribute('aria-label', tr('עכשיו אמרי את המילה בקול רם!'));
      mic.onclick = () => { if (s.alive) { Sound.init(); Sound.pop(); beginAttempt(w); } };
      sayHe('עכשיו אמרי את המילה בקול רם!');
    }

    function beginAttempt(w) {
      if (!s.alive) return;
      hush();
      stopMic(); stopRec(); clearPlayback();
      if (mode === 'speech' && window.SpeakCheck && SpeakCheck.available()) startSpeech(w);
      else if (mode !== 'confirm' && canRecord()) startRecord(w);
      else { mode = 'confirm'; showConfirm(w, true); }
    }

    function startSpeech(w) {
      const text = SPEAK.label(w), mine = job, gen = speakGen;
      showWord(w);
      step('hearing');
      paintFlow('say');
      pose('ear');
      phase.textContent = tr('אמרי עכשיו!');
      mic.hidden = false;
      mic.disabled = true;
      actions.hidden = true;
      recStop = SpeakCheck.listen({
        lang: SPEAK.code(),
        target: text,
        blockers: SPEAK.blockers(text),
        onStart: () => { if (mine === job) { phase.textContent = tr('אמרי עכשיו!'); } },
        onMatch: () => live(() => { if (mine === job && gen === speakGen) succeed(w); }),
        onMiss: () => live(() => { if (mine === job && gen === speakGen) miss(w); }),
        onUnavailable: err => live(() => {
          if (mine !== job || gen !== speakGen) return;
          const name = err && err.name || '';
          mode = /not-allowed|Permission|Security/i.test(name) || !canRecord() ? 'confirm' : 'record';
          showConfirm(w, true);
        })
      });
    }

    function startRecord(w) {
      const mine = job;
      if (!canRecord()) { mode = 'confirm'; showConfirm(w, true); return; }
      showWord(w);
      step('hearing');
      paintFlow('say');
      pose('ear');
      phase.textContent = tr('אמרי עכשיו!');
      mic.hidden = false;
      mic.disabled = true;
      actions.hidden = true;
      deafUntil = performance.now() + 180;
      micStop = window.MicCapture.startRecording({
        onListening: () => { if (mine === job) { phase.textContent = tr('אמרי עכשיו!'); box.dataset.step = 'hearing'; } },
        onRecorded: blob => { if (mine === job) live(() => playBack(blob, w, mine)); },
        onNoSound: () => { if (mine === job) live(() => miss(w)); },
        onUnavailable: () => { if (mine === job) live(() => { mode = 'confirm'; showConfirm(w, true); }); }
      }, () => !s.paused && performance.now() >= deafUntil);
    }

    function playBack(blob, w, mine) {
      stopMic();
      clearPlayback();
      step('playback');
      phase.textContent = tr('שומעים אותך! הנה ההקלטה שלך.');
      mic.hidden = true;
      const url = URL.createObjectURL(blob);
      playbackUrl = url;
      const audio = new Audio(url);
      playbackAudio = audio;
      audio.preload = 'auto';
      const done = () => {
        if (playbackUrl === url) { playbackAudio = null; URL.revokeObjectURL(url); playbackUrl = null; }
        if (mine !== job || !s.alive) return;
        showConfirm(w, true);
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
    }

    function showConfirm(w, speak) {
      if (!s.alive) return;
      stopMic(); stopRec();
      showWord(w);
      step('confirm');
      paintFlow('say');
      pose('ear');
      phase.textContent = tr('אמרי את המילה בקול רם. אחר כך לחצי אמרתי.');
      mic.hidden = true;
      actions.hidden = false;
      said.hidden = false;
      retry.hidden = false;
      said.innerHTML = '<span aria-hidden="true">🎤</span> ' + tr('אמרתי!');
      retry.textContent = tr('עוד פעם');
      said.onclick = () => { if (s.alive) { Sound.init(); Sound.pop(); confirmed(w); } };
      retry.onclick = () => {
        if (!s.alive) return;
        Sound.init(); Sound.pop();
        if (mode === 'confirm' || !canRecord()) hearAgain(w);
        else { mode = canRecord() ? 'record' : 'confirm'; beginAttempt(w); }
      };
      if (speak) sayHe('אמרי את המילה בקול רם. אחר כך לחצי אמרתי.');
    }

    function miss(w) {
      if (!s.alive) return;
      misses++;
      stopMic(); stopRec(); clearPlayback();
      if (misses >= SPEAK_TRIES) { pass(w); return; }
      hush();
      showWord(w);
      hideTalk();
      step('listen');
      paintFlow('listen');
      pose('talk');
      phase.textContent = tr('כמעט! בואי נשמע שוב.');
      armReplay(w);
      Sound.pop();
      sayHe('כמעט! בואי נשמע שוב.', () => sayForeign(SPEAK.label(w), .72, () => promptSay(w)));
    }

    // אחרי מחמאה ממשיכים לתמונה גם אם הקריינות לא הודיעה שסיימה (השהיה או קול מכשיר שנתקע)
    function afterPraise(text) {
      const mine = job;
      let gone = false;
      const go = () => { if (gone || !s.alive || mine !== job) return; gone = true; findPhase(); };
      sayHe(text, go);
      s.later(go, 4000);
    }

    function succeed(w) {
      if (!s.alive) return;
      stopMic(); stopRec(); clearPlayback();
      job++;
      showWord(w);
      hideTalk();
      step('praise');
      paintFlow('say');
      pose('cheer');
      phase.textContent = tr('יופי! אמרת את המילה!');
      disarmReplay();
      Sound.chime();
      const c = center(wordEl);
      if (c) FX.burst(c.x, c.y, ['⭐', '✨', w.e], 8, 28);
      afterPraise('יופי! אמרת את המילה!');
    }

    function confirmed(w) {
      if (!s.alive) return;
      stopMic(); stopRec(); clearPlayback();
      job++;
      showWord(w);
      hideTalk();
      step('praise');
      pose('cheer');
      phase.textContent = tr('כל הכבוד!');
      disarmReplay();
      Sound.chime();
      afterPraise('כל הכבוד!');
    }

    function pass(w) {
      if (!s.alive) return;
      stopMic(); stopRec(); clearPlayback();
      job++;
      showWord(w);
      hideTalk();
      step('praise');
      pose('cheer');
      phase.textContent = tr('יופי! עכשיו נמצא את התמונה.');
      disarmReplay();
      Sound.chime();
      afterPraise('יופי! עכשיו נמצא את התמונה.');
    }

    function findPhase() {
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      stopMic(); stopRec(); clearPlayback(); hush();
      const opts = shuffle([w].concat(shuffle(topic.words.filter(x => x !== w)).slice(0, 2)));
      pic.hidden = true; mic.hidden = true; actions.hidden = true; wordEl.hidden = false;
      wordEl.textContent = text;
      phase.textContent = tr('איפה זה?');
      step('find');
      paintFlow('find');
      pose('point');
      choices.hidden = false;
      choices.innerHTML = opts.map((o, i) => `<button type="button" data-i="${i}">${o.e}</button>`).join('');
      const ask = () => { if (mine === job) sayForeign(text, .9); };
      ask();
      wordEl.onclick = ask;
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
