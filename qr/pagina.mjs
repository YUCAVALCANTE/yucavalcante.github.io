// Risque um QR code e veja quando ele para de funcionar. Tudo no navegador.
import jsQR from './jsQR.js';
import qrcode from './qrcode.mjs';
const $ = (id) => document.getElementById(id), tela = $('tela'), cx = tela.getContext('2d', { willReadFrequently: true });
const NIVEIS = { L: 'baixa (7%)', M: 'média (15%)', Q: 'boa (25%)', H: 'alta (30%)' };
const E = 16, MARGEM = 4; // pontos de tela por módulo, e borda clara
let n = 0, base = null, escala = 1, off = 0, pincel = 'apagar', texto = 'https://yucavalcante.com', nivel = 'H', pintando = false, apagado = 0;
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

function gerar() {
  let q; for (const tipo of [0]) { q = qrcode(tipo, nivel); q.addData(texto); try { q.make(); break; } catch { q = null; } }
  if (!q) { $('aviso').textContent = 'Esse texto é longo demais para um QR code simples. Tente algo mais curto.'; return; }
  n = q.getModuleCount(); base = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q.isDark(r, c) ? 1 : 0)));
  original = base.map((f) => [...f]); const total = (n + 2 * MARGEM) * E; tela.width = total; tela.height = total; escala = E; off = MARGEM * E; desenhar(); $('nivel-txt').textContent = NIVEIS[nivel]; apagado = 0; checar();
}
function desenhar() {
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, tela.width, tela.height); cx.fillStyle = '#151515';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (base[r][c]) cx.fillRect(off + c * E, off + r * E, E, E);
}
// Lê o QR a partir do que está na tela, como uma câmera faria
function checar() {
  const d = cx.getImageData(0, 0, tela.width, tela.height), r = jsQR(d.data, tela.width, tela.height, { inversionAttempts: 'dontInvert' });
  const ok = r && r.data === texto, e = $('estado');
  e.className = `estado ${ok ? 'lendo' : 'quebrado'}`; $('estado-txt').textContent = ok ? 'Ainda abre o link' : 'Parou de funcionar';
  apagado = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (base[r][c] !== original[r][c]) apagado++;
  const pct = Math.round(apagado / (n * n) * 100);
  $('aviso').textContent = ok ? (apagado ? `Você já mexeu em ${pct}% dos quadradinhos, e ele ainda lê.` : 'Risque, apague ou desenhe por cima. A luz acima mostra se ainda dá para ler.')
    : 'Agora não lê mais. Troque o pincel para "consertar" e devolva alguns quadradinhos, ou aumente a correção de erros.';
  return ok;
}
// Converte um ponto da tela para linha/coluna de módulo
const modulo = (x, y) => [Math.floor((y - off) / E), Math.floor((x - off) / E)];
const RAIO = 1; // pincel de 3x3 módulos
function toque(r, c) {
  if (r < 0 || c < 0 || r >= n || c >= n) return; const alvo = pincel === 'apagar' ? 0 : pincel === 'pintar' ? 1 : original[r][c];
  base[r][c] = alvo; cx.fillStyle = alvo ? '#151515' : '#fff'; cx.fillRect(off + c * E, off + r * E, E, E);
}
function pintar(x, y) { const [r, c] = modulo(x, y); for (let dr = -RAIO; dr <= RAIO; dr++) for (let dc = -RAIO; dc <= RAIO; dc++) toque(r + dr, c + dc); }
// liga dois pontos para o traço não ficar picotado
let ult = null;
function traco(x, y) { if (ult) { const d = Math.max(1, Math.round(Math.hypot(x - ult[0], y - ult[1]) / (E / 2))); for (let i = 1; i <= d; i++) pintar(ult[0] + (x - ult[0]) * i / d, ult[1] + (y - ult[1]) * i / d); } else pintar(x, y); ult = [x, y]; }
let original = [];
function novo() { gerar(); }
const pos = (e) => { const b = tela.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * tela.width, (e.clientY - b.top) / b.height * tela.height]; };
let ultimoCheck = 0;
tela.addEventListener('pointerdown', (e) => { tela.setPointerCapture(e.pointerId); pintando = true; ult = null; const [x, y] = pos(e); traco(x, y); checar(); });
tela.addEventListener('pointermove', (e) => { if (!pintando) return; const [x, y] = pos(e); traco(x, y); if (e.timeStamp - ultimoCheck > 80) { ultimoCheck = e.timeStamp; checar(); } });
addEventListener('pointerup', () => { if (pintando) { pintando = false; ult = null; checar(); } });
for (const [p, t] of [['apagar', 'Apagar'], ['pintar', 'Pintar'], ['consertar', 'Consertar']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.p = p; b.setAttribute('aria-pressed', p === pincel); b.onclick = () => { pincel = p; [...$('pincel').children].forEach((x) => x.setAttribute('aria-pressed', x.dataset.p === p)); }; $('pincel').append(b); }
$('refazer').onclick = novo;
$('texto').value = texto; $('texto').oninput = (e) => { texto = e.target.value || ' '; novo(); };
for (const lv of ['L', 'M', 'Q', 'H']) { const o = new Option(NIVEIS[lv], lv); o.selected = lv === nivel; $('nivel').append(o); } $('nivel').onchange = (e) => { nivel = e.target.value; novo(); };
$('baixar').onclick = () => tela.toBlob((b) => { const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: 'meu-qr.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); });
// desenho no meio: carrega uma figura e pinta por cima do centro, depois conserta até ler de novo
$('figura').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const img = new Image(), u = URL.createObjectURL(f);
  try { img.src = u; await img.decode(); const lado = Math.round(n * 0.3), o = Math.floor((n - lado) / 2), tmp = Object.assign(document.createElement('canvas'), { width: lado, height: lado }), tc = tmp.getContext('2d');
    tc.drawImage(img, 0, 0, lado, lado); const px = tc.getImageData(0, 0, lado, lado).data;
    for (let r = 0; r < lado; r++) for (let c = 0; c < lado; c++) { const i = (r * lado + c) * 4, escuro = px[i + 3] > 80 && (px[i] + px[i + 1] + px[i + 2]) / 3 < 140 ? 1 : 0; base[o + r][o + c] = escuro; }
    desenhar(); checar();
  } catch { $('aviso').textContent = 'Não consegui abrir essa imagem.'; } finally { URL.revokeObjectURL(u); }
};
fetch('resultados.json').then((r) => r.json()).then((r) => $('medidas').append(...r.niveis.map((c) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = `Correção ${NIVEIS[c.nivel].split(' ')[0]}`; b.textContent = `${c.aguenta}%`; li.append(s, b); return li; }))).catch(() => {});
novo();
