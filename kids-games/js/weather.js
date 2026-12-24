'use strict';
/* ☀️ מה לובשים – מלבישים את הילד או הילדה לפי מזג האוויר. בגד לא מתאים רק חוזר. */
const WEATHER = {
  wear: {
    shirt: 'wear-shirt', shorts: 'wear-shorts', cap: 'wear-cap', glasses: 'wear-glasses',
    coat: 'wear-coat', umbrella: 'wear-umbrella', boots: 'wear-boots', scarf: 'wear-scarf', gloves: 'wear-gloves'
  },
  clothes: [
    { id: 'shirt', n: { he: 'חולצה', en: 'T-shirt', es: 'camiseta' }, e: '👕', ok: ['sun'] },
    { id: 'shorts', n: { he: 'מכנסיים קצרים', en: 'shorts', es: 'pantalones cortos' }, e: '🩳', ok: ['sun'] },
    { id: 'cap', n: { he: 'כובע', en: 'cap', es: 'gorra' }, e: '🧢', ok: ['sun', 'wind'] },
    { id: 'glasses', n: { he: 'משקפי שמש', en: 'sunglasses', es: 'gafas de sol' }, e: '🕶️', ok: ['sun'] },
    { id: 'coat', n: { he: 'מעיל', en: 'coat', es: 'abrigo' }, e: '🧥', ok: ['rain', 'cold', 'wind'] },
    { id: 'umbrella', n: { he: 'מטרייה', en: 'umbrella', es: 'paraguas' }, e: '☂️', ok: ['rain'] },
    { id: 'boots', n: { he: 'מגפיים', en: 'boots', es: 'botas' }, e: '👢', ok: ['rain', 'cold'] },
    { id: 'scarf', n: { he: 'צעיף', en: 'scarf', es: 'bufanda' }, e: '🧣', ok: ['cold', 'wind'] },
    { id: 'gloves', n: { he: 'כפפות', en: 'gloves', es: 'guantes' }, e: '🧤', ok: ['cold'] }
  ],
  days: [
    { id: 'sun', name: 'שמש', emoji: '☀️', say: 'יום שמש! חולצה כובע ומכנסיים קצרים', need: ['shirt', 'shorts', 'cap'] },
    { id: 'rain', name: 'גשם', emoji: '🌧️', say: 'יום גשם! מעיל מטרייה ומגפיים', need: ['coat', 'umbrella', 'boots'] },
    { id: 'cold', name: 'יום קר', emoji: '❄️', say: 'יום קר! מעיל צעיף כפפות ומגפיים', need: ['coat', 'scarf', 'gloves', 'boots'] },
    { id: 'wind', name: 'רוח', emoji: '💨', say: 'יום עם רוח! מעיל כובע וצעיף', need: ['coat', 'cap', 'scarf'] }
  ]
};

registerGame({
  hidden: true,
  id: 'weather', name: 'מה לובשים', emoji: '🌦️', color: '#4cc9f0', say: 'מה לובשים היום?',
  levels: WEATHER.days.map(d => ({ name: d.name, emoji: d.emoji })),
  lines: ['מה לובשים היום?', 'יום שמש! חולצה כובע ומכנסיים קצרים', 'יום גשם! מעיל מטרייה ומגפיים', 'יום קר! מעיל צעיף כפפות ומגפיים', 'יום עם רוח! מעיל כובע וצעיף', 'זה לא להיום', 'מוכנים לצאת!'],
  mount(root, s) {
    const day = WEATHER.days[s.level || 0];
    const need = day.need.slice();
    const wrong = shuffle(WEATHER.clothes.filter(c => need.indexOf(c.id) === -1 && c.ok.indexOf(day.id) === -1)).slice(0, 2);
    const trayItems = shuffle(WEATHER.clothes.filter(c => need.indexOf(c.id) !== -1).concat(wrong));
    let misses = 0;
    const drops = Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
    root.innerHTML = `<div class="wx day-${day.id}" data-life-own>
      <div class="wx-world">
        <div class="wx-rain">${drops}</div>
        <div class="wx-snow">${drops}</div>
        <span class="wx-leaf a">🍃</span><span class="wx-leaf b">🍃</span><span class="wx-leaf c">🍂</span>
        <div class="wx-actor">${Life.kid({ pose: 'idle', wear: 'base' })}</div>
      </div>
      <div class="wx-bar"><div class="wx-tray"></div></div>
    </div>`;
    // אותו אחו, בצבעים של מזג האוויר
    const game = $('#game'); game.dataset.wx = day.id; s.cleanups.push(() => delete game.dataset.wx);
    const box = $('.wx-tray', root), actor = $('.wx-actor', root);
    box.innerHTML = trayItems.map(c => `<button type="button" data-id="${c.id}" aria-label="${c.n[I18n.lang] || c.n.en}">${c.e}</button>`).join('');
    // המגש שומר על הגובה גם כשבגדים יורדים ממנו, כדי שהדמות לא תקפוץ
    const hold = () => { box.style.minHeight = ''; if (innerHeight > innerWidth) box.style.minHeight = box.offsetHeight + 'px'; };
    hold(); s.on(window, 'resize', hold);
    function hint(force) {
      if (!need.length || (!force && misses < 2)) return;
      const b = $(`button[data-id="${need[0]}"]`, box);
      if (b) b.classList.add('wx-next');
    }
    function soon() {
      const id = need[0];
      s.later(() => { if (need[0] === id) hint(true); }, 2400);
    }
    soon();
    let wBusy = false;
    $$('button', box).forEach(b => b.onclick = () => {
      if (wBusy) return;
      Sound.init();
      const id = b.dataset.id;
      if (need.indexOf(id) === -1) {
        misses++;
        Sound.boing();
        b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        const k = $('.kid', actor);
        k.classList.add('pose-no');
        s.later(() => k.classList.remove('pose-no'), 560);
        Voice.say('זה לא להיום');
        hint();
        return;
      }
      misses = 0; wBusy = true;
      $$('button', box).forEach(x => x.classList.remove('wx-next'));
      need.splice(need.indexOf(id), 1);
      Life.wear(actor, WEATHER.wear[id]);
      b.remove();
      Sound.ding(day.need.length - need.length);
      Life.setPose(need.length ? 'cheer' : 'wave', actor);
      const c = center($('.wx-actor', root));
      FX.burst(c.x, c.y - 40, ['✨'], 6, 22);
      if (!need.length) {
        Voice.say('מוכנים לצאת!', () => celebrate({ emoji: day.emoji, title: 'מוכנים לצאת!', stars: 3, again: () => App.restart() }));
      } else {
        s.later(() => { wBusy = false; Life.setPose('idle', actor); }, 700);
        soon();
      }
    });
    Voice.say(['מה לובשים היום?', day.say]);
  }
});
