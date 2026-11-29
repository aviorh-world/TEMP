'use strict';
/* באפליקציה בלבד: קול המכשיר כשאין קובץ מוקלט. באתר הקובץ לא עושה כלום. */
(function () {
  function hook() {
    const C = window.Capacitor;
    if (!C || !C.registerPlugin || !C.isNativePlatform || !C.isNativePlatform()) return;
    if (!window.NativeTTS) window.NativeTTS = C.registerPlugin('TextToSpeech');
  }
  hook();
  document.addEventListener('deviceready', hook);
})();
