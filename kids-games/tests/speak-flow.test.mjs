// בדיקות לסדר של מילה אחת ב"דברי איתי" (js/speak-flow.js)
// הרצה: node --test kids-games/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { runWord } = require('../js/speak-flow.js');

/* שעון מזויף: הזמן זז רק כשהבדיקה מזיזה אותו */
function clock() {
  let now = 0, id = 0;
  const jobs = new Map();
  return {
    set(fn, ms) { const k = ++id; jobs.set(k, { at: now + ms, fn }); return k; },
    clear(k) { jobs.delete(k); },
    tick(ms) {
      const end = now + ms;
      for (;;) {
        let next = null;
        for (const [k, j] of jobs) if (j.at <= end && (!next || j.at < next[1].at)) next = [k, j];
        if (!next) break;
        jobs.delete(next[0]); now = next[1].at; next[1].fn();
      }
      now = end;
    },
    get now() { return now; }
  };
}

/* משחק מזויף. mic: מה המיקרופון עושה בכל ניסיון. ear: מה הזיהוי עונה בכל ניסיון (או null בלי זיהוי) */
function harness({ mic = [], ear = null, canRecord = true, autoListen = true } = {}) {
  const c = clock();
  const log = [];
  let recCalls = 0, earCalls = 0, recording = null;
  const io = {
    teach(again, done) { log.push(again ? 'teach-again' : 'teach'); c.set(done, 1000); },
    prompt(done) { log.push('prompt'); c.set(done, 800); },
    canRecord: () => canRecord,
    noMic() { log.push('nomic'); canRecord = false; },
    record(h) {
      const n = recCalls++;
      log.push('record');
      recording = { h, maxMs: h.maxMs };
      const plan = mic[n] || 'silence';
      if (plan === 'broken') { c.set(() => h.onUnavailable(new Error('x')), 10); return () => log.push('rec-stop'); }
      if (autoListen) c.set(() => h.onListening(), 50);
      if (plan === 'sound') c.set(() => h.onRecorded({ size: 1 }), 50 + 2000);
      if (plan === 'silence') c.set(() => h.onNoSound(), 50 + h.maxMs);
      // 'stuck': לא חוזר בכלל
      return () => log.push('rec-stop');
    },
    ear() {
      if (!ear) return null;
      const answer = ear[earCalls++];
      return {
        start() { log.push('ear-start'); },
        finish(blob, cb) { log.push('ear-finish'); if (answer !== 'never') c.set(() => cb(answer), 300); },
        cancel() { log.push('ear-cancel'); }
      };
    },
    playback(blob, done) { log.push('playback'); c.set(done, 1500); },
    say(kind, done) { log.push('say-' + kind); c.set(done, 1200); },
    state(name, info) { if (name !== 'level') log.push('state-' + name + (name === 'speak' ? ':' + info.ms : '')); },
    setTimer: (fn, ms) => c.set(fn, ms),
    clearTimer: k => c.clear(k)
  };
  let result = null;
  const stop = runWord(io, { windowMs: 7000, noMicMs: 5000, tries: 2 }, r => { result = r; });
  return { c, log, stop, get result() { return result; }, get recCalls() { return recCalls; }, get recording() { return recording; } };
}

test('ההקלטה מתחילה לבד אחרי המילה וההנחיה, בלי לחיצה, עם חלון של 7 שניות', () => {
  const h = harness({ mic: ['sound'] });
  assert.equal(h.recCalls, 0);
  h.c.tick(1000 + 800);
  assert.equal(h.recCalls, 1, 'record נקרא בלי שום לחיצה');
  assert.equal(h.recording.maxMs, 7000);
  h.c.tick(60);
  assert.ok(h.log.includes('state-speak:7000'), 'הסימן "דברי עכשיו" עם 7 שניות');
  assert.deepEqual(h.log.slice(0, 3), ['state-listen', 'teach', 'state-prompt']);
});

test('אחרי הקלטה משמיעים אותה, ובלי זיהוי במכשיר מחמיאים וממשיכים', () => {
  const h = harness({ mic: ['sound'] });
  h.c.tick(20000);
  assert.equal(h.result, 'unknown');
  assert.equal(h.recCalls, 1);
  assert.ok(h.log.includes('playback'));
  assert.ok(!h.log.some(x => x.startsWith('say-')), 'אין "כמעט" כשאין זיהוי');
});

