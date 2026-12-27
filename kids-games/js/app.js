'use strict';
/* קבוצות בתפריט. משחק חדש: מוסיפים את ה-id שלו לאחת הרשימות. */
const CATS = [
  { id: 'all', emoji: '✨', label: 'הכול' },
  { id: 'pretend', emoji: '🧸', label: 'דמיון', ids: ['restaurant', 'shop', 'treats', 'salad', 'dog', 'doctor', 'tidy', 'princess', 'feelings', 'myday', 'echo'] },
  { id: 'move', emoji: '🏎️', label: 'תנועה', ids: ['cars', 'tower', 'adventure', 'snake', 'maze', 'balloons'] },
  { id: 'think', emoji: '🧠', label: 'חשיבה', ids: ['memory', 'shapes', 'simon', 'diff', 'hide', 'puzzle', 'dots', 'letters', 'math', 'speak', 'sentence', 'fishing'] },
  { id: 'make', emoji: '🎨', label: 'יצירה', ids: ['coloring', 'music', 'story', 'laundry'] }
];

const App = {
  scope: null, overlay: null, cur: null, level: null, paused: false, pauseEl: null, cat: 'all',
  show(id) {
    if (id === 'game' && $('#menu').classList.contains('on')) this._menuTop = $('#menu').scrollTop;
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    // מוזיקת הפתיחה לא ממשיכה לתפריט או למשחקים.
    if (id !== 'splash') Ambient.stop(0);
  },
  menu(still) {
    const box = $('#menu'), again = still || this._menuSeen === this.cat;   // חזרה מאותה קטגוריה: בלי אנימציית כניסה, ובאותו מקום בגלילה
    const top = again ? (this._menuTop || 0) : 0;
    const from = $('#game').classList.contains('on');
    this.stop();
    Scenes.set(box, 'sky');
    this.show('menu');
    if (from) Motion.back(box);
    this.paintCats();
    box.classList.toggle('still', !!again);
    this._menuSeen = this.cat;
    // משחק היום
    const feat = $('#featured');
    feat.innerHTML = '';
    if (this.cat === 'all') {
      const playable = GAMES.filter(g => !g.hidden && Access.canPlay(g.id));
      if (playable.length) {
        const fg = playable[Math.floor(Date.now() / 86400000) % playable.length];
        const fc = el('button', 'featured', `<span class="featured-emoji">${fg.emoji}</span><span class="featured-info"><span class="featured-badge">⭐ ${I18n.t('משחק היום')}</span><b class="featured-title">${fg.name}</b></span><span class="featured-play" aria-hidden="true">▶</span>`);
        fc.type = 'button';
        fc.onclick = () => { Sound.init(); Sound.pop(); this.open(fg); };
        feat.appendChild(fc);
      }
    }
    // אריחים
    const area = $('#tileArea');
    area.innerHTML = '';
    const lvData = Store.get('levels', {});
    const renderTile = (g, i) => {
      const stars = (lvData[g.id] && lvData[g.id].stars) || [];
      const got = stars.reduce((s, v) => s + (v || 0), 0);
      const all = g.levels && g.levels.length && g.levels.every((_, k) => stars[k] > 0);
      const locked = !Access.canPlay(g.id);
      const badge = got ? `<span class="tstars" aria-label="${got}">${all ? '🏆' : '⭐'}${got > 99 ? '99+' : got}</span>` : '';
      const lock = locked ? '<span class="tlock" aria-hidden="true">🔒</span>' : '';
      const b = el('button', 'tile' + (locked ? ' is-locked' : ''), `<span class="te">${g.emoji}</span><span class="tn">${g.name}</span>${badge}${lock}`);
      b.style.setProperty('--c', g.color); b.style.setProperty('--i', Math.min(i, 9));
      b.onclick = () => { Sound.init(); Sound.pop(); if (locked) askGrownup(g); else this.open(g); };
      return b;
    };
    let idx = 0;
    CATS.forEach(c => {
      if (!c.ids || (this.cat !== 'all' && this.cat !== c.id)) return;
      const games = GAMES.filter(g => !g.hidden && c.ids.includes(g.id));
      if (!games.length) return;
      if (this.cat === 'all') area.appendChild(el('div', 'cat-section', `${c.emoji} ${c.label}`));
      const grid = el('div', 'tiles');
      games.forEach(g => grid.appendChild(renderTile(g, idx++)));
      area.appendChild(grid);
    });
    Stars.recount(); Stars.render();   // סופרים מחדש: ילד שיוצא מהר ממסך הסיום לא מפסיד כוכבים במונה
    I18n.touch(box);
    box.scrollTop = top;
  },
  paintCats() {
    const row = $('#cats'); if (!row) return;
    row.innerHTML = '';
    CATS.forEach(c => {
      const b = el('button', 'cat' + (c.id === this.cat ? ' on' : ''), `<span>${c.emoji}</span><b>${c.label}</b>`);
      b.onclick = () => { Sound.tap(); if (this.cat === c.id) return; this.cat = c.id; Store.set('cat', c.id); this.menu(); };
      row.appendChild(b);
    });
  },
  /* כותרת המשחק בפס העליון: שם המשחק בשורה אחת, ושם השלב קטן מתחתיו (לא נשבר לשתי שורות בטלפון).
     כששם השלב זהה לשם המשחק ("אני רואה · אני רואה") מראים רק את שם המשחק. */
  title(g, step) {
    const el = $('#gtitle');
    el.textContent = '';
    const name = document.createElement('span');
    name.className = 'gt-name';
    name.textContent = g.emoji + ' ' + g.name;
    el.appendChild(name);
    this.fitTitle();
    if (step && step.name && step.name !== g.name) {
      const lv = document.createElement('span');
      lv.className = 'gt-lv';
      lv.textContent = I18n.t(step.name);
      el.appendChild(lv);
    }
  },
  // שם ארוך (בעיקר בספרדית, ובטלפון צר) יורד לשתי שורות קטנות במקום להיחתך. נמדד אחרי שהתרגום נכנס
  fitTitle() {
    requestAnimationFrame(() => {
      const name = $('#gtitle .gt-name');
      if (!name) return;
      name.classList.remove('long');
      if (name.scrollWidth > name.clientWidth + 1) name.classList.add('long');
    });
  },
  /* כפתורי הפס העליון: במסך השלבים אין מה להתחיל מחדש או לעצור, והפסקה נחוצה רק במשחקים שרצים לבד */
  PAUSABLE: new Set(['cars', 'tower', 'adventure', 'snake', 'balloons', 'fishing', 'salad']),
  // משחקים שמציירים עולם שלם: הציור מתחיל מראש המסך, והכפתורים צפים מעליו (--hb = גובה שורת הכפתורים)
  bleed(id) {
    const game = $('#game');
    game.classList.toggle('bleed', ['cars', 'tower', 'adventure', 'story'].includes(id));
    const set = () => game.style.setProperty('--hb', ($('.gbar', game).offsetHeight || 66) + 'px');
    requestAnimationFrame(set); if (!this._hb) { this._hb = true; addEventListener('resize', () => { set(); this.fitTitle(); }); }
  },
  bar(playing) {
    $('#restart').hidden = !playing;
    $('#pause').hidden = !(playing && this.cur && this.PAUSABLE.has(this.cur.id));
  },
  open(g) {
    if (g && !Access.canPlay(g.id)) { askGrownup(g); return; }
    this.stop();
    this.cur = g;
    this.level = null;
    $('#game').style.setProperty('--gc', g.color);
    this.title(g);
    const from = $('#menu').classList.contains('on');
    Scenes.set($('#game'), Scenes.name(g.id));
    this.bleed('');
    this.show('game'); Stars.render();
    const root = $('#groot'); root.innerHTML = '';
    if (from) Motion.open($('#game'), g.color, g.emoji); else Motion.swap(root);
    if (g.levels && g.levels.length) {
      this.bar(false);
      Levels.mount(root, g);
      if (window.Life) Life.attach(g, 'pick');
    } else this.play(g, 0);
  },
  /* מתחילים שלב שכבר נבחר. stop() מאפס את המשחק, לכן שומרים את הבחירה כאן. */
  play(g, i, free) {
    if (g.levels && g.levels.length && Levels.paid(g, i)) {
      if (this.cur !== g || this.level != null) this.open(g);
      askGrownup(g);
      return;
    }
    if (!free && g.levels && g.levels.length && !Levels.unlocked(g, i)) {
      Sound.boing(); Voice.say('קודם השלב הקודם');
      if (this.cur !== g || this.level != null) this.open(g);
      return;
    }
    this.stop();
    this.cur = g;
    this.level = i;
    $('#game').style.setProperty('--gc', g.color);
    const step = g.levels && g.levels[i];
    this.title(g, step);
    const from = $('#menu').classList.contains('on');
    Scenes.set($('#game'), Scenes.name(g.id));
    this.bleed(g.id);
    this.show('game'); this.bar(true); Stars.render();
    const root = $('#groot'); root.innerHTML = '';
    if (from) Motion.open($('#game'), g.color, g.emoji); else Motion.swap(root);
    this.scope = makeScope();
    this.scope.level = i;
    Voice.say(g.say || g.name);
    g.mount(root, this.scope);
    I18n.touch(root);
    if (window.Life) {
      Life.attach(g, 'play');
      // פס החיים מקטין את אזור המשחק בלי אירוע resize, ומשחקי קנבס נשארים במידה הישנה (מגע לא במקום)
      const sc = this.scope;
      requestAnimationFrame(() => { if (sc && sc.alive) window.dispatchEvent(new Event('resize')); });
    }
  },
  stop() {
    this.paused = false;
    if (window.Life) Life.clear();
    if (this.pauseEl) { this.pauseEl.remove(); this.pauseEl = null; }
    const p = $('#pause'); if (p) { p.textContent = '⏸️'; p.classList.remove('on'); }
    if (this.overlay) { if (this.overlay._timer) clearTimeout(this.overlay._timer); this.overlay.remove(); this.overlay = null; }
    if (this.scope) { this.scope.dispose(); this.scope = null; }
    if (this.cur && this.cur.unmount) this.cur.unmount();
    this.cur = null;
    $('#groot').innerHTML = '';
  },
  restart() {
    if (!this.cur) return;
    Sound.tap();
    const g = this.cur, i = this.level;
    if (i == null) this.open(g);
    else this.play(g, i);
  },
  togglePause() {
    if (!this.scope || !this.cur) return;
    this.paused = !this.paused;
    this.scope.paused = this.paused;
    $('#game').classList.toggle('paused', this.paused);
    const btn = $('#pause');
    if (btn) { btn.textContent = this.paused ? '▶️' : '⏸️'; btn.classList.toggle('on', this.paused); }
    if (this.paused) {
      Voice.stop();
      try { if (Sound.ctx && Sound.ctx.state === 'running') Sound.ctx.suspend(); } catch (_) {}
      if (FX.layer) FX.layer.style.pointerEvents = 'none';
      const o = el('div', 'pause-overlay', `<button class="pause-go" aria-label="${I18n.t('המשך')}">▶️</button><p>${I18n.t('הפסקה')}</p>`);
      document.body.appendChild(o);
      this.pauseEl = o;
      $('.pause-go', o).onclick = () => { Sound.init(); Sound.tap(); this.togglePause(); };
    } else if (this.pauseEl) {
      this.pauseEl.remove(); this.pauseEl = null;
      try { if (Sound.ctx && Sound.ctx.state === 'suspended') Sound.ctx.resume(); } catch (_) {}
      if (FX.layer) FX.layer.style.pointerEvents = '';
      const q = this.scope.hold.splice(0);
      q.forEach(fn => { if (this.scope && this.scope.alive) fn(); });
    }
  }
};

