'use strict';
/* 🌅 בוקר טוב – חדר, ילד או ילדה, וכל צעד הוא אנימציה. אין פסילה. */
const MORNING = [
  { e: '🛏️', name: 'קמים מהמיטה', act: 'wake' },
  { e: '🪥', name: 'מצחצחים שיניים', act: 'brush' },
  { e: '👕', name: 'לובשים חולצה', act: 'shirt' },
  { e: '🧦', name: 'גורבים גרביים', act: 'socks' },
  { e: '👟', name: 'נועלים נעליים', act: 'shoes' },
  { e: '🥣', name: 'אוכלים ארוחת בוקר', act: 'eat' }
];

registerGame({
  hidden: true,
  id: 'morning', name: 'בוקר טוב', emoji: '🌅', color: '#ffb703', say: 'בואי נתכונן לבוקר!',
  levels: [
    { name: 'שלוש', emoji: '🛏️' },
    { name: 'ארבע', emoji: '🪥' },
    { name: 'חמש', emoji: '👟' },
    { name: 'בוקר שלם', emoji: '🥣' }
  ],
  lines: ['בואי נתכונן לבוקר!', 'בוקר טוב!', 'קמים מהמיטה', 'מצחצחים שיניים', 'לובשים חולצה', 'גורבים גרביים', 'נועלים נעליים', 'אוכלים ארוחת בוקר'],
  mount(root, s) {
    const steps = MORNING.slice(0, [3, 4, 5, 6][s.level || 0]);
    let at = 0, misses = 0, poseToken = 0;
    root.innerHTML = `<div class="mrn" data-life-own>
      <div class="mrn-room">
        <div class="mrn-lamp"><i></i></div>
        <div class="mrn-window"><i class="mrn-curtain l"></i><i class="mrn-sun"></i><b class="mrn-bird">🐦</b><i class="mrn-curtain r"></i></div>
        <div class="mrn-bed"><i class="head"></i><i class="matt"></i><i class="pillow"></i><i class="rail"></i><i class="blanket"></i><i class="foot"></i></div>
        <div class="mrn-rug"></div>
        <div class="mrn-zzz">💤</div>
        <div class="mrn-table">🥣</div>
        <div class="mrn-actor">${Life.kid({ pose: 'bed', wear: 'wear-pjs' })}</div>
      </div>
      <div class="mrn-bar"><div class="mrn-dots"></div><div class="mrn-tray"></div></div>
    </div>`;
    const room = $('.mrn', root), actor = $('.mrn-actor', root), tray = $('.mrn-tray', root), dots = $('.mrn-dots', root);

    function pose(name) { Life.setPose(name, actor); }
    function laterPose(name, ms, token) {
      s.later(() => { if (token === poseToken) pose(name); }, ms);
    }
    function burst() {
      const c = center($('.kid', actor));
      FX.burst(c.x, c.y, ['✨', '⭐'], 8, 26);
    }
    function paint() {
      dots.innerHTML = steps.map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('');
      const left = shuffle(steps.slice(at));
      tray.innerHTML = left.map(st => `<button type="button" data-n="${st.name}" aria-label="${st.name}">${st.e}</button>`).join('');
      $$('button', tray).forEach(b => b.onclick = () => tap(b));
      if (typeof I18n !== 'undefined') I18n.touch(tray);
      const step = at;
      s.later(() => {
        if (step !== at || !steps[at]) return;
        const b = [...tray.querySelectorAll('button')].find(x => x.dataset.n === steps[at].name);
        if (b) b.classList.add('mrn-next');
      }, 2400);
    }
    function nope(b) {
      misses++;
      Sound.boing();
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      const k = $('.kid', actor);
      k.classList.add('pose-no');
      s.later(() => k.classList.remove('pose-no'), 560);
      Voice.say(steps[at].name);
      if (misses >= 2) {
        const hint = [...tray.querySelectorAll('button')].find(x => x.dataset.n === steps[at].name);
        if (hint) hint.classList.add('mrn-next');
      }
    }
    function act(kind) {
      const token = ++poseToken;
      if (kind === 'wake') {
        room.classList.add('up');
        pose('wake');
        laterPose('stretch', 1000, token);
        laterPose('idle', 1900, token);
      } else if (kind === 'brush') {
        pose('brush');
        laterPose('idle', 1400, token);
      } else if (kind === 'shirt') {
        Life.wear(actor, 'wear-shirt');
        pose('cheer');
        laterPose('idle', 900, token);
      } else if (kind === 'socks') {
        Life.wear(actor, 'wear-socks');
        pose('cheer');
        laterPose('idle', 700, token);
      } else if (kind === 'shoes') {
        Life.wear(actor, 'wear-shoes');
        pose('cheer');
        laterPose('idle', 700, token);
      } else if (kind === 'eat') {
        room.classList.add('eat');
        pose('eat');
        laterPose('wave', 1200, token);
      }
    }
    function tap(b) {
      Sound.init();
      const need = steps[at];
      if (b.dataset.n !== need.name) { nope(b); return; }
      misses = 0;
      at++;
      Sound.ding(at);
      burst();
      act(need.act);
      if (at >= steps.length) {
        tray.innerHTML = '';
        dots.innerHTML = steps.map(() => '<i class="on"></i>').join('');
        Voice.say('בוקר טוב!', () => celebrate({ emoji: '🌅', title: 'בוקר טוב!', stars: 3, again: () => App.restart() }));
        return;
      }
      Voice.say(steps[at].name);
      paint();
    }
    paint();
    Voice.say(['בואי נתכונן לבוקר!', steps[0].name]);
  }
});
