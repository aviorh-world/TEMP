'use strict';
/* שלבים משותפים. כל משחק מצהיר levels: [{ name, emoji }].
   שלב הראשון פתוח. כל שלב שאחריו נפתח רק אחרי שמסיימים את זה שלפניו.
   משחק שאינו ב-FREE_GAMES נעול כולו עד full_unlock.
   במשחק שב-FREE_LEVELS (למשל מרוץ מכוניות) רק השלבים הראשונים חינם, והשאר נעולים עד full_unlock:
   שלב כזה מסומן במנעול, ונגיעה בו פותחת את אותו שער "בקשי ממבוגר" של משחק נעול. */
const Levels = {
  read(id) {
    const all = Store.get('levels', {});
    const d = all[id] || {};
    return { done: d.done || [], stars: d.stars || [] };
  },
  write(id, d) {
    const all = Store.get('levels', {});
    all[id] = { done: d.done, stars: d.stars };
    Store.set('levels', all);
  },
  unlocked(g, i) {
    if (!g || !g.levels || i < 0 || i >= g.levels.length) return false;
    if (i === 0) return true;
    return !!this.read(g.id).done[i - 1];
  },
  /* נעול בגלל רכישה (לא בגלל התקדמות) */
  paid(g, i) {
    return !!(g && typeof Access !== 'undefined' && Access.canPlayLevel && !Access.canPlayLevel(g.id, i));
  },
  complete(id, i, stars) {
    const d = this.read(id);
    d.done[i] = 1;
    d.stars[i] = Math.max(d.stars[i] || 0, Math.min(3, stars || 1));
    this.write(id, d);
  },
  /* מסלול השלבים בתוך המשחק */
  mount(root, g) {
    const rec = this.read(g.id);
    // השלב הבא לשחק: הראשון שפתוח ועוד לא נגמר. הוא פועם בעדינות.
    let next = g.levels.findIndex((lv, i) => this.unlocked(g, i) && !this.paid(g, i) && !rec.done[i]);
    const nodes = g.levels.map((lv, i) => {
      const paid = this.paid(g, i);
      const open = this.unlocked(g, i) && !paid;
      const stars = rec.stars[i] || 0;
      const done = rec.done[i];
      const name = typeof I18n !== 'undefined' ? I18n.t(lv.name) : lv.name;
      return `<button class="lv-node${open ? '' : ' lock'}${paid ? ' paid' : ''}${done ? ' done' : ''}${i === next ? ' next' : ''}" data-i="${i}" style="--i:${i}">
        <span class="lv-em">${open ? lv.emoji : '🔒'}</span>
        <b>${name}</b>
        <span class="lv-st">${'⭐'.repeat(stars)}${'☆'.repeat(Math.max(0, 3 - stars))}</span>
      </button>`;
    }).join('');
    // משחק קרוב שמוסתר מהתפריט (למשל ציור חופשי בתוך דפי צביעה) מופיע ככרטיס נוסף אחרי השלבים
    const ex = g.extra && GAMES.find(x => x.id === g.extra);
    const exNode = ex ? `<button class="lv-node lv-extra" style="--i:${g.levels.length};--xc:${ex.color}">
        <span class="lv-em">${ex.emoji}</span><b>${typeof I18n !== 'undefined' ? I18n.t(ex.name) : ex.name}</b>
        <span class="lv-st">${Access.canPlay(ex.id) ? '✨' : '🔒'}</span></button>` : '';
    // רקע רך בצבע המשחק: עננים, גבעות, והאימוג'י של המשחק מרחף מעל המסלול
    const scene = `<i class="lv-cloud a"></i><i class="lv-cloud b"></i><svg class="lv-hills" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 Q60 10 130 32 T260 28 T400 30 V60 H0Z"/><path class="h2" d="M0 50 Q90 30 190 46 T400 42 V60 H0Z"/></svg>`;
    root.innerHTML = `<div class="lv-path">${scene}<div class="lv-hero" aria-hidden="true"><span>${g.emoji}</span></div><h3>${typeof I18n !== 'undefined' ? I18n.t('בחרי שלב') : 'בחרי שלב'}</h3><div class="lv-nodes">${nodes}${exNode}</div></div>`;
    const ring = (b, c) => {
      const r = b.getBoundingClientRect(), k = document.createElement('i');
      k.className = 'lv-ring'; k.style.left = (r.left + r.width / 2) + 'px'; k.style.top = (r.top + r.height / 2) + 'px';
      if (c) k.style.setProperty('--c', c);
      document.body.appendChild(k); setTimeout(() => k.remove(), 700);
    };
    const hero = $('.lv-hero', root);
    if (hero) hero.onclick = () => { Sound.init(); if (typeof Ambient !== 'undefined') Ambient.chime(4, .2); hero.classList.remove('boing'); void hero.offsetWidth; hero.classList.add('boing'); };
    const xb = $('.lv-extra', root);
    if (xb) xb.onclick = () => { Sound.init(); Sound.pop(); ring(xb, ex.color); App.open(ex); };
    $$('.lv-node[data-i]', root).forEach(b => b.onclick = () => {
      Sound.init();
      const i = +b.dataset.i;
      if (this.paid(g, i)) { Sound.boing(); if (typeof askGrownup === 'function') askGrownup(g); return; }
      if (!this.unlocked(g, i)) { Sound.boing(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); Voice.say('קודם השלב הקודם'); return; }
      Sound.pop(); ring(b, g.color);
      if (typeof Ambient !== 'undefined') Ambient.chime(i + 2, .2);
      App.play(g, i);
    });
    if (typeof I18n !== 'undefined') I18n.touch(root);
    Voice.say('בחרי שלב');
  }
};
