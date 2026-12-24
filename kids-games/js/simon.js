'use strict';
/* 🐦 עקבי אחרי הצבעים – ארבע ציפורים בצבעי פסטל יושבות על ענף, וכל אחת שרה תו משלה.
   הציפורים שרות רצף, והילדה חוזרת עליו. מתחילים ברצף של 2. טעות לא מפסידה כלום:
   הציפור מטה את הראש, הרצף מתנגן שוב לאט יותר, ואחרי שתי טעויות הציפור הנכונה זוהרת. */
const SIMON = (() => {
  // צבע גוף, צבע כנף, תו (Hz). התווים מסולם פנטטוני, כך שכל רצף נשמע כמו מנגינה
  const BIRDS = [
    { body: '#ff7ba5', wing: '#e84c82', belly: '#ffd3e1', f: 392 },
    { body: '#5bb8f7', wing: '#2b8be0', belly: '#d5edff', f: 440 },
    { body: '#ffcb3d', wing: '#f09a1a', belly: '#fff1bd', f: 523 },
    { body: '#5fcb72', wing: '#2f9e52', belly: '#d8f6d6', f: 659 }
  ];
  const lines = ['עקבי אחרי הצבעים! תסתכלי ותקשיבי', 'תורך!', 'נכון!', 'עכשיו רצף ארוך יותר', 'בואי נראה שוב', 'איזה זיכרון!', 'תסתכלי טוב...'];
  const bird = (b, i) => Art.shade(`<svg class="sm-bird" viewBox="0 0 160 150" aria-hidden="true">
    <path d="M-46,140 Q20,132 80,138 T206,137" stroke="#8d5a3a" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-46,137 Q20,129 80,135 T206,134" stroke="#c98f5f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M12,138 q-16,16 -4,32 q18,-10 4,-32Z M150,137 q18,12 10,30 q-20,-6 -10,-30Z" fill="#6cc568"/>
    <path class="sm-tail" d="M40,96 Q12,88 6,104 Q22,112 44,108Z" fill="${b.wing}"/>
    <path d="M66,120 v14 M94,120 v14" stroke="#e9a35b" stroke-width="5" stroke-linecap="round"/>
    <g class="sm-body">
      <ellipse cx="80" cy="88" rx="50" ry="42" fill="${b.body}"/>
      <ellipse cx="88" cy="100" rx="30" ry="24" fill="${b.belly}"/>
      <path class="sm-wing" d="M44,84 Q50,62 74,74 Q80,98 58,108 Q42,104 44,84Z" fill="${b.wing}"/>
      <path d="M78,46 Q74,30 86,34 Q84,22 96,30" stroke="${b.wing}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g class="sm-eye"><circle cx="104" cy="74" r="9" fill="#3b2f4a"/><circle cx="107" cy="71" r="3.2" fill="#fff"/></g>
      <ellipse cx="116" cy="90" rx="7" ry="4.5" fill="#ff9eb8" opacity=".7"/>
      <path class="sm-beak-t" d="M120,78 L142,84 L120,88Z" fill="#ffb86b"/>
      <path class="sm-beak-b" d="M120,88 L138,88 L120,94Z" fill="#f29a4a"/>
    </g>
    <text class="sm-note" x="120" y="34" font-size="30" fill="${b.wing}">♪</text>
  </svg>`);
  return { BIRDS, lines, bird };
})();

