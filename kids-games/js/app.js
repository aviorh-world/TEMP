'use strict';
/* קבוצות בתפריט. משחק חדש: מוסיפים את ה-id שלו לאחת הרשימות. */
const CATS = [
  { id: 'all', emoji: '✨', label: 'כל המשחקים' },
  { id: 'pretend', emoji: '🧸', label: 'משחקי דמיון', ids: ['restaurant', 'shop', 'treats', 'salad', 'dog', 'doctor', 'tidy', 'princess', 'feelings', 'myday', 'echo'] },
  { id: 'move', emoji: '🏎️', label: 'משחקי תנועה', ids: ['cars', 'tower', 'adventure', 'maze', 'balloons'] },
  { id: 'think', emoji: '🧠', label: 'משחקי חשיבה', ids: ['memory', 'shapes', 'diff', 'hide', 'puzzle', 'dots', 'letters', 'math', 'speak', 'sentence', 'fishing'] },
  { id: 'make', emoji: '🎨', label: 'משחקי יצירה', ids: ['coloring', 'music', 'story', 'laundry'] }
];

const App = {
  scope: null, overlay: null, cur: null, level: null, paused: false, pauseEl: null, cat: Store.get('cat', 'all'),
  show(id) {
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    // מוזיקת הרקע מתנגנת רק בפתיחה ובתפריט, ונעצרת בתוך משחק
    if (typeof Ambient !== 'undefined') { if (id === 'game') Ambient.stop(); else Ambient.start(); }
  },
  menu() {
    this.stop();
    this.show('menu');
    this.paintCats();
    const t = $('#tiles'); t.innerHTML = '';
    const cat = CATS.find(c => c.id === this.cat) || CATS[0];
    // משחק עם hidden נפתח מתוך משחק אחר (ציור מתוך דפי צביעה, בוקר טוב ומה לובשים מתוך היום שלי)
    const list = GAMES.filter(g => !g.hidden && (!cat.ids || cat.ids.includes(g.id)));
    const prog = Store.get('progress', {});
    list.forEach((g, i) => {
      const got = prog[g.id] || 0;
      const badge = got ? `<span class="tstars" aria-label="${got}">⭐${got > 99 ? '99+' : got}</span>` : '';
      const locked = !Access.canPlay(g.id);
      const lock = locked ? '<span class="tlock" aria-hidden="true">🔒</span>' : '';
      const b = el('button', 'tile' + (locked ? ' is-locked' : ''), `<span class="te">${g.emoji}</span><span class="tn">${g.name}</span>${badge}${lock}`);
      b.style.setProperty('--c', g.color); b.style.setProperty('--i', i);
      b.onclick = () => { Sound.init(); Sound.pop(); if (locked) askGrownup(g); else this.open(g); };
      t.appendChild(b);
    });
    Stars.render();
    I18n.touch(t);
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
  open(g) {
    if (g && !Access.canPlay(g.id)) { askGrownup(g); return; }
    this.stop();
    this.cur = g;
    this.level = null;
    $('#game').style.setProperty('--gc', g.color);
    $('#gtitle').textContent = g.emoji + ' ' + g.name;
    this.show('game'); Stars.render();
    const root = $('#groot'); root.innerHTML = '';
    if (g.levels && g.levels.length) {
      Levels.mount(root, g);
      if (window.Life) Life.attach(g, 'pick');
    } else this.play(g, 0);
  },
  /* מתחילים שלב שכבר נבחר. stop() מאפס את המשחק, לכן שומרים את הבחירה כאן. */
  play(g, i) {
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
    $('#gtitle').textContent = g.emoji + ' ' + g.name + (step ? ' · ' + I18n.t(step.name) : '');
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
      const o = el('div', 'pause-overlay', `<button class="pause-go" aria-label="${I18n.t('המשך')}">▶️</button><p>${I18n.t('הפסקה')}</p>`);
      document.body.appendChild(o);
      this.pauseEl = o;
      $('.pause-go', o).onclick = () => { Sound.init(); Sound.tap(); this.togglePause(); };
    } else if (this.pauseEl) {
      this.pauseEl.remove(); this.pauseEl = null;
      const q = this.scope.hold.splice(0);
      q.forEach(fn => { if (this.scope && this.scope.alive) fn(); });
    }
  }
};

