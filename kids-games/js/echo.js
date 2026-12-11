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

const ECHO_CSS = `.ech{width:100%;height:100%;min-height:0;display:flex;flex-direction:column;align-items:center;gap:clamp(8px,2vh,16px);padding:8px 12px max(12px,env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto}
.ech [hidden]{display:none !important}
.ech-phase{font-size:clamp(22px,4.8vmin,32px);min-height:1.3em;text-align:center}
.ech-stage{display:grid;place-items:center;width:min(64vw,230px);height:min(30vh,210px);border-radius:44px;background:#fff;box-shadow:0 10px 0 rgba(59,47,74,.12)}
.ech-face{font-size:clamp(80px,22vmin,150px);line-height:1;display:block}
.ech[data-state="playing"] .ech-face{animation:ech-talk .32s ease-in-out infinite alternate}
.ech[data-state="listening"] .ech-face{animation:ech-listen 1s ease-in-out infinite}
@keyframes ech-talk{from{transform:scale(1) rotate(-7deg)}to{transform:scale(1.16,.9) rotate(7deg)}}
@keyframes ech-listen{50%{transform:scale(1.07)}}
.ech-chars{display:flex;flex-wrap:wrap;gap:clamp(8px,2vw,14px);justify-content:center;width:min(94vw,620px)}
.ech-chars button{display:flex;flex-direction:column;align-items:center;gap:2px;width:clamp(72px,28vw,110px);height:clamp(72px,28vw,110px);justify-content:center;padding:4px;border-radius:22px;background:#fff;box-shadow:0 6px 0 rgba(59,47,74,.12);touch-action:manipulation}
.ech-chars button span{font-size:clamp(44px,13vmin,68px);line-height:1}
.ech-chars button.on{background:#fff4cc;outline:4px solid #ffd23f}
.ech-actions{display:flex;gap:10px;width:min(92vw,560px);margin-top:auto}
.ech-actions button{flex:1;min-width:0;min-height:64px;padding:8px 12px;border-radius:20px;background:#fff;font-size:clamp(17px,3.8vmin,24px);font-weight:700;line-height:1.15;box-shadow:0 5px 0 rgba(59,47,74,.14)}
.ech-actions .ech-rec{background:#e4f7ff;font-size:clamp(34px,9vmin,52px)}
.ech-actions .ech-again{font-size:clamp(34px,9vmin,52px)}
.ech-actions .ech-again{background:#fff4cc}
.ech[data-state="listening"] .ech-phase{color:#168a58}
.ech[data-state="problem"] .ech-phase{color:#8b5700}
@media (max-height:500px){.ech{gap:4px;padding:4px 8px}.ech-stage{height:min(22vh,120px);width:min(30vw,140px)}.ech-face{font-size:clamp(50px,14vmin,90px)}.ech-chars button{width:clamp(52px,10vw,72px);height:clamp(52px,10vw,72px)}.ech-chars button span{font-size:clamp(28px,8vmin,40px)}.ech-actions button{min-height:46px}}`;
function echoInjectCss() {
  if (document.getElementById('echo-css')) return;
  const st = document.createElement('style'); st.id = 'echo-css'; st.textContent = ECHO_CSS; document.head.appendChild(st);
}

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
    echoInjectCss();
    root.innerHTML = `<div class="ech" data-state="prompt">
      <div class="ech-phase" aria-live="polite"></div>
      <div class="ech-stage"><span class="ech-face"></span></div>
      <div class="ech-chars">${ECHO_CHARS.map((c, i) => `<button type="button" data-i="${i}" aria-label="${c.name}"><span>${c.e}</span></button>`).join('')}</div>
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
      Voice.say('אפשר לבחור דמות אחרת, או להקליט שוב');
      rec.hidden = false; again.hidden = false;
      rec.textContent = '🎤'; again.textContent = '🔊'; rec.setAttribute('aria-label', tr('הקלטה חדשה')); again.setAttribute('aria-label', tr('שמעו שוב'));
    }
    function showProblem(message) {
      if (!s.alive) return;
      stopMic(); stopPlayback();
      setState('problem'); phase.textContent = tr(message);
      Voice.say(message);
      rec.hidden = false; again.hidden = true; rec.textContent = '🎤'; rec.setAttribute('aria-label', tr('ניסיון נוסף'));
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
      deafUntil = 0;
      listen(mine);
      s.later(() => { if (mine === job && box.dataset.state === 'connecting') showProblem('המיקרופון לא הגיב. אפשר לנסות שוב או להמשיך בלי מיקרופון.'); }, window.MicCapture && window.MicCapture.granted && window.MicCapture.granted() ? 7000 : 32000);
    }
    function intro() {
      const mine = ++job;
      setState('prompt'); paintChar();
      phase.textContent = tr('בחרו דמות ואז לחצו על הכפתור ודברו');
      Voice.say('בחרו דמות ואז לחצו על הכפתור ודברו');
      rec.hidden = false; again.hidden = true; rec.textContent = '🎤'; rec.setAttribute('aria-label', tr('לדבר עכשיו'));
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
