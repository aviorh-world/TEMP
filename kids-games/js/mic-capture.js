const CAPTURE_TIMEOUT_MS = 5000;
// בפעם הראשונה ההורה צריך לאשר את המיקרופון בחלון של המערכת, וזה לוקח זמן. עד שיש אישור מחכים הרבה יותר.
const FIRST_PERMISSION_TIMEOUT_MS = 30000;
let micGranted = false;
const captureTimeout = () => micGranted ? CAPTURE_TIMEOUT_MS : FIRST_PERMISSION_TIMEOUT_MS;
const NO_SOUND_TIMEOUT_MS = 8000;
const CONTEXT_START_TIMEOUT_MS = 2500;

function micMessage(error, tr) {
  const say = (he, en, es) => tr(he, en, es);
  if (error?.name === 'ParentMicDeclined') {
    return say('אפשר להמשיך לשחק בלי מיקרופון.', 'You can keep playing without the microphone.', 'Puedes seguir jugando sin el micrófono.');
  }
  if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError' || error.name === 'SecurityError')) {
    return say('המיקרופון חסום. אפשר להפעיל אותו בהגדרות המכשיר.', 'Microphone access is blocked. You can allow it in device settings.', 'El acceso al micrófono está bloqueado. Puedes permitirlo en los ajustes del dispositivo.');
  }
  if (error && error.name === 'NotFoundError') {
    return say('לא נמצא מיקרופון. אפשר להמשיך בלי מיקרופון.', 'No microphone was found. You can continue without one.', 'No se encontró ningún micrófono. Puedes continuar sin él.');
  }
  if (error && error.name === 'MicrophoneTimeoutError') {
    return say('המיקרופון לא הגיב. אפשר לנסות שוב או להמשיך בלי מיקרופון.', 'The microphone did not respond. You can try again or continue without it.', 'El micrófono no respondió. Puedes intentarlo otra vez o continuar sin él.');
  }
  if (error && (error.name === 'AudioAnalysisError' || error.name === 'AudioRecordingError')) {
    return say('לא ניתן להקליט או להשמיע קול במכשיר הזה. אפשר לנסות שוב או להמשיך בלי הקלטה.', 'This device could not record or play audio. You can try again or continue without a recording.', 'Este dispositivo no pudo grabar o reproducir audio. Puedes intentarlo otra vez o continuar sin grabación.');
  }
  return say('לא ניתן להפעיל את המיקרופון. אפשר לבדוק את ההרשאות, לנסות שוב או להמשיך בלי מיקרופון.', 'Could not start the microphone. You can check permissions, try again, or continue without it.', 'No se pudo iniciar el micrófono. Puedes comprobar los permisos, volver a intentarlo o continuar sin él.');
}

