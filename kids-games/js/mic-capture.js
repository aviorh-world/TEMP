const CAPTURE_TIMEOUT_MS = 5000;

function micMessage(error, tr) {
  if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError' || error.name === 'SecurityError')) {
    return tr('המיקרופון חסום. הפעילי הרשאה בהגדרות הדפדפן או המכשיר, ואז נסי שוב.', 'Microphone access is blocked. Allow it in your browser or device settings, then try again.', 'El acceso al micrófono está bloqueado. Permítelo en los ajustes del navegador o del dispositivo y vuelve a intentarlo.');
  }
  if (error && error.name === 'NotFoundError') {
    return tr('לא נמצא מיקרופון. אפשר ללחוץ על כפתור המיקרופון כדי להמשיך בלי הקלטה.', 'No microphone was found. Tap the microphone button to continue without recording.', 'No se encontró ningún micrófono. Toca el botón del micrófono para continuar sin grabar.');
  }
  return tr('לא ניתן להפעיל את המיקרופון. בדקי את ההרשאות ונסי שוב, או לחצי על כפתור המיקרופון כדי להמשיך.', 'Could not start the microphone. Check permissions and try again, or tap the microphone button to continue.', 'No se pudo iniciar el micrófono. Comprueba los permisos e inténtalo de nuevo, o toca el botón del micrófono para continuar.');
}

function startMic(onHeard, onUnavailable, canListen = () => true) {
  const media = navigator.mediaDevices;
  if (!media || typeof media.getUserMedia !== 'function') {
    onUnavailable(new Error('Microphone capture is unavailable in this browser context.'));
    return () => {};
  }
  let stopped = false, stream = null, raf = 0, timeout = 0, ctx = null;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timeout);
    if (raf) cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(track => track.stop());
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
  };
  timeout = setTimeout(() => {
    if (stopped) return;
    stop();
    onUnavailable(new Error('Microphone permission or device request timed out.'));
  }, CAPTURE_TIMEOUT_MS);
  media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(openStream => {
    if (stopped) { openStream.getTracks().forEach(track => track.stop()); return; }
    stream = openStream;
    clearTimeout(timeout);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { stop(); onUnavailable(new Error('Audio analysis is unavailable.')); return; }
    ctx = new AudioCtx();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let loud = 0, last = performance.now();
    const loop = now => {
      if (stopped) return;
      if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const value = (data[i] - 128) / 128; sum += value * value; }
      const rms = Math.sqrt(sum / data.length);
      const dt = Math.min(80, now - last); last = now;
      if (canListen() && rms > .07) loud += dt; else loud *= .55;
      if (loud > 450) { stop(); onHeard(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }).catch(error => {
    if (stopped) return;
    stop(); onUnavailable(error);
  });
  return stop;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { startMic, micMessage };
if (typeof window !== 'undefined') window.MicCapture = { startMic, micMessage };
