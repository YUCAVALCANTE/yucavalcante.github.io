// A página que quebra a sua senha na sua frente. Tudo acontece aqui; nenhuma senha sai do aparelho.
const $ = (id) => document.getElementById(id);
const num = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const MINUSCULAS = 'abcdefghijklmnopqrstuvwxyz', MAIUSCULAS = MINUSCULAS.toUpperCase(), DIGITOS = '0123456789', SIMBOLOS = '!@#$%&*?-_.';
// Velocidade de máquinas de verdade com SHA-256 (hashcat numa RTX 5090, ~27,7 bilhões por segundo).
const POR_SEGUNDO = { seu: 0, placa: 27.7e9 };
const NUCLEOS = Math.max(1, Math.min(8, navigator.hardwareConcurrency || 4));
let workers = [], quebrando = false, t0 = 0, vez = 0;

function alfabeto(s) { let a = ''; if (/[a-z]/.test(s)) a += MINUSCULAS; if (/[A-Z]/.test(s)) a += MAIUSCULAS; if (/[0-9]/.test(s)) a += DIGITOS; const simb = [...s].filter((c) => !/[a-zA-Z0-9]/.test(c)); return a + [...new Set(simb)].join(''); }
async function sha256(txt) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)), d = new DataView(b); return [d.getInt32(0), d.getInt32(4)]; }
function tempo(seg) {
  if (seg < 1e-3) return 'menos de um milésimo de segundo'; if (seg < 1) return `${num(seg * 1000)} milésimos de segundo`;
  const u = [[1, 'segundo', 'segundos'], [60, 'minuto', 'minutos'], [3600, 'hora', 'horas'], [86400, 'dia', 'dias'], [31557600, 'ano', 'anos'], [31557600e2, 'século', 'séculos'], [31557600e9, 'bilhão de anos', 'bilhões de anos']];
  let i = 0; while (i < u.length - 1 && seg >= u[i + 1][0]) i++; const v = seg / u[i][0]; if (v > 1e6 && i === u.length - 1) return 'mais tempo que a idade do universo'; return `${num(v, v < 10 ? 1 : 0)} ${v < 2 ? u[i][1] : u[i][2]}`; }

function parar() { vez++; workers.forEach((w) => w.terminate()); workers = []; quebrando = false; $('quebrar').textContent = 'Quebrar a minha senha'; }
async function quebrar() {
  const senha = $('senha').value; if (!senha) { $('senha').focus(); return; }
  if (quebrando) { parar(); $('aviso').textContent = 'Parei. Tente outra senha.'; return; }
  const cod = alfabeto(senha); if (senha.length > 7 || cod.length ** senha.length > 2e11) { estimar(senha, true); return; }
  const codigos = Int8Array.from(cod, (c) => c.charCodeAt(0)), hash = await sha256(senha), eu = ++vez;
  quebrando = true; $('quebrar').textContent = 'Parar'; t0 = performance.now(); $('relogio').textContent = '0,0 s'; $('tentativas').textContent = '0'; $('atual').textContent = '';
  $('aviso').textContent = `Testando combinações de ${cod.length} caracteres, em ${NUCLEOS} núcleos ao mesmo tempo…`;
  let total = 0, achou = null; const porNucleo = cod.length / NUCLEOS;
  workers = Array.from({ length: NUCLEOS }, (_, k) => {
    const w = new Worker('quebrador.js'); let ultima = 0;
    w.onmessage = (ev) => {
      if (eu !== vez) return; const d = ev.data; total += d.c - ultima; ultima = d.c;
      if (d.atual) $('atual').textContent = d.atual;
      if (d.achou) { achou = d.achou; parar(); mostrar(senha, achou, (performance.now() - t0) / 1000, total); }
      else if (d.fim && !achou && workers.every((x) => x.feito)) { /* sem achar: raro, só se o alfabeto não bater */ }
    };
    w.feito = false; w.postMessage({ hash, tamanho: senha.length, codigos, de: Math.floor(k * porNucleo), ate: Math.floor((k + 1) * porNucleo) }); return w;
  });
  const tick = () => { if (eu !== vez) return; $('relogio').textContent = `${num((performance.now() - t0) / 1000, 1)} s`; $('tentativas').textContent = num(total); requestAnimationFrame(tick); }; tick();
}
function mostrar(senha, achou, seg, total) {
  $('aviso').innerHTML = ''; const forte = seg > 2;
  $('aviso').className = `nota aviso-grande resultado ${forte ? '' : 'caiu'}`;
  $('relogio').textContent = `${num(seg, 1)} s`; $('tentativas').textContent = num(total);
  $('aviso').textContent = `Achei “${achou}” em ${tempo(seg)}, depois de ${num(total)} tentativas. Isto é no seu navegador, que é lento. Veja abaixo quanto uma máquina de verdade levaria.`;
  estimar(senha, false);
}
function estimar(senha, grande) {
  const cod = alfabeto(senha), combos = cod.length ** senha.length, segPlaca = combos / 2 / POR_SEGUNDO.placa;
  $('placa').textContent = tempo(segPlaca);
  $('tipo').textContent = `${senha.length} caracteres, de um conjunto de ${cod.length}`;
  if (grande) { $('aviso').textContent = `Essa senha é grande demais para o seu navegador quebrar (seriam ${num(combos)} combinações). Mas uma placa de vídeo potente levaria ${tempo(segPlaca)}.`; $('relogio').textContent = '—'; $('tentativas').textContent = '—'; $('atual').textContent = ''; }
  $('ficha').hidden = false; dicas(senha, cod.length, segPlaca);
}
function dicas(senha, base, seg) {
  const forteComp = [];
  if (!/[A-Z]/.test(senha)) forteComp.push('letras maiúsculas');
  if (!/[0-9]/.test(senha)) forteComp.push('números');
  if (!/[^a-zA-Z0-9]/.test(senha)) forteComp.push('símbolos como ! ou @');
  const alvo = Math.max(0, 12 - senha.length);
  $('dica').textContent = seg > 31557600e4 ? 'Essa senha já leva mais que a idade do universo para cair. Só não a reaproveite em vários sites.'
    : [alvo ? `Cada caractere a mais multiplica o tempo por ${base}. Com ${alvo} a mais, já viram séculos.` : '', forteComp.length ? `Faltam ${forteComp.join(', ')}.` : ''].filter(Boolean).join(' ') || 'Boa senha. Só não a reaproveite em vários sites.';
}
$('quebrar').onclick = quebrar;
$('senha').addEventListener('keydown', (e) => { if (e.key === 'Enter') quebrar(); });
$('ver').onclick = () => { const i = $('senha'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; $('ver').setAttribute('aria-pressed', v); $('ver').textContent = v ? 'Esconder' : 'Mostrar'; };
for (const [t, s] of [['gato', 'uma palavra curta'], ['Gato2024', 'uma palavra com número'], ['x7@Qm', 'cinco ao acaso']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.title = s; b.onclick = () => { $('senha').value = t; quebrar(); }; $('exemplos').append(b); }
fetch('resultados.json').then((r) => r.json()).then((r) => $('medidas').append(...r.placa.map((c) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = `${c.L} letras minúsculas`; b.textContent = tempo(c.seg); li.append(s, b); return li; }))).catch(() => {});