/* הדמות במסך הפתיחה: אותם חלקי ציור כמו הדמות שבמשחקים (KID_PARTS ב-life.js), עם בלונים ביד.
   boy: true בן, false בת, null כשעוד לא בחרו: בת ובן יחד, נותנים יד */
function splashKid(boy) {
  const P = KID_PARTS, SK = '#ffd8c4';
  const balloons = `<g class="sp-balloons">
    <path d="M231,176 Q226,140 236,106 M231,176 Q262,150 288,128 M231,176 Q206,120 196,74" stroke="#b6a6c8" stroke-width="2" fill="none"/>
    <g class="sb sb3" data-n="4"><ellipse cx="196" cy="40" rx="26" ry="33" fill="#fff1a6"/><path d="M192,72 h8 l-4,6z" fill="#f2df7e"/><ellipse cx="186" cy="28" rx="6" ry="11" fill="#fff" opacity=".6" transform="rotate(25 186 28)"/></g>
    <g class="sb sb1" data-n="0"><ellipse cx="236" cy="64" rx="32" ry="40" fill="#ffb3c7"/><path d="M231,103 h10 l-5,7z" fill="#f59ab4"/><ellipse cx="224" cy="48" rx="7" ry="13" fill="#fff" opacity=".55" transform="rotate(25 224 48)"/></g>
    <g class="sb sb2" data-n="2"><ellipse cx="288" cy="92" rx="28" ry="35" fill="#bfe3ff"/><path d="M284,126 h9 l-4.5,7z" fill="#9fd0f5"/><ellipse cx="278" cy="78" rx="6" ry="12" fill="#fff" opacity=".55" transform="rotate(25 278 78)"/></g>
  </g>`;
  // wave: יד שמאל מנופפת. hold: יד ימין מחזיקה את הבלונים. אחרת היד יורדת הצידה, אל היד של החבר או החברה
  const one = (b, wave, hold) => {
    const sleeve = b ? '#63c39a' : '#bba6f7';
    const down = (x, deg) => `<g transform="rotate(${deg} ${x} 206)"><rect x="${x - 9}" y="204" width="18" height="60" rx="9" fill="${SK}"/><circle cx="${x}" cy="264" r="11" fill="${SK}"/></g>`;
    return `<rect x="120" y="286" width="17" height="76" rx="8.5" fill="${SK}"/>
    <rect x="144" y="286" width="17" height="76" rx="8.5" fill="${SK}"/>
    ${P.socks}${P.shoes(b ? '#5b7bd0' : '#ff9fc0')}
    ${hold ? `<g class="sg-arm-r">
      <rect x="170" y="200" width="18" height="64" rx="9" fill="${SK}" transform="rotate(-120 179 206)"/>
      <circle cx="231" cy="176" r="11" fill="${SK}"/>
    </g>` : down(179, -50)}
    ${wave ? '' : down(101, 50)}
    <path d="M132,170 h16 v26 h-16z" fill="${SK}"/>
    ${b ? P.tee : P.dress}
    <circle cx="170" cy="206" r="14" fill="${sleeve}"/>
    ${wave ? `<g class="sg-arm-l">
      <rect x="92" y="204" width="18" height="62" rx="9" fill="${SK}"/>
      <circle cx="101" cy="266" r="11" fill="${SK}"/>
      <circle cx="101" cy="208" r="14" fill="${sleeve}"/>
    </g>` : `<circle cx="110" cy="206" r="14" fill="${sleeve}"/>`}
    <g class="sg-head">
      ${b ? P.hairBackBoy : P.hairBackGirl}${P.face}${b ? P.hairFrontBoy : P.hairFrontGirl}${P.brows}
      <g class="sg-eyes">${P.eyes}</g>${P.cheeks}${P.smile}
    </g>`;
  };
  const shadow = '<ellipse cx="140" cy="371" rx="66" ry="9" fill="rgba(40,70,40,.22)"/>';
  if (boy == null) return Art.shade(`<svg class="sg pair" viewBox="0 0 490 400" aria-hidden="true">
  ${shadow}<g transform="translate(172 0)">${shadow}${balloons}</g>
  <g class="sg-body">${one(false, true, false)}<g transform="translate(172 0)">${one(true, false, true)}</g></g>
</svg>`);
  return Art.shade(`<svg class="sg" viewBox="0 0 320 400" aria-hidden="true">
  ${shadow}${balloons}
  <g class="sg-body">${one(boy, true, true)}</g>
</svg>`);
}

