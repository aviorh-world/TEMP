'use strict';
/* 🧦 גרביים – מוצאים זוג באותו צבע. חבילה laundry, נעולה כמו שאר המשחקים שמחוץ לרשימה החינמית. */
registerGame({
  id: 'laundry', name: 'גרביים', emoji: '🧦', color: '#4cc9f0', say: 'בואי נמצא זוג גרביים!',
  pack: 'laundry',
  lines: ['בואי נמצא זוג גרביים!', 'גררי גרב אל הזוג שלה', 'מצאת זוג!', 'כל הגרביים בזוגות!', 'כמעט! נסי שוב'],
  mount(root, s) {
    if (!packOpen('laundry')) { root.innerHTML = ''; return; }
    const COLORS = [['#ff4d6d', '❤️'], ['#3a86ff', '💙'], ['#ffd60a', '💛'], ['#2ec27e', '💚']];
    let socks = shuffle(COLORS.flatMap((c, i) => [{ c: i, id: i + 'a' }, { c: i, id: i + 'b' }]));
    let held = null, found = 0;
    root.innerHTML = `<div class="ld"><h3>🧦</h3><div class="ld-floor"></div><div class="ld-basket">🧺 <b>0</b>/4</div></div>`;
    const floor = $('.ld-floor', root), count = $('.ld-basket b', root);
    function paint() {
      floor.innerHTML = '';
      socks.forEach((sk, i) => {
        if (sk.gone) return;
        const b = el('button', 'ld-sock', '🧦');
        b.style.setProperty('--c', COLORS[sk.c][0]);
        b.style.left = (8 + (i % 4) * 23) + '%';
        b.style.top = (12 + Math.floor(i / 4) * 42) + '%';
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
      if (socks[a].c !== socks[b].c) {
        Sound.wrong(); Voice.say('כמעט! נסי שוב');
        $$('.ld-sock', floor).forEach(el => el.classList.remove('on'));
        return false;
      }
      socks[a].gone = socks[b].gone = true;
      found++; count.textContent = found;
      Sound.chime(); Voice.say('מצאת זוג!');
      const c = center(floor); FX.burst(c.x, c.y, ['🧦', '✨', COLORS[socks[a].c][1]], 8, 30); Stars.add(c.x, c.y, 1);
      paint();
      if (found === 4) s.later(() => celebrate({ emoji: '🧺', title: 'כל הגרביים בזוגות!', stars: 3, again: () => App.restart() }), 700);
      return true;
    }
    paint();
    Voice.say(['בואי נמצא זוג גרביים!', 'גררי גרב אל הזוג שלה']);
  }
});
