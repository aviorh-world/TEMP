// בדיקות לזיהוי המילה ב"דברי איתי" (js/speak-check.js): סלחני לילדים, ורק זיהוי במכשיר
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../js/speak-check.js');
const OTHER = ['dog', 'bird', 'fish', 'lion', 'rabbit', 'apple', 'banana', 'red', 'blue', 'car', 'book', 'ball'];

test('מילה נכונה, גם בתוך משפט ועם הגייה של ילד', () => {
  for (const [said, word] of [['cat', 'cat'], ['a cat', 'cat'], ['I said cat', 'cat'], ['kitty', 'cat'], ['kat', 'cat'],
    ['bananas', 'banana'], ['bana', 'banana'], ['ice scream', 'ice cream'], ['icecream', 'ice cream'], ['yello', 'yellow'],
    ['mommy', 'mom'], ['Pizza!', 'pizza'], ['wabbit', 'rabbit']]) {
    assert.equal(S.judge([said], word, OTHER.filter(o => o !== word)), 'match', `${said} → ${word}`);
  }
});

test('מילה אחרת מהמשחק לא נחשבת', () => {
  assert.equal(S.judge(['dog'], 'cat', OTHER), 'miss');
  assert.equal(S.judge(['blue'], 'red', OTHER), 'miss');
  assert.equal(S.judge(['hello'], 'banana', OTHER), 'miss');
});

test('אחת מכמה אפשרויות של המנוע מספיקה', () => {
  assert.equal(S.judge(['dug', 'dock', 'cut'], 'cat', ['dog']), 'match');
});

test('בלי טקסט: לא יודעים (המשחק מחמיא ולא אומר "לא נכון")', () => {
  assert.equal(S.judge([], 'cat', OTHER), 'unknown');
  assert.equal(S.judge(['', '  '], 'cat', OTHER), 'unknown');
});

test('אין זיהוי כשהדפדפן לא תומך בזיהוי במכשיר בלבד', async () => {
  S._reset();
  globalThis.webkitSpeechRecognition = function () {}; // זיהוי שנשלח לשרת, בלי processLocally
  try {
    assert.equal(await S.prepare('en-US'), null);
    assert.equal(S.ear({ lang: 'en-US', target: 'cat' }), null);
  } finally { delete globalThis.webkitSpeechRecognition; S._reset(); }
});

test('זיהוי בדפדפן רק כשהדפדפן אומר שהזיהוי המקומי מוכן', async () => {
  S._reset();
  function SR() {}
  SR.prototype.processLocally = false;
  let asked = null;
  SR.available = opts => { asked = opts; return Promise.resolve('downloadable'); };
  globalThis.SpeechRecognition = SR;
  try {
    assert.equal(await S.prepare('en-US'), null, 'חבילה שלא הורדה: בלי זיהוי');
    assert.deepEqual(asked, { langs: ['en-US'], processLocally: true });
    S._reset();
    SR.available = () => Promise.resolve('available');
    assert.equal(await S.prepare('en-US'), 'web');
  } finally { delete globalThis.SpeechRecognition; S._reset(); }
});

test('באפליקציה: רק המזהה של המכשיר, לא הזיהוי של הדפדפן', async () => {
  S._reset();
  function SR() {}
  SR.prototype.processLocally = false;
  SR.available = () => Promise.resolve('available');
  globalThis.SpeechRecognition = SR;
  globalThis.Capacitor = { isNativePlatform: () => true };
  try {
    assert.equal(await S.prepare('en-US'), null, 'אין תוסף מקומי: בלי זיהוי');
    S._reset();
    globalThis.NativeSpeech = { available: () => Promise.resolve({ available: true }) };
    assert.equal(await S.prepare('en-US'), 'native');
    S._reset();
    globalThis.NativeSpeech = { available: () => Promise.resolve({ available: false, reason: 'language-not-installed' }) };
    assert.equal(await S.prepare('en-US'), null);
  } finally {
    delete globalThis.SpeechRecognition; delete globalThis.Capacitor; delete globalThis.NativeSpeech; S._reset();
  }
});

test('הזיהוי בדפדפן מבקש עיבוד במכשיר בלבד ושופט בסוף ההקלטה', async () => {
  S._reset();
  let made = null;
  function SR() { made = this; }
  SR.prototype.processLocally = false;
  SR.prototype.start = function () { this.started = true; };
  SR.prototype.stop = function () {
    this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'kitty' }], { isFinal: true })] });
    this.onend();
  };
  SR.prototype.abort = function () {};
  SR.available = () => Promise.resolve('available');
  globalThis.SpeechRecognition = SR;
  try {
    await S.prepare('en-US');
    const ear = S.ear({ lang: 'en-US', target: 'cat', blockers: ['dog'] });
    ear.start();
    assert.equal(made.processLocally, true);
    assert.equal(made.started, true);
    const result = await new Promise(res => ear.finish(null, res));
    assert.equal(result, 'match');
  } finally { delete globalThis.SpeechRecognition; S._reset(); }
});

test('PCM לבסיס 64: 16 ביט little-endian ועם שקט בסוף', () => {
  const b64 = S.pcmBase64(new Float32Array([0, 1, -1]), 2);
  const buf = Buffer.from(b64, 'base64');
  assert.equal(buf.length, 10);
  assert.equal(buf.readInt16LE(0), 0);
  assert.equal(buf.readInt16LE(2), 32767);
  assert.equal(buf.readInt16LE(4), -32768);
  assert.equal(buf.readInt16LE(8), 0);
});
