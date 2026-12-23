'use strict';
/* 🎨 הרקעים של המשחקים: שפה אחת לכולם – אור רך מלמעלה, צבעים עם עומק, וקדמה שקטה כדי שהמשחק עצמו יבלוט.
   כל סצנה היא ציור SVG אחד שלא זז (מצויר פעם אחת), ומעליו כמה שכבות קטנות שזזות ב-transform בלבד.
   כך התנועה חלקה גם בטלפון פשוט. הציור הוא 1000×900, מוצמד למטה ולאמצע: בטלפון רואים את 500 היחידות האמצעיות. */
const Scenes = (() => {
  const lin = (id, a, b, x = 0) => `<linearGradient id="sc-${id}" x1="0" y1="0" x2="${x}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rad = (id, a, b, c) => `<radialGradient id="sc-${id}" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const DEFS = `<defs>
    ${rad('leaf', '#b9ec8f', '#6cc568', '#3f9e5b')}${rad('leaf2', '#d3f3a0', '#8ed36c', '#57b061')}${rad('pine', '#8fdcb4', '#3fae86', '#23806a')}
    ${lin('trunk', '#c98f5f', '#8d5a3a', .4)}${lin('hillA', '#c3ecc9', '#9bd8b0')}${lin('hillB', '#a9e08d', '#74c56c')}${lin('hillC', '#92d873', '#54ad57')}
    ${rad('bloomP', '#ffd3e6', '#ff8fbd', '#ee5f9b')}${rad('bloomY', '#fff3b5', '#ffd04f', '#f2a81f')}${rad('bloomW', '#ffffff', '#f3efff', '#cfc6ee')}${rad('bloomV', '#e4d5ff', '#b08cf5', '#8359d6')}
    ${lin('wood', '#f0c493', '#d49a62')}${lin('woodD', '#c98e5b', '#9d683f')}${lin('white', '#ffffff', '#e9eef8')}${lin('glass', '#a9deff', '#e6f7ff')}
    ${rad('pot', '#ffc2a0', '#f08a63', '#cf6243')}${rad('sunny', '#fffbe0', '#ffe27a', '#ffc53d')}
  </defs>`;

  /* ---------- חלקים שחוזרים ---------- */
  const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) scale(${s})${r ? ` rotate(${r})` : ''}">${body}</g>`;
  const tree = (x, y, s, g = 'leaf') => at(x, y, s, `<ellipse cx="0" cy="2" rx="58" ry="10" fill="#1d5b45" opacity=".16"/>
    <path d="M-11,0 Q-7,-50 -9,-86 H9 Q7,-50 12,0 Z" fill="url(#sc-trunk)"/>
    <circle cx="-34" cy="-96" r="38" fill="url(#sc-${g})"/><circle cx="36" cy="-98" r="40" fill="url(#sc-${g})"/><circle cx="0" cy="-138" r="50" fill="url(#sc-${g})"/><circle cx="2" cy="-92" r="38" fill="url(#sc-${g})"/>`);
  const pine = (x, y, s) => at(x, y, s, `<ellipse cx="0" cy="2" rx="40" ry="8" fill="#1d5b45" opacity=".16"/><rect x="-7" y="-26" width="14" height="28" rx="5" fill="url(#sc-trunk)"/>
    <path d="M0,-168 Q8,-168 30,-122 Q36,-108 22,-108 H-22 Q-36,-108 -30,-122 Q-8,-168 0,-168Z M0,-132 Q9,-132 42,-76 Q50,-60 32,-60 H-32 Q-50,-60 -42,-76 Q-9,-132 0,-132Z M0,-90 Q10,-90 54,-32 Q62,-16 42,-16 H-42 Q-62,-16 -54,-32 Q-10,-90 0,-90Z" fill="url(#sc-pine)"/>`);
  const bush = (x, y, s, g = 'leaf') => at(x, y, s, `<ellipse cx="0" cy="2" rx="74" ry="9" fill="#1d5b45" opacity=".15"/><circle cx="-42" cy="-22" r="26" fill="url(#sc-${g})"/><circle cx="42" cy="-20" r="25" fill="url(#sc-${g})"/><circle cx="0" cy="-34" r="38" fill="url(#sc-${g})"/><rect x="-62" y="-20" width="124" height="22" rx="11" fill="url(#sc-${g})"/>`);
  const flower = (x, y, s, c = 'P') => at(x, y, s, `<path d="M0,0 Q3,-16 0,-32" stroke="#4fa35a" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M1,-10 Q15,-20 18,-9 Q9,-3 1,-10Z" fill="#69bf67"/>
    ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10.5" rx="7.6" ry="10" transform="translate(0 -40) rotate(${a})" fill="url(#sc-bloom${c})"/>`).join('')}<circle cx="0" cy="-40" r="6.4" fill="${c === 'Y' ? '#e88b2c' : '#ffd758'}"/>`);
  const grass = (x, y, s) => at(x, y, s, '<path d="M-14,0 Q-13,-14 -20,-22 Q-7,-16 -7,0 M-5,0 Q-3,-20 0,-30 Q5,-18 5,0 M6,0 Q8,-13 17,-20 Q14,-8 14,0Z" fill="#5cb45f"/>');
  const plant = (x, y, s) => at(x, y, s, `<ellipse cx="0" cy="2" rx="38" ry="7" fill="#5a3a5a" opacity=".14"/>
    ${[-62, -34, -8, 20, 46].map((a, i) => `<path d="M0,-44 Q${-16},-86 0,-${116 - Math.abs(a) * .5} Q16,-86 0,-44Z" transform="rotate(${a} 0 -44)" fill="url(#sc-${i % 2 ? 'leaf2' : 'leaf'})"/>`).join('')}
    <path d="M-28,-48 H28 L21,-4 Q20,2 13,2 H-13 Q-20,2 -21,-4Z" fill="url(#sc-pot)"/><rect x="-33" y="-55" width="66" height="14" rx="7" fill="url(#sc-pot)"/>`);
  const win = (x, y, w, h, arch) => {
    const r = arch ? w / 2 : 22, inner = w - 24;
    return `<g transform="translate(${x} ${y})"><path d="M0,${h} V${r} A${r},${r} 0 0 1 ${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h}Z" fill="url(#sc-white)"/>
      <clipPath id="sc-w${x | 0}"><path d="M12,${h - 12} V${r} A${r - 12},${r - 12} 0 0 1 ${r},12 H${w - r} A${r - 12},${r - 12} 0 0 1 ${w - 12},${r} V${h - 12}Z"/></clipPath>
      <g clip-path="url(#sc-w${x | 0})"><rect width="${w}" height="${h}" fill="url(#sc-glass)"/><circle cx="${w * .72}" cy="${h * .28}" r="${w * .11}" fill="url(#sc-sunny)"/>
      <path d="M0,${h * .72} Q${w * .3},${h * .52} ${w * .55},${h * .68} T${w},${h * .62} V${h} H0Z" fill="url(#sc-hillA)"/><path d="M0,${h * .86} Q${w * .4},${h * .7} ${w},${h * .82} V${h} H0Z" fill="url(#sc-hillB)"/>
      <path d="M${12},12 L${inner * .5},12 L${12},${h * .5}Z" fill="#fff" opacity=".28"/></g>
      <path d="M${w / 2},8 V${h - 8} M8,${h * .5} H${w - 8}" stroke="#fff" stroke-width="9"/><rect x="-12" y="${h - 6}" width="${w + 24}" height="16" rx="8" fill="url(#sc-white)"/></g>`;
  };
  const shelf = (x, y, w, body) => `<g transform="translate(${x} ${y})">${body}<rect x="0" y="0" width="${w}" height="13" rx="6.5" fill="url(#sc-wood)"/><rect x="8" y="13" width="${w - 16}" height="7" fill="#7a4a2c" opacity=".1"/></g>`;
  const jar = (x, w, h, a, b) => `<g transform="translate(${x} 0)"><rect x="0" y="${-h}" width="${w}" height="${h}" rx="9" fill="${b}"/><rect x="0" y="${-h}" width="${w * .55}" height="${h}" rx="9" fill="${a}"/><rect x="${w * .16}" y="${-h + 8}" width="${w * .14}" height="${h - 18}" rx="3" fill="#fff" opacity=".6"/><rect x="${w * .12}" y="${-h - 9}" width="${w * .76}" height="12" rx="5" fill="url(#sc-white)"/></g>`;
  const book = (x, w, h, c, r = 0) => `<g transform="translate(${x} 0) rotate(${r})"><rect y="${-h}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${w * .2}" y="${-h + 8}" width="${w * .6}" height="5" rx="2" fill="#fff" opacity=".6"/></g>`;
  const blocks = x => `<g transform="translate(${x} 0)"><rect y="-34" width="34" height="34" rx="7" fill="#ff9db0"/><rect x="36" y="-34" width="34" height="34" rx="7" fill="#8fc8ff"/><rect x="18" y="-68" width="34" height="34" rx="7" fill="#ffd56b"/><circle cx="17" cy="-17" r="7" fill="#fff" opacity=".7"/><path d="M46,-10 L53,-25 L60,-10Z" fill="#fff" opacity=".7"/></g>`;
  const bunting = (y, cols) => { let s = `<path d="M0,${y} Q250,${y + 58} 500,${y + 10} T1000,${y}" stroke="#fff" stroke-width="4" fill="none" opacity=".9"/>`; for (let i = 0; i < 20; i++) { const x = 25 + i * 50, t = x / 500, yy = x < 500 ? (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + 58) + t * t * (y + 10) : y + 10 + (y - y - 38) * 0 + Math.sin((x - 500) / 500 * Math.PI) * -26 - (x - 500) / 500 * 10; s += `<path d="M${x - 17},${yy} H${x + 17} L${x},${yy + 34}Z" fill="${cols[i % cols.length]}"/>`; } return s; };
  const floor = (y, a, b, line = '#fff') => `<linearGradient id="sc-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect y="${y}" width="1000" height="${900 - y}" fill="url(#sc-fl)"/><rect y="${y - 12}" width="1000" height="14" fill="${line}"/>`;
  const rug = (cy, a, b) => `<ellipse cx="500" cy="${cy}" rx="212" ry="46" fill="${b}"/><ellipse cx="500" cy="${cy - 3}" rx="200" ry="41" fill="${a}"/><ellipse cx="500" cy="${cy - 3}" rx="152" ry="30" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" opacity=".8"/>`;

  /* ---------- שכבות שזזות ---------- */
  const cloudSVG = '<svg viewBox="0 0 220 110"><defs><linearGradient id="scCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dcebfb"/></linearGradient></defs><g fill="url(#scCl)"><circle cx="62" cy="68" r="32"/><circle cx="106" cy="48" r="42"/><circle cx="152" cy="64" r="34"/><rect x="26" y="62" width="166" height="38" rx="19"/></g><path d="M78,36 Q92,14 116,18" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/></svg>';
  const cloud = (top, w, dur, delay, o = 1) => `<i class="sc-cloud" style="top:${top}%;width:${w}px;--t:${dur}s;animation-delay:${-delay}s;opacity:${o}">${cloudSVG}</i>`;
  const sun = (x, y, s = 1) => `<i class="sc-sun" style="left:${x}%;top:${y}%;--s:${s}"><b></b></i>`;
  const lamp = (x, h, c, d = 0) => `<i class="sc-lamp" style="left:${x}%;height:${h}px;--c:${c};animation-delay:${-d}s"><b></b></i>`;
  const float = (n, html, cls) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="left:${(7 + i * 91 / n + (i * 37) % 9).toFixed(0)}%;--z:${(.6 + ((i * 53) % 10) / 12).toFixed(2)};--t:${9 + (i * 5) % 8}s;animation-delay:${-((i * 47) % 14)}s">${html}</i>`).join('');
  const leafS = '<svg viewBox="0 0 30 30"><path d="M4,26 Q2,8 26,4 Q26,26 4,26Z" fill="#8fd36f"/><path d="M5,25 L22,9" stroke="#5aa857" stroke-width="2" stroke-linecap="round"/></svg>';
  const petal = '<svg viewBox="0 0 30 30"><path d="M4,24 Q4,6 25,5 Q27,24 4,24Z" fill="#ffc0d9"/></svg>';

  // הרהיטים על הקיר מתכנסים למרכז, כדי שלא ייחתכו בטלפון צר
  const wall = (body, base = 640, k = .82) => `<g transform="translate(${500 * (1 - k)} ${base * (1 - k)}) scale(${k})">${body}</g>`;
  const room = f => `<g fill="#fff" opacity=".45">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i % 10) * 104 + ((i / 10 | 0) % 2) * 52 + 20}" cy="${190 + (i / 10 | 0) * 104}" r="9"/>`).join('')}</g>${bunting(f - 520, ['#ff9db0', '#8fc8ff', '#ffd56b', '#a5e0a0', '#c9b0ff'])}<g transform="translate(0 ${f - 640})">${wall(`${win(272, 262, 150, 170)}${shelf(586, 330, 164, blocks(8) + book(92, 14, 54, '#7fc0f0') + book(108, 14, 46, '#ff9d7a') + book(124, 14, 58, '#a58cf0', 8))}${shelf(586, 440, 164, `<g transform="translate(22 0)"><circle cx="20" cy="-22" r="22" fill="url(#sc-bloomY)"/><path d="M0,-28 Q20,-8 40,-28" stroke="#fff" stroke-width="5" fill="none"/></g>` + jar(84, 34, 42, '#ffc0d6', '#ff8fb8') + book(130, 16, 46, '#6cc7a0'))}`, 560)}</g>${floor(f, '#eabf90', '#d29a63')}<g stroke="#b97f4c" stroke-width="3" opacity=".25"><path d="M0,${f + 76} H1000 M0,${f + 160} H1000 M0,${f + 250} H1000 M0,${f + 344} H1000 M210,${f + 2} v74 M470,${f + 2} v74 M760,${f + 2} v74 M330,${f + 76} v84 M620,${f + 76} v84 M430,${f + 160} v90 M700,${f + 160} v90"/></g>${rug((f + 940) / 2, '#ffc9dc', '#f49cbf')}`;
  const hills = `<path d="M0,560 Q170,430 380,540 T760,520 T1000,500 V900 H0Z" fill="url(#sc-hillA)"/>`;
  const LIB = {
    meadow: { bg: 'linear-gradient(#86ccff,#c8ebff 46%,#eefbe9 66%)', svg: `${hills}${pine(300, 556, .55)}${pine(345, 548, .7)}${tree(690, 545, .55)}
      <path d="M0,650 Q240,560 520,640 T1000,600 V900 H0Z" fill="url(#sc-hillB)"/>${tree(268, 668, .95)}${tree(742, 648, 1.1, 'leaf2')}${bush(330, 690, .7, 'leaf2')}${bush(676, 672, .8)}
      <path d="M0,756 Q300,690 560,746 T1000,720 V900 H0Z" fill="url(#sc-hillC)"/>${grass(300, 790, 1)}${flower(276, 830, 1, 'P')}${flower(318, 858, .8, 'Y')}${grass(420, 850, .9)}${flower(706, 812, 1, 'V')}${flower(738, 846, .9, 'W')}${grass(660, 860, 1)}${flower(560, 876, .8, 'P')}${flower(120, 800, 1.1, 'Y')}${flower(880, 800, 1.1, 'P')}`,
      live: () => sun(76, 7) + cloud(9, 170, 90, 20) + cloud(20, 120, 120, 75, .85) + cloud(3, 110, 105, 50, .8) },
    home: { bg: 'linear-gradient(#7cc8ff,#bfe6ff 34%,#ffeaf4 60%)', svg: `<g opacity=".85" fill="none" stroke-width="20"><path d="M120,640 A380,380 0 0 1 880,640" stroke="#ff9db5"/><path d="M140,640 A360,360 0 0 1 860,640" stroke="#ffc58a"/><path d="M160,640 A340,340 0 0 1 840,640" stroke="#ffe58a"/><path d="M180,640 A320,320 0 0 1 820,640" stroke="#b9e8a4"/><path d="M200,640 A300,300 0 0 1 800,640" stroke="#a9d6ff"/><path d="M220,640 A280,280 0 0 1 780,640" stroke="#cfbaff"/></g>
      <path d="M0,560 Q170,470 380,548 T760,536 T1000,520 V900 H0Z" fill="url(#sc-hillA)"/>${pine(322, 556, .5)}${pine(352, 552, .62)}${tree(690, 556, .6)}<path d="M0,640 Q240,574 520,622 T1000,600 V900 H0Z" fill="url(#sc-hillB)"/>${tree(288, 660, .9, 'leaf2')}${tree(724, 650, 1)}${bush(700, 672, .5, 'leaf2')}
      <path d="M0,768 Q300,716 560,756 T1000,738 V900 H0Z" fill="url(#sc-hillC)"/>${flower(318, 846, 1.15, 'P')}${flower(352, 872, .85, 'Y')}${flower(678, 850, 1.15, 'V')}${flower(644, 880, .85, 'W')}${grass(420, 862, 1)}${grass(570, 856, 1)}${flower(500, 888, .8, 'P')}${flower(200, 830, 1.2, 'Y')}${flower(800, 830, 1.2, 'P')}`,
      live: () => sun(14, 5) + cloud(5, 150, 100, 45) + cloud(17, 110, 130, 90, .9) + cloud(26, 130, 115, 20, .8) + float(3, petal, 'sc-fall') },
    sky: { bg: 'linear-gradient(#5fb8ff,#a9dcff 45%,#e9f7ff 80%,#fff3f8)', svg: `<g opacity=".5" fill="none" stroke-width="17"><path d="M190,900 A310,310 0 0 1 810,900" stroke="#ff9db5"/><path d="M207,900 A293,293 0 0 1 793,900" stroke="#ffd27d"/><path d="M224,900 A276,276 0 0 1 776,900" stroke="#b4e59a"/><path d="M241,900 A259,259 0 0 1 759,900" stroke="#a5d3ff"/><path d="M258,900 A242,242 0 0 1 742,900" stroke="#cdb7ff"/></g>
      <path d="M0,850 Q200,790 420,840 T1000,812 V900 H0Z" fill="url(#sc-hillB)"/><path d="M0,884 Q300,842 620,876 T1000,860 V900 H0Z" fill="url(#sc-hillC)"/>${tree(290, 852, .5)}${pine(720, 846, .5)}${tree(690, 850, .42, 'leaf2')}`,
      live: () => sun(12, 6) + cloud(14, 190, 80, 30) + cloud(32, 130, 110, 80, .9) + cloud(52, 220, 95, 55, .75) + cloud(70, 150, 125, 15, .7) },
    diner: { bg: 'linear-gradient(#ffe9cf,#ffd3a8)', svg: `<g opacity=".5">${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 80}" width="40" height="900" fill="#fff" opacity=".35"/>`).join('')}</g>${wall(`${win(262, 330, 150, 170)}${shelf(590, 400, 160, jar(8, 34, 48, '#ffb0c6', '#ff86a8') + jar(50, 30, 40, '#ffe08a', '#f8bd45') + jar(88, 34, 52, '#b6e6a4', '#7ec973'))}${shelf(590, 492, 160, book(10, 14, 44, '#8fb8ff') + book(26, 14, 38, '#ffb27a') + `<g transform="translate(60 0)"><circle cx="24" cy="-24" r="22" fill="url(#sc-white)" stroke="#e2d3c4" stroke-width="3"/><circle cx="24" cy="-24" r="12" fill="none" stroke="#e2d3c4" stroke-width="2"/></g>` + jar(116, 30, 42, '#bfe3ff', '#8cc4f2'))}`)}`,
      live: () => lamp(26, 120, '#ff8a5c', 1) + lamp(50, 92, '#ffc24a', 2.5) + lamp(74, 120, '#6cc7a0', 4) },
    parlor: { bg: 'linear-gradient(#ffeaf4,#ffc9df)', svg: `<g>${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 80}" width="40" height="900" fill="#fff" opacity=".42"/>`).join('')}</g>${wall(`${win(264, 190, 128, 150, 1)}${shelf(602, 250, 140, jar(8, 32, 46, '#ffc0d6', '#ff8fb8') + jar(48, 32, 38, '#cdbcff', '#a78bf0') + jar(88, 36, 50, '#b9f0d8', '#7fd7b2'))}${shelf(602, 340, 140, jar(10, 36, 44, '#ffe59a', '#fbc34d') + `<g transform="translate(62 0)"><path d="M0,-34 H30 L24,0 H6Z" fill="#fff"/><circle cx="15" cy="-40" r="15" fill="#ff9ec4"/><circle cx="19" cy="-56" r="5" fill="#e63950"/></g>` + jar(102, 28, 36, '#bfe3ff', '#8cc4f2'))}`, 420)}${floor(650, '#f9b3cf', '#ee8db5')}`,
      live: () => lamp(22, 92, '#ff7fae', 1) + lamp(50, 66, '#ffc24a', 2.6) + lamp(78, 92, '#7fd7b2', 4.2) },
    kitchen: { bg: 'linear-gradient(#e2f6ee,#c4ebdd)', svg: `<g stroke="#fff" stroke-width="5" opacity=".6">${Array.from({ length: 17 }, (_, i) => `<path d="M${i * 62},330 V640"/>`).join('')}${[330, 392, 454, 516, 578].map(y => `<path d="M0,${y} H1000"/>`).join('')}</g>${wall(`${win(270, 130, 170, 160)}${shelf(560, 210, 180, jar(8, 34, 52, '#ffb9a0', '#f5835f') + jar(52, 34, 42, '#ffe59a', '#fbc34d') + jar(96, 34, 56, '#c5e99b', '#8dcb60') + jar(138, 30, 40, '#d9c8ff', '#b195f0'))}<g><path d="M560,290 H740" stroke="#b98e68" stroke-width="8" stroke-linecap="round"/>${[[590, '#ff9a8a'], [640, '#8ec9f2'], [692, '#ffd36b']].map(([x, c]) => `<path d="M${x},290 V330" stroke="#a9a3b5" stroke-width="6" stroke-linecap="round"/><path d="M${x - 17},332 H${x + 17} L${x + 13},364 Q${x},374 ${x - 13},364Z" fill="${c}"/>`).join('')}</g>`, 330)}${floor(650, '#f0c795', '#d9a068')}`,
      live: () => lamp(50, 70, '#ff9d5c', 2) },
    market: { bg: 'linear-gradient(#cdeeff,#fff1d8 70%)', svg: `<path d="M0,470 Q250,400 500,452 T1000,430 V900 H0Z" fill="url(#sc-hillA)"/>${tree(180, 500, .8)}${tree(300, 486, .55, 'leaf2')}${tree(706, 480, .6)}${tree(840, 500, .85, 'leaf2')}
      <path d="M0,540 H1000 V900 H0Z" fill="#f7dcae"/><path d="M0,540 H1000 V556 H0Z" fill="#fff" opacity=".7"/>${plant(330, 612, .62)}${plant(676, 612, .62)}`,
      live: () => cloud(12, 140, 95, 30) + cloud(22, 110, 120, 80, .85) + '<i class="sc-awn"></i>' },
    clinic: { bg: 'linear-gradient(#e0f6ff,#c9eaf7)', svg: `${wall(`${win(268, 250, 140, 160)}${shelf(600, 330, 144, jar(8, 30, 46, '#ffc0d6', '#ff8fb8') + jar(46, 34, 36, '#b9f0d8', '#7fd7b2') + jar(90, 28, 52, '#d9c8ff', '#b195f0'))}${shelf(600, 430, 144, `<g transform="translate(8 0)"><rect y="-46" width="58" height="46" rx="10" fill="url(#sc-white)"/><path d="M29,-36 V-10 M16,-23 H42" stroke="#ff5d73" stroke-width="9" stroke-linecap="round"/></g>` + jar(86, 38, 44, '#ffe59a', '#fbc34d'))}
      <g transform="translate(456 262)"><rect width="88" height="112" rx="12" fill="url(#sc-white)"/><path d="M44,38 C30,20 14,34 24,50 Q30,60 44,70 Q58,60 64,50 C74,34 58,20 44,38Z" fill="#ff8fa8"/><path d="M18,88 H34 L40,78 L48,98 L54,88 H70" stroke="#7fc4e8" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`)}${floor(660, '#bfe3f0', '#9fd0e4')}${plant(322, 706, .9)}`,
      live: () => '' },
    room: { bg: 'linear-gradient(#fff0d9,#ffdcc2)', svg: room(640),
      live: () => '' },
    // חדר עם רצפה גדולה: כל הצעצועים מונחים עליה ולא באוויר
    playroom: { bg: 'linear-gradient(#fff0d9,#ffdcc2)', svg: room(400),
      live: () => '' },
    // מדשאה גדולה שנמשכת רחוק: המחבואים עומדים עליה ולא באוויר
    field: { bg: 'linear-gradient(#86ccff,#d6f1ff 26%)', svg: `<path d="M0,262 Q220,190 460,246 T1000,214 V900 H0Z" fill="url(#sc-hillA)"/>${pine(300, 262, .4)}${pine(330, 258, .5)}${tree(520, 256, .32)}${tree(700, 246, .42, 'leaf2')}${pine(664, 250, .4)}
      <path d="M0,300 Q300,250 560,290 T1000,270 V900 H0Z" fill="url(#sc-hillB)"/><path d="M0,470 Q280,420 560,462 T1000,430 V900 H0Z" fill="url(#sc-hillC)" opacity=".45"/><path d="M0,690 Q300,640 560,684 T1000,654 V900 H0Z" fill="url(#sc-hillC)" opacity=".7"/>
      ${flower(272, 480, .7, 'P')}${flower(726, 520, .75, 'V')}${flower(500, 600, .7, 'W')}${grass(420, 530, .7)}${grass(610, 420, .6)}${flower(268, 760, .9, 'Y')}${grass(500, 760, .9)}${flower(734, 770, .95, 'P')}${flower(500, 884, 1, 'V')}${grass(330, 880, 1)}${grass(680, 886, 1)}`,
      live: () => sun(80, 6) + cloud(6, 130, 95, 30) + cloud(14, 90, 120, 85, .85) },
    bedroom: { bg: 'linear-gradient(#efe6ff,#ffe3ee 62%)', svg: `<g fill="#fff" opacity=".55">${Array.from({ length: 45 }, (_, i) => { const x = (i % 9) * 116 + ((i / 9 | 0) % 2) * 58 + 20, y = 110 + (i / 9 | 0) * 104; return `<path d="M${x},${y - 11} l3.4,7 7.6,1 -5.500,5.400 1.300,7.600 -6.800,-3.600 -6.800,3.600 1.300,-7.600 -5.500,-5.400 7.600,-1Z"/>`; }).join('')}</g>
      ${shelf(562, 250, 130, book(8, 18, 54, '#8fc8ff') + book(29, 15, 46, '#ffb27a') + book(48, 18, 60, '#c9b0ff', 7) + `<g transform="translate(98 0)"><circle cy="-22" r="22" fill="url(#sc-sunny)"/><path d="M-20,-26 Q0,-8 20,-26" stroke="#fff" stroke-width="5" fill="none"/></g>`)}
      <g transform="translate(568 320)"><rect width="122" height="92" rx="14" fill="url(#sc-wood)"/><rect x="10" y="10" width="102" height="72" rx="8" fill="#dff3ff"/><path d="M10,62 Q40,40 66,58 T112,50 V74 Q112,82 104,82 H18 Q10,82 10,74Z" fill="url(#sc-hillB)"/><circle cx="88" cy="30" r="10" fill="url(#sc-sunny)"/></g>
      ${floor(600, '#f0c795', '#d9a068')}<g stroke="#a86b3c" stroke-width="3" opacity=".22"><path d="M0,660 H1000 M0,730 H1000 M0,810 H1000 M340,600 V660 M610,600 V660 M430,660 V730 M700,660 V730 M320,730 V810 M560,730 V810"/></g>`,
      live: () => '' },
    laundry: { bg: 'linear-gradient(#9fdcff,#dcf4ff 55%,#eefbe9 70%)', svg: `${hills}${tree(270, 590, .8)}${tree(738, 580, .9, 'leaf2')}<path d="M0,650 Q240,590 520,640 T1000,620 V900 H0Z" fill="url(#sc-hillB)"/><path d="M0,790 Q300,740 560,780 T1000,764 V900 H0Z" fill="url(#sc-hillC)"/>${flower(282, 846, .9, 'W')}${flower(716, 852, .9, 'P')}${bush(700, 690, .7)}${bush(300, 690, .6, 'leaf2')}${grass(420, 870, 1)}${grass(612, 872, 1)}`,
      live: () => sun(78, 6) + cloud(12, 150, 95, 40) + cloud(24, 110, 125, 90, .85) },
    sea: { bg: 'linear-gradient(#b9ecff,#58c0ee 26%,#2b8fd0 62%,#1f6fb5)', svg: `<path d="M0,770 Q220,700 460,766 T1000,736 V900 H0Z" fill="#2a78b4" opacity=".7"/><path d="M0,828 Q260,772 540,820 T1000,800 V900 H0Z" fill="#f3d79d"/><path d="M0,862 Q260,820 540,858 T1000,844 V900 H0Z" fill="#e5bf7a"/>
      ${[[280, 850, 1, '#ff8fa3'], [716, 848, 1.1, '#ffb25c'], [120, 850, 1.3, '#b58cf0']].map(([x, y, s, c]) => at(x, y, s, `<path d="M0,0 V-46 M0,-20 Q-26,-24 -26,-56 M0,-12 Q26,-18 28,-48 M-26,-40 Q-40,-44 -40,-60 M28,-36 Q42,-40 40,-56" stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none"/>`)).join('')}${[[340, 862, 20], [650, 868, 15], [590, 878, 10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r}" fill="#a9b9c9"/><ellipse cx="${x - r * .4}" cy="${y - r * .4}" rx="${r * .5}" ry="${r * .28}" fill="#fff" opacity=".5"/>`).join('')}`,
      live: () => '<i class="sc-rays"></i>' + float(9, '', 'sc-bub') },
    beach: { bg: 'linear-gradient(#7fd0ff,#d6f3ff 50%)', svg: `<path d="M0,470 H1000 V900 H0Z" fill="#3fb6e6"/><path d="M0,470 H1000 V560 H0Z" fill="#7fd6f2" opacity=".55"/><g stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"><path d="M330,520 h50 M610,508 h60 M470,560 h44 M700,566 h40"/></g><path d="M0,610 Q250,560 500,604 T1000,586 V900 H0Z" fill="#fff" opacity=".75"/><path d="M0,630 Q250,580 500,624 T1000,606 V900 H0Z" fill="#fbe3b0"/><path d="M0,740 Q300,690 560,736 T1000,716 V900 H0Z" fill="#f3cf8d"/>${Art.svg('🏖️', 335, 640, 110)}${Art.svg('🌴', 680, 590, 150)}${Art.svg('🐚', 670, 800, 42)}${Art.svg('🦀', 330, 822, 46)}`,
      live: () => sun(76, 8) + cloud(12, 150, 95, 30) + cloud(24, 110, 125, 85, .85) },
    jungle: { bg: 'radial-gradient(90% 55% at 50% 26%,#fbffd9,#c9f0a8 45%,#83d08c 80%,#4fae7b)', svg: `<g opacity=".55">${tree(300, 640, 1.5, 'leaf2')}${tree(710, 640, 1.6, 'leaf2')}</g><path d="M0,700 Q260,630 520,690 T1000,660 V900 H0Z" fill="url(#sc-hillB)"/><path d="M0,800 Q300,740 560,790 T1000,770 V900 H0Z" fill="url(#sc-hillC)"/>${bush(286, 800, .9)}${bush(724, 796, 1, 'leaf2')}${flower(300, 868, 1.1, 'P')}${flower(700, 866, 1.1, 'V')}${flower(344, 884, .8, 'Y')}
      ${[[288, 0, 16], [338, -30, -4], [270, 40, -42], [712, 0, -16], [662, -30, 4], [730, 40, 42]].map(([x, y, r], i) => `<path d="M0,0 Q-44,70 0,176 Q44,70 0,0Z M0,8 V160" transform="translate(${x} ${y - 26}) rotate(${r}) scale(1.05)" fill="url(#sc-${i % 2 ? 'leaf' : 'pine'})" stroke="#2f8a5c" stroke-opacity=".35" stroke-width="3"/>`).join('')}`,
      live: () => float(6, leafS, 'sc-fall') },
    stage: { bg: 'radial-gradient(80% 60% at 50% 40%,#8d6bdc,#5a3fae 60%,#3d2a86)', svg: `<path d="M300,900 L420,0 H470 L520,900Z M480,900 L530,0 H580 L700,900Z" fill="#fff" opacity=".07"/><path d="M0,740 H1000 V900 H0Z" fill="#c98556"/><path d="M0,740 H1000 V760 H0Z" fill="#f2b98a"/><g stroke="#8f5633" stroke-width="3" opacity=".35"><path d="M0,800 H1000 M0,850 H1000 M330,760 V800 M600,760 V800 M450,800 V850 M720,800 V850 M280,850 V900 M560,850 V900"/></g><ellipse cx="500" cy="800" rx="230" ry="30" fill="#fff" opacity=".18"/>
      ${[0, 1].map(k => `<g transform="${k ? 'translate(1000 0) scale(-1 1)' : ''}"><path d="M0,0 H330 Q318,330 262,760 H0Z" fill="#e2486b"/><path d="M60,0 H110 Q108,360 90,760 H40Z M170,0 H215 Q212,360 180,760 H140Z M272,0 H306 Q300,360 246,760 H224Z" fill="#c22f56"/><path d="M118,0 H140 Q138,360 118,760 H104Z M222,0 H240 Q236,360 206,760 H194Z" fill="#ff7f98" opacity=".7"/></g>`).join('')}<path d="M0,0 H1000 V54 ${Array.from({ length: 10 }, (_, i) => `Q${950 - i * 100},112 ${900 - i * 100},54`).join(' ')}Z" fill="#f05c7c"/><path d="M0,54 ${Array.from({ length: 10 }, (_, i) => `Q${50 + i * 100},112 ${100 + i * 100},54`).join(' ')}" fill="none" stroke="#ffd56b" stroke-width="8"/>`,
      live: () => '<i class="sc-spot a"></i><i class="sc-spot b"></i>' },
    dream: { bg: 'linear-gradient(color-mix(in srgb,var(--gc) 26%,#fff),color-mix(in srgb,var(--gc) 9%,#fff) 55%,#fff6fb)', svg: `<g fill="#fff"><g opacity=".5"><circle cx="230" cy="800" r="90"/><circle cx="340" cy="826" r="80"/><circle cx="470" cy="846" r="80"/><circle cx="600" cy="834" r="86"/><circle cx="730" cy="800" r="100"/><circle cx="90" cy="800" r="120"/><circle cx="900" cy="800" r="120"/></g><g opacity=".85"><circle cx="280" cy="888" r="70"/><circle cx="390" cy="900" r="66"/><circle cx="500" cy="912" r="70"/><circle cx="620" cy="904" r="70"/><circle cx="730" cy="884" r="78"/><circle cx="120" cy="890" r="110"/><circle cx="880" cy="890" r="110"/></g></g>`,
      live: () => '<i class="sc-orb a"></i><i class="sc-orb b"></i><i class="sc-orb c"></i>' + float(5, '', 'sc-spark') },
    palace: { bg: 'linear-gradient(#ffe6f3,#ecd9ff)', svg: `${wall(`${win(268, 180, 130, 260, 1)}${win(602, 180, 130, 260, 1)}`, 500)}<g>${[210, 430, 570, 790].map(x => `<rect x="${x - 15}" y="120" width="30" height="540" fill="url(#sc-white)"/><rect x="${x - 24}" y="104" width="48" height="22" rx="8" fill="#ffd98a"/><rect x="${x - 24}" y="640" width="48" height="20" rx="8" fill="#ffd98a"/>`).join('')}</g>${floor(660, '#f6cfe4', '#dcaed8', '#ffd98a')}${rug(800, '#ff9dc4', '#e673a6')}`,
      live: () => float(7, '', 'sc-spark') + float(3, petal, 'sc-fall') }
  };

  // איזו סצנה לכל משחק. מי שלא כאן מצייר רקע משלו (קנבס או סיפור)
  const MAP = {
    restaurant: 'diner', treats: 'parlor', salad: 'kitchen', shop: 'market', doctor: 'clinic', tidy: 'playroom', laundry: 'laundry', dog: 'meadow',
    balloons: 'sky', hide: 'field', maze: 'meadow', fishing: 'sea', echo: 'jungle', snake: 'jungle', simon: 'jungle', music: 'stage', princess: 'palace',
    math: 'meadow', speak: 'meadow', sentence: 'field', cars: 'sky', tower: 'sky', adventure: 'meadow', myday: 'room', morning: 'bedroom', weather: 'meadow'
  };
  let uid = 0;
  const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ---------- אותם ציורים, למשחקים שמצוירים בקנבס ---------- */
  const SP = {
    tree: k => Art.sprite('tree' + k, 170, 200, () => DEFS + tree(84, 192, 1, k ? 'leaf2' : 'leaf')),
    pine: () => Art.sprite('pineT', 130, 184, () => DEFS + pine(64, 178, 1)),
    flower: k => Art.sprite('flower' + k, 48, 64, () => DEFS + flower(22, 62, 1, k)),
    kitchen: () => Art.sprite('bgKitchen', 1000, 900, () => DEFS + LIB.kitchen.svg),
    house: night => Art.sprite('house' + (night ? 'N' : 'D'), 220, 220, () => { const a = night ? ['#b8a6d8', '#8a78b8'] : ['#fff2d9', '#ffd3a0'], r = night ? ['#8f5a9a', '#64407a'] : ['#ff9a86', '#e5604f'], g = night ? ['#fff3b0', '#ffd25e'] : ['#e8f8ff', '#9ad8f8'];
      const w = x => `<rect x="${x}" y="118" width="38" height="38" rx="9" fill="#fff"/><rect x="${x + 5}" y="123" width="28" height="28" rx="6" fill="url(#g)"/><path d="M${x + 19},123 V151 M${x + 5},137 H${x + 33}" stroke="#fff" stroke-width="4"/>`;
      return `<defs>${[['a', a], ['r', r], ['g', g]].map(([i, c]) => `<linearGradient id="${i}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join('')}</defs>
        <ellipse cx="110" cy="210" rx="98" ry="9" fill="#1d3b35" opacity=".2"/><rect x="146" y="26" width="24" height="56" rx="6" fill="url(#r)"/><rect x="28" y="88" width="164" height="122" rx="14" fill="url(#a)"/>
        <path d="M102,14 Q110,6 118,14 L208,90 Q216,102 200,104 H20 Q4,102 12,90Z" fill="url(#r)"/><path d="M104,24 Q110,18 116,24 L150,54 Q112,40 70,54Z" fill="#fff" opacity=".22"/>
        <path d="M88,210 V160 Q88,136 110,136 Q132,136 132,160 V210Z" fill="${night ? '#5a4078' : '#a8683e'}"/><circle cx="124" cy="176" r="4" fill="#ffd758"/>${w(40)}${w(142)}`; }),
    cloud: () => Art.sprite('cloud', 220, 110, () => cloudSVG.replace(/^<svg[^>]*>|<\/svg>$/g, '')),
    pinkCloud: () => Art.sprite('pinkCloud', 220, 110, () => cloudSVG.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace('#dcebfb', '#ffb5dc').replace('stop-color="#fff"', 'stop-color="#ffeaf6"')),
    hills: (a, b) => Art.sprite('hills' + a + b, 1000, 470, () => `${DEFS}<defs>${lin('hx', a, b)}${lin('hxb', Art.mix(a, '#ffffff', .3), Art.mix(b, '#ffffff', .3))}</defs><g transform="translate(0 50)"><path d="M-10,120 H0 Q125,20 250,110 T500,90 T750,120 T1000,120 H1010 V420 H-10Z" fill="url(#sc-hxb)"/>${pine(170, 112, .8)}${pine(214, 104, .6)}${tree(610, 112, .76)}${tree(884, 186, .62, 'leaf2')}
      <path d="M-10,230 H0 Q160,150 330,215 T660,205 T1000,230 H1010 V420 H-10Z" fill="url(#sc-hx)"/>${tree(80, 236, .95, 'leaf2')}${bush(300, 226, .9)}${tree(430, 226, 1.05)}${bush(720, 222, .8, 'leaf2')}${pine(820, 226, .8)}</g>`),
    ground: () => Art.sprite('ground', 96, 96, () => `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d99a63"/><stop offset="1" stop-color="#b87443"/></linearGradient></defs><rect width="96" height="96" fill="url(#a)"/><g fill="#f0bd8c" opacity=".7"><ellipse cx="26" cy="44" rx="11" ry="7"/><ellipse cx="72" cy="64" rx="13" ry="8"/></g><g fill="#8d5631" opacity=".4"><ellipse cx="62" cy="30" rx="7" ry="5"/><ellipse cx="24" cy="78" rx="8" ry="5"/></g>`),
    turf: () => Art.sprite('turf', 96, 46, () => `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8f07f"/><stop offset="1" stop-color="#58b84f"/></linearGradient></defs><path d="M0,34 Q8,48 16,34 Q24,50 32,34 Q40,46 48,34 Q56,50 64,34 Q72,48 80,34 Q88,46 96,34 V52 H0Z" fill="#7a4526" opacity=".28"/><path d="M0,4 Q0,0 4,0 H92 Q96,0 96,4 V28 Q88,42 80,28 Q72,43 64,28 Q56,45 48,28 Q40,41 32,28 Q24,45 16,28 Q8,42 0,28Z" fill="url(#a)"/><rect width="96" height="6" fill="#e3ffbd" opacity=".75"/>`),
    block: (key, a, b) => Art.sprite('block' + key, 96, 96, () => `<defs><linearGradient id="a" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="3" y="6" width="90" height="89" rx="20" fill="#4a1e5a" opacity=".22"/><rect x="3" y="3" width="90" height="88" rx="20" fill="url(#a)"/><rect x="11" y="9" width="74" height="16" rx="8" fill="#fff" opacity=".5"/><rect x="12" y="74" width="72" height="8" rx="4" fill="#4a1e5a" opacity=".12"/>`),
    topTree: k => Art.sprite('topTree' + k, 90, 90, () => `<defs>${rad('g', '#d3f59a', '#6cc568', '#2f8a4d')}</defs><ellipse cx="52" cy="54" rx="34" ry="32" fill="#1d4b35" opacity=".28"/>${[[45, 24], [26, 34], [22, 54], [38, 68], [60, 66], [70, 46], [62, 28], [45, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="url(#sc-g)"/>`).join('')}<circle cx="38" cy="34" r="12" fill="#fff" opacity=".18"/>${k ? [[34, 40], [58, 34], [52, 60], [30, 60], [66, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#ff5c5c"/><circle cx="${x - 1.5}" cy="${y - 2}" r="1.800" fill="#fff" opacity=".8"/>`).join('') : ''}`),
    car: col => Art.sprite('car' + col, 130, 220, () => { const li = Art.mix(col, '#ffffff', .5), dk = Art.mix(col, '#2a1040', .34);
      return `<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}"/><stop offset=".2" stop-color="${col}"/><stop offset=".42" stop-color="${li}"/><stop offset=".7" stop-color="${col}"/><stop offset="1" stop-color="${dk}"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eafaff"/><stop offset=".5" stop-color="#9adcfb"/><stop offset="1" stop-color="#5aaede"/></linearGradient></defs>
      <rect x="20" y="22" width="100" height="192" rx="40" fill="#1a1030" opacity=".28"/>
      ${[[6, 44], [108, 44], [6, 142], [108, 142]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="38" rx="7" fill="#2b2b38"/><rect x="${x + 4}" y="${y + 5}" width="4" height="28" rx="2" fill="#6b6b80"/>`).join('')}
      <path d="M15,58 Q15,10 65,8 Q115,10 115,58 V170 Q115,210 65,212 Q15,210 15,170Z" fill="url(#a)"/><path d="M30,34 Q40,18 65,17 Q90,18 100,34 L94,62 Q65,54 36,62Z" fill="#fff" opacity=".22"/>
      <path d="M30,78 Q65,62 100,78 L94,112 Q65,104 36,112Z" fill="url(#w)"/><path d="M38,80 L54,74 L46,108 L40,109Z" fill="#fff" opacity=".6"/>
      <rect x="33" y="114" width="64" height="46" rx="16" fill="${li}"/><rect x="33" y="114" width="64" height="46" rx="16" fill="url(#a)" opacity=".55"/><rect x="41" y="119" width="48" height="8" rx="4" fill="#fff" opacity=".5"/>
      <path d="M36,164 Q65,172 94,164 L98,182 Q65,192 32,182Z" fill="url(#w)"/>
      <ellipse cx="34" cy="24" rx="11" ry="8" fill="#fffbd0"/><ellipse cx="96" cy="24" rx="11" ry="8" fill="#fffbd0"/><ellipse cx="34" cy="24" rx="5" ry="4" fill="#ffe27a"/><ellipse cx="96" cy="24" rx="5" ry="4" fill="#ffe27a"/>
      <rect x="24" y="200" width="22" height="8" rx="4" fill="#ff4d5e"/><rect x="84" y="200" width="22" height="8" rx="4" fill="#ff4d5e"/><rect x="12" y="78" width="7" height="14" rx="3.500" fill="${dk}"/><rect x="111" y="78" width="7" height="14" rx="3.500" fill="${dk}"/>`; })
  };
  return {
    LIB, MAP, SP,
    name(id) { return MAP[id] || 'dream'; },
    set(host, name) {
      if (!host) return;
      let el = host.querySelector(':scope > .scene');
      if (!name) { if (el) el.remove(); return; }
      if (el && el.dataset.n === name) return;
      const sc = LIB[name] || LIB.dream;
      if (!el) { el = document.createElement('div'); el.className = 'scene'; el.setAttribute('aria-hidden', 'true'); host.prepend(el); }
      el.dataset.n = name; el.style.background = sc.bg;
      // מזהים ייחודיים לכל רקע: הגדרות של SVG במסך מוסתר (התפריט) לא מצטיירות במסך אחר
      const own = h => h.replace(/(url\(#|id=")sc-?/g, `$1s${uid}-`); uid++;
      el.innerHTML = own(`<svg class="sc-art" viewBox="0 0 1000 900" preserveAspectRatio="xMidYMax slice">${DEFS}${sc.svg}</svg><div class="sc-live${calm() ? ' calm' : ''}">${sc.live()}</div>`);
    }
  };
})();
window.Scenes = Scenes;
