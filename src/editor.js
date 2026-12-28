/* ---------- Editor: guardado automático, formato, deshacer, buscar, stickers ---------- */
let cur = null, dirty = false, saveT = 0, saveMax = 0, saving = Promise.resolve(), lastVer = 0, changedSinceVer = false, lastRange = null, hist = null;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ed = () => $('#ed');

function status(s, t) { const e = $('#status'); if (!e) return; e.dataset.s = s; e.querySelector('span').textContent = t || (s === 'saving' ? 'Guardando…' : s === 'err' ? 'No se guardó' : 'Guardado'); e.title = s === 'ok' && cur ? 'Guardado ' + when(cur.updated) : '' }
function pull() { cur.html = clean(ed().innerHTML, true); cur.title = $('#title').value.replace(/\n/g, ' ') }
function touch(kind) {
  if (!cur) return; dirty = true; changedSinceVer = true; status('saving');
  clearTimeout(saveT); const now = Date.now(); if (!saveMax) saveMax = now + 1500;
  saveT = setTimeout(saveNow, Math.max(0, Math.min(400, saveMax - now)));
  if (kind !== 'nohist') hist.push(kind); stats();
}
function saveNow() {
  clearTimeout(saveT); saveMax = 0; if (!cur || !dirty) return saving;
  const d = cur, base = d.rev; pull(); dirty = false; d.rev = uid(); d.updated = Date.now(); d.words = countWords(textOf(d.html));
  journal.write(d, base); const snap = structuredClone(d);
  saving = saving.then(async () => {
    try {
      const other = await DB.putDoc(snap, base); if (other) { await addVersion(other, 'De otra ventana'); toast('Esta hoja también cambió en otra ventana. Esa copia quedó en el historial.') }
      if (!dirty) journal.clear(); if (cur === d) status(dirty ? 'saving' : 'ok'); chan?.postMessage({ doc: d.id });
      if (Date.now() - lastVer > 3e5 && changedSinceVer) { lastVer = Date.now(); changedSinceVer = false; await addVersion(snap, '', true) }
    } catch (e) { console.error(e); dirty = true; if (cur === d) status('err'); toast('No pude guardar en este dispositivo. Exportá una copia desde Ajustes.', 8000); saveT = setTimeout(saveNow, 5000) }
  });
  return saving;
}
function emergency() { if (cur && dirty) { pull(); journal.write(cur, cur.rev); saveNow() } }
addEventListener('pagehide', emergency); addEventListener('beforeunload', emergency);
document.addEventListener('visibilitychange', () => { if (document.hidden) emergency() });
async function closeDoc() { if (!cur) return; await saveNow(); if (changedSinceVer) { changedSinceVer = false; await addVersion(cur, '', true).catch(() => { }) } cur = null; unpick(); hl('find'); hl('rep') }

