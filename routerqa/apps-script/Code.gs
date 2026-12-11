/**
 * RouterQA · דף המייל (Google Apps Script)
 *
 * רץ בתוך חשבון ה-Google שלך: שולח פקודות RQA מה-Gmail שלך לתיבת ה-SH
 * ומחזיר לדף את התשובות. הנמען וה-PIN נאכפים כאן, בצד השרת.
 * הוראות התקנה: README.md שבתיקייה הזו.
 */

var PIN_TOKEN = '⟨PIN⟩';
var DEFAULTS = {
  sh: '', replyMatch: 'RQA', pinMode: 'save', defaultEnv: '', envs: '', suites: '',
  days: 14, autoRefresh: true, interval: 90, autoTrack: true
};
var MAX_ATTACHMENT = 8 * 1024 * 1024;

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('RouterQA · מייל')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ---------- settings ---------- */

function props_() { return PropertiesService.getUserProperties(); }

function cfg_() {
  var raw = props_().getProperty('cfg');
  var c = {};
  for (var k in DEFAULTS) c[k] = DEFAULTS[k];
  if (raw) {
    var saved = JSON.parse(raw);
    for (var k2 in DEFAULTS) if (saved[k2] !== undefined) c[k2] = saved[k2];
  }
  return c;
}

function isEmail_(s) { return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s || ''); }
function clamp_(n, a, b) { n = parseInt(n, 10); if (isNaN(n)) n = a; return Math.min(b, Math.max(a, n)); }

function getConfig() {
  var c = cfg_();
  c.hasPin = !!props_().getProperty('pin');
  c.account = Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail();
  return c;
}

/** pin: new PIN, or '' to keep the stored one. */
function saveConfig(input, pin) {
  var c = cfg_();
  var sh = String(input.sh || '').trim();
  if (sh && !isEmail_(sh)) throw new Error('כתובת SH לא תקינה');
  c.sh = sh;
  c.replyMatch = String(input.replyMatch || 'RQA').trim() || 'RQA';
  c.pinMode = input.pinMode === 'ask' ? 'ask' : 'save';
  c.defaultEnv = String(input.defaultEnv || '').trim();
  c.envs = String(input.envs || '').trim();
  c.suites = String(input.suites || '').trim();
  c.days = clamp_(input.days, 1, 365);
  c.autoRefresh = !!input.autoRefresh;
  c.interval = clamp_(input.interval, 30, 300);
  c.autoTrack = !!input.autoTrack;
  props_().setProperty('cfg', JSON.stringify(c));
  if (c.pinMode === 'ask') props_().deleteProperty('pin');
  else if (pin && String(pin).trim()) props_().setProperty('pin', String(pin).trim());
  return getConfig();
}

/* ---------- helpers ---------- */

function addrOf_(header) {
  var m = /<([^>]+)>/.exec(header || '');
  return (m ? m[1] : (header || '')).trim().toLowerCase();
}

function mask_(s) {
  s = String(s || '');
  var pin = props_().getProperty('pin');
  if (pin) s = s.split(pin).join('••••');
  if (/^\s*RQA\s+(RUN|TEST|ASK|AI|HELP)\b/i.test(s) && !/••••\s*$/.test(s)) s = s.replace(/\S+\s*$/, '••••');
  return s;
}