(function boot() {
  FX.init();
  // כותרת עם אותיות קופצות
  const word = I18n.t('המשחקים שלי'), cs = ['#ff4d8d', '#ff8c1a', '#ffc300', '#2ec27e', '#3a86ff', '#9b5de5'];
  $('#title').innerHTML = [...word].map((ch, i) => ch === ' ' ? '<span class="tsp"> </span>' : `<span style="--i:${i};--c:${cs[i % cs.length]}">${ch}</span>`).join('');

  splashScene();
  let going = false;
  $('#go').onclick = e => {
    e.stopPropagation();
    if (going) return;
    Ambient.stop(0);
    Sound.init(); Sound.chime();
    const leave = () => {
      going = true;
      Voice.say('בואי נשחק!'); FX.confetti(innerWidth / 2, innerHeight / 2, 24);
      $('#splash').classList.add('out'); setTimeout(() => { going = false; startPlay(); }, 650);
    };
    // בהפעלה הראשונה שואלים ילדה או ילד מעל מסך הפתיחה. מי שנבחר מופיע רגע לבד במסך הפתיחה, ורק אז נכנסים
    if (Gender.chosen) leave();
    else openWho(() => { going = true; splashScene(); $('#spKid').classList.add('hop'); setTimeout(leave, 1100); });
  };
  $$('[data-music]').forEach(b => b.onclick = e => { e.stopPropagation(); Sound.init(); Ambient.toggle(); });
  Ambient.paint();
  $('#home').onclick = () => { Sound.tap(); App.menu(); };
  const pause = $('#pause'), restart = $('#restart');
  if (pause) pause.onclick = () => { Sound.init(); Sound.tap(); App.togglePause(); };
  if (restart) restart.onclick = () => App.restart();
  const snd = $('#snd');
  const paint = () => snd.textContent = Sound.on ? '🔊' : '🔇';
  paint();
  snd.onclick = () => {
    Sound.on = !Sound.on; Store.set('sound', Sound.on); paint();
    if (!Sound.on) { Voice.stop(); Ambient.stop(0.2); } else { Sound.init(); Sound.tap(); }
  };
  // השפה נבחרת לבד לפי המכשיר. שינוי שפה, שם, בת או בן, רכישה ומיקרופון: הכול באזור ההורים, אחרי שער ההורים
  Billing.boot();
  $('#settings').onclick = () => { Sound.init(); Sound.tap(); parentGate(openParentArea); };
  // מונע זום בלחיצה כפולה ו"משיכה" של הדף בטאבלט
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('contextmenu', e => e.preventDefault());
  Stars.recount(); Stars.render();   // סופרים מחדש: ילד שיוצא מהר ממסך הסיום לא מפסיד כוכבים במונה
  Gender.watch();
  Motion.init();
  setTimeout(() => Art.warm(), 1500);
  // קישור ישיר למשחק, לבדיקות: #play-shop או #play-shop-2. משחק או שלב שלא נרכשו נשארים נעולים
  const go = /^#play-([a-z]+)(?:-(\d))?$/.exec(location.hash), g = go && GAMES.find(x => x.id === go[1]);
  if (g && Gender.chosen) { if (go[2] && Access.canPlay(g.id) && !Levels.paid(g, +go[2] - 1)) App.play(g, +go[2] - 1, true); else App.open(g); }
})();

