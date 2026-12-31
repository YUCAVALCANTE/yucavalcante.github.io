import { kmeans, maisPerto, paraLab, paraRgb, pontos } from './kmeans.mjs';
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const num = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const tela = $('tela'), ctx = tela.getContext('2d', { willReadFrequently: true }), nuvem = $('nuvem'), nx = nuvem.getContext('2d');
const AMOSTRAS = [['turner', 'O incêndio do Parlamento, de Turner'], ['vangogh', 'Os grandes plátanos, de Van Gogh'], ['church', 'Crepúsculo na natureza, de Church'], ['monet', 'Ninfeias, de Monet']];
let img = null, P = [], etapa = null, modo = 'circulos', vez = 0, distintas = 0;
const novo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rgb = (c) => `rgb(${paraRgb(c).join(' ')})`, hex = (c) => `#${paraRgb(c).map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

function reduzir(lado) { const e = Math.min(1, lado / Math.max(img.width, img.height)), c = novo(Math.max(1, Math.round(img.width * e)), Math.max(1, Math.round(img.height * e))), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height); }
function usar(fonte) {
  // guarda no máximo 1000 pontos de lado
  const w = fonte.naturalWidth || fonte.width, h = fonte.naturalHeight || fonte.height, e = Math.min(1, 1000 / Math.max(w, h)); if (!w || !h) throw new Error('vazia');
  const c = novo(Math.max(1, Math.round(w * e)), Math.max(1, Math.round(h * e))); c.getContext('2d').drawImage(fonte, 0, 0, c.width, c.height); img = c;
  const d = reduzir(160).data; P = pontos(d); if (!P.length) throw new Error('transparente');
  const s = new Set(), g = img.getContext('2d').getImageData(0, 0, img.width, img.height).data; for (let i = 0; i < g.length; i += 4) s.add(g[i] << 16 | g[i + 1] << 8 | g[i + 2]); distintas = s.size;
  tela.width = img.width; tela.height = img.height; calcular();
}

function desenhar() {
  if (!img || !etapa) return; const { centros } = etapa, W = tela.width, H = tela.height;
  if (modo === 'original') { ctx.clearRect(0, 0, W, H); ctx.drawImage(img, 0, 0); return; }
  if (modo === 'chapada') {
    const d = img.getContext('2d').getImageData(0, 0, W, H), a = d.data, cs = centros.map(paraRgb), memo = new Map();
    for (let i = 0; i < a.length; i += 4) { const q = (a[i] >> 2) << 12 | (a[i + 1] >> 2) << 6 | a[i + 2] >> 2; let m = memo.get(q); if (m === undefined) memo.set(q, m = maisPerto(paraLab(a[i], a[i + 1], a[i + 2]), centros)[0]); [a[i], a[i + 1], a[i + 2]] = cs[m]; }
    ctx.putImageData(d, 0, 0); return;
  }
  const g = reduzir(96), p = W / g.width, q = H / g.height, cs = centros.map(rgb); ctx.fillStyle = css('--panel'); ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < g.height; y++) for (let x = 0; x < g.width; x++) { const i = (y * g.width + x) * 4; if (g.data[i + 3] < 128) continue; ctx.fillStyle = cs[maisPerto(paraLab(g.data[i], g.data[i + 1], g.data[i + 2]), centros)[0]]; ctx.beginPath(); ctx.arc((x + 0.5) * p, (y + 0.5) * q, Math.min(p, q) * 0.47, 0, TAU); ctx.fill(); }
}
function desenharNuvem() {
  if (!etapa) return; const d = Math.min(devicePixelRatio || 1, 2), w = nuvem.clientWidth, h = w * 0.72; if (!w) return;
  nuvem.width = w * d; nuvem.height = h * d; nuvem.style.height = `${h}px`; nx.scale(d, d);
  const passo = Math.ceil(P.length / 2500), S = P.filter((_, i) => i % passo === 0), as = S.map((p) => p[1]).sort((a, b) => a - b), bs = S.map((p) => p[2]).sort((a, b) => a - b), f = (v, t) => v[Math.floor(t * (v.length - 1))];
  const ma = (f(as, 0.01) + f(as, 0.99)) / 2, mb = (f(bs, 0.01) + f(bs, 0.99)) / 2, e = Math.min(w * 0.84 / Math.max(0.04, f(as, 0.99) - f(as, 0.01)), h * 0.84 / Math.max(0.04, f(bs, 0.99) - f(bs, 0.01)));
  const X = (p) => w / 2 + (p[1] - ma) * e, Y = (p) => h / 2 - (p[2] - mb) * e, cs = etapa.centros.map(rgb), tot = P.length;
  nx.globalAlpha = 0.5; for (const p of S) { nx.fillStyle = cs[maisPerto(p, etapa.centros)[0]]; nx.beginPath(); nx.arc(X(p), Y(p), 2.2, 0, TAU); nx.fill(); } nx.globalAlpha = 1;
  etapa.centros.forEach((c, i) => { nx.beginPath(); nx.arc(X(c), Y(c), 8 + 22 * Math.sqrt(etapa.n[i] / tot), 0, TAU); nx.fillStyle = cs[i]; nx.fill(); nx.lineWidth = 3; nx.strokeStyle = css('--panel'); nx.stroke(); nx.lineWidth = 1.5; nx.strokeStyle = css('--ink'); nx.stroke(); });
}
function numeros() {
  const g = Math.round(etapa.guarda * 100), k = etapa.centros.length; $('guarda').textContent = `${g}%`;
  $('frase').textContent = `da variação de cor cabe em ${k} ${k === 1 ? 'cor' : 'cores'}. A imagem tem ${num(distintas)} cores diferentes.`;
  $('paleta').replaceChildren(...etapa.centros.map((c, i) => [c, etapa.n[i]]).sort((a, b) => b[1] - a[1]).filter((x) => x[1]).map(([c, n]) => {
    const h = hex(c), b = document.createElement('button'), b1 = document.createElement('i'), t = document.createElement('span'); b.type = 'button'; b1.style.background = h; t.textContent = h; b.append(b1, t);
    b.setAttribute('aria-label', `Copiar ${h}, ${Math.round(n / P.length * 100)}% da imagem`); b.title = `${Math.round(n / P.length * 100)}% da imagem`;
    b.onclick = async () => { try { await navigator.clipboard.writeText(h); t.textContent = 'Copiado'; } catch { t.textContent = h; } setTimeout(() => { t.textContent = h; }, 1200); }; return b;
  }));
}
function calcular() { vez++; $('volta').textContent = ''; const k = +$('k').value; $('oK').textContent = `${k} cores`; if (!P.length) return; for (etapa of kmeans(P, k)); desenhar(); desenharNuvem(); numeros(); }
async function passear() {
  const eu = ++vez, passos = [...kmeans(P, +$('k').value)];
  for (const e of passos) { etapa = e; desenharNuvem(); $('volta').textContent = `Volta ${e.volta} de ${passos.length}`; if (!calmo) await new Promise((ok) => setTimeout(ok, Math.max(120, Math.min(500, 6000 / passos.length)))); if (eu !== vez) return; }
}

const AVISO = $('aviso').textContent;
async function arquivo(f) {
  if (!f) return; if (!f.type.startsWith('image/')) { $('aviso').textContent = 'Esse arquivo não é uma imagem.'; return; }
  const u = URL.createObjectURL(f), i = new Image(); i.src = u;
  try { await i.decode(); usar(i); $('aviso').textContent = AVISO; marcar(null); } catch { $('aviso').textContent = 'Não consegui abrir essa imagem. Tente em JPG ou PNG.'; } finally { URL.revokeObjectURL(u); }
}
let pedida = 0;
async function amostra(n) { const eu = ++pedida, i = new Image(); i.src = `imagens/${n}.jpg`; try { await i.decode(); } catch { return; } if (eu !== pedida) return; usar(i); marcar(n); }
const bs = {}; function marcar(n) { if (!n) pedida++; for (const k in bs) bs[k].setAttribute('aria-pressed', k === n); }
for (const [n, t] of AMOSTRAS) { const b = document.createElement('button'), i = new Image(); b.type = 'button'; i.src = `imagens/${n}.jpg`; i.alt = t; b.title = t; b.append(i); b.onclick = () => amostra(n); bs[n] = b; $('amostras').append(b); }
const MODOS = [['circulos', 'Em círculos'], ['chapada', 'Só essas cores'], ['original', 'Original']];
for (const [m, t] of MODOS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', m === modo); b.onclick = () => { modo = m; [...$('modos').children].forEach((x) => x.setAttribute('aria-pressed', x === b)); if (img) { calcularSeAnimando(); desenhar(); } }; $('modos').append(b); }
// Se a animação parou no meio, volta ao resultado final antes de redesenhar
function calcularSeAnimando() { vez++; for (etapa of kmeans(P, +$('k').value)); desenharNuvem(); $('volta').textContent = ''; }
let espera = 0; $('k').oninput = () => { $('oK').textContent = `${$('k').value} cores`; cancelAnimationFrame(espera); espera = requestAnimationFrame(calcular); };
$('passo').onclick = () => P.length && passear();
$('arquivo').onchange = (e) => { arquivo(e.target.files[0]); e.target.value = ''; };
$('baixar').onclick = () => tela.toBlob((b) => { const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: 'minhas-cores.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); });
addEventListener('paste', (e) => arquivo([...e.clipboardData.files][0]));
addEventListener('dragover', (e) => { e.preventDefault(); $('palco').classList.add('alvo'); }); addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('palco').classList.remove('alvo'); });
addEventListener('drop', (e) => { e.preventDefault(); $('palco').classList.remove('alvo'); arquivo(e.dataTransfer.files[0]); });
new ResizeObserver(desenharNuvem).observe(nuvem.parentElement); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { desenhar(); desenharNuvem(); });
amostra('church');
fetch('resultados.json').then((r) => r.json()).then((r) => $('medidas').append(...r.cores.filter((c) => c.k > 1).map((c) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = `${c.k} cores`; b.textContent = `${Math.round(c.guarda * 100)}%`; li.append(s, b); return li; })));
