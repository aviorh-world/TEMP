'use strict';
/* 🦜 התוכי החוזר – הילד מדבר, ודמות מצחיקה חוזרת אחריו בקול מעוות.
   ההקלטה נשארת בזיכרון המכשיר בלבד: לא נשמרת ולא נשלחת. המעוות נעשה בזמן ההשמעה (Web Audio). */
/* הדמויות והקולות שלהן נמצאים ב-echo-fx.js */
const ECHO_CHARS = window.EchoFX ? window.EchoFX.CHARS : [
  { id: 'parrot', e: '🦜', name: 'תוכי', rate: 1.35 }, { id: 'turtle', e: '🐢', name: 'צב', rate: 0.6 }, { id: 'mouse', e: '🐭', name: 'עכבר', rate: 1.8 }
];

const ECHO_CSS = `.ech{width:100%;height:100%;min-height:0;display:flex;flex-direction:column;align-items:center;gap:clamp(8px,2vh,16px);padding:8px 12px max(12px,env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto}
.ech [hidden]{display:none !important}
.ech-phase{font-size:clamp(22px,4.8vmin,32px);min-height:1.3em;text-align:center}
.ech-stage{display:grid;place-items:center;width:min(64vw,230px);height:min(28vh,200px);border-radius:44px;background:var(--stage,#fff);box-shadow:0 10px 0 rgba(59,47,74,.12);transition:background .25s}
.ech-face{font-size:clamp(80px,21vmin,140px);line-height:1;display:block}
.ech[data-state="playing"] .ech-face{animation:ech-talk .32s ease-in-out infinite alternate}
.ech[data-state="listening"] .ech-face{animation:ech-listen 1s ease-in-out infinite}
.ech-face.wiggle{animation:ech-wiggle .5s ease-in-out}
@keyframes ech-talk{from{transform:scale(1) rotate(-7deg)}to{transform:scale(1.16,.9) rotate(7deg)}}
@keyframes ech-listen{50%{transform:scale(1.07)}}
@keyframes ech-wiggle{25%{transform:rotate(-14deg) scale(1.12)}50%{transform:rotate(12deg) scale(.95)}75%{transform:rotate(-6deg) scale(1.06)}}
/* רשת של 5 עמודות: עשר דמויות בשתי שורות מלאות, תמיד באמצע */
.ech-chars{display:grid;grid-template-columns:repeat(5,minmax(0,92px));gap:clamp(6px,1.8vw,12px);justify-content:center;justify-items:center;width:100%;max-width:560px}
.ech-chars button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;height:clamp(74px,21vw,104px);padding:4px 2px;border-radius:22px;background:var(--bg,#fff);box-shadow:0 6px 0 rgba(59,47,74,.12);touch-action:manipulation}
.ech-chars button span{font-size:clamp(34px,10vmin,54px);line-height:1}
.ech-chars button b{font-size:clamp(12px,3.2vw,16px);font-weight:700;line-height:1.05;text-align:center;overflow-wrap:anywhere;color:#3b2f4a}
.ech-chars button.on{outline:4px solid #ffd23f;transform:translateY(-3px)}
.ech-actions{display:flex;gap:10px;width:min(92vw,560px);margin-top:auto}
.ech-actions button{flex:1;min-width:0;min-height:64px;padding:8px 12px;border-radius:20px;background:#fff;font-size:clamp(17px,3.8vmin,24px);font-weight:700;line-height:1.15;box-shadow:0 5px 0 rgba(59,47,74,.14)}
.ech-actions .ech-rec{background:#e4f7ff;font-size:clamp(34px,9vmin,52px)}
.ech-actions .ech-again{font-size:clamp(34px,9vmin,52px)}
.ech-actions .ech-again{background:#fff4cc}
.ech[data-state="listening"] .ech-phase{color:#168a58}
.ech[data-state="problem"] .ech-phase{color:#8b5700}
@media (max-height:500px){.ech{gap:4px;padding:4px 8px}.ech-stage{height:min(22vh,120px);width:min(30vw,140px)}.ech-face{font-size:clamp(50px,14vmin,90px)}.ech-chars{grid-template-columns:repeat(10,minmax(0,70px));max-width:760px}.ech-chars button{height:clamp(58px,11vw,80px)}.ech-chars button span{font-size:clamp(26px,8vmin,38px)}.ech-chars button b{font-size:12px}.ech-actions button{min-height:46px}}`;
function echoInjectCss() {
  if (document.getElementById('echo-css')) return;
  const st = document.createElement('style'); st.id = 'echo-css'; st.textContent = ECHO_CSS; document.head.appendChild(st);
}

