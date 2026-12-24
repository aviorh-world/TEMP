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
    { e: '🐦', en: 'I see a bird', es: 'Veo un pájaro' },
    { e: '🐟', en: 'I see a fish', es: 'Veo un pez' },
    { e: '🦆', en: 'I see a duck', es: 'Veo un pato' },
    { e: '🐸', en: 'I see a frog', es: 'Veo una rana' },
    { e: '🐮', en: 'I see a cow', es: 'Veo una vaca' }
  ],
  want: [
    { e: '🍎', en: 'I want an apple', es: 'Quiero una manzana' },
    { e: '🍌', en: 'I want a banana', es: 'Quiero un plátano' },
    { e: '💧', en: 'I want water', es: 'Quiero agua' },
    { e: '🍞', en: 'I want bread', es: 'Quiero pan' },
    { e: '🥛', en: 'I want milk', es: 'Quiero leche' },
    { e: '🍪', en: 'I want a cookie', es: 'Quiero una galleta' },
    { e: '🍓', en: 'I want a strawberry', es: 'Quiero una fresa' },
    { e: '🧃', en: 'I want juice', es: 'Quiero jugo' }
  ],
  order: [
    { parts: ['👀', '🐱'], extra: '🐶', en: 'I see a cat', es: 'Veo un gato' },
    { parts: ['👀', '🐶'], extra: '🐰', en: 'I see a dog', es: 'Veo un perro' },
    { parts: ['😋', '🍎'], extra: '🍌', en: 'I want an apple', es: 'Quiero una manzana' },
    { parts: ['😋', '💧'], extra: '🍞', en: 'I want water', es: 'Quiero agua' },
    { parts: ['👀', '🐟'], extra: '🦆', en: 'I see a fish', es: 'Veo un pez' },
    { parts: ['😋', '🍪'], extra: '🥛', en: 'I want a cookie', es: 'Quiero una galleta' }
  ]
};

