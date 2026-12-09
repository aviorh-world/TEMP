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
  lines: ['בואי נגיד משפט!', 'שימי לפי הסדר', 'יופי של משפט!', 'תקשיבי', 'עכשיו את', 'אמרתי!', 'יופי, אמרת!', 'לא זוהה קול. אפשר לנסות שוב או להמשיך בלי מיקרופון.', 'שומעים אותך! זיהיתי צליל, לא את המילה.', 'מקשיבה... אמרי את המילה.', 'עכשיו אומרים את המילה בקול.', 'מתחברים למיקרופון...', 'שומעים את המילה, ואז אומרים אותה', 'יופי! עכשיו נמשיך.', 'תורך לומר את המילה', 'ניסיון נוסף', 'להמשיך בלי מיקרופון', 'געי במילה כדי לשמוע אותה שוב.'],
  mount(root, s) {
    const lv = s.level || 0;
    const rows = shuffle(lv === 1 ? SENT.want : lv === 2 ? SENT.order : SENT.see);
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let i = 0, job = 0, micStop = () => {}, deafUntil = 0;
    root.innerHTML = `<div class="spk">
      <div class="spk-dots">${rows.map(() => '<i></i>').join('')}</div>
      <div class="spk-phase" aria-live="polite"></div>
      <button type="button" class="spk-pic"></button>
      <div class="spk-slots" hidden></div>
      <div class="spk-word" dir="ltr"></div>
      <div class="spk-choices" hidden></div>
      <div class="spk-actions"><button type="button" class="spk-start"></button><button type="button" class="spk-retry" hidden></button><button type="button" class="spk-continue" hidden></button></div>
    </div>`;
    const phase = $('.spk-phase', root), pic = $('.spk-pic', root), slots = $('.spk-slots', root);
    const wordEl = $('.spk-word', root), choices = $('.spk-choices', root), actions = $('.spk-actions', root), start = $('.spk-start', root), retry = $('.spk-retry', root), proceed = $('.spk-continue', root);
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    s.cleanups.push(stopMic);

    function sayLine(text, rate, done) { Voice.foreign(text, SENT.code(), rate, done); }
    const captureError = error => window.MicCapture.micMessage(error, (he, en, es) => I18n.lang === 'he' ? he : I18n.lang === 'es' ? es : en);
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
      retry.textContent = tr('ניסיון נוסף'); proceed.textContent = tr('להמשיך בלי מיקרופון');
      retry.onclick = () => { if (mine === job) { Sound.init(); Sound.pop(); retryAction(); } };
      proceed.onclick = () => { if (mine === job) { Sound.init(); Sound.pop(); continueAction(); } };
    }
    function listen(mine, onHeard, onProblem) {
      stopMic();
      actions.hidden = true;
      if (!window.MicCapture) {
        onProblem('לא ניתן להפעיל את המיקרופון. אפשר לנסות שוב או להמשיך בלי מיקרופון.');
        return;
      }
      micStop = window.MicCapture.startMic({
        onListening: () => { if (mine === job) { phase.textContent = tr('מקשיבה... אמרי את המילה.'); root.dataset.micState = 'listening'; } },
        onHeard: () => { if (mine === job) onHeard(); },
        onNoSound: () => { if (mine === job) { stopMic(); onProblem('לא זוהה קול. אפשר לנסות שוב או להמשיך בלי מיקרופון.'); } },
        onUnavailable: error => { if (mine === job) { stopMic(); onProblem(captureError(error)); } }
      }, () => !s.paused && performance.now() >= deafUntil);
    }
    function paintDots() { $$('.spk-dots i', root).forEach((d, n) => d.classList.toggle('on', n < i)); }

    function sayPhase(row) {
      const text = SENT.text(row), current = ++job, emoji = row.e || row.parts.join('');
      stopMic();
      pic.hidden = false; pic.textContent = emoji; slots.hidden = true; choices.hidden = true;
      phase.textContent = tr('שומעים את המילה, ואז אומרים אותה'); wordEl.textContent = text;
      root.dataset.micState = 'prompt'; actions.hidden = false;
      start.textContent = tr('תורך לומר את המילה'); start.hidden = false; retry.hidden = true; proceed.hidden = true;
      if (window.Life) Life.setPose('talk');
      const finish = heard => {
        if (current !== job || !s.alive) return;
        stopMic(); actions.hidden = true;
        phase.textContent = tr(heard ? 'שומעים אותך! זיהיתי צליל, לא את המילה.' : 'יופי! עכשיו נמשיך.');
        root.dataset.micState = heard ? 'heard' : 'prompt';
        Sound.chime(); praise(center(pic).x, center(pic).y, ['יופי! עכשיו נמצא את התמונה.']);
        i++; paintDots(); s.later(next, 900);
      };
      const beginListen = () => {
        if (current !== job || !s.alive) return;
        Sound.init(); Sound.pop(); actions.hidden = true;
        phase.textContent = tr('מתחברת למיקרופון...'); root.dataset.micState = 'connecting';
        deafUntil = performance.now() + 13000;
        listen(current, () => finish(true), message => showMicChoices(message, current, beginListen, () => finish(false)));
        sayLine(text, .85, () => { if (current === job) { deafUntil = performance.now() + 300; phase.textContent = tr('עכשיו אומרים את המילה בקול.'); } });
      };
      start.onclick = beginListen;
      pic.onclick = () => { if (current !== job) return; Sound.init(); deafUntil = performance.now() + 1200; sayLine(text, .85); };
      wordEl.onclick = () => { if (current !== job) return; Sound.init(); deafUntil = performance.now() + 1200; sayLine(text, .85); };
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
      choices.innerHTML = opts.map(e => `<button type="button">${e}</button>`).join('');
      sayLine(text, .9);
      $$('button', choices).forEach(b => b.onclick = () => {
        if (mine !== job) return;
        Sound.init();
        if (b.textContent !== row.e) {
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
        choices.innerHTML = shuffle(left).map(e => `<button type="button">${e}</button>`).join('');
        $$('button', choices).forEach(b => b.onclick = () => tap(b));
      };
      const tap = b => {
        if (mine !== job) return;
        Sound.init();
        if (b.textContent !== row.parts[at]) {
          misses++; Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          sayLine(text, .85);
          if (misses >= 2) { const hint = $$('button', choices).find(x => x.textContent === row.parts[at]); if (hint) hint.classList.add('lv-hint'); }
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
