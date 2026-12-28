/* ---------- Word (.docx), texto y copias de seguridad ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++)c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0 } return b => { let c = ~0; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 } })();
function zip(files) {
  const te = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const [name, str] of files) {
    const n = te.encode(name), d = te.encode(str), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), crc = CRC(d);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    parts.push(h, n, d); cen.push(c, n); off += 30 + n.length + d.length;
  }
  const cl = cen.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, e], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
async function unzip(buf, want) {
  const v = new DataView(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('El archivo no parece un .docx');
  let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), td = new TextDecoder();
  for (let i = 0; i < n; i++) {
    const m = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true), name = td.decode(new Uint8Array(buf, p + 46, nl));
    if (name === want) { const st = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), d = new Uint8Array(buf, st, cs); return m === 0 ? td.decode(d) : new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() }
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  throw Error('El archivo no tiene texto');
}
const xe = s => esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
function docx(list, book) {
  const run = (t, f) => `<w:r><w:rPr>${f.font ? `<w:rFonts w:ascii="${xe(f.font)}" w:hAnsi="${xe(f.font)}"/>` : ''}${f.b ? '<w:b/>' : ''}${f.i ? '<w:i/>' : ''}${f.s ? '<w:strike/>' : ''}${f.size ? `<w:sz w:val="${Math.round(f.size * 1.5)}"/>` : ''}${f.u ? '<w:u w:val="single"/>' : ''}</w:rPr>${t}</w:r>`;
  const runs = (n, f) => [...n.childNodes].map(c => { if (c.nodeType === 3) return run(`<w:t xml:space="preserve">${xe(c.data)}</w:t>`, f); if (c.nodeName === 'BR') return c.nextSibling ? run('<w:br/>', f) : ''; if (/^(UL|OL)$/.test(c.nodeName)) return ''; const g = { ...f }; if (c.nodeName === 'B') g.b = 1; if (c.nodeName === 'I') g.i = 1; if (c.nodeName === 'U') g.u = 1; if (c.nodeName === 'S') g.s = 1; if (c.style?.fontFamily) g.font = c.style.fontFamily.split(',')[0].replace(/["']/g, ''); if (c.style?.fontSize) g.size = parseFloat(c.style.fontSize); return runs(c, g) }).join('');
  const para = (n, style, pre = '', ind = 0) => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${ind ? `<w:ind w:left="${ind * 400}" w:hanging="300"/>` : ''}${n.style.textAlign ? `<w:jc w:val="${n.style.textAlign === 'justify' ? 'both' : n.style.textAlign}"/>` : ''}</w:pPr>${pre ? run(`<w:t xml:space="preserve">${pre} </w:t>`, {}) : ''}${runs(n, {})}</w:p>`;
  const lst = (n, d) => [...n.children].map((li, i) => para(li, '', n.nodeName === 'OL' ? i + 1 + '.' : '•', d) + [...li.children].filter(c => /^(UL|OL)$/.test(c.nodeName)).map(c => lst(c, d + 1)).join('')).join('');
  let body = book ? `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr>${run(`<w:t>${xe(book)}</w:t>`, {})}</w:p>` : '';
  list.forEach((d, i) => {
    body += `<w:p><w:pPr><w:pStyle w:val="Heading1"/>${i || book ? '<w:pageBreakBefore/>' : ''}</w:pPr>${run(`<w:t>${xe(d.title || 'Sin título')}</w:t>`, {})}</w:p>`;
    for (const n of new DOMParser().parseFromString(d.html, 'text/html').body.children) body += n.nodeName === 'HR' ? '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t>* * *</w:t></w:r></w:p>' : /^(UL|OL)$/.test(n.nodeName) ? lst(n, 1) : para(n, { H1: 'Heading2', H2: 'Heading3', H3: 'Heading3', BLOCKQUOTE: 'Quote' }[n.nodeName] || '');
  });
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const sty = (id, name, sz, x = '', p = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr>${p}</w:pPr><w:rPr>${x}<w:sz w:val="${sz}"/></w:rPr></w:style>`;
  return zip([
    ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml', X + `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/><w:sz w:val="24"/><w:lang w:val="es"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${sty('Title', 'Title', 56, '<w:b/>', '<w:spacing w:before="4000"/><w:jc w:val="center"/>')}${sty('Heading1', 'heading 1', 38, '<w:b/>', '<w:keepNext/><w:outlineLvl w:val="0"/>')}${sty('Heading2', 'heading 2', 32, '<w:b/>', '<w:keepNext/><w:outlineLvl w:val="1"/>')}${sty('Heading3', 'heading 3', 27, '<w:b/>', '<w:keepNext/><w:outlineLvl w:val="2"/>')}${sty('Quote', 'Quote', 24, '<w:i/>', '<w:ind w:left="600" w:right="600"/>')}</w:styles>`],
    ['word/document.xml', X + `<w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="700" w:footer="700" w:gutter="0"/></w:sectPr></w:body></w:document>`],
  ]);
}
async function readDocx(file) {
  const x = new DOMParser().parseFromString(await unzip(await file.arrayBuffer(), 'word/document.xml'), 'application/xml'); let out = '';
  const kid = (n, t) => n && [...n.children].find(c => c.localName === t), on = (r, t) => { const e = kid(r, t); return e && !/^(0|false|none)$/.test(e.getAttribute('w:val') || '') };
  for (const p of x.getElementsByTagName('w:p')) {
    const pp = kid(p, 'pPr'), s = kid(pp, 'pStyle')?.getAttribute('w:val') || '', m = s.match(/^(?:heading|t.{0,2}tulo)\s*(\d)/i), tag = m ? 'h' + Math.min(3, +m[1]) : /^(title|t.{0,2}tulo|puesto)$/i.test(s) ? 'h1' : kid(pp, 'numPr') || /^(ListBullet|ListNumber|Listaconvi)/i.test(s) ? 'li' : 'p';
    let t = ''; for (const r of p.getElementsByTagName('w:r')) { const f = kid(r, 'rPr'); let q = ''; for (const c of r.children) q += c.localName === 't' ? esc(c.textContent) : c.localName === 'tab' ? ' ' : c.localName === 'br' && c.getAttribute('w:type') !== 'page' ? '<br>' : ''; if (q) { if (on(f, 'u')) q = `<u>${q}</u>`; if (on(f, 'i')) q = `<i>${q}</i>`; if (on(f, 'b') && tag[0] !== 'h') q = `<b>${q}</b>`; t += q } }
    if (/^\s*(\*\s*){3}$/.test(t)) out += '<hr>'; else out += tag === 'li' ? `<ul><li>${t}</li></ul>` : `<${tag}>${t || '<br>'}</${tag}>`;
  }
  return out.replace(/<\/ul><ul>/g, '');
}
function mdToHtml(t) {
  const inl = s => esc(s).replace(/&lt;(\/?)u&gt;/g, '<$1u>').replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<b>$1</b>').replace(/(^|[^\w*])[*_](\S(?:[^*]*?\S)?)[*_](?![\w*])/g, '$1<i>$2</i>');
  return t.replace(/\r/g, '').split('\n').map(l => { let m; if (/^\s*([-*_]\s*){3,}$/.test(l)) return '<hr>'; if (m = l.match(/^(#{1,3})\s+(.*)/)) return `<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`; if (m = l.match(/^\s*[-*•]\s+(.*)/)) return `<ul><li>${inl(m[1])}</li></ul>`; if (m = l.match(/^>\s?(.*)/)) return `<blockquote>${inl(m[1])}</blockquote>`; return l.trim() ? `<p>${inl(l)}</p>` : '' }).join('').replace(/<\/ul><ul>/g, '');
}
async function importFile(file, folder) {
  const base = file.name.replace(/\.[^.]+$/, ''); let html;
  if (/\.docx$/i.test(file.name)) html = await readDocx(file); else if (/\.(md|markdown)$/i.test(file.name)) html = mdToHtml(await file.text()); else html = (await file.text()).split(/\r?\n/).map(l => l.trim() ? `<p>${esc(l)}</p>` : '').join('');
  html = clean(html, true); const box = document.createElement('div'); box.innerHTML = html; const heads = [...box.children].filter(c => c.nodeName === 'H1' && c.textContent.trim());
  if (heads.length < 2) return [await newDoc(folder, { title: base, html }, false)];
  const f = await newFolder(base, folder, true), docs = []; let title = 'Inicio', acc = '';
  const flush = async () => { if (textOf(acc).trim()) docs.push(await newDoc(f.id, { title, html: acc }, false)); acc = '' };
  for (const c of [...box.children]) { if (heads.includes(c)) { await flush(); title = c.textContent.trim() } else acc += c.outerHTML } await flush(); return docs;
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'texto'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4) }
/* En el celular ofrece compartir (Drive, iCloud, WhatsApp); si no se puede, descarga */
async function deliver(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true } catch (e) { if (e.name === 'AbortError') return false } }
  download(blob, name); return true;
}
async function backup() {
  await saveNow();
  const strip = async l => Promise.all(l.map(async o => o.blob ? { ...o, blob: await blob64(o.blob) } : o)), set = { ...S.set }; delete set.key;
  const data = { app: 'madriguera', v: 1, at: Date.now(), set, folders: S.folders, docs: S.docs, ideas: await strip(S.ideas), assets: await strip(S.assets), versions: await DB.all('versions') };
  const d = new Date(), name = `madriguera-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  if (await deliver(new Blob([JSON.stringify(data)], { type: 'application/json' }), name)) { S.set.lastBackup = Date.now(); saveSet(); toast('Copia de seguridad lista'); render() }
}
async function restore(file) {
  let d; try { d = JSON.parse(await file.text()) } catch (e) { } if (d?.app !== 'madriguera') return toast('Ese archivo no es una copia de Madriguera');
  if (!await confirmBox('Restaurar copia', `Sumo ${d.docs.length} hojas, ${d.folders.length} carpetas y ${d.ideas.length} ideas. Si una hoja ya existe, gana la más nueva y la otra queda en su historial.`, 'Restaurar')) return;
  await saveNow();
  for (const f of d.folders) if (!S.folders.some(x => x.id === f.id)) await DB.put('folders', f);
  for (const n of d.docs) { n.html = clean(n.html || '', true); const o = S.docs.find(x => x.id === n.id); if (!o) await DB.put('docs', n); else if (o.html !== n.html || o.title !== n.title) { const [win, lose] = n.updated > o.updated ? [n, o] : [o, n]; await addVersion(lose, 'De la copia de seguridad'); await DB.put('docs', win) } }
  for (const [s, l] of [['ideas', d.ideas], ['assets', d.assets]]) for (const o of l) if (!S[s].some(x => x.id === o.id)) await DB.put(s, o.blob ? { ...o, blob: from64(o.blob) } : o);
  for (const v of d.versions || []) await DB.put('versions', { ...v, html: clean(v.html || '', true) });
  if (!S.set.name && d.set?.name) { S.set.name = d.set.name; S.set.fox = d.set.fox || S.set.fox; await saveSet() }
  await loadAll(); if (cur) { const c = S.docs.find(x => x.id === cur.id); c && openDoc(c.id, true) } render(); toast('Listo, tu copia está de vuelta');
}