function dismissGate() {
  $$('.gate').forEach(g => g.remove());
}

/* ===== שער הורים: תרגיל כפל שילדה בת 4 לא תפתור ===== */
function parentGate(onPass, onCancel = () => {}) {
  dismissGate();
  let a, b, typed = '';
  const o = el('div', 'gate');
  o.innerHTML = `<div class="gate-box"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>
    <h3>🔒 ${I18n.t('להורים בלבד')}</h3><p>${I18n.t('כמה זה?')}${I18n.lang === 'es' ? '?' : ''}</p><div class="gate-q"></div><div class="gate-a"></div>
    <div class="gate-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="del">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">✓</button></div></div>`;
  document.body.appendChild(o);
  const q = $('.gate-q', o), ans = $('.gate-a', o), box = $('.gate-box', o);
  const fresh = () => { a = randi(6, 12); b = randi(6, 9); typed = ''; q.textContent = `${a} × ${b} = ?`; ans.textContent = ''; };
  const close = (passed = false) => {
    if (!o.isConnected) return;
    o.remove(); document.removeEventListener('keydown', key); if (!passed) onCancel();
  };
  const press = k => {
    if (k === 'del') typed = typed.slice(0, -1);
    else if (k === 'ok') {
      if (typed && +typed === a * b) { close(true); onPass(); return; }
      Sound.wrong(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); fresh(); return;
    } else if (typed.length < 3) typed += k;
    ans.textContent = typed;
  };
  const key = e => {
    if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') press('ok'); else if (e.key === 'Escape') close();
  };
  $$('.gate-keys button', o).forEach(btn => btn.onclick = () => { Sound.tap(); press(btn.dataset.k); });
  $('.gate-x', o).onclick = () => close();
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
  document.addEventListener('keydown', key);
  fresh();
  return () => close();
}

