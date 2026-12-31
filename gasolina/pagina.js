// Compara o preço informado com os postos pesquisados (postos.json, de scripts/atualizar_gasolina.py)
// e desenha as medidas fixas (medidas.json, de analise.py).
(() => {
  const $ = (id) => document.getElementById(id);
  const num = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const reais = (cent) => `R$\u00a0${num(cent / 100, 2)}`;
  const data = (s) => s.split('-').reverse().join('/');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const novo = (tag, texto) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; return e; };
  const quantos = (n) => (n > 1 ? `${n} cobram` : n ? '1 cobra' : 'nenhum cobra');
  const corte = (p, f) => p[Math.min(p.length - 1, Math.floor(p.length * f))];

  let dados, cidade, preco = 0, bolas = [], quadro = 0, escala;

  /* ---------- Conta ---------- */
  function comparar() {
    const p = cidade.postos.map((x) => x[0]), n = p.length;
    const menos = p.filter((x) => x < preco).length, mais = p.filter((x) => x > preco).length, iguais = n - menos - mais;
    $('veredito').textContent = menos / n >= 0.6 ? 'Está caro.' : mais / n >= 0.6 ? 'Está barato.' : iguais / n >= 0.5 ? 'É o preço da maioria.' : 'Está na média.';
    $('frase').textContent = menos === n ? `Todos os ${n} postos pesquisados cobram menos.`
      : mais === n ? `Nenhum dos ${n} postos pesquisados cobra tão pouco.`
        : `De ${n} postos pesquisados, ${quantos(menos)} menos, ${quantos(iguais)} o mesmo e ${quantos(mais)} mais.`;
    const alvo = corte(p, 0.25), litros = +$('litros').value, ano = (preco - alvo) / 100 * litros * 12;
    $('oLitros').textContent = litros;
    $('ano').textContent = `R$ ${num(Math.max(0, Math.round(ano)))}`;
    $('economia').textContent = ano > 0.5
      ? `a menos por ano, se você abastecer onde a gasolina custa até ${reais(alvo)}. Um em cada quatro postos daqui cobra isso ou menos.`
      : `Você já paga o mesmo ou menos que o quarto mais barato dos postos daqui, que cobra até ${reais(alvo)}. Não há muito o que economizar trocando de posto.`;
    pintar();
  }
  function digitar(cent, escrever = true) {
    preco = Math.max(100, Math.min(1500, cent));
    if (escrever) $('preco').value = num(preco / 100, 2);
    comparar();
  }

  /* ---------- Postos no eixo de preço ---------- */
  function montar() {
    const tela = $('pontos'), w = tela.clientWidth, h = tela.clientHeight, p = cidade.postos.map((x) => x[0]), n = p.length;
    if (!w) return;
    // Preços muito fora da curva ficam na borda, para não espremer os outros
    const p10 = corte(p, 0.1), p90 = corte(p, 0.9), folga = Math.max(20, (p90 - p10) * 0.6);
    let a = Math.max(p[0], p10 - folga), b = Math.min(p[n - 1], p90 + folga);
    const faixa = b - a > 100 ? 10 : 5;                 // centavos por coluna
    a = Math.floor(a / faixa) * faixa; b = Math.floor(b / faixa) * faixa + faixa;
    while (b - a < 60) { a -= faixa; b += faixa; }
    const base = h - 46, esq = 0, dir = w, cols = (b - a) / faixa, larg = w / cols;
    const casa = (v) => Math.max(0, Math.min(cols - 1, Math.floor((v - a) / faixa)));
    const cheia = Array(cols).fill(0); for (const v of p) cheia[casa(v)]++;
    // Quantos círculos lado a lado em cada coluna, para que a pilha mais alta caiba
    let k = 1;
    while (Math.ceil(Math.max(...cheia) / k) * Math.min(24, (larg - 4) / k) > base - 38) k++;
    const passo = Math.min(24, (larg - 4) / k), raio = passo / 2 - 0.5, alto = Array(cols).fill(0), antes = bolas;
    bolas = p.map((v, i) => {
      const c = casa(v), n = alto[c]++, x = (c + 0.5) * larg + (n % k - (k - 1) / 2) * passo, y = base - passo / 2 - Math.floor(n / k) * passo, o = antes[i];
      return { v, i, x, y, r: raio, px: o ? o.px : x, py: o ? o.py : -20 - Math.random() * 60, pr: o ? o.pr : raio };
    });
    escala = { a, b, esq, dir, base, w, h };
    const abaixo = p.filter((v) => v < a).length, acima = p.filter((v) => v >= b).length, fora = abaixo + acima;
    const extremos = [abaixo && `o mais barato cobra ${reais(p[0])}`, acima && `o mais caro cobra ${reais(p[n - 1])}`].filter(Boolean).join(' e ');
    $('borda').textContent = fora ? `${fora === 1 ? 'Um posto com preço muito distante aparece' : `${fora} postos com preço muito distante aparecem`} na borda: ${extremos}.` : '';
    pintar();
  }
  const pintar = () => { quadro ||= requestAnimationFrame(desenhar); };
  function desenhar() {
    quadro = 0;
    if (!escala) return;
    const tela = $('pontos'), z = Math.min(devicePixelRatio || 1, 2), { a, b, esq, dir, base, w, h } = escala, c = tela.getContext('2d');
    if (tela.width !== Math.round(w * z) || tela.height !== Math.round(h * z)) { tela.width = Math.round(w * z); tela.height = Math.round(h * z); }
    c.setTransform(z, 0, 0, z, 0, 0); c.clearRect(0, 0, w, h);
    const s = getComputedStyle(document.documentElement), tinta = s.getPropertyValue('--ink').trim(), fraco = s.getPropertyValue('--muted').trim(), fio = s.getPropertyValue('--fio').trim();
    const X = (v) => esq + (v - a) / (b - a) * (dir - esq);
    c.strokeStyle = fio; c.lineWidth = 1; c.beginPath(); c.moveTo(0, base + 4); c.lineTo(w, base + 4); c.stroke();
    c.font = '500 13px "Inter Tight", sans-serif'; c.fillStyle = fraco; c.textAlign = 'center';
    const salto = [10, 20, 50, 100].find((x) => (b - a) / x * 62 <= w) || 100;
    for (let v = Math.ceil(a / salto) * salto; v <= b; v += salto) { const x = Math.max(16, Math.min(w - 16, X(v))); c.fillText(num(v / 100, 2), x, base + 23); }
    const x = Math.max(2, Math.min(w - 2, X(preco)));
    c.strokeStyle = '#cf2a15'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 26); c.lineTo(x, base + 4); c.stroke();
    c.fillStyle = s.getPropertyValue('--red-ink').trim(); c.font = '700 14px "Inter Tight", sans-serif'; const texto = `você, ${reais(preco)}`, m = c.measureText(texto).width / 2;
    c.fillText(texto, Math.max(m, Math.min(w - m, x)), 17);
    let vivo = false;
    for (const q of bolas) {
      const k = calmo ? 1 : 0.14 + 0.06 * (q.i * 37 % 10) / 10;
      q.px += (q.x - q.px) * k; q.py += (q.y - q.py) * k; q.pr += (q.r - q.pr) * k;
      if (Math.abs(q.x - q.px) + Math.abs(q.y - q.py) > 0.2) vivo = true;
      c.beginPath(); c.arc(q.px, q.py, Math.max(1, q.pr - 0.8), 0, 7); c.lineWidth = 1.5;
      if (q.v === preco) { c.fillStyle = c.strokeStyle = '#cf2a15'; c.fill(); } else { c.fillStyle = c.strokeStyle = tinta; if (q.v < preco) c.fill(); }
      c.stroke();
    }
    if (vivo) pintar();
  }
  function dica(e) {
    const caixa = $('pontos').getBoundingClientRect(), mx = e.clientX - caixa.left, my = e.clientY - caixa.top;
    let melhor = null, d = 18;
    for (const q of bolas) { const t = Math.hypot(q.px - mx, q.py - my); if (t < d) { d = t; melhor = q; } }
    $('dica').hidden = !melhor;
    if (!melhor) return;
    const [v, m, bairro, quando] = cidade.postos[melhor.i];
    $('dica').replaceChildren(novo('b', reais(v)), novo('br'), `${dados.marcas[m]}${bairro ? `, ${bairro}` : ''}`, novo('br'), `visto em ${data(quando)}`);
    const l = $('dica').offsetWidth;
    $('dica').style.left = `${Math.max(0, Math.min(caixa.width - l, melhor.px - l / 2))}px`;
    $('dica').style.top = `${melhor.py > 100 ? melhor.py - $('dica').offsetHeight - 14 : melhor.py + 16}px`;
  }

  /* ---------- Cidade ---------- */
  function abrir(c) {
    cidade = c;
    const p = c.postos.map((x) => x[0]), n = p.length;
    $('tMapa').textContent = `${c.nome}, ${n} postos`;
    $('resumo').textContent = `Cada círculo é um posto, agrupado pelo preço. O do meio da fila cobra ${reais(corte(p, 0.5))}.`;
    $('pontos').setAttribute('aria-label', `${c.nome}: preços de ${n} postos, de ${reais(p[0])} a ${reais(p[n - 1])}`);
    $('tBaratos').textContent = 'Os postos mais baratos';
    $('baratos').replaceChildren(...c.baratos.map(([nome, rua], i) => {
      const [v, m, bairro, quando] = c.postos[i], li = novo('li'), s = novo('span', nome);
      s.append(novo('small', `${rua}${bairro ? `, ${bairro}` : ''}. ${dados.marcas[m]}, visto em ${data(quando)}.`));
      li.append(novo('b', reais(v)), s); return li;
    }));
    $('etanol').textContent = c.etanol == null ? 'A pesquisa não tem etanol suficiente aqui para comparar.'
      : `Etanol: custa ${num(c.etanol * 100)}% do preço da gasolina na cidade. ${c.etanol <= 0.695 ? 'Pela regra dos 70%, costuma compensar.' : c.etanol < 0.705 ? 'Pela regra dos 70%, dá empate.' : 'Pela regra dos 70%, costuma não compensar.'} O consumo do seu carro pode mudar essa conta.`;
    $('dica').hidden = true;
    try { localStorage.setItem('gasolina', `${c.uf}|${c.nome}`); } catch {}
    preco = corte(p, 0.5); montar(); digitar(preco);
  }
  function listar(uf, nome) {
    const lista = dados.cidades.filter((c) => c.uf === uf).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    $('uf').value = uf;
    $('cidade').replaceChildren(...lista.map((c) => novo('option', c.nome)));
    const c = lista.find((x) => x.nome === nome) || lista.reduce((a, b) => (b.postos.length > a.postos.length ? b : a));
    $('cidade').value = c.nome; abrir(c);
  }

  /* ---------- Medidas ---------- */
  const bolinhas = (id, n, total, rotulo) => { $(id).setAttribute('aria-label', rotulo); $(id).replaceChildren(...Array.from({ length: total }, (_, i) => { const e = novo('i'); if (i < n) e.className = 'on'; return e; })); };
  function medidas(m) {
    const nomes = { 'SAO PAULO': 'São Paulo', GOIANIA: 'Goiânia', 'RIO DE JANEIRO': 'Rio de Janeiro', 'BELO HORIZONTE': 'Belo Horizonte', FORTALEZA: 'Fortaleza', CURITIBA: 'Curitiba' };
    const l = m.dispersao.filter((x) => nomes[x.cidade]), maior = l[0].distancia, cwb = l.find((x) => x.cidade === 'CURITIBA'), sp = l.find((x) => x.cidade === 'SAO PAULO');
    $('mCidade').textContent = `Em ${nomes[sp.cidade]}, um posto barato e um caro ficam a R$ ${num(sp.distancia, 2)} de distância, então pesquisar vale muito. Em Curitiba, ${num(cwb.fracao_mais_comum * 100)}% dos postos cobravam exatamente R$ ${num(cwb.preco_mais_comum, 2)}. As barras vão do posto mais caro que 10% dos outros até o mais caro que 90%.`;
    $('gCidades').replaceChildren(...l.map((x) => { const d = novo('div'), s = novo('span'), i = novo('i'); i.style.width = `${x.distancia / maior * 100}%`; s.append(i); d.append(novo('span', nomes[x.cidade]), s, novo('b', `R$ ${num(x.distancia, 2)}`)); return d; }));
    const b = m.bandeira;
    $('mBandeira').textContent = `Comparei cidade por cidade. Os postos de bandeira branca, sem marca de distribuidora, foram mais baratos que os das três maiores marcas em ${b.branca_mais_barata} de ${b.cidades} cidades. A diferença típica foi de ${num(b.mediana * 100)} centavos por litro. Cada círculo é uma cidade.`;
    bolinhas('gBandeira', b.branca_mais_barata, b.cidades, `Bandeira branca mais barata em ${b.branca_mais_barata} de ${b.cidades} cidades`);
    const p = m.persistencia, c = Math.round(p.caros_continuam * 100);
    $('mPosto').textContent = `Posto caro costuma continuar caro. Dos ${p.caros} que em junho cobravam pelo menos 10 centavos acima do meio da fila da cidade, ${c}% ainda estavam acima dele em dezembro. Entre todos os postos, são ${num(p.todos_acima * 100)}%. Quem acha um barato pode voltar: ${num(p.baratos_continuam * 100)}% dos baratos seguiram abaixo.`;
    bolinhas('gPosto', c, 100, `${c} de cada 100 postos caros continuaram caros`);
  }

  /* ---------- Início ---------- */
  fetch('postos.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    dados = d;
    $('periodo').textContent = `Os preços desta página foram coletados de ${data(d.de)} a ${data(d.ate)}.`;
    $('uf').replaceChildren(...[...new Set(d.cidades.map((c) => c.uf))].map((u) => novo('option', u)));
    let [uf, nome] = ['SP', 'São Paulo'];
    try { const g = (localStorage.getItem('gasolina') || '').split('|'); if (d.cidades.some((c) => c.uf === g[0])) [uf, nome] = g; } catch {}
    listar(uf, nome);
    $('uf').addEventListener('change', (e) => listar(e.target.value));
    $('cidade').addEventListener('change', (e) => abrir(d.cidades.find((c) => c.uf === $('uf').value && c.nome === e.target.value)));
    $('menos').addEventListener('click', () => digitar(preco - 5));
    $('mais').addEventListener('click', () => digitar(preco + 5));
    $('preco').addEventListener('focus', (e) => e.target.select());
    $('preco').addEventListener('input', (e) => {
      const so = e.target.value.replace(/\D/g, '').slice(0, 3);      // 629, 6,29 e 6.29 valem o mesmo
      if (so.length === 3) digitar(+so);
    });
    $('preco').addEventListener('blur', () => digitar(preco));
    $('litros').addEventListener('input', comparar);
    $('pontos').addEventListener('pointermove', dica); $('pontos').addEventListener('pointerdown', dica);
    $('pontos').addEventListener('pointerleave', () => { $('dica').hidden = true; });
    new ResizeObserver(() => { if (escala && $('pontos').clientWidth !== escala.w) montar(); }).observe($('pontos'));
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pintar);
    document.fonts?.ready.then(pintar);
  }).catch((e) => { console.error(e); $('veredito').textContent = 'Os preços não carregaram.'; $('frase').textContent = 'Recarregue a página para tentar de novo.'; });
  fetch('medidas.json').then((r) => r.json()).then(medidas).catch(() => { $('motivos').hidden = true; });
})();
