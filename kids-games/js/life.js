'use strict';
/* דמות אחת (בת או בן) וסצנה לכל משחק. התנועה ב-CSS: transform / opacity / translate. */

const KID_SVG = `<svg class="kid-svg" viewBox="0 0 200 280" aria-hidden="true">
  <ellipse class="shadow" cx="100" cy="268" rx="46" ry="9" fill="rgba(59,47,74,.16)"/>
  <ellipse class="ear" cx="58" cy="84" rx="8" ry="11" fill="#ffc7a8"/>
  <ellipse class="ear" cx="142" cy="84" rx="8" ry="11" fill="#ffc7a8"/>
  <g class="hair-back hair-girl"><path d="M52 90 q-6 78 22 96 q12 -36 30 -18 q10 30 32 14 q30 -16 14 -96 q-16 18 -48 8 q-28 -8 -50 -4z" fill="#6b3a2a"/></g>
  <rect class="leg" x="78" y="178" width="18" height="68" rx="9" fill="#ffc7a8"/>
  <rect class="leg" x="104" y="178" width="18" height="68" rx="9" fill="#ffc7a8"/>
  <g class="socks"><rect x="76" y="214" width="22" height="32" rx="8" fill="#fff"/><rect x="102" y="214" width="22" height="32" rx="8" fill="#fff"/><rect x="76" y="224" width="22" height="6" fill="#7ec8ff"/><rect x="102" y="224" width="22" height="6" fill="#7ec8ff"/></g>
  <g class="shoes"><ellipse cx="86" cy="252" rx="16" ry="9" fill="#3b2f4a"/><ellipse cx="114" cy="252" rx="16" ry="9" fill="#3b2f4a"/></g>
  <g class="boots"><path d="M72 208 h28 v40 h-34 q-4 0 -4 -10 v-20 q0 -10 10 -10z" fill="#6b4423"/><path d="M100 208 h28 q10 0 10 10 v20 q0 10 -4 10 h-34z" fill="#6b4423"/></g>
  <path class="base-shorts" d="M70 168 h60 v24 q0 16 -14 16 h-32 q-14 0 -14 -16z" fill="#ffd23f"/>
  <path class="shorts" d="M68 166 h64 v26 q0 16 -16 16 h-32 q-16 0 -16 -16z" fill="#5ec8ff"/>
  <g class="pj-bot"><path d="M72 166 h56 v30 q0 14 -12 14 h-32 q-12 0 -12 -14z" fill="#ff8fb8"/><path d="M86 166 v44 M100 166 v44 M114 166 v44" stroke="#fff" stroke-width="4"/></g>
  <rect class="torso" x="70" y="114" width="60" height="60" rx="20" fill="#ffc7a8"/>
  <path class="tank" d="M78 116 h44 l8 12 h-60 z M72 124 h56 v32 q0 10 -12 10 h-32 q-12 0 -12 -10z" fill="#ffb7d5"/>
  <g class="pj-top"><rect x="70" y="112" width="60" height="56" rx="20" fill="#ff8fb8"/><path d="M86 112 v56 M100 112 v56 M114 112 v56" stroke="#fff" stroke-width="5"/></g>
  <g class="shirt"><path d="M66 120 q34 -22 68 0 v46 q0 12 -14 12 h-40 q-14 0 -14 -12z" fill="#6ec6ff"/><path d="M90 112 h20 l6 14 h-32z" fill="#ff9ec4"/></g>
  <g class="coat"><path d="M58 116 q42 -26 84 0 v72 q0 10 -12 10 h-60 q-12 0 -12 -10z" fill="#e85d4c"/><path d="M96 118 v78" stroke="#ffd23f" stroke-width="4"/><circle cx="86" cy="148" r="3.5" fill="#ffd23f"/><circle cx="114" cy="148" r="3.5" fill="#ffd23f"/></g>
  <g class="doc"><path d="M64 116 q36 -18 72 0 v66 q0 8 -10 8 h-52 q-10 0 -10 -8z" fill="#fff" stroke="#d5e6f2" stroke-width="2"/><rect x="96" y="138" width="8" height="20" rx="2" fill="#ff6b8a"/><rect x="90" y="144" width="20" height="8" rx="2" fill="#ff6b8a"/></g>
  <path class="scarf" d="M76 118 q24 18 48 0 q6 18 -4 34 q-18 -10 -20 -8 q-8 16 -22 8 q-6 -16  -2 -34z" fill="#7c5cbf"/>
  <g class="arm arm-l">
    <rect x="42" y="120" width="20" height="56" rx="10" fill="#ffc7a8"/>
    <rect class="sleeve sleeve-shirt" x="42" y="118" width="20" height="20" rx="8" fill="#6ec6ff"/>
    <rect class="sleeve sleeve-pj" x="42" y="118" width="20" height="22" rx="8" fill="#ff8fb8"/>
    <rect class="sleeve sleeve-coat" x="40" y="116" width="24" height="24" rx="8" fill="#e85d4c"/>
    <rect class="sleeve sleeve-doc" x="40" y="116" width="24" height="24" rx="8" fill="#fff"/>
    <circle class="glove" cx="52" cy="176" r="10" fill="#7ec8ff"/>
  </g>
  <g class="arm arm-r">
    <rect x="138" y="120" width="20" height="56" rx="10" fill="#ffc7a8"/>
    <rect class="sleeve sleeve-shirt" x="138" y="118" width="20" height="20" rx="8" fill="#6ec6ff"/>
    <rect class="sleeve sleeve-pj" x="138" y="118" width="20" height="22" rx="8" fill="#ff8fb8"/>
    <rect class="sleeve sleeve-coat" x="136" y="116" width="24" height="24" rx="8" fill="#e85d4c"/>
    <rect class="sleeve sleeve-doc" x="136" y="116" width="24" height="24" rx="8" fill="#fff"/>
    <circle class="glove" cx="148" cy="176" r="10" fill="#7ec8ff"/>
  </g>
  <g class="umbrella"><path d="M8 78 q36 -34 72 0 q-14 6 -36 0 q-14 6 -36 0z" fill="#ff5d8f"/><rect x="42" y="78" width="4" height="70" rx="2" fill="#5c3d2e"/></g>
  <g class="head">
    <circle class="face" cx="100" cy="78" r="40" fill="#ffd0b8"/>
    <path class="hair-boy" d="M62 74 q6 -48 38 -40 q34 -8 40 34 q-18 -26 -40 -16 q-22 4 -38 22z" fill="#6b3a2a"/>
    <g class="hair-front hair-girl"><path d="M64 70 q18 -42 42 -28 q16 -14 30 16 q-18 -16 -36 -6 q-16 2 -36 18z" fill="#6b3a2a"/><circle class="bow" cx="136" cy="52" r="8" fill="#ff70a6"/><circle cx="136" cy="52" r="3" fill="#ffd23f"/></g>
    <g class="eyes"><ellipse cx="84" cy="80" rx="6" ry="7" fill="#2b2138"/><ellipse cx="116" cy="80" rx="6" ry="7" fill="#2b2138"/><circle cx="86" cy="77" r="2.1" fill="#fff"/><circle cx="118" cy="77" r="2.1" fill="#fff"/><ellipse class="lid" cx="84" cy="80" rx="8" ry="8" fill="#ffd0b8"/><ellipse class="lid" cx="116" cy="80" rx="8" ry="8" fill="#ffd0b8"/></g>
    <path class="brow" d="M74 66 q10 -6 16 2 M110 68 q10 -8 18 0" stroke="#6b3a2a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="92" rx="4" ry="3" fill="#f3b394"/>
    <ellipse class="blush" cx="70" cy="94" rx="7" ry="4" fill="#ff9eb8" opacity=".75"/>
    <ellipse class="blush" cx="130" cy="94" rx="7" ry="4" fill="#ff9eb8" opacity=".75"/>
    <path class="mouth mouth-smile" d="M88 102 q12 12 24 0" stroke="#c45c6a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse class="mouth mouth-open" cx="100" cy="104" rx="8" ry="6" fill="#c45c6a"/>
    <path class="mouth mouth-frown" d="M88 108 q12 -10 24 0" stroke="#c45c6a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse class="mouth mouth-oh" cx="100" cy="104" rx="5.5" ry="7" fill="#c45c6a"/>
    <g class="glasses"><circle cx="84" cy="80" r="12" fill="none" stroke="#3b2f4a" stroke-width="3"/><circle cx="116" cy="80" r="12" fill="none" stroke="#3b2f4a" stroke-width="3"/><path d="M96 80 h8" stroke="#3b2f4a" stroke-width="3"/></g>
    <g class="cap"><path d="M66 52 q34 -36 70 0 v6 h-70z" fill="#ff5d8f"/><path d="M58 56 h86 q8 4 2 10 h-92 q-6 -6 4 -10z" fill="#ff8fab"/></g>
    <g class="chef"><ellipse cx="100" cy="34" rx="26" ry="16" fill="#fff"/><ellipse cx="80" cy="30" rx="12" ry="10" fill="#fff"/><ellipse cx="120" cy="28" rx="12" ry="10" fill="#fff"/><rect x="72" y="40" width="56" height="12" rx="4" fill="#fff"/></g>
  </g>
  <g class="brush"><rect x="128" y="78" width="9" height="36" rx="4" fill="#4cc9f0" transform="rotate(-28 132 96)"/><rect x="118" y="68" width="20" height="10" rx="3" fill="#fff" transform="rotate(-28 128 73)"/></g>
  <g class="bubbles"><circle cx="146" cy="62" r="6" fill="#fff"/><circle cx="162" cy="48" r="4.5" fill="#e7f8ff"/><circle cx="132" cy="46" r="4" fill="#fff"/></g>
  <g class="bowl"><ellipse cx="158" cy="196" rx="20" ry="7" fill="#fff" stroke="#f0d8b0"/><path d="M140 194 q18 22 36 0" fill="#ffd23f"/><circle cx="154" cy="186" r="5" fill="#fff"/></g>
</svg>`;

