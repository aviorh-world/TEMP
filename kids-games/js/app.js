'use strict';
/* קבוצות בתפריט. משחק חדש: מוסיפים את ה-id שלו לאחת הרשימות. */
const CATS = [
  { id: 'all', emoji: '✨', label: 'כל המשחקים' },
  { id: 'pretend', emoji: '🧸', label: 'משחקי דמיון', ids: ['restaurant', 'shop', 'treats', 'salad', 'dog', 'doctor', 'tidy', 'princess', 'feelings', 'myday', 'echo'] },
  { id: 'move', emoji: '🏎️', label: 'משחקי תנועה', ids: ['cars', 'tower', 'adventure', 'snake', 'maze', 'balloons'] },
  { id: 'think', emoji: '🧠', label: 'משחקי חשיבה', ids: ['memory', 'shapes', 'simon', 'diff', 'hide', 'puzzle', 'dots', 'letters', 'math', 'speak', 'sentence', 'fishing'] },
  { id: 'make', emoji: '🎨', label: 'משחקי יצירה', ids: ['coloring', 'music', 'story', 'laundry'] }
];

const App = {
  scope: null, overlay: null, cur: null, level: null, paused: false, pauseEl: null, cat: Store.get('cat', 'all'),
  show(id) {
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    // מוזיקת הפתיחה לא ממשיכה לתפריט או למשחקים.
    if (id !== 'splash') Ambient.stop(0);
  },
  menu() {
    this.stop();
    this.show('menu');
    this.paintCats();
    // Featured game of the day
    const feat = $('#featured');
    if (feat) {
      feat.innerHTML = '';
      if (this.cat === 'all' || !CATS.find(c => c.id === this.cat)?.ids) {
        const day = Math.floor(Date.now() / 86400000);
        const playable = GAMES.filter(g => !g.hidden && Access.canPlay(g.id));
        if (playable.length) {
          const fg = playable[day % playable.length];
          const fc = el('div', 'featured');
          fc.innerHTML = `<div class="featured-shimmer"></div><div class="featured-inner"><span class="featured-emoji">${fg.emoji}</span><div class="featured-info"><div class="featured-badge">⭐ ${I18n.t('משחק היום')}</div><div class="featured-title">${fg.name}</div><div class="featured-sub">${fg.say || fg.name}</div></div></div><button class="featured-play">▶</button>`;
          fc.onclick = () => { Sound.init(); Sound.pop(); this.open(fg); };
          feat.appendChild(fc);
          I18n.touch(fc);
        }
      }
    }
    // Tiles
    const area = $('#tileArea') || $('#tiles');
    area.innerHTML = '';
    const cat = CATS.find(c => c.id === this.cat) || CATS[0];
    const lvData = Store.get('levels', {});
    const FREE = new Set(['balloons','shapes','memory','coloring','dog','music','hide','story']);
    const renderTile = (g, i) => {
      const ld = lvData[g.id]; const got = ld ? (ld.stars || []).reduce((s, v) => s + (v || 0), 0) : 0;
      const badge = got ? `<span class="tstars" aria-label="${got}">⭐${got > 99 ? '99+' : got}</span>` : '';
      const locked = !Access.canPlay(g.id);
      const lock = locked ? '<span class="tlock" aria-hidden="true">🔒</span>' : '';
      let tags = '';
      const totalLevels = g.levels ? g.levels.length : 1;
      const doneCount = ld ? (ld.stars || []).filter(v => v > 0).length : 0;
      if (doneCount >= totalLevels && totalLevels > 0 && got > 0) {
        tags += `<span class="tile-tag tag-done">🏆 ${I18n.t('סיימת!')}</span>`;
      }
      if (FREE.has(g.id) && !locked) {
        tags += `<span class="tile-tag tag-free">${I18n.t('חינם')} 🎁</span>`;
      }
      const b = el('button', 'tile' + (locked ? ' is-locked' : ''), `<span class="te">${g.emoji}</span><span class="tn">${g.name}</span>${badge}${lock}${tags}`);
      b.style.setProperty('--c', g.color); b.style.setProperty('--i', i);
      b.onclick = () => { Sound.init(); Sound.pop(); if (locked) askGrownup(g); else this.open(g); };
      return b;
    };
    if (this.cat === 'all') {
      let idx = 0;
      CATS.forEach(c => {
        if (c.id === 'all' || !c.ids) return;
        const games = GAMES.filter(g => !g.hidden && c.ids.includes(g.id));
        if (!games.length) return;
        const hdr = el('div', 'cat-section', `${c.emoji} ${c.label} <span class="cat-section-line"></span>`);
        area.appendChild(hdr);
        const grid = el('div', 'tiles');
        games.forEach(g => { grid.appendChild(renderTile(g, idx++)); });
        area.appendChild(grid);
        I18n.touch(hdr);
      });
    } else {
      const grid = el('div', 'tiles');
      const list = GAMES.filter(g => !g.hidden && (!cat.ids || cat.ids.includes(g.id)));
      list.forEach((g, i) => { grid.appendChild(renderTile(g, i)); });
      area.appendChild(grid);
    }
    Stars.render();
    I18n.touch(area);
    I18n.touch($('#cats'));
  },
  paintCats() {
    const row = $('#cats'); if (!row) return;
    row.innerHTML = '';
    CATS.forEach(c => {
      const b = el('button', 'cat' + (c.id === this.cat ? ' on' : ''), `<span>${c.emoji}</span><b>${c.label}</b>`);
      b.onclick = () => { Sound.tap(); this.cat = c.id; Store.set('cat', c.id); this.menu(); };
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
    if (step && step.name && step.name !== g.name) {
      const lv = document.createElement('span');
      lv.className = 'gt-lv';
      lv.textContent = I18n.t(step.name);
      el.appendChild(lv);
    }
  },
  open(g) {
    if (g && !Access.canPlay(g.id)) { askGrownup(g); return; }
    this.stop();
    this.cur = g;
    this.level = null;
    $('#game').style.setProperty('--gc', g.color);
    this.title(g);
    this.show('game'); Stars.render();
    const root = $('#groot'); root.innerHTML = '';
    if (g.levels && g.levels.length) {
      Levels.mount(root, g);
      if (window.Life) Life.attach(g, 'pick');
    } else this.play(g, 0);
  },
  /* מתחילים שלב שכבר נבחר. stop() מאפס את המשחק, לכן שומרים את הבחירה כאן. */
  play(g, i) {
    if (g.levels && g.levels.length && Levels.paid(g, i)) {
      if (this.cur !== g || this.level != null) this.open(g);
      askGrownup(g);
      return;
    }
    if (g.levels && g.levels.length && !Levels.unlocked(g, i)) {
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
    this.show('game'); Stars.render();
    const root = $('#groot'); root.innerHTML = '';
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

const SPLASH_GIRL = `<svg class="sg" viewBox="0 0 320 400" aria-hidden="true">
  <ellipse cx="140" cy="384" rx="74" ry="11" fill="rgba(90,70,110,.14)"/>
  <g class="sp-balloons">
    <path d="M231,176 Q226,140 236,106 M231,176 Q262,150 288,128 M231,176 Q206,120 196,74" stroke="#b6a6c8" stroke-width="2" fill="none"/>
    <g class="sb sb3" data-n="4"><ellipse cx="196" cy="40" rx="26" ry="33" fill="#fff1a6"/><path d="M192,72 h8 l-4,6z" fill="#f2df7e"/><ellipse cx="186" cy="28" rx="6" ry="11" fill="#fff" opacity=".6" transform="rotate(25 186 28)"/></g>
    <g class="sb sb1" data-n="0"><ellipse cx="236" cy="64" rx="32" ry="40" fill="#ffb3c7"/><path d="M231,103 h10 l-5,7z" fill="#f59ab4"/><ellipse cx="224" cy="48" rx="7" ry="13" fill="#fff" opacity=".55" transform="rotate(25 224 48)"/></g>
    <g class="sb sb2" data-n="2"><ellipse cx="288" cy="92" rx="28" ry="35" fill="#bfe3ff"/><path d="M284,126 h9 l-4.5,7z" fill="#9fd0f5"/><ellipse cx="278" cy="78" rx="6" ry="12" fill="#fff" opacity=".55" transform="rotate(25 278 78)"/></g>
  </g>
  <g class="sg-body">
    <rect x="120" y="296" width="17" height="66" rx="8.5" fill="#ffd8c4"/>
    <rect x="144" y="296" width="17" height="66" rx="8.5" fill="#ffd8c4"/>
    <rect x="119" y="334" width="19" height="22" rx="7" fill="#fff"/><rect x="143" y="334" width="19" height="22" rx="7" fill="#fff"/>
    <path d="M108,366 q0,-14 18,-14 q14,0 14,12 v4 h-28 q-4,0 -4,-2z" fill="#ff9fc0"/>
    <path d="M142,364 q0,-12 14,-12 q18,0 18,14 q0,2 -4,2 h-28z" fill="#ff9fc0"/>
    <g class="sg-arm-r">
      <rect x="170" y="200" width="18" height="64" rx="9" fill="#ffd8c4" transform="rotate(-120 179 206)"/>
      <circle cx="231" cy="176" r="11" fill="#ffd8c4"/>
    </g>
    <path d="M132,170 h16 v26 h-16z" fill="#ffd8c4"/>
    <path d="M108,198 Q140,184 172,198 L204,298 Q186,312 172,304 Q156,316 140,306 Q124,316 108,304 Q94,312 76,298Z" fill="#cdbaff"/>
    <g fill="#fff" opacity=".7"><circle cx="118" cy="262" r="4"/><circle cx="150" cy="252" r="4"/><circle cx="168" cy="272" r="4"/><circle cx="128" cy="286" r="4"/><circle cx="186" cy="292" r="4"/><circle cx="96" cy="292" r="4"/><circle cx="152" cy="294" r="4"/></g>
    <path d="M104,232 Q140,244 176,232 L178,240 Q140,252 102,240Z" fill="#ffb3c7"/>
    <path d="M118,196 Q140,214 162,196 Q152,204 140,204 Q128,204 118,196Z" fill="#fff"/>
    <circle cx="170" cy="206" r="14" fill="#bba6f7"/>
    <g class="sg-arm-l">
      <rect x="92" y="204" width="18" height="62" rx="9" fill="#ffd8c4"/>
      <circle cx="101" cy="266" r="11" fill="#ffd8c4"/>
      <circle cx="101" cy="208" r="14" fill="#bba6f7"/>
    </g>
    <g class="sg-head">
      <ellipse cx="72" cy="150" rx="18" ry="30" fill="#8a5a44" transform="rotate(16 72 150)"/>
      <ellipse cx="208" cy="150" rx="18" ry="30" fill="#8a5a44" transform="rotate(-16 208 150)"/>
      <circle cx="140" cy="116" r="66" fill="#8a5a44"/>
      <circle cx="84" cy="130" r="10" fill="#ffd0b8"/><circle cx="196" cy="130" r="10" fill="#ffd0b8"/>
      <circle cx="140" cy="124" r="58" fill="#ffdcc8"/>
      <path d="M82,112 Q86,58 140,56 Q196,58 198,112 Q182,86 156,90 Q144,76 124,92 Q102,88 82,112Z" fill="#8a5a44"/>
      <g fill="#ff8fb5"><path d="M74,108 l-14,-12 l2,22z"/><path d="M74,108 l14,-12 l-2,22z"/></g><circle cx="74" cy="108" r="5" fill="#ffd36e"/>
      <g fill="#ff8fb5"><path d="M206,108 l-14,-12 l2,22z"/><path d="M206,108 l14,-12 l-2,22z"/></g><circle cx="206" cy="108" r="5" fill="#ffd36e"/>
      <path d="M108,108 q10,-7 20,-1 M152,107 q10,-6 20,1" stroke="#7a4a36" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <g class="sg-eyes">
        <ellipse cx="118" cy="128" rx="9" ry="11" fill="#3b2f4a"/><ellipse cx="162" cy="128" rx="9" ry="11" fill="#3b2f4a"/>
        <circle cx="121" cy="123" r="3.4" fill="#fff"/><circle cx="165" cy="123" r="3.4" fill="#fff"/>
        <circle cx="115" cy="132" r="1.6" fill="#fff"/><circle cx="159" cy="132" r="1.6" fill="#fff"/>
      </g>
      <ellipse cx="140" cy="141" rx="4" ry="3" fill="#f4b49a"/>
      <ellipse cx="102" cy="148" rx="11" ry="6.5" fill="#ffa9c2" opacity=".75"/><ellipse cx="178" cy="148" rx="11" ry="6.5" fill="#ffa9c2" opacity=".75"/>
      <path d="M125,152 Q140,170 155,152 Q140,158 125,152Z" fill="#e07a8f"/>
      <path d="M133,160 Q140,165 147,160 Q140,157 133,160Z" fill="#ff9fb2"/>
    </g>
  </g>
</svg>`;

(function boot() {
  FX.init();
  // כותרת עם אותיות קופצות
  const word = I18n.t('המשחקים שלי'), cs = ['#ff4d8d', '#ff8c1a', '#ffc300', '#2ec27e', '#3a86ff', '#9b5de5'];
  $('#title').innerHTML = [...word].map((ch, i) => ch === ' ' ? '<span class="tsp"> </span>' : `<span style="--i:${i};--c:${cs[i % cs.length]}">${ch}</span>`).join('');

  splashScene();
  $('#go').onclick = e => {
    e.stopPropagation();
    Ambient.stop(0);
    Sound.init(); Sound.chime(); Voice.say('בואי נשחק!');
    FX.confetti(innerWidth / 2, innerHeight / 2, 24);
    $('#splash').classList.add('out');
    setTimeout(startPlay, 650);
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
  // השפה נבחרת לבד לפי המכשיר. שינוי שפה הוא של ההורים, ולכן רק אחרי שער ההורים
  const langBtn = $('#lang');
  if (langBtn) langBtn.onclick = () => { Sound.init(); Sound.tap(); parentGate(() => openLanguage()); };
  Billing.boot();
  // הגדרות להורים: בן או בת (הקריינות והטקסטים מותאמים)
  $('#settings').onclick = () => { Sound.init(); Sound.tap(); openSettings(); };
  $('#fs').onclick = () => {
    const d = document, de = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else (de.requestFullscreen || de.webkitRequestFullscreen).call(de);
    } catch (e) {}
  };
  // מונע זום בלחיצה כפולה ו"משיכה" של הדף בטאבלט
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('contextmenu', e => e.preventDefault());
  Stars.render();
  Gender.watch();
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
    <h3>🔒 ${I18n.t('להורים בלבד')}</h3><p>${I18n.t('כמה זה?')}</p><div class="gate-q"></div><div class="gate-a"></div>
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

/* מסך הפתיחה: ילדה מצוירת במרכז, מנופפת ביד אחת ומחזיקה בלונים ביד השנייה.
   נגיעה בבלון מנגנת תו, נגיעה בילדה – קפיצה קטנה, ונגיעה בכל מקום אחר – פעמון רך */
function splashScene() {
  const sp = $('#splash'), kid = $('#spKid');
  if (!sp || !kid) return;
  kid.innerHTML = SPLASH_GIRL;
  const greetEl = $('#spGreeting');
  if (greetEl) {
    const name = Store.get('childName', 'אורי');
    greetEl.innerHTML = `👋 ${I18n.t('שלום')} <b>${name}</b>!`;
  }
  const statsEl = $('#spStats');
  if (statsEl) {
    const lvData = Store.get('levels', {});
    let totalStars = 0, gamesPlayed = 0;
    Object.values(lvData).forEach(ld => {
      const stars = (ld.stars || []).reduce((s, v) => s + (v || 0), 0);
      if (stars > 0) { totalStars += stars; gamesPlayed++; }
    });
    if (totalStars > 0 || gamesPlayed > 0) {
      statsEl.innerHTML = `<div class="sp-stat">⭐ <b>${totalStars}</b> ${I18n.t('כוכבים')}</div><div class="sp-stat">🎮 <b>${gamesPlayed}</b> ${I18n.t('משחקים')}</div>`;
    }
  }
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
    } else {
      note = (note + 2) % 7; Ambient.chime(note); ring(e.clientX, e.clientY);
    }
  });
}

function startPlay() {
  Ambient.stop(0);
  // השפה כבר נקבעה לפי המכשיר (I18n.boot), כך שבהפעלה הראשונה לא שואלים עליה
  if (!Gender.chosen) { openWho(); return; }
  App.menu();
}

/* בחירה ראשונה: ילדה או ילד, בלי קריאה. */
function openWho(onDone) {
  dismissGate();
  const o = el('div', 'gate');
  o.innerHTML = `<div class="gate-box who-box">
    <div class="who-opts">
      <button type="button" data-g="girl" aria-label="${I18n.t('בת')}"><span>👧</span></button>
      <button type="button" data-g="boy" aria-label="${I18n.t('בן')}"><span>👦</span></button>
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

/* ===== הגדרות ===== */
function openSettings() {
  dismissGate();
  const o = el('div', 'gate');
  const who = `<div class="who-opts who-mini"><button type="button" data-g="girl" aria-label="${I18n.t('בת')}"><span>👧</span></button><button type="button" data-g="boy" aria-label="${I18n.t('בן')}"><span>👦</span></button></div>`;
  o.innerHTML = `<div class="gate-box set-box"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>
    <h3>⚙️ ${I18n.t('הגדרות')}</h3>
    <p>${I18n.t('בחרי שפה')}</p>
    <div class="set-opts lang-opts">${I18n.LANGS.map(l => `<button data-l="${l.id}"><span>${l.flag}</span>${l.label}</button>`).join('')}</div>
    ${who}
    <button class="grown-link" type="button">${I18n.t('להורים')}</button></div>`;
  document.body.appendChild(o);
  const paint = () => {
    $$('.who-opts button', o).forEach(b => b.classList.toggle('on', Gender.chosen && (b.dataset.g === 'boy') === Gender.boy));
    $$('.lang-opts button', o).forEach(b => b.classList.toggle('on', b.dataset.l === I18n.lang));
  };
  paint();
  $$('.who-opts button', o).forEach(b => b.onclick = () => {
    Sound.pop(); const boy = b.dataset.g === 'boy';
    if (boy !== Gender.boy || !Gender.chosen) { o.remove(); parentGate(() => { Gender.set(boy); location.reload(); }); return; }
    paint();
  });
  $$('.lang-opts button', o).forEach(b => b.onclick = () => {
    Sound.pop();
    if (b.dataset.l === I18n.lang) return;
    o.remove();
    parentGate(() => I18n.set(b.dataset.l));
  });
  $('.grown-link', o).onclick = () => { Sound.tap(); o.remove(); parentGate(openParentArea); };
  const close = () => o.remove();
  $('.gate-x', o).onclick = close;
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
}

/* הילד רואה רק מנעול. המחיר והחנות נפתחים אחרי שער ההורים. */
function askGrownup(g) {
  dismissGate();
  const o = el('div', 'gate');
  o.innerHTML = `<div class="gate-box set-box"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>
    <div class="lock-emoji">${g ? g.emoji : '🔒'}</div>
    <h3>🔒</h3>
    <p>${I18n.t('בקשי ממבוגר')}</p>
    <button class="grown-go" type="button">👨‍👩‍👧</button></div>`;
  document.body.appendChild(o);
  const close = () => o.remove();
  $('.gate-x', o).onclick = close;
  $('.grown-go', o).onclick = () => { Sound.tap(); close(); parentGate(openParentArea); };
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
}

function openParentArea() {
  dismissGate();
  const o = el('div', 'gate');
  const native = Billing.isNative(), preview = Billing.previewLocks();
  const openNow = Billing.allowsPremium();
  const copy = {
    he: ['המחיר אינו זמין כרגע. לא יבוצע חיוב.', 'פתיחה חד-פעמית לכל המשחקים', 'הדמיית פתיחה (ללא חיוב)', 'הרשאת המיקרופון במשחק בוטלה.', 'בטלו את אישור המיקרופון במשחק', 'בדקו את המחיר ואשרו בחנות. אין מנוי.'],
    en: ['The store price is unavailable. No charge will be made.', 'One-time unlock for all games', 'Preview unlock (no charge)', 'Microphone approval for this game was cleared.', 'Clear in-game microphone approval', 'Review the price and confirm in the store. No subscription.'],
    es: ['El precio no está disponible. No se hará ningún cargo.', 'Desbloqueo único de todos los juegos', 'Simular desbloqueo (sin cargo)', 'Se borró el permiso del micrófono para este juego.', 'Borrar el permiso del micrófono del juego', 'Revisa el precio y confirma en la tienda. No hay suscripción.']
  }[I18n.lang];
  const status = !native && !preview ? I18n.t('באתר הכול פתוח')
    : (openNow ? I18n.t('המשחקים פתוחים') : (native ? copy[5] : copy[2]));
  o.innerHTML = `<div class="gate-box set-box parent-box"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>
    <h3>👨‍👩‍👧 ${I18n.t('להורים')}</h3>
    <p>${status}</p>
    ${openNow ? '' : '<button class="buy-once" type="button"></button>'}
    ${native ? `<button class="restore" type="button">${I18n.t('שחזור רכישה')}</button>` : ''}
    <div class="who-opts who-mini"><button type="button" data-g="girl" aria-label="${I18n.t('בת')}"><span>👧</span></button><button type="button" data-g="boy" aria-label="${I18n.t('בן')}"><span>👦</span></button></div>
    <button class="grown-link mic-clear" type="button">${copy[4]}</button>
    <a class="privacy-link" href="privacy.html?lang=${I18n.lang}">${I18n.t('מדיניות פרטיות')}</a>
    ${Billing.isNative() ? '' : `<label class="preview-lock"><input type="checkbox" ${Billing.previewLocks() ? 'checked' : ''}/> ${I18n.t('תצוגת חנות')}</label>`}
    <p class="set-note" id="bill-msg" role="status"></p>
    <p class="ver-label" id="ver-label">v${Billing.VERSION}</p></div>`;
  document.body.appendChild(o);
  const msg = $('#bill-msg', o);
  const buy = $('.buy-once', o), restore = $('.restore', o);
  let busy = false, shownPrice = '';
  const update = () => {
    if (!buy) return;
    shownPrice = native ? Billing.priceLabel() : '';
    buy.textContent = native ? (shownPrice ? `${copy[1]} · ${shownPrice}` : copy[0]) : copy[2];
    buy.disabled = busy || (native && !shownPrice) || Billing.allowsPremium();
  };
  const close = () => { document.removeEventListener('kg-billing-change', update); o.remove(); if ($('#menu').classList.contains('on')) App.menu(); };
  document.addEventListener('kg-billing-change', update);
  update();
  $('.gate-x', o).onclick = close;
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
  $$('.who-opts button', o).forEach(b => {
    b.classList.toggle('on', Gender.chosen && (b.dataset.g === 'boy') === Gender.boy);
    b.onclick = () => { Sound.pop(); Gender.set(b.dataset.g === 'boy'); location.reload(); };
  });
  if (buy) buy.onclick = async () => {
    if (busy || buy.disabled) return;
    const price = shownPrice;
    busy = true; update(); if (restore) restore.disabled = true;
    Sound.tap(); msg.textContent = '';
    try {
      if (await Billing.purchase(price)) { msg.textContent = I18n.t('המשחקים פתוחים'); setTimeout(close, 600); }
    } catch (e) { msg.textContent = I18n.t('החנות לא נפתחה'); }
    finally { busy = false; update(); if (restore) restore.disabled = false; }
  };
  if (restore) restore.onclick = async () => {
    if (busy) return;
    busy = true; update(); restore.disabled = true;
    Sound.tap();
    try {
      await Billing.restore();
      msg.textContent = Billing.owned ? I18n.t('המשחקים פתוחים') : I18n.t('לא נמצאה רכישה');
      if (Billing.owned) setTimeout(close, 600);
    } catch (e) { msg.textContent = I18n.t('החנות לא נפתחה'); }
    finally { busy = false; update(); restore.disabled = false; }
  };
  $('.mic-clear', o).onclick = () => { window.MicCapture?.resetConsent(); msg.textContent = copy[3]; };
  const prev = $('input', o);
  if (prev) prev.onchange = () => { Store.set('previewLocks', prev.checked); if (!prev.checked) Store.set('devUnlock', false); };
  const verEl = $('#ver-label', o);
  if (verEl) verEl.onclick = () => {
    if (Billing.tapVersion()) {
      msg.textContent = I18n.t('המשחקים פתוחים');
      setTimeout(close, 600);
    }
  };
}

function openLanguage(first) {
  dismissGate();
  const o = el('div', 'gate');
  o.innerHTML = `<div class="gate-box set-box">${first ? '' : `<button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>`}
    <h3>${I18n.t('בחרי שפה')}</h3>
    <div class="set-opts lang-opts">${I18n.LANGS.map(l => `<button data-l="${l.id}"><span>${l.flag}</span>${l.label}</button>`).join('')}</div></div>`;
  document.body.appendChild(o);
  $$('.lang-opts button', o).forEach(b => {
    b.classList.toggle('on', b.dataset.l === I18n.lang);
    b.onclick = () => {
      Sound.pop();
      if (first) {
        try { localStorage.setItem('kg_lang', JSON.stringify(b.dataset.l)); } catch (e) {}
        I18n.lang = b.dataset.l;
        I18n.apply();
        I18n.touch(document.body);
        o.remove();
        openWho();
        return;
      }
      if (b.dataset.l !== I18n.lang) I18n.set(b.dataset.l); else o.remove();
    };
  });
  if (!first) {
    const close = () => o.remove();
    $('.gate-x', o).onclick = close;
    o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
  }
  Voice.say('בחרי שפה');
}
