import { ALTURA, DURACAO, LARGURA, Receptor, codificar } from './sinal.mjs';
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tela = $('tela'), cx = tela.getContext('2d'), tons = $('tons'), tx = tons.getContext('2d'), css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const FOTOS = [['../enganar-ia/fotos/gata.jpg', 'Gata Chelsea'], ['../cores/imagens/vangogh.jpg', 'Os grandes plátanos, de Van Gogh'], ['../enganar-ia/fotos/cafe.jpg', 'Café visto de cima'], ['../cores/imagens/church.jpg', 'Crepúsculo na natureza, de Church'], ['../cores/imagens/turner.jpg', 'O incêndio do Parlamento, de Turner']];
let pontos = null, rec = null, vez = 0, parar = () => {}, modo = 'parado', ac = null;
const dizer = (t) => { $('aviso').textContent = t; }, energia = () => (+$('barulho').value / 100) ** 2 * 3;

function mudar(m) { modo = m; $('tocar').textContent = m === 'tocando' ? 'Parar' : 'Tocar esta foto'; $('escutar').textContent = m === 'escutando' ? 'Parar de escutar' : 'Escutar'; $('escutar').setAttribute('aria-pressed', m === 'escutando'); }
function comecar(taxa) { rec = new Receptor(taxa); cx.fillStyle = '#151515'; cx.fillRect(0, 0, LARGURA, ALTURA); $('andar').style.width = '0'; $('guardar').disabled = true; desenharTons(-1); return rec; }
function mostrar(r = rec) {
  cx.putImageData(new ImageData(r.rgba, LARGURA), 0, 0); if (r.estado === 'linhas') { cx.fillStyle = '#cf2a15'; cx.fillRect(0, r.linha, LARGURA, 1); }
  $('andar').style.width = `${r.linha / ALTURA * 100}%`; desenharTons(r.linha - 1); if (r.linha) $('guardar').disabled = false;
}
function desenharTons(l) {
  const d = Math.min(devicePixelRatio || 1, 2), w = tons.clientWidth, h = tons.clientHeight; if (!w) return; tons.width = w * d; tons.height = h * d; tx.scale(d, d); tx.fillStyle = css('--fio'); tx.fillRect(0, h - 1, w, 1); if (!rec || l < 0) return;
  tx.fillStyle = css('--red'); const n = Math.min(80, Math.floor(w / 7)); for (let i = 0; i < n; i++) { let s = 0; const a = Math.floor(i / n * LARGURA), b = Math.floor((i + 1) / n * LARGURA); for (let x = a; x < b; x++) s += rec.yy[l * LARGURA + x]; tx.beginPath(); tx.arc((i + 0.5) * w / n, h - 6 - s / (b - a) / 255 * (h - 12), 2.6, 0, TAU); tx.fill(); }
}
const situacao = (r, fim, espera) => dizer(r.estado === 'pronta' ? fim : r.estado === 'linhas' ? `${r.meio ? 'Peguei no meio. ' : ''}Linha ${Math.min(ALTURA, r.linha + 1)} de ${ALTURA}.` : espera);
const barulhento = (x) => { const s = 0.566 * Math.sqrt(energia()); if (!s) return x; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] + Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random()) * s; return y; };

// Na chegada, a foto se forma sem som e mais depressa
async function espiar() {
  parar(); const eu = ++vez, T = 22050, x = codificar(pontos, T), r = comecar(T), passo = Math.round(T * DURACAO / (calmo ? 1 : 5) / 60); mudar('parado');
  for (let i = 0; i < x.length + T * 0.1; i += passo) { r.receber(barulhento(i < x.length ? x.subarray(i, i + passo) : new Float32Array(passo))); if (!calmo) { mostrar(r); situacao(r, '', 'Lendo o aviso de início.'); await new Promise((ok) => requestAnimationFrame(ok)); } if (eu !== vez) return; }
  mostrar(r); dizer('Esta foto foi lida de um som, sem tocar. Quer ouvir? Toque em “Tocar esta foto”.');
}
async function audio() { ac ||= new (window.AudioContext || window.webkitAudioContext)(); const pronto = ac.resume(); ac.preparado ||= ac.audioWorklet.addModule('captura.js'); await Promise.all([pronto, ac.preparado]); const c = new AudioWorkletNode(ac, 'captura', { numberOfOutputs: 1 }); c.connect(ac.destination); return c; }
let ganhoBarulho = null; const ajustar = () => { const v = +$('barulho').value; $('oB').textContent = v === 0 ? 'nenhum' : v < 35 ? 'baixo' : v < 65 ? 'alto' : 'mais alto que a foto'; if (ganhoBarulho) ganhoBarulho.gain.value = 0.566 * Math.sqrt(energia()); }; $('barulho').oninput = ajustar; ajustar();