/* Deshacer propio: incluye formato, cambios del zorrito y stickers */
class Hist {
  constructor() { this.s = [this.snap()]; this.i = 0; this.t = 0; this.k = '' }
  snap() { return { h: ed().innerHTML, c: caret(), st: JSON.stringify(cur.stickers || []) } }
  push(kind = 'x') {
    const n = this.snap(), now = Date.now(), join = kind === 'type' && this.k === 'type' && now - this.t < 900 && this.i > 0;
    if (n.h === this.s[this.i].h && n.st === this.s[this.i].st) return;
    this.s.length = this.i + 1; if (join) this.s[this.i] = n; else { this.s.push(n); this.i++ } if (this.s.length > 150) { this.s.shift(); this.i-- }
    this.k = kind; this.t = now; this.ui();
  }
  go(d) { const j = this.i + d; if (j < 0 || j >= this.s.length) return; this.i = j; this.k = ''; const s = this.s[j]; ed().innerHTML = s.h; cur.stickers = JSON.parse(s.st); drawStickers(); setCaret(s.c); touch('nohist'); emptyCls(); this.ui() }
  ui() { const u = $('#undo'), r = $('#redo'); if (u) { u.disabled = this.i === 0; r.disabled = this.i === this.s.length - 1 } }
}
const blocksAll = () => { const l = [...ed().querySelectorAll(BLOCK)]; return l.length ? l : [ed()] };
function caret() {
  const s = getSelection(); if (!s.rangeCount || !ed().contains(s.anchorNode)) return null; const r = s.getRangeAt(0), l = blocksAll();
  const f = (n, o) => { let i = -1; l.forEach((b, k) => { if (b.contains(n)) i = k }); if (i < 0) return [0, 0]; const q = document.createRange(); q.selectNodeContents(l[i]); try { q.setEnd(n, o) } catch (e) { } return [i, q.toString().length] };
  return [f(r.startContainer, r.startOffset), f(r.endContainer, r.endOffset)];
}
function setCaret(c) {
  if (!c) return; const l = blocksAll(), f = ([i, o]) => { const b = l[Math.min(i, l.length - 1)], w = document.createTreeWalker(b, 4); let n, last = null; while (n = w.nextNode()) { if (o <= n.length) return [n, o]; o -= n.length; last = n } return last ? [last, last.length] : [b, 0] };
  const r = document.createRange(); r.setStart(...f(c[0])); r.setEnd(...f(c[1])); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lastRange = r.cloneRange();
}
document.addEventListener('selectionchange', () => { const s = getSelection(); if (ed() && s.rangeCount && ed().contains(s.anchorNode) && ed().contains(s.focusNode)) { lastRange = s.getRangeAt(0).cloneRange(); syncBar(); foxScope() } });
function back() { const q = getSelection(); if (document.activeElement === ed() && q.rangeCount && ed().contains(q.anchorNode) && ed().contains(q.focusNode)) { lastRange = q.getRangeAt(0).cloneRange(); return } ed().focus({ preventScroll: true }); if (lastRange && ed().contains(lastRange.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(lastRange) } else { const r = document.createRange(); r.selectNodeContents(ed()); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lastRange = r } }
const hasSel = () => lastRange && ed()?.contains(lastRange.startContainer) && !lastRange.collapsed && !!lastRange.toString().trim();
const blockOf = n => { n = n?.nodeType === 1 ? n : n?.parentElement; const b = n?.closest(BLOCK); return b && ed().contains(b) ? b : null };
const selBlocks = () => lastRange ? leafBlocks(ed()).filter(b => lastRange.intersectsNode(b)) : [];

function cmd(c, v) { back(); document.execCommand('styleWithCSS', false, c === 'fontName' || c === 'fontSize' || c.startsWith('justify')); document.execCommand(c, false, v); fixBlocks(ed()); touch('fmt'); syncBar() }
function setBlock(tag) {
  back(); const c = caret(), bs = [...ed().children].filter(b => lastRange.intersectsNode(b) && /^(P|H1|H2|H3|BLOCKQUOTE)$/.test(b.tagName));
  for (const b of bs) { if (b.tagName.toLowerCase() === tag) continue; const n = document.createElement(tag); if (b.style.textAlign) n.style.textAlign = b.style.textAlign; while (b.firstChild) n.append(b.firstChild); b.replaceWith(n) }
  if (!bs.length) toast('Quitá primero la lista para usar títulos'); setCaret(c); touch('fmt'); syncBar();
}
function setFont(f) { if (hasSel()) return cmd('fontName', f); cur.font = f; S.set.font = f; saveSet(); look(); growTitle(); touch('look') }
addEventListener('resize', () => $('#title') && growTitle());
function setSize(n) {
  n = Math.max(12, Math.min(44, n));
  if (hasSel()) { back(); document.execCommand('styleWithCSS', false, true); document.execCommand('fontSize', false, '7'); for (const e of ed().querySelectorAll('span,font')) if (/xxx-large/.test(e.style.fontSize) || e.getAttribute('size') === '7') { e.style.fontSize = n + 'px'; e.removeAttribute('size') } lastRange = getSelection().getRangeAt(0).cloneRange(); touch('fmt'); syncBar(); return }
  cur.size = n; S.set.size = n; saveSet(); look(); touch('look'); syncBar();
}
const FONTS = { Literata: ['Literata', 'serif'], Lora: ['Lora', 'serif'], 'EB Garamond': ['Garamond', 'serif'], Gabriela: ['Gabriela', 'serif'], Nunito: ['Nunito', 'sans-serif'], 'Atkinson Hyperlegible': ['Atkinson (lectura fácil)', 'sans-serif'], 'Courier Prime': ['Máquina de escribir', 'monospace'], Caveat: ['Manuscrita', 'cursive'] };
const fontCss = f => `"${f}", ${(FONTS[f] || ['', 'serif'])[1]}`;
function look() { const p = $('#paper'); if (!p) return; p.style.setProperty('--df', fontCss(cur.font)); p.style.setProperty('--ds', cur.size + 'px'); p.style.setProperty('--dl', cur.lh); p.dataset.paper = cur.paper || 'liso' }
const sizeNow = () => { const b = hasSel() ? lastRange.startContainer : null; if (b) { let e = b.nodeType === 1 ? b : b.parentElement; e = e.closest('span[style*="font-size"]'); if (e && ed().contains(e)) return Math.round(parseFloat(e.style.fontSize)) } return cur.size };
function syncBar() {
  if (!cur || !$('#bar')) return; const q = c => { try { return document.queryCommandState(c) } catch (e) { return false } };
  for (const b of $$('#bar [data-c]')) b.setAttribute('aria-pressed', q(b.dataset.c));
  const bl = blockOf(lastRange?.startContainer); $('#blk').value = bl && /^(H1|H2|H3|BLOCKQUOTE)$/.test(bl.tagName) ? bl.tagName.toLowerCase() : 'p';
  let f = cur.font; const n = lastRange?.startContainer, e = n && (n.nodeType === 1 ? n : n.parentElement)?.closest('span[style*="font-family"]'); if (e && ed().contains(e)) { const k = Object.keys(FONTS).find(k => e.style.fontFamily.includes(k)); if (k) f = k } $('#font').value = f; $('#size').textContent = sizeNow();
}
function emptyCls() { const e = ed(); e.classList.toggle('empty', !e.textContent.trim() && e.children.length < 2 && !e.querySelector('li,hr')) }
let statT = 0; function stats() { clearTimeout(statT); statT = setTimeout(() => { const e = $('#count'); if (e && ed()) { const n = countWords(leafBlocks(ed()).map(b => b.textContent).join('\n')); e.textContent = nf(n) + (n === 1 ? ' palabra' : ' palabras') } }, 250) }

function mountEditor() {
  const e = ed(); e.innerHTML = clean(cur.html || '', true); $('#title').value = cur.title; look(); growTitle(); document.fonts?.ready.then(() => $('#title') && growTitle()); emptyCls(); hist = new Hist(); hist.ui(); lastRange = null; lastVer = Date.now(); changedSinceVer = false; stats(); drawStickers(); status('ok'); syncBar();
  try { document.execCommand('defaultParagraphSeparator', false, 'p') } catch (x) { }
  e.addEventListener('beforeinput', ev => { if (ev.inputType === 'historyUndo' || ev.inputType === 'historyRedo') { ev.preventDefault(); hist.go(ev.inputType === 'historyUndo' ? -1 : 1) } });
  e.addEventListener('input', ev => {
    if (!ev.isComposing && [...e.childNodes].some(n => n.nodeType === 3 || !/^(P|H1|H2|H3|UL|OL|BLOCKQUOTE|HR)$/.test(n.nodeName))) { const c = caret(); fixBlocks(e); setCaret(c || [[0, 0], [0, 0]]) }
    if (!e.firstChild) { e.innerHTML = '<p><br></p>'; setCaret([[0, 0], [0, 0]]) }
    const b = blockOf(getSelection().anchorNode); if (ev.inputType === 'insertParagraph' && b && /^(H1|H2|H3)$/.test(b.tagName) && !b.textContent) setBlock('p');
    emptyCls(); hl('rep'); touch(/^(insertText|insertCompositionText|deleteContent)/.test(ev.inputType) && !/\s/.test(ev.data || '') ? 'type' : 'x');
  });
  e.addEventListener('keydown', ev => {
    const m = ev.metaKey || ev.ctrlKey, k = ev.key.toLowerCase();
    if (m && k === 'z') { ev.preventDefault(); hist.go(ev.shiftKey ? 1 : -1) } else if (m && k === 'y') { ev.preventDefault(); hist.go(1) }
    else if (m && 'biu'.includes(k)) { ev.preventDefault(); cmd({ b: 'bold', i: 'italic', u: 'underline' }[k]) }
    else if (ev.key === 'Tab') { const li = blockOf(getSelection().anchorNode)?.closest('li'); if (li) { ev.preventDefault(); cmd(ev.shiftKey ? 'outdent' : 'indent') } }
    else if (ev.key === 'Backspace') { const b = blockOf(getSelection().anchorNode); if (b && /^(H1|H2|H3|BLOCKQUOTE)$/.test(b.tagName) && getSelection().isCollapsed) { const c = caret(); if (c[0][1] === 0 && !b.previousElementSibling) { ev.preventDefault(); setBlock('p') } } }
  });
  e.addEventListener('paste', ev => {
    const cd = ev.clipboardData; const img = [...cd.files].filter(f => /^(image|video)\//.test(f.type)); if (img.length && !cd.getData('text/plain')) { ev.preventDefault(); return addAssets(img, true) }
    ev.preventDefault(); const h = cd.getData('text/html'), t = cd.getData('text/plain');
    insertHTML(h ? clean(h) : t.split(/\r?\n+/).filter(x => x.trim()).map(x => `<p>${esc(x)}</p>`).join('') || esc(t));
  });
  e.addEventListener('drop', ev => { const f = [...ev.dataTransfer.files].filter(f => /^(image|video)\//.test(f.type)); if (f.length) { ev.preventDefault(); addAssets(f, true) } });
  $('#title').addEventListener('input', () => { growTitle(); touch('nohist') });
  $('#title').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); setCaret([[0, 0], [0, 0]]); ed().focus() } });
}
function growTitle() { const t = $('#title'); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px' }
/* Inserta HTML limpio donde está el cursor, sin depender del navegador para partir párrafos */
function insertHTML(html) {
  back(); const s = getSelection(), box = document.createElement('div'); box.innerHTML = html; const kids = [...box.children].filter(k => /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE|HR)$/.test(k.nodeName));
  let r = s.getRangeAt(0); if (!r.collapsed) { document.execCommand('delete'); fixBlocks(ed()); r = getSelection().getRangeAt(0) }
  const b = blockOf(r.startContainer), end = (n) => { const q = document.createRange(); q.selectNodeContents(n); q.collapse(false); s.removeAllRanges(); s.addRange(q); lastRange = q.cloneRange() };
  if (kids.length < 2 && (!kids[0] || kids[0].nodeName === 'P')) { const f = document.createDocumentFragment(), src = kids[0] || box; let last; while (src.firstChild) { last = src.firstChild; f.append(last) } if (last) { r.insertNode(f); const q = document.createRange(); q.setStartAfter(last); q.collapse(true); s.removeAllRanges(); s.addRange(q); lastRange = q.cloneRange() } }
  else if (b) {
    const top = [...ed().children].find(c => c.contains(b)); let after = top;
    if (/^(P|H1|H2|H3|BLOCKQUOTE)$/.test(top.nodeName)) { const q = document.createRange(); q.setStart(r.startContainer, r.startOffset); q.setEnd(top, top.childNodes.length); const tail = top.cloneNode(false); tail.append(q.extractContents()); if (tail.textContent.trim()) top.after(tail) }
    for (const k of kids) { after.after(k); after = k } if (!top.textContent.trim() && !top.querySelector('hr')) top.remove(); end(after.nodeName === 'HR' ? (after.nextElementSibling || after) : after);
  } else { for (const k of kids) ed().append(k); end(ed().lastElementChild) }
  fixBlocks(ed()); emptyCls(); touch('x');
}
function appendText(t) { const h = t.split(/\n+/).filter(x => x.trim()).map(x => `<p>${esc(x)}</p>`).join(''); const l = ed().lastElementChild; if (l && !l.textContent.trim() && l.nodeName === 'P') l.remove(); ed().insertAdjacentHTML('beforeend', h); emptyCls(); touch('x') }

/* Índice de texto para buscar y resaltar sin tocar el documento */
function indexText(root = ed()) { let text = ''; const nodes = []; for (const b of leafBlocks(root)) { const w = document.createTreeWalker(b, 4); let n; while (n = w.nextNode()) { nodes.push([n, text.length]); text += n.data } text += '\n' } return { text, nodes } }
function rangeAt(ix, a, b) { const f = (p, end) => { let k = 0; for (let i = 0; i < ix.nodes.length; i++) { if (ix.nodes[i][1] < p || (!end && ix.nodes[i][1] === p)) k = i; else break } const [n, s] = ix.nodes[k]; return [n, Math.min(n.length, p - s)] }; const r = document.createRange(); r.setStart(...f(a)); r.setEnd(...f(b, true)); return r }
const canHL = typeof Highlight !== 'undefined' && CSS.highlights;
function hl(name, ranges) { if (canHL) { ranges?.length ? CSS.highlights.set(name, new Highlight(...ranges)) : CSS.highlights.delete(name) } }
function show(r, sel) { const b = r.getBoundingClientRect(), sc = $('#desk'), q = sc.getBoundingClientRect(); sc.scrollBy({ top: b.top - q.top - q.height * .3, behavior: 'smooth' }); hl('now', [r]); if (sel || !canHL) { const s = getSelection(); s.removeAllRanges(); s.addRange(r) } }
const find = { q: '', hits: [], i: 0 };
function runFind(q, keep) {
  find.q = q; find.hits = []; const f = fold(q); if (f.trim()) { const ix = indexText(), t = fold(ix.text); let p = -1; while ((p = t.indexOf(f, p + 1)) >= 0) { find.hits.push(rangeAt(ix, p, p + f.length)); p += f.length - 1 } }
  if (!keep) find.i = 0; find.i = Math.min(find.i, Math.max(0, find.hits.length - 1)); hl('find', find.hits); $('#fn').textContent = q.trim() ? find.hits.length ? `${find.i + 1} de ${find.hits.length}` : 'Sin resultados' : ''; find.hits.length ? show(find.hits[find.i]) : hl('now');
}
function stepFind(d) { if (!find.hits.length) return; find.i = (find.i + d + find.hits.length) % find.hits.length; $('#fn').textContent = `${find.i + 1} de ${find.hits.length}`; show(find.hits[find.i]) }
function swap(r, t) { r.deleteContents(); r.insertNode(document.createTextNode(t)) }
function replaceFind(all) { if (!find.hits.length) return; const t = $('#fr').value, n = find.hits.length; if (all) for (const r of [...find.hits].reverse()) swap(r, t); else swap(find.hits[find.i], t); ed().normalize(); touch('x'); runFind(find.q, true); if (all) toast(`${n} ${n === 1 ? 'reemplazo' : 'reemplazos'}`) }
function openFind(q) { $('#find').hidden = false; $('#fq').value = q ?? find.q; $('#fq').focus(); $('#fq').select(); runFind($('#fq').value) }
function closeFind() { $('#find').hidden = true; hl('find'); hl('now'); find.hits = [] }

/* ---------- Stickers ---------- */
const ANIMS = { nada: 'Quieto', flotar: 'Flotar', balancear: 'Balancear', latir: 'Latir', saltar: 'Saltar', girar: 'Girar', brillar: 'Aparecer y desaparecer', caer: 'Caer como hoja', pasear: 'Pasear' };
const urls = new Map(); const assetUrl = id => { if (!urls.has(id)) { const a = S.assets.find(x => x.id === id); if (!a) return ''; urls.set(id, URL.createObjectURL(a.blob)) } return urls.get(id) };
const mediaOf = (kind, ref) => { if (kind === 'b') return STICKERS[ref]?.[1] || ''; const a = S.assets.find(x => x.id === ref); if (!a) return ''; return a.type.startsWith('video') ? `<video src="${assetUrl(ref)}" autoplay loop muted playsinline></video>` : `<img src="${assetUrl(ref)}" alt="${esc(a.name)}" draggable="false">` };
let picked = null;
function drawStickers() {
  const l = $('#stk'); if (!l) return; l.innerHTML = (cur.stickers || []).map(s => `<div class="st ${s.z === 'back' ? 'back' : ''}" data-id="${esc(s.id)}" tabindex="0" role="img" aria-label="Sticker"><div class="an an-${ANIMS[s.an] ? s.an : 'nada'}">${mediaOf(s.k, s.ref)}</div></div>`).join('');
  for (const e of l.children) { placeSt(e); const v = e.querySelector('video'); v?.play?.().catch(() => { }) }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) l.querySelectorAll('svg').forEach(s => s.pauseAnimations?.());
  if (picked) { const e = l.querySelector(`[data-id="${picked}"]`); e ? pick(picked) : unpick() }
}
const stOf = id => cur?.stickers?.find(s => s.id === id);
function placeSt(e) { const s = stOf(e.dataset.id); if (!s) return; e.style.cssText = `left:${s.x * 100}%;top:${s.y}px;width:${s.w * 100}%;--r:${s.r || 0}deg;--sp:${s.sp || 1};--f:${s.flip ? -1 : 1}` }
function addSticker(k, ref) {
  const sc = $('#desk'), p = $('#paper').getBoundingClientRect(), y = Math.max(60, sc.getBoundingClientRect().top - p.top + sc.clientHeight * .32), w = Math.min(.34, 150 / p.width);
  const s = { id: uid(), k, ref, x: .5 + (Math.random() - .5) * .3, y, w, r: 0, an: k === 'b' ? 'nada' : 'nada', z: 'front', sp: 1 }; (cur.stickers ||= []).push(s); drawStickers(); pick(s.id); touch('stk');
}
function unpick() { picked = null; $$('.st.on').forEach(e => e.classList.remove('on')); $('#sth')?.remove(); $('#stbar')?.setAttribute('hidden', '') }
function pick(id) {
  unpick(); const e = $(`.st[data-id="${id}"]`), s = stOf(id); if (!e || !s) return; picked = id; e.classList.add('on'); e.insertAdjacentHTML('beforeend', `<button id="sth" aria-label="Agrandar y girar">${ic('move-diagonal-2')}</button>`);
  const b = $('#stbar'); b.hidden = false; b.innerHTML = `<label>Animación<select id="stan">${Object.entries(ANIMS).map(([k, v]) => `<option value="${k}" ${k === s.an ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Ritmo<select id="stsp">${[[1.8, 'Lento'], [1, 'Normal'], [.5, 'Rápido']].map(([k, v]) => `<option value="${k}" ${k === s.sp ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  <span class="row">${btn('flip-horizontal-2', 'Espejar', 'st-flip')}${btn(s.z === 'back' ? 'bring-to-front' : 'send-to-back', s.z === 'back' ? 'Traer delante del texto' : 'Mandar detrás del texto', 'st-z')}${btn('copy', 'Duplicar', 'st-dup')}${btn('trash-2', 'Quitar', 'st-del')}${btn('check', 'Listo', 'st-ok')}</span>`;
  $('#stan').onchange = ev => { s.an = ev.target.value; drawStickers(); touch('stk') }; $('#stsp').onchange = ev => { s.sp = +ev.target.value; drawStickers(); touch('stk') };
}
function stAct(a) { const s = stOf(picked); if (!s) return; if (a === 'ok') return unpick(); if (a === 'flip') s.flip = !s.flip; if (a === 'z') s.z = s.z === 'back' ? 'front' : 'back'; if (a === 'dup') { const n = { ...s, id: uid(), x: Math.min(.95, s.x + .08), y: s.y + 30 }; cur.stickers.push(n); picked = n.id } if (a === 'del') { cur.stickers = cur.stickers.filter(x => x !== s); picked = null; unpick() } drawStickers(); touch('stk') }
document.addEventListener('pointerdown', ev => {
  if (!cur) return; const e = ev.target.closest('.st'); if (!e) { if (picked && !ev.target.closest('#stbar,#stpanel')) unpick(); return }
  const id = e.dataset.id, s = stOf(id), was = picked === id; if (!was && ev.pointerType === 'touch') { const y0 = ev.clientY; addEventListener('pointerup', u => { if (Math.abs(u.clientY - y0) < 8) pick(id) }, { once: true }); return }
  if (!was) pick(id); ev.preventDefault(); const g = ev.target.closest('#sth'), p = $('#paper').getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, o = { ...s }, c = e.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2, d0 = Math.hypot(x0 - cx, y0 - cy) || 1, a0 = Math.atan2(y0 - cy, x0 - cx); let moved = false;
  const mv = m => { moved = true; if (g) { s.w = Math.max(.05, Math.min(1.1, o.w * Math.hypot(m.clientX - cx, m.clientY - cy) / d0)); let r = (o.r || 0) + (Math.atan2(m.clientY - cy, m.clientX - cx) - a0) * 180 / Math.PI; const n = Math.round(r / 90) * 90; s.r = Math.abs(r - n) < 5 ? n : r } else { s.x = Math.max(-.05, Math.min(1.05, o.x + (m.clientX - x0) / p.width)); s.y = Math.max(0, o.y + m.clientY - y0) } placeSt(e) };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (moved) touch('stk') }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
async function addAssets(files, place) {
  for (const f of files) {
    if (!/^(image\/(png|jpe?g|gif|webp|svg\+xml|avif)|video\/(mp4|webm|quicktime))$/.test(f.type)) { toast(`No puedo usar "${f.name}". Probá con GIF, PNG, JPG, WebP, SVG o un video MP4.`); continue }
    if (f.size > 25e6) { toast(`"${f.name}" pesa más de 25 MB`); continue }
    const a = { id: uid(), name: f.name, type: f.type, blob: new Blob([await f.arrayBuffer()], { type: f.type }), at: Date.now() }; try { await DB.put('assets', a) } catch (e) { toast('No hay lugar para guardar ese sticker'); continue } S.assets.push(a); if (place && cur) addSticker('a', a.id);
  } if ($('#stpanel') && !$('#stpanel').hidden) stickerPanel(); chan?.postMessage({ all: 1 });
}
