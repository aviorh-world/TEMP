'use strict';
/* משחקים פתוחים בלי רכישה. השאר נפתחים במוצר full_unlock.
   באתר (לא אפליקציה) הכול פתוח, אלא אם ההורה הדליק "תצוגת חנות" בהגדרות. */
const FREE_GAMES = ['balloons', 'shapes', 'memory', 'coloring', 'dog', 'music', 'hide', 'story'];

const Access = {
  free(id) { return FREE_GAMES.indexOf(id) !== -1; },
  canPlay(id) {
    if (this.free(id)) return true;
    if (typeof Billing === 'undefined') return true;
    return Billing.allowsPremium();
  }
};
