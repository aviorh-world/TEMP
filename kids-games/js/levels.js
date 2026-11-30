'use strict';
/* שלבים משותפים. כל משחק מצהיר levels: [{ name, emoji }].
   משחק חינם: כל השלבים פתוחים. משחק אחר: שלב 1 פתוח, והבא נפתח אחרי שמסיימים.
   המשחק כולו נעול או פתוח – אין נעילה נפרדת לשלב. */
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
  free(id) { return typeof Access !== 'undefined' && Access.free(id); },
  unlocked(g, i) {
    if (!g || !g.levels || i < 0 || i >= g.levels.length) return false;
    if (i === 0) return true;
    if (this.free(g.id)) return true;
    return !!this.read(g.id).done[i - 1];
  },
  complete(id, i, stars) {
    const d = this.read(id);
    d.done[i] = 1;
    d.stars[i] = Math.max(d.stars[i] || 0, Math.min(3, stars || 1));
    this.write(id, d);
  },
  /* מסלול השלבים בתוך המשחק */
  mount(root, g) {
    const nodes = g.levels.map((lv, i) => {
      const open = this.unlocked(g, i);
      const stars = this.read(g.id).stars[i] || 0;
      const done = this.read(g.id).done[i];
      const name = typeof I18n !== 'undefined' ? I18n.t(lv.name) : lv.name;
      return `<button class="lv-node${open ? '' : ' lock'}${done ? ' done' : ''}" data-i="${i}" style="--i:${i}">
        <span class="lv-em">${open ? lv.emoji : '🔒'}</span>
        <b>${name}</b>
        <span class="lv-st">${'⭐'.repeat(stars)}${'☆'.repeat(Math.max(0, 3 - stars))}</span>
      </button>`;
    }).join('');
    root.innerHTML = `<div class="lv-path"><h3>${typeof I18n !== 'undefined' ? I18n.t('בחרי שלב') : 'בחרי שלב'}</h3><div class="lv-nodes">${nodes}</div></div>`;
    $$('.lv-node', root).forEach(b => b.onclick = () => {
      Sound.init();
      const i = +b.dataset.i;
      if (!this.unlocked(g, i)) { Sound.boing(); b.classList.add('shake'); Voice.say('קודם השלב הקודם'); return; }
      Sound.pop(); App.play(g, i);
    });
    if (typeof I18n !== 'undefined') I18n.touch(root);
    Voice.say('בחרי שלב');
  }
};