registerGame({
  id: 'simon', name: 'עקבי אחרי הצבעים', emoji: '🐦', color: '#f59ab8', say: 'עקבי אחרי הצבעים! תסתכלי ותקשיבי',
  levels: [
    { name: 'שלוש', emoji: '🐤' },
    { name: 'ארבע', emoji: '🐦' },
    { name: 'חמש', emoji: '🕊️' },
    { name: 'שש', emoji: '🦜' }
  ],
  lines: SIMON.lines,
  mount(root, s) {
    const { BIRDS } = SIMON;
    const GOAL = [3, 4, 5, 6][s.level || 0];
    const START = 2;
    let seq = [], pos = 0, busy = true, help = 0, misses = 0, idle = 0, bonus = false, bonusStart = 0;
    root.innerHTML = `<div class="sm">
      <div class="sm-top"><div class="sm-status" aria-live="polite"></div><div class="sm-dots">${Array.from({ length: GOAL - START + 1 }, () => '<i></i>').join('')}</div></div>
      <div class="sm-tree">
        <svg class="sm-branch" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-10,34 Q100,20 200,30 T410,26" stroke="#c99b74" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M120,26 q10,-22 30,-20 q-8,18 -30,20z M290,26 q12,-20 32,-16 q-10,16 -32,16z" fill="#b6e3b0"/></svg>
        <div class="sm-board">${BIRDS.map((b, i) => `<button class="sm-pad" data-i="${i}" style="--c:${b.body};--w:${b.wing};--i:${i}" aria-label="${i + 1}">${SIMON.bird(b, i)}</button>`).join('')}</div>
      </div></div>`;
    const pads = $$('.sm-pad', root), status = $('.sm-status', root);
    const dots = $$('.sm-dots i', root);

    // שיר של ציפור: תו רך עם גלישה קטנה למעלה ו"ציוץ" עדין בסוף
    function sing(i, ms) {
      const f = BIRDS[i].f, d = ms / 1000;
      Sound.tone(f * .94, d, { type: 'triangle', vol: .2, to: f, attack: .04 });
      Sound.tone(f * 2, Math.min(.12, d * .3), { vol: .04, at: d * .7, to: f * 2.2 });
    }
    function lit(i, ms) {
      const p = pads[i];
      p.classList.remove('sing'); void p.offsetWidth; p.classList.add('sing');
      sing(i, ms);
      s.later(() => p.classList.remove('sing'), ms);
    }
    function paintDots() { dots.forEach((d, k) => d.classList.toggle('on', k < seq.length - START)); }
    function show(again) {
      busy = true; pos = 0; idle = 0;
      status.textContent = '👀';
      pads.forEach(p => p.classList.remove('lv-hint', 'huh'));
      root.querySelector('.sm').classList.add('watch');
      if (again) Voice.say('בואי נראה שוב');
      // רצף קצר מתנגן לאט. אחרי טעות – עוד יותר לאט
      const gap = Math.max(700, 1000 - seq.length * 40 - (s.level || 0) * 60) + help * 220;
      const lead = again ? 1500 : 1100;
      seq.forEach((k, i) => s.later(() => lit(k, gap * .7), lead + i * gap));
      s.later(() => {
        busy = false;
        root.querySelector('.sm').classList.remove('watch');
        status.textContent = '👆';
        Voice.say('תורך!');
        // אחרי שתי טעויות בסיבוב הזה – הציפור הראשונה זוהרת קצת כרמז
        if (misses >= 2) pads[seq[0]].classList.add('lv-hint');
      }, lead + seq.length * gap + 150);
    }
    function grow() {
      seq.push(randi(0, 3));
      misses = 0; help = Math.max(0, help - 1);
      paintDots();
      show(false);
    }
    pads.forEach((p, i) => p.addEventListener('pointerdown', e => {
      e.preventDefault(); Sound.init(); idle = 0;
      if (busy) return;
      pads.forEach(q => q.classList.remove('lv-hint'));
      lit(i, 420);
      if (i !== seq[pos]) {
        // ניסיון חוזר רך: הציפור מטה את הראש, הנכונה זוהרת, והרצף מתנגן שוב
        if (bonus) {
          busy = true;
          const bc = center(p);
          p.classList.remove('huh'); void p.offsetWidth; p.classList.add('huh');
          Sound.tone(330, .3, { type: 'sine', vol: .09, to: 294 });
          const extra = seq.length - bonusStart;
          pads.forEach((q, k) => s.later(() => { q.classList.add('sing'); sing(k, 300); }, 300 + k * 180));
          s.later(() => { FX.confetti(bc.x, bc.y, 40); Sound.tada(); FX.burst(bc.x, bc.y, ['⭐', '✨'], 10, 32); }, 1200);
          s.later(() => celebrate({ emoji: '🐦', title: extra ? `איזה זיכרון! בונוס: +${extra}` : 'איזה זיכרון!', stars: 3, again: () => App.restart() }), 2300);
          return;
        }
        busy = true; misses++; help++;
        p.classList.remove('huh'); void p.offsetWidth; p.classList.add('huh');
        Sound.tone(330, .3, { type: 'sine', vol: .09, to: 294 });
        if (misses >= 2) pads[seq[pos]].classList.add('lv-hint');
        s.later(() => show(true), 1300);
        return;
      }
      pos++;
      if (pos < seq.length) return;
      busy = true;
      const c = center(p);
      if (seq.length >= GOAL && !bonus) {
        bonus = true; bonusStart = seq.length;
        dots.forEach(d => d.classList.add('on'));
        Sound.chime(); FX.burst(c.x, c.y, ['⭐', '✨'], 10, 32);
        Voice.say('כל הכבוד! עכשיו בונוס!');
        s.later(grow, 2800);
        return;
      }
      Sound.chime(); praise(c.x, c.y - 40, [bonus ? `רצף של ${seq.length}!` : 'עכשיו רצף ארוך יותר']);
      s.later(grow, 3200);
    }));
    // ילדה שלא נוגעת: אחרי 12 שניות הרצף מתנגן שוב
    s.every(() => { if (busy) return; idle++; if (idle >= 12) { help++; show(true); } }, 1000);
    $('.sm', root)._dbg = () => ({ seq: seq.slice(), busy, pos });  // לבדיקות אוטומטיות
    seq = Array.from({ length: START - 1 }, () => randi(0, 3));
    // קודם הקריינית מסבירה, ואז הציפורים מתחילות לשיר
    s.later(grow, 3400);
  }
});
