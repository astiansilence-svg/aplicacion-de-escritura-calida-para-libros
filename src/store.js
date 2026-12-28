/* ---------- Almacenamiento local (IndexedDB) + diario de emergencia ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const STORES = ['folders', 'docs', 'versions', 'ideas', 'assets', 'kv'];
const DB = {
  db: null, mem: null,
  open() {
    return new Promise(res => {
      const fail = () => { if (this.db || this.mem) return; this.mem = Object.fromEntries(STORES.map(s => [s, new Map()])); res() };
      try {
        const r = indexedDB.open('madriguera', 1);
        r.onupgradeneeded = () => { for (const s of STORES) { const o = r.result.createObjectStore(s, { keyPath: 'id' }); if (s === 'versions') o.createIndex('doc', 'doc') } };
        r.onsuccess = () => { if (this.mem) return; this.db = r.result; this.db.onversionchange = () => this.db.close(); res() };
        r.onerror = fail; setTimeout(fail, 6000);
      } catch (e) { fail() }
    });
  },
  tx(s, mode, fn) {
    return new Promise((ok, no) => {
      const t = this.db.transaction(s, mode, mode === 'readwrite' ? { durability: 'strict' } : undefined); let out;
      fn(t.objectStore(s), v => out = v);
      t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(t.error || new Error('No se pudo guardar'));
    });
  },
  all(s) { return this.mem ? Promise.resolve([...this.mem[s].values()]) : this.tx(s, 'readonly', (o, r) => { o.getAll().onsuccess = e => r(e.target.result) }) },
  get(s, id) { return this.mem ? Promise.resolve(this.mem[s].get(id)) : this.tx(s, 'readonly', (o, r) => { o.get(id).onsuccess = e => r(e.target.result) }) },
  put(s, v) { if (this.mem) { this.mem[s].set(v.id, structuredClone(v)); return Promise.resolve() } return this.tx(s, 'readwrite', o => { o.put(v) }) },
  del(s, id) { if (this.mem) { this.mem[s].delete(id); return Promise.resolve() } return this.tx(s, 'readwrite', o => { o.delete(id) }) },
  versions(doc) { return (this.mem ? Promise.resolve([...this.mem.versions.values()].filter(v => v.doc === doc)) : this.tx('versions', 'readonly', (o, r) => { o.index('doc').getAll(doc).onsuccess = e => r(e.target.result) })).then(l => l.sort((a, b) => b.at - a.at)) },
  /* Guarda una hoja; si otra ventana la cambió antes, devuelve la copia ajena para conservarla como versión */
  putDoc(d, base) {
    if (this.mem) { this.mem.docs.set(d.id, structuredClone(d)); return Promise.resolve(null) }
    return this.tx('docs', 'readwrite', (o, r) => { o.get(d.id).onsuccess = e => { const old = e.target.result; r(old && old.rev !== base && old.html !== d.html ? old : null); o.put(d) } });
  },
};

const S = { folders: [], docs: [], ideas: [], assets: [], set: {} };
const DEF = { id: 'set', name: '', fox: 'Canela', theme: 'auto', font: 'Literata', size: 19, lh: 1.75, paper: 'liso', lang: '', ai: 'app', key: '', model: '', stt: '', lastBackup: 0, born: 0 };
const saveSet = () => DB.put('kv', S.set).catch(() => toast('No pude guardar los ajustes'));
const TAB = uid(), JK = 'madriguera.diario.';
const chan = 'BroadcastChannel' in self ? new BroadcastChannel('madriguera') : null;

/* Diario: copia sincrónica en localStorage, sobrevive a un cierre brusco del navegador */
const journal = {
  write(d, base) { try { localStorage.setItem(JK + TAB, JSON.stringify({ id: d.id, title: d.title, html: d.html, stickers: d.stickers, folder: d.folder, base, at: Date.now() })) } catch (e) { } },
  clear() { try { localStorage.removeItem(JK + TAB) } catch (e) { } },
  async recover() {
    let n = 0; const keys = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(JK)) keys.push(k) } } catch (e) { return 0 }
    for (const k of keys) {
      try {
        const j = JSON.parse(localStorage.getItem(k)), d = S.docs.find(x => x.id === j.id);
        if (d && j.at > d.updated && (d.html !== j.html || d.title !== j.title)) {
          await addVersion(d, 'Antes de recuperar');
          Object.assign(d, { title: j.title, html: clean(j.html, true), stickers: j.stickers || d.stickers, updated: j.at, rev: uid() }); d.words = countWords(textOf(d.html));
          await DB.put('docs', d); n++;
        }
        localStorage.removeItem(k);
      } catch (e) { console.warn(e) }
    }
    return n;
  }
};

async function addVersion(d, label, auto) {
  const v = { id: uid(), doc: d.id, at: Date.now(), title: d.title, html: d.html, stickers: structuredClone(d.stickers || []), words: d.words || 0, label: label || '', auto: !!auto };
  await DB.put('versions', v); pruneVersions(d.id); return v;
}
/* Conserva todo lo de los últimos dos días; de antes, la última de cada día. Las que tienen nombre no se borran nunca. */
async function pruneVersions(doc) {
  const seen = new Set(), lim = Date.now() - 2 * 864e5;
  for (const v of await DB.versions(doc)) { if (!v.auto || v.at > lim) continue; const k = new Date(v.at).toDateString(); if (seen.has(k)) DB.del('versions', v.id); else seen.add(k) }
}

