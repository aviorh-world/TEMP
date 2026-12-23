'use strict';
/* 🖼️ הציורים של המשחקים.
   כל אימוג'י שמופיע על המסך מוחלף בציור תלת-ממדי מהתיקייה art/em, כך שהמשחק נראה אותו דבר בכל מכשיר.
   אין צורך לשנות דבר במשחקים: כותבים אימוג'י כרגיל, ב-innerHTML, ב-textContent או ב-fillText על קנבס.
   הוספת אימוג'י חדש: tools/make-art.py מביא את התמונה ומעדכן את js/emoji-list.js. */
const Art = {
  DIR: 'art/em/',
  have: new Set(String(window.EMOJI_ART || '').split(' ')),
  // אימוג'י שלם, כולל צירופים (👩‍🍳). סימני טקסט כמו ✓ או ♪ לא נכללים
  RE: /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\ufe0f|[❤☀☁☂❄✋☝✨⭐])\ufe0f?\p{Emoji_Modifier}?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*/gu,
  key(e) { return [...e].filter(c => c !== '\ufe0f').map(c => c.codePointAt(0).toString(16)).join('-'); },
  url(e) { const k = this.key(e); return this.have.has(k) ? `${this.DIR}${k}.webp` : ''; },
  img(e) {
    const i = document.createElement('img');
    i.className = 'em'; i.alt = e; i.src = this.url(e); i.draggable = false; i.decoding = 'sync';
    return i;
  },
  // ציור בתוך SVG, במקום <text>
  svg(e, cx, cy, size) {
    const u = this.url(e), s = size * 1.15;
    return u ? `<image href="${u}" x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}"/>`
      : `<text x="${cx}" y="${cy}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
  },
  skip(el) { return !el || el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(el.tagName) || !!el.closest('[data-raw]'); },
  swap(tn) {
    const v = tn.nodeValue; this.RE.lastIndex = 0;
    if (!v || !this.RE.test(v) || this.skip(tn.parentElement)) return;
    this.RE.lastIndex = 0;
    const frag = document.createDocumentFragment(); let at = 0, any = false;
    for (const m of v.matchAll(this.RE)) {
      if (!this.url(m[0])) continue;
      any = true;
      if (m.index > at) frag.append(v.slice(at, m.index));
      frag.append(this.img(m[0])); at = m.index + m[0].length;
    }
    if (!any) return;
    if (at < v.length) frag.append(v.slice(at));
    tn.replaceWith(frag);
  },
  touch(node) {
    if (!node) return;
    if (node.nodeType === 3) { this.swap(node); return; }
    if (node.nodeType !== 1) return;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), all = [];
    let n; while ((n = w.nextNode())) all.push(n);
    all.forEach(t => this.swap(t));
  },
  /* ---------- קנבס ---------- */
  pics: new Map(),
  pic(e) {
    const u = this.url(e); if (!u) return null;
    let p = this.pics.get(u);
    if (!p) { p = new Image(); p.src = u; this.pics.set(u, p); }
    return p;
  },
  canvas() {
    const P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
    if (!P || P._art) return;
    const text = P.fillText; P._art = true;
    P.fillText = function (t, x, y, ...rest) {
      if (typeof t === 'string' && t.length < 12 && !this.canvas.closest?.('[data-raw]')) {
        const p = Art.pic(t);
        if (p) {
          if (!p.complete || !p.naturalWidth) return text.call(this, t, x, y, ...rest);
          const fs = parseFloat((/([\d.]+)px/.exec(this.font) || [])[1]) || 16, s = fs * 1.15;
          const a = this.textAlign, b = this.textBaseline;
          const left = a === 'center' ? x - s / 2 : a === 'right' || a === 'end' ? x - s : x;
          const top = b === 'middle' ? y - s / 2 : b === 'top' || b === 'hanging' ? y : b === 'bottom' ? y - s : y - fs * .93;
          this.drawImage(p, left, top, s, s); return;
        }
      }
      return text.call(this, t, x, y, ...rest);
    };
  },
  // טוענים מראש ברקע, כדי שציור לא יופיע באיחור באמצע משחק
  warm(list) { (list || [...this.have]).forEach((k, i) => setTimeout(() => {
    const u = `${this.DIR}${k}.webp`; if (this.pics.has(u)) return;
    const p = new Image(); p.src = u; this.pics.set(u, p);
  }, i * 12)); }
};
Art.canvas();
window.Art = Art;