/* מסך הפתיחה: הבת או הבן שנבחרו (או שניהם, לפני הבחירה), מנופפים ומחזיקים בלונים.
   נגיעה בבלון מנגנת תו, נגיעה בדמות – קפיצה קטנה, ונגיעה בכל מקום אחר – פעמון רך */
function splashScene() {
  const sp = $('#splash'), kid = $('#spKid');
  if (!sp || !kid) return;
  Scenes.set(sp, 'home');
  // לפני הבחירה מראים בת ובן יחד ופונים לשניהם. אחרי הבחירה: רק מי שנבחר, גם בציור וגם בכתוב
  kid.classList.toggle('duo', !Gender.chosen);
  kid.innerHTML = splashKid(Gender.chosen ? Gender.boy : null);
  $('#go').innerHTML = '<b>▶</b> ' + I18n.t(Gender.chosen || I18n.lang !== 'he' ? 'בואי נשחק!' : 'בואו נשחק!');
  // ברכה: עם שם רק אם מבוגר הזין שם באזור ההורים. בלי שם הברכה כללית.
  const greetEl = $('#spGreeting');
  if (greetEl) {
    const name = ChildName.get(I18n.lang);
    greetEl.textContent = '👋 ' + (I18n.lang === 'es' ? '¡' : '') + I18n.t('שלום');
    if (name) {
      const b = el('b'); b.dataset.raw = '1'; b.dir = 'auto'; b.textContent = name;
      greetEl.append(' ', b);
    }
    greetEl.append('!');
  }
  const statsEl = $('#spStats');
  if (statsEl) {
    const lvData = Store.get('levels', {});
    let totalStars = 0, gamesPlayed = 0;
    Object.values(lvData).forEach(ld => {
      const stars = (ld.stars || []).reduce((s, v) => s + (v || 0), 0);
      if (stars > 0) { totalStars += stars; gamesPlayed++; }
    });
    if (totalStars > 0) {
      statsEl.innerHTML = `<div class="sp-stat">⭐ <b>${totalStars}</b> ${I18n.t('כוכבים')}</div><div class="sp-stat">🎮 ${gamesPlayed === 1 ? I18n.t('משחק אחד') : `<b>${gamesPlayed}</b> ${I18n.t('משחקים')}`}</div>`;
    }
  }
  if (sp._wired) return; sp._wired = true;   // נקראת שוב אחרי שינוי שם, בלי לחבר מאזינים פעמיים
  let hopT = 0, note = 0;
  const hop = () => {
    kid.classList.remove('hop'); void kid.offsetWidth; kid.classList.add('hop');
    clearTimeout(hopT); hopT = setTimeout(() => kid.classList.remove('hop'), 900);
  };
  const ring = (x, y, c) => {
    const r = el('i', 'sp-spark');
    r.style.left = x + 'px'; r.style.top = y + 'px';
    if (c) r.style.setProperty('--c', c);
    sp.appendChild(r);
    setTimeout(() => sp.contains(r) && sp.removeChild(r), 950);
  };
  sp.addEventListener('pointerdown', e => {
    if (!sp.classList.contains('on') || e.target.closest('#go,[data-music]')) return;
    Sound.init(); Ambient.start();
    const b = e.target.closest('.sb');
    if (b) {
      Ambient.chime(+b.dataset.n + 2);
      b.classList.remove('tap'); void b.getBoundingClientRect(); b.classList.add('tap');
      ring(e.clientX, e.clientY, b.querySelector('ellipse').getAttribute('fill'));
    } else if (e.target.closest('.sg-body')) {
      Ambient.chime(5); hop();
      if (Gender.chosen) openWho(() => splashScene());
    } else {
      note = (note + 2) % 7; Ambient.chime(note); ring(e.clientX, e.clientY);
    }
  });
}