registerGame({
  id: 'sentence', name: 'אני רואה', emoji: '👀', color: '#48bfe3', say: 'בואי נגיד משפט!',
  levels: [
    { name: 'אני רואה', emoji: '👀' },
    { name: 'אני רוצה', emoji: '😋' },
    { name: 'לפי הסדר', emoji: '🔢' }
  ],
  lines: ['בואי נגיד משפט!', 'שימי לפי הסדר', 'יופי של משפט!', 'תורך לומר את המילה', 'בואו נשמע אותך! אמרי את המילה ואז נשמע את ההקלטה שלך.', 'מקשיבה... דברי עכשיו.', 'שומעים אותך! הנה ההקלטה שלך.', 'המיקרופון לא הקליט קול. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'לא ניתן להקליט במכשיר הזה. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'לא ניתן להשמיע את ההקלטה. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'כל הכבוד!', 'להמשיך בלי הקלטה', 'ניסיון נוסף', 'געי במילה כדי לשמוע אותה שוב.'],
  mount(root, s) {
    const lv = s.level || 0;
    // יותר תמונות לבחירה, אבל כל משחק נשאר קצר: 5 משפטים מתוך הרשימה
    const rows = shuffle(lv === 1 ? SENT.want : lv === 2 ? SENT.order : SENT.see).slice(0, 5);
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let i = 0, job = 0, micStop = () => {}, deafUntil = 0, playbackUrl = null, playbackAudio = null;
    const clearPlayback = () => {
      if (playbackAudio) { playbackAudio.pause(); playbackAudio.onended = playbackAudio.onerror = null; playbackAudio = null; }
      if (playbackUrl) { URL.revokeObjectURL(playbackUrl); playbackUrl = null; }
    };
    root.innerHTML = `<div class="spk">
      <div class="spk-dots">${rows.map(() => '<i></i>').join('')}</div>
      <div class="spk-phase" aria-live="polite"></div>
      <button type="button" class="spk-pic" hidden></button>
      <div class="spk-slots" hidden></div>
      <div class="spk-word" dir="ltr"></div>
      <div class="spk-choices" hidden></div>
      <div class="spk-actions" hidden><button type="button" class="spk-start"></button><button type="button" class="spk-retry" hidden></button><button type="button" class="spk-continue" hidden></button></div>
    </div>`;
    const phase = $('.spk-phase', root), pic = $('.spk-pic', root), slots = $('.spk-slots', root);
    const wordEl = $('.spk-word', root), choices = $('.spk-choices', root), actions = $('.spk-actions', root), start = $('.spk-start', root), retry = $('.spk-retry', root), proceed = $('.spk-continue', root);
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    s.cleanups.push(stopMic, clearPlayback);

    function sayLine(text, rate, done) { Voice.foreign(text, SENT.code(), rate, done); }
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
      // job++ מיד: נגיעה כפולה לא מדלגת על משפט ולא פותחת שתי חגיגות
      proceed.onclick = () => { if (mine === job) { job++; Sound.init(); Sound.pop(); continueAction(); } };
    }
    function listen(mine, onRecorded, onProblem) {
      stopMic();
      actions.hidden = true;
      if (!window.MicCapture || typeof window.MicCapture.startRecording !== 'function') {
        onProblem('לא ניתן להקליט במכשיר הזה. אפשר לנסות שוב או להמשיך בלי הקלטה.');
        return;
      }
      micStop = window.MicCapture.startRecording({
        onListening: () => { if (mine === job) { phase.textContent = tr('מקשיבה... דברי עכשיו.'); root.dataset.micState = 'listening'; } },
        onRecorded: blob => { if (mine === job) { phase.textContent = tr('שומעים אותך! הנה ההקלטה שלך.'); root.dataset.micState = 'playback'; onRecorded(blob); } },
        onNoSound: () => { if (mine === job) { stopMic(); onProblem('המיקרופון לא הקליט קול. אפשר לנסות שוב או להמשיך בלי הקלטה.'); } },
        onUnavailable: error => { if (mine === job) { stopMic(); onProblem(window.MicCapture.micMessage(error, (he, en, es) => I18n.lang === 'he' ? he : I18n.lang === 'es' ? es : en)); } }
      }, () => !s.paused && performance.now() >= deafUntil);
    }
    function paintDots() { $$('.spk-dots i', root).forEach((d, n) => d.classList.toggle('on', n < i)); }

    function sayPhase(row) {
      clearPlayback();
      const text = SENT.text(row), current = ++job, emoji = row.e || row.parts.join('');
      stopMic();
      pic.hidden = false; pic.textContent = emoji; slots.hidden = true; choices.hidden = true;
      phase.textContent = tr('בואו נשמע אותך! אמרי את המילה ואז נשמע את ההקלטה שלך.'); wordEl.textContent = text;
      root.dataset.micState = 'prompt'; actions.hidden = false;
      start.textContent = tr('תורך לומר את המילה'); start.hidden = false; retry.hidden = true; proceed.hidden = true;
      if (window.Life) Life.setPose('talk');
      const playBack = blob => {
        if (current !== job || !s.alive) return;
        clearPlayback();
        const url = URL.createObjectURL(blob); playbackUrl = url;
        const audio = new Audio(url); playbackAudio = audio; audio.preload = 'auto';
        const complete = () => {
          if (playbackUrl === url) { playbackAudio = null; URL.revokeObjectURL(url); playbackUrl = null; }
          if (current !== job || !s.alive) return;
          Voice.stop();
          phase.textContent = tr('כל הכבוד!'); root.dataset.micState = 'praise'; Sound.chime(); Voice.say('כל הכבוד!');
          i++; paintDots(); s.later(() => { if (current === job) next(); }, 900);
        };
        const failed = () => {
          clearPlayback();
          if (current === job && s.alive) showMicChoices('לא ניתן להשמיע את ההקלטה. אפשר לנסות שוב או להמשיך בלי הקלטה.', current, beginListen, () => { stopMic(); i++; paintDots(); s.later(next, 0); });
        };
        audio.onended = complete; audio.onerror = failed; audio.play().catch(failed);
      };
      const beginListen = () => {
        if (current !== job || !s.alive) return;
        Sound.init(); Sound.pop(); actions.hidden = true;
        phase.textContent = tr('מתחברים למיקרופון...'); root.dataset.micState = 'connecting';
        deafUntil = Infinity;
        listen(current, playBack, message => showMicChoices(message, current, beginListen, () => { stopMic(); i++; paintDots(); s.later(next, 0); }));
        const openMic = () => { if (current === job && root.dataset.micState === 'connecting' && deafUntil === Infinity) { deafUntil = performance.now() + 250; phase.textContent = tr('מקשיבה... דברי עכשיו.'); } };
        Voice.say('בואו נשמע אותך!', () => sayLine(text, .85, openMic));
        // אם הקריינות לא סיימה (השהיה, קול מכשיר שנתקע) המיקרופון בכל זאת נפתח
        s.later(openMic, 7000);
      };
      start.onclick = beginListen;
      pic.onclick = () => { if (current !== job || root.dataset.micState === 'listening' || root.dataset.micState === 'connecting') return; Sound.init(); deafUntil = performance.now() + 1200; sayLine(text, .85); };
      wordEl.onclick = () => { if (current !== job || root.dataset.micState === 'listening' || root.dataset.micState === 'connecting') return; Sound.init(); deafUntil = performance.now() + 1200; sayLine(text, .85); };
      wordEl.setAttribute('role', 'button'); wordEl.setAttribute('tabindex', '0'); wordEl.setAttribute('aria-label', tr('געי במילה כדי לשמוע אותה שוב.'));
      wordEl.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); wordEl.click(); } };
    }

    function pickPhase(row) {
      const text = SENT.text(row), mine = ++job;
      stopMic();
      const pool = (lv === 1 ? SENT.want : SENT.see).map(r => r.e);
      const opts = shuffle([row.e].concat(shuffle(pool.filter(e => e !== row.e)).slice(0, 2)));
      pic.hidden = true; slots.hidden = true; actions.hidden = true;
      wordEl.textContent = text; phase.textContent = tr('איפה זה?');
      if (window.Life) Life.setPose('point');
      choices.hidden = false;
      choices.innerHTML = opts.map(e => `<button type="button" data-e="${e}">${e}</button>`).join('');
      sayLine(text, .9);
      $$('button', choices).forEach(b => b.onclick = () => {
        if (mine !== job) return;
        Sound.init();
        if (b.dataset.e !== row.e) {
          Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          sayLine(text, .85); return;
        }
        job++; Sound.ding(i % 6);
        s.later(() => sayPhase(row), 350);
      });
    }

    function orderPhase(row) {
      const text = SENT.text(row), mine = ++job;
      let at = 0, misses = 0;
      pic.hidden = true; actions.hidden = true; choices.hidden = false;
      slots.hidden = false;
      wordEl.textContent = text; phase.textContent = tr('שימי לפי הסדר');
      if (window.Life) Life.setPose('point');
      const paintSlots = () => { slots.innerHTML = row.parts.map((p, n) => `<i class="${n < at ? 'on' : ''}">${n < at ? p : ''}</i>`).join(''); };
      const tray = () => {
        const left = row.parts.slice(at).concat([row.extra]);
        choices.innerHTML = shuffle(left).map(e => `<button type="button" data-e="${e}">${e}</button>`).join('');
        $$('button', choices).forEach(b => b.onclick = () => tap(b));
      };
      const tap = b => {
        if (mine !== job) return;
        Sound.init();
        if (b.dataset.e !== row.parts[at]) {
          misses++; Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          sayLine(text, .85);
          if (misses >= 2) { const hint = $$('button', choices).find(x => x.dataset.e === row.parts[at]); if (hint) hint.classList.add('lv-hint'); }
          return;
        }
        at++; Sound.ding(at); paintSlots();
        if (at >= row.parts.length) { job++; s.later(() => sayPhase(row), 400); return; }
        tray();
      };
      paintSlots(); tray();
      sayLine(text, .9);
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
