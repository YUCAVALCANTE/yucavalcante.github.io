import { INSTRUMENTOS, notas, orquestra } from './musica.mjs';
import { Batuta, dedos, forca, separar } from './gestos.mjs';
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const palco = $('palco'), cx = palco.getContext('2d'), video = $('video'), css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const batuta = new Batuta(); let modo = 'exemplo', vez = 0, ac = null, som = null, fluxo = null, detector = null, maos = [], ponta = null, rastro = [], volume = 0.6, ativos = [true, true, true, true], W = 0, H = 0;
const dizer = (t) => { if ($('aviso').textContent !== t) $('aviso').textContent = t; };

/* ---------- O andamento: batidas do maestro viram posição na partitura ---------- */
let pos = 0, t0 = 0, ritmo = 0, agendado = 0, ultimaBatida = -9, fila = []; // ritmo em batidas por segundo
const agora = () => (ac && modo !== 'exemplo' ? ac.currentTime : performance.now() / 1000), onde = (t) => pos + (t - t0) * ritmo;
const mudarRitmo = (r) => { const t = agora(); pos = onde(t); t0 = t; ritmo = r; };
function bateu() {
  const t = agora(); ultimaBatida = t; pulso = 1; if (!batuta.bpm) { if (modo !== 'exemplo') dizer('Peguei uma batida. Continue no mesmo ritmo.'); return; }
  // aproxima a música da batida do maestro, sem pulos
  const alvo = batuta.bpm / 60, erro = Math.round(onde(t)) - onde(t); mudarRitmo(alvo * (ritmo ? 1 + Math.max(-0.2, Math.min(0.2, erro * 0.6)) : 1)); if (modo !== 'exemplo') dizer('A orquestra está seguindo você.');
}
function andar() {
  const t = agora(); if (ritmo && t - ultimaBatida > Math.max(1.1, 2.4 / ritmo)) { mudarRitmo(0); batuta.bpm = 0; batuta.intervalos = []; if (modo !== 'exemplo') dizer('Você parou, e a orquestra esperou. Volte a bater para continuar.'); }
  if (!ritmo) return; const ate = onde(t) + 0.13 * ritmo; if (ate <= agendado) return; if (agendado < onde(t) - 1) agendado = onde(t);
  for (const n of notas(agendado, ate)) { const q = Math.max(t, t0 + (n.b - pos) / ritmo); if (som && modo !== 'exemplo') som.tocar(n, q, 1 / ritmo); fila.push([q, n.i, n.b]); } agendado = ate;
}
setInterval(andar, 25);