/** Only messages from SH with the reply marker, or commands we sent to SH. */
function kindOf_(m, c) {
  var subj = m.getSubject() || '';
  if (addrOf_(m.getFrom()) === c.sh.toLowerCase() &&
      subj.toLowerCase().indexOf(c.replyMatch.toLowerCase()) >= 0) return 'in';
  var me = (Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if ((m.getTo() || '').toLowerCase().indexOf(c.sh.toLowerCase()) >= 0 &&
      /^\s*RQA\b/i.test(subj) && (!me || addrOf_(m.getFrom()) === me)) return 'out';
  return '';
}

function allowedMessage_(id) {
  var c = cfg_();
  if (!isEmail_(c.sh)) throw new Error('לא הוגדרה כתובת SH');
  var m = GmailApp.getMessageById(id);
  var dir = m && kindOf_(m, c);
  if (!dir) throw new Error('ההודעה לא שייכת ל-RouterQA');
  return {m: m, dir: dir};
}

/* ---------- sending ---------- */

function sendCommand(subjectT, body, pinOverride) {
  var c = cfg_();
  if (!isEmail_(c.sh)) throw new Error('לא הוגדרה כתובת SH. פתח את ההגדרות.');
  subjectT = String(subjectT || '');
  if (!/^RQA\s/.test(subjectT) || /[\r\n]/.test(subjectT)) throw new Error('נושא פקודה לא חוקי');
  var subject = subjectT;
  if (subject.indexOf(PIN_TOKEN) >= 0) {
    var pin = (pinOverride && String(pinOverride).trim()) || props_().getProperty('pin');
    if (!pin) throw new Error('חסר PIN. הגדר אותו בהגדרות.');
    subject = subject.split(PIN_TOKEN).join(pin);
  }
  var msg = GmailApp.createDraft(c.sh, subject, String(body || '')).send();
  return {id: msg.getId(), threadId: msg.getThread().getId(), date: msg.getDate().getTime()};
}

/* ---------- reading ---------- */

function listMessages() {
  var c = cfg_();
  if (!isEmail_(c.sh)) return [];
  var days = clamp_(c.days, 1, 365);
  var rm = c.replyMatch.replace(/"/g, '');
  var min = Date.now() - days * 864e5;
  var queries = [
    'from:(' + c.sh + ') subject:("' + rm + '") newer_than:' + days + 'd',
    'in:sent to:(' + c.sh + ') newer_than:' + days + 'd'
  ];
  var seen = {}, items = [];
  queries.forEach(function (q) {
    var threads = GmailApp.search(q, 0, 50);
    var all = GmailApp.getMessagesForThreads(threads);
    all.forEach(function (msgs, t) {
      var threadId = threads[t].getId();
      msgs.forEach(function (m) {
        var id = m.getId();
        if (seen[id]) return;
        var date = m.getDate().getTime();
        if (date < min) return;
        var dir = kindOf_(m, c);
        if (!dir) return;
        seen[id] = true;
        items.push({
          id: id, threadId: threadId, dir: dir, date: date,
          subject: dir === 'out' ? mask_(m.getSubject()) : m.getSubject(),
          snippet: dir === 'in' ? m.getPlainBody().replace(/\s+/g, ' ').trim().slice(0, 240) : ''
        });
      });
    });
  });
  items.sort(function (a, b) { return b.date - a.date; });
  return items;
}

function getMessage(id) {
  var x = allowedMessage_(id), m = x.m;
  var out = x.dir === 'out';
  return {
    id: id, dir: x.dir, threadId: m.getThread().getId(),
    subject: out ? mask_(m.getSubject()) : m.getSubject(),
    from: m.getFrom(), to: m.getTo(), date: m.getDate().getTime(),
    body: out ? mask_(m.getPlainBody()) : m.getPlainBody(),
    attachments: m.getAttachments({includeInlineImages: false}).map(function (a, i) {
      return {i: i, name: a.getName(), size: a.getSize(), type: a.getContentType()};
    })
  };
}

function getAttachment(id, index) {
  var m = allowedMessage_(id).m;
  var a = m.getAttachments({includeInlineImages: false})[index];
  if (!a) throw new Error('הקובץ לא נמצא');
  if (a.getSize() > MAX_ATTACHMENT) throw new Error('הקובץ גדול מדי להורדה מהדף. פתח אותו ב-Gmail.');
  return {name: a.getName(), type: a.getContentType(), b64: Utilities.base64Encode(a.getBytes())};
}
