'use strict';
/* 🦜 התוכי החוזר – הילד מדבר, ודמות מצחיקה חוזרת אחריו בקול מעוות.
   ההקלטה נשארת בזיכרון המכשיר בלבד: לא נשמרת ולא נשלחת. המעוות נעשה בזמן ההשמעה (Web Audio). */
const ECHO_CHARS = [
  { id: 'parrot', e: '🦜', name: 'תוכי', rate: 1.45, vib: [9, .06] },
  { id: 'cow', e: '🐮', name: 'פרה', rate: .62, low: 1400, gain: 1.4 },
  { id: 'teacher', e: '👩‍🏫', name: 'גננת', rate: 1.08, vib: [4.5, .13] },
  { id: 'mouse', e: '🐭', name: 'עכבר', rate: 1.85, vib: [14, .04] },
  { id: 'robot', e: '🤖', name: 'רובוט', rate: 1, ring: 55, high: 250, gain: 1.6 },
  { id: 'dragon', e: '🐲', name: 'דרקון', rate: .5, drive: 14, low: 2200, gain: 1.3 }
];

registerGame({
  id: 'echo', name: 'התוכי החוזר', emoji: '🦜', color: '#7bd88f', say: 'דברו, והתוכי יחזור אחריכם',
  lines: ['בחרו דמות ואז לחצו על הכפתור ודברו', 'מקשיבים... דברו עכשיו!', 'שומעים איך זה יוצא!', 'אפשר לבחור דמות אחרת, או להקליט שוב', 'לא שמענו קול. נסו שוב!', 'לא ניתן להשמיע את ההקלטה. נסו שוב.', 'הקלטה חדשה', 'שמעו שוב'],
  mount(root, s) {
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let cur = ECHO_CHARS[0], job = 0, micStop = () => {}, deafUntil = 0, ctx = null, buffer = null, lastBlob = null;
    let playing = null, playTimer = 0, fallbackUrl = null, fallbackAudio = null;
    root.innerHTML = `<div class="ech" data-state="prompt">
      <div class="ech-phase" aria-live="polite"></div>
      <div class="ech-stage"><span class="ech-face"></span></div>
      <div class="ech-chars">${ECHO_CHARS.map((c, i) => `<button type="button" data-i="${i}" aria-label="${c.name}"><span>${c.e}</span><b>${c.name}</b></button>`).join('')}</div>
      <div class="ech-actions"><button type="button" class="ech-rec"></button><button type="button" class="ech-again" hidden></button></div>
    </div>`;
    const box = $('.ech', root), phase = $('.ech-phase', root), face = $('.ech-face', root);
    const charBtns = $$('.ech-chars button', root), rec = $('.ech-rec', root), again = $('.ech-again', root);
    const setState = st => { box.dataset.state = st; };
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    const stopPlayback = () => {
      clearTimeout(playTimer);
      if (playing) { try { playing.onended = null; playing.stop(); } catch (e) {} playing = null; }
      if (fallbackAudio) { fallbackAudio.pause(); fallbackAudio.onended = fallbackAudio.onerror = null; fallbackAudio = null; }
      if (fallbackUrl) { URL.revokeObjectURL(fallbackUrl); fallbackUrl = null; }
    };
    const closeCtx = () => { if (ctx && ctx.state !== 'closed') { try { const p = ctx.close(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } ctx = null; };
    s.cleanups.push(stopMic, stopPlayback, closeCtx);
    const paintChar = () => {
      face.textContent = cur.e;
      charBtns.forEach((b, i) => b.classList.toggle('on', ECHO_CHARS[i] === cur));
    };
    function getCtx() {
      if (ctx && ctx.state !== 'closed') return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { ctx = null; }
      return ctx;
    }
    function decode(blob) {
      return new Promise((resolve, reject) => {
        const c = getCtx();
        if (!c) { reject(new Error('no audio context')); return; }
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error || new Error('read failed'));
        reader.onload = () => {
          let settled = false;
          const ok = b => { if (!settled) { settled = true; resolve(b); } };
          const bad = e => { if (!settled) { settled = true; reject(e || new Error('decode failed')); } };
          try { const p = c.decodeAudioData(reader.result, ok, bad); if (p && p.then) p.then(ok, bad); } catch (e) { bad(e); }
        };
        reader.readAsArrayBuffer(blob);
      });
    }
    function showAfter() {
      if (!s.alive) return;
      setState('after'); phase.textContent = tr('אפשר לבחור דמות אחרת, או להקליט שוב');
      rec.hidden = false; again.hidden = false;
      rec.textContent = tr('הקלטה חדשה'); again.textContent = tr('שמעו שוב');
    }
    function showProblem(message) {
      if (!s.alive) return;
      stopMic(); stopPlayback();
      setState('problem'); phase.textContent = tr(message);
      rec.hidden = false; again.hidden = true; rec.textContent = tr('ניסיון נוסף');
    }
    function finishPlay(mine) {
      stopPlayback();
      if (mine !== job || !s.alive) return;
      Sound.chime(); showAfter();
    }
    function play(c, mine) {
      stopPlayback(); Voice.stop();
      cur = c; paintChar();
      setState('playing'); phase.textContent = tr('שומעים איך זה יוצא!');
      rec.hidden = true; again.hidden = true;
      if (window.Life) Life.setPose('cheer');
      const ac = getCtx();
      if (ac && buffer) {
        try {
          if (ac.state === 'suspended') ac.resume().catch(() => {});
          const src = ac.createBufferSource(); src.buffer = buffer; src.playbackRate.value = c.rate;
          if (c.vib) {
            const lfo = ac.createOscillator(), depth = ac.createGain();
            lfo.frequency.value = c.vib[0]; depth.gain.value = c.rate * c.vib[1];
            lfo.connect(depth); depth.connect(src.playbackRate); lfo.start(); src.onended = () => { try { lfo.stop(); } catch (e) {} };
          }
          let node = src;
          if (c.ring) {
            const ring = ac.createGain(), osc = ac.createOscillator();
            ring.gain.value = 0; osc.frequency.value = c.ring; osc.connect(ring.gain); osc.start();
            node.connect(ring); node = ring;
            const prev = src.onended; src.onended = () => { if (prev) prev(); try { osc.stop(); } catch (e) {} };
          }
          if (c.high) { const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = c.high; node.connect(f); node = f; }
          if (c.drive) {
            const shaper = ac.createWaveShaper(), k = c.drive, curve = new Float32Array(256);
            for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
            shaper.curve = curve; node.connect(shaper); node = shaper;
          }
          if (c.low) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = c.low; node.connect(f); node = f; }
          const vol = ac.createGain(); vol.gain.value = c.gain || 1.2; node.connect(vol); vol.connect(ac.destination);
          const chainEnd = src.onended;
          src.onended = () => { if (chainEnd) chainEnd(); finishPlay(mine); };
          playing = src; src.start();
          playTimer = setTimeout(() => finishPlay(mine), buffer.duration / c.rate * 1000 + 1500);
          return;
        } catch (e) { stopPlayback(); }
      }
      fallbackPlay(c, mine);
    }
    /* אם אי אפשר לעוות עם Web Audio: משמיעים את ההקלטה בקצב שונה, ואם גם זה לא עובד מציגים הודעה */
    function fallbackPlay(c, mine) {
      if (!lastBlob) { showProblem('לא ניתן להשמיע את ההקלטה. נסו שוב.', () => begin()); return; }
      const url = URL.createObjectURL(lastBlob); fallbackUrl = url;
      const audio = new Audio(url); fallbackAudio = audio; audio.preload = 'auto';
      audio.playbackRate = c.rate; audio.preservesPitch = false; audio.mozPreservesPitch = false; audio.webkitPreservesPitch = false;
      audio.onended = () => finishPlay(mine);
      audio.onerror = () => { if (mine === job) showProblem('לא ניתן להשמיע את ההקלטה. נסו שוב.', () => begin()); };
      audio.play().catch(() => { if (mine === job) showProblem('לא ניתן להשמיע את ההקלטה. נסו שוב.', () => begin()); });
    }
    function listen(mine) {
      stopMic();
      if (!window.MicCapture || typeof window.MicCapture.startRecording !== 'function') {
        showProblem('לא ניתן להקליט במכשיר הזה. נסו שוב.', () => begin()); return;
      }
      micStop = window.MicCapture.startRecording({
        onListening: () => { if (mine === job) { phase.textContent = tr('מקשיבים... דברו עכשיו!'); setState('listening'); } },
        onRecorded: blob => {
          if (mine !== job) return;
          stopMic(); lastBlob = blob; buffer = null;
          phase.textContent = tr('שומעים איך זה יוצא!'); setState('thinking');
          decode(blob).then(b => { if (mine === job && s.alive) { buffer = b; play(cur, mine); } })
            .catch(() => { if (mine === job && s.alive) fallbackPlay(cur, mine); });
        },
        onNoSound: () => { if (mine === job) showProblem('לא שמענו קול. נסו שוב!', () => begin()); },
        onUnavailable: error => { if (mine === job) showProblem(window.MicCapture.micMessage(error, (he, en, es) => I18n.lang === 'he' ? he : I18n.lang === 'es' ? es : en), () => begin()); }
      }, () => !s.paused && performance.now() >= deafUntil);
    }
    function begin() {
      if (!s.alive) return;
      const mine = ++job;
      stopMic(); stopPlayback(); Voice.stop();
      getCtx();
      rec.hidden = true; again.hidden = true;
      setState('connecting'); phase.textContent = tr('מתחברים למיקרופון...');
      if (window.Life) Life.setPose('listen');
      deafUntil = Infinity;
      listen(mine);
      const open = () => { if (mine === job && deafUntil === Infinity) deafUntil = performance.now() + 250; };
      Voice.say('דברו עכשיו!', open);
      s.later(open, 3500);
    }
    function intro() {
      const mine = ++job;
      setState('prompt'); paintChar();
      phase.textContent = tr('בחרו דמות ואז לחצו על הכפתור ודברו');
      rec.hidden = false; again.hidden = true; rec.textContent = tr('לדבר עכשיו');
      s.later(() => { if (mine === job && box.dataset.state === 'prompt') Voice.say('בחרו דמות ואז לחצו על הכפתור ודברו'); }, 200);
    }
    rec.onclick = () => { Sound.init(); Sound.pop(); begin(); };
    again.onclick = () => { if (buffer || lastBlob) { Sound.init(); Sound.pop(); play(cur, ++job); } };
    charBtns.forEach((b, i) => b.onclick = () => {
      Sound.init(); Sound.pop();
      const st = box.dataset.state;
      if (st === 'connecting' || st === 'listening' || st === 'thinking') return;
      cur = ECHO_CHARS[i]; paintChar();
      if (lastBlob && (st === 'after' || st === 'playing')) play(cur, ++job);
    });
    intro();
  }
});