const LIFE_THEMES = {
  restaurant: { pose: 'idle', wear: 'wear-chef', top: '#ffe0c2', mid: '#fff4e8', ground: '#e7b07a', props: ['🍔', '🍟', '🥤'], fx: '' },
  shapes: { pose: 'point', wear: '', top: '#d9f3ff', mid: '#f4fbff', ground: '#b7e3ff', props: ['🔷', '⭐', '🟡'], fx: '' },
  letters: { pose: 'think', wear: '', top: '#efe7ff', mid: '#fff6fb', ground: '#e3d4ff', props: ['🦉', '✏️', '🔤'], fx: '' },
  coloring: { pose: 'point', wear: '', top: '#fff0d6', mid: '#fffaf0', ground: '#ffd7a8', props: ['🖍️', '🦋', '🌈'], fx: 'sun' },
  paint: { pose: 'point', wear: '', top: '#d9fff6', mid: '#f3fffc', ground: '#b7f0e2', props: ['🎨', '🖌️', '✨'], fx: '' },
  cars: { pose: 'cheer', wear: 'wear-cap', top: '#c8f7a4', mid: '#e9ffd4', ground: '#7ed957', props: ['🏎️', '🏁', '⭐'], fx: 'sun' },
  memory: { pose: 'think', wear: '', top: '#f6e8ff', mid: '#f4f8ff', ground: '#e4d4ff', props: ['🃏', '💜', '🌸'], fx: '' },
  princess: { pose: 'cheer', wear: 'wear-shirt', top: '#ffd6ea', mid: '#fff0f7', ground: '#ffc2e0', props: ['👑', '💖', '✨'], fx: 'sun' },
  treats: { pose: 'eat', wear: '', top: '#ffe0f0', mid: '#fff5fa', ground: '#ffc6e0', props: ['🍦', '🍕', '🍓'], fx: '' },
  dog: { pose: 'wave', wear: '', top: '#c9ecff', mid: '#eef9ff', ground: '#8fd176', props: ['🐶', '🦴', '🎾'], fx: 'sun' },
  balloons: { pose: 'cheer', wear: '', top: '#c7ecff', mid: '#fff0f6', ground: '#ffd0e4', props: ['🎈', '🎉', '⭐'], fx: 'sun' },
  diff: { pose: 'think', wear: 'wear-glasses', top: '#ffe4ee', mid: '#f6f0ff', ground: '#ffd0e0', props: ['🔍', '🖼️', '✨'], fx: '' },
  music: { pose: 'dance', wear: '', top: '#ffe0f6', mid: '#f3f7ff', ground: '#f0c6ff', props: ['🎵', '🎹', '🎶'], fx: 'notes' },
  dots: { pose: 'point', wear: '', top: '#e5fff6', mid: '#fffbe8', ground: '#b7f0d4', props: ['1️⃣', '⭐', '✨'], fx: '' },
  doctor: { pose: 'idle', wear: 'wear-doc', top: '#e5f7ff', mid: '#f7fcff', ground: '#d4eef8', props: ['🩺', '💊', '🧸'], fx: '' },
  hide: { pose: 'listen', wear: '', top: '#bde7ff', mid: '#e8fff0', ground: '#8fd176', props: ['🌳', '🐰', '🏠'], fx: 'sun' },
  tidy: { pose: 'point', wear: '', top: '#fff3d6', mid: '#fffaf0', ground: '#e8c39e', props: ['🧸', '👕', '📚'], fx: '' },
  maze: { pose: 'point', wear: '', top: '#e6f6ff', mid: '#f4fff4', ground: '#c6e6b0', props: ['🐭', '🧀', '🌀'], fx: '' },
  tower: { pose: 'cheer', wear: '', top: '#d7e4ff', mid: '#f2f6ff', ground: '#c9d6ff', props: ['☁️', '⭐', '🏰'], fx: 'sun' },
  adventure: { pose: 'cheer', wear: '', top: '#ffd8c2', mid: '#fff4ea', ground: '#8fd176', props: ['🍄', '🍓', '🏠'], fx: 'sun' },
  puzzle: { pose: 'think', wear: '', top: '#e7fff4', mid: '#fff8ee', ground: '#b7ebc8', props: ['🧩', '🖼️', '✨'], fx: '' },
  simon: { pose: 'listen', wear: '', top: '#e3f2ff', mid: '#f4f0ff', ground: '#c9e9c4', props: ['🐦', '🎵', '🌸'], fx: '' },
  snake: { pose: 'point', wear: '', top: '#e2f7da', mid: '#f4fff0', ground: '#b9e6a8', props: ['🐍', '🍎', '🌼'], fx: 'sun' },
  shop: { pose: 'wave', wear: 'wear-cap', top: '#fff1dc', mid: '#fff8ee', ground: '#f0c08a', props: ['🍎', '🍌', '🥕'], fx: 'sun' },
  feelings: { pose: 'idle', wear: '', top: '#ffe8df', mid: '#fff5f8', ground: '#ffd0c8', props: ['💖', '🤗', '⭐'], fx: 'sun' },
  story: { pose: 'listen', wear: '', top: '#efe7ff', mid: '#f7f2ff', ground: '#e4d8ff', props: ['📖', '🌙', '✨'], fx: 'stars' },
  salad: { pose: 'eat', wear: '', top: '#e5ffd8', mid: '#f4ffee', ground: '#8fd176', props: ['🍅', '🥒', '🥕'], fx: 'sun' },
  math: { pose: 'point', wear: '', top: '#c5ecff', mid: '#f3fbff', ground: '#b6e38a', props: ['🐄', '🐑', '➕'], fx: 'sun' },
  echo: { pose: 'listen', wear: '', top: '#dcfbe0', mid: '#f4fff5', ground: '#b9ecb0', props: ['🦜', '🐮', '🎤'], fx: '' },
  speak: { pose: 'listen', wear: '', top: '#d5f3ff', mid: '#f5fcff', ground: '#c6e7ff', props: ['🐱', '🍎', '🗣️'], fx: '' },
  sentence: { pose: 'talk', wear: '', top: '#d7f4ff', mid: '#f6fcff', ground: '#c9e8ff', props: ['👀', '🐶', '🍎'], fx: '' },
  morning: { pose: 'stretch', wear: 'wear-pjs', top: '#ffe7c4', mid: '#fff6ea', ground: '#e7c08a', props: ['🛏️', '☀️', '🧸'], fx: 'sun' },
  myday: { pose: 'wave', wear: '', top: '#ffe9cf', mid: '#f3faff', ground: '#c7e9a8', props: ['🌅', '☀️', '🧥'], fx: 'sun' },
  weather: { pose: 'wave', wear: '', top: '#c6ecff', mid: '#fff8e4', ground: '#b7e38a', props: ['☀️', '🧥', '☂️'], fx: 'sun' },
  laundry: { pose: 'point', wear: '', top: '#e7f6ff', mid: '#f7fbff', ground: '#d5ecff', props: ['🧦', '🧺', '✨'], fx: '' },
  fishing: { pose: 'point', wear: 'wear-cap', top: '#c5ecff', mid: '#eefaff', ground: '#7fd0f0', props: ['🐟', '🎣', '🫧'], fx: 'sun' }
};