test('מילה נכונה בניסיון הראשון: כל הכבוד, בלי ניסיון נוסף', () => {
  const h = harness({ mic: ['sound'], ear: ['match'] });
  h.c.tick(20000);
  assert.equal(h.result, 'match');
  assert.equal(h.recCalls, 1);
  const i = h.log.indexOf('ear-start'), j = h.log.indexOf('record');
  assert.ok(i > j, 'הזיהוי מתחיל יחד עם ההקלטה');
  assert.ok(h.log.indexOf('playback') > 0);
});

test('לא נכון: עוד הזדמנות אחת בלבד, ואחריה ממשיכים למילה הבאה', () => {
  const h = harness({ mic: ['sound', 'sound', 'sound'], ear: ['miss', 'miss', 'miss'] });
  h.c.tick(60000);
  assert.equal(h.result, 'tried');
  assert.equal(h.recCalls, 2, 'בדיוק שני ניסיונות');
  assert.equal(h.log.filter(x => x === 'say-retry').length, 1);
  assert.ok(h.log.includes('teach-again'), 'בניסיון השני שומעים שוב את המילה');
});

test('לא נכון ואז נכון: כל הכבוד בניסיון השני', () => {
  const h = harness({ mic: ['sound', 'sound'], ear: ['miss', 'match'] });
  h.c.tick(60000);
  assert.equal(h.result, 'match');
  assert.equal(h.recCalls, 2);
});

test('אין קול בכלל: אחרי 7 שניות ניסיון נוסף אחד, ואז ממשיכים', () => {
  const h = harness({ mic: ['silence', 'silence', 'silence'] });
  h.c.tick(1800 + 50 + 6999);
  assert.equal(h.recCalls, 1);
  assert.ok(!h.log.includes('say-silent'), 'לא לפני שנגמרו 7 השניות');
  h.c.tick(2);
  assert.ok(h.log.includes('say-silent'));
  h.c.tick(60000);
  assert.equal(h.result, 'tried');
  assert.equal(h.recCalls, 2);
  assert.ok(!h.log.includes('playback'), 'אין מה להשמיע כשלא היה קול');
});

test('ההקלטה נתקעה: שומר זמן מעביר הלאה ולא נשארים תקועים', () => {
  const h = harness({ mic: ['stuck', 'stuck'] });
  h.c.tick(60000);
  assert.equal(h.result, 'tried');
  assert.ok(h.log.includes('rec-stop'), 'ההקלטה התקועה נעצרת');
});

test('הזיהוי לא עונה: אחרי ההשמעה מחמיאים (לא שופטים)', () => {
  const h = harness({ mic: ['sound'], ear: ['never'] });
  h.c.tick(60000);
  assert.equal(h.result, 'unknown');
  assert.equal(h.recCalls, 1);
});

test('בלי מיקרופון: זמן לומר בקול ואז ממשיכים, בלי הקלטה', () => {
  const h = harness({ canRecord: false });
  h.c.tick(1800);
  assert.ok(h.log.includes('state-speak:5000'));
  assert.equal(h.recCalls, 0);
  h.c.tick(5000);
  assert.equal(h.result, 'unknown');
});

test('המיקרופון נכשל באמצע: עוברים לבלי מיקרופון בלי לספור ניסיון', () => {
  const h = harness({ mic: ['broken'] });
  h.c.tick(60000);
  assert.ok(h.log.includes('nomic'));
  assert.equal(h.recCalls, 1, 'לא מנסים להקליט שוב');
  assert.equal(h.result, 'unknown');
});

test('יציאה מהמשחק באמצע ההקלטה עוצרת הכול ולא קוראת לסיום', () => {
  const h = harness({ mic: ['sound'], ear: ['match'] });
  h.c.tick(1900);
  h.stop();
  assert.ok(h.log.includes('rec-stop'));
  assert.ok(h.log.includes('ear-cancel'));
  h.c.tick(60000);
  assert.equal(h.result, null);
});