(function boot() {
  FX.init();
  // כותרת עם אותיות קופצות
  const word = I18n.t('המשחקים שלי'), cs = ['#ff4d8d', '#ff8c1a', '#ffc300', '#2ec27e', '#3a86ff', '#9b5de5'];
  $('#title').innerHTML = [...word].map((ch, i) => ch === ' ' ? '<span class="tsp"> </span>' : `<span style="--i:${i};--c:${cs[i % cs.length]}">${ch}</span>`).join('');

  splashScene();
  $('#go').onclick = e => {
    e.stopPropagation();
    Sound.init(); Ambient.start(); Sound.chime(); Voice.say('בואי נשחק!');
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
    if (!Sound.on) { Voice.stop(); Ambient.stop(0.2); } else { Sound.init(); Sound.tap(); Ambient.start(); }
  };
  const langBtn = $('#lang');
  if (langBtn) langBtn.onclick = () => { Sound.init(); Sound.tap(); openLanguage(); };
  const tv = $('#tv');
  if (tv && Billing.isNative()) tv.hidden = true;
  Billing.boot();
  // מעבר לטלוויזיה רק אחרי תרגיל חשבון להורים
  $('#tv').onclick = () => { Sound.init(); Sound.tap(); parentGate(() => { location.href = '../kids-tv/'; }); };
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

/* ===== שער הורים: תרגיל כפל שילדה בת 4 לא תפתור ===== */
function parentGate(onPass) {
  let a, b, typed = '';
  const o = el('div', 'gate');
  o.innerHTML = `<div class="gate-box"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>
    <h3>🔒 ${I18n.t('להורים בלבד')}</h3><p>${I18n.t('כמה זה?')}</p><div class="gate-q"></div><div class="gate-a"></div>
    <div class="gate-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="del">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">✓</button></div></div>`;
  document.body.appendChild(o);
  const q = $('.gate-q', o), ans = $('.gate-a', o), box = $('.gate-box', o);
  const fresh = () => { a = randi(6, 12); b = randi(6, 9); typed = ''; q.textContent = `${a} × ${b} = ?`; ans.textContent = ''; };
  const close = () => { o.remove(); document.removeEventListener('keydown', key); };
  const press = k => {
    if (k === 'del') typed = typed.slice(0, -1);
    else if (k === 'ok') {
      if (typed && +typed === a * b) { close(); onPass(); return; }
      Sound.wrong(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); fresh(); return;
    } else if (typed.length < 3) typed += k;
    ans.textContent = typed;
  };
  const key = e => {
    if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') press('ok'); else if (e.key === 'Escape') close();
  };
  $$('.gate-keys button', o).forEach(btn => btn.onclick = () => { Sound.tap(); press(btn.dataset.k); });
  $('.gate-x', o).onclick = close;
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
  document.addEventListener('keydown', key);
  fresh();
}

/* מסך הפתיחה: ילדה מנופפת, בלונים שמנגנים, ונגיעה בכל מקום משמיעה פעמון רך */
function splashScene() {
  const sp = $('#splash'), kid = $('#spKid');
  if (!sp || !kid) return;
  kid.innerHTML = Life.kid({ pose: 'wave' });
  let poseT = 0, note = 0;
  const pose = (p, ms) => {
    Life.setPose(p, kid);
    clearTimeout(poseT); poseT = setTimeout(() => Life.setPose('idle', kid), ms);
  };
  pose('wave', 3200);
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
    } else if (e.target.closest('#spKid')) {
      Ambient.chime(5); pose('cheer', 1400);
    } else {
      note = (note + 2) % 7; Ambient.chime(note); ring(e.clientX, e.clientY);
    }
  });
}

