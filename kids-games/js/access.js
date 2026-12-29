'use strict';
/* משחקים פתוחים בלי רכישה. השאר נפתחים במוצר full_unlock.
   באתר (לא אפליקציה) הכול פתוח, אלא אם ההורה הדליק "תצוגת חנות" בהגדרות. */
const FREE_GAMES = ['shapes', 'memory', 'coloring', 'dog', 'story', 'cars', 'restaurant', 'letters', 'dots', 'snake', 'echo', 'math', 'airplane'];
/* משחק חינמי שרק חלק מהשלבים שלו פתוחים בלי רכישה: כמה שלבים ראשונים פתוחים.
   שאר השלבים נעולים עד full_unlock, באותו שער להורים כמו משחק נעול. */
const FREE_LEVELS = { cars: 1 };

const Access = {
  free(id) { return FREE_GAMES.indexOf(id) !== -1; },
  premium() { return typeof Billing === 'undefined' ? true : Billing.allowsPremium(); },
  canPlay(id) {
    if (this.free(id)) return true;
    return this.premium();
  },
  /* שלב i (מ-0) של משחק: פתוח מצד הרכישה? (ההתקדמות שלב אחרי שלב נבדקת ב-Levels) */
  canPlayLevel(id, i) {
    if (!this.canPlay(id)) return false;
    const n = Object.prototype.hasOwnProperty.call(FREE_LEVELS, id) ? FREE_LEVELS[id] : null;
    if (n == null || i < n) return true;
    return this.premium();
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { Access, FREE_GAMES, FREE_LEVELS };
