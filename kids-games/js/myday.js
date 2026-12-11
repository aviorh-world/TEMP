'use strict';
/* 🌤️ היום שלי – שער אחד לשני משחקי השגרה: "בוקר טוב" ו"מה לובשים".
   שני המשחקים מוסתרים מהתפריט (hidden) ונפתחים מכאן, עם השלבים והכוכבים שלהם. */
registerGame({
  id: 'myday', name: 'היום שלי', emoji: '🌤️', color: '#ff9e40', say: 'היום שלי',
  lines: ['היום שלי'],
  mount(root, s) {
    const pick = [
      { id: 'morning', cls: 'md-morning', art: '<i class="md-sun"></i><span class="md-a">🛏️</span><span class="md-b">🪥</span><span class="md-c">🥣</span>' },
      { id: 'weather', cls: 'md-weather', art: '<i class="md-cloud"></i><span class="md-a">☀️</span><span class="md-b">☂️</span><span class="md-c">🧣</span>' }
    ].map(p => ({ ...p, g: GAMES.find(g => g.id === p.id) })).filter(p => p.g);
    const prog = Store.get('progress', {});
    root.innerHTML = `<div class="md"><div class="md-cards">${pick.map((p, i) => {
      const lock = Access.canPlay(p.id) ? '' : '<b class="md-lock" aria-hidden="true">🔒</b>';
      const got = prog[p.id] ? `<b class="md-star">⭐${prog[p.id]}</b>` : '';
      return `<button class="md-card ${p.cls}" data-i="${i}" style="--c:${p.g.color};--i:${i}"><div class="md-art">${p.art}</div><span class="md-name">${p.g.name}</span>${got}${lock}</button>`;
    }).join('')}</div></div>`;
    $$('.md-card', root).forEach(b => b.onclick = () => {
      const p = pick[+b.dataset.i];
      Sound.init(); Sound.pop();
      if (typeof Ambient !== 'undefined') Ambient.chime(+b.dataset.i * 2 + 3, 0.2);
      b.classList.add('go');
      s.later(() => App.open(p.g), 260);
    });
  }
});
