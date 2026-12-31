// Seção Projetos: cada projeto é uma pergunta, e a resposta se forma com círculos num palco.
//
// Os números vêm de dados/vitrine.json (gerado por scripts/atualizar_vitrine.py). O texto fixo de cada
// projeto fica no index.html, em <article class="pq-item" id="projeto-...">; aqui ficam só o desenho
// e as frases que dependem dos dados, em português e inglês. Sem JavaScript, ou se os dados não
// carregarem, a seção mostra os artigos um embaixo do outro.
(() => {
  const raiz = document.querySelector('.perguntas');
  if (!raiz) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = () => !!window.idioma && window.idioma() === 'en';
  const L = (pt, ing) => (en() ? ing : pt);
  const num = (v, d = 0) => v.toLocaleString(en() ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const MES = [['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']];
  const mesAno = (s) => { const [a, m] = s.split('-').map(Number); return en() ? `${MES[1][m - 1]} ${a}` : `${MES[0][m - 1]}/${a}`; };

  /* ---------- Formações: devolvem os círculos {x, y, r, on} e os rótulos {t, x, y} ---------- */

  // n círculos na maior grade que cabe no palco; `inteira` só aceita linhas completas
  const grade = (n, W, H, cheio, maximo = 34, inteira = false) => {
    let col = 1, passo = 0;
    for (let k = 1; k <= n; k++) {
      if (inteira && n % k) continue;
      const p = Math.min(W / k, H / Math.ceil(n / k), maximo);
      if (p > passo) { passo = p; col = k; }
    }
    const x0 = (W - col * passo) / 2, y0 = (H - Math.ceil(n / col) * passo) / 2;
    return Array.from({ length: n }, (_, i) => ({
      x: x0 + (i % col + 0.5) * passo, y: y0 + (Math.floor(i / col) + 0.5) * passo, r: passo * 0.39, on: cheio(i),
    }));
  };
  const cem = (n) => (W, H) => ({ pts: grade(100, W, H, (i) => i < n, 34, true) });

  // tempo de quebra de senha, em palavras (PT/EN), a partir de segundos
  const tempoSenha = (seg) => {
    if (seg < 1) return L('menos de 1 segundo', 'under 1 second');
    const u = [[1, 'segundo', 'segundos', 'second', 'seconds'], [60, 'minuto', 'minutos', 'minute', 'minutes'], [3600, 'hora', 'horas', 'hour', 'hours'], [86400, 'dia', 'dias', 'day', 'days'], [31557600, 'ano', 'anos', 'year', 'years'], [3155760000, 'século', 'séculos', 'century', 'centuries'], [3.155760e16, 'bilhão de anos', 'bilhões de anos', 'billion years', 'billion years']];
    let i = 0;
    while (i < u.length - 1 && seg >= u[i + 1][0]) i++;
    const v = Math.round(seg / u[i][0]);
    const pt = `${num(v)} ${v < 2 ? u[i][1] : u[i][2]}`, ing = `${num(v)} ${v < 2 ? u[i][3] : u[i][4]}`;
    return L(pt, ing);
  };

  // uma faixa por item; cada círculo vale `unidade`
  const faixas = (itens, sel, unidade) => (W, H) => {
    const pts = [], txt = [], alt = H / itens.length;
    const maior = Math.ceil(Math.max(...itens.map((x) => x.v)) / unidade);
    const lin = Math.max(1, Math.round(Math.sqrt(maior * (alt - 26) / W)));
    const passo = Math.min(W / Math.ceil(maior / lin), (alt - 24) / lin);
    itens.forEach((x, j) => {
      txt.push({ t: x.nome, x: 0, y: j * alt + 13, forte: j === sel });
      for (let i = 0; i < Math.round(x.v / unidade); i++) {
        pts.push({ x: (Math.floor(i / lin) + 0.5) * passo, y: j * alt + 22 + (i % lin + 0.5) * passo, r: passo * 0.4, on: j === sel });
      }
    });
    return { pts, txt };
  };

  /* ---------- Projetos ----------
     legenda()  o que cada círculo representa
     opcoes()   rótulos dos botões   OU   faixa { rotulo(i), min, max } para um controle deslizante
     de, ate    opção em que a animação começa e opção em que ela para
     ver(i)     { n: número grande, s: frase, d: formação } */
  const PROJETOS = {
    rede: (d) => {
      const frases = [
        ['de acerto sem camada escondida. Uma linha reta não cerca nada: é cara ou coroa.', 'correct with no hidden layer. A straight line cannot enclose anything: it is a coin toss.'],
        ['de acerto com um neurônio. A rede separa só um lado do círculo.', 'correct with one neuron. The network only cuts off one side of the circle.'],
        ['de acerto com dois neurônios. Ainda sobra um lado aberto.', 'correct with two neurons. One side is still open.'],
        ['de acerto com três neurônios. Três linhas já fecham o círculo.', 'correct with three neurons. Three lines are enough to close the circle.'],
        ['de acerto com quatro neurônios. O quarto quase não muda nada.', 'correct with four neurons. The fourth barely changes anything.'],
      ];
      return {
        legenda: () => L('100 círculos representam pontos que a rede nunca viu. Cheio: ela disse se estava dentro ou fora do círculo e acertou.', '100 circles stand for points the network never saw. Filled: it said inside or outside the circle and got it right.'),
        opcoes: () => d.map((x) => (x.neuronios ? String(x.neuronios) : L('Nenhum neurônio', 'No neurons'))),
        de: 0, ate: Math.max(0, d.findIndex((x) => x.neuronios === 3)),
        ver: (i) => { const n = Math.round(d[i].acerto * 100); return { n: `${n}%`, s: L(...frases[d[i].neuronios]), d: cem(n) }; },
      };
    },

    gasolina: (d) => {
      const todos = d.flatMap((x) => x.precos).sort((a, b) => a - b), faixa = 10;
      const a = Math.floor(todos[Math.floor(todos.length * 0.01)] / faixa) * faixa, cols = Math.ceil((todos[Math.floor(todos.length * 0.985)] + 1 - a) / faixa);
      const reais = (c) => L(`R$ ${num(c / 100, 2)}`, `R$${num(c / 100, 2)}`);
      return {
        legenda: () => L('Cada círculo é um posto, do mais barato, à esquerda, ao mais caro. Cheio: cobra mais que o do meio da fila.', 'Each circle is a gas station, cheapest on the left. Filled: it charges more than the middle one.'),
        opcoes: () => d.map((x) => x.cidade),
        de: d.length - 1, ate: 0,
        ver: (i) => ({
          n: reais(d[i].distancia),
          s: L(`por litro separam um posto barato de um caro ${d[i].cidade === 'Rio de Janeiro' ? 'no' : 'em'} ${d[i].cidade}.`, `per liter separate a cheap station from an expensive one in ${d[i].cidade}.`),
          d: (W, H) => {
            const p = d[i].precos, meio = p[Math.floor(p.length / 2)], larg = W / cols, alto = Array(cols).fill(0), cheia = Array(cols).fill(0);
            const casa = (v) => Math.max(0, Math.min(cols - 1, Math.floor((v - a) / faixa)));
            p.forEach((v) => { cheia[casa(v)]++; });
            let k = 1;
            while (Math.ceil(Math.max(...cheia) / k) * Math.min(20, (larg - 3) / k) > H - 34) k++;
            const passo = Math.min(20, (larg - 3) / k);
            return {
              pts: p.map((v) => { const c = casa(v), n = alto[c]++; return { x: (c + 0.5) * larg + (n % k - (k - 1) / 2) * passo, y: H - 28 - (Math.floor(n / k) + 0.5) * passo, r: passo * 0.42, on: v > meio }; }),
              txt: [{ t: reais(a), x: 0, y: H - 6 }, { t: reais(a + cols * faixa), x: W, y: H - 6, lado: 'right' }],
            };
          },
        }),
      };
    },

    testeab: (d) => ({
      legenda: () => L('Cada círculo é um teste entre dois botões iguais. Cheio: apontou um vencedor que não existe.', 'Each circle is a test between two identical buttons. Filled: it named a winner that does not exist.'),
      opcoes: () => d.map((x) => (x.olhadas === 1 ? L('Olhar 1 vez', 'Look once') : L(`${x.olhadas} vezes`, `${x.olhadas} times`))),
      de: 0, ate: d.length - 1,
      ver: (i) => {
        const n = Math.round(d[i].falso * 100);
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: d[i].olhadas === 1 ? L('testes se enganam quando se olha o resultado só no fim.', 'tests get it wrong when you only look at the end.')
            : L(`testes se enganam para quem olha ${d[i].olhadas} vezes e para na primeira vitória.`, `tests get it wrong if you look ${d[i].olhadas} times and stop at the first win.`),
        };
      },
    }),

    streaming: (d) => ({
      legenda: () => L('100 filmes de quem aceita sempre a primeira sugestão. Cheio: repete alguém do elenco, da direção, do roteiro ou a série.', '100 movies seen by someone who always takes the first suggestion. Filled: a returning actor, director, writer or series.'),
      opcoes: () => [L('Sem surpresa', 'No surprise'), L('Pouca', 'A little'), L('Média', 'Some'), L('Muita', 'A lot')].slice(0, d.length),
      de: d.length - 1, ate: 0,
      ver: (i) => {
        const n = Math.round(d[i].repete * 100);
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: i === 0 ? L('sugestões trazem de volta alguém que você já viu. É assim que a bolha se fecha.', 'suggestions bring back someone you have already seen. That is how the bubble closes.')
            : i === d.length - 1 ? L('quando o sistema é obrigado a variar. Em troca, ele se afasta do que você disse gostar.', 'when the system is forced to vary. But it strays further from what you said you like.')
              : L('quando o sistema é empurrado a variar.', 'when the system is nudged to vary.'),
        };
      },
    }),

    brasil: (d) => ({
      legenda: () => L('100 brasileiros. Cheio: mora na região escolhida.', '100 Brazilians. Filled: lives in the chosen region.'),
      opcoes: () => [L('Norte', 'North'), L('Nordeste', 'Northeast'), L('Sudeste', 'Southeast'), L('Sul', 'South'), L('Centro-Oeste', 'Center-West')],
      de: 2, ate: 0,
      ver: (i) => {
        const n = d[i].gente, a = Math.round(d[i].area * 100);
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: L(`moram nesta região, que ocupa ${a}% do território do país.`, `live in this region, which covers ${a}% of the country.`),
        };
      },
    }),

    enganar: (d) => ({
      legenda: () => L('100 tentativas de enganar a IA, com 10 fotos. Cheio: a resposta dela mudou.', '100 attempts to fool the AI, with 10 photos. Filled: its answer changed.'),
      opcoes: () => [L('Mudança ao acaso', 'Random change'), ...d.map((x) => L(`Até ${x.maximo} de 255`, `Up to ${x.maximo} of 255`))],
      de: 0, ate: d.length,
      ver: (i) => {
        const x = i ? d[i - 1] : d.at(-1), n = i ? x.enganou : x.acaso;
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: i ? L('vezes a IA viu exatamente o que eu escolhi, com as cores mudando só isso.', 'times the AI saw exactly what I chose, with colors changing only that much.')
            : L('trocaram de resposta quando as cores mudaram ao acaso. Mexer sem direção quase não engana.', 'changed their answer when colors shifted at random. Without a direction, it barely fools the AI.'),
        };
      },
    }),

    som: (d) => ({
      legenda: () => L('100 círculos são os pontos de uma foto tocada como som. Cheio: chegou com a cor certa.', '100 circles are the dots of a photo played as sound. Filled: arrived with the right color.'),
      faixa: { rotulo: (i) => L(`Barulho na sala: ${num(d[i].ruido * 100)}% da força do som`, `Noise in the room: ${num(d[i].ruido * 100)}% of the sound’s power`), min: 0, max: d.length - 1 },
      de: d.length - 1, ate: Math.max(0, d.findIndex((x) => x.ruido === 0.1)),
      ver: (i) => {
        const n = Math.round(d[i].certos * 100);
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: n === 0 ? L('chegam. O barulho é tanto que nem o começo da foto é encontrado.', 'arrive. The noise is so loud that not even the start of the photo is found.')
            : n < 60 ? L('chegam com a cor certa. A imagem fica manchada, mas ainda dá para reconhecer.', 'arrive with the right color. The image gets speckled, but you can still recognize it.')
              : L('chegam com a cor certa, em 37 segundos de chiado.', 'arrive with the right color, in 37 seconds of chirping.'),
        };
      },
    }),

    rota: (d) => ({
      legenda: () => L('Cada círculo vale 100 km de viagem. Os cheios são as 27 capitais.', 'Each circle is 100 km of travel. The filled ones are the 27 state capitals.'),
      opcoes: () => [L('Ordem sorteada', 'Random order'), L('Sempre a mais perto', 'Always the nearest'), L('Menor possível', 'Shortest possible')],
      de: 0, ate: 2,
      ver: (i) => ({
        n: `${num(d.viagens[i].km)} km`,
        s: [L('para passar por todas em uma ordem qualquer.', 'to visit them all in any old order.'),
          L('indo sempre para a capital mais próxima. Parece esperto, mas sobra um salto longo no fim.', 'by always going to the nearest capital. It looks smart, but leaves long jumps for the end.'),
          L('é o menor caminho que existe, com a volta ao começo.', 'is the shortest path there is, including the trip back.')][i],
        d: (W, H) => {
          const lon = d.capitais.map((c) => c[0]), lat = d.capitais.map((c) => c[1]), a = Math.min(...lon), b = Math.max(...lat);
          const e = Math.min((W - 24) / (Math.max(...lon) - a), (H - 24) / (b - Math.min(...lat))), x0 = (W - (Math.max(...lon) - a) * e) / 2;
          const P = d.capitais.map((c) => [x0 + (c[0] - a) * e, 12 + (b - c[1]) * e]), o = d.viagens[i].ordem, pts = [], passo = e * 100 / 111.2;
          let sobra = passo / 2;
          o.forEach((c, j) => {
            const p = P[c], q = P[o[(j + 1) % o.length]], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
            for (; sobra < l; sobra += passo) pts.push({ x: p[0] + (q[0] - p[0]) * sobra / l, y: p[1] + (q[1] - p[1]) * sobra / l, r: passo * 0.36, on: false });
            sobra -= l;
          });
          P.forEach((p) => pts.push({ x: p[0], y: p[1], r: Math.max(5, passo * 0.75), on: true }));
          return { pts };
        },
      }),
    }),

    cores: (d) => ({
      legenda: () => L('100 círculos são toda a variação de cor de uma pintura. Cheio: a parte que sobrevive com poucas cores.', '100 circles are all the color variation in a painting. Filled: the part that survives with few colors.'),
      opcoes: () => d.map((x) => L(`${x.k} cores`, `${x.k} colors`)),
      de: 0, ate: Math.max(0, d.findIndex((x) => x.k === 8)),
      ver: (i) => {
        const n = Math.round(d[i].guarda * 100);
        return { n: `${n}%`, d: cem(n), s: L(`da variação de cor cabe em ${d[i].k} cores, em média, nas quatro pinturas do teste.`, `of the color variation fits in ${d[i].k} colors, on average, in the four paintings I tested.`) };
      },
    }),

    boato: (d) => ({
      legenda: () => L('100 moradores de uma cidade simulada. Cheio: acreditou no boato.', '100 residents of a simulated town. Filled: believed the rumor.'),
      faixa: { rotulo: (i) => L(`Chance de cada um repassar: ${d[i].chance}%`, `Chance of each person passing it on: ${d[i].chance}%`), min: 0, max: d.length - 1 },
      de: 0, ate: Math.max(0, d.findIndex((x) => x.chance === 30)),
      ver: (i) => {
        const n = Math.round(d[i].alcance * 100);
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: d[i].chance <= 15 ? L('em média. Com pouca chance, o boato morre quase onde nasceu.', 'on average. With a low chance, the rumor dies almost where it started.')
            : L('em média. Passou do ponto de virada, e cada ponto a mais espalha muito mais.', 'on average. Past the tipping point, each extra point spreads it much further.'),
        };
      },
    }),

    voos: (d) => ({
      legenda: () => L('Cada círculo é um voo. Cheio: chegou com mais de 15 minutos de atraso.', 'Each circle is a flight. Filled: it arrived more than 15 minutes late.'),
      faixa: { rotulo: (i) => L(`Risco previsto pelo modelo: faixa ${i + 1} de ${d.length}`, `Risk predicted by the model: band ${i + 1} of ${d.length}`), min: 0, max: d.length - 1 },
      de: 0, ate: d.length - 1,
      ver: (i) => {
        const n = Math.round(d[i].taxa * 100), vezes = num(Math.round(d[i].taxa / d[0].taxa));
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: i === d.length - 1
            ? L(`Na faixa de maior risco, o atraso é cerca de ${vezes} vezes o da menor.`, `In the highest-risk band, delays are about ${vezes} times those of the lowest.`)
            : L('voos desta faixa atrasaram de fato, em meses que o modelo nunca viu.', 'flights in this band were actually late, in months the model had never seen.'),
        };
      },
    }),

    comex: (d, u) => ({
      legenda: () => L(`Um círculo por ano, de ${d[0].ano} a ${d[d.length - 1].ano}. Quanto mais alto, maior o valor exportado.`, `One circle per year, from ${d[0].ano} to ${d[d.length - 1].ano}. The higher it is, the larger the exports.`),
      faixa: { rotulo: (i) => L('Ano: ', 'Year: ') + d[i].ano, min: 0, max: d.length - 1 },
      de: 0, ate: d.length - 1,
      ver: (i) => {
        const x = d[i];
        return {
          n: L(`US$ ${num(x.exportacao_bi)} bi`, `US$${num(x.exportacao_bi)}B`),
          s: x.tipo === 'projetado' ? L(`é a projeção para ${x.ano}. O erro no teste de quatro anos à frente foi de 27%.`, `is the forecast for ${x.ano}. The error on the four-years-ahead test was 27%.`)
            : x.tipo === 'parcial' ? L(`é o valor para ${x.ano}, ano ainda parcial, com dados até ${mesAno(u.comex.ate)}.`, `is the figure for ${x.ano}, a partial year with data through ${mesAno(u.comex.ate)}.`)
              : L(`exportados em ${x.ano}.`, `exported in ${x.ano}.`),
          d: (W, H) => {
            const passo = W / d.length, teto = Math.max(...d.map((y) => y.exportacao_bi)) * 1.03;
            return {
              pts: d.map((y, j) => ({ x: (j + 0.5) * passo, y: H - 30 - (y.exportacao_bi / teto) * (H - 50), r: Math.min(passo * 0.44, 11) * (j === i ? 1.35 : 1), on: j <= i })),
              txt: [{ t: String(d[0].ano), x: 0, y: H - 4 }, { t: String(d[d.length - 1].ano), x: W, y: H - 4, lado: 'right' }],
            };
          },
        };
      },
    }),

    aeroportos: (d, u) => ({
      legenda: () => L(`Cada círculo vale cerca de US$ 1 bilhão exportado, de ${mesAno(u.aeroportos.inicio)} a ${mesAno(u.aeroportos.ate)}.`, `Each circle is about US$1 billion exported, from ${mesAno(u.aeroportos.inicio)} to ${mesAno(u.aeroportos.ate)}.`),
      opcoes: () => d.map((x) => x.aeroporto),
      de: d.length - 1, ate: 0,
      ver: (i) => ({
        n: L(`US$ ${num(d[i].fob_bi, 1)} bi`, `US$${num(d[i].fob_bi, 1)}B`),
        s: L(`saíram por ${d[i].aeroporto}.`, `left through ${d[i].aeroporto}.`),
        d: faixas(d.map((x) => ({ nome: x.aeroporto, v: x.fob_bi })), i, 1),
      }),
    }),

    revoada: (d) => {
      const nomes = { 'não detectada': ['não detectada', 'not detected'], kite: ['pipa (kite)', 'kite'], airplane: ['avião', 'airplane'], bird: ['ave (bird)', 'bird'] };
      const frases = {
        'não detectada': ['aves o detector nem enxergou.', 'birds the detector did not see at all.'],
        kite: ['aves viraram pipa para o detector.', 'birds were taken for kites.'],
        airplane: ['aves viraram avião para o detector.', 'birds were taken for airplanes.'],
        bird: ['foi quantas o detector reconheceu como ave. Não chega a encher um círculo.', 'is how many the detector recognized as a bird. Not enough to fill one circle.'],
      };
      return {
        legenda: () => L('100 círculos representam 2.462 aves de papel do jogo. Cheio: a resposta escolhida.', '100 circles stand for the 2,462 paper birds in the game. Filled: the selected answer.'),
        opcoes: () => d.map((x) => (nomes[x.classe] ? L(...nomes[x.classe]) : x.classe)),
        de: 0, ate: Math.max(0, d.findIndex((x) => x.classe === 'kite')),
        ver: (i) => ({ n: num(d[i].n), s: frases[d[i].classe] ? L(...frases[d[i].classe]) : d[i].classe, d: cem(Math.round(d[i].fracao * 100)) }),
      };
    },

    geneticos: (d) => {
      const nome = (x) => (window.t ? window.t(x.metodo) : x.metodo);
      const frases = {
        'Algoritmo genético': ['até onde chegou o melhor carro da evolução, na média de cinco rodadas.', 'is how far the best evolved car got, averaged over five runs.'],
        'Busca aleatória': ['só sorteando carros. A evolução ganha, mas por pouco.', 'just by drawing random cars. Evolution wins, but not by much.'],
        'Hill climbing': ['melhorando um único carro aos poucos.', 'by improving a single car little by little.'],
      };
      return {
        legenda: () => L('Cada círculo são 5 metros sem capotar. Todos os métodos tiveram 1.200 tentativas.', 'Each circle is 5 meters without flipping. Every method had 1,200 attempts.'),
        opcoes: () => d.map(nome),
        de: d.length - 1, ate: 0,
        ver: (i) => ({ n: `${num(d[i].valor)} m`, s: frases[d[i].metodo] ? L(...frases[d[i].metodo]) : nome(d[i]), d: faixas(d.map((x) => ({ nome: nome(x), v: x.valor })), i, 5) }),
      };
    },

    llm: (d) => ({
      legenda: () => L('Um texto que em inglês gasta 100 tokens. Cada círculo é um token do mesmo texto em português.', 'A text that takes 100 tokens in English. Each circle is a token of the same text in Portuguese.'),
      opcoes: () => d.map((x) => (window.t ? window.t(x.tokenizador) : x.tokenizador)),
      de: d.length - 1, ate: 0,
      ver: (i) => {
        const n = Math.round(d[i].razao * 100);
        return {
          n: `${n} tokens`,
          s: n > 100 ? L(`em português. Os vazados são os ${n - 100} que o inglês não gastaria.`, `in Portuguese. The hollow ones are the ${n - 100} that English would not need.`)
            : L('em português. Um modelo treinado na língua gasta menos.', 'in Portuguese. A model trained on the language needs fewer.'),
          d: (W, H) => ({ pts: grade(n, W, H, (j) => j < 100, 26) }),
        };
      },
    }),

    rag: (d) => {
      const textos = {
        'Sem RAG': [['Sem consulta', 'No lookup'], ['de acerto. É o modelo respondendo só de memória.', 'correct. This is the model answering from memory alone.']],
        'RAG · BM25': [['Busca por palavra', 'Keyword search'], ['de acerto com busca por palavras exatas.', 'correct with exact keyword search.']],
        'RAG · densa': [['Busca por sentido', 'Semantic search'], ['de acerto com busca por significado.', 'correct with search by meaning.']],
        'RAG · híbrida': [['As duas juntas', 'Both together'], ['de acerto depois de ler os trechos encontrados. O modelo é o mesmo.', 'correct after reading the passages it found. The model is the same.']],
        'Oráculo': [['Trecho certo', 'Right passage'], ['de acerto quando recebe o trecho certo. É o teto deste modelo.', "correct when handed the right passage. That is this model's ceiling."]],
      };
      return {
        legenda: () => L('100 círculos representam as perguntas que os documentos respondem. Cheio: acerto.', '100 circles stand for the questions the documents can answer. Filled: correct.'),
        opcoes: () => d.map((x) => (textos[x.condicao] ? L(...textos[x.condicao][0]) : x.condicao)),
        de: 0, ate: Math.max(0, d.findIndex((x) => x.destaque)),
        ver: (i) => { const n = Math.round(d[i].acerto * 100); return { n: `${n}%`, s: textos[d[i].condicao] ? L(...textos[d[i].condicao][1]) : '', d: cem(n) }; },
      };
    },

    maestro: (d) => ({
      legenda: () => L('100 círculos são as batidas de uma música. Cheio: a câmera percebeu a batida no tempo certo.', '100 circles are the beats of a piece of music. Filled: the camera caught the beat on time.'),
      opcoes: () => d.map((x) => L(`${x.quadros} quadros por segundo`, `${x.quadros} frames per second`)),
      de: 0, ate: d.length - 1,
      ver: (i) => {
        const n = d[i].certas;
        return {
          n: L(`${n} em 100`, `${n} in 100`), d: cem(n),
          s: n >= 100 ? L('batidas pegas. Nessa taxa a câmera acompanha a mão sem perder o compasso.', 'beats caught. At this rate the camera follows your hand without missing the beat.')
            : n < 50 ? L('batidas pegas. Poucos quadros por segundo e a mão some entre uma leitura e outra.', 'beats caught. With few frames per second, the hand slips by between readings.')
              : L('batidas pegas. Melhora rápido com mais quadros por segundo.', 'beats caught. It improves fast with more frames per second.'),
        };
      },
    }),

    senha: (d) => ({
      legenda: () => L('100 círculos medem a força de uma senha: quanto mais cheios, mais tempo ela aguenta.', 'The 100 circles measure a password’s strength: the more are filled, the longer it lasts.'),
      opcoes: () => d.map((x) => L(`${x.L} letras minúsculas`, `${x.L} lowercase letters`)),
      de: 0, ate: d.length - 1,
      ver: (i) => ({
        n: tempoSenha(d[i].seg), d: cem(d[i].forca),
        s: L('é quanto uma placa de vídeo levaria para quebrar essa senha, testando bilhões por segundo.', 'is how long a graphics card would take to crack this password, trying billions per second.'),
      }),
    }),

    qr: (d) => ({
      legenda: () => L('100 círculos são a área de um QR code. Cheio: dá para estragar e ele ainda lê.', '100 circles are the area of a QR code. Filled: you can ruin that much and it still reads.'),
      opcoes: () => d.map((x) => L(`Correção nível ${x.nivel}`, `Error correction level ${x.nivel}`)),
      de: 0, ate: d.length - 1,
      ver: (i) => {
        const n = d[i].aguenta;
        return {
          n: L(`${n}% da área`, `${n}% of the area`), d: cem(n),
          s: n === 0 ? L('é o que esse nível aguenta de mancha contígua sem deixar de ler na maioria das posições.', 'is how much of a solid blot this level takes while still reading in most positions.')
            : L('de mancha contígua esse nível aguenta sem deixar de ler na maioria das posições.', 'of a solid blot this level takes while still reading in most positions.'),
        };
      },
    }),
  };

  /* ---------- Palco: anima os círculos de uma formação para a outra ---------- */
  const $ = (s) => raiz.querySelector(s);
  const tela = $('canvas'), cx = tela.getContext('2d');
  let W = 0, H = 0, atuais = [], alvo = [], rotulos = [], quadro = 0, px = -999, py = -999;

  const passo = () => {
    quadro = 0;
    let vivo = false;
    cx.clearRect(0, 0, W, H);
    atuais.forEach((c, i) => {
      const a = alvo[i] || { x: c.x, y: H + 30, r: 0, on: c.f > 0.5 };
      let ax = a.x, ay = a.y;
      const dx = ax - px, dy = ay - py, dist = Math.hypot(dx, dy);
      if (!calmo && dist > 0 && dist < 46) { const e = (46 - dist) * 0.35 / dist; ax += dx * e; ay += dy * e; }
      const k = calmo ? 1 : 0.09 + 0.08 * ((i * 37 % 100) / 100);
      const f = a.on ? 1 : 0;
      c.x += (ax - c.x) * k; c.y += (ay - c.y) * k; c.r += (a.r - c.r) * k; c.f += (f - c.f) * k;
      if (Math.abs(ax - c.x) + Math.abs(ay - c.y) + Math.abs(a.r - c.r) + Math.abs(f - c.f) > 0.05) vivo = true;
      if (c.r < 0.2) return;
      cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, 7);
      cx.fillStyle = `rgba(255,250,240,${0.12 + 0.88 * c.f})`; cx.fill();
      cx.strokeStyle = 'rgba(255,250,240,.6)'; cx.stroke();
    });
    cx.fillStyle = '#fffaf0';
    for (const t of rotulos) {
      cx.font = `${t.forte ? 700 : 500} 13px "Inter Tight", sans-serif`;
      cx.textAlign = t.lado || 'left';
      cx.fillText(t.t, t.x, t.y);
    }
    if (vivo) anda(); else atuais.length = Math.min(atuais.length, alvo.length);
  };
  const anda = () => { quadro ||= requestAnimationFrame(passo); };

  let projeto = null, opcao = 0, espera = 0, visivel = false;
  const formar = () => {
    if (!W || !projeto) return;
    const r = projeto.ver(opcao).d(W, H);
    alvo = r.pts; rotulos = r.txt || [];
    while (atuais.length < alvo.length) { const a = alvo[atuais.length]; atuais.push({ x: a.x, y: -20 - Math.random() * 60, r: a.r, f: 0 }); }
    anda();
  };
  const escolher = (i) => {
    opcao = i;
    const r = projeto.ver(i);
    $('.pq-res b').textContent = r.n;
    $('.pq-res p').textContent = r.s;
    tela.setAttribute('aria-label', `${r.n} ${r.s}`);
    if (projeto.faixa) { $('.pq-ctl input').value = i; $('.pq-ctl span').textContent = projeto.faixa.rotulo(i); $('.pq-ctl input').setAttribute('aria-valuetext', projeto.faixa.rotulo(i)); }
    else raiz.querySelectorAll('.pq-ctl button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    formar();
  };
  const controles = () => {
    const ctl = $('.pq-ctl');
    ctl.replaceChildren();
    $('.pq-leg').textContent = projeto.legenda();
    if (projeto.faixa) {
      const l = document.createElement('label'), n = document.createElement('input');
      Object.assign(n, { type: 'range', min: projeto.faixa.min, max: projeto.faixa.max, step: 1 });
      n.addEventListener('input', () => { clearTimeout(espera); escolher(Number(n.value)); });
      l.append(document.createElement('span'), n);
      ctl.append(l);
    } else {
      projeto.opcoes().forEach((nome, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = nome;
        b.addEventListener('click', () => { clearTimeout(espera); escolher(i); });
        ctl.append(b);
      });
    }
  };
  // Mostra o ponto de partida e, com o palco na tela, vai até a resposta
  const contar = () => {
    clearTimeout(espera);
    if (visivel && !calmo) espera = setTimeout(() => escolher(projeto.ate), 1500);
  };

  /* ---------- Lista de perguntas ---------- */
  const botoes = [...raiz.querySelectorAll('.pq-lista button')];
  const itens = [...raiz.querySelectorAll('.pq-item')];

  fetch('/dados/vitrine.json', { cache: 'no-cache' }).then((r) => r.json()).then((dados) => {
    const u = dados.atualizacao;
    const abrir = (chave) => {
      botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.projeto === chave)));
      itens.forEach((a) => a.classList.toggle('ativo', a.dataset.projeto === chave));
      const b = botoes.find((x) => x.dataset.projeto === chave), lista = b.parentElement;
      lista.scrollLeft = b.offsetLeft - lista.offsetLeft - 16;   // no celular a lista rola de lado
      projeto = PROJETOS[chave](dados[chave], u);
      controles();
      escolher(calmo ? projeto.ate : projeto.de);
      contar();
    };
    const selos = () => {
      for (const k of ['gasolina', 'voos', 'comex', 'aeroportos']) {
        const e = raiz.querySelector(`.auto[data-auto="${k}"]`);
        if (e && u[k]) e.textContent = L('Atualização automática toda semana · dados até ', 'Updated automatically every week · data through ') + mesAno(u[k].ate);
      }
    };
    // #projeto-voos etc.: usado pelo menu e por links de fora
    const peloEndereco = () => {
      const a = itens.find((x) => '#' + x.id === location.hash);
      if (!a) return false;
      abrir(a.dataset.projeto);
      raiz.scrollIntoView();
      return true;
    };

    raiz.classList.add('viva');
    selos();
    botoes.forEach((b) => b.addEventListener('click', () => abrir(b.dataset.projeto)));
    document.querySelectorAll('a[href^="#projeto-"]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      history.pushState(null, '', a.getAttribute('href'));
      peloEndereco();
      a.blur();
    }));
    addEventListener('hashchange', peloEndereco);
    document.addEventListener('idioma', () => { selos(); controles(); escolher(opcao); });

    new ResizeObserver(() => {
      const w = tela.clientWidth, h = tela.clientHeight, z = Math.min(devicePixelRatio || 1, 2);
      if (w === W && h === H) return;
      W = w; H = h; tela.width = w * z; tela.height = h * z;
      cx.setTransform(z, 0, 0, z, 0, 0);
      formar();
    }).observe(tela);
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visivel) { visivel = true; if (projeto && opcao === projeto.de) contar(); }
    }, { threshold: 0.5 }).observe(tela);
    tela.addEventListener('pointermove', (e) => { const r = tela.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; anda(); });
    tela.addEventListener('pointerleave', () => { px = py = -999; anda(); });

    if (!peloEndereco()) abrir(botoes[0].dataset.projeto);
    // Num link direto, o navegador rola até a âncora antes de o resto da página ganhar altura: ajusta de novo no fim
    else if (document.readyState !== 'complete') {
      let mexeu = false;
      for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => { mexeu = true; }, { once: true, passive: true });
      addEventListener('load', () => setTimeout(() => { if (!mexeu) raiz.scrollIntoView(); }), { once: true });
    }
  }).catch((erro) => { raiz.classList.remove('viva'); console.error('Projetos:', erro); });
})();