function startRecording(callbacks, canListen = () => true, options = {}) {
  const onRecorded = callbacks && callbacks.onRecorded || (() => {});
  const onUnavailable = callbacks && callbacks.onUnavailable || (() => {});
  const onNoSound = callbacks && callbacks.onNoSound || (() => {});
  const onListening = callbacks && callbacks.onListening || (() => {});
  const media = navigator.mediaDevices;
  if (!media || typeof media.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
    const error = new Error('Audio recording is unavailable in this browser context.');
    error.name = 'AudioRecordingError'; onUnavailable(error); return () => {};
  }

  const noSoundTimeoutMs = Number.isFinite(options.noSoundTimeoutMs) ? Math.max(100, options.noSoundTimeoutMs) : NO_SOUND_TIMEOUT_MS;
  const silenceAfterSpeechMs = Number.isFinite(options.silenceAfterSpeechMs) ? Math.max(250, options.silenceAfterSpeechMs) : 900;
  const maxSpeechMs = Number.isFinite(options.maxSpeechMs) ? Math.max(1000, options.maxSpeechMs) : 12000;
  // חלון כולל מרגע שההקלטה התחילה (למשל 7 שניות). בסופו: אם היה דיבור, מחזירים את ההקלטה; אם לא, "לא נשמע קול"
  const maxTotalMs = Number.isFinite(options.maxTotalMs) ? Math.max(1000, options.maxTotalMs) : Infinity;
  const onLevel = typeof options.onLevel === 'function' ? options.onLevel : null;
  // סף קבוע (ברירת מחדל, כמו קודם) או סף שמתאים את עצמו לרעש בחדר: ילדים קטנים מדברים בשקט
  const fixedThreshold = Number.isFinite(options.threshold) ? options.threshold : .07;
  const adaptive = !!options.adaptive;
  let floor = .006, levelAt = 0;
  let stopped = false, discarding = false, outcome = '', stream = null, raf = 0, permissionTimer = 0, contextTimer = 0, wallTimer = 0, ctx = null, recorder = null;
  let listening = false, heardSpeech = false, loudMs = 0, quietMs = 0, last = 0, activeMs = 0, speechMs = 0, resumeRequested = false;
  const chunks = [];
  const clearTimers = () => { clearTimeout(permissionTimer); clearTimeout(contextTimer); clearTimeout(wallTimer); };
  const release = () => {
    clearTimers();
    if (raf) cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(track => { track.onended = null; track.stop(); });
    if (ctx && ctx.state !== 'closed') { try { const closing = ctx.close(); if (closing && closing.catch) closing.catch(() => {}); } catch (e) {} }
  };
  const notifyUnavailable = error => {
    if (stopped) return;
    stopped = true; discarding = true; outcome = 'error'; clearTimers();
    if (raf) cancelAnimationFrame(raf);
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) {} }
    release(); onUnavailable(error);
  };
  const stop = () => {
    if (stopped) return;
    stopped = true; discarding = true; outcome = 'cancelled'; clearTimers();
    if (raf) cancelAnimationFrame(raf);
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) {} }
    release();
  };
  const finishRecording = () => {
    if (discarding) { release(); if (outcome === 'no-sound') onNoSound(); return; }
    stopped = true; outcome = 'recorded';
    const type = recorder && recorder.mimeType || (chunks[0] && chunks[0].type) || 'audio/webm';
    const blob = new Blob(chunks, { type });
    release();
    if (blob.size) onRecorded(blob);
    else { const error = new Error('The recording was empty.'); error.name = 'AudioRecordingError'; onUnavailable(error); }
  };
  const endRecording = () => {
    if (stopped) return;
    stopped = true; outcome = 'recorded'; clearTimers();
    if (raf) cancelAnimationFrame(raf);
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) { release(); } }
    else finishRecording();
  };
  const stopWithNoSound = () => {
    if (stopped) return;
    stopped = true; discarding = true; outcome = 'no-sound'; clearTimers();
    if (raf) cancelAnimationFrame(raf);
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) { release(); onNoSound(); } }
    else { release(); onNoSound(); }
  };

  try {
    const types = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/ogg;codecs=opus'];
    const mimeType = types.find(type => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type));
    permissionTimer = setTimeout(() => { const error = new Error('Microphone permission or device request timed out.'); error.name = 'MicrophoneTimeoutError'; notifyUnavailable(error); }, captureTimeout());
    media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(openStream => {
      if (stopped) { openStream.getTracks().forEach(track => track.stop()); return; }
      stream = openStream; micGranted = true; clearTimeout(permissionTimer);
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { const error = new Error('Audio analysis is unavailable.'); error.name = 'AudioAnalysisError'; notifyUnavailable(error); return; }
      try { ctx = new AudioCtx(); } catch (error) { error.name = 'AudioAnalysisError'; notifyUnavailable(error); return; }
      contextTimer = setTimeout(() => { if (ctx && ctx.state !== 'running') { const error = new Error('Audio analysis did not start.'); error.name = 'AudioAnalysisError'; notifyUnavailable(error); } }, CONTEXT_START_TIMEOUT_MS);
      let analyser;
      try {
        const src = ctx.createMediaStreamSource(stream); analyser = ctx.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
        recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      } catch (error) { error.name = 'AudioRecordingError'; notifyUnavailable(error); return; }
      recorder.addEventListener('dataavailable', event => { if (event.data && event.data.size) chunks.push(event.data); });
      recorder.addEventListener('stop', finishRecording);
      recorder.addEventListener('error', event => { const error = event.error || new Error('Audio recording failed.'); error.name = 'AudioRecordingError'; notifyUnavailable(error); }, { once: true });
      const data = new Uint8Array(analyser.fftSize);
      stream.getTracks().forEach(track => { track.onended = () => { if (!stopped) { const error = new Error('Microphone stream ended.'); error.name = 'AudioAnalysisError'; notifyUnavailable(error); } }; });
      const loop = now => {
        if (stopped) return;
        if (ctx.state === 'suspended' && !resumeRequested) { resumeRequested = true; ctx.resume().catch(() => {}); }
        if (ctx.state === 'running') { clearTimeout(contextTimer); contextTimer = 0; }
        else if (!contextTimer) contextTimer = setTimeout(() => { const error = new Error('Audio analysis stopped.'); error.name = 'AudioAnalysisError'; notifyUnavailable(error); }, CONTEXT_START_TIMEOUT_MS);
        try { analyser.getByteTimeDomainData(data); } catch (error) { error.name = 'AudioAnalysisError'; notifyUnavailable(error); return; }
        const rms = Math.sqrt(data.reduce((sum, sample) => { const value = (sample - 128) / 128; return sum + value * value; }, 0) / data.length);
        const dt = last ? Math.min(80, now - last) : 0; last = now;
        let eligible = false;
        try { eligible = canListen(); } catch (error) { notifyUnavailable(error); return; }
        if (eligible && ctx.state === 'running') {
          if (!listening) { listening = true; try { recorder.start(250); } catch (error) { error.name = 'AudioRecordingError'; notifyUnavailable(error); return; } onListening(); }
          else if (recorder.state === 'paused') { try { recorder.resume(); } catch (error) { error.name = 'AudioRecordingError'; notifyUnavailable(error); return; } }
          activeMs += dt;
          // ברבע השנייה הראשונה לומדים כמה רועש בחדר. בזמן הזה רק קול חזק (הסף הישן) נחשב לדיבור
          const learning = adaptive && activeMs < 250;
          if (learning) floor = Math.max(.004, floor * .8 + Math.min(rms, .03) * .2);
          const threshold = !adaptive ? fixedThreshold : learning ? .07 : Math.min(.07, Math.max(.022, floor * 4));
          if (rms > threshold) { loudMs += dt; quietMs = 0; if (loudMs >= (adaptive ? 120 : 180)) heardSpeech = true; }
          else { loudMs = 0; if (heardSpeech) quietMs += dt; else if (adaptive && !learning && rms < floor * 2) floor = floor * .97 + rms * .03; }
          if (onLevel && now - levelAt > 60) { levelAt = now; try { onLevel(Math.min(1, rms / Math.max(threshold * 3, .05))); } catch (e) {} }
          if (!heardSpeech && activeMs >= Math.min(noSoundTimeoutMs, maxTotalMs)) { stopWithNoSound(); return; }
          if (heardSpeech) { speechMs += dt; if (quietMs >= silenceAfterSpeechMs || speechMs >= maxSpeechMs || activeMs >= maxTotalMs) { endRecording(); return; } }
        } else if (listening && recorder.state === 'recording') { try { recorder.pause(); } catch (error) { error.name = 'AudioRecordingError'; notifyUnavailable(error); return; } }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      // רשת ביטחון כשהמסך ברקע. בלי maxTotalMs הזמן היה אינסוף, ו-setTimeout(Infinity) רץ מיד ועצר כל הקלטה לפני שהתחילה
      const maxWall = (Number.isFinite(maxTotalMs) ? Math.max(maxTotalMs, maxSpeechMs) : noSoundTimeoutMs + maxSpeechMs) + 5000;
      wallTimer = setTimeout(() => { if (!stopped) endRecording(); }, maxWall);
    }).catch(error => { if (!stopped) notifyUnavailable(error); });
  } catch (error) { notifyUnavailable(error); }
  return stop;
}
function startMic(callbacks, canListen = () => true, options = {}) {
  const onHeard = callbacks && callbacks.onHeard || (() => {});
  const onUnavailable = callbacks && callbacks.onUnavailable || (() => {});
  const onNoSound = callbacks && callbacks.onNoSound || (() => {});
  const onListening = callbacks && callbacks.onListening || (() => {});
  const media = navigator.mediaDevices;
  if (!media || typeof media.getUserMedia !== 'function') {
    onUnavailable(new Error('Microphone capture is unavailable in this browser context.'));
    return () => {};
  }

  const noSoundTimeoutMs = Number.isFinite(options.noSoundTimeoutMs) ? Math.max(100, options.noSoundTimeoutMs) : NO_SOUND_TIMEOUT_MS;
  let stopped = false, stream = null, raf = 0, permissionTimer = 0, contextTimer = 0, wallTimer = 0, ctx = null;
  let listening = false, loud = 0, last = 0, activeMs = 0, resumeRequested = false;
  const clearTimers = () => {
    clearTimeout(permissionTimer);
    clearTimeout(contextTimer);
    clearTimeout(wallTimer);
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimers();
    if (raf) cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(track => track.stop());
    if (ctx && ctx.state !== 'closed') { try { const closing = ctx.close(); if (closing && closing.catch) closing.catch(() => {}); } catch (e) {} }
  };
  const fail = (error, callback = onUnavailable) => {
    if (stopped) return;
    stop(); callback(error);
  };

  permissionTimer = setTimeout(() => {
    const error = new Error('Microphone permission or device request timed out.');
    error.name = 'MicrophoneTimeoutError';
    fail(error);
  }, captureTimeout());

  media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(openStream => {
    if (stopped) { openStream.getTracks().forEach(track => track.stop()); return; }
    stream = openStream; micGranted = true;
    clearTimeout(permissionTimer);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      const error = new Error('Audio analysis is unavailable.'); error.name = 'AudioAnalysisError';
      fail(error); return;
    }
    try { ctx = new AudioCtx(); } catch (error) {
      if (error && error.name !== 'AudioAnalysisError') error.name = 'AudioAnalysisError';
      fail(error); return;
    }
    contextTimer = setTimeout(() => {
      if (ctx && ctx.state !== 'running') {
        const error = new Error('Audio analysis did not start.'); error.name = 'AudioAnalysisError';
        fail(error);
      }
    }, CONTEXT_START_TIMEOUT_MS);
    let src, analyser;
    try {
      src = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
    } catch (error) {
      if (error && error.name !== 'AudioAnalysisError') error.name = 'AudioAnalysisError';
      fail(error); return;
    }
    const data = new Uint8Array(analyser.fftSize);
    stream.getTracks().forEach(track => { track.onended = () => {
      if (!stopped) { const error = new Error('Microphone stream ended.'); error.name = 'AudioAnalysisError'; fail(error); }
    }; });
    const loop = now => {
      if (stopped) return;
      if (ctx.state === 'suspended' && !resumeRequested) {
        resumeRequested = true;
        ctx.resume().catch(() => {});
      }
      if (ctx.state === 'running') { clearTimeout(contextTimer); contextTimer = 0; }
      else if (!contextTimer) contextTimer = setTimeout(() => {
        const error = new Error('Audio analysis stopped.'); error.name = 'AudioAnalysisError'; fail(error);
      }, CONTEXT_START_TIMEOUT_MS);
      try { analyser.getByteTimeDomainData(data); } catch (error) {
        if (error && error.name !== 'AudioAnalysisError') error.name = 'AudioAnalysisError';
        fail(error); return;
      }
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const value = (data[i] - 128) / 128; sum += value * value; }
      const rms = Math.sqrt(sum / data.length);
      const dt = last ? Math.min(80, now - last) : 0; last = now;
      let eligible = false;
      try { eligible = canListen(); } catch (error) {
        fail(error); return;
      }
      if (eligible && ctx.state === 'running' && !listening) {
        listening = true;
        onListening();
      }
      const activelyListening = eligible && ctx.state === 'running' && listening;
      if (activelyListening) activeMs += dt;
      if (activelyListening && rms > .07) loud += dt;
      else loud *= .55;
      if (loud > 450) { fail(null, onHeard); return; }
      if (activelyListening && activeMs >= noSoundTimeoutMs) {
        const error = new Error('No detectable sound was heard.'); error.name = 'NoSoundError';
        fail(error, onNoSound); return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }).catch(error => {
    if (stopped) return;
    fail(error);
  });
  return stop;
}