function startPlay() {
  if (!I18n.chosen()) { openLanguage(true); return; }
  if (!Gender.chosen) { openWho(); return; }
  App.menu();
}

/* בחירה ראשונה: ילדה או ילד, בלי קריאה. */
function openWho(onDone) {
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
    if (boy !== Gender.boy || !Gender.chosen) { Gender.set(boy); location.reload(); return; }
    paint();
  });
  $$('.lang-opts button', o).forEach(b => b.onclick = () => {
    Sound.pop();
    if (b.dataset.l !== I18n.lang) I18n.set(b.dataset.l);
  });
  $('.grown-link', o).onclick = () => { Sound.tap(); o.remove(); parentGate(openParentArea); };
  const close = () => o.remove();
  $('.gate-x', o).onclick = close;
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
}

/* הילד רואה רק מנעול. המחיר והחנות נפתחים אחרי שער ההורים. */
function askGrownup(g) {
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
  const o = el('div', 'gate');
  const openNow = Billing.allowsPremium();
  const status = !Billing.isNative() && !Billing.previewLocks()
    ? I18n.t('באתר הכול פתוח')
    : (openNow ? I18n.t('המשחקים פתוחים') : I18n.t('אפשר לפתוח את כל המשחקים פעם אחת'));
  o.innerHTML = `<div class="gate-box set-box parent-box"><button class="gate-x" aria-label="${I18n.t('סגור')}">✕</button>
    <h3>👨‍👩‍👧 ${I18n.t('להורים')}</h3>
    <p>${status}</p>
    ${openNow ? '' : `<button class="buy-once" type="button">${I18n.t('פתיחה חד פעמית')} · ${Billing.priceLabel()}</button>`}
    <button class="restore" type="button">${I18n.t('שחזור רכישה')}</button>
    <div class="who-opts who-mini"><button type="button" data-g="girl" aria-label="${I18n.t('בת')}"><span>👧</span></button><button type="button" data-g="boy" aria-label="${I18n.t('בן')}"><span>👦</span></button></div>
    <a class="privacy-link" href="privacy.html">${I18n.t('מדיניות פרטיות')}</a>
    ${Billing.isNative() ? '' : `<label class="preview-lock"><input type="checkbox" ${Billing.previewLocks() ? 'checked' : ''}/> ${I18n.t('תצוגת חנות')}</label>`}
    <p class="set-note" id="bill-msg"></p>
    <p class="ver-label" id="ver-label">v${Billing.VERSION}</p></div>`;
  document.body.appendChild(o);
  const msg = $('#bill-msg', o);
  const close = () => { o.remove(); if ($('#menu').classList.contains('on')) App.menu(); };
  $('.gate-x', o).onclick = close;
  o.addEventListener('pointerdown', e => { if (e.target === o) close(); });
  $$('.who-opts button', o).forEach(b => {
    b.classList.toggle('on', Gender.chosen && (b.dataset.g === 'boy') === Gender.boy);
    b.onclick = () => {
      Sound.pop();
      Gender.set(b.dataset.g === 'boy');
      location.reload();
    };
  });
  const buy = $('.buy-once', o);
  if (buy) buy.onclick = async () => {
    Sound.tap(); msg.textContent = '';
    try {
      await Billing.purchase();
      msg.textContent = Billing.owned || !Billing.isNative() ? I18n.t('המשחקים פתוחים') : '';
      if (Billing.owned || !Billing.isNative()) setTimeout(close, 600);
    } catch (e) { msg.textContent = I18n.t('החנות לא נפתחה'); }
  };
  $('.restore', o).onclick = async () => {
    Sound.tap();
    try {
      await Billing.restore();
      msg.textContent = Billing.owned ? I18n.t('המשחקים פתוחים') : I18n.t('לא נמצאה רכישה');
      if (Billing.owned) setTimeout(close, 600);
    } catch (e) { msg.textContent = I18n.t('החנות לא נפתחה'); }
  };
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