/* ---------- Texto y HTML seguro ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const OKTAG = { P: 'p', H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', INS: 'u', S: 's', STRIKE: 's', DEL: 's', BR: 'br', HR: 'hr', SPAN: 'span', FONT: 'span' };
const DROP = /^(SCRIPT|STYLE|HEAD|TITLE|META|LINK|TEMPLATE|IFRAME|OBJECT|EMBED|SVG|MATH|NOSCRIPT|TEXTAREA|SELECT|BUTTON|INPUT)$/i;
function clean(html, own) {
  const src = new DOMParser().parseFromString('<body>' + html, 'text/html').body, out = document.createElement('div');
  const walk = (from, to) => {
    for (const n of from.childNodes) {
      if (n.nodeType === 3) { to.append(own ? n.data : n.data.replace(/\s*\n\s*/g, ' ')); continue }
      if (n.nodeType !== 1 || DROP.test(n.tagName)) continue;
      let t = OKTAG[n.tagName], el, st = n.style;
      if (/^(DIV|SECTION|ARTICLE|TR|DT|DD|PRE)$/.test(n.tagName)) t = [...n.children].some(c => /^(P|DIV|H\d|UL|OL|BLOCKQUOTE|TABLE|SECTION|ARTICLE|PRE)$/.test(c.tagName)) ? null : 'p';
      if (n.tagName === 'B' && /^docs-internal/.test(n.id)) t = null;
      if (!t) { walk(n, to); continue }
      if (t === 'br' || t === 'hr') { to.append(document.createElement(t)); continue }
      if (t === 'span' && !own) {
        const w = []; if (/bold|[6-9]00/.test(st.fontWeight)) w.push('b'); if (st.fontStyle === 'italic') w.push('i'); if (/underline/.test(st.textDecoration)) w.push('u');
        let tgt = to; for (const x of w) { const e = document.createElement(x); tgt.append(e); tgt = e } walk(n, tgt); continue
      }
      el = document.createElement(t);
      if (st.textAlign && /^(center|right|justify)$/.test(st.textAlign)) el.style.textAlign = st.textAlign;
      if (own && t === 'span') { if (st.fontFamily) el.style.fontFamily = st.fontFamily.replace(/[^\w\s,"'-]/g, ''); if (/^[\d.]+(px|em)$/.test(st.fontSize)) el.style.fontSize = st.fontSize }
      walk(n, el); to.append(el);
    }
  };
  walk(src, out); fixBlocks(out); return out.innerHTML;
}
/* Todo lo que esté suelto queda dentro de un párrafo */
function fixBlocks(root) {
  let p = null, ch = false;
  for (const n of [...root.childNodes]) {
    if (n.nodeType === 1 && /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE|HR)$/.test(n.tagName)) {
      p = null;
      if (n.tagName === 'P') { const inner = [...n.children].find(c => /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE|HR)$/.test(c.tagName)); if (inner) { const f = document.createDocumentFragment(); while (n.firstChild) f.append(n.firstChild); n.replaceWith(f); return fixBlocks(root), true } }
      continue
    }
    if (n.nodeType === 3 && !n.data.trim() && !p) { n.remove(); continue }
    ch = true; if (!p) { p = document.createElement('p'); n.before(p) } p.append(n);
    if (n.nodeName === 'BR') { if (p.childNodes.length > 1) n.remove(); p = null }
  }
  if (!root.firstChild) { root.innerHTML = '<p><br></p>'; ch = true }
  return ch;
}
const BLOCK = 'p,h1,h2,h3,li,blockquote';
const leafBlocks = root => [...root.querySelectorAll(BLOCK)].filter(b => !b.querySelector(BLOCK));
const textOf = html => { const d = new DOMParser().parseFromString(html, 'text/html'); return leafBlocks(d.body).map(b => b.textContent).join('\n') };
const countWords = t => (t.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
/* Sin acentos ni mayúsculas pero con la misma longitud, para que las posiciones coincidan */
const fold = s => { let o = ''; for (let i = 0; i < s.length; i++) { const c = s[i], f = c.normalize('NFD')[0].toLowerCase(); o += f.length === 1 ? f : c } return o };
const nf = n => (n || 0).toLocaleString('es');
const when = t => { const d = new Date(t), n = new Date(), h = d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }); if (d.toDateString() === n.toDateString()) return 'hoy ' + h; if (d.toDateString() === new Date(n - 864e5).toDateString()) return 'ayer ' + h; return d.toLocaleDateString('es', { day: 'numeric', month: 'short', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' }) + ', ' + h };
const blob64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) });
const from64 = u => { const [h, d] = u.split(','), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++)a[i] = s.charCodeAt(i); return new Blob([a], { type: (h.match(/:(.*?);/) || [])[1] || '' }) };
