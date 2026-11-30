'use strict';
/* 🌱 הגינה – שותלים, משקים, ורואים פרח גדל. חבילה garden, פתוחה. */
registerGame({
  id: 'garden', name: 'הגינה', emoji: '🌱', color: '#55a630', say: 'בואי נשתול גינה!',
  pack: 'garden',
  lines: ['בואי נשתול גינה!', 'בחרי עציץ', 'קודם זרע', 'עכשיו מים', 'עכשיו שמש', 'איזה פרח יפה!', 'הגינה פרחה!'],
  mount(root, s) {
    if (!packOpen('garden')) { root.innerHTML = ''; return; }
    const POTS = [
      { e: '🌷', c: '#ff70a6' }, { e: '🌻', c: '#ffd60a' }, { e: '🌼', c: '#ff9f1c' }, { e: '🌺', c: '#ff4d6d' }
    ];
    let tool = 'seed', pots = POTS.map(() => ({ stage: 0 }));
    root.innerHTML = `<div class="gd"><div class="gd-sky"></div><div class="gd-pots"></div>
      <div class="gd-tools">
        <button data-t="seed" class="on">🌱</button>
        <button data-t="water">💧</button>
        <button data-t="sun">☀️</button>
      </div></div>`;
    const row = $('.gd-pots', root);
    function paint() {
      row.innerHTML = pots.map((p, i) => `<button class="gd-pot" data-i="${i}"><span class="gd-plant s${p.stage}">${p.stage >= 3 ? POTS[i].e : p.stage === 2 ? '🌿' : p.stage === 1 ? '🌱' : ''}</span><i>🪴</i></button>`).join('');
      $$('.gd-pot', row).forEach(b => b.onclick = () => tap(+b.dataset.i, b));
    }
    function tap(i, b) {
      Sound.init();
      const p = pots[i];
      const need = ['seed', 'water', 'sun'][p.stage];
      if (p.stage >= 3) { Voice.say('איזה פרח יפה!'); FX.burst(center(b).x, center(b).y, ['✨', POTS[i].e], 6, 28); return; }
      if (tool !== need) { Sound.boing(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); Voice.say(need === 'seed' ? 'קודם זרע' : need === 'water' ? 'עכשיו מים' : 'עכשיו שמש'); return; }
      p.stage++; Sound.ding(p.stage * 2); paint();
      const c = center(b); FX.burst(c.x, c.y - 20, ['✨', '💧', '☀️'], 6, 24);
      if (p.stage === 3) Voice.say('איזה פרח יפה!');
      if (pots.every(q => q.stage >= 3)) {
        s.later(() => { FX.confetti(innerWidth / 2, innerHeight * .4, 50); celebrate({ emoji: '🌷', title: 'הגינה פרחה!', stars: 3, again: () => App.restart() }); }, 600);
      }
    }
    $$('.gd-tools button', root).forEach(b => b.onclick = () => {
      Sound.tap(); tool = b.dataset.t;
      $$('.gd-tools button', root).forEach(x => x.classList.toggle('on', x === b));
    });
    paint();
    Voice.say(['בואי נשתול גינה!', 'בחרי עציץ']);
  }
});
