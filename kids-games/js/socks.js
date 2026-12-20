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
    root.innerHTML = `<div class="ld"><h3>🧦</h3><div class="ld-floor"></div><div class="ld-basket">🧺 <b>0</b>/${goal}</div></div>`;
    const floor = $('.ld-floor', root), count = $('.ld-basket b', root);
    function face(sk) {
      // מספר הפסים באמת נראה על הגרב (2 פסים רחבים מול 4 צרים), כדי שהשלב יהיה פתיר
      const n = sk.spec.stripes;
      if (!n) return sk.spec.c;
      const band = 100 / (2 * n);
      return `repeating-linear-gradient(180deg, ${sk.spec.c} 0 ${band}%, #fff ${band}% ${2 * band}%)`;
    }
    function paint() {
      held = null; floor.innerHTML = '';
      const cols = socks.length > 8 ? 4 : 3;
      socks.forEach((sk, i) => {
        if (sk.gone) return;
        const b = el('button', 'ld-sock', `<span>${sk.spec.mark || '🧦'}</span>`);
        b.style.background = face(sk);
        // מרכז כל עמודה, והגרב ממורכזת עליו (margin שלילי ב-CSS), כך שהרשת באמצע המסך
        b.style.left = ((i % cols) + 0.5) * (100 / cols) + '%';
        b.style.top = (8 + Math.floor(i / cols) * 28) + '%';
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
      const c = center(floor); FX.burst(c.x, c.y, ['🧦', '✨'], 8, 30); Stars.add(c.x, c.y, 1);
      paint();
      if (found === goal) s.later(() => celebrate({ emoji: '🧺', title: 'כל הגרביים בזוגות!', stars: 3, again: () => App.restart() }), 700);
      return true;
    }
    paint();
    Voice.say(['בואי נמצא זוג גרביים!', 'גררי גרב אל הזוג שלה']);
  }
});