async function tocar() {
  parar(); const eu = ++vez; mudar('tocando'); let captura; try { captura = await audio(); } catch (e) { console.error(e); mudar('parado'); dizer('Este navegador não deixou tocar o som. Tente em outro navegador.'); return; }
  if (eu !== vez) { captura.disconnect(); return; }
  const x = codificar(pontos, ac.sampleRate), b = ac.createBuffer(1, x.length, ac.sampleRate), s = ac.createBufferSource(), mesa = ac.createGain(), saida = ac.createGain(); b.copyToChannel(x, 0); s.buffer = b; saida.gain.value = 0.5; s.connect(mesa); mesa.connect(captura); mesa.connect(saida); saida.connect(ac.destination);
  const rb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), rd = rb.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());
  const rs = ac.createBufferSource(), rg = ac.createGain(); rs.buffer = rb; rs.loop = true; rs.connect(rg); rg.connect(mesa); ganhoBarulho = rg; ajustar();
  const r = comecar(ac.sampleRate); dizer('Lendo o aviso de início.');
  const fechar = () => { parar = () => {}; captura.port.onmessage = null; ganhoBarulho = null; for (const n of [s, rs]) try { n.stop(); } catch { /* já parou */ } for (const n of [mesa, saida, rg, captura]) n.disconnect(); mudar('parado'); };
  parar = () => { fechar(); dizer('Parei. O que já chegou continua na tela.'); };
  captura.port.onmessage = (e) => { if (eu !== vez) return; if (r.receber(e.data).length || r.estado === 'pronta') { mostrar(r); situacao(r, 'Chegou inteira. Tudo o que está na tela veio do som.', ''); } if (r.estado === 'pronta') fechar(); };
  s.onended = () => setTimeout(() => { if (eu === vez && r.estado !== 'pronta' && modo === 'tocando') { fechar(); dizer(r.estado === 'espera' ? 'O barulho foi tanto que nem o começo da foto apareceu. Diminua e tente de novo.' : 'A foto acabou, com linhas perdidas no barulho.'); } }, 400);
  s.start(ac.currentTime + 0.25); rs.start();
}

let trava = null;
async function escutar() {
  parar(); const eu = ++vez; mudar('escutando'); let fluxo, captura;
  // sem os filtros de voz do aparelho, que apagariam o chiado
  try { fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); captura = await audio(); }
  catch (e) { console.error(e); fluxo?.getTracks().forEach((t) => t.stop()); if (eu === vez) { mudar('parado'); dizer(e.name === 'NotAllowedError' ? 'Preciso do microfone para escutar. Libere nas permissões do navegador e toque de novo.' : 'Não encontrei um microfone que eu possa usar.'); } return; }
  if (eu !== vez) { fluxo.getTracks().forEach((t) => t.stop()); captura.disconnect(); return; }
  const m = ac.createMediaStreamSource(fluxo), r = comecar(ac.sampleRate); m.connect(captura); let calado = 0; try { trava = await navigator.wakeLock?.request('screen'); } catch { /* a tela pode apagar, sem problema */ }
  const fechar = () => { parar = () => {}; captura.port.onmessage = null; m.disconnect(); captura.disconnect(); fluxo.getTracks().forEach((t) => t.stop()); trava?.release(); trava = null; mudar('parado'); };
  if (eu !== vez) { fechar(); return; }
  parar = () => { fechar(); dizer('Parei de escutar.'); }; dizer('Escutando. Agora toque a foto no outro aparelho.'); $('palco').scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
  captura.port.onmessage = (e) => {
    if (eu !== vez) return; const novas = r.receber(e.data).length; calado = Math.max(...e.data.map(Math.abs)) < 0.0005 ? calado + 1 : 0;
    if (novas || r.estado === 'pronta') { mostrar(r); situacao(r, r.linha >= ALTURA ? 'Chegou. Esta foto veio pelo ar.' : 'O som parou no meio. Aproxime os aparelhos e tente de novo.', ''); } else if (r.estado === 'espera') dizer(calado > 60 ? 'O microfone está mudo. Confira se ele está ligado.' : 'Escutando. Agora toque a foto no outro aparelho.');
    if (r.estado === 'pronta') fechar();
  };
}
async function abrirSom(f) {
  if (!f) return; parar(); const eu = ++vez; mudar('parado'); dizer('Procurando uma foto neste som…');
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); const b = await ac.decodeAudioData(await f.arrayBuffer()); if (eu !== vez) return; const r = comecar(b.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length && r.estado !== 'pronta'; i += b.sampleRate) { r.receber(x.subarray(i, i + b.sampleRate)); mostrar(r); await new Promise((ok) => setTimeout(ok)); if (eu !== vez) return; }
    if (r.estado !== 'pronta') r.receber(new Float32Array(b.sampleRate / 4)); mostrar(r); dizer(r.linha ? `Achei uma foto, com ${Math.min(ALTURA, r.linha)} de ${ALTURA} linhas.` : 'Não achei uma foto neste som. Só leio o formato Robot 36.');
  } catch { if (eu === vez) dizer('Não consegui abrir esse arquivo de som.'); }
}

