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
  /* ---------- נפח לציורי SVG ----------
     shade הופך כל צבע שטוח לצבע עם אור למעלה וצל רך למטה, כך שהדמויות שציירנו נראות מאותו עולם כמו התמונות.
     הגדרות הצבע יושבות ב-SVG אחד שתמיד קיים בדף (הגדרות בתוך מסך מוסתר לא מצטיירות). */
  mix(a, b, t) {
    const n = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
    const x = n(a), y = n(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  },
  host: null, tones: new Set(),
  define(html) {
    if (!this.host) {
      this.host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      this.host.setAttribute('width', 0); this.host.setAttribute('height', 0); this.host.setAttribute('aria-hidden', 'true');
      this.host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      document.body.prepend(this.host);
    }
    this.host.insertAdjacentHTML('beforeend', html);
  },
  tone(c) {
    const id = 'tn' + c.slice(1).toLowerCase();
    if (!this.tones.has(id)) {
      this.tones.add(id);
      this.define(`<radialGradient id="${id}" cx=".36" cy=".24" r=".92"><stop offset="0" stop-color="${this.mix(c, '#ffffff', .45)}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${this.mix(c, '#6a2560', .24)}"/></radialGradient>`);
    }
    return `url(#${id}) ${c}`;
  },
  shade(svg) {
    return svg.replace(/fill="(#(?:[0-9a-f]{6}|[0-9a-f]{3}))"/gi, (m, c) => {
      const h = this.mix(c, c, 0).slice(1), l = [0, 2, 4].reduce((t, i) => t + parseInt(h.slice(i, i + 2), 16), 0) / 765;
      return l < .3 ? m : `fill="${this.tone('#' + h)}"`;
    });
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
  // כדור עם אור וצל, לגופים שמצוירים בקנבס
  ball(c, x, y, r, col) {
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.12);
    g.addColorStop(0, this.mix(col, '#ffffff', .55)); g.addColorStop(.5, col); g.addColorStop(1, this.mix(col, '#4a1e5a', .3));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  },
  /* ציור SVG שנצרב פעם אחת לתמונה, ואז מצויר בקנבס בכל פריים בלי מאמץ */
  sprites: new Map(),
  sprite(key, w, h, body) {
    let p = this.sprites.get(key);
    if (!p) {
      p = { w, h, cv: null }; this.sprites.set(key, p);
      const im = new Image(), k = Math.min(3, window.devicePixelRatio || 1) > 1.5 ? 2 : 1.5;
      im.onload = () => {
        const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k;
        const c = cv.getContext('2d'); if (!c) return;
        c.drawImage(im, 0, 0, cv.width, cv.height); p.cv = cv;
      };
      im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body()}</svg>`);
    }
    return p;
  },
  put(c, p, x, y, w, h) { if (!p.cv) return false; c.drawImage(p.cv, x, y, w == null ? p.w : w, h == null ? p.h : h); return true; },
  // מבטיח שהציורים נטענו, לציור חד-פעמי על קנבס (פאזל, מדבקה)
  ready(list) { return Promise.all(list.map(e => { const p = this.pic(e); return !p || (p.complete && p.naturalWidth) ? 0 : new Promise(r => { p.addEventListener('load', r); p.addEventListener('error', r); setTimeout(r, 2500); }); })); },
  // ציור SVG עצמאי (לתמונה) שמביא איתו את הגדרות הצבע שלו
  selfShade(svg) {
    const used = new Set(), body = svg.replace(/fill="(#[0-9a-f]{6})"/gi, (m, c) => { c = c.toLowerCase(); if (c === '#ffffff' || c === '#3b2f4a') return m; used.add(c); return `fill="url(#q${c.slice(1)})"`; });
    return `<defs>${[...used].map(c => `<radialGradient id="q${c.slice(1)}" cx=".36" cy=".24" r=".92"><stop offset="0" stop-color="${this.mix(c, '#ffffff', .45)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${this.mix(c, '#6a2a7a', .24)}"/></radialGradient>`).join('')}</defs>${body}`;
  },
  // טוענים מראש ברקע, כדי שציור לא יופיע באיחור באמצע משחק
  warm(list) { (list || [...this.have]).forEach((k, i) => setTimeout(() => {
    const u = `${this.DIR}${k}.webp`; if (this.pics.has(u)) return;
    const p = new Image(); p.src = u; this.pics.set(u, p);
  }, i * 12)); }
};
Art.canvas();
window.Art = Art;