/* אביזרים בתוך שטח המשחק, לא רק בפס למעלה */
const PLAY_PROPS = {
  restaurant: ['🍳', '✨', '🍅', '🥤'],
  shop: ['🪙', '🍎', '✨', '🧺'],
  treats: ['🍒', '✨', '🍦', '🍕'],
  salad: ['🍅', '🥒', '✨', '🥕'],
  dog: ['🦴', '🎾', '✨', '💖'],
  doctor: ['💊', '⭐', '🩺', '💖'],
  tidy: ['✨', '🧸', '📚', '👕'],
  princess: ['✨', '👑', '💖', '❄️'],
  feelings: ['💖', '⭐', '🤗', '✨'],
  morning: ['✨', '🌤️', '💤', '⭐'],
  weather: ['✨', '☁️', '🍃', '⭐'],
  myday: ['✨', '🌤️', '⭐', '🧦'],
  memory: ['✨', '💜', '⭐', '🃏'],
  shapes: ['✨', '⭐', '🔷', '💛'],
  simon: ['✨', '🎵', '⭐', '🐦'],
  snake: ['✨', '🍎', '⭐', '🌼'],
  diff: ['🔍', '✨', '⭐', '🖼️'],
  hide: ['✨', '🌳', '⭐', '🐰'],
  puzzle: ['✨', '🧩', '⭐', '🖼️'],
  dots: ['✨', '⭐', '1️⃣', '🖍️'],
  letters: ['✨', '🦉', '⭐', '✏️'],
  math: ['✨', '⭐', '🐑', '➕'],
  speak: ['✨', '💬', '⭐', '🐱'],
  echo: ['✨', '🦜', '⭐', '🎤'],
  sentence: ['✨', '👀', '⭐', '💬'],
  cars: ['✨', '🏁', '⭐', '💨'],
  tower: ['✨', '☁️', '⭐', '🏰'],
  adventure: ['✨', '🍄', '⭐', '🍓'],
  maze: ['✨', '🌿', '⭐', '🌀'],  // בלי גבינה ועכבר לקישוט, כדי שלא יתבלבלו עם העכבר והגבינה של המבוך
  balloons: ['✨', '🎈', '⭐', '🎉'],
  coloring: ['✨', '🖍️', '⭐', '🌈'],
  paint: ['✨', '🖌️', '⭐', '🎨'],
  music: ['✨', '🎵', '⭐', '🎶'],
  story: ['✨', '📖', '⭐', '🌙'],
  laundry: ['✨', '🧦', '🧺', '💧'],
  fishing: ['✨', '🐟', '🫧', '⭐']
};