function startPlay() {
  Ambient.stop(0);
  App.menu();
}

/* בחירה ראשונה: ילדה או ילד, בלי קריאה. נפתחת מעל מסך הפתיחה. */
function openWho(onDone) {
  dismissGate();
  const o = el('div', 'gate who-gate');
  o.innerHTML = `<div class="who-box">
    <div class="who-opts">
      <button type="button" class="who-girl" data-g="girl" aria-label="${I18n.t('בת')}">${kidHead(false)}</button>
      <button type="button" class="who-boy" data-g="boy" aria-label="${I18n.t('בן')}">${kidHead(true)}</button>
    </div></div>`;
  document.body.appendChild(o);
  Voice.say('ילדה או ילד?');
  $$('.who-opts button', o).forEach(b => b.onclick = () => {
    Sound.pop();
    Gender.set(b.dataset.g === 'boy');
    o.remove();
    if (onDone) onDone(); else App.menu();
  });
}

/* ===== מסכים למבוגרים. כולם נפתחים רק אחרי parentGate ===== */
const GROWN = {
  he: {
    child: 'הילד או הילדה', nameLabel: 'שם (רשות)', namePh: 'השם יופיע במסך הפתיחה', nameNote: 'השם נשמר רק במכשיר הזה.', save: 'שמירה', saved: 'נשמר', nameBad: 'אפשר להשתמש באותיות בלבד.',
    lang: 'שפה', mic: 'מיקרופון', micOn: 'המיקרופון מאושר למשחקי הדיבור.', micOff: 'ביטול האישור', micCleared: 'האישור בוטל. המשחק יבקש אותו שוב בפעם הבאה.',
    purchase: 'רכישה', full: 'מסך מלא',
    unlock: 'פתיחת כל המשחקים', points: n => [`עוד ${n} משחקים וכל השלבים`, 'תשלום אחד, בלי מנוי', 'בלי פרסומות'],
    noPrice: 'המחיר עוד לא התקבל מהחנות. בדקו את החיבור לאינטרנט ונסו שוב. לא בוצע חיוב.', buy: 'לפתיחה', preview: 'הדמיית פתיחה (ללא חיוב)', review: 'המחיר והאישור הסופי מוצגים בחנות.', busy: 'רגע...',
    ask: 'המשחק הזה נעול', forGrown: 'להורים'
  },
  en: {
    child: 'Your child', nameLabel: 'Name (optional)', namePh: 'Shown on the opening screen', nameNote: 'The name is kept only on this device.', save: 'Save', saved: 'Saved', nameBad: 'Please use letters only.',
    lang: 'Language', mic: 'Microphone', micOn: 'The microphone is approved for the talking games.', micOff: 'Clear approval', micCleared: 'Approval cleared. The game will ask again next time.',
    purchase: 'Purchase', full: 'Full screen',
    unlock: 'Unlock all games', points: n => [`${n} more games and every level`, 'One payment, no subscription', 'No ads'],
    noPrice: 'The price has not arrived from the store yet. Check the internet connection and try again. You have not been charged.', buy: 'Unlock', preview: 'Preview unlock (no charge)', review: 'You will see the price and confirm in the store.', busy: 'One moment...',
    ask: 'This game is locked', forGrown: 'For grown-ups'
  },
  es: {
    child: 'Tu peque', nameLabel: 'Nombre (opcional)', namePh: 'Aparece en la pantalla inicial', nameNote: 'El nombre se guarda solo en este dispositivo.', save: 'Guardar', saved: 'Guardado', nameBad: 'Usa solo letras.',
    lang: 'Idioma', mic: 'Micrófono', micOn: 'El micrófono está aprobado para los juegos de hablar.', micOff: 'Borrar el permiso', micCleared: 'Permiso borrado. El juego lo pedirá otra vez.',
    purchase: 'Compra', full: 'Pantalla completa',
    unlock: 'Abrir todos los juegos', points: n => [`${n} juegos más y todos los niveles`, 'Un solo pago, sin suscripción', 'Sin anuncios'],
    noPrice: 'La tienda aún no envió el precio. Revisa la conexión a internet e inténtalo otra vez. No se hizo ningún cargo.', buy: 'Abrir', preview: 'Simular desbloqueo (sin cargo)', review: 'Verás el precio y lo confirmarás en la tienda.', busy: 'Un momento...',
    ask: 'Este juego está bloqueado', forGrown: 'Para adultos'
  }
};
const grownText = () => GROWN[I18n.lang] || GROWN.en;