/* ---------- Palco ---------- */
let pulso = 0; const brilho = INSTRUMENTOS.map(() => 0), musicos = [];
{ // quatro naipes em meio círculo, como numa orquestra vista por trás do maestro
  const arcos = [[0.46, 2, 0.02, 0.44, 9], [0.62, 2, 0.02, 0.42, 11], [0.46, 1, 0.56, 0.98, 9], [0.62, 1, 0.58, 0.98, 11], [0.78, 0, 0.18, 0.82, 17], [0.93, 3, 0.26, 0.74, 14]];
  for (const [raio, i, a, b, n] of arcos) for (let k = 0; k < n; k++) { const g = Math.PI * (a + (b - a) * (n > 1 ? k / (n - 1) : 0.5)); musicos.push({ i, x: -Math.cos(g) * raio, y: -Math.sin(g) * raio, f: Math.random() * TAU }); }
}
function desenhar(t) {
  requestAnimationFrame(desenhar); if (!W) return; const s = t / 1000, a = agora();
  if (modo === 'exemplo') { const v = calmo ? 0 : 1.75, p = (s * v) % 1, y = calmo ? 0.5 : 0.62 - 0.26 * Math.abs(Math.sin(Math.PI * p)); ponta = { x: 0.76 + 0.05 * Math.sin(s * v * Math.PI), y }; if (!calmo && batuta.mover(y, s)) bateu(); }
  while (fila.length && fila[0][0] <= a) brilho[fila.shift()[1]] = 1;
  cx.clearRect(0, 0, W, H);
  if (modo === 'camera' && video.videoWidth) { const e = Math.max(W / video.videoWidth, H / video.videoHeight), w = video.videoWidth * e, h = video.videoHeight * e; cx.save(); cx.globalAlpha = 0.34; cx.translate(W, 0); cx.scale(-1, 1); cx.drawImage(video, (W - w) / 2, (H - h) / 2, w, h); cx.restore(); }
  const R = Math.min(W * 0.5, H * 0.92), ox = W / 2, oy = H * 0.97, tinta = css('--ink'), verm = css('--red'), fio = css('--muted');
  for (const m of musicos) { const v = brilho[m.i] * (0.4 + volume * 0.8), r = R * 0.021 * (1 + v * 0.75); cx.beginPath(); cx.arc(ox + m.x * R, oy + m.y * R - v * 5 * Math.abs(Math.sin(m.f + s * 9)), r, 0, TAU); if (ativos[m.i]) { cx.fillStyle = tinta; cx.fill(); } else { cx.strokeStyle = fio; cx.lineWidth = 1.2; cx.stroke(); } }
  for (let i = 0; i < 4; i++) brilho[i] *= 0.9; pulso *= 0.9;
  const px = (p) => { if (modo !== 'camera' || !video.videoWidth) return [p.x * W, p.y * H]; const e = Math.max(W / video.videoWidth, H / video.videoHeight); return [W / 2 + (p.x - 0.5) * video.videoWidth * e, H / 2 + (p.y - 0.5) * video.videoHeight * e]; };
  cx.fillStyle = verm; for (const m of maos) for (const q of m) { const [x, y] = px({ x: 1 - q.x, y: q.y }); cx.beginPath(); cx.arc(x, y, Math.max(3, W / 170), 0, TAU); cx.fill(); }
  if (ponta) { rastro.push([...px(ponta), s]); } rastro = rastro.filter((p) => s - p[2] < 0.5); cx.strokeStyle = verm; cx.lineCap = 'round';
  for (let k = 1; k < rastro.length; k++) { cx.globalAlpha = 1 - (s - rastro[k][2]) / 0.5; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(rastro[k - 1][0], rastro[k - 1][1]); cx.lineTo(rastro[k][0], rastro[k][1]); cx.stroke(); } cx.globalAlpha = 1;
  if (ponta) { const [x, y] = px(ponta); cx.beginPath(); cx.arc(x, y, 9 + pulso * 16, 0, TAU); cx.fill(); }
  const b = ritmo ? Math.round(ritmo * 60) : 0; if (+$('bpm').dataset.v !== b && (s - ultimoTexto > 0.3 || !b)) { ultimoTexto = s; $('bpm').dataset.v = b; $('bpm').textContent = b || '–'; }
}
let ultimoTexto = 0;
new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); W = palco.clientWidth; H = palco.clientHeight; palco.width = W * d; palco.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }).observe(palco);

/* ---------- Ordens: volume e instrumentos ---------- */
function porVolume(v) { volume = v; $('volume').value = Math.round(v * 100); $('oV').textContent = v < 0.25 ? 'baixinho' : v < 0.6 ? 'médio' : v < 0.85 ? 'forte' : 'com tudo'; som?.volume(v); }
function porAtivos(a) { ativos = a; [...$('naipes').children].forEach((b, i) => b.setAttribute('aria-pressed', a[i])); som?.ligar(a); }
$('naipes').append(...INSTRUMENTOS.map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => porAtivos(ativos.map((v, k) => (k === i ? !v : v))); return b; })); porAtivos(ativos); porVolume(volume); $('volume').oninput = (e) => porVolume(e.target.value / 100);