function preparar(img) {
  const w = img.naturalWidth, h = img.naturalHeight; if (!w) throw new Error('vazia'); const e = Math.max(LARGURA / w, ALTURA / h), c = Object.assign(document.createElement('canvas'), { width: LARGURA, height: ALTURA }), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, LARGURA, ALTURA); x.imageSmoothingQuality = 'high'; x.drawImage(img, (LARGURA - w * e) / 2, (ALTURA - h * e) / 2, w * e, h * e); pontos = x.getImageData(0, 0, LARGURA, ALTURA).data; $('tocar').disabled = $('wav').disabled = false;
}
const bs = []; let pedida = 0; const marcar = (k) => bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
async function amostra(k) { const eu = ++pedida, i = new Image(); i.src = FOTOS[k][0]; try { await i.decode(); } catch { return; } if (eu !== pedida) return; preparar(i); marcar(k); espiar(); }
FOTOS.forEach(([u, t], k) => { const b = document.createElement('button'), i = new Image(); b.type = 'button'; i.src = u; i.alt = t; b.title = t; b.append(i); b.onclick = () => amostra(k); bs.push(b); $('amostras').append(b); });
async function arquivo(f) {
  if (!f) return; if (f.type.startsWith('audio/')) { abrirSom(f); return; } if (!f.type.startsWith('image/')) { dizer('Esse arquivo não é uma imagem nem um som.'); return; }
  const eu = ++pedida, u = URL.createObjectURL(f), i = new Image(); i.src = u; try { await i.decode(); if (eu !== pedida) return; preparar(i); marcar(-1); espiar(); } catch { dizer('Não consegui abrir essa imagem. Tente em JPG ou PNG.'); } finally { URL.revokeObjectURL(u); }
}
const salvar = (b, nome) => { const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: nome }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
$('tocar').onclick = () => (modo === 'tocando' ? parar() : tocar()); $('escutar').onclick = () => (modo === 'escutando' ? parar() : escutar());
$('arquivo').onchange = (e) => { arquivo(e.target.files[0]); e.target.value = ''; }; $('som').onchange = (e) => { abrirSom(e.target.files[0]); e.target.value = ''; };
$('guardar').onclick = () => { if (rec) { const c = Object.assign(document.createElement('canvas'), { width: LARGURA, height: ALTURA }); c.getContext('2d').putImageData(new ImageData(rec.rgba, LARGURA), 0, 0); c.toBlob((b) => salvar(b, 'foto-que-veio-do-som.png')); } };
$('wav').onclick = () => {
  const T = 44100, x = codificar(pontos, T), d = new DataView(new ArrayBuffer(44 + x.length * 2)), t = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  t(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, T, true); d.setUint32(28, T * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); t(36, 'data'); d.setUint32(40, x.length * 2, true); x.forEach((v, i) => d.setInt16(44 + i * 2, v * 32767, true)); salvar(new Blob([d], { type: 'audio/wav' }), 'foto-em-som.wav');
};
addEventListener('paste', (e) => arquivo([...e.clipboardData.files][0]));
addEventListener('dragover', (e) => { e.preventDefault(); $('palco').classList.add('alvo'); }); addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('palco').classList.remove('alvo'); });
addEventListener('drop', (e) => { e.preventDefault(); $('palco').classList.remove('alvo'); arquivo(e.dataTransfer.files[0]); });
new ResizeObserver(() => desenharTons(rec ? rec.linha - 1 : -1)).observe(tons.parentElement); $('guardar').disabled = $('wav').disabled = true; amostra(0);
fetch('resultados.json').then((r) => r.json()).then((r) => $('medidas').append(...r.barulho.filter((c) => [0, 0.1, 0.3, 1].includes(c.ruido)).map((c) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = c.ruido === 0 ? 'Sem barulho' : c.ruido === 1 ? 'Barulho tão forte quanto a foto' : `Barulho com ${c.ruido * 100}% da força`; b.textContent = `${Math.round(c.certos * 100)}%`; li.append(s, b); return li; }))).catch(() => {});
