'use strict';
/* דמות אחת (בת או בן) וסצנה לכל משחק. התנועה ב-CSS: transform / opacity / translate.
   הדמות מצוירת פעם אחת, באותו ציור של הילדה במסך הפתיחה, ולובשת שכבות לפי הכיתות wear-*.
   הזרועות מסתובבות סביב הכתף (101,208) ו-(179,208) בקואורדינטות של הציור, ולכן לא מתנתקות מהגוף בשום תנוחה. */

const KID_SKIN = '#ffdcc8', KID_ARM = '#ffd8c4', KID_HAIR = '#8a5a44';

/* חלקים משותפים למסך הפתיחה (app.js) ולדמות שבמשחקים */
const KID_PARTS = {
  dress: `<path d="M108,198 Q140,184 172,198 L204,298 Q186,312 172,304 Q156,316 140,306 Q124,316 108,304 Q94,312 76,298Z" fill="#cdbaff"/>
    <g fill="#fff" opacity=".7"><circle cx="118" cy="262" r="4"/><circle cx="150" cy="252" r="4"/><circle cx="168" cy="272" r="4"/><circle cx="128" cy="286" r="4"/><circle cx="186" cy="292" r="4"/><circle cx="96" cy="292" r="4"/><circle cx="152" cy="294" r="4"/></g>
    <path d="M104,232 Q140,244 176,232 L178,240 Q140,252 102,240Z" fill="#ffb3c7"/>
    <path d="M118,196 Q140,214 162,196 Q152,204 140,204 Q128,204 118,196Z" fill="#fff"/>`,
  tee: `<path d="M104,256 H176 L180,304 Q162,310 145,304 L140,284 L135,304 Q118,310 100,304Z" fill="#6f8fe0"/>
    <path d="M107,200 Q140,186 173,200 L178,264 Q140,274 102,264Z" fill="#7fd6b0"/>
    <path d="M118,196 Q140,214 162,196 Q152,204 140,204 Q128,204 118,196Z" fill="#fff"/>
    <path d="M140,216 l5.6,11.4 12.6,1.8 -9.1,8.9 2.1,12.5 -11.2,-5.9 -11.2,5.9 2.1,-12.5 -9.1,-8.9 12.6,-1.8z" fill="#fff3a6"/>`,
  socks: `<rect x="119" y="334" width="19" height="22" rx="7" fill="#fff"/><rect x="143" y="334" width="19" height="22" rx="7" fill="#fff"/>`,
  shoes: c => `<path d="M108,366 q0,-14 18,-14 q14,0 14,12 v4 h-28 q-4,0 -4,-2z" fill="${c}"/><path d="M142,364 q0,-12 14,-12 q18,0 18,14 q0,2 -4,2 h-28z" fill="${c}"/>`,
  hairBackGirl: `<ellipse cx="72" cy="150" rx="18" ry="30" fill="${KID_HAIR}" transform="rotate(16 72 150)"/><ellipse cx="208" cy="150" rx="18" ry="30" fill="${KID_HAIR}" transform="rotate(-16 208 150)"/><circle cx="140" cy="116" r="66" fill="${KID_HAIR}"/>`,
  hairBackBoy: `<circle cx="140" cy="112" r="62" fill="${KID_HAIR}"/>`,
  face: `<circle cx="84" cy="130" r="10" fill="#ffd0b8"/><circle cx="196" cy="130" r="10" fill="#ffd0b8"/><circle cx="140" cy="124" r="58" fill="${KID_SKIN}"/>`,
  hairFrontGirl: `<path d="M82,112 Q86,58 140,56 Q196,58 198,112 Q182,86 156,90 Q144,76 124,92 Q102,88 82,112Z" fill="${KID_HAIR}"/>
    <g fill="#ff8fb5"><path d="M74,108 l-14,-12 l2,22z"/><path d="M74,108 l14,-12 l-2,22z"/></g><circle cx="74" cy="108" r="5" fill="#ffd36e"/>
    <g fill="#ff8fb5"><path d="M206,108 l-14,-12 l2,22z"/><path d="M206,108 l14,-12 l-2,22z"/></g><circle cx="206" cy="108" r="5" fill="#ffd36e"/>`,
  hairFrontBoy: `<path d="M80,116 Q78,54 140,50 Q202,54 200,116 Q196,96 184,88 Q166,100 146,86 Q124,102 98,90 Q86,98 80,116Z" fill="${KID_HAIR}"/><path d="M128,54 Q136,36 154,40 Q148,46 152,56Z" fill="${KID_HAIR}"/>`,
  brows: `<path d="M108,108 q10,-7 20,-1 M152,107 q10,-6 20,1" stroke="#7a4a36" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  eyes: `<ellipse cx="118" cy="128" rx="9" ry="11" fill="#3b2f4a"/><ellipse cx="162" cy="128" rx="9" ry="11" fill="#3b2f4a"/>
    <circle cx="121" cy="123" r="3.4" fill="#fff"/><circle cx="165" cy="123" r="3.4" fill="#fff"/><circle cx="115" cy="132" r="1.6" fill="#fff"/><circle cx="159" cy="132" r="1.6" fill="#fff"/>`,
  cheeks: `<ellipse cx="140" cy="141" rx="4" ry="3" fill="#f4b49a"/><ellipse cx="102" cy="148" rx="11" ry="6.5" fill="#ffa9c2" opacity=".75"/><ellipse cx="178" cy="148" rx="11" ry="6.5" fill="#ffa9c2" opacity=".75"/>`,
  smile: `<path d="M125,152 Q140,170 155,152 Q140,158 125,152Z" fill="#e07a8f"/><path d="M133,160 Q140,165 147,160 Q140,157 133,160Z" fill="#ff9fb2"/>`
};

/* הראש לבדו, למסך "ילדה או ילד" ולהגדרות */
function kidHead(boy) {
  const P = KID_PARTS;
  return Art.shade(`<svg class="kid-head" viewBox="46 32 188 156" aria-hidden="true">${boy ? P.hairBackBoy : P.hairBackGirl}${P.face}${boy ? P.hairFrontBoy : P.hairFrontGirl}${P.brows}${P.eyes}${P.cheeks}${P.smile}</svg>`);
}

const kidArm = (side, x) => `<g class="arm arm-${side}">
    <rect x="${x - 9}" y="204" width="18" height="62" rx="9" fill="${KID_ARM}"/><circle cx="${x}" cy="266" r="11" fill="${KID_ARM}"/>
    <circle class="sleeve sleeve-dress" cx="${x}" cy="208" r="14" fill="#bba6f7"/>
    <circle class="sleeve sleeve-tee" cx="${x}" cy="208" r="14" fill="#63c39a"/>
    <circle class="sleeve sleeve-shirt" cx="${x}" cy="209" r="15" fill="#4fb2f2"/>
    <rect class="sleeve sleeve-pj" x="${x - 13}" y="196" width="26" height="54" rx="12" fill="#ff8fb8"/>
    <rect class="sleeve sleeve-coat" x="${x - 14}" y="194" width="28" height="60" rx="13" fill="#d94f3f"/>
    <rect class="sleeve sleeve-doc" x="${x - 14}" y="194" width="28" height="58" rx="13" fill="#eef4fa"/>
    <circle class="glove" cx="${x}" cy="266" r="13.5" fill="#5bb7f0"/>
    ${side === 'r' ? `<g class="brush" transform="rotate(35 ${x - 22} 250)"><rect x="${x - 24}" y="246" width="44" height="7" rx="3.5" fill="#4cc9f0"/><rect x="${x + 18}" y="243" width="13" height="13" rx="3" fill="#fff" stroke="#cfe6f5" stroke-width="1.5"/></g>` : ''}
  </g>`;

const KID_SVG = `<svg class="kid-svg" viewBox="0 0 280 400" aria-hidden="true">
  <ellipse class="shadow" cx="140" cy="376" rx="60" ry="9" fill="rgba(59,47,74,.16)"/>
  <g class="umbrella"><rect x="33" y="40" width="7" height="206" rx="3.5" fill="#8a6a5a"/><path d="M-34,66 Q36,-30 108,66 Q96,56 84,66 Q72,54 60,66 Q48,54 36,66 Q24,54 12,66 Q0,54 -12,66 Q-24,56 -34,66Z" fill="#ff7aa8"/></g>
  <rect class="leg" x="120" y="286" width="17" height="80" rx="8.5" fill="#ffd8c4"/><rect class="leg" x="144" y="286" width="17" height="80" rx="8.5" fill="#ffd8c4"/>
  <ellipse class="foot" cx="126" cy="363" rx="13" ry="7" fill="#ffd8c4"/><ellipse class="foot" cx="155" cy="363" rx="13" ry="7" fill="#ffd8c4"/>
  <g class="socks">${KID_PARTS.socks}</g>
  <g class="shoes shoes-girl">${KID_PARTS.shoes('#ff9fc0')}</g><g class="shoes shoes-boy">${KID_PARTS.shoes('#5b7bd0')}</g>
  <g class="boots"><path d="M114,322 h25 v46 h-31 q-4,0 -2,-8 q2,-8 8,-10z" fill="#ffd23f"/><path d="M142,322 h25 v28 q6,2 8,10 q2,8 -2,8 h-31z" fill="#ffd23f"/><path d="M114,328 h25 M142,328 h25" stroke="#f0b400" stroke-width="5"/></g>
  <path class="neck" d="M132,170 h16 v26 h-16z" fill="#ffd8c4"/>
  <g class="base"><path d="M104,254 H176 L179,296 Q162,302 145,296 L140,280 L135,296 Q118,302 101,296Z" fill="#ffd98a"/><path d="M110,200 Q124,206 126,196 Q140,206 154,196 Q156,206 170,200 L175,260 Q140,268 105,260Z" fill="#fff" stroke="#ece4f5" stroke-width="2"/></g>
  <path class="shorts" d="M103,252 H177 L181,300 Q162,306 145,300 L140,280 L135,300 Q118,306 99,300Z" fill="#5a8be8"/>
  <g class="pj-bot"><path d="M104,250 H176 L174,352 Q160,356 146,352 L140,288 L134,352 Q120,356 106,352Z" fill="#ff9fc4"/><path d="M118,254 V350 M162,254 V350" stroke="#fff" stroke-width="5" opacity=".75"/></g>
  <g class="pj-top"><path d="M106,200 Q140,186 174,200 L179,264 Q140,274 101,264Z" fill="#ff9fc4"/><path d="M122,196 V268 M140,192 V270 M158,196 V268" stroke="#fff" stroke-width="5" opacity=".75"/></g>
  <g class="dress">${KID_PARTS.dress}</g>
  <g class="tee">${KID_PARTS.tee}</g>
  <g class="shirt"><path d="M106,200 Q140,186 174,200 L179,264 Q140,274 101,264Z" fill="#6ec6ff"/><path d="M118,196 Q140,214 162,196 Q152,204 140,204 Q128,204 118,196Z" fill="#fff"/><circle cx="140" cy="234" r="12" fill="#ffe27a"/></g>
  <g class="coat"><path d="M104,198 Q140,182 176,198 L190,300 Q140,314 90,300Z" fill="#ee6a57"/><path d="M140,192 V306" stroke="#d94f3f" stroke-width="4"/><circle cx="150" cy="222" r="4.5" fill="#ffd23f"/><circle cx="150" cy="248" r="4.5" fill="#ffd23f"/><circle cx="150" cy="274" r="4.5" fill="#ffd23f"/></g>
  <g class="doc"><path d="M104,198 Q140,182 176,198 L190,302 Q140,314 90,302Z" fill="#fff" stroke="#d5e6f2" stroke-width="2.5"/><path d="M140,196 V308" stroke="#d5e6f2" stroke-width="3"/><rect x="155" y="228" width="7" height="21" rx="2" fill="#ff6b8a"/><rect x="148" y="235" width="21" height="7" rx="2" fill="#ff6b8a"/><path d="M120,194 Q114,226 128,240" stroke="#7a8aa0" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="129" cy="243" r="6" fill="#7a8aa0"/></g>
  <g class="head">
    <g class="hair-girl">${KID_PARTS.hairBackGirl}</g><g class="hair-boy">${KID_PARTS.hairBackBoy}</g>
    ${KID_PARTS.face}
    <g class="hair-girl">${KID_PARTS.hairFrontGirl}</g><g class="hair-boy">${KID_PARTS.hairFrontBoy}</g>
    <g class="brow">${KID_PARTS.brows}</g>
    <path class="brow-sad" d="M108,109 q10,-3 19,-9 M153,100 q9,6 19,9" stroke="#7a4a36" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path class="brow-angry" d="M107,102 q12,1 21,7 M152,109 q9,-6 21,-7" stroke="#7a4a36" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <g class="eyes">${KID_PARTS.eyes}</g>
    <path class="eyes-shut" d="M108,129 q10,9 20,0 M152,129 q10,9 20,0" stroke="#3b2f4a" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${KID_PARTS.cheeks}
    <g class="mouth mouth-smile">${KID_PARTS.smile}</g>
    <g class="mouth mouth-open"><ellipse cx="140" cy="159" rx="11" ry="9" fill="#c75a72"/><ellipse cx="140" cy="164" rx="7" ry="4" fill="#ff9fb2"/></g>
    <path class="mouth mouth-frown" d="M128,162 q12,-9 24,0" stroke="#d0687f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse class="mouth mouth-oh" cx="140" cy="160" rx="7" ry="9" fill="#c75a72"/>
    <g class="glasses"><circle cx="118" cy="128" r="18" fill="#fff" fill-opacity=".25" stroke="#6a5a86" stroke-width="4"/><circle cx="162" cy="128" r="18" fill="#fff" fill-opacity=".25" stroke="#6a5a86" stroke-width="4"/><path d="M136,126 q4,-4 8,0" stroke="#6a5a86" stroke-width="4" fill="none"/></g>
    <g class="cap"><path d="M78,92 Q76,42 140,40 Q204,42 202,92 Q140,72 78,92Z" fill="#ff7aa8"/><path d="M72,94 Q140,62 208,94 Q210,104 200,102 Q140,80 80,102 Q70,104 72,94Z" fill="#ff5d92"/><circle cx="140" cy="41" r="5" fill="#ff5d92"/></g>
    <g class="chef"><circle cx="108" cy="36" r="20" fill="#fff"/><circle cx="172" cy="36" r="20" fill="#fff"/><circle cx="140" cy="26" r="25" fill="#fff"/><path d="M98,40 H182 L178,74 Q140,64 102,74Z" fill="#fff"/><path d="M102,74 Q140,64 178,74 L177,64 Q140,54 103,64Z" fill="#eadff2"/></g>
  </g>
  <g class="scarf"><path d="M104,184 Q140,204 176,184 Q182,196 174,204 Q140,220 106,204 Q98,196 104,184Z" fill="#8f7be0"/><path d="M156,204 L174,200 L180,250 L160,252Z" fill="#7c66d0"/><path d="M161,246 l18,-2 M162,252 l18,-2" stroke="#fff" stroke-width="2.5" opacity=".7"/></g>
  <g class="bowl"><path d="M106,246 H174 Q172,280 140,280 Q108,280 106,246Z" fill="#7cc8ff"/><ellipse cx="140" cy="246" rx="34" ry="9" fill="#fff"/><circle cx="130" cy="245" r="5" fill="#ffc76b"/><circle cx="144" cy="247" r="5" fill="#ff9f7a"/><circle cx="154" cy="244" r="4" fill="#ffc76b"/></g>
  ${kidArm('l', 101)}${kidArm('r', 179)}
  <g class="bubbles"><circle cx="112" cy="166" r="7" fill="#fff"/><circle cx="98" cy="154" r="5" fill="#e7f8ff"/><circle cx="124" cy="176" r="5" fill="#fff"/></g>
</svg>`;

/* מה הדמות לובשת במסך השלבים של כל משחק */
const LIFE_WEAR = { restaurant: 'wear-chef', doctor: 'wear-doc', cars: 'wear-cap', shop: 'wear-cap', fishing: 'wear-cap', diff: 'wear-glasses' };

/* המשחקים שבהם הדמות משתתפת במשחק עצמו (מדברת, מקשיבה, מגיבה לרגש), ולכן יש לה מקום מעל המשחק.
   בשאר המשחקים אין פס דמות ואין אימוג'ים מרחפים: הם הסתירו פריטים והסיחו את הדעת. */
const LIFE_STAGE = {
  feelings: { pose: 'think', top: '#ffe8df', mid: '#fff5f8', ground: '#ffd0c8' },
  math: { pose: 'think', top: '#c5ecff', mid: '#f3fbff', ground: '#b6e38a' },
  speak: { pose: 'listen', top: '#d5f3ff', mid: '#f5fcff', ground: '#c6e7ff' },
  sentence: { pose: 'talk', top: '#d7f4ff', mid: '#f6fcff', ground: '#c9e8ff' }
};

const Life = {
  _booted: false,
  _last: 0,
  boy() { return typeof Gender !== 'undefined' && !!Gender.boy; },
  kid({ pose = 'idle', wear = '' } = {}) {
    const who = this.boy() ? 'boy' : 'girl';
    // own: הבגדים הרגילים של הדמות. במשחקי ההלבשה (base / wear-pjs) מתחילים בלעדיהם
    const own = /\b(base|wear-pjs)\b/.test(wear) ? '' : 'own';
    return `<div class="kid pose-${pose} ${who} ${own} ${wear}" data-kid aria-hidden="true"><div class="kid-bob">${Art.shade(KID_SVG)}</div></div>`;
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
  pickWear(id) { return LIFE_WEAR[id] || ''; },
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
    const spec = mode === 'play' && LIFE_STAGE[g.id];
    if (spec) {
      const strip = document.createElement('div');
      strip.className = 'life-strip';
      strip.setAttribute('aria-hidden', 'true');
      strip.style.background = `linear-gradient(${spec.top},${spec.mid})`;
      strip.style.setProperty('--ground', spec.ground);
      strip.innerHTML = `<div class="kid-slot">${this.kid({ pose: spec.pose })}</div>`;
      game.insertBefore(strip, groot);
    }
    groot.classList.remove('life-enter');
    void groot.offsetWidth;
    groot.classList.add('life-enter');
  }
};
window.Life = Life;
Life.boot();
