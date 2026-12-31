import { TELA, abrirModelo, aoAcaso, aplicar, atacar, maior, olhar, reduzir } from './ataque.mjs';
const $ = (id) => document.getElementById(id), num = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }), pct = (p) => `${p > 0 && p < 0.01 ? 'menos de 1' : Math.min(p > 0.999 ? 100 : 99, Math.round(p * 100))}%`;
const FOTOS = [['cafe', 'Café visto de cima'], ['gata', 'Gata Chelsea'], ['foguete', 'Lançamento de foguete'], ['bule', 'Bule de prata'], ['trono', 'Trono infantil'], ['capacete', 'Capacete de armadura'], ['vaso', 'Vaso vermelho'], ['violao', 'Violão antigo'], ['relogio', 'Relógio cor-de-rosa'], ['mascara', 'Máscara de madeira']];
const ALVOS = [859, 954, 2, 963, 388, 980, 999, 812];
const a = $('antes').getContext('2d', { willReadFrequently: true }), d = $('depois').getContext('2d', { willReadFrequently: true });
let modelo = null, nomes = [], foto = null, visto = null, mudanca = null, alvo = 859, vez = 0, raio = false, ocupado = false;

const legenda = (id, nome, p, caiu = false) => { const f = $(id); f.querySelector('.ve').textContent = nome; f.querySelector('.certeza').textContent = p === null ? '' : `${pct(p)} de certeza`; f.querySelector('.barra i').style.width = `${(p || 0) * 100}%`; f.classList.toggle('caiu', caiu); };
const dizer = (t) => { $('aviso').textContent = t; };
const travar = (v) => { ocupado = v; $('enganar').disabled = v || !modelo || !foto; for (const b of ['acaso', 'jpeg', 'ver', 'baixar']) $(b).disabled = v || !mudanca; };
const pintar = () => { if (!foto) return; const x = mudanca ? aplicar(foto, mudanca, raio ? 20 : 0) : foto; d.putImageData(new ImageData(new Uint8ClampedArray(x), TELA), 0, 0); $('ver').setAttribute('aria-pressed', raio); $('ver').textContent = raio ? 'Voltar para a foto' : 'Ver só a mudança'; };

async function usar(img, eu = ++vez) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, s = Math.min(w, h); if (!s) throw new Error('vazia');
  a.fillStyle = '#fff'; a.fillRect(0, 0, TELA, TELA); a.imageSmoothingQuality = 'high'; a.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, TELA, TELA);
  foto = a.getImageData(0, 0, TELA, TELA).data; mudanca = null; visto = null; raio = false; pintar(); $('teste').textContent = TESTE; legenda('f1', '…', null); legenda('f2', 'Ainda não mexi', null); travar(false);
  if (modelo) await reconhecer(eu);
}
async function reconhecer(eu) { const p = await olhar(modelo, reduzir(foto)); if (eu !== vez) return; const k = maior(p); visto = k; legenda('f1', nomes[k], p[k]); dizer(p[k] < 0.3 ? 'A IA está em dúvida sobre esta foto. Ela só conhece 1.000 nomes, e pessoas não estão entre eles.' : `É isso que ela vê. Agora faça ela ver ${nomes[alvo]}.`); }