/* אחרי רכישה או שחזור: מציירים מחדש את מה שמאחורי החלון, כדי שהמנעולים ייעלמו */
function refreshLocks() {
  if ($('#menu').classList.contains('on')) App.menu(true);
  else if (App.cur && App.level == null) App.open(App.cur);
}

/* כפתור הפתיחה והשחזור. משותף למסך הרכישה ולאזור ההורים. */
function buyButtons(host, onOwned) {
  const T = grownText(), native = Billing.isNative();
  const box = el('div', 'buy-box', `<button class="buy-once" type="button"></button>
    <p class="set-note buy-note"></p>
    ${native ? `<button class="restore" type="button">${I18n.t('שחזור רכישה')}</button>` : ''}
    <p class="buy-msg" role="status"></p>`);
  host.appendChild(box);
  const buy = $('.buy-once', box), restore = $('.restore', box), msg = $('.buy-msg', box), note = $('.buy-note', box);
  let busy = false, shownPrice = '';
  const update = () => {
    if (!box.isConnected) { document.removeEventListener('kg-billing-change', update); return; }
    if (Billing.allowsPremium()) { done(); return; }
    shownPrice = native ? Billing.priceLabel() : '';
    buy.textContent = busy ? T.busy : native ? (shownPrice ? `${T.buy} · ${shownPrice}` : T.buy) : T.preview;
    buy.disabled = busy || (native && !shownPrice);
    note.textContent = native ? (shownPrice ? T.review : T.noPrice) : '';
    if (restore) restore.disabled = busy;
  };
  let finished = false;
  function done() {
    if (finished) return; finished = true;
    document.removeEventListener('kg-billing-change', update);
    msg.textContent = I18n.t('המשחקים פתוחים') + ' 🎉'; buy.disabled = true; buy.style.display = 'none'; if (restore) restore.style.display = 'none';
    setTimeout(onOwned, 700);
  }
  document.addEventListener('kg-billing-change', update);
  buy.onclick = async () => {
    if (busy || buy.disabled) return;
    const price = shownPrice;
    busy = true; update(); Sound.tap(); msg.textContent = '';
    try { await Billing.purchase(price); } catch (e) { msg.textContent = I18n.t('החנות לא נפתחה'); }
    busy = false; update();
  };
  if (restore) restore.onclick = async () => {
    if (busy) return;
    busy = true; update(); Sound.tap(); msg.textContent = '';
    try { await Billing.restore(); if (!Billing.owned) msg.textContent = I18n.t('לא נמצאה רכישה'); }
    catch (e) { msg.textContent = I18n.t('החנות לא נפתחה'); }
    busy = false; update();
  };
  update();
}

function grownDialog(cls, html, onClose) {
  dismissGate();
  const o = el('div', 'gate');
  o.innerHTML = `<div class="gate-box ${cls}"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>${html}</div>`;
  document.body.appendChild(o);
  const close = () => { if (!o.isConnected) return; o.remove(); if (onClose) onClose(); };
  o._close = close;
  $('.gate-x', o).onclick = () => { Sound.tap(); close(); };
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
  return { o, close };
}

/* הילד רואה רק שהמשחק נעול ושמבקשים ממבוגר. המחיר והחנות נפתחים אחרי שער ההורים. */
function askGrownup(g) {
  const T = grownText();
  const { o, close } = grownDialog('lock-box', `
    <div class="lock-art"><span>${g ? g.emoji : '🎁'}</span><i>🔒</i></div>
    <h3>${T.ask}</h3>
    <p>${I18n.t('בקשי ממבוגר')}</p>
    <button class="grown-go" type="button">👨‍👩‍👧 ${T.forGrown}</button>`);
  Voice.say('בקשי ממבוגר');
  $('.grown-go', o).onclick = () => { Sound.tap(); close(); parentGate(() => openUnlock(g)); };
}

/* מסך הרכישה: רק מה מקבלים, המחיר, ושחזור. בלי הגדרות ובלי מיקרופון. */
function openUnlock(g) {
  const T = grownText();
  const locked = GAMES.filter(x => !x.hidden && !Access.free(x.id)).length;
  const { o, close } = grownDialog('unlock-box', `
    <div class="lock-art open"><span>${g ? g.emoji : '🎁'}</span><i>🔓</i></div>
    <h3>${T.unlock}</h3>
    <ul class="unlock-points">${T.points(locked).map(p => `<li>${p}</li>`).join('')}</ul>`, refreshLocks);
  buyButtons($('.gate-box', o), close);
}

