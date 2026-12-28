/* ---------- Dibujos: zorro, escena de la portada y stickers ---------- */
const FOX_EAR = m => `<g ${m ? 'transform="matrix(-1 0 0 1 120 0)"' : ''}><path d="M17 50C10 27 13 9 20 4c12 4 27 16 33 30z" fill="#e2601f"/><path d="M24 38c-4-13-3-20-1-24 7 4 15 11 19 19z" fill="#5b2116"/></g>`;
function foxHead(mood = 'ok') {
  const eyes = mood === 'sleep'
    ? '<path d="M32 61q8 7 16 0M72 61q8 7 16 0" fill="none" stroke="#3a1710" stroke-width="3.4" stroke-linecap="round"/>'
    : mood === 'happy'
      ? '<path d="M32 63q8-10 16 0M72 63q8-10 16 0" fill="none" stroke="#3a1710" stroke-width="3.8" stroke-linecap="round"/>'
      : '<g class="fx-eyes"><ellipse cx="40" cy="60" rx="5.6" ry="7.2" fill="#3a1710"/><ellipse cx="80" cy="60" rx="5.6" ry="7.2" fill="#3a1710"/><circle cx="42" cy="57" r="2.1" fill="#fff"/><circle cx="82" cy="57" r="2.1" fill="#fff"/></g>';
  return `${FOX_EAR()}${FOX_EAR(1)}
  <path d="M60 106C46 101 7 86 9 53c2-19 23-29 51-29s49 10 51 29c2 33-37 48-51 53z" fill="#f27a2f"/>
  <path d="M60 24c28 0 49 10 51 29 2 33-37 48-51 53 22-18 34-52 0-82z" fill="#dd5c1c" opacity=".35"/>
  <path d="M60 106C46 101 12 88 9 60c15-6 34 1 42 15 4 7 6 10 9 10s5-3 9-10c8-14 27-21 42-15-3 28-37 41-51 46z" fill="#fff1de"/>
  <ellipse cx="25" cy="76" rx="7" ry="4.4" fill="#ff9d7e" opacity=".75"/><ellipse cx="95" cy="76" rx="7" ry="4.4" fill="#ff9d7e" opacity=".75"/>
  ${eyes}<ellipse cx="60" cy="87" rx="6.4" ry="4.8" fill="#3a1710"/><ellipse cx="58" cy="85.6" rx="1.9" ry="1.1" fill="#fff" opacity=".7"/>
  <path d="M60 91v3.4M53.5 95q3.6 3.4 6.5 0 3 3.4 6.5 0" fill="none" stroke="#3a1710" stroke-width="2" stroke-linecap="round"/>`;
}
const foxFace = (mood, cls = '') => `<svg class="fox ${cls}" viewBox="0 0 120 110" aria-hidden="true">${foxHead(mood)}</svg>`;
const foxSit = (mood = 'ok') => `<svg class="fox sit" viewBox="0 0 210 226" aria-hidden="true">
  <g class="fx-tail"><path d="M128 206c44 6 78-22 72-66-3-22-20-38-34-40 8 18-2 32-18 44-20 15-32 36-20 62z" fill="#e2601f"/><path d="M200 140c-3-22-20-38-34-40 5 11 3 21-3 30 12 2 24 12 32 28 5-6 6-12 5-18z" fill="#fff1de"/></g>
  <path d="M54 206c-10-42 2-92 46-92s56 50 46 92c-2 10-14 14-46 14s-44-4-46-14z" fill="#f27a2f"/>
  <path d="M74 134c0 40 8 62 26 62s26-22 26-62z" fill="#fff1de"/>
  <path d="M64 218c-4-14 4-24 16-24s18 10 16 24zM104 218c-2-14 4-24 16-24s20 10 16 24z" fill="#5b2116"/>
  <path d="M62 120c20 14 56 14 76 0 6 8 4 16-2 20-22 10-50 10-72 0-6-4-8-12-2-20z" fill="#b3261e"/><path d="M118 138l22 2-2 40-9-6-9 7z" fill="#cf3a2c"/>
  <g class="fx-head" transform="translate(40 14)">${foxHead(mood)}</g></svg>`;
