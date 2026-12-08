'use strict';
/* 🌅 בוקר טוב – מסדרים את שגרת הבוקר. אין פסילה: טעות רק מזכירה מה עכשיו. */
const MORNING = [
  { e: '🛏️', name: 'קמים מהמיטה' },
  { e: '🪥', name: 'מצחצחים שיניים' },
  { e: '👕', name: 'לובשים חולצה' },
  { e: '🧦', name: 'גורבים גרביים' },
  { e: '👟', name: 'נועלים נעליים' },
  { e: '🥣', name: 'אוכלים ארוחת בוקר' }
];

registerGame({
  id: 'morning', name: 'בוקר טוב', emoji: '🌅', color: '#ffb703', say: 'בואי נתכונן לבוקר!',
  levels: [
    { name: 'שלוש', emoji: '🛏️' },
    { name: 'ארבע', emoji: '🪥' },
    { name: 'חמש', emoji: '👟' },
    { name: 'בוקר שלם', emoji: '🥣' }
  ],
  lines: ['בואי נתכונן לבוקר!', 'בוקר טוב!', 'קמים מהמיטה', 'מצחצחים שיניים', 'לובשים חולצה', 'גורבים גרביים', 'נועלים נעליים', 'אוכלים ארוחת בוקר'],
  mount(root, s) {
    const steps = MORNING.slice(0, [3, 4, 5, 6][s.level || 0]);
    let at = 0, misses = 0;
    root.innerHTML = `<div class="mrn"><div class="mrn-done"></div><div class="mrn-tray"></div></div>`;
    const done = $('.mrn-done', root), tray = $('.mrn-tray', root);

    function paint() {
      done.innerHTML = steps.slice(0, at).map(st => `<span>${st.e}</span>`).join('');
      const left = shuffle(steps.slice(at));
      tray.innerHTML = left.map(st => `<button type="button" data-n="${st.name}">${st.e}</button>`).join('');
      $$('button', tray).forEach(b => b.onclick = () => tap(b));
    }
    function tap(b) {
      Sound.init();
      const need = steps[at];
      if (b.dataset.n !== need.name) {
        misses++; Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        Voice.say(need.name);
        if (misses >= 2) { const hint = $(`button[data-n="${need.name}"]`, tray); if (hint) hint.classList.add('lv-hint'); }
        return;
      }
      misses = 0; at++; Sound.ding(at);
      const c = center(b); FX.burst(c.x, c.y, ['✨', '⭐'], 6, 24);
      if (at >= steps.length) {
        tray.innerHTML = '';
        done.innerHTML = steps.map(st => `<span>${st.e}</span>`).join('');
        s.later(() => celebrate({ emoji: '🌅', title: 'בוקר טוב!', stars: 3, again: () => App.restart() }), 500);
        return;
      }
      Voice.say(steps[at].name);
      paint();
    }
    paint();
    Voice.say(['בואי נתכונן לבוקר!', steps[0].name]);
  }
});