registerGame({
  id: 'echo', name: 'התוכי החוזר', emoji: '🦜', color: '#7bd88f', say: 'דברי, והתוכי יחזור אחרייך',
  lines: ['בחרי דמות ואז לחצי על הכפתור ודברי', 'מקשיבים... דברי עכשיו!', 'שומעים איך זה יוצא!', 'אפשר לבחור דמות אחרת, או להקליט שוב', 'לא שמענו קול. נסי שוב!', 'לא ניתן להשמיע את ההקלטה. נסי שוב.', 'הקלטה חדשה', 'שמעי שוב'],
  mount(root, s) {
    const tr = t => {
      if (typeof I18n === 'undefined') return t;
      const genderText = I18n.lang === 'he' && typeof Gender !== 'undefined' ? Gender.t(t) : t;
      return I18n.t(genderText);
    };
    let cur = ECHO_CHARS[0], job = 0, micStop = () => {}, deafUntil = 0, ctx = null, buffer = null, lastBlob = null;
    let playing = null, playTimer = 0, fallbackUrl = null, fallbackAudio = null, tapSrc = null;
    const rendered = new Map(), sigs = {};
    echoInjectCss();
    root.innerHTML = `<div class="ech" data-state="prompt">
      <div class="ech-phase" aria-live="polite"></div>
      <div class="ech-stage"><span class="ech-face"></span></div>
      <div class="ech-chars">${ECHO_CHARS.map((c, i) => `<button type="button" data-i="${i}" style="--bg:${c.bg || '#fff'}" aria-label="${tr(c.name)}"><span>${c.e}</span><b>${tr(c.name)}</b></button>`).join('')}</div>
      <div class="ech-actions"><button type="button" class="ech-rec"></button><button type="button" class="ech-again" hidden></button></div>
    </div>`;
    const box = $('.ech', root), phase = $('.ech-phase', root), face = $('.ech-face', root);
    const charBtns = $$('.ech-chars button', root), rec = $('.ech-rec', root), again = $('.ech-again', root);
    const setState = st => { box.dataset.state = st; };
    const stopMic = () => { const f = micStop; micStop = () => {}; f(); };
    const stopPlayback = () => {
      clearTimeout(playTimer);
      if (tapSrc) { try { tapSrc.stop(); } catch (e) {} tapSrc = null; }
      if (playing) { try { playing.onended = null; playing.stop(); } catch (e) {} playing = null; }
      if (fallbackAudio) { fallbackAudio.pause(); fallbackAudio.onended = fallbackAudio.onerror = null; fallbackAudio = null; }
      if (fallbackUrl) { URL.revokeObjectURL(fallbackUrl); fallbackUrl = null; }
    };
    const closeCtx = () => { if (ctx && ctx.state !== 'closed') { try { const p = ctx.close(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } ctx = null; };
    s.cleanups.push(stopMic, stopPlayback, closeCtx, () => { rendered.clear(); buffer = null; lastBlob = null; });
    const paintChar = () => {
      face.textContent = cur.e;
      box.style.setProperty('--stage', cur.bg || '#fff');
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
      rec.textContent = '🎤'; again.textContent = '🔊'; rec.setAttribute('aria-label', tr('הקלטה חדשה')); again.setAttribute('aria-label', tr('שמעי שוב'));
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
    /* הקול של כל דמות מחושב פעם אחת לכל הקלטה, ונשמר רק בזיכרון עד ההקלטה הבאה או עד שיוצאים מהמשחק */
    function voiceBuffer(ac, c) {
      let r = rendered.get(c.id);
      if (!r) {
        const ch = [];
        for (let i = 0; i < buffer.numberOfChannels; i++) ch.push(buffer.getChannelData(i));
        r = window.EchoFX.render(ch, buffer.sampleRate, c.id); rendered.set(c.id, r);
      }
      const b = ac.createBuffer(1, r.data.length, r.sampleRate);
      if (b.copyToChannel) b.copyToChannel(r.data, 0); else b.getChannelData(0).set(r.data);
      return b;
    }
    /* נגיעה בכרטיס: הדמות משמיעה את הצליל שלה (מוווו, בזזז...) */
    function tapSound(c) {
      face.classList.remove('wiggle'); void face.offsetWidth; face.classList.add('wiggle');
      const ac = getCtx();
      if (!ac || !window.EchoFX || !c.tap) return;
      try {
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        if (tapSrc) { try { tapSrc.stop(); } catch (e) {} tapSrc = null; }
        let d = sigs[c.tap];
        if (!d) d = sigs[c.tap] = window.EchoFX.signature(c.tap);
        const b = ac.createBuffer(1, d.length, window.EchoFX.SR);
        if (b.copyToChannel) b.copyToChannel(d, 0); else b.getChannelData(0).set(d);
        const src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination);
        src.onended = () => { if (tapSrc === src) tapSrc = null; };
        tapSrc = src; src.start();
      } catch (e) {}
    }
    function play(c, mine) {
      stopPlayback(); Voice.stop();
      cur = c; paintChar();
      setState('playing'); phase.textContent = tr('שומעים איך זה יוצא!');
      rec.hidden = true; again.hidden = true;
      if (window.Life) Life.setPose('cheer');
      const ac = getCtx();
      if (ac && buffer && window.EchoFX) {
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        // נותנים למסך להתעדכן לפני החישוב (כעשירית שנייה בטלפון)
        playTimer = setTimeout(() => {
          if (mine !== job || !s.alive) return;
          try {
            const b = voiceBuffer(ac, c);
            const src = ac.createBufferSource(); src.buffer = b;
            src.connect(ac.destination);
            src.onended = () => finishPlay(mine);
            playing = src; src.start();
            playTimer = setTimeout(() => finishPlay(mine), b.duration * 1000 + 1500);
          } catch (e) { stopPlayback(); fallbackPlay(c, mine); }
        }, 40);
        return;
      }
      fallbackPlay(c, mine);
    }
    /* אם אי אפשר לעוות עם Web Audio: משמיעים את ההקלטה בקצב שונה, ואם גם זה לא עובד מציגים הודעה */
    function fallbackPlay(c, mine) {
      if (!lastBlob) { showProblem('לא ניתן להשמיע את ההקלטה. נסי שוב.', () => begin()); return; }
      const url = URL.createObjectURL(lastBlob); fallbackUrl = url;
      const audio = new Audio(url); fallbackAudio = audio; audio.preload = 'auto';
      audio.playbackRate = c.rate; audio.preservesPitch = false; audio.mozPreservesPitch = false; audio.webkitPreservesPitch = false;
      audio.onended = () => finishPlay(mine);
      audio.onerror = () => { if (mine === job) showProblem('לא ניתן להשמיע את ההקלטה. נסי שוב.', () => begin()); };
      audio.play().catch(() => { if (mine === job) showProblem('לא ניתן להשמיע את ההקלטה. נסי שוב.', () => begin()); });
    }
    function listen(mine) {
      stopMic();
      if (!window.MicCapture || typeof window.MicCapture.startRecording !== 'function') {
        showProblem('לא ניתן להקליט במכשיר הזה. נסי שוב.', () => begin()); return;
      }
      micStop = window.MicCapture.startRecording({
        onListening: () => { if (mine === job) { phase.textContent = tr('מקשיבים... דברי עכשיו!'); setState('listening'); } },
        onRecorded: blob => {
          if (mine !== job) return;
          stopMic(); lastBlob = blob; buffer = null; rendered.clear();
          phase.textContent = tr('שומעים איך זה יוצא!'); setState('thinking');
          decode(blob).then(b => { if (mine === job && s.alive) { buffer = b; play(cur, mine); } })
            .catch(() => { if (mine === job && s.alive) fallbackPlay(cur, mine); });
        },
        onNoSound: () => { if (mine === job) showProblem('לא שמענו קול. נסי שוב!', () => begin()); },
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
      phase.textContent = tr('בחרי דמות ואז לחצי על הכפתור ודברי');
      Voice.say('בחרי דמות ואז לחצי על הכפתור ודברי');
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
      else { Voice.stop(); tapSound(cur); }
    });
    intro();
  }
});