/* אזור ההורים: כל ההגדרות במקום אחד */
function openParentArea() {
  const T = grownText();
  const native = Billing.isNative(), preview = Billing.previewLocks();
  const micOk = !!Store.get('micParent', false);
  const { o, close } = grownDialog('parent-box', `
    <h3>👨‍👩‍👧 ${I18n.t('להורים')}</h3>
    <div class="pa-scroll">
      <section><h4>${T.child}</h4>
        <div class="who-opts who-mini"><button type="button" class="who-girl" data-g="girl" aria-label="${I18n.t('בת')}">${kidHead(false)}</button><button type="button" class="who-boy" data-g="boy" aria-label="${I18n.t('בן')}">${kidHead(true)}</button></div>
        <form class="pa-name"><label for="pa-name">${T.nameLabel}</label>
          <div><input id="pa-name" type="text" dir="auto" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="${ChildName.MAX}" placeholder="${T.namePh}"><button type="submit">${T.save}</button></div>
          <p class="set-note" role="status">${T.nameNote}</p></form></section>
      <section><h4>${T.lang}</h4>
        <div class="set-opts lang-opts">${I18n.LANGS.map(l => `<button type="button" data-l="${l.id}"><span>${l.flag}</span>${l.label}</button>`).join('')}</div></section>
      ${native || preview ? `<section class="pa-buy"><h4>${T.purchase}</h4></section>` : ''}
      ${micOk ? `<section class="pa-mic"><h4>🎤 ${T.mic}</h4><p>${T.micOn}</p><button class="grown-link mic-clear" type="button">${T.micOff}</button></section>` : ''}
      <section class="pa-foot">
        ${native || !document.documentElement.requestFullscreen ? '' : `<button class="grown-link pa-full" type="button">⛶ ${T.full}</button>`}
        <a class="privacy-link" href="privacy.html?lang=${I18n.lang}">${I18n.t('מדיניות פרטיות')}</a>
        ${native ? '' : `<label class="preview-lock"><input type="checkbox" ${preview ? 'checked' : ''}/> ${I18n.t('תצוגת חנות')}</label>`}
        <p class="ver-label" id="ver-label">v${Billing.VERSION}</p></section>
    </div>`, () => { splashScene(); refreshLocks(); });

  $$('.who-opts button', o).forEach(b => {
    b.classList.toggle('on', Gender.chosen && (b.dataset.g === 'boy') === Gender.boy);
    // המעבר בין בת לבן מחליף את כל הטקסטים, ולכן טוענים מחדש
    b.onclick = () => { Sound.pop(); if (Gender.chosen && (b.dataset.g === 'boy') === Gender.boy) return; Gender.set(b.dataset.g === 'boy'); location.reload(); };
  });
  $$('.lang-opts button', o).forEach(b => {
    b.classList.toggle('on', b.dataset.l === I18n.lang);
    b.onclick = () => { Sound.pop(); if (b.dataset.l !== I18n.lang) I18n.set(b.dataset.l); };
  });

  const inp = $('#pa-name', o), nameNote = $('.pa-name .set-note', o);
  inp.value = ChildName.get(I18n.lang);
  const saveName = () => {
    const raw = inp.value.trim(), clean = ChildName.set(raw);
    inp.value = clean;
    nameNote.textContent = raw && !clean ? T.nameBad : `${T.saved} ✓ ${T.nameNote}`;
  };
  $('.pa-name', o).onsubmit = e => { e.preventDefault(); Sound.tap(); saveName(); inp.blur(); };
  inp.addEventListener('change', saveName);

  const buyHost = $('.pa-buy', o);
  if (buyHost) {
    if (Billing.allowsPremium()) buyHost.appendChild(el('p', '', `${I18n.t('המשחקים פתוחים')} ✓`));
    else buyButtons(buyHost, close);
  }
  const mic = $('.mic-clear', o);
  if (mic) mic.onclick = () => { Sound.tap(); if (window.MicCapture) window.MicCapture.resetConsent(); $('.pa-mic p', o).textContent = T.micCleared; mic.remove(); };
  const full = $('.pa-full', o);
  if (full) full.onclick = () => {
    const d = document;
    try { if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  };
  const prev = $('.preview-lock input', o);
  if (prev) prev.onchange = () => {
    Store.set('previewLocks', prev.checked);
    if (!prev.checked) { Store.set('devUnlock', false); Billing.owned = false; }
    openParentArea();
  };
  $('#ver-label', o).onclick = () => { if (Billing.tapVersion()) close(); };
}

/* כפתור "חזרה" של אנדרואיד (MainActivity קורא לפונקציה הזאת), וגם "אחורה" בדפדפן:
   חלון פתוח נסגר, משחק חוזר למסך השלבים, ומסך השלבים חוזר לתפריט. false: אין לאן לחזור, אפשר לצאת. */
function kgBack() {
  const gate = $$('.gate').pop();
  if (gate && gate.classList.contains('who-gate')) return false;
  if (gate) { const x = $('.gate-x', gate); if (x) x.click(); else if (gate.classList.contains('mic-parent')) $('.mp-no', gate).click(); return true; }
  const input = $('.gi-overlay .gi-no');
  if (input) { input.click(); return true; }
  if (!$('#game').classList.contains('on')) return false;
  if (App.cur && App.level != null && App.cur.levels && App.cur.levels.length) App.open(App.cur);
  else App.menu();
  return true;
}
window.kgBack = kgBack;
