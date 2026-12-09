const CAPTURE_TIMEOUT_MS = 5000;
const NO_SOUND_TIMEOUT_MS = 8000;
const CONTEXT_START_TIMEOUT_MS = 2500;

function micMessage(error, tr) {
  if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError' || error.name === 'SecurityError')) {
    return tr('המיקרופון חסום. אפשר להפעיל אותו בהגדרות המכשיר.', 'Microphone access is blocked. You can allow it in device settings.', 'El acceso al micrófono está bloqueado. Puedes permitirlo en los ajustes del dispositivo.');
  }
  if (error && error.name === 'NotFoundError') {
    return tr('לא נמצא מיקרופון. אפשר להמשיך בלי מיקרופון.', 'No microphone was found. You can continue without one.', 'No se encontró ningún micrófono. Puedes continuar sin él.');
  }
  if (error && error.name === 'MicrophoneTimeoutError') {
    return tr('המיקרופון לא הגיב. אפשר לנסות שוב או להמשיך בלי מיקרופון.', 'The microphone did not respond. You can try again or continue without it.', 'El micrófono no respondió. Puedes intentarlo otra vez o continuar sin él.');
  }
  if (error && error.name === 'AudioAnalysisError') {
    return tr('לא ניתן לבדוק קול במכשיר הזה. אפשר לנסות שוב או להמשיך בלי מיקרופון.', 'This device could not measure sound. You can try again or continue without the microphone.', 'Este dispositivo no pudo medir el sonido. Puedes intentarlo otra vez o continuar sin micrófono.');
  }
  return tr('לא ניתן להפעיל את המיקרופון. אפשר לבדוק את ההרשאות, לנסות שוב או להמשיך בלי מיקרופון.', 'Could not start the microphone. You can check permissions, try again, or continue without it.', 'No se pudo iniciar el micrófono. Puedes comprobar los permisos, volver a intentarlo o continuar sin él.');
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
  let stopped = false, stream = null, raf = 0, permissionTimer = 0, contextTimer = 0, ctx = null;
  let listening = false, loud = 0, last = 0, activeMs = 0, resumeRequested = false;
  const clearTimers = () => {
    clearTimeout(permissionTimer);
    clearTimeout(contextTimer);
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
  }, CAPTURE_TIMEOUT_MS);

  media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(openStream => {
    if (stopped) { openStream.getTracks().forEach(track => track.stop()); return; }
    stream = openStream;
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

if (typeof module !== 'undefined' && module.exports) module.exports = { startMic, micMessage };
if (typeof window !== 'undefined') window.MicCapture = { startMic, micMessage };