const LIFE_SLIM = new Set(['cars', 'tower', 'adventure', 'snake', 'salad', 'paint', 'story', 'balloons', 'princess', 'dog', 'puzzle', 'echo']);
const LIFE_TALL = new Set(['feelings', 'speak', 'sentence', 'math', 'laundry']);
const LIFE_OWN = new Set(['morning', 'weather']);

const Life = {
  _booted: false,
  _last: 0,
  boy() { return typeof Gender !== 'undefined' && !!Gender.boy; },
  kid({ pose = 'idle', wear = '' } = {}) {
    const who = this.boy() ? 'boy' : 'girl';
    return `<div class="kid pose-${pose} ${who} ${wear}" data-kid aria-hidden="true"><div class="kid-bob">${KID_SVG}</div></div>`;
  },
  _kids(scope) {
    if (!scope) scope = document.getElementById('game') || document;
    if (scope.classList && scope.classList.contains('kid')) return [scope];
    return scope.querySelectorAll ? [...scope.querySelectorAll('.kid')] : [];
  },
  setPose(pose, scope) {
    this._kids(scope).forEach(k => {
      [...k.classList].forEach(c => { if (c.startsWith('pose-')) k.classList.remove(c); });
      k.classList.add('pose-' + pose);
    });
  },
  wear(scope, name) {
    this._kids(scope).forEach(k => k.classList.add(name));
  },
  react(kind) {
    const now = performance.now();
    if (now - this._last < 420) return;
    this._last = now;
    const cls = kind === 'oops' ? 'oops' : 'yay';
    document.querySelectorAll('.kid').forEach(k => {
      k.classList.remove('yay', 'oops');
      void k.offsetWidth;
      k.classList.add(cls);
    });
    const groot = document.getElementById('groot');
    if (groot) {
      const mark = kind === 'oops' ? 'play-no' : 'play-yes';
      groot.classList.remove('play-yes', 'play-no');
      void groot.offsetWidth;
      groot.classList.add(mark);
      clearTimeout(this._reactT);
      this._reactT = setTimeout(() => groot.classList.remove('play-yes', 'play-no'), 650);
    }
  },
  boot() {
    if (this._booted || typeof Sound === 'undefined') return;
    this._booted = true;
    const wrap = (name, kind) => {
      const orig = Sound[name];
      if (typeof orig !== 'function') return;
      Sound[name] = function () {
        const r = orig.apply(this, arguments);
        try { Life.react(kind); } catch (e) {}
        return r;
      };
    };
    ['ding', 'chime'].forEach(n => wrap(n, 'yay'));
    ['wrong', 'boing'].forEach(n => wrap(n, 'oops'));
    document.addEventListener('pointerdown', e => {
      const g = document.getElementById('groot');
      if (!g || !g.contains(e.target)) return;
      const b = e.target.closest('button, .food, .piece, .card3d, .tray, .sm-pad, .sp-item, .ld-sock');
      if (!b || b.classList.contains('dragging')) return;
      b.classList.remove('tap-pop');
      void b.offsetWidth;
      b.classList.add('tap-pop');
      setTimeout(() => b.classList.remove('tap-pop'), 280);
    }, true);
  },
  stamp(root, id) {
    if (!root || !PLAY_PROPS[id] || root.querySelector('.play-props')) return;
    const host = root.firstElementChild || root;
    if (host && getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const layer = document.createElement('div');
    layer.className = 'play-props pp-' + id;
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = PLAY_PROPS[id].map((p, i) => `<i style="--i:${i}">${p}</i>`).join('');
    (host || root).appendChild(layer);
  },
  clear() {
    const game = document.getElementById('game');
    if (!game) return;
    game.classList.remove('paused');
    game.removeAttribute('data-life');
    game.removeAttribute('data-mode');
    const strip = game.querySelector('.life-strip');
    if (strip) strip.remove();
  },
  attach(g, mode) {
    this.boot();
    const game = document.getElementById('game');
    const groot = document.getElementById('groot');
    if (!game || !groot || !g) return;
    const prev = game.querySelector('.life-strip');
    if (prev) prev.remove();
    game.dataset.life = g.id;
    game.dataset.mode = mode || 'play';
    if (mode === 'play') this.stamp(groot, g.id);
    if (LIFE_OWN.has(g.id) && mode === 'play') {
      groot.classList.remove('life-enter');
      void groot.offsetWidth;
      groot.classList.add('life-enter');
      return;
    }
    const base = LIFE_THEMES[g.id] || LIFE_THEMES.morning;
    const spec = mode === 'pick'
      ? { ...base, pose: 'point', props: [g.emoji || '⭐', '⭐', '🗺️'] }
      : base;
    const slim = mode === 'play' && LIFE_SLIM.has(g.id);
    const tall = mode === 'play' && LIFE_TALL.has(g.id);
    const strip = document.createElement('div');
    strip.className = 'life-strip' + (slim ? ' slim' : '') + (tall ? ' tall' : '') + (spec.fx ? ' fx-' + spec.fx : '');
    strip.setAttribute('aria-hidden', 'true');
    strip.style.background = `linear-gradient(${spec.top},${spec.mid} 62%,${spec.ground} 62%)`;
    strip.style.setProperty('--ground', spec.ground);
    const props = (spec.props || []).map(p => `<span>${p}</span>`).join('');
    strip.innerHTML = `<div class="life-props">${props}</div><div class="kid-slot">${this.kid({ pose: spec.pose, wear: spec.wear })}</div>`;
    game.insertBefore(strip, groot);
    groot.classList.remove('life-enter');
    void groot.offsetWidth;
    groot.classList.add('life-enter');
  }
};
window.Life = Life;
Life.boot();