const foxCurl = `<g><ellipse cx="112" cy="112" rx="104" ry="9" fill="#2a0c06" opacity=".28"/>
  <path d="M22 96c-8-44 42-72 98-70 58 2 96 36 88 70-3 13-30 17-92 17S26 112 22 96z" fill="#f27a2f"/>
  <path d="M120 26c58 2 96 36 88 70-3 13-30 17-92 17 60-10 74-50 4-87z" fill="#cf5317" opacity=".45"/>
  <g transform="translate(14 28) rotate(-6 40 40) scale(.72)">${foxHead('sleep')}</g>
  <path d="M206 88c6 22-20 30-62 30-34 0-62-2-70-12 10-14 30-16 50-14 40 4 62-2 82-4z" fill="#e2601f"/><path d="M74 106c10-14 30-16 50-14-10 8-10 18 0 26-26 0-44-4-50-12z" fill="#fff1de"/>
  <g class="zz" fill="#ffd9a8" font-family="Gabriela" ><text x="70" y="22" font-size="20">z</text><text x="86" y="6" font-size="15">z</text></g></g>`;

function flame(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="fl f1"><path d="M0 0C-34 0-44-28-28-54c4 8 10 12 14 10-6-26 6-46 20-58 0 22 34 36 34 68C40-12 24 0 0 0z" fill="#e8431c"/></g><g class="fl f2"><path d="M0 0c-24 0-30-20-18-38 3 6 8 7 10 4-2-16 4-28 13-36 2 16 21 24 21 44C26-8 16 0 0 0z" fill="#ff8b2b"/></g><g class="fl f3"><path d="M1 0c-14 0-18-12-10-24 4 4 7 2 8-2 0-8 3-12 6-15 2 10 11 15 11 26C16-5 9 0 1 0z" fill="#ffd76a"/></g></g>`;
}
function scene(h) {
  const night = h < 6 || h >= 20, dusk = h >= 17 && h < 20, dawn = h >= 6 && h < 9;
  const sky = night ? ['#2a1a4a', '#6b2f5c'] : dusk ? ['#c4405a', '#ffb052'] : dawn ? ['#ffb48a', '#ffe0a3'] : ['#ffcf8f', '#fff0c9'];
  const spines = [['#c23b22', 26, 92], ['#f0962f', 20, 78], ['#7a1f2b', 30, 100], ['#e8683a', 18, 84], ['#ffd08a', 24, 72], ['#a8321f', 22, 96]];
  let bx = 0; const row = (seed) => spines.map((_, i) => spines[(i + seed) % 6]).map(([c, w, t]) => { const r = `<rect x="${bx}" y="${-t}" width="${w}" height="${t}" rx="3" fill="${c}"/><rect x="${bx + 4}" y="${-t + 12}" width="${w - 8}" height="4" fill="#ffe3bd" opacity=".6"/>`; bx += w + 2; return r }).join('');
  const shelf = (x, y, seed) => { bx = 0; return `<g transform="translate(${x} ${y})">${row(seed)}<rect x="-14" y="0" width="182" height="13" rx="3" fill="#54190f"/><rect x="-14" y="0" width="182" height="4" fill="#8b3a22"/></g>` };
  return `<svg class="scene" viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
  <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8a2a1a"/><stop offset="1" stop-color="#b5432a"/></linearGradient>
  <radialGradient id="gl"><stop stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a2b" stop-opacity="0"/></radialGradient><clipPath id="wc"><circle cx="392" cy="176" r="86"/></clipPath></defs>
  <rect width="1200" height="440" fill="url(#wl)"/>
  <g fill="#7a2114" opacity=".5">${Array.from({ length: 21 }, (_, i) => `<rect x="${i * 60}" width="3" height="352"/>`).join('')}</g>
  <circle cx="392" cy="176" r="102" fill="#54190f"/><circle cx="392" cy="176" r="94" fill="#8b3a22"/>
  <g clip-path="url(#wc)"><rect x="300" y="84" width="190" height="190" fill="url(#sk)"/>
   ${night ? '<circle cx="430" cy="132" r="20" fill="#ffe6b0"/><circle cx="438" cy="127" r="17" fill="#452250"/><g fill="#ffe6b0"><circle cx="350" cy="122" r="2"/><circle cx="378" cy="146" r="1.6"/><circle cx="398" cy="112" r="2"/><circle cx="448" cy="172" r="1.6"/><circle cx="334" cy="164" r="1.6"/></g>' : `<circle cx="424" cy="${dusk ? 196 : 142}" r="24" fill="#fff3c4"/>`}
   <path d="M290 232q50-44 104-14t110-18v80H290z" fill="${night ? '#5a1f3a' : '#d4622c'}"/><path d="M290 250q60-26 120-4t100-10v50H290z" fill="${night ? '#3a1226' : '#a83a1e'}"/></g>
  <path d="M392 86v180M302 176h180" stroke="#8b3a22" stroke-width="9"/>
  ${shelf(86, 158, 0)}${shelf(86, 290, 3)}${shelf(964, 172, 2)}
  <g transform="translate(1010 292)"><path d="M0 0h70l-9 52H9z" fill="#e8683a"/><path d="M-4-6h78v14H-4z" fill="#f0962f"/><path d="M34-6c-4-30-34-34-42-60 28 2 42 24 44 44 2-34 14-54 40-60 0 30-22 40-34 76z" fill="#6f7a2b"/></g>
  <circle cx="700" cy="300" r="260" fill="url(#gl)" class="glow"/>
  <path d="M560 356V140h280v216z" fill="#6b2013"/><g fill="#93351f">${[0, 1, 2, 3, 4, 5, 6].map(r => Array.from({ length: 6 }, (_, c) => { const x = 560 + c * 50 - (r % 2) * 25, a = Math.max(x, 560), b = Math.min(x + 46, 840); return b > a ? `<rect x="${a}" y="${152 + r * 29}" width="${b - a}" height="25" rx="3"/>` : '' }).join('')).join('')}</g>
  <rect x="540" y="122" width="320" height="22" rx="5" fill="#54190f"/><rect x="540" y="122" width="320" height="7" rx="3" fill="#8b3a22"/>
  <path d="M612 356V250c0-50 40-72 88-72s88 22 88 72v106z" fill="#24090a"/>
  <g transform="translate(600 122)"><rect x="0" y="-34" width="14" height="34" rx="2" fill="#fff1de"/><path class="fl f2" d="M7-36c-8-6-2-14 1-20 5 6 8 14-1 20z" fill="#ffb347"/></g>
  <g transform="translate(770 122)"><path d="M0-30h36v18c0 8-6 12-18 12S0-4 0-12z" fill="#f0962f"/><path d="M36-25c12-2 12 14 0 13" fill="none" stroke="#f0962f" stroke-width="5"/><path class="steam" d="M12-36q-6-8 0-15t0-14M24-36q-6-8 0-15t0-14" fill="none" stroke="#ffe3bd" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
  ${flame(700, 346, 1.35)}
  <g stroke-linecap="round" stroke-width="17"><path d="M650 348l98-14" stroke="#5b2116"/><path d="M652 334l98 14" stroke="#7a3020"/></g>
  <rect y="352" width="1200" height="88" fill="#6b2013"/><path d="M0 352h1200v7H0z" fill="#93351f"/>
  <ellipse cx="640" cy="404" rx="300" ry="32" fill="#c23b22"/><ellipse cx="640" cy="403" rx="262" ry="25" fill="#f0962f"/><ellipse cx="640" cy="402" rx="222" ry="19" fill="#a8321f"/>
  <g transform="translate(470 286)">${foxCurl}</g></svg>`;
}

const sm = (attr, vals, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
const st = (type, vals, dur) => `<animateTransform attributeName="transform" type="${type}" values="${vals}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${Array(vals.split(';').length - 1).fill('.45 0 .55 1').join(';')}"/>`;
const sv = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const STICKERS = {
  zorro: ['Zorrito', sv('0 0 210 226', foxSit('happy').replace(/<\/?svg[^>]*>/g, ''))],
  dormido: ['Zorro dormido', sv('0 -14 220 138', `<g>${foxCurl.replace(/<ellipse cx="112"[^>]*>/, '')}</g>`)],
  taza: ['Taza de té', sv('0 0 100 110', `<g fill="none" stroke="#e7a071" stroke-width="4" stroke-linecap="round"><path d="M34 40q-8-9 0-17t0-17">${sm('opacity', '0;1;0', 3)}</path><path d="M52 40q-8-9 0-17t0-17">${sm('opacity', '0;1;0', 3, 'begin="1s"')}</path></g><path d="M74 56c24-4 24 32-2 30" fill="none" stroke="#c23b22" stroke-width="8"/><path d="M12 48h64v30c0 16-12 24-32 24S12 94 12 78z" fill="#e0492a"/><path d="M58 48h18v30c0 16-12 24-32 24 14-6 16-30 14-54z" fill="#b5321a"/><ellipse cx="44" cy="48" rx="32" ry="6" fill="#7a3020"/><path d="M44 88c-14-9-14-20-6-20 4 0 6 4 6 4s2-4 6-4c8 0 8 11-6 20z" fill="#ffe3bd"/>`)],
  vela: ['Vela', sv('0 0 80 120', `<circle cx="40" cy="30" r="28" fill="#ffb347" opacity=".3">${sm('r', '24;30;25;28;24', 2)}</circle><g><path d="M40 48c-16-8-6-26 1-40 8 14 15 30-1 40z" fill="#f0762e">${st('skewX', '-4;5;-2;4;-4', 1.8)}</path><path d="M40 47c-8-5-3-14 1-21 4 7 7 16-1 21z" fill="#ffd76a"/></g><path d="M40 44v12" stroke="#3a1710" stroke-width="3"/><path d="M22 58q18-8 36 0v44H22z" fill="#fff1de"/><path d="M46 55l12 3v44H46z" fill="#f0cfa6"/><path d="M26 58q2 18 6 18t4-20z" fill="#ffe0b8"/><path d="M10 100h60q-2 14-30 14T10 100z" fill="#a8321f"/>`)],
  hoja: ['Hoja de otoño', sv('0 0 100 110', `<g><path d="M50 104L49 60" stroke="#7a2114" stroke-width="5" stroke-linecap="round"/><path d="M50 4l9 20 14-8-2 20 20-3-8 16 13 8-17 9 5 14-19-3-15 11-15-11-19 3 5-14L4 57l13-8-8-16 20 3-2-20 14 8z" fill="#e0492a"/><path d="M50 4l9 20 14-8-2 20 20-3-8 16 13 8-17 9 5 14-19-3-15 11z" fill="#f0762e"/><path d="M50 22v60M50 62L30 44M50 62l20-18M50 74L34 66M50 74l16-8" stroke="#a8321f" stroke-width="2.4" fill="none"/>${st('rotate', '-8 50 100;8 50 100;-8 50 100', 4)}</g>`)],
  libros: ['Pila de libros', sv('0 0 130 110', `<rect x="10" y="80" width="106" height="22" rx="4" fill="#a8321f"/><path d="M22 84h94v14H22z" fill="#fff1de"/><path d="M22 91h94" stroke="#e7c39a" stroke-width="2"/><rect x="20" y="56" width="98" height="22" rx="4" fill="#f0962f"/><path d="M20 60h88v14H20z" fill="#fff1de"/><rect x="14" y="32" width="92" height="22" rx="4" fill="#7a1f2b"/><path d="M26 36h80v14H26z" fill="#fff1de"/><path d="M84 32h12v32l-6-5-6 5z" fill="#e0492a"/><g transform="translate(36 -4) scale(.36)"><g>${foxHead('ok')}${st('translate', '0 0;0 -6;0 0', 2.4)}</g></g>`)],
  pluma: ['Pluma', sv('0 0 110 110', `<g><path d="M22 96C30 50 60 14 102 6c-2 40-30 72-68 78z" fill="#f0762e"/><path d="M102 6c-2 40-30 72-68 78l4-10C62 62 86 36 102 6z" fill="#c23b22"/><path d="M12 106C34 62 60 34 96 12" fill="none" stroke="#fff1de" stroke-width="3.4" stroke-linecap="round"/><path d="M52 40l-2 14M40 56l0 14M66 54l-14 2" stroke="#fff1de" stroke-width="2.4"/>${st('rotate', '0 14 104;7 14 104;0 14 104;4 14 104;0 14 104', 2.6)}</g><path d="M6 107q16-6 30 0t32-1" fill="none" stroke="#5b2116" stroke-width="3" stroke-linecap="round" stroke-dasharray="70">${sm('stroke-dashoffset', '70;0;0', 2.6)}</path>`)],
  hongo: ['Honguito', sv('0 0 110 110', `<path d="M38 56h34q-4 28 6 46H32q10-18 6-46z" fill="#fff1de"/><path d="M60 56h12q-4 28 6 46H62z" fill="#edc9a0"/><path d="M6 60C6 26 28 8 55 8s49 18 49 52q-49 14-98 0z" fill="#d1331f"/><path d="M55 8c27 0 49 18 49 52q-14 4-28 6C84 40 76 18 55 8z" fill="#a8241a"/><g fill="#fff1de"><circle cx="34" cy="34" r="8"/><circle cx="64" cy="26" r="6"/><circle cx="56" cy="50" r="7"/><circle cx="84" cy="46" r="6"/><circle cx="20" cy="52" r="4"/></g><g fill="#3a1710"><circle cx="48" cy="78" r="2.6"/><circle cx="62" cy="78" r="2.6"/></g><path d="M52 83q3 3 6 0" stroke="#3a1710" stroke-width="2" fill="none" stroke-linecap="round"/>`)],
  bellota: ['Bellota', sv('0 0 90 110', `<g><path d="M14 46h62c2 34-16 52-31 60C30 98 12 80 14 46z" fill="#d97a2b"/><path d="M50 46h26c2 34-16 52-31 60 10-18 10-40 5-60z" fill="#b0541a"/><path d="M8 46c0-20 16-28 37-28s37 8 37 28q-37 10-74 0z" fill="#6b2a18"/><path d="M45 20q-2-12 8-16" fill="none" stroke="#6b2a18" stroke-width="6" stroke-linecap="round"/><g fill="#3a1710"><circle cx="35" cy="66" r="3"/><circle cx="55" cy="66" r="3"/></g><path d="M41 72q4 4 8 0" stroke="#3a1710" stroke-width="2.2" fill="none" stroke-linecap="round"/>${st('rotate', '-5 45 104;5 45 104;-5 45 104', 1.8)}</g>`)],
  corazon: ['Corazón', sv('0 0 100 96', `<g><path d="M50 90C6 60 2 40 6 24 12 4 40 2 50 24 60 2 88 4 94 24c4 16 0 36-44 66z" fill="#d1331f"/><path d="M50 90C94 60 98 40 94 24 88 8 70 4 60 12c26 12 16 50-10 78z" fill="#a8241a"/><path d="M20 28q4-10 14-10" stroke="#ffb59a" stroke-width="6" fill="none" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1.2s" repeatCount="indefinite"/></g>`)],
  estrella: ['Estrellas', sv('0 0 110 100', `<g fill="#ffb52e"><path d="M46 8l10 26 28 2-22 18 7 27-23-15-23 15 7-27L8 36l28-2z">${sm('opacity', '1;.65;1', 2)}</path><path d="M92 4l4 10 11 1-9 7 3 11-9-6-9 6 3-11-9-7 11-1z">${sm('opacity', '.2;1;.2', 2.4)}</path><path d="M90 66l3 8 9 1-7 5 2 9-7-5-7 5 2-9-7-5 9-1z">${sm('opacity', '1;.1;1', 1.7)}</path></g>`)],
  luna: ['Luna', sv('0 0 100 100', `<path d="M64 8C36 10 16 30 18 56s28 42 60 32C52 82 40 34 64 8z" fill="#ffc15c"/><path d="M78 88C52 82 40 34 64 8c-18 10-30 32-22 54 6 17 20 26 36 26z" fill="#e8942e"/><path d="M29 50q4 4 8 0" stroke="#7a3020" stroke-width="2.6" fill="none" stroke-linecap="round"/><g fill="#ffd98a"><circle cx="82" cy="30" r="4">${sm('opacity', '0;1;0', 2)}</circle><circle cx="72" cy="54" r="3">${sm('opacity', '1;0;1', 2.6)}</circle><circle cx="92" cy="56" r="2.6">${sm('opacity', '0;1;0', 1.6)}</circle></g>`)],
  calabaza: ['Calabaza', sv('0 0 120 100', `<path d="M58 26q-2-14 12-20l6 6q-10 4-8 14z" fill="#6f7a2b"/><ellipse cx="32" cy="60" rx="28" ry="32" fill="#d95f1a"/><ellipse cx="88" cy="60" rx="28" ry="32" fill="#c24a12"/><ellipse cx="60" cy="60" rx="30" ry="35" fill="#f2832f"/><g fill="#ffd76a"><path d="M40 54l8-12 7 12zM66 54l7-12 8 12zM36 66q24 12 48 0-4 18-24 18T36 66z">${sm('opacity', '1;.6;.9;.7;1', 1.6)}</path></g>`)],
  carta: ['Carta', sv('0 0 120 90', `<rect x="8" y="14" width="104" height="68" rx="6" fill="#ffe3bd"/><path d="M8 78l40-34h24l40 34q-2 4-6 4H14q-4 0-6-4z" fill="#f6c892"/><path d="M8 20q2-6 6-6h92q4 0 6 6L60 58z" fill="#fff1de"/><path d="M8 20L60 58l52-38" fill="none" stroke="#e0a467" stroke-width="2.4"/><circle cx="60" cy="54" r="13" fill="#c23b22"/><path d="M60 61c-9-6-8-13-3-13 2 0 3 3 3 3s1-3 3-3c5 0 6 7-3 13z" fill="#ffb59a"/>`)],
};
