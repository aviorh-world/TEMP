'use strict';
/* 🧦 גרביים – מוצאים זוג. השלבים הולכים מצבעים ברורים לציורים, פסים וקטגוריות. */
registerGame({
  id: 'laundry', name: 'גרביים', emoji: '🧦', color: '#4cc9f0', say: 'בואי נמצא זוג גרביים!',
  pack: 'laundry',
  levels: [
    { name: 'צבעים', emoji: '🔴' },
    { name: 'ציורים דומים', emoji: '🎨' },
    { name: 'פסים', emoji: '📏' },
    { name: 'חיות ופרחים', emoji: '🌷' },
    { name: 'הכל ביחד', emoji: '🧺' }
  ],
  lines: ['בואי נמצא זוג גרביים!', 'גררי גרב אל הזוג שלה', 'מצאת זוג!', 'כל הגרביים בזוגות!', 'כמעט! נסי שוב'],
  mount(root, s) {
    if (!packOpen('laundry')) { root.innerHTML = ''; return; }
    const lv = s.level || 0;
    const SETS = [
      [
        { key: 'r', c: '#ff4d6d', mark: '' },
        { key: 'b', c: '#3a86ff', mark: '' },
        { key: 'y', c: '#ffd60a', mark: '' }
      ],
      [
        { key: 'h', c: '#ff4d6d', mark: '♥' },
        { key: 's', c: '#ff6b8a', mark: '★' },
        { key: 'd', c: '#ff85a1', mark: '●' },
        { key: 't', c: '#e63956', mark: '▲' }
      ],
      [
        { key: 'a', c: '#3a86ff', stripes: 2 },
        { key: 'b', c: '#3a86ff', stripes: 4 },
        { key: 'c', c: '#ff4d6d', stripes: 2 },
        { key: 'd', c: '#ff4d6d', stripes: 4 }
      ],
      [
        { key: 'dog', c: '#ffe5ec', mark: '🐶' },
        { key: 'cat', c: '#ffe5ec', mark: '🐱' },
        { key: 'tulip', c: '#e7f8e7', mark: '🌷' },
        { key: 'sunfl', c: '#e7f8e7', mark: '🌻' },
        { key: 'apple', c: '#fff4d6', mark: '🍎' },
        { key: 'banana', c: '#fff4d6', mark: '🍌' }
      ],
      [
        { key: 'p2', c: '#9b5de5', stripes: 2, mark: '' },
        { key: 'p3', c: '#9b5de5', stripes: 4, mark: '' },
        { key: 'an', c: '#fff', mark: '🐶' },
        { key: 'fl', c: '#fff', mark: '🌸' },
        { key: 'fd', c: '#fff6e0', mark: '🍪' }
      ]
    ];
    const spec = SETS[Math.min(lv, SETS.length - 1)];
    const goal = spec.length;
    let socks = shuffle(spec.flatMap((c, i) => [{ spec: c, id: i + 'a' }, { spec: c, id: i + 'b' }]));
    let held = null, found = 0, misses = 0;
    root.innerHTML = `<div class="ld"><div class="ld-floor"></div><div class="ld-basket"><span>🧺</span><i><b>0</b>/${goal}</i></div></div>`;
    const floor = $('.ld-floor', root), count = $('.ld-basket b', root);
    // גרב מצויר, תלוי באטב על חבל. מספר הפסים באמת נראה עליו (2 רחבים מול 4 צרים), כדי שהשלב יהיה פתיר
    let uid = 0;
    function face(sk) {
      const { c, stripes: n, mark } = sk.spec, id = 'sk' + (++uid), dark = Art.mix(c, '#4a1e5a', .22);
      const shape = 'M28,14 H68 V60 Q68,70 78,77 L90,86 Q102,97 92,110 Q81,122 64,113 L37,97 Q28,91 28,79Z';
      const bands = n ? Array.from({ length: n }, (_, k) => { const h = 92 / (2 * n); return `<rect x="10" y="${(30 + h * (2 * k + .5)).toFixed(1)}" width="100" height="${h.toFixed(1)}" fill="#fff" opacity=".92"/>`; }).join('') : '';
      const pic = !mark ? '' : Art.url(mark) ? Art.svg(mark, 48, 56, 32) : `<text x="48" y="58" font-size="34" text-anchor="middle" dominant-baseline="central" fill="#fff">${mark}</text>`;
      return `<svg class="ld-svg" viewBox="0 0 110 126" aria-hidden="true"><clipPath id="${id}"><path d="${shape}"/></clipPath>
        <path d="${shape}" style="fill:${Art.tone(c)}"/><g clip-path="url(#${id})">${bands}<path d="M84,74 Q70,92 78,122 L112,122 V70Z" fill="${dark}" opacity=".55"/><path d="M26,72 Q46,74 44,104 L22,100Z" fill="${dark}" opacity=".4"/><path d="M32,14 h8 V74 h-8Z" fill="#fff" opacity=".28"/></g>
        <rect x="23" y="8" width="50" height="20" rx="9" style="fill:${Art.tone(Art.mix(c, '#ffffff', .45))}"/>${pic}
        ${[34, 58].map(x => `<rect x="${x - 4}" y="-6" width="8" height="26" rx="3.5" fill="#e2ab6c"/><rect x="${x - 4}" y="4" width="8" height="4" fill="#a66f3c"/>`).join('')}</svg>`;
    }
    function paint() {
      held = null; floor.innerHTML = '';
      // מסך רחב: יותר גרביים בכל חבל. הגודל נגזר מהמרווח בין החבלים, כדי ששורה לא תכסה שורה
      const W = floor.clientWidth, H = floor.clientHeight, wide = W > H * 1.5;
      const cols = wide ? (socks.length > 8 ? 6 : socks.length > 6 ? 4 : 6) : socks.length > 8 ? 4 : 3, rows = Math.ceil(socks.length / cols);
      if (W && H) floor.style.setProperty('--sw', Math.max(54, Math.min(W * .74 / cols, (rows > 1 ? (ROW(1) - ROW(0)) / 100 * H : H * .8) / 1.22, 140)).toFixed(0) + 'px');
      for (let r = 0; r < rows; r++) { const rope = el('i', 'ld-rope'); rope.style.top = ROW(r) + '%'; floor.appendChild(rope); }
      socks.forEach((sk, i) => {
        if (sk.gone) return;
        const b = el('button', 'ld-sock', face(sk)); b.style.setProperty('--i', i);
        // מרכז כל עמודה, והגרב ממורכזת עליו (margin שלילי ב-CSS), כך שהרשת באמצע המסך
        b.style.left = ((i % cols) + 0.5) * (100 / cols) + '%';
        b.style.top = ROW(Math.floor(i / cols)) + '%';
        b.dataset.i = i;
        floor.appendChild(b);
        draggable(b, {
          onTap: () => pickSock(i, b),
          onDrop: (x, y) => {
            const other = $$('.ld-sock', floor).find(el => el !== b && hit(el, x, y, 20));
            if (!other) return false;
            return pair(+other.dataset.i, i);
          }
        });
      });
    }
    const ROW = r => 5 + r * (socks.length > 8 ? 30 : 34);
    function pickSock(i, b) {
      Sound.tap();
      if (held == null) { held = i; b.classList.add('on'); return; }
      if (held === i) { held = null; b.classList.remove('on'); return; }
      pair(held, i); held = null;
    }
    function pair(a, b) {
      held = null;
      $$('.ld-sock', floor).forEach(el => el.classList.remove('lv-hint', 'on'));
      if (socks[a].spec.key !== socks[b].spec.key) {
        misses++;
        Sound.wrong(); Voice.say('כמעט! נסי שוב');
        if (misses >= 2) {
          const mate = socks.findIndex((sk, i) => !sk.gone && i !== a && sk.spec.key === socks[a].spec.key);
          const hint = mate >= 0 && $(`.ld-sock[data-i="${mate}"]`, floor);
          if (hint) hint.classList.add('lv-hint');
        }
        return false;
      }
      misses = 0;
      socks[a].gone = socks[b].gone = true;
      found++; count.textContent = found;
      Sound.chime(); Voice.say('מצאת זוג!');
      // הזוג עף אל הסל
      const bk = $('.ld-basket', root), to = center(bk);
      [a, b].forEach((n, k) => {
        const from = $(`.ld-sock[data-i="${n}"]`, floor); if (!from) return;
        const p = center(from), fly = el('span', 'ld-fly', face(socks[n]));
        fly.style.left = p.x + 'px'; fly.style.top = p.y + 'px'; fly.style.animationDelay = k * .09 + 's';
        fly.style.setProperty('--dx', (to.x - p.x) + 'px'); fly.style.setProperty('--dy', (to.y - p.y) + 'px');
        FX.layer.appendChild(fly); setTimeout(() => fly.remove(), 760);
      });
      s.later(() => { bk.classList.remove('bump'); void bk.offsetWidth; bk.classList.add('bump'); FX.burst(to.x, to.y - 20, ['✨', '⭐'], 8, 30); Stars.add(to.x, to.y, 1); }, 620);
      paint();
      if (found === goal) Voice.say('כל הגרביים בזוגות!', () => celebrate({ emoji: '🧺', title: 'כל הגרביים בזוגות!', stars: 3, again: () => App.restart() }));
      return true;
    }
    paint();
    // סיבוב המסך: מסדרים מחדש רק כשהמידות באמת השתנו
    let size = floor.clientWidth + 'x' + floor.clientHeight;
    s.on(window, 'resize', () => { const n = floor.clientWidth + 'x' + floor.clientHeight; if (n !== size) { size = n; paint(); } });
    Voice.say(['בואי נמצא זוג גרביים!', 'גררי גרב אל הזוג שלה']);
  }
});
