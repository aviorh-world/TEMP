'use strict';
/* 🧩 פאזל – 4, 9 או 16 חלקים. תמונות: דפי הצביעה (בצבעים שהיא צבעה) ותמונות מוכנות */
const PUZZLE = {
  lines: ['פאזל! כמה חלקים?', 'בחרי תמונה', 'תמונה מהגלריה', 'איזו תמונה יפה! עכשיו נעשה ממנה פאזל', 'גררי כל חלק למקום שלו', 'מתאים!', 'כמעט! נסי מקום אחר', 'עוד חלק אחד!', 'הפאזל מוכן!', 'איזה יופי של פאזל!']
};

registerGame({
  id: 'puzzle', name: 'פאזל', emoji: '🧩', color: '#43aa8b', say: 'פאזל! כמה חלקים?',
  levels: [
    { name: 'קל', emoji: '4️⃣' },
    { name: 'עוד קצת', emoji: '9️⃣' },
    { name: 'דומה', emoji: '🌫️' },
    { name: 'אלוף', emoji: '🧩' }
  ],
  lines: PUZZLE.lines,
  mount(root, s) {
    // תמונות מוכנות: סצנות של אימוג׳ים על רקע צבעוני
    const SCENES = [
      { n: 'חווה', bg: ['#bfe9ff', '#9be15d', .56], items: [['☀️', 82, 16, 15], ['☁️', 26, 14, 13], ['🏠', 22, 52, 24], ['🌳', 52, 46, 20], ['🐄', 72, 72, 20], ['🐔', 34, 82, 13], ['🌻', 90, 52, 13]] },
      { n: 'ים', bg: ['#7fd8ff', '#f7deae', .78], items: [['🐳', 30, 30, 26], ['🐠', 76, 22, 14], ['🐙', 62, 56, 18], ['🦀', 22, 86, 14], ['🐚', 80, 88, 11], ['🐟', 40, 60, 12]] },
      { n: 'חלל', bg: ['#2b1f6b', '#1b1446', 1], items: [['🚀', 30, 56, 26], ['🪐', 72, 28, 22], ['🌙', 18, 16, 14], ['⭐', 50, 14, 10], ['👽', 74, 74, 18], ['✨', 52, 44, 10]] },
      { n: 'יום הולדת', bg: ['#ffe3f1', '#ffc8e1', 1], items: [['🎂', 50, 62, 28], ['🎈', 18, 24, 18], ['🎈', 82, 26, 18], ['🎁', 20, 78, 16], ['🎉', 50, 18, 16], ['🧁', 80, 78, 14]] },
      { n: 'חורף', pack: 'album-seasons', bg: ['#d7ecff', '#f4fbff', .7], items: [['⛄', 50, 62, 28], ['❄️', 18, 22, 16], ['❄️', 80, 30, 14], ['🎿', 22, 80, 16], ['🧣', 78, 78, 14], ['🌙', 82, 16, 12]] },
      { n: 'אביב', pack: 'album-seasons', bg: ['#e7f8ff', '#c8f5c0', .55], items: [['🌸', 22, 70, 18], ['🌷', 50, 62, 22], ['🌻', 78, 68, 20], ['🦋', 30, 28, 16], ['🐝', 70, 24, 14], ['☀️', 84, 14, 14]] }
    ];
    // תמונות מהגלריה נשמרות במכשיר בלבד (עד 6 אחרונות), חתוכות לריבוע
    const photos = () => Store.get('pzPhotos', []);
    const pics = () => {
      const mine = photos().map((src, i) => ({ kind: 'photo', src, name: 'התמונה שלי', i }));
      const saved = Store.get('coloring', {});
      const pages = COLORING.PAGES.map(p => ({ kind: 'page', p, fills: saved[p.id], name: p.name, mine: (saved[p.id] || []).some(f => f && f !== '#ffffff') }));
      // ציורים שהיא צבעה קודם
      const scenes = SCENES.filter(sc => !sc.pack || packOpen(sc.pack));
      return mine.concat(pages.filter(x => x.mine), scenes.map(sc => ({ kind: 'scene', sc, name: sc.n })), pages.filter(x => !x.mine));
    };

    // ציור התמונה על קנבס ריבועי
    function render(pic, size) {
      const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
      if (pic.kind === 'scene') {
        const [a, b, split] = pic.sc.bg;
        const fade = (y0, y1, top, bot) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); return g; };
        x.fillStyle = fade(0, size * split, a, Art.mix(a, '#ffffff', split < 1 ? .6 : .18)); x.fillRect(0, 0, size, size * split);
        if (split < 1) {
          x.fillStyle = fade(size * split - size * .06, size, Art.mix(b, '#ffffff', .25), Art.mix(b, '#1f6a4a', .22));
          x.beginPath(); x.moveTo(0, size * split); x.quadraticCurveTo(size * .28, size * (split - .07), size * .55, size * split); x.quadraticCurveTo(size * .8, size * (split + .05), size, size * (split - .02)); x.lineTo(size, size); x.lineTo(0, size); x.fill();
        }
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000';
        return Art.ready(pic.sc.items.map(q => q[0])).then(() => {
          pic.sc.items.forEach(([e, px, py, z]) => { x.font = `${size * z * 1.12 / 100}px serif`; x.fillText(e, size * px / 100, size * py / 100); });
          return c;
        });
      }
      if (pic.kind === 'photo') return new Promise(res => {
        const img = new Image();
        img.onload = () => { x.drawImage(img, 0, 0, size, size); res(c); };
        img.onerror = () => res(c);
        img.src = pic.src;
      });
      // דף צביעה: האזורים שלא נצבעו מקבלים צבעים שמחים
      let i = 0; const P = PALETTE.map(q => q[1]).slice(0, 11), nat = COLORING.natural(pic.p.id);
      const body = pic.p.svg.replace(/class="r"/g, () => { const f = (pic.fills || [])[i]; const col = f && f !== '#ffffff' ? f : nat[i] || P[(i * 7 + 3) % P.length]; i++; return `class="r" fill="${col}"`; });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}"><style>.r,.ln{stroke:#4a3a63;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}.ln,.ln path{fill:none}.fix{fill:#3b2f4a}</style><rect width="400" height="400" fill="${COLORING.sky(pic.p.id)}"/>${Art.selfShade(body)}</svg>`;
      return new Promise(res => {
        const img = new Image();
        img.onload = () => { x.drawImage(img, 0, 0, size, size); res(c); };
        img.onerror = () => res(c);
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      });
    }

    const lv = s.level || 0;
    const plan = [[2, .15], [3, .08], [3, 0], [4, 0]][lv] || [2, .15];
    let N = plan[0], ghostOp = plan[1];
    const showRef = lv >= 2;
    function chooseSize() {
      root.innerHTML = `<div class="picker"><h3>🧩 כמה חלקים?</h3><div class="opts">
        ${[[2, '4', '#06d6a0'], [3, '9', '#ffd166'], [4, '16', '#ef476f']].map(([n, t, c], i) => `<button class="opt" data-n="${n}" style="--c:${c};--i:${i}"><span class="oe pz-grid g${n}">${'<i></i>'.repeat(n * n)}</span>${t}</button>`).join('')}</div></div>`;
      $$('.opt', root).forEach(b => b.onclick = () => { Sound.pop(); N = +b.dataset.n; choosePic(); });
      Voice.say('פאזל! כמה חלקים?');
    }
    async function choosePic() {
      root.innerHTML = `<div class="picker lt-words"><h3>🖼️ בחרי תמונה</h3><div class="lt-wgrid pz-pics"></div></div>`;
      const grid = $('.pz-pics', root);
      // כפתור: בחירת תמונה מהגלריה (או מהמצלמה) של המכשיר
      const add = el('button', 'lt-wc pz-add'); add.style.setProperty('--i', 0);
      add.innerHTML = '<span class="we">📷</span><span class="ww">מהגלריה</span>';
      const inp = el('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; add.appendChild(inp);
      add.onclick = e => { if (e.target === inp) return; Sound.pop(); inp.click(); };
      inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) loadPhoto(f); };
      grid.appendChild(add);
      const list = pics();
      for (const [i, pic] of list.entries()) {
        const b = el('button', 'lt-wc'); b.style.setProperty('--i', i);
        const c = await render(pic, 160); c.className = 'pz-thumb'; b.appendChild(c);
        b.appendChild(el('span', 'ww', pic.name + (pic.mine ? ' ✨' : '')));
        b.onclick = () => { Sound.pop(); play(pic); };
        if (!s.alive) return; grid.appendChild(b);
      }
      Voice.say('בחרי תמונה');
    }

    // טעינת תמונה: חיתוך מרכזי לריבוע, הקטנה ושמירה במכשיר
    function loadPhoto(file) {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const m = Math.min(img.naturalWidth, img.naturalHeight); if (!m) return;
        const c = document.createElement('canvas'); c.width = c.height = 720;
        c.getContext('2d').drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, 720, 720);
        const src = c.toDataURL('image/jpeg', .82);
        let list = [src].concat(photos()).slice(0, 6);
        Store.set('pzPhotos', list);
        // אם אין מקום באחסון – שומרים פחות תמונות
        while (list.length > 1 && JSON.stringify(Store.get('pzPhotos', [])) !== JSON.stringify(list)) { list = list.slice(0, -1); Store.set('pzPhotos', list); }
        if (!s.alive) return;
        Sound.tada(); Voice.say('איזו תמונה יפה! עכשיו נעשה ממנה פאזל');
        play({ kind: 'photo', src, name: 'התמונה שלי' });
      };
      img.onerror = () => { URL.revokeObjectURL(url); Sound.wrong(); };
      img.src = url;
    }

    async function play(pic) {
      let peeksLeft = [3, 3, 2, 1][lv], peekStars = 0;
      root.innerHTML = `<div class="pzl"><div class="pz-board"><canvas class="pz-ghost"></canvas><div class="pz-cells"></div></div><div class="pz-tray"></div>${showRef ? '<div class="pz-ref-wrap"></div>' : ''}<button class="pz-peek">👁️ הצצה (${peeksLeft})</button></div>`;
      const wrap = $('.pzl', root), board = $('.pz-board', root), tray = $('.pz-tray', root), cells = $('.pz-cells', root), ghost = $('.pz-ghost', root);
      const land = wrap.clientWidth > wrap.clientHeight;
      wrap.classList.toggle('land', land);
      const avail = land ? Math.min(wrap.clientHeight - 24, wrap.clientWidth * .55) : Math.min(wrap.clientWidth - 24, wrap.clientHeight * .58);
      const S = Math.floor(avail / N) * N, cs = S / N;
      board.style.width = board.style.height = S + 'px';
      const full = await render(pic, Math.max(600, S * 2));
      if (!s.alive) return;
      ghost.width = ghost.height = S; ghost.getContext('2d').drawImage(full, 0, 0, S, S);
      ghost.style.opacity = ghostOp;
      if (showRef) {
        const refW = $('.pz-ref-wrap', root);
        const rS = Math.min(100, S * .28);
        const rc = document.createElement('canvas'); rc.width = rc.height = rS; rc.className = 'pz-ref';
        const rx = rc.getContext('2d'); rx.drawImage(full, 0, 0, rS, rS);
        rx.strokeStyle = 'rgba(0,0,0,.35)'; rx.lineWidth = 1;
        for (let gi = 1; gi < N; gi++) { const p = gi * rS / N; rx.beginPath(); rx.moveTo(p, 0); rx.lineTo(p, rS); rx.stroke(); rx.beginPath(); rx.moveTo(0, p); rx.lineTo(rS, p); rx.stroke(); }
        refW.appendChild(rc);
      }
      cells.style.gridTemplateColumns = `repeat(${N},1fr)`;
      cells.innerHTML = Array.from({ length: N * N }, (_, i) => `<i data-i="${i}"></i>`).join('');
      let left = N * N;
      const order = shuffle(Array.from({ length: N * N }, (_, i) => i));
      // גודל החלקים מחושב לפי המקום במגש, כך שכולם נכנסים בלי לגלוש מעל הלוח
      const GAP = 10;
      let ts = Math.min(cs * .72, land ? 96 : 78);
      const fitTray = () => {
        const tr = tray.getBoundingClientRect();
        if (tr.width < 40 || tr.height < 40) return;
        let next = Math.min(cs, land ? 120 : 100);
        while (next > 28) {
          const per = Math.max(1, Math.floor((tr.width - 12 + GAP) / (next + GAP)));
          if (Math.ceil(N * N / per) * (next + GAP) <= tr.height - 12) break;
          next -= 2;
        }
        ts = next;
        $$('.pz-piece', tray).forEach(p => { p.style.width = p.style.height = ts + 'px'; });
      };
      order.forEach((k, j) => {
        const pc = document.createElement('canvas'), q = full.width / N;
        pc.width = pc.height = cs * 2; pc.getContext('2d').drawImage(full, (k % N) * q, Math.floor(k / N) * q, q, q, 0, 0, cs * 2, cs * 2);
        const piece = el('div', 'pz-piece'); piece.appendChild(pc); piece.dataset.k = k;  // data-k לבדיקות אוטומטיות
        piece.style.width = piece.style.height = ts + 'px'; piece.style.setProperty('--r', randi(-12, 12) + 'deg'); piece.style.setProperty('--i', j);
        tray.appendChild(piece);
        draggable(piece, {
          onDrop: (x, y) => {
            const r = board.getBoundingClientRect();
            const cx = r.left + ((k % N) + .5) * cs, cy = r.top + (Math.floor(k / N) + .5) * cs;
            if (Math.hypot(x - cx, y - cy) > cs * .55) {
              if (hit(board, x, y, 0)) { Sound.wrong(); if (Math.random() < .5) Voice.say('כמעט! נסי מקום אחר'); }
              return false;
            }
            // נכנס למקום
            piece.remove();
            const cell = $(`i[data-i="${k}"]`, cells); const done = document.createElement('canvas'); done.width = done.height = cs * 2;
            done.getContext('2d').drawImage(pc, 0, 0); cell.appendChild(done); cell.classList.add('ok');
            left--; Sound.ding(N * N - left);
            FX.burst(cx, cy, ['✨', '⭐'], 6, 26);
            if (left === 1) Voice.say('עוד חלק אחד!');
            else if (left > 0 && (N * N - left) % 3 === 0) praise(cx, cy - 30);
            else if (left > 0) Voice.say('מתאים!');
            if (left === 0) {
              board.classList.add('done'); Sound.tada();
              const c = center(board); FX.confetti(c.x, c.y, 70); Voice.say(['הפאזל מוכן!', pick(PRAISE)]);
              s.later(() => celebrate({ emoji: '🧩', title: 'איזה יופי של פאזל!', stars: Math.max(1, 3 - peekStars), again: () => App.restart() }), 2200);
            }
            return true;
          }
        });
      });
      const peekBtn = $('.pz-peek', root);
      if (peekBtn) peekBtn.onclick = () => {
        if (peeksLeft <= 0) return;
        peeksLeft--; peekStars++;
        peekBtn.textContent = peeksLeft > 0 ? `👁️ הצצה (${peeksLeft})` : '👁️';
        peekBtn.disabled = peeksLeft <= 0;
        Sound.sparkle();
        ghost.style.transition = 'opacity .3s'; ghost.style.opacity = 1;
        s.later(() => { ghost.style.opacity = ghostOp; }, 1500);
      };
      requestAnimationFrame(() => requestAnimationFrame(fitTray));
      Voice.say('גררי כל חלק למקום שלו');
    }
    const scenes = pics().filter(p => p.kind === 'scene');
    play(scenes[lv % Math.max(1, scenes.length)] || pics()[0]);
  }
});
