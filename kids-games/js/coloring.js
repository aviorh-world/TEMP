'use strict';
/* 🖍️ דפי צביעה – בוחרים צבע ונוגעים באזור בציור כדי לצבוע אותו */
const PALETTE = [
  ['אדום', '#ff4d4d'], ['כתום', '#ff9f1c'], ['צהוב', '#ffd60a'], ['ירוק בהיר', '#9be15d'], ['ירוק', '#2ec27e'], ['תכלת', '#7fd8ff'],
  ['כחול', '#3a86ff'], ['סגול', '#9b5de5'], ['ורוד', '#ff70a6'], ['חום', '#a0612f'], ['בז׳', '#ffd6b8'], ['שחור', '#3b2f4a']
];
const COLORING = (() => {
  const cloud = (x, y, s = 1) => `<path class="r" transform="translate(${x} ${y}) scale(${s})" d="M0,0 a25,25 0 0,1 40,-22 a32,32 0 0,1 58,8 a24,24 0 0,1 8,44 h-100 a22,22 0 0,1 -6,-30 z"/>`;
  const heart = (x, y, s = 1) => `<path class="r" transform="translate(${x} ${y}) scale(${s})" d="M0,12 C-14,2 -18,-4 -18,-10 C-18,-16 -13,-20 -8,-20 C-4,-20 -1,-17 0,-14 C1,-17 4,-20 8,-20 C13,-20 18,-16 18,-10 C18,-4 14,2 0,12Z"/>`;
  const sun = (x, y, r) => `<g class="ln">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${x + Math.cos(a) * (r + 8)},${y + Math.sin(a) * (r + 8)} L${x + Math.cos(a) * (r + 22)},${y + Math.sin(a) * (r + 22)}"/>`; }).join('')}</g><circle class="r" cx="${x}" cy="${y}" r="${r}"/>`;
  const eye = (x, y, r = 4) => `<circle class="fix" cx="${x}" cy="${y}" r="${r}"/>`;
  const petals = (cx, cy, d, rx, ry, n) => Array.from({ length: n }, (_, i) => { const a = i * 360 / n, t = a * Math.PI / 180; return `<ellipse class="r" cx="${(cx + Math.sin(t) * d).toFixed(1)}" cy="${(cy - Math.cos(t) * d).toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${(cx + Math.sin(t) * d).toFixed(1)} ${(cy - Math.cos(t) * d).toFixed(1)})"/>`; }).join('');
  const band = (cx, cy, r1, r2) => `<path class="r" d="M${cx - r2},${cy} A${r2},${r2} 0 0 1 ${cx + r2},${cy} L${cx + r1},${cy} A${r1},${r1} 0 0 0 ${cx - r1},${cy} Z"/>`;

  const PAGES = [
    { id: 'butterfly', name: 'פרפר', emo: '🦋', svg: `
      <path class="ln" d="M200,140 Q185,95 160,72 M200,140 Q215,95 240,72"/>
      <circle class="r" cx="160" cy="70" r="11"/><circle class="r" cx="240" cy="70" r="11"/>
      <path class="r" d="M195,170 C150,90 50,70 45,140 C40,200 120,215 195,200 Z"/>
      <path class="r" d="M205,170 C250,90 350,70 355,140 C360,200 280,215 205,200 Z"/>
      <path class="r" d="M195,212 C140,215 80,250 100,310 C120,350 180,300 197,240 Z"/>
      <path class="r" d="M205,212 C260,215 320,250 300,310 C280,350 220,300 203,240 Z"/>
      <circle class="r" cx="110" cy="140" r="24"/><circle class="r" cx="290" cy="140" r="24"/>
      <circle class="r" cx="160" cy="178" r="12"/><circle class="r" cx="240" cy="178" r="12"/>
      <circle class="r" cx="140" cy="275" r="17"/><circle class="r" cx="260" cy="275" r="17"/>
      <ellipse class="r" cx="200" cy="225" rx="16" ry="68"/>
      <circle class="r" cx="200" cy="145" r="24"/>${eye(192, 141)}${eye(208, 141)}<path class="ln" d="M193,153 Q200,159 207,153"/>
      ${heart(60, 340, 1.2)}${heart(340, 345, 1)}` },
    { id: 'house', name: 'בית', emo: '🏠', svg: `
      ${sun(335, 70, 32)}${cloud(50, 95, 1)}
      <path class="r" d="M0,335 Q200,305 400,335 V400 H0Z"/>
      <rect class="r" x="245" y="105" width="32" height="60"/>
      <rect class="r" x="110" y="190" width="180" height="150"/>
      <path class="r" d="M88,197 L200,100 L312,197 Z"/>
      <circle class="r" cx="200" cy="155" r="18"/>
      <rect class="r" x="178" y="262" width="46" height="78" rx="8"/>${eye(214, 302, 4)}
      <rect class="r" x="128" y="215" width="42" height="42" rx="4"/><rect class="r" x="232" y="215" width="42" height="42" rx="4"/>
      <path class="ln" d="M149,215 V257 M128,236 H170 M253,215 V257 M232,236 H274"/>
      <rect class="r" x="333" y="255" width="22" height="88"/><circle class="r" cx="344" cy="228" r="44"/>
      <circle class="r" cx="40" cy="355" r="10"/><circle class="r" cx="70" cy="365" r="10"/><circle class="r" cx="380" cy="372" r="10"/>` },
    { id: 'fish', name: 'דג', emo: '🐠', svg: `
      <circle class="r" cx="335" cy="85" r="15"/><circle class="r" cx="358" cy="50" r="10"/><circle class="r" cx="320" cy="40" r="7"/>
      <path class="r" d="M0,355 Q100,330 200,350 T400,345 V400 H0Z"/>
      <path class="r" d="M40,395 C20,350 60,330 40,290 C70,320 55,360 72,395Z"/><path class="r" d="M345,395 C325,355 365,335 350,300 C380,330 365,365 378,395Z"/>
      <path class="r" d="M150,140 C170,92 232,95 242,142 Z"/><path class="r" d="M170,258 C180,300 222,300 232,256 Z"/>
      <path class="r" d="M285,200 L362,138 L350,200 L362,262 Z"/>
      <path class="r" d="M68,200 C110,110 250,110 296,200 C250,290 110,290 68,200 Z"/>
      <path class="r" d="M168,129 C188,170 188,230 168,271 L194,276 C214,230 214,170 194,124 Z"/>
      <path class="r" d="M228,136 C244,172 244,228 228,264 L250,252 C262,222 262,178 250,148 Z"/>
      <circle class="r" cx="118" cy="185" r="17"/>${eye(121, 185, 7)}<path class="ln" d="M80,210 Q92,220 104,212"/>` },
    { id: 'flower', name: 'פרח', emo: '🌸', svg: `
      ${sun(345, 60, 28)}
      <path class="r" d="M193,300 L193,180 L207,180 L207,300Z"/>
      <path class="r" d="M200,268 C160,258 138,226 150,212 C176,218 196,240 200,268Z"/><path class="r" d="M200,240 C240,230 262,200 250,188 C224,194 204,214 200,240Z"/>
      ${petals(200, 130, 52, 30, 46, 6)}
      <circle class="r" cx="200" cy="130" r="34"/>${eye(190, 124)}${eye(210, 124)}<path class="ln" d="M190,140 Q200,148 210,140"/>
      <path class="r" d="M140,306 L260,306 L245,392 L155,392 Z"/><rect class="r" x="128" y="288" width="144" height="26" rx="8"/>
      ${heart(70, 300, 1.3)}` },
    { id: 'icecream', name: 'גלידה', emo: '🍦', svg: `
      <path class="r" d="M140,225 L260,225 L200,388 Z"/>
      <path class="ln" d="M155,255 L237,255 M166,285 L226,285 M177,315 L216,315 M188,345 L206,345"/>
      <circle class="r" cx="158" cy="205" r="48"/><circle class="r" cx="242" cy="205" r="48"/>
      <circle class="r" cx="200" cy="142" r="54"/>${eye(185, 140)}${eye(215, 140)}<path class="ln" d="M188,156 Q200,165 212,156"/>
      <rect class="r" x="168" y="105" width="18" height="7" rx="3" transform="rotate(-30 177 108)"/><rect class="r" x="220" y="110" width="18" height="7" rx="3" transform="rotate(25 229 113)"/>
      <rect class="r" x="140" y="200" width="18" height="7" rx="3" transform="rotate(40 149 203)"/><rect class="r" x="250" y="195" width="18" height="7" rx="3" transform="rotate(-20 259 198)"/>
      <path class="ln" d="M200,88 Q206,62 226,52"/><circle class="r" cx="200" cy="80" r="17"/>
      ${heart(60, 80, 1.4)}${heart(345, 300, 1.2)}${heart(60, 320, 1)}` },
    { id: 'car', name: 'מכונית', emo: '🚗', svg: `
      ${sun(60, 70, 30)}${cloud(250, 80, .9)}
      <rect class="r" x="0" y="318" width="400" height="82"/><path class="ln" d="M20,360 H70 M120,360 H170 M220,360 H270 M320,360 H370"/>
      <path class="r" d="M40,272 Q40,222 90,217 L130,217 L165,160 L275,160 L315,217 L352,222 Q372,227 372,272 Z"/>
      <path class="r" d="M142,214 L174,174 L214,174 L214,214Z"/><path class="r" d="M226,174 L266,174 L298,214 L226,214Z"/>
      <path class="ln" d="M220,220 V268 M232,238 H246"/>
      <circle class="r" cx="355" cy="242" r="11"/>
      <circle class="r" cx="110" cy="276" r="38"/><circle class="r" cx="300" cy="276" r="38"/>
      <circle class="r" cx="110" cy="276" r="14"/><circle class="r" cx="300" cy="276" r="14"/>` },
    { id: 'cat', name: 'חתול', emo: '🐱', svg: `
      <path class="r" d="M290,332 C362,322 372,250 332,230 C320,226 314,240 322,247 C346,266 340,305 290,312 Z"/>
      <ellipse class="r" cx="220" cy="300" rx="92" ry="70"/>
      <ellipse class="r" cx="180" cy="362" rx="24" ry="15"/><ellipse class="r" cx="252" cy="364" rx="24" ry="15"/>
      <path class="r" d="M108,135 L102,62 L156,104Z"/><path class="r" d="M232,135 L238,62 L184,104Z"/>
      <circle class="r" cx="170" cy="170" r="76"/>
      <path class="r" d="M114,118 L112,84 L138,104Z"/><path class="r" d="M226,118 L228,84 L202,104Z"/>
      <ellipse class="r" cx="143" cy="162" rx="14" ry="18"/><ellipse class="r" cx="197" cy="162" rx="14" ry="18"/>${eye(145, 165, 6)}${eye(199, 165, 6)}
      <path class="r" d="M160,190 L180,190 L170,202Z"/>
      <path class="ln" d="M170,202 Q160,215 150,208 M170,202 Q180,215 190,208 M140,196 L95,188 M140,204 L96,210 M200,196 L245,188 M200,204 L244,210"/>
      <circle class="r" cx="70" cy="335" r="40"/><path class="ln" d="M40,315 Q70,340 100,320 M35,340 Q70,365 105,345 M55,298 Q80,330 75,372"/>` },
    { id: 'rainbow', name: 'קשת', emo: '🌈', svg: `
      ${sun(345, 60, 28)}
      ${band(200, 300, 155, 178)}${band(200, 300, 132, 155)}${band(200, 300, 109, 132)}${band(200, 300, 86, 109)}${band(200, 300, 63, 86)}${band(200, 300, 40, 63)}
      ${cloud(10, 300, 1.15)}${cloud(268, 300, 1.15)}
      ${heart(200, 360, 1.6)}${heart(60, 80, 1.2)}${heart(130, 40, .9)}
      <path class="r" d="M0,400 V370 Q100,350 200,385 T400,370 V400Z"/>` },
    { id: 'dinosaur', name: 'דינוזאור', emo: '🦕', svg: `
      ${sun(60, 60, 28)}${cloud(280, 55, .9)}
      <path class="r" d="M0,340 Q200,310 400,340 V400 H0Z"/>
      <ellipse class="r" cx="200" cy="260" rx="80" ry="55"/>
      <circle class="r" cx="230" cy="190" r="42"/>
      <path class="r" d="M252,210 L290,195 L275,215 Z"/>
      ${eye(220, 183, 5)}
      <path class="ln" d="M262,205 Q268,212 262,218"/>
      <path class="r" d="M128,250 L105,310 L130,310 L140,260Z"/>
      <path class="r" d="M240,260 L255,310 L280,310 L260,250Z"/>
      <path class="r" d="M118,230 L85,210 L90,230Z"/>
      <path class="r" d="M118,250 L80,250 L85,265Z"/>
      <path class="r" d="M275,255 Q320,290 310,330 L290,330 Q285,290 260,260Z"/>
      <path class="r" d="M210,195 Q195,155 215,140 Q230,152 232,172"/>
      <path class="r" d="M235,185 Q230,145 250,135 Q260,150 255,175"/>
      <ellipse class="r" cx="200" cy="250" rx="40" ry="20"/>
      ${heart(340, 120, 1.2)}` },
    { id: 'rocket', name: 'טיל', emo: '🚀', svg: `
      <circle class="r" cx="80" cy="80" r="18"/><circle class="r" cx="60" cy="60" r="8"/><circle class="r" cx="45" cy="90" r="6"/>
      <circle class="r" cx="340" cy="100" r="12"/><circle class="r" cx="370" cy="60" r="7"/>
      <path class="r" d="M175,70 Q200,30 225,70 L225,280 L175,280Z"/>
      <circle class="r" cx="200" cy="140" r="22"/>
      <circle class="r" cx="200" cy="140" r="12"/>
      <circle class="r" cx="200" cy="200" r="12"/>
      <path class="r" d="M175,230 L140,300 L175,280Z"/>
      <path class="r" d="M225,230 L260,300 L225,280Z"/>
      <path class="r" d="M180,280 L200,340 L220,280Z"/>
      <path class="r" d="M185,340 Q200,380 215,340 L210,355 Q200,375 190,355Z"/>
      ${heart(80, 300, 1)}${heart(320, 280, 1.1)}` },
    { id: 'turtle', name: 'צב', emo: '🐢', svg: `
      ${sun(340, 65, 30)}${cloud(60, 50, .9)}
      <path class="r" d="M0,320 Q200,290 400,320 V400 H0Z"/>
      <path class="r" d="M110,250 Q200,120 290,250 Q200,290 110,250Z"/>
      <path class="r" d="M145,210 Q200,165 255,210 Q200,230 145,210Z"/>
      <path class="r" d="M170,240 Q200,220 230,240 Q200,250 170,240Z"/>
      <circle class="r" cx="200" cy="210" r="18"/>
      <circle class="r" cx="310" cy="240" r="28"/>
      ${eye(302, 232, 4)}${eye(318, 232, 4)}
      <path class="ln" d="M305,250 Q310,256 315,250"/>
      <path class="r" d="M110,255 L90,290 L115,285Z"/>
      <path class="r" d="M290,255 L310,290 L285,285Z"/>
      <path class="r" d="M140,270 L125,310 L150,305Z"/>
      <path class="r" d="M260,270 L275,310 L250,305Z"/>
      <path class="r" d="M330,250 Q365,260 350,290 L340,280 Q345,260 325,255Z"/>
      ${heart(50, 160, 1)}` },
    { id: 'elephant', name: 'פיל', emo: '🐘', svg: `
      ${cloud(60, 50, .8)}${cloud(300, 70, .7)}
      <path class="r" d="M0,340 Q200,315 400,340 V400 H0Z"/>
      <ellipse class="r" cx="210" cy="240" rx="100" ry="70"/>
      <circle class="r" cx="280" cy="180" r="55"/>
      <path class="r" d="M260,160 L240,130 Q250,120 265,125 L260,160Z"/>
      <path class="r" d="M310,165 L340,138 Q350,130 345,145 L310,165Z"/>
      ${eye(268, 172, 5)}
      <path class="r" d="M302,195 Q320,220 310,260 Q300,290 285,310 L275,305 Q290,270 290,250 Q295,220 282,200Z"/>
      <ellipse class="r" cx="280" cy="175" rx="10" ry="6"/>
      <path class="r" d="M145,280 L135,340 L155,340 L160,280Z"/>
      <path class="r" d="M200,285 L195,340 L215,340 L215,285Z"/>
      <path class="r" d="M250,280 L250,340 L270,340 L265,280Z"/>
      <path class="r" d="M110,230 Q90,240 100,260 L115,250Z"/>
      ${heart(60, 150, 1.3)}${heart(350, 300, 1)}` },
    { id: 'owl', name: 'ינשוף', emo: '🦉', svg: `
      <circle class="r" cx="80" cy="60" r="14"/><circle class="r" cx="55" cy="40" r="6"/><circle class="r" cx="340" cy="50" r="10"/>
      <path class="r" d="M180,350 L180,250 L195,250 L195,350Z"/>
      <path class="r" d="M205,350 L205,250 L220,250 L220,350Z"/>
      <circle class="r" cx="200" cy="350" r="30"/>
      <path class="r" d="M160,360 L200,350 L200,380Z"/>
      <path class="r" d="M240,360 L200,350 L200,380Z"/>
      <ellipse class="r" cx="200" cy="195" rx="68" ry="80"/>
      <ellipse class="r" cx="200" cy="210" rx="40" ry="30"/>
      <circle class="r" cx="175" cy="175" r="25"/>
      <circle class="r" cx="225" cy="175" r="25"/>
      <circle class="r" cx="175" cy="175" r="13"/>
      <circle class="r" cx="225" cy="175" r="13"/>
      ${eye(175, 175, 6)}${eye(225, 175, 6)}
      <path class="r" d="M193,200 L200,215 L207,200Z"/>
      <path class="r" d="M200,118 L185,135 Q200,128 215,135Z"/>
      <path class="r" d="M136,170 L110,160 L130,180Z"/>
      <path class="r" d="M264,170 L290,160 L270,180Z"/>
      ${heart(80, 300, 1)}${heart(330, 280, .9)}` },
    { id: 'teddy', name: 'דובי', emo: '🧸', svg: `
      ${heart(50, 60, 1.3)}${heart(340, 80, 1)}
      <circle class="r" cx="155" cy="115" r="28"/>
      <circle class="r" cx="245" cy="115" r="28"/>
      <circle class="r" cx="155" cy="115" r="14"/>
      <circle class="r" cx="245" cy="115" r="14"/>
      <circle class="r" cx="200" cy="155" r="55"/>
      <ellipse class="r" cx="200" cy="170" rx="30" ry="20"/>
      ${eye(180, 145, 5)}${eye(220, 145, 5)}
      <ellipse class="fix" cx="200" cy="162" rx="8" ry="6"/>
      <path class="ln" d="M192,175 Q200,183 208,175"/>
      <ellipse class="r" cx="200" cy="280" rx="70" ry="68"/>
      <ellipse class="r" cx="200" cy="290" rx="40" ry="25"/>
      <path class="r" d="M133,250 L100,220 Q90,240 108,265Z"/>
      <path class="r" d="M267,250 L300,220 Q310,240 292,265Z"/>
      <path class="r" d="M155,330 L140,370 L170,370Z"/>
      <path class="r" d="M245,330 L230,370 L260,370Z"/>
      <path class="r" d="M175,250 L200,230 L225,250 L200,270Z"/>` },
    { id: 'cupcake', name: 'קאפקייק', emo: '🧁', svg: `
      ${heart(50, 60, 1.2)}${heart(340, 50, 1)}${heart(60, 320, .9)}
      <path class="r" d="M120,220 L140,360 L260,360 L280,220Z"/>
      <path class="ln" d="M140,250 L258,250 M148,290 L252,290 M156,330 L246,330"/>
      <path class="r" d="M108,210 Q130,170 160,195 Q180,165 200,190 Q220,165 240,195 Q270,170 292,210Z"/>
      <circle class="r" cx="200" cy="165" r="18"/>
      <circle class="r" cx="160" cy="180" r="10"/>
      <circle class="r" cx="240" cy="180" r="10"/>
      <circle class="r" cx="130" cy="195" r="8"/>
      <circle class="r" cx="270" cy="195" r="8"/>
      <path class="r" d="M195,165 L200,110 L205,165Z"/>
      <path class="r" d="M195,110 Q200,90 205,110 Q210,100 215,115 Q200,105 185,115 Q190,100 195,110Z"/>
      <circle class="r" cx="175" cy="230" r="6"/>
      <circle class="r" cx="225" cy="250" r="6"/>
      <circle class="r" cx="195" cy="270" r="6"/>
      <circle class="r" cx="215" cy="310" r="6"/>` },
    { id: 'ladybug', name: 'חיפושית', emo: '🐞', svg: `
      ${sun(340, 55, 28)}${cloud(60, 60, .8)}
      <path class="r" d="M0,320 Q200,290 400,320 V400 H0Z"/>
      <circle class="r" cx="200" cy="220" r="90"/>
      <path class="ln" d="M200,130 L200,310"/>
      <circle class="r" cx="200" cy="135" r="35"/>
      ${eye(188, 128, 5)}${eye(212, 128, 5)}
      <path class="ln" d="M192,148 Q200,155 208,148"/>
      <path class="ln" d="M182,105 Q170,70 160,55"/><circle class="r" cx="158" cy="52" r="8"/>
      <path class="ln" d="M218,105 Q230,70 240,55"/><circle class="r" cx="242" cy="52" r="8"/>
      <circle class="r" cx="160" cy="190" r="16"/>
      <circle class="r" cx="240" cy="190" r="16"/>
      <circle class="r" cx="175" cy="250" r="14"/>
      <circle class="r" cx="225" cy="250" r="14"/>
      <circle class="r" cx="200" cy="280" r="12"/>
      <ellipse class="r" cx="140" cy="295" rx="12" ry="6" transform="rotate(20 140 295)"/>
      <ellipse class="r" cx="260" cy="295" rx="12" ry="6" transform="rotate(-20 260 295)"/>
      <ellipse class="r" cx="130" cy="260" rx="12" ry="6" transform="rotate(40 130 260)"/>
      <ellipse class="r" cx="270" cy="260" rx="12" ry="6" transform="rotate(-40 270 260)"/>
      ${heart(60, 350, 1)}` },
    { id: 'lion', name: 'אריה', emo: '🦁', svg: `
      ${sun(55, 55, 25)}
      <path class="r" d="M0,330 Q200,300 400,330 V400 H0Z"/>
      <circle class="r" cx="200" cy="200" r="90"/>
      <circle class="r" cx="200" cy="200" r="60"/>
      ${eye(182, 185, 5)}${eye(218, 185, 5)}
      <path class="r" d="M193,200 L200,210 L207,200Z"/>
      <path class="ln" d="M192,218 Q200,226 208,218"/>
      <path class="ln" d="M170,202 L135,195 M170,210 L136,215 M230,202 L265,195 M230,210 L264,215"/>
      <path class="r" d="M200,118 L190,100 L210,100Z"/>
      <path class="r" d="M148,145 L130,130 L145,155Z"/>
      <path class="r" d="M252,145 L270,130 L255,155Z"/>
      <ellipse class="r" cx="200" cy="310" rx="55" ry="40"/>
      <path class="r" d="M160,330 L150,370 L175,365Z"/>
      <path class="r" d="M240,330 L250,370 L225,365Z"/>
      <path class="r" d="M250,300 Q300,310 290,340 L270,330 Q275,310 250,308Z"/>
      ${heart(330, 110, 1.2)}${heart(60, 320, .9)}` },
    { id: 'airplane2', name: 'מטוס', emo: '✈️', svg: `
      ${sun(55, 55, 28)}${cloud(300, 50, 1)}${cloud(50, 120, .7)}
      <path class="r" d="M60,220 Q180,200 300,195 L340,195 Q370,195 370,210 Q370,225 340,225 L300,225 Q180,235 60,250Z"/>
      <path class="r" d="M290,195 Q300,160 310,180 L310,195Z"/>
      <circle class="r" cx="130" cy="218" r="16"/>
      <circle class="r" cx="170" cy="216" r="12"/>
      <circle class="r" cx="210" cy="213" r="12"/>
      <circle class="r" cx="250" cy="211" r="10"/>
      ${eye(342, 208, 4)}
      <path class="r" d="M180,200 L140,135 L200,195Z"/>
      <path class="r" d="M180,235 L140,300 L200,228Z"/>
      <path class="r" d="M60,220 L35,195 L40,215Z"/>
      <path class="r" d="M60,250 L35,275 L40,255Z"/>
      <path class="r" d="M60,232 L25,232 L60,240Z"/>
      ${heart(340, 300, 1.2)}` },
    { id: 'whale', name: 'לווייתן', emo: '🐋', svg: `
      ${cloud(60, 50, .9)}${cloud(300, 40, .7)}
      <path class="r" d="M50,210 Q70,120 200,120 Q350,120 360,210 Q350,300 200,300 Q70,300 50,210Z"/>
      <ellipse class="r" cx="200" cy="230" rx="80" ry="30"/>
      ${eye(130, 190, 7)}
      <path class="ln" d="M170,230 Q185,245 200,230"/>
      <path class="r" d="M50,210 L10,170 L10,250Z"/>
      <path class="r" d="M200,120 Q200,80 220,70 Q230,100 215,120"/>
      <path class="r" d="M180,120 Q175,85 160,78 Q155,105 170,120"/>
      <circle class="r" cx="150" cy="85" r="12"/><circle class="r" cx="175" cy="65" r="8"/><circle class="r" cx="130" cy="70" r="6"/>
      <path class="r" d="M0,320 Q200,290 400,320 V400 H0Z"/>
      ${heart(340, 150, 1.1)}${heart(60, 320, 1)}` },
    { id: 'unicorn', name: 'חד קרן', emo: '🦄', svg: `
      ${cloud(300, 40, .9)}
      <circle class="r" cx="80" cy="60" r="14"/><circle class="r" cx="55" cy="40" r="7"/><circle class="r" cx="340" cy="80" r="10"/>
      <path class="r" d="M0,340 Q200,310 400,340 V400 H0Z"/>
      <ellipse class="r" cx="200" cy="250" rx="80" ry="55"/>
      <circle class="r" cx="265" cy="185" r="45"/>
      ${eye(255, 180, 5)}
      <path class="ln" d="M272,200 Q280,206 285,200"/>
      <path class="r" d="M260,145 L270,90 L280,145Z"/>
      <path class="r" d="M290,160 L320,145 L310,165 L340,155 L315,172Z"/>
      <path class="r" d="M235,170 Q220,152 230,138 L245,160Z"/>
      <path class="r" d="M133,235 L118,320 L142,315 L148,240Z"/>
      <path class="r" d="M228,270 L222,320 L248,320 L245,265Z"/>
      <path class="r" d="M260,265 L262,320 L285,320 L278,260Z"/>
      <path class="r" d="M118,230 Q95,240 100,260 L115,248Z"/>
      ${heart(50, 150, 1.3)}${heart(340, 300, 1)}` },
    { id: 'snail', name: 'חילזון', emo: '🐌', svg: `
      ${sun(340, 55, 28)}
      <path class="r" d="M0,310 Q200,280 400,310 V400 H0Z"/>
      <path class="r" d="M60,290 Q120,275 220,280 L220,310 Q120,305 60,315Z"/>
      <circle class="r" cx="230" cy="240" r="60"/>
      <circle class="r" cx="230" cy="240" r="38"/>
      <circle class="r" cx="230" cy="240" r="18"/>
      <circle class="r" cx="80" cy="275" r="22"/>
      ${eye(72, 268, 4)}${eye(88, 268, 4)}
      <path class="ln" d="M76,284 Q80,290 84,284"/>
      <path class="ln" d="M70,255 Q62,220 55,210"/><circle class="r" cx="53" cy="207" r="7"/>
      <path class="ln" d="M90,255 Q98,225 105,215"/><circle class="r" cx="107" cy="212" r="7"/>
      ${heart(60, 100, 1.2)}${heart(330, 300, 1)}
      <circle class="r" cx="100" cy="345" r="8"/><circle class="r" cx="300" cy="350" r="8"/><circle class="r" cx="350" cy="370" r="6"/>` },
    { id: 'penguin', name: 'פינגווין', emo: '🐧', svg: `
      ${cloud(60, 50, .8)}${cloud(290, 60, .7)}
      <rect class="r" x="0" y="310" width="400" height="90"/>
      <ellipse class="r" cx="200" cy="230" rx="70" ry="90"/>
      <ellipse class="r" cx="200" cy="250" rx="42" ry="55"/>
      <circle class="r" cx="200" cy="150" r="45"/>
      ${eye(185, 142, 5)}${eye(215, 142, 5)}
      <path class="r" d="M193,160 L200,175 L207,160Z"/>
      <path class="r" d="M130,210 L105,270 L135,255Z"/>
      <path class="r" d="M270,210 L295,270 L265,255Z"/>
      <path class="r" d="M170,312 L155,340 L190,340Z"/>
      <path class="r" d="M230,312 L215,340 L250,340Z"/>
      <path class="r" d="M200,110 Q195,95 185,100 L190,112Z"/>
      <path class="r" d="M200,110 Q205,95 215,100 L210,112Z"/>
      ${heart(50, 160, 1.1)}${heart(340, 180, 1)}` },
    { id: 'crown', name: 'כתר', emo: '👑', svg: `
      <circle class="r" cx="80" cy="60" r="14"/><circle class="r" cx="55" cy="40" r="6"/><circle class="r" cx="340" cy="50" r="10"/><circle class="r" cx="365" cy="75" r="7"/>
      <path class="r" d="M80,200 L80,320 L320,320 L320,200 L270,260 L200,180 L130,260Z"/>
      <rect class="r" x="80" y="310" width="240" height="30" rx="5"/>
      <circle class="r" cx="130" cy="195" r="14"/>
      <circle class="r" cx="200" cy="175" r="16"/>
      <circle class="r" cx="270" cy="195" r="14"/>
      <circle class="r" cx="130" cy="280" r="10"/>
      <circle class="r" cx="200" cy="280" r="12"/>
      <circle class="r" cx="270" cy="280" r="10"/>
      <rect class="r" x="155" y="295" width="12" height="12" rx="2"/>
      <rect class="r" x="233" y="295" width="12" height="12" rx="2"/>
      ${heart(50, 350, 1.3)}${heart(340, 340, 1.1)}
      <path class="r" d="M0,370 Q200,345 400,370 V400 H0Z"/>` },
    { id: 'robot', name: 'רובוט', emo: '🤖', svg: `
      <circle class="r" cx="80" cy="55" r="12"/><circle class="r" cx="55" cy="38" r="6"/><circle class="r" cx="340" cy="60" r="10"/>
      <rect class="r" x="150" y="90" width="100" height="85" rx="12"/>
      <rect class="r" x="185" y="60" width="30" height="35" rx="8"/>
      <circle class="r" cx="200" cy="52" r="12"/>
      <rect class="r" x="168" y="108" width="22" height="22" rx="4"/>
      <rect class="r" x="210" y="108" width="22" height="22" rx="4"/>
      ${eye(179, 118, 5)}${eye(221, 118, 5)}
      <rect class="r" x="182" y="145" width="36" height="12" rx="4"/>
      <rect class="r" x="155" y="190" width="90" height="100" rx="8"/>
      <rect class="r" x="175" y="210" width="50" height="30" rx="5"/>
      <circle class="r" cx="190" cy="260" r="8"/>
      <circle class="r" cx="210" cy="260" r="8"/>
      <rect class="r" x="130" y="200" width="25" height="60" rx="6"/>
      <rect class="r" x="245" y="200" width="25" height="60" rx="6"/>
      <rect class="r" x="165" y="290" width="28" height="50" rx="6"/>
      <rect class="r" x="207" y="290" width="28" height="50" rx="6"/>
      <rect class="r" x="160" y="335" width="38" height="14" rx="4"/>
      <rect class="r" x="202" y="335" width="38" height="14" rx="4"/>
      ${heart(60, 320, 1)}` },
    { id: 'hotair', name: 'כדור פורח', emo: '🎈', svg: `
      ${sun(55, 55, 25)}${cloud(300, 60, .9)}
      <path class="r" d="M0,340 Q200,310 400,340 V400 H0Z"/>
      <path class="r" d="M120,160 Q120,40 200,40 Q280,40 280,160 Q280,220 200,250 Q120,220 120,160Z"/>
      <path class="r" d="M200,40 Q200,80 160,120 Q120,160 120,160 L200,250 Q120,220 120,160Z"/>
      <path class="r" d="M200,40 Q200,80 240,120 Q280,160 280,160 L200,250 Q280,220 280,160Z"/>
      <path class="ln" d="M165,250 L175,285 M235,250 L225,285"/>
      <rect class="r" x="170" y="280" width="60" height="45" rx="5"/>
      <path class="ln" d="M175,295 H225"/>
      ${heart(60, 290, 1)}${heart(340, 280, .9)}` },
    { id: 'tree2', name: 'עץ', emo: '🌳', svg: `
      ${sun(340, 55, 28)}${cloud(80, 50, .9)}
      <path class="r" d="M0,310 Q200,280 400,310 V400 H0Z"/>
      <rect class="r" x="178" y="230" width="44" height="100" rx="6"/>
      <circle class="r" cx="200" cy="160" r="65"/>
      <circle class="r" cx="150" cy="190" r="45"/>
      <circle class="r" cx="250" cy="190" r="45"/>
      <circle class="r" cx="175" cy="130" r="40"/>
      <circle class="r" cx="225" cy="130" r="40"/>
      <circle class="r" cx="90" cy="340" r="15"/>
      <circle class="r" cx="80" cy="360" r="10"/>
      <circle class="r" cx="320" cy="345" r="12"/>
      <circle class="r" cx="340" cy="365" r="8"/>
      ${petals(90, 340, 15, 8, 14, 5)}<circle class="r" cx="90" cy="340" r="6"/>
      ${petals(330, 350, 12, 7, 12, 5)}<circle class="r" cx="330" cy="350" r="5"/>
      ${heart(55, 100, 1.2)}` },
    { id: 'train', name: 'רכבת', emo: '🚂', svg: `
      ${sun(60, 55, 28)}${cloud(280, 50, .9)}
      <rect class="r" x="0" y="310" width="400" height="30"/>
      <path class="ln" d="M20,330 H380"/>
      <rect class="r" x="20" y="210" width="130" height="100" rx="8"/>
      <rect class="r" x="30" y="160" width="80" height="55" rx="8"/>
      <rect class="r" x="45" y="175" width="50" height="30" rx="4"/>
      <circle class="r" cx="40" cy="130" r="30"/>
      <rect class="r" x="34" y="100" width="12" height="35"/>
      <circle class="r" cx="55" cy="310" r="22"/>
      <circle class="r" cx="55" cy="310" r="10"/>
      <circle class="r" cx="115" cy="310" r="22"/>
      <circle class="r" cx="115" cy="310" r="10"/>
      <rect class="r" x="175" y="230" width="90" height="80" rx="6"/>
      <rect class="r" x="185" y="245" width="30" height="30" rx="4"/>
      <rect class="r" x="225" y="245" width="30" height="30" rx="4"/>
      <circle class="r" cx="220" cy="310" r="20"/>
      <circle class="r" cx="220" cy="310" r="8"/>
      <rect class="r" x="290" y="230" width="90" height="80" rx="6"/>
      <rect class="r" x="300" y="245" width="30" height="30" rx="4"/>
      <rect class="r" x="340" y="245" width="30" height="30" rx="4"/>
      <circle class="r" cx="335" cy="310" r="20"/>
      <circle class="r" cx="335" cy="310" r="8"/>
      <path class="ln" d="M150,260 H175 M265,260 H290"/>` },
    { id: 'dolphin', name: 'דולפין', emo: '🐬', svg: `
      ${sun(340, 55, 28)}${cloud(80, 50, .9)}
      <path class="r" d="M0,280 Q100,260 200,270 Q300,260 400,280 V400 H0Z"/>
      <path class="r" d="M100,220 Q140,140 220,150 Q300,160 310,220 Q290,260 200,250 Q120,260 100,220Z"/>
      ${eye(170, 190, 6)}
      <path class="ln" d="M220,210 Q230,220 240,210"/>
      <path class="r" d="M290,170 L340,130 L340,170 L310,175Z"/>
      <path class="r" d="M110,210 L70,180 L90,215Z"/>
      <path class="r" d="M200,255 L190,280 L210,280Z"/>
      <path class="r" d="M180,155 Q175,130 190,125 L192,150Z"/>
      <circle class="r" cx="80" cy="310" r="12"/><circle class="r" cx="60" cy="330" r="8"/>
      <circle class="r" cx="340" cy="300" r="10"/><circle class="r" cx="360" cy="320" r="7"/>
      ${heart(60, 100, 1.3)}${heart(330, 260, 1)}` },
    { id: 'snowman', pack: 'album-seasons', name: 'איש שלג', emo: '⛄', svg: `
      ${cloud(30, 70, 1)}${cloud(250, 50, .8)}
      <circle class="r" cx="200" cy="300" r="70"/><circle class="r" cx="200" cy="190" r="52"/><circle class="r" cx="200" cy="112" r="38"/>
      ${eye(186, 104, 5)}${eye(214, 104, 5)}<path class="ln" d="M190,122 Q200,132 210,122"/>
      <path class="r" d="M160,78 L200,40 L240,78 Z"/><rect class="r" x="168" y="74" width="64" height="12"/>
      <circle class="r" cx="200" cy="175" r="6"/><circle class="r" cx="200" cy="200" r="6"/><circle class="r" cx="200" cy="225" r="6"/>
      <path class="ln" d="M148,190 L90,160 M252,190 L310,160"/>
      <rect class="r" x="0" y="350" width="400" height="50"/>` },
    { id: 'spring', pack: 'album-seasons', name: 'אביב', emo: '🌸', svg: `
      ${sun(60, 60, 28)}${cloud(280, 70, 1)}
      <rect class="r" x="0" y="300" width="400" height="100"/>
      ${petals(90, 230, 28, 16, 28, 6)}<circle class="r" cx="90" cy="230" r="12"/>
      ${petals(200, 210, 34, 18, 32, 6)}<circle class="r" cx="200" cy="210" r="14"/>
      ${petals(310, 240, 26, 14, 24, 6)}<circle class="r" cx="310" cy="240" r="11"/>
      <rect class="r" x="84" y="250" width="12" height="70"/><rect class="r" x="194" y="236" width="12" height="80"/><rect class="r" x="304" y="258" width="12" height="60"/>
      ${heart(40, 120, .8)}${heart(360, 140, .7)}` }
  ];
  // צבעים טבעיים לכל ציור (לפי סדר האזורים), למשחקים שמציגים את הציור כבר צבוע
  const INK = { r: '#ff4d4d', o: '#ff9f1c', y: '#ffd60a', l: '#9be15d', g: '#2ec27e', t: '#7fd8ff', b: '#3a86ff', p: '#9b5de5', k: '#ff70a6', n: '#a0612f', e: '#ffd6b8' };
  const NATURAL = { butterfly: 'ookkppyyttoonerr', house: 'ytlnertnttngkyp', fish: 'tttegl' + 'rrroyye', flower: 'ygll' + 'kkkkkk' + 'yonr', icecream: 'oktyrbpgrkpk', car: 'yterttynnee',
    cat: 'ooeeooo' + 'kkllkb', rainbow: 'yroygbpttkrkl',
    dinosaur: 'ytlggglllnnnggger', rocket: 'ttttppptbbokrrkk', turtle: 'ytlggglllnnnnek', elephant: 'ttlppppeennnnkk',
    owl: 'tttnnlleeppbbtnkk', teddy: 'kknnnneeennkkbnrr', cupcake: 'kkknnoookkkklrpppp', ladybug: 'ytlrrrrppppnnnnk',
    lion: 'ylrrnnyyppoonnnkk', airplane2: 'ytteeeeebbrrrrrk', whale: 'ttbbbbttllkk', unicorn: 'ttttlppeennyrrnnnnkk',
    snail: 'ytlnrrrppeennkppp', penguin: 'tttbbeeppyyonnkk', crown: 'ttttyyrbbppprrrlk', robot: 'ttteeeppbbrrnneeekk',
    hotair: 'ytlrrbbonnkk', tree2: 'ytlngggggppkkppk', train: 'yttrrppbbnnnebbnn', dolphin: 'ytbbbeerrttttk',
    snowman: 'tttttbroyge', spring: 'ytl' + 'kkkkkky' + 'rrrrrry' + 'ppppppy' + 'gggkr' };
  const SKY = { fish: '#d3f1ff', cat: '#fff0f6', icecream: '#fff0f6', butterfly: '#eafbe4', snowman: '#dcebff',
    rocket: '#1a1a3a', owl: '#1a1a3a', teddy: '#fff0f6', cupcake: '#fff0f6', airplane2: '#d3f1ff',
    whale: '#d3f1ff', unicorn: '#eafbe4', penguin: '#dcebff', crown: '#fff8e1', robot: '#e8eaf6',
    dolphin: '#d3f1ff' };
  const natural = id => [...(NATURAL[id] || '')].map(c => INK[c]);
  const sky = id => SKY[id] || '#e8f6ff';
  return { PAGES, natural, sky };
})();

registerGame({
  id: 'coloring', name: 'דפי צביעה', emoji: '🖍️', color: '#ff9f1c', say: 'דפי צביעה! בחרי ציור',
  // בלי מסך שלבים: ארבעת השלבים היו זהים. כל הציורים פתוחים מההתחלה, וכל ציור שנגמר מקבל כוכב.
  lines: () => [...PALETTE.map(p => p[0]), 'בחרי צבע ונגעי בציור', 'איזה ציור צבעוני!', 'קסם!', 'איזה יופי!', 'בחרי ציור'],
  mount(root, s) {
    const PAGES = COLORING.PAGES.filter(p => !p.pack || packOpen(p.pack));
    const saved = Store.get('coloring', {});
    const svgOf = (pg, fills, cls = '') => {
      let i = 0;
      const body = pg.svg.replace(/class="r"/g, () => { const f = fills[i++] || '#ffffff'; return `class="r" data-i="${i - 1}" fill="${f}"${f === '#ffffff' ? '' : ` style="fill:${Art.tone(f)}"`}`; });
      return `<svg class="cp ${cls}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
    };

    const paintGame = GAMES.find(g => g.id === 'paint');
    function chooser() {
      const stars = Levels.read('coloring').stars;
      const paintOpen = !paintGame || Access.canPlay('paint');
      root.innerHTML = `<div class="picker lt-words cp-pick"><h3>🖍️ מה נצבע?</h3><div class="lt-wgrid cp-grid">
        ${paintGame ? `<button class="lt-wc cp-free${paintOpen ? '' : ' is-locked'}" style="--i:0"><span class="we">🎨</span><span class="ww">ציור חופשי</span>${paintOpen ? '' : '<i class="tlock" aria-hidden="true">🔒</i>'}</button>` : ''}
        ${PAGES.map((p, i) => `<button class="lt-wc" data-i="${i}" style="--i:${i + 1}">${svgOf(p, saved[p.id] || [], 'thumb')}<span class="ww">${p.name}</span>${stars[COLORING.PAGES.indexOf(p)] ? '<i class="cp-star">⭐</i>' : ''}</button>`).join('')}</div></div>`;
      $$('.lt-wc[data-i]', root).forEach(b => b.onclick = () => { Sound.pop(); page(PAGES[+b.dataset.i]); });
      const free = $('.cp-free', root);
      if (free) free.onclick = () => { Sound.init(); Sound.pop(); App.open(paintGame); };
      Voice.say('בחרי ציור');
    }

    function page(pg) {
      const fills = saved[pg.id] || [];
      root.innerHTML = `<div class="cpg"><div class="cp-stage">${svgOf(pg, fills)}</div>
        <div class="cp-bar"><div class="cp-pal">${PALETTE.map(([n, c], i) => `<button class="sw" data-i="${i}" style="--c:${c}" aria-label="${n}"></button>`).join('')}</div>
        <div class="cp-tools"><button class="tool erase" aria-label="מחק">🧽</button><button class="tool magic" aria-label="קסם">🪄</button><button class="tool fresh" aria-label="דף חדש">📄</button><button class="tool done" aria-label="סיימתי">✅</button></div></div></div>`;
      const svg = $('svg.cp', root), regs = $$('.r', svg);
      let color = PALETTE[0][1], erasing = false, won = regs.every(r => r.getAttribute('fill') !== '#ffffff'), animTimers = [], magicBusy = false;
      const clearAnim = () => { animTimers.forEach(t => clearTimeout(t)); animTimers = []; };
      const sws = $$('.sw', root);
      const pickSw = i => { sws.forEach((b, j) => b.classList.toggle('on', j === i)); $('.erase', root).classList.remove('on'); erasing = false; color = PALETTE[i][1]; };
      pickSw(0);
      sws.forEach((b, i) => b.onclick = () => { Sound.tap(); pickSw(i); Voice.say(PALETTE[i][0]); });
      $('.erase', root).onclick = e => { Sound.tap(); erasing = true; sws.forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); };

      const store = () => { saved[pg.id] = regs.map(r => r.getAttribute('fill')); Store.set('coloring', saved); };
      function paint(r, c) {
        r.setAttribute('fill', c); r.style.fill = c === '#ffffff' ? '' : Art.tone(c); r.classList.remove('popf'); void r.getBBox(); r.classList.add('popf');
      }
      function checkDone() {
        const full = regs.every(r => r.getAttribute('fill') !== '#ffffff');
        if (!full) { won = false; return; }
        if (won) return;
        won = true;
        s.later(() => {
          const c = center(svg); FX.confetti(c.x, c.y, 60); Sound.tada();
          Voice.say('איזה ציור צבעוני!');
          celebrate({ emoji: pg.emo, title: 'איזה ציור צבעוני!', stars: 1, slot: COLORING.PAGES.indexOf(pg), again: chooser });
        }, 400);
      }
      svg.addEventListener('pointerdown', e => {
        if (magicBusy) return;
        const r = e.target.closest('.r'); if (!r) return;
        Sound.init();
        const c = erasing ? '#ffffff' : color;
        if (r.getAttribute('fill') === c) return;
        paint(r, c); store();
        Sound.tone(erasing ? 300 : 500 + Math.random() * 400, .12, { type: 'triangle', vol: .12 });
        if (!erasing) FX.burst(e.clientX, e.clientY, ['✨'], 4, 20);
        checkDone();
      });
      $('.magic', root).onclick = () => {
        clearAnim(); magicBusy = true; Sound.sparkle(); Voice.say('קסם!');
        regs.filter(r => r.getAttribute('fill') === '#ffffff').forEach((r, i) => animTimers.push(s.later(() => paint(r, pick(PALETTE.slice(0, 11))[1]), i * 70)));
        animTimers.push(s.later(() => { magicBusy = false; store(); checkDone(); }, regs.length * 70 + 100));
      };
      $('.done', root).onclick = () => {
        // דף ריק עוד לא "סיימתי": מזכירים מה עושים במקום לתת כוכבים
        if (regs.every(r => r.getAttribute('fill') === '#ffffff')) { Sound.boing(); Voice.say('בחרי צבע ונגעי בציור'); return; }
        won = true; Sound.tada(); celebrate({ emoji: pg.emo, title: 'איזה ציור צבעוני!', stars: 1, slot: COLORING.PAGES.indexOf(pg), again: chooser });
      };
      // דף חדש: מוחקים את הצבעים ומתחילים שוב (ציור שכבר נצבע כולו מקבל ניצנוץ על הכפתור)
      const fresh = $('.fresh', root);
      fresh.onclick = () => {
        clearAnim(); Sound.whoosh(); fresh.classList.remove('lv-hint');
        regs.forEach((r, i) => animTimers.push(s.later(() => { r.setAttribute('fill', '#ffffff'); r.style.fill = ''; }, i * 30)));
        animTimers.push(s.later(() => { store(); won = false; Voice.say('בחרי צבע ונגעי בציור'); }, regs.length * 30 + 60));
      };
      if (won) fresh.classList.add('lv-hint');
      Voice.say('בחרי צבע ונגעי בציור');
    }
    chooser();
  }
});