/* בתחילת משחק: מבקשים את המיקרופון פעם אחת, כשההורה עוד ליד המכשיר, וסוגרים מיד.
   done(true) אם יש הרשאה, done(false, error) אם אין. אחר כך ההקלטות מתחילות בלי לחכות לחלון הרשאה. */
function warmup(callbacks) {
  const onReady = callbacks && callbacks.onReady || (() => {});
  const onUnavailable = callbacks && callbacks.onUnavailable || (() => {});
  const media = typeof navigator !== 'undefined' && navigator.mediaDevices;
  if (!media || typeof media.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
    const error = new Error('Audio recording is unavailable in this browser context.');
    error.name = 'AudioRecordingError'; onUnavailable(error); return () => {};
  }
  let done = false;
  const timer = setTimeout(() => {
    if (done) return; done = true;
    const error = new Error('Microphone permission or device request timed out.'); error.name = 'MicrophoneTimeoutError';
    onUnavailable(error);
  }, FIRST_PERMISSION_TIMEOUT_MS);
  media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(stream => {
    stream.getTracks().forEach(track => track.stop());
    micGranted = true;
    if (done) return; done = true; clearTimeout(timer); onReady();
  }).catch(error => { if (done) return; done = true; clearTimeout(timer); onUnavailable(error); });
  return () => { done = true; clearTimeout(timer); };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { startRecording, startMic, micMessage, warmup };
/* פעם אחת, לפני שהמיקרופון נפתח בפעם הראשונה: הסבר קצר להורים ואישור מאחורי תרגיל החשבון של ההורים.
   ההקלטה נשארת במכשיר ולא נשלחת. בלי אישור המשחק ממשיך בלי מיקרופון (הילד או הילדה לוחצים "אמרתי"). */
const MIC_PARENT_KEY = 'micParent';
function parentNote(go, no) {
  if (typeof Store === 'undefined' || typeof document === 'undefined') { no(); return () => {}; }
  if (Store.get(MIC_PARENT_KEY, false)) { go(); return () => {}; }
  const lang = (typeof I18n !== 'undefined' && I18n.lang) || 'he';
  const T = {
    he: ['🎤 להורים: המיקרופון', 'המיקרופון מאפשר להקליט ולהשמיע קול במשחקי הדיבור. ההקלטה נשמרת זמנית בזיכרון להשמעה חוזרת ואינה נשלחת מהמשחק לשרת. במשחק המתאים, שירות הדיבור המקומי של המכשיר יכול לבדוק את המילה. אפשר להמשיך בלי מיקרופון, ולבטל את האישור באזור ההורים.', 'אפשר מיקרופון', 'בלי מיקרופון'],
    en: ['🎤 For parents: the microphone', 'The microphone records and replays speech in talking games. Recordings stay temporarily in memory for replay; the game does not upload them. In the word-checking game, the device’s on-device speech service may check the word. You can skip the microphone or clear this approval in the parent area.', 'Allow microphone', 'No microphone'],
    es: ['🎤 Para padres: el micrófono', 'El micrófono graba y reproduce la voz en los juegos de hablar. Las grabaciones se guardan temporalmente en la memoria para reproducirlas; el juego no las sube a un servidor. En el juego de palabras, el servicio de voz local puede comprobar la palabra. Puedes seguir sin micrófono o borrar este permiso en el área para adultos.', 'Permitir micrófono', 'Sin micrófono']
  }[lang] || null;
  const t = T || ['🎤 להורים: המיקרופון', '', 'אפשר מיקרופון', 'בלי מיקרופון'];
  const o = document.createElement('div');
  o.className = 'gate mic-parent';
  o.innerHTML = `<div class="gate-box"><h3>${t[0]}</h3><p>${t[1]}</p><div class="mp-btns"><button class="mp-yes">${t[2]}</button><button class="mp-no">${t[3]}</button></div></div>`;
  document.body.appendChild(o);
  let done = false, cancelGate;
  const close = () => o.remove();
  const decline = () => { if (done) return; done = true; close(); no(); };
  o.querySelector('.mp-no').onclick = decline;
  o.querySelector('.mp-yes').onclick = () => {
    if (done || cancelGate) return;
    if (typeof parentGate !== 'function') return decline();
    cancelGate = parentGate(() => {
      if (done) return;
      done = true; close(); Store.set(MIC_PARENT_KEY, true); go();
    }, decline);
  };
  return () => { done = true; if (cancelGate) cancelGate(); close(); };
}
function gated(start) {
  return (callbacks, canListen, options) => {
    let inner = null, cancelled = false;
    const cancel = parentNote(() => { if (!cancelled) inner = start(callbacks, canListen, options); }, () => {
      if (cancelled) return;
      const error = new Error('A parent chose to play without the microphone.');
      error.name = 'ParentMicDeclined';
      if (callbacks && callbacks.onUnavailable) callbacks.onUnavailable(error);
    });
    return () => { cancelled = true; cancel(); if (inner) inner(); };
  };
}
if (typeof window !== 'undefined') window.MicCapture = { startRecording: gated(startRecording), startMic: gated(startMic), warmup: gated(warmup), micMessage, parentNote, resetConsent: () => Store.set(MIC_PARENT_KEY, false), granted: () => micGranted };
