'use strict';
/* 🍔 ציורי האוכל שנבנה שכבה אחר שכבה (המבורגר, כוסות, גלידה). שאר האוכל מגיע מהתמונות ב-art/em */
const FoodArt = (() => {
  let ready = false;
  const init = () => {
    if (ready) return; ready = true;
    const v = (id, ...st) => `<linearGradient id="fd-${id}" x1="0" y1="0" x2="0" y2="1">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const r = (id, cx, cy, ...st) => `<radialGradient id="fd-${id}" cx="${cx}" cy="${cy}" r=".95">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
    Art.define(r('bun', .38, .12, [0, '#ffdf9e'], [.45, '#f3a94b'], [1, '#c8702a']) + v('bunB', [0, '#ffe3b0'], [.16, '#f7bd6a'], [1, '#cf7c33'])
      + r('patty', .4, .05, [0, '#a9683f'], [.5, '#7b4122'], [1, '#4f2511']) + v('let', [0, '#b9ec7a'], [.55, '#6fc447'], [1, '#3d9636']) + v('tom', [0, '#ff9b86'], [.35, '#f0493a'], [1, '#b9261f'])
      + `<linearGradient id="fd-cone" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#ffd698"/><stop offset=".5" stop-color="#f0ab58"/><stop offset="1" stop-color="#c97a32"/></linearGradient>`
      + `<linearGradient id="fd-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="#fff" stop-opacity=".35"/><stop offset=".75" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>`
      + v('choc', [0, '#8a4d2c'], [1, '#4b2413']) + v('cup', [0, '#ff9fc6'], [1, '#e84c8d']));
  };
  const svg = (w, h, body, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
  const LAYERS = {
    bb: () => svg(200, 50, `<path d="M4,6 Q4,2 10,2 H190 Q196,2 196,6 V16 Q196,48 154,48 H46 Q4,48 4,16Z" fill="url(#fd-bunB)"/><path d="M24,30 Q40,41 66,42" stroke="#fff" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/>`),
    bt: () => svg(200, 96, `<path d="M4,82 C0,22 52,2 100,2 S200,22 196,82 Q196,94 184,94 H16 Q4,94 4,82Z" fill="url(#fd-bun)"/><path d="M10,82 Q100,96 190,82 Q194,94 184,94 H16 Q6,94 10,82Z" fill="#fff" opacity=".22"/><ellipse cx="62" cy="28" rx="32" ry="12" fill="#fff" opacity=".42" transform="rotate(-18 62 28)"/>
      ${[[64, 46, -20], [98, 24, 8], [132, 44, 24], [104, 56, -6], [158, 62, 34], [38, 66, -34], [136, 20, 20]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy="1.6" rx="6.4" ry="3.8" fill="#b9661f" opacity=".5"/><ellipse rx="6" ry="3.5" fill="#fff4d2"/></g>`).join('')}`),
    patty: () => svg(216, 44, `<path d="M8,22 C4,8 20,4 40,5 C80,0 140,0 178,5 C202,4 212,10 208,23 C212,36 196,41 176,40 C140,44 76,44 40,40 C18,41 4,36 8,22Z" fill="url(#fd-patty)"/><path d="M28,13 Q90,6 176,12" stroke="#d99a6c" stroke-width="4" opacity=".55" fill="none" stroke-linecap="round"/><g fill="#3c1a0a" opacity=".45"><circle cx="52" cy="26" r="3"/><circle cx="92" cy="30" r="2.6"/><circle cx="128" cy="24" r="3"/><circle cx="164" cy="30" r="2.6"/></g>`),
    lettuce: () => svg(236, 40, `<path d="M6,8 Q118,-4 230,8 Q236,22 222,30 Q212,38 202,26 Q190,40 178,27 Q164,42 152,27 Q138,42 126,27 Q112,42 100,27 Q86,42 74,27 Q62,40 50,26 Q38,40 26,28 Q0,28 6,8Z" fill="url(#fd-let)"/><path d="M18,12 Q118,2 218,12" stroke="#e2ffb4" stroke-width="4" opacity=".7" fill="none" stroke-linecap="round"/>`),
    tomato: () => svg(208, 30, `<rect x="2" y="3" width="108" height="24" rx="12" fill="url(#fd-tom)"/><rect x="96" y="2" width="110" height="25" rx="12" fill="url(#fd-tom)"/><path d="M18,9 H86 M116,8 H184" stroke="#ffd0c2" stroke-width="4" opacity=".75" stroke-linecap="round"/>`)
  };
  const drink = c => svg(90, 150, `<path d="M50,44 L62,6 Q63,2 68,2 H80" stroke="#ff6b9a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M54,32 L58,18" stroke="#fff" stroke-width="8"/>
    <path d="M8,44 H82 L73,138 Q72,148 62,148 H28 Q18,148 17,138Z" fill="${Art.tone(c)}"/><path d="M18,58 L25,132" stroke="#fff" stroke-width="8" opacity=".5" stroke-linecap="round"/><circle cx="50" cy="98" r="17" fill="#fff" opacity=".9"/><path d="M50,106 C42,100 40,97 40,93.500 A5,5 0 0 1 50,91.500 A5,5 0 0 1 60,93.500 C60,97 58,100 50,106Z" fill="${c}"/>
    <rect x="2" y="34" width="86" height="15" rx="7.500" fill="${Art.mix(c, '#ffffff', .55)}"/><rect x="8" y="37" width="50" height="4" rx="2" fill="#fff" opacity=".8"/>`, 'fd-drink');
  const pattyTop = () => svg(120, 90, `<path d="M8,42 V52 Q8,84 60,84 Q112,84 112,52 V42Z" fill="#53260f"/><ellipse cx="60" cy="42" rx="52" ry="32" fill="url(#fd-patty)"/><g stroke="#46200d" stroke-width="7" opacity=".55" stroke-linecap="round"><path d="M28,32 L62,62 M48,20 L88,56 M74,16 L102,40"/></g><ellipse cx="40" cy="26" rx="18" ry="6" fill="#fff" opacity=".22" transform="rotate(-22 40 26)"/>`, 'fd-patty');

  /* ---------- גלידה ---------- */
  const hash = i => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
  const ball = (y, c, extra = '') => `<path d="M48,${y + 20} C40,${y - 74} 200,${y - 74} 192,${y + 20} C196,${y + 34} 182,${y + 40} 174,${y + 28} C168,${y + 46} 150,${y + 44} 146,${y + 30} C140,${y + 50} 118,${y + 48} 114,${y + 31} C108,${y + 46} 88,${y + 44} 84,${y + 29} C76,${y + 42} 46,${y + 38} 48,${y + 20}Z" fill="${Art.tone(c)}"/>
    <ellipse cx="88" cy="${y - 24}" rx="19" ry="11" transform="rotate(-34 88 ${y - 24})" fill="#fff" opacity=".6"/><circle cx="68" cy="${y + 2}" r="5" fill="#fff" opacity=".45"/>
    <g stroke="${Art.mix(c, '#6a2560', .3)}" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"><path d="M132,${y - 32} q10,2 14,10 M160,${y - 4} q-2,10 -12,12 M108,${y + 8} q8,5 17,1"/></g>${extra}`;
  function iceCream({ cont, scoops, spr, syrup, cherry, extras }, drop) {
    init();
    const SPR = ['#ff4d8d', '#ffd23f', '#4cc9f0', '#2ec27e', '#9b5de5', '#ffffff'], n = scoops.length, step = 58;
    const H = Math.max(400, 236 + n * step + 74), rim = H - 176, base = i => rim - 14 - i * step, topY = base(n - 1);
    let out = cont === 'cone'
      ? `<ellipse cx="120" cy="${H - 9}" rx="62" ry="8" fill="#5a2050" opacity=".16"/><clipPath id="fd-cc"><path d="M56,${rim} H184 L128,${rim + 154} Q120,${rim + 166} 112,${rim + 154}Z"/></clipPath><g clip-path="url(#fd-cc)"><rect x="50" y="${rim}" width="140" height="170" fill="url(#fd-cone)"/><g stroke="#b56a28" stroke-width="4" opacity=".7">${[-3, -2, -1, 0, 1, 2, 3, 4, 5].map(k => `<path d="M${40 + k * 28},${rim} l110,170 M${200 - k * 28},${rim} l-110,170"/>`).join('')}</g><path d="M66,${rim} L122,${rim + 150}" stroke="#fff" stroke-width="10" opacity=".3"/></g>
         <path d="M66,${H - 104} H174 L166,${H - 22} Q165,${H - 10} 152,${H - 10} H88 Q75,${H - 10} 74,${H - 22}Z" fill="url(#fd-glass)" stroke="#fff" stroke-width="3" stroke-opacity=".9"/>`
      : `<ellipse cx="120" cy="${H - 9}" rx="72" ry="9" fill="#5a2050" opacity=".18"/><path d="M96,${H - 44} H144 L150,${H - 22} H90Z" fill="url(#fd-cup)"/><rect x="70" y="${H - 26}" width="100" height="16" rx="8" fill="url(#fd-cup)"/><path d="M38,${rim} H202 Q200,${H - 40} 120,${H - 40} Q40,${H - 40} 38,${rim}Z" fill="url(#fd-cup)"/>${[70, 104, 138, 172].map((x, i) => `<circle cx="${x - 2}" cy="${rim + 44 + (i % 2) * 22}" r="8" fill="#fff" opacity=".85"/>`).join('')}<path d="M54,${rim + 18} Q58,${rim + 66} 84,${rim + 92}" stroke="#fff" stroke-width="8" opacity=".5" fill="none" stroke-linecap="round"/><rect x="32" y="${rim - 6}" width="176" height="15" rx="7.500" fill="#ffc6de"/>`;
    scoops.forEach((c, i) => {
      const y = base(i); let x = '';
      if (spr) for (let k = 0; k < 9; k++) x += `<rect x="-3" y="-8" width="6" height="16" rx="3" fill="${SPR[(k + i) % 6]}" transform="translate(${72 + hash(i * 17 + k) * 98} ${y - 34 + hash(i * 29 + k * 3) * 46}) rotate(${hash(i + k * 7) * 180})"/>`;
      if (i === n - 1 && syrup) x = `<path d="M60,${y - 12} C66,${y - 62} 174,${y - 62} 180,${y - 12} C181,${y + 6} 168,${y + 8} 166,${y - 8} C163,${y + 22} 146,${y + 24} 145,${y - 6} C142,${y + 8} 128,${y + 8} 126,${y - 4} C124,${y + 28} 104,${y + 26} 103,${y - 6} C101,${y + 6} 88,${y + 6} 87,${y - 8} C84,${y + 12} 60,${y + 10} 60,${y - 12}Z" fill="url(#fd-choc)"/><path d="M84,${y - 34} Q100,${y - 47} 124,${y - 47}" stroke="#fff" stroke-width="7" opacity=".5" fill="none" stroke-linecap="round"/>` + x;
      let back = '';
      if (i === n - 1) {
        const P = [[190, -46, 26, 44], [52, -44, -24, 40], [160, -62, 12, 38], [82, -64, -12, 38], [198, -8, 40, 36]];
        back = extras.map((e, k) => { const [px, py, a, z] = P[k % 5]; return `<g transform="rotate(${a} ${px} ${y + py})">${Art.svg(e, px, y + py, z * 1.35)}</g>`; }).join('');
      }
      out += `<g class="${i === drop ? 'ic-drop' : ''}">${back}${ball(y, c, x)}</g>`;
    });
    if (cherry && n) out += `<g class="${cherry === 'new' ? 'ic-drop' : ''}">${Art.svg('🍒', 124, topY - 72, 50)}</g>`;
    return svg(240, H, out, 'icsvg');
  }
  return { layer: k => { init(); return LAYERS[k](); }, drink: c => { init(); return drink(c); }, patty: () => { init(); return pattyTop(); }, iceCream, scoop: c => svg(150, 116, ball(66, c).replace(/^/, '<g transform="translate(-45 0)">') + '</g>', 'fd-scoop') };
})();
