'use strict';
/* ☀️ מה לובשים – מלבישים לפי מזג האוויר. בגד לא מתאים רק חוזר למקום. */
const WEATHER = {
  clothes: [
    { id: 'shirt', e: '👕', ok: ['sun'] },
    { id: 'shorts', e: '🩳', ok: ['sun'] },
    { id: 'cap', e: '🧢', ok: ['sun', 'wind'] },
    { id: 'glasses', e: '🕶️', ok: ['sun'] },
    { id: 'coat', e: '🧥', ok: ['rain', 'cold', 'wind'] },
    { id: 'umbrella', e: '☂️', ok: ['rain'] },
    { id: 'boots', e: '👢', ok: ['rain', 'cold'] },
    { id: 'scarf', e: '🧣', ok: ['cold', 'wind'] },
    { id: 'gloves', e: '🧤', ok: ['cold'] }
  ],
  days: [
    { id: 'sun', name: 'שמש', emoji: '☀️', say: 'יום שמש! חולצה כובע ומכנסיים קצרים', need: ['shirt', 'shorts', 'cap'] },
    { id: 'rain', name: 'גשם', emoji: '🌧️', say: 'יום גשם! מעיל מטרייה ומגפיים', need: ['coat', 'umbrella', 'boots'] },
    { id: 'cold', name: 'יום קר', emoji: '❄️', say: 'יום קר! מעיל צעיף כפפות ומגפיים', need: ['coat', 'scarf', 'gloves', 'boots'] },
    { id: 'wind', name: 'רוח', emoji: '💨', say: 'יום עם רוח! מעיל כובע וצעיף', need: ['coat', 'cap', 'scarf'] }
  ]
};

registerGame({
  id: 'weather', name: 'מה לובשים', emoji: '🌦️', color: '#4cc9f0', say: 'מה לובשים היום?',
  levels: WEATHER.days.map(d => ({ name: d.name, emoji: d.emoji })),
  lines: ['מה לובשים היום?', 'יום שמש! חולצה כובע ומכנסיים קצרים', 'יום גשם! מעיל מטרייה ומגפיים', 'יום קר! מעיל צעיף כפפות ומגפיים', 'יום עם רוח! מעיל כובע וצעיף', 'זה לא להיום', 'מוכנים לצאת!'],
  mount(root, s) {
    const day = WEATHER.days[s.level || 0];
    const kid = (typeof Gender !== 'undefined' && Gender.boy) ? '👦' : '👧';
    const need = day.need.slice();
    const wrong = shuffle(WEATHER.clothes.filter(c => need.indexOf(c.id) === -1)).slice(0, 2);
    const tray = shuffle(WEATHER.clothes.filter(c => need.indexOf(c.id) !== -1).concat(wrong));
    const worn = [];
    let misses = 0;
    root.innerHTML = `<div class="wx ${day.id}"><div class="wx-sky">${day.emoji}</div><div class="wx-doll"><span class="wx-kid">${kid}</span><span class="wx-worn"></span></div><div class="wx-tray"></div></div>`;
    const box = $('.wx-tray', root), wornEl = $('.wx-worn', root);
    box.innerHTML = tray.map(c => `<button type="button" data-id="${c.id}">${c.e}</button>`).join('');
    function hint() {
      if (misses < 2) return;
      const id = need[0];
      const b = $(`button[data-id="${id}"]`, box);
      if (b) b.classList.add('lv-hint');
    }
    $$('button', box).forEach(b => b.onclick = () => {
      Sound.init();
      const id = b.dataset.id;
      if (need.indexOf(id) === -1) {
        misses++; Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        Voice.say('זה לא להיום'); hint(); return;
      }
      misses = 0; $$('button', box).forEach(x => x.classList.remove('lv-hint'));
      need.splice(need.indexOf(id), 1);
      worn.push(b.textContent); b.remove();
      wornEl.textContent = worn.join('');
      Sound.ding(worn.length);
      const c = center($('.wx-doll', root)); FX.burst(c.x, c.y, ['✨'], 5, 20);
      if (!need.length) s.later(() => celebrate({ emoji: day.emoji, title: 'מוכנים לצאת!', stars: 3, again: () => App.restart() }), 450);
      else hint();
    });
    Voice.say(['מה לובשים היום?', day.say]);
  }
});
