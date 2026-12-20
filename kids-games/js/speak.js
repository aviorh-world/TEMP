'use strict';
/* 🗣️ דברי איתי – שומעים מילה ואומרים אותה בקול.
   עברית וספרדית לומדות אנגלית. אנגלית לומדת ספרדית.
   ההקלטה מתחילה לבד אחרי צליל קצר, עם טבעת שמתרוקנת ב-7 שניות. אחר כך שומעים את ההקלטה.
   אם יש במכשיר זיהוי מילים מקומי (js/speak-check.js): נכון = כל הכבוד, לא נכון = עוד ניסיון אחד.
   בלי זיהוי: אחרי ההשמעה תמיד כל הכבוד. בלי מיקרופון: זמן לומר בקול, ואז ממשיכים. הסדר עצמו ב-js/speak-flow.js. */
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

const SPEAK_WINDOW_MS = 7000;   // זמן לדבר בכל ניסיון
const SPEAK_NO_MIC_MS = 5000;   // בלי מיקרופון: זמן לומר בקול לפני שממשיכים
const SPEAK_TRIES = 2;          // ניסיון ועוד הזדמנות אחת, ואז ממשיכים

registerGame({
  id: 'speak', name: 'דברי איתי', emoji: '🗣️', color: '#4cc9f0', say: 'תקשיבי למילה.',
  levels: SPEAK.topics.map(t => ({ name: t.name, emoji: t.emoji })),
  lines: [
    'דברי איתי! תקשיבי ואז תגידי',
    'תקשיבי למילה.',
    'עכשיו אמרי את המילה בקול רם!',
    'כמעט! בואי נשמע שוב.',
    'לא שמעתי. בואי ננסה שוב, קצת יותר חזק.',
    'כל הכבוד!',
    'יופי! ממשיכים'
  ],
  mount(root, s) {
    const topic = SPEAK.topics[s.level || 0] || SPEAK.topics[0];
    const words = shuffle(topic.words);
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let wi = 0, job = 0, speakGen = 0, micOk = false, stopWord = () => {}, stopWarm = () => {};
    let playbackUrl = null, playbackAudio = null, deafUntil = 0;
    const clearPlayback = () => {
      if (playbackAudio) { playbackAudio.pause(); playbackAudio.onended = playbackAudio.onerror = null; playbackAudio = null; }
      if (playbackUrl) { URL.revokeObjectURL(playbackUrl); playbackUrl = null; }
    };
    const endWord = () => { const f = stopWord; stopWord = () => {}; f(); };
    root.innerHTML = `<div class="spk" data-step="listen">
      <div class="spk-top">
        <div class="spk-dots">${words.map(() => '<i></i>').join('')}</div>
        <div class="spk-flow" aria-hidden="true"><span data-k="listen">👂</span><b></b><span data-k="say">🎤</span></div>
        <button type="button" class="spk-check" hidden></button>
      </div>
      <div class="spk-check-note" hidden></div>
      <div class="spk-phase" aria-live="polite"></div>
      <div class="spk-main">
        <button type="button" class="spk-pic"></button>
        <div class="spk-word" dir="ltr"></div>
        <div class="spk-mic" hidden aria-hidden="true">
          <svg class="spk-ring" viewBox="0 0 100 100"><circle class="spk-ring-bg" cx="50" cy="50" r="45"></circle><circle class="spk-ring-fg" cx="50" cy="50" r="45" pathLength="100"></circle></svg>
          <span class="spk-mic-ico">🎤</span><b class="spk-count"></b>
        </div>
      </div>
    </div>`;
    const box = $('.spk', root), phase = $('.spk-phase', root), pic = $('.spk-pic', root), wordEl = $('.spk-word', root);
    const mic = $('.spk-mic', root), ico = $('.spk-mic-ico', root), count = $('.spk-count', root);
    const badge = $('.spk-check', root), badgeNote = $('.spk-check-note', root);
    s.cleanups.push(endWord, clearPlayback, () => stopWarm(), () => clearInterval(countTimer));

    function canRecord() {
      return !!(window.MicCapture && typeof window.MicCapture.startRecording === 'function' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined');
    }
    function hush() { speakGen++; try { Voice.stop(); } catch (e) {} }
    function live(fn) {
      return (...args) => {
        if (!s.alive) return;
        if (s.paused) s.hold.push(() => fn(...args));
        else fn(...args);
      };
    }
    function sayHe(text, done) {
      const gen = speakGen;
      Voice.say(text, () => { if (gen === speakGen && s.alive && done) { if (s.paused) s.hold.push(done); else done(); } });
    }
    function sayForeign(text, rate, done) {
      const gen = speakGen;
      Voice.foreign(text, SPEAK.code(), rate, () => { if (gen === speakGen && s.alive && done) { if (s.paused) s.hold.push(done); else done(); } });
    }
    // הקריינות לפעמים לא מודיעה שסיימה (קול מכשיר שנתקע): ממשיכים אחרי זמן סביר בכל מקרה
    function sayThen(text, ms, done) {
      let gone = false;
      const go = () => { if (gone) return; gone = true; done(); };
      sayHe(text, go);
      s.later(go, ms);
    }
    function pose(name) {
      const apply = () => { if (s.alive && window.Life) Life.setPose(name); };
      if (document.querySelector('#game .life-strip .kid')) apply();
      else s.later(apply, 0);
    }
    function paintDots() { $$('.spk-dots i', root).forEach((d, i) => d.classList.toggle('on', i < wi)); }
    function paintFlow(key) { $$('.spk-flow span', root).forEach(el => el.classList.toggle('on', el.dataset.k === key)); }
    function step(name) { box.dataset.step = name; }
    function showWord(w) {
      pic.hidden = false; wordEl.hidden = false;
      pic.textContent = w.e; wordEl.textContent = SPEAK.label(w);
    }

    // הטבעת סביב המיקרופון מתרוקנת עד שנגמר הזמן, והמספר יורד 7, 6, 5...
    let countTimer = 0;
    function ring(ms) {
      clearInterval(countTimer);
      mic.hidden = false;
      mic.style.setProperty('--spk-ms', ms + 'ms');
      mic.classList.remove('run'); void mic.offsetWidth; mic.classList.add('run');
      let left = Math.ceil(ms / 1000);
      count.textContent = left;
      countTimer = s.every(() => { left = Math.max(1, left - 1); count.textContent = left; }, 1000);
    }
    function ringOff() { clearInterval(countTimer); mic.classList.remove('run'); count.textContent = ''; mic.style.setProperty('--lvl', 0); }

    /* סימן קטן להורים: האם זיהוי המילים פועל במכשיר הזה. נגיעה מציגה הסבר קצר.
       הטקסט לא עובר בקריינות ולא ברשימת ההקלטות, כי הוא להורים בלבד. */
    const CHECK_TEXT = {
      he: { on: 'זיהוי מילים פועל', off: 'זיהוי מילים לא זמין כאן', mic: 'בלי מיקרופון',
        why: 'הזיהוי פועל רק כשהמכשיר מזהה דיבור בעצמו, בלי לשלוח קול לאינטרנט. כשהוא לא זמין, המשחק משמיע לילד את ההקלטה ומחמיא בכל מקרה.' },
      en: { on: 'Word check on', off: 'Word check not available here', mic: 'No microphone',
        why: 'Words are checked only when this device recognizes speech by itself, without sending the voice online. When it can’t, the game plays the recording back and always praises.' },
      es: { on: 'Revisión de palabras activa', off: 'Revisión de palabras no disponible aquí', mic: 'Sin micrófono',
        why: 'Las palabras se revisan solo cuando este dispositivo reconoce la voz por sí mismo, sin enviar la voz a internet. Si no puede, el juego reproduce la grabación y siempre felicita.' }
    };
    function paintBadge() {
      const t = CHECK_TEXT[(typeof I18n !== 'undefined' && I18n.lang) || 'he'] || CHECK_TEXT.he;
      const on = micOk && canRecord() && !!(window.SpeakCheck && SpeakCheck.kindFor && SpeakCheck.kindFor(SPEAK.code()));
      const state = on ? 'on' : (micOk && canRecord() ? 'off' : 'mic');
      badge.hidden = false;
      badge.dataset.state = state;
      badge.textContent = (on ? '🟢 ' : '⚪ ') + t[state];
      badge.setAttribute('aria-expanded', badgeNote.hidden ? 'false' : 'true');
      badgeNote.textContent = t.why;
    }
    badge.onclick = () => { badgeNote.hidden = !badgeNote.hidden; paintBadge(); };

    function round() {
      if (wi >= words.length) {
        celebrate({ emoji: '🗣️', title: 'דיברת!', stars: 3, again: () => App.restart() });
        return;
      }
      const w = words[wi], mine = ++job;
      endWord(); clearPlayback(); hush(); ringOff();
      paintDots();
      paintBadge();
      showWord(w);
      const text = SPEAK.label(w);
      stopWord = SpeakFlow.runWord({
        teach(again, done) {
          hush();
          let gone = false;
          const go = () => { if (gone) return; gone = true; done(); };
          if (again) { sayForeign(text, .72, go); s.later(go, 5000); }
          else sayHe('תקשיבי למילה.', () => { sayForeign(text, .72, go); s.later(go, 5000); });
        },
        prompt(done) {
          hush();
          sayThen('עכשיו אמרי את המילה בקול רם!', 5000, () => {
            // צליל קצר: מעכשיו מדברים. ההקלטה מתחילה אחריו, כדי שהצליל לא ייכנס להקלטה
            Sound.init(); Sound.ding(7);
            deafUntil = performance.now() + 380;
            done();
          });
        },
        canRecord: () => micOk && canRecord(),
        noMic() { micOk = false; },
        record(h) {
          return window.MicCapture.startRecording({
            onListening: live(h.onListening),
            onRecorded: live(h.onRecorded),
            onNoSound: live(h.onNoSound),
            onUnavailable: live(h.onUnavailable)
          }, () => !s.paused && performance.now() >= deafUntil, {
            maxTotalMs: h.maxMs, noSoundTimeoutMs: h.maxMs, adaptive: true,
            silenceAfterSpeechMs: 1200, onLevel: h.onLevel
          });
        },
        ear: () => window.SpeakCheck ? SpeakCheck.ear({ lang: SPEAK.code(), target: text, blockers: SPEAK.blockers(text) }) : null,
        playback(blob, done) {
          clearPlayback();
          let url;
          try { url = URL.createObjectURL(blob); } catch (e) { done(); return; }
          playbackUrl = url;
          const audio = new Audio(url);
          playbackAudio = audio;
          audio.preload = 'auto';
          let gone = false;
          const fin = live(() => {
            if (gone) return; gone = true;
            if (playbackUrl === url) { playbackAudio = null; URL.revokeObjectURL(url); playbackUrl = null; }
            done();
          });
          audio.onended = fin;
          audio.onerror = fin;
          s.later(fin, SPEAK_WINDOW_MS + 3000);
          const p = audio.play();
          if (p && p.catch) p.catch(fin);
        },
        say(kind, done) {
          hush();
          Sound.pop();
          sayThen(kind === 'silent' ? 'לא שמעתי. בואי ננסה שוב, קצת יותר חזק.' : 'כמעט! בואי נשמע שוב.', 5000, done);
        },
        state(name, info) {
          if (mine !== job || !s.alive) return;
          paint(w, name, info || {});
        },
        setTimer: (fn, ms) => s.later(fn, ms),
        clearTimer: id => clearTimeout(id)
      }, { tries: SPEAK_TRIES, windowMs: SPEAK_WINDOW_MS, noMicMs: SPEAK_NO_MIC_MS }, live(result => {
        if (mine !== job) return;
        stopWord = () => {};
        praise(w, result);
      }));
    }

    function paint(w, name, info) {
      if (name === 'level') { mic.style.setProperty('--lvl', (info.level || 0).toFixed(2)); return; }
      showWord(w);
      if (name === 'listen') {
        ringOff(); mic.hidden = true;
        step('listen'); paintFlow('listen'); pose('talk');
        phase.textContent = tr('תקשיבי למילה.');
      } else if (name === 'prompt') {
        ringOff(); mic.hidden = false; ico.textContent = '🎤';
        step('say'); paintFlow('say'); pose('ear');
        phase.textContent = tr('עכשיו אמרי את המילה בקול רם!');
      } else if (name === 'speak') {
        ico.textContent = '🎤';
        step('hearing'); paintFlow('say'); pose('ear');
        box.dataset.mic = info.mic ? 'on' : 'off';
        phase.textContent = tr(info.mic ? 'דברי עכשיו!' : 'אמרי את המילה בקול רם!');
        ring(info.ms);
      } else if (name === 'playback') {
        ringOff(); mic.hidden = false; ico.textContent = '🔊';
        step('playback'); paintFlow('say'); pose('ear');
        phase.textContent = tr('שומעים אותך! הנה ההקלטה שלך.');
      } else if (name === 'judge') {
        ico.textContent = '🤔';
      } else if (name === 'retry') {
        ringOff(); mic.hidden = true;
        step('listen'); paintFlow('listen'); pose('talk');
        phase.textContent = tr(info.why === 'silent' ? 'לא שמעתי. בואי ננסה שוב, קצת יותר חזק.' : 'כמעט! בואי נשמע שוב.');
      }
    }

    // אחרי מחמאה (או אחרי הניסיון השני) עוברים ישר למילה הבאה
    function praise(w, result) {
      if (!s.alive) return;
      const mine = ++job;
      ringOff(); mic.hidden = true; clearPlayback();
      showWord(w);
      step('praise');
      paintFlow('say');
      pose('cheer');
      const line = result === 'tried' ? 'יופי! ממשיכים' : 'כל הכבוד!';
      phase.textContent = tr(line);
      Sound.chime();
      if (result === 'match') {
        const c = center(wordEl);
        if (c) FX.burst(c.x, c.y, ['⭐', '✨', w.e], 10, 30);
      }
      hush();
      sayThen(line, 4000, () => {
        if (mine !== job) return;
        wi++; paintDots();
        s.later(round, 500);
      });
    }

    // לפני המילה הראשונה: פעם אחת הסבר להורים ואישור מיקרופון, ובדיקה אם יש זיהוי מילים במכשיר.
    // אם ההורה בחר בלי מיקרופון או שאין הרשאה, המשחק עובד בלי הקלטה.
    function start() {
      phase.textContent = tr('מתחברים למיקרופון...');
      step('listen');
      const words0 = words[0];
      showWord(words0);
      let micDone = !canRecord(), earDone = !window.SpeakCheck;
      const go = () => { if (micDone && earDone && s.alive) round(); };
      if (window.SpeakCheck) SpeakCheck.prepare(SPEAK.code()).then(live(() => { earDone = true; go(); }), live(() => { earDone = true; go(); }));
      if (!micDone) {
        stopWarm = window.MicCapture.warmup({
          onReady: live(() => { micOk = true; micDone = true; go(); }),
          onUnavailable: live(() => { micOk = false; micDone = true; go(); })
        });
      }
      go();
    }
    start();
  }
});