async function enganar() {
  if (!modelo || !foto || ocupado) return; const eu = ++vez, minha = foto; mudanca = null; raio = false; pintar(); travar(true); $('teste').textContent = TESTE;
  if (visto === null) { await reconhecer(eu); if (eu !== vez) return; }
  if (visto === alvo) { travar(false); dizer(`Ela já vê ${nomes[alvo]} sem ajuda. Escolha outra coisa.`); return; }
  const f = reduzir(foto), maximo = +$('forca').value; dizer('Perguntando à IA para que lado mexer em cada cor…');
  let r; try { r = await atacar(modelo, f, alvo, maximo, { aviso: (k, p) => { if (eu !== vez) return false; legenda('f2', `${nomes[alvo]}?`, p); dizer(`Passo ${k + 1}. Certeza de que é ${nomes[alvo]}: ${pct(p)}.`); return new Promise((ok) => setTimeout(ok, 30, true)); } }); }
  catch { if (eu === vez) { travar(false); dizer('A conta falhou neste aparelho. Feche outras abas e tente de novo.'); } return; }
  if (eu !== vez || minha !== foto) return; mudanca = r; pintar();
  // confere na imagem que está na tela, e não na conta interna
  const p = await olhar(modelo, reduzir(d.getImageData(0, 0, TELA, TELA).data)); if (eu !== vez) return; const k = maior(p); legenda('f2', nomes[k], p[k], k !== visto); travar(false);
  const media = mudanca.reduce((s, v) => s + Math.abs(v), 0) / mudanca.length;
  dizer(k === alvo ? `Enganada. Em média, cada cor mudou ${num(media, 1)} de 255.` : k !== visto ? `Ela errou, mas não viu ${nomes[alvo]}. Aumente a força da mudança.` : 'Desta vez ela resistiu. Aumente a força da mudança.');
}
const testar = async (canvas, frase) => { const eu = vez, p = await olhar(modelo, reduzir(canvas.getContext('2d').getImageData(0, 0, TELA, TELA).data)); if (eu !== vez) return; const k = maior(p); $('teste').textContent = frase(nomes[k], pct(p[k]), k); };
const copia = () => Object.assign(document.createElement('canvas'), { width: TELA, height: TELA });
$('acaso').onclick = async () => { const c = copia(); c.getContext('2d').putImageData(new ImageData(aplicar(foto, aoAcaso(mudanca)), TELA), 0, 0); await testar(c, (n, p, k) => `Com as mesmas mudanças embaralhadas, ela vê ${n} (${p}). ${k === visto ? 'Mexer ao acaso não engana: o que importa é a direção.' : 'Esta foto era tão duvidosa que até o acaso mudou a resposta.'}`); };
$('jpeg').onclick = async () => { const c = copia(); c.getContext('2d').putImageData(new ImageData(aplicar(foto, mudanca), TELA), 0, 0); const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.6)), i = await createImageBitmap(b); c.getContext('2d').drawImage(i, 0, 0); await testar(c, (n, p, k) => `Depois de salvar em JPEG mais leve, ela vê ${n} (${p}). ${k === alvo ? 'O truque sobreviveu.' : 'A compressão apagou parte da mudança.'}`); };
$('ver').onclick = () => { raio = !raio; pintar(); };
$('baixar').onclick = () => { const c = copia(); c.getContext('2d').putImageData(new ImageData(aplicar(foto, mudanca), TELA), 0, 0); c.toBlob((b) => { const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: 'foto-que-engana.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }); };
$('enganar').onclick = enganar;

const TESTE = $('teste').textContent, bs = {}; let pedida = 0;
const marcar = (n) => { if (!n) pedida++; for (const k in bs) bs[k].setAttribute('aria-pressed', k === n); };
async function amostra(n) { const eu = ++pedida, i = new Image(); i.src = `fotos/${n}.jpg`; try { await i.decode(); } catch { return; } if (eu !== pedida) return; marcar(n); await usar(i); }
for (const [n, t] of FOTOS) { const b = document.createElement('button'), i = new Image(); b.type = 'button'; i.src = `fotos/${n}.jpg`; i.alt = t; b.title = t; b.append(i); b.onclick = () => amostra(n); bs[n] = b; $('amostras').append(b); }
async function arquivo(f) {
  if (!f) return; if (!f.type.startsWith('image/')) { dizer('Esse arquivo não é uma imagem.'); return; }
  const u = URL.createObjectURL(f), i = new Image(); i.src = u; try { await i.decode(); marcar(null); await usar(i); } catch { dizer('Não consegui abrir essa imagem. Tente em JPG ou PNG.'); } finally { URL.revokeObjectURL(u); }
}
$('arquivo').onchange = (e) => { arquivo(e.target.files[0]); e.target.value = ''; };
addEventListener('paste', (e) => arquivo([...e.clipboardData.files][0]));
addEventListener('dragover', (e) => { e.preventDefault(); $('palco').classList.add('alvo'); }); addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('palco').classList.remove('alvo'); });
addEventListener('drop', (e) => { e.preventDefault(); $('palco').classList.remove('alvo'); arquivo(e.dataTransfer.files[0]); });

const escolher = (k) => { alvo = k; for (const b of $('alvos').children) b.setAttribute('aria-pressed', +b.dataset.k === k); $('outra').value = ALVOS.includes(k) ? '' : k; $('enganar').textContent = `Fazer a IA ver ${nomes[k]}`; };
const forca = () => { $('oF').textContent = `até ${$('forca').value} de 255 por cor`; }; $('forca').oninput = forca; forca();

fetch('resultados.json').then((r) => r.json()).then((r) => $('medidas').append(...r.forca.map((c) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = `Até ${c.maximo} de 255`; b.textContent = `${c.enganou} em ${c.total}`; li.append(s, b); return li; }))).catch(() => {});
travar(true); const primeira = amostra('cafe');
try {
  nomes = await (await fetch('rotulos.json')).json();
  $('alvos').append(...ALVOS.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = nomes[k]; b.onclick = () => { escolher(k); enganar(); }; return b; }));
  $('outra').append(...nomes.map((n, k) => [n, k]).sort((x, y) => x[0].localeCompare(y[0], 'pt-BR')).map(([n, k]) => new Option(n, k))); $('outra').onchange = (e) => { if (e.target.value) { escolher(+e.target.value); enganar(); } }; escolher(alvo);
  await tf.ready(); modelo = await abrirModelo(); await primeira; travar(false);
  const eu = vez; await reconhecer(eu); if (eu === vez) setTimeout(() => { if (eu === vez) enganar(); }, 1400);
} catch (e) { console.error(e); travar(true); dizer('Não consegui carregar a IA. Confira a conexão e recarregue a página.'); }
