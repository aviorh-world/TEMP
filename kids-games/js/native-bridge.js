'use strict';
/* באפליקציה בלבד: קול המכשיר כשאין קובץ מוקלט, וזיהוי מילה במכשיר. באתר הקובץ לא עושה כלום. */
(function () {
  function hook() {
    const C = window.Capacitor;
    if (!C || !C.registerPlugin || !C.isNativePlatform || !C.isNativePlatform()) return;
    if (!window.NativeTTS) window.NativeTTS = C.registerPlugin('TextToSpeech');
    // זיהוי מילה במכשיר בלבד, למשחק "דברי איתי" (native/android/.../OnDeviceSpeechPlugin.java)
    if (!window.NativeSpeech) window.NativeSpeech = C.registerPlugin('OnDeviceSpeech');
  }
  hook();
  document.addEventListener('deviceready', hook);
})();