/* ---------- Câmera, mouse e parar ---------- */
function zerar(m) { vez++; modo = m; fluxo?.getTracks().forEach((t) => t.stop()); fluxo = null; video.srcObject = null; maos = []; ponta = null; rastro = []; fila = []; batuta.zerar(); pos = Math.floor(onde(agora())) % 96 || 0; if (m !== 'exemplo') pos = 0; ritmo = 0; t0 = agora(); agendado = pos; palco.classList.toggle('toque', m === 'mouse'); $('parar').hidden = m === 'exemplo'; $('camera').disabled = false; $('mouse').setAttribute('aria-pressed', m === 'mouse'); $('camera').setAttribute('aria-pressed', m === 'camera'); }
async function ligarSom() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); som = orquestra(ac); som.volume(volume); som.ligar(ativos); } await ac.resume(); }
$('parar').onclick = () => { zerar('exemplo'); ac?.suspend(); dizer('Parei a música. Quer reger de novo?'); };
$('mouse').onclick = async () => { await ligarSom(); zerar('mouse'); dizer('Suba e desça o mouse, ou o dedo, sobre a orquestra. Cada descida é uma batida.'); if (matchMedia('(max-width: 860px)').matches) palco.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); };
palco.addEventListener('pointermove', (e) => { if (modo !== 'mouse') return; const r = palco.getBoundingClientRect(); ponta = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; if (batuta.mover(ponta.y, e.timeStamp / 1000)) bateu(); });

async function abrirIA() {
  if (detector) return detector; const { HandLandmarker } = await import('./ia/vision_bundle.mjs'), u = (p) => new URL(p, import.meta.url).href, arq = { wasmLoaderPath: u('ia/vision_wasm_internal.js'), wasmBinaryPath: u('ia/vision_wasm_internal.wasm') };
  const criar = (delegate) => HandLandmarker.createFromOptions(arq, { baseOptions: { modelAssetPath: u('ia/maos.task'), delegate }, numHands: 2, runningMode: 'VIDEO' });
  try { detector = await criar('GPU'); } catch { detector = await criar('CPU'); } return detector;
}
$('camera').onclick = async () => {
  await ligarSom(); zerar('camera'); const eu = vez; $('camera').disabled = true; dizer('O navegador vai perguntar se pode usar a câmera.');
  try { const f = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } }); if (eu !== vez) { f.getTracks().forEach((t) => t.stop()); return; } fluxo = f; video.srcObject = f; await video.play(); }
  catch (e) { if (eu !== vez) return; zerar('exemplo'); dizer(e.name === 'NotAllowedError' ? 'Sem a câmera não dá para ver as mãos. Libere nas permissões do navegador ou use o mouse.' : 'Não encontrei uma câmera que eu possa usar. Dá para reger com o mouse ou o dedo.'); return; }
  dizer('Carregando a IA que acha as mãos (22 MB, só na primeira vez)…'); let ia; try { ia = await abrirIA(); } catch (e) { console.error(e); if (eu === vez) { zerar('exemplo'); dizer('Não consegui carregar a IA. Dá para reger com o mouse ou o dedo.'); } return; }
  if (eu !== vez) return; $('camera').disabled = false; dizer('Mostre as mãos. A da direita da tela marca o ritmo, subindo e descendo.');
  let visto = -1, conta = 0, dedo = -1, sumiu = 0;
  const olhar = () => {
    if (eu !== vez) return; requestAnimationFrame(olhar); if (video.currentTime === visto || video.readyState < 2) return; visto = video.currentTime; const t = performance.now(); let r; try { r = ia.detectForVideo(video, t); } catch (e) { console.error(e); return; }
    maos = r.landmarks; const s = separar(maos);
    if (s.batuta) { sumiu = 0; ponta = { x: s.batuta.x, y: s.batuta.y }; if (batuta.mover(s.batuta.y, t / 1000)) bateu(); } else { ponta = null; if (++sumiu === 40 && !ritmo) dizer('Não estou vendo a mão da batuta. Ela precisa aparecer inteira, na metade direita da tela.'); }
    if (s.volume) { porVolume(volume + (forca(s.volume.y) - volume) * 0.25); const n = Math.max(1, dedos(s.volume.m)); conta = n === dedo ? conta + 1 : 0; dedo = n; if (conta === 6) porAtivos(INSTRUMENTOS.map((_, i) => i < n)); }
  }; olhar();
};
document.addEventListener('visibilitychange', () => { if (document.hidden && modo !== 'exemplo') $('parar').click(); });
fetch('resultados.json').then((r) => r.json()).then((r) => $('medidas').append(...r.camera.map((c) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = `Câmera a ${c.quadros} quadros por segundo`; b.textContent = `${c.certas} em ${c.total}`; li.append(s, b); return li; }))).catch(() => {});
requestAnimationFrame(desenhar);
