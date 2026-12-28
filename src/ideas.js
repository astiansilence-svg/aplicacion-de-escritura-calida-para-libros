/* ---------- Ideas: dictado, notas de voz y texto ---------- */
const SR = self.SpeechRecognition || self.webkitSpeechRecognition, isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), standalone = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches;
const rec = { on: '', sr: null, mr: null, idea: null, live: '', t0: 0, tick: 0 };
const langNow = () => S.set.lang || (/^es-/.test(navigator.language) ? navigator.language : 'es-AR');
async function newIdea(o) { const i = { id: uid(), text: '', at: Date.now(), fav: false, ...o }; S.ideas.unshift(i); await DB.put('ideas', i); return i }
const saveIdea = i => DB.put('ideas', i).catch(() => toast('No pude guardar la idea. Copiala antes de salir.', 7000));
function capital(t) { return t ? t[0].toUpperCase() + t.slice(1) : t }
async function dictate() {
  if (rec.on) return stopRec(); if (!SR || !navigator.onLine) return record(true);
  const s = rec.sr = new SR(); s.lang = langNow(); s.interimResults = true; s.continuous = !/Android/.test(navigator.userAgent); rec.on = 'sr'; rec.idea = null; rec.live = ''; rec.t0 = Date.now(); let done = 0, got = false, base = '';
  s.onresult = async e => {
    got = true; let fin = '', tmp = ''; for (let i = 0; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) { if (i >= done) { fin += r[0].transcript; done = i + 1 } } else tmp += r[0].transcript } rec.live = tmp;
    /* Cada frase confirmada se guarda al instante */
    if (fin.trim()) { base = (base ? base + ' ' : '') + fin.trim(); rec.live = ''; if (!rec.idea) rec.idea = await newIdea({ text: capital(base) }); else { rec.idea.text = capital(base); saveIdea(rec.idea) } } drawRec();
  };
  s.onerror = e => { if (e.error === 'no-speech' || e.error === 'aborted') return; rec.fail = e.error }; s.onend = async () => {
    if (rec.live.trim()) { base = (base ? base + ' ' : '') + rec.live.trim(); rec.live = ''; if (!rec.idea) rec.idea = await newIdea({ text: capital(base) }); else { rec.idea.text = capital(base); await saveIdea(rec.idea) } }
    const f = rec.fail; rec.fail = ''; if (rec.on === 'sr' && !f) { done = 0; try { return s.start() } catch (e) { } } const wasOn = rec.on; rec.on = ''; clearInterval(rec.tick); if (view.k === 'ideas') render();
    if (f && !got) { if (f === 'not-allowed' && !isIOS) return toast('Necesito permiso para usar el micrófono. Activalo en los ajustes del navegador.', 7000); if (wasOn) record(true) } else if (rec.idea) toast('Idea guardada');
  };
  try { s.start(); recUI() } catch (e) { rec.on = ''; record(true) }
}
async function record(fell) {
  if (rec.on) return stopRec(); if (!navigator.mediaDevices?.getUserMedia || !self.MediaRecorder) return toast('Este navegador no deja usar el micrófono acá. Probá con el micrófono del teclado, sobre el cuadro de texto.', 7000);
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { return toast('Necesito permiso para usar el micrófono. En iPhone: Ajustes, Safari, Micrófono.', 7000) }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t)), m = rec.mr = new MediaRecorder(st, type ? { mimeType: type } : {}), parts = []; rec.on = 'mr'; rec.live = ''; rec.t0 = Date.now(); let idea = null, chain = Promise.resolve();
  /* La nota se va guardando cada 5 segundos, por si el teléfono corta */
  const keep = () => chain = chain.then(async () => { const blob = new Blob(parts, { type: (type || 'audio/webm').split(';')[0] }); if (!idea) idea = await newIdea({ blob, secs: 0 }); idea.blob = blob; idea.secs = Math.round((Date.now() - rec.t0) / 1000); await saveIdea(idea) });
  m.ondataavailable = e => { if (e.data.size) { parts.push(e.data); keep() } }; m.onstop = async () => { st.getTracks().forEach(t => t.stop()); await chain; rec.on = ''; clearInterval(rec.tick); if (view.k === 'ideas') render(); if (idea) { toast('Nota de voz guardada'); if (viaKey() && navigator.onLine) transcribe(idea) } }; m.start(5000); if (fell) toast(navigator.onLine ? 'El dictado no está disponible acá, así que grabo tu voz' : 'Sin conexión: grabo tu voz y después la pasás a texto', 5000); recUI();
}
function stopRec() { const k = rec.on; if (k === 'sr') { rec.on = 'end'; rec.sr.stop() } if (k === 'mr') rec.mr.stop() }
function recUI() { if (view.k !== 'ideas') return; render(); clearInterval(rec.tick); rec.tick = setInterval(drawRec, 500) }
function drawRec() { const e = $('#live'); if (!e) return; const s = Math.floor((Date.now() - rec.t0) / 1000); e.innerHTML = `<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b> ${rec.on === 'mr' ? 'Grabando tu voz. Tocá de nuevo para terminar.' : esc((rec.idea?.text || '') + ' ' + rec.live).trim() || 'Te escucho. Contame tu idea.'}` }
async function transcribe(i) {
  if (!viaKey()) return toast('Para pasar el audio a texto hace falta la clave de OpenAI (Ajustes).', 6000); toast('Pasando tu voz a texto…');
  try { const f = new FormData(); f.append('file', new File([i.blob], 'nota.' + (/mp4/.test(i.blob.type) ? 'mp4' : /ogg/.test(i.blob.type) ? 'ogg' : 'webm'), { type: i.blob.type })); f.append('model', S.set.stt || 'whisper-1'); f.append('language', langNow().slice(0, 2)); const t = (await (await call('audio/transcriptions', { method: 'POST', body: f })).json()).text; i.text = (i.text ? i.text + '\n' : '') + t.trim(); await saveIdea(i); if (view.k === 'ideas') render(); toast('Listo, ya es texto') } catch (e) { toast(e.message, 7000) }
}
const aurl = new Map();
function ideasView() {
  const q = fold(view.q || ''), l = [...S.ideas].sort((a, b) => b.fav - a.fav || b.at - a.at).filter(i => !q || fold(i.text).includes(q));
  return `<section class="page ideas">${crumbs()}<header class="hero ${rec.on ? 'on' : ''}"><div class="who">${foxSit(rec.on ? 'happy' : 'ok')}</div><div><h1>${rec.on ? 'Te escucho' : 'Contame una idea'}</h1><p id="live">${rec.on ? '' : 'Hablá y la guardo al instante.'}</p><div class="row"><button class="mic ${rec.on ? 'rec' : ''}" data-a="dictate">${ic(rec.on ? 'square' : 'mic')}${rec.on ? 'Terminar' : SR ? 'Dictar' : 'Grabar'}</button>${!rec.on && SR ? `<button class="soft" data-a="record">${ic('audio-lines')}Grabar nota de voz</button>` : ''}</div></div></header>
  <form id="ideaf" class="ideaf"><textarea id="ideat" rows="2" placeholder="${isIOS ? 'O escribila. También podés tocar el micrófono del teclado.' : 'O escribila acá'}" aria-label="Nueva idea"></textarea><button class="go">${ic('plus')}Guardar</button></form>
  ${S.ideas.length > 5 ? `<input id="ideaq" class="inp" type="search" placeholder="Buscar en mis ideas" aria-label="Buscar en mis ideas" value="${esc(view.q || '')}">` : ''}
  <div class="idl">${l.map(i => { if (i.blob && !aurl.has(i.id)) aurl.set(i.id, URL.createObjectURL(i.blob)); return `<article class="idea" data-id="${i.id}">${i.blob ? `<audio controls preload="metadata" src="${aurl.get(i.id)}"></audio>` : ''}<textarea class="idt" aria-label="Texto de la idea" placeholder="${i.blob ? 'Nota de voz sin texto' : ''}" rows="1">${esc(i.text)}</textarea><footer><small>${when(i.at)}</small><span>${i.blob ? btn('captions', 'Pasar a texto', 'i-stt') : ''}${btn('star', i.fav ? 'Quitar de favoritos' : 'Favorita', 'i-fav', i.fav)}${btn('file-plus-2', 'Convertir en hoja', 'i-doc')}${btn('corner-down-right', 'Sumar a una hoja', 'i-add')}${btn('trash-2', 'Borrar', 'i-del')}</span></footer></article>` }).join('') || (q ? '<p class="none">Ninguna idea dice eso.</p>' : '')}</div></section>`;
}
