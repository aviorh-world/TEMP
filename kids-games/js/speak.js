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
  lines: ['תורך לומר את המילה', 'בואו נשמע אותך! אמרי את המילה ואז נשמע את ההקלטה שלך.', 'מקשיבה... דברי עכשיו.', 'שומעים אותך! הנה ההקלטה שלך.', 'המיקרופון לא הקליט קול. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'לא ניתן להקליט במכשיר הזה. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'לא ניתן להשמיע את ההקלטה. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'כל הכבוד!', 'להמשיך בלי הקלטה', 'ניסיון נוסף', 'געי במילה כדי לשמוע אותה שוב.'],
  mount(root, s) {
    const topic = SPEAK.topics[s.level || 0] || SPEAK.topics[0];
    const words = shuffle(topic.words);
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let wi = 0, job = 0, micStop = () => {}, deafUntil = 0, playbackUrl = null, playbackAudio = null;
    const clearPlayback = () => {
      if (playbackAudio) { playbackAudio.pause(); playbackAudio.onended = playbackAudio.onerror = null; playbackAudio = null; }
      if (playbackUrl) { URL.revokeObjectURL(playbackUrl); playbackUrl = null; }
    };
    root.innerHTML = `<div class="spk">
      <div class="spk-dots">${words.map(() => '<i></i>').join('')}</div>
      <div class="spk-phase" aria-live="polite"></div>
      <button type="button" class="spk-pic"></button>
      <div class="spk-word" dir="ltr"></div>
      <div class="spk-choices" hidden></div>
      <div class="spk-actions"><button type="button" class="spk-start"></button><button type="button" class="spk-retry" hidden></button><button type="button" class="spk-continue" hidden></button></div>
    </div>`;
    const phase = $('.spk-phase', root), pic = $('.spk-pic', root), wordEl = $('.spk-word', root);
    const choices = $('.spk-choices', root), actions = $('.spk-actions', root), start = $('.spk-start', root), retry = $('.spk-retry', root), proceed = $('.spk-continue', root);
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    s.cleanups.push(stopMic, clearPlayback);
    function sayForeign(text, rate, done) { Voice.foreign(text, SPEAK.code(), rate, done); }
    function showActions(mode) {
      actions.hidden = false;
      start.hidden = mode !== 'start';
      retry.hidden = mode !== 'problem';
      proceed.hidden = mode !== 'problem';
      if (mode !== 'problem') actions.classList.remove('pulse');
    }
    function showMicChoices(message, mine, retryAction, continueAction) {
      if (mine !== job) return;
      phase.textContent = tr(message);
      root.dataset.micState = 'problem';
      showActions('problem');
      retry.textContent = tr('ניסיון נוסף'); proceed.textContent = tr('להמשיך בלי הקלטה');
      retry.onclick = () => { if (mine === job) { Sound.init(); Sound.pop(); retryAction(); } };
      proceed.onclick = () => { if (mine === job) { Sound.init(); Sound.pop(); continueAction(); } };
    }
    function listen(mine, onRecorded, onProblem) {
      stopMic(); actions.hidden = true;
      if (!window.MicCapture || typeof window.MicCapture.startRecording !== 'function') {
        onProblem('לא ניתן להקליט במכשיר הזה. אפשר לנסות שוב או להמשיך בלי הקלטה.'); return;
      }
      micStop = window.MicCapture.startRecording({
        onListening: () => { if (mine === job) { phase.textContent = tr('מקשיבה... דברי עכשיו.'); root.dataset.micState = 'listening'; } },
        onRecorded: blob => { if (mine === job) { phase.textContent = tr('שומעים אותך! הנה ההקלטה שלך.'); root.dataset.micState = 'playback'; onRecorded(blob); } },
        onNoSound: () => { if (mine === job) { stopMic(); onProblem('המיקרופון לא הקליט קול. אפשר לנסות שוב או להמשיך בלי הקלטה.'); } },
        onUnavailable: error => { if (mine === job) { stopMic(); onProblem(window.MicCapture.micMessage(error, (he, en, es) => I18n.lang === 'he' ? he : I18n.lang === 'es' ? es : en)); } }
      }, () => !s.paused && performance.now() >= deafUntil);
    }

    function playBack(blob, mine) {
      clearPlayback();
      const url = URL.createObjectURL(blob); playbackUrl = url;
      const audio = new Audio(url); playbackAudio = audio; audio.preload = 'auto';
      const done = () => {
        if (playbackUrl === url) { playbackAudio = null; URL.revokeObjectURL(url); playbackUrl = null; }
        if (mine !== job || !s.alive) return;
        Voice.stop();
        phase.textContent = tr('כל הכבוד!'); root.dataset.micState = 'praise'; Sound.chime(); Voice.say('כל הכבוד!');
        s.later(() => { if (mine === job) findPhase(); }, 900);
      };
      const failed = () => {
        clearPlayback();
        if (mine === job && s.alive) showMicChoices('לא ניתן להשמיע את ההקלטה. אפשר לנסות שוב או להמשיך בלי הקלטה.', mine, () => startSpeaking(words[wi], SPEAK.label(words[wi]), mine), () => skipToFind());
      };
      audio.onended = done; audio.onerror = failed; audio.play().catch(failed);
    }

    function skipToFind() {
      if (!s.alive) return;
      stopMic(); clearPlayback(); actions.hidden = true;
      phase.textContent = tr('יופי! עכשיו נמצא את התמונה.');
      findPhase();
    }

    function paintDots() {
      $$('.spk-dots i', root).forEach((d, i) => d.classList.toggle('on', i < wi));
    }
    function showPic(w) {
      pic.hidden = false; wordEl.hidden = false; choices.hidden = true; actions.hidden = true;
      pic.textContent = w.e; wordEl.textContent = SPEAK.label(w);
    }

    function round() {
      if (wi >= words.length) {
        celebrate({ emoji: '🗣️', title: 'דיברת!', stars: 3, again: () => App.restart() });
        return;
      }
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      stopMic(); clearPlayback(); Voice.stop();
      paintDots(); showPic(w);
      phase.textContent = tr('בואו נשמע אותך! אמרי את המילה ואז נשמע את ההקלטה שלך.');
      root.dataset.micState = 'prompt';
      start.textContent = tr('תורך לומר את המילה');
      showActions('start');
      s.later(() => { if (mine === job && window.Life) Life.setPose('listen'); }, 40);
      start.onclick = () => { if (mine === job) { Sound.init(); Sound.pop(); startSpeaking(w, text, mine); } };
      wordEl.onclick = () => { if (mine !== job) return; Sound.init(); sayForeign(text, .8); };
      wordEl.setAttribute('role', 'button'); wordEl.setAttribute('tabindex', '0'); wordEl.setAttribute('aria-label', tr('געי במילה כדי לשמוע אותה שוב.'));
      wordEl.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); wordEl.click(); } };
      s.later(() => { if (mine === job && root.dataset.micState === 'prompt') sayForeign(text, .75); }, 140);
      s.later(() => { if (mine === job && root.dataset.micState === 'prompt') sayForeign(text, .95); }, 1100);
    }
    function startSpeaking(w, text, current) {
      if (current !== job || !s.alive) return;
      stopMic(); clearPlayback();
      showPic(w);
      if (window.Life) Life.setPose('talk');
      phase.textContent = tr('מתחברים למיקרופון...');
      deafUntil = Infinity;
      root.dataset.micState = 'connecting';
      actions.hidden = true;
      const beginPlayback = blob => {
        if (current !== job || !s.alive) return;
        clearPlayback();
        const url = URL.createObjectURL(blob); playbackUrl = url;
        const audio = new Audio(url); playbackAudio = audio; audio.preload = 'auto';
        const complete = () => {
          if (playbackUrl === url) { playbackAudio = null; URL.revokeObjectURL(url); playbackUrl = null; }
          if (current !== job || !s.alive) return;
          phase.textContent = tr('כל הכבוד!'); root.dataset.micState = 'praise'; Sound.chime(); Voice.say('כל הכבוד!');
          s.later(() => { if (current === job) findPhase(); }, 900);
        };
        const failed = () => {
          clearPlayback();
          if (current === job && s.alive) showMicChoices('לא ניתן להשמיע את ההקלטה. אפשר לנסות שוב או להמשיך בלי הקלטה.', current, () => startSpeaking(w, text, current), () => skipToFind());
        };
        audio.onended = complete; audio.onerror = failed;
        audio.play().catch(failed);
      };

      listen(current, beginPlayback, message => showMicChoices(message, current, () => startSpeaking(w, text, current), () => skipToFind()));
      Voice.say('בואו נשמע אותך!', () => sayForeign(text, .85, () => {
        if (current === job) { deafUntil = performance.now() + 250; phase.textContent = tr('מקשיבה... דברי עכשיו.'); }
      }));
    }
    function findPhase() {
      const w = words[wi], text = SPEAK.label(w), mine = ++job;
      stopMic();
      const opts = shuffle([w].concat(shuffle(topic.words.filter(x => x !== w)).slice(0, 2)));
      pic.hidden = true; phase.textContent = tr('איפה זה?');
      if (window.Life) Life.setPose('point');
      wordEl.hidden = false; wordEl.textContent = text;
      actions.hidden = true; choices.hidden = false;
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
