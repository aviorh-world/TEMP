'use strict';
/* ➕ חשבון – 4 שלבים מ-1 עד 10. ציורים, מספרים, ובחירת תשובה מבין שלוש אפשרויות */
const MATH = (() => {
  const HE_NUM = ['','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר',
    'אחת עשרה','שתים עשרה','שלוש עשרה','ארבע עשרה','חמש עשרה','שש עשרה','שבע עשרה','שמונה עשרה','תשע עשרה','עשרים'];
  const heNum = n => HE_NUM[n] || String(n);
  const ANIMALS = ['🐄', '🐑', '🐔', '🐷', '🐸', '🐶', '🐱', '🐰', '🐝', '🐢', '🦋', '🐠', '🐘', '🦁', '🐵'];
  const STAGES = [
    { name: 'עד 5', emoji: '🐄', max: 5, showPics: true, showNums: true },
    { name: 'עד 10', emoji: '🐑', max: 10, showPics: true, showNums: true },
    { name: 'רק ציורים', emoji: '🐔', max: 7, showPics: true, showNums: false },
    { name: 'מספרים', emoji: '🔢', max: 10, showPics: false, showNums: true, helpPics: true },
    { name: 'חיסור', emoji: '➖', max: 10, showPics: true, showNums: true, sub: true },
    { name: 'עד 20', emoji: '🌟', max: 20, showPics: false, showNums: true, helpPics: true }
  ];
  function lines() {
    return [
      'חשבון! בואי נספור!', 'כמה ביחד?', 'נכון! כל הכבוד!', 'כמעט! בואי נספור ביחד',
      'ועוד', 'שווה', 'לחצי על החיה כדי לספור', 'ספרי את החיות',
      'מה התשובה?', 'בואי ננסה עוד אחת', 'כמעט! נסי שוב', 'סיימת! את אלופה בחשבון!',
      'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר',
      'אחת עשרה', 'שתים עשרה', 'שלוש עשרה', 'ארבע עשרה', 'חמש עשרה',
      'שש עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה', 'עשרים',
      'פחות', 'כמה נשאר?', 'עד 20'
    ];
  }
  return { ANIMALS, STAGES, lines };
})();

