'use strict';
/* הסדר של מילה אחת במשחק "דברי איתי", בלי DOM (כדי שאפשר לבדוק אותו ב-node).
   שומעים את המילה → ההקלטה מתחילה לבד (בלי לחיצה) → עד 7 שניות עם סימן ברור →
   משמיעים לילד את ההקלטה → אם יש זיהוי במכשיר: נכון = כל הכבוד, לא נכון = עוד ניסיון אחד → ממשיכים.
   בלי זיהוי: אחרי ההשמעה תמיד כל הכבוד. בלי מיקרופון: ספירה לאחור קצרה ואז כל הכבוד.

   io (מה שהמשחק נותן):
     teach(again, done)       משמיעים את המילה (again=true בניסיון השני)
     prompt(done)             "עכשיו אמרי את המילה" ואז צליל התחלה
     canRecord()              האם אפשר להקליט עכשיו
     record(h)                מתחילים להקליט. h: maxMs, onListening, onLevel, onRecorded(blob), onNoSound, onUnavailable. מחזיר עצירה
     ear()                    מזהה מילה במכשיר או null. { start(), finish(blob, cb(result)), cancel() }, result: match | miss | unknown
     playback(blob, done)     משמיעים לילד את ההקלטה
     say(kind, done)          retry (לא הצליח) / silent (לא נשמע קול)
     state(name, info)        לציור המסך: listen, prompt, speak, playback, judge, retry
     setTimer(fn, ms) / clearTimer(id)
   done(result): match | unknown | tried */
(function (root) {
  const DEFAULTS = { tries: 2, windowMs: 7000, noMicMs: 5000, judgeMs: 6000, graceMs: 2500 };

  function runWord(io, options, done) {
    const opt = Object.assign({}, DEFAULTS, options || {});
    const setT = io.setTimer || ((fn, ms) => setTimeout(fn, ms));
    const clearT = io.clearTimer || (id => clearTimeout(id));
    let alive = true, attempt = 0, micOff = false, timers = [], stopRec = null, ear = null;
    const later = (fn, ms) => { const id = setT(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
    const live = fn => (...args) => { if (alive) fn(...args); };
    const state = (name, info) => { if (io.state) io.state(name, Object.assign({ attempt, tries: opt.tries }, info || {})); };
    const once = fn => { let used = false; return (...args) => { if (used) return; used = true; fn(...args); }; };

    function end(result) {
      if (!alive) return;
      cleanup();
      alive = false;
      if (done) done(result);
    }
    function cleanup() {
      timers.forEach(clearT); timers = [];
      if (stopRec) { const f = stopRec; stopRec = null; try { f(); } catch (e) {} }
      if (ear) { const e = ear; ear = null; try { e.cancel(); } catch (x) {} }
    }

    function teach(again) {
      state('listen', { again: !!again });
      io.teach(!!again, once(live(prompt)));
    }
    function prompt() {
      state('prompt');
      io.prompt(once(live(capture)));
    }
    function capture() {
      attempt++;
      if (micOff || !io.canRecord()) {
        // בלי מיקרופון: זמן לומר בקול, ואז מחמאה וממשיכים
        state('speak', { ms: opt.noMicMs, mic: false });
        later(() => end('unknown'), opt.noMicMs);
        return;
      }
      ear = io.ear ? io.ear() : null;
      let started = false, backstop = 0;
      const settle = once(live((kind, blob) => {
        clearT(backstop);
        stopRec = null;
        heard(kind, blob);
      }));
      stopRec = io.record({
        maxMs: opt.windowMs,
        onListening: live(() => {
          if (started) return;
          started = true;
          if (ear) { try { ear.start(); } catch (e) { ear = null; } }
          state('speak', { ms: opt.windowMs, mic: true });
          // אם ההקלטה לא חזרה בזמן, לא נשארים תקועים
          backstop = later(() => { const f = stopRec; stopRec = null; if (f) try { f(); } catch (e) {} settle('silence'); }, opt.windowMs + opt.graceMs);
        }),
        onLevel: live(level => state('level', { level })),
        onRecorded: blob => settle('sound', blob),
        onNoSound: () => settle('silence'),
        onUnavailable: () => settle('nomic')
      }) || null;
    }

    function heard(kind, blob) {
      if (kind === 'nomic') {
        // המיקרופון לא עובד: לא סופרים את זה כניסיון, ממשיכים בלי מיקרופון
        attempt--;
        micOff = true;
        if (ear) { try { ear.cancel(); } catch (e) {} ear = null; }
        if (io.noMic) io.noMic();
        capture();
        return;
      }
      if (kind !== 'sound' || !blob) {
        if (ear) { try { ear.cancel(); } catch (e) {} ear = null; }
        again('silent');
        return;
      }
      state('playback');
      let result = null, played = false;
      const join = () => {
        if (!played || result == null) return;
        if (result === 'match') end('match');
        else if (result === 'miss') again('retry');
        else end('unknown');
      };
      const judged = once(live(r => { result = r === 'match' || r === 'miss' ? r : 'unknown'; join(); }));
      const e = ear; ear = null;
      if (e) {
        later(() => judged('unknown'), opt.judgeMs);
        try { e.finish(blob, judged); } catch (x) { judged('unknown'); }
      } else judged('unknown');
      io.playback(blob, once(live(() => {
        played = true;
        if (result == null) state('judge');
        join();
      })));
    }

    function again(kind) {
      if (attempt >= opt.tries) { end('tried'); return; }
      state('retry', { why: kind });
      io.say(kind, once(live(() => teach(true))));
    }

    teach(false);
    return () => { if (!alive) return; cleanup(); alive = false; };
  }

  const api = { runWord, DEFAULTS };
  root.SpeakFlow = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