registerGame({
  id: 'math', name: 'חשבון', emoji: '➕', color: '#06b6d4', say: 'חשבון! בואי נספור!',
  levels: MATH.STAGES.map(st => ({ name: st.name, emoji: st.emoji })),
  lines: MATH.lines,
  mount(root, s) {
    const lv = s.level || 0;
    const stage = MATH.STAGES[Math.min(lv, MATH.STAGES.length - 1)];
    const animal = pick(MATH.ANIMALS);
    let round = 0, totalRounds = 6, correct = 0, qid = 0;

    function makeQ() {
      if (stage.sub) {
        const a = randi(2, stage.max), b = randi(1, a - 1);
        return { a, b, ans: a - b, sub: true };
      }
      const sum = randi(2, stage.max);
      const a = randi(1, sum - 1), b = sum - a;
      return { a, b, ans: sum };
    }

    function wrongOptions(ans) {
      const opts = new Set([ans]);
      while (opts.size < 3) {
        let w = ans + pick([-2, -1, 1, 2]);
        if (w < 1) w = ans + randi(1, 3);
        if (w > stage.max + 2) w = ans - randi(1, 3);
        opts.add(w);
      }
      return shuffle([...opts]);
    }

    function animalRow(n, cls) {
      return `<div class="mt-row ${cls || ''}">${Array.from({ length: n }, (_, i) => `<span class="mt-ani" data-i="${i}">${animal}</span>`).join('')}</div>`;
    }

    function showQuestion() {
      round++;
      if (round > totalRounds) { win(); return; }
      const my = ++qid;
      let answered = false;
      const q = makeQ();
      const opts = wrongOptions(q.ans);

      let html = '<div class="mt-q">';

      // הצגת הקבוצות
      html += '<div class="mt-groups">';
      if (stage.showPics) {
        if (q.sub) {
          html += `<div class="mt-grp">${Array.from({ length: q.a }, (_, i) => `<span class="mt-ani${i >= q.a - q.b ? ' mt-x' : ''}" data-i="${i}">${animal}</span>`).join('')}</div>`;
        } else {
          html += `<div class="mt-grp">${animalRow(q.a, 'mt-a')}</div>`;
          html += `<div class="mt-plus">➕</div>`;
          html += `<div class="mt-grp">${animalRow(q.b, 'mt-b')}</div>`;
        }
      }
      if (stage.showNums) {
        html += `<div class="mt-eq">`;
        html += `<span class="mt-num">${q.a}</span>`;
        html += `<span class="mt-op">${q.sub ? '−' : '+'}</span>`;
        html += `<span class="mt-num">${q.b}</span>`;
        html += `<span class="mt-op">=</span>`;
        html += `<span class="mt-num mt-qmark">?</span>`;
        html += `</div>`;
      }
      html += '</div>';

      // כפתור עזרה: להציג ציורים (שלב 4)
      if (stage.helpPics) {
        html += `<button class="mt-help">👀 לחצי לעזרה</button>`;
        html += `<div class="mt-help-pics" hidden>`;
        html += `<div class="mt-grp">${animalRow(q.a, 'mt-a')}</div>`;
        html += '<div class="mt-plus">➕</div>';
        html += `<div class="mt-grp">${animalRow(q.b, 'mt-b')}</div>`;
        html += `</div>`;
      }

      // אפשרויות תשובה
      html += '<div class="mt-opts">';
      opts.forEach(o => {
        let label = `<b>${o}</b>`;
        if (stage.showPics && o <= 6) {
          label = `<span class="mt-opt-pics">${animal.repeat(o)}</span>${label}`;
        }
        html += `<button class="mt-opt" data-v="${o}">${label}</button>`;
      });
      html += '</div>';

      // שורת התקדמות
      html += `<div class="sh-dots">${Array.from({ length: totalRounds }, (_, i) => `<i${i < round - 1 ? ' class="on"' : ''}></i>`).join('')}</div>`;
      html += '</div>';

      root.innerHTML = html;

      // עזרה
      const helpBtn = $('.mt-help', root);
      if (helpBtn) {
        helpBtn.onclick = () => {
          Sound.pop();
          const pics = $('.mt-help-pics', root);
          pics.hidden = !pics.hidden;
          if (!pics.hidden) Voice.say('ספרי את החיות');
        };
      }

      // ספירה בלחיצה על חיה
      let counted = 0;
      $$('.mt-ani', root).forEach(a => {
        a.onclick = () => {
          if (a.classList.contains('counted')) return;
          if (a.classList.contains('mt-x')) return;
          counted++;
          a.classList.add('counted');
          Sound.pop();
          a.style.transform = 'scale(1.4)';
          setTimeout(() => { a.style.transform = ''; }, 300);
          Voice.say(heNum(counted));
          FX.text(a.getBoundingClientRect().left + 20, a.getBoundingClientRect().top - 10, String(counted), '#06b6d4');
        };
      });

      // תשובות
      $$('.mt-opt', root).forEach(btn => {
        btn.onclick = () => {
          const v = +btn.dataset.v;
          if (answered || my !== qid) return;
          if (v === q.ans) {
            // נגיעה כפולה מהירה לא מדלגת על שאלה ולא פותחת חגיגה פעמיים
            answered = true;
            $$('.mt-opt', root).forEach(b => { b.disabled = true; });
            Sound.chime();
            btn.classList.add('mt-ok');
            const r = btn.getBoundingClientRect();
            FX.burst(r.left + r.width / 2, r.top, ['⭐', '✨'], 8, 28);
            correct++;
            const p = praise(r.left + r.width / 2, r.top - 30);
            // עדכון ה-?
            const qm = $('.mt-qmark', root);
            if (qm) { qm.textContent = q.ans; qm.classList.remove('mt-qmark'); qm.classList.add('mt-ok'); }
            $$('.sh-dots i', root)[round - 1].classList.add('on');
            s.later(showQuestion, 1800);
          } else {
            Sound.wrong();
            btn.classList.add('mt-wrong');
            btn.disabled = true;
            const wrongCount = $$('.mt-opt.mt-wrong', root).length;
            if (wrongCount < 2) {
              Voice.say('כמעט! נסי שוב');
              return;
            }
            const pics = $('.mt-help-pics', root);
            if (pics) pics.hidden = false;
            const anis = $$('.mt-ani', root).filter(a => (a.offsetParent !== null || !a.closest('[hidden]')) && !a.classList.contains('mt-x'));
            if (!anis.length) {
              const opWord = q.sub ? 'פחות' : 'ועוד';
              Voice.say(['כמעט! נסי שוב', heNum(q.a), opWord, heNum(q.b), 'מה התשובה?']);
              return;
            }
            const retryBtn = el('button', 'mt-retry', '🔄 לנסות שוב?');
            retryBtn.onclick = () => { Sound.pop(); round--; showQuestion(); };
            $('.mt-opts', root).appendChild(retryBtn);
            Voice.say('כמעט! בואי נספור ביחד');
            let cnt = 0;
            anis.forEach((a, i) => {
              s.later(() => {
                if (my !== qid) return;
                cnt = i + 1;
                a.classList.add('counted');
                a.style.transform = 'scale(1.4)';
                setTimeout(() => { a.style.transform = ''; }, 300);
                Sound.pop();
                Voice.say(heNum(cnt));
                FX.text(a.getBoundingClientRect().left + 20, a.getBoundingClientRect().top - 10, String(cnt), '#06b6d4');
              }, 800 + i * 600);
            });
          }
        };
      });

      // הקראה
      if (stage.showPics && !stage.showNums) {
        Voice.say(q.sub ? 'כמה נשאר?' : 'ספרי את החיות');
      } else if (!stage.showPics) {
        const opWord = q.sub ? 'פחות' : 'ועוד';
        Voice.say([heNum(q.a), opWord, heNum(q.b), 'מה התשובה?']);
      } else if (round === 1) {
        Voice.say(q.sub ? 'כמה נשאר?' : 'מה התשובה?');
      }
    }

    function win() {
      celebrate({
        emoji: '➕', title: 'סיימת! את אלופה בחשבון!',
        say: ['סיימת!', pick(PRAISE)],
        stars: correct >= 6 ? 3 : correct >= 4 ? 2 : 1,
        color: '#06b6d4',
        again: () => App.restart()
      });
    }

    showQuestion();
  }
});
