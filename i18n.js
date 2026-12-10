// Troca de idioma da página inicial (português ⇄ inglês).
//
// O português fica no próprio index.html. Aqui está a tradução de cada texto, com o texto em
// português como chave. Ao mudar um texto no index.html, mude a chave aqui também; um texto sem
// tradução continua aparecendo em português no modo inglês, sem quebrar nada.
// Títulos dos artigos do Medium não são traduzidos (cada um já está no idioma em que foi escrito).
(function () {
  const EN = {
    // Navegação e abertura
    'Sobre': 'About',
    'Habilidades': 'Skills',
    'Projetos': 'Projects',
    'Textos': 'Writing',
    'Contato': 'Contact',
    'Seções': 'Sections',
    'Idioma': 'Language',
    'Ir para Sobre': 'Go to About',
    'Olá, eu sou Yury Cavalcante': "Hi, I'm Yury Cavalcante",
    'Business Intelligence · Data Analytics · Data Science · Inteligência Artificial': 'Business Intelligence · Data Analytics · Data Science · Artificial Intelligence',
    'Minha trajetória profissional combina negócios, dados e tecnologia. Trabalho com inteligência comercial, análise de desempenho e desenvolvimento de soluções analíticas.':
      'My career brings together business, data and technology. I work in sales intelligence, performance analysis and building analytical solutions.',
    'Neste espaço, compartilho projetos, estudos e experimentos que refletem minha curiosidade por dados, programação e inteligência artificial.':
      'Here I share projects, studies and experiments that reflect my curiosity about data, programming and artificial intelligence.',
    'Ver projetos': 'View projects',
    'Ler os textos': 'Read my writing',

    // Sobre
    'Sobre mim': 'About me',
    'Mestre em Gestão de Projetos, com formação em Administração e especializações em Business Intelligence, Big Data e Business Analytics.':
      "Master's in Project Management, with a degree in Business Administration and specializations in Business Intelligence, Big Data and Business Analytics.",
    'Entre negócios, dados e tecnologia': 'Between business, data and technology',
    'Sou um profissional de dados com experiência em inteligência de negócios, planejamento e analytics, tendo atuado em diferentes setores, como aviação, bens de consumo e bebidas.':
      "I'm a data professional with experience in business intelligence, planning and analytics, having worked across industries such as aviation, consumer goods and beverages.",
    'Atualmente, trabalho como Sales Intelligence Specialist na Red Bull Brasil, com foco em inteligência comercial, análise de performance e desenvolvimento de soluções de dados para o negócio.':
      'I currently work as a Sales Intelligence Specialist at Red Bull Brasil, focused on sales intelligence, performance analysis and building data solutions for the business.',
    'Minha formação em gestão influencia diretamente a maneira como trabalho com tecnologia. Tenho interesse não apenas na construção de soluções técnicas, mas também em compreender o contexto, os desafios e as decisões que existem por trás dos dados.':
      'My management background directly shapes how I work with technology. I care not only about building technical solutions, but also about understanding the context, the challenges and the decisions behind the data.',
    'Fora do ambiente corporativo, desenvolvo projetos independentes, estudo novas tecnologias e escrevo no Medium. Meus interesses também passam por fotografia, arquitetura, cinema e literatura.':
      "Outside work, I build independent projects, study new technologies and write on Medium. I'm also into photography, architecture, film and literature.",
    'Inteligência comercial, análise de performance, indicadores de negócio, planejamento e desenvolvimento de soluções analíticas.':
      'Sales intelligence, performance analysis, business KPIs, planning and building analytical solutions.',
    'Integração, transformação e governança de dados, construção de pipelines e automação de processos analíticos.':
      'Data integration, transformation and governance, building pipelines and automating analytical processes.',
    'Modelagem estatística, machine learning, séries temporais, visão computacional e experimentação com novas tecnologias.':
      'Statistical modeling, machine learning, time series, computer vision and experimenting with new technologies.',

    // Habilidades
    'Habilidades técnicas': 'Technical skills',
    'As ferramentas e onde cada uma foi usada nos projetos abaixo.': 'The tools, and where each one was used in the projects below.',
    'Linguagens': 'Languages',
    'todos os projetos': 'every project',
    'comércio exterior': 'foreign trade',
    'painéis, agente, algoritmos genéticos': 'dashboards, game agent, genetic algorithms',
    'Machine learning e IA': 'Machine learning and AI',
    'LightGBM e SHAP': 'LightGBM and SHAP',
    'atrasos de voos': 'flight delays',
    'YOLOv8 e ONNX': 'YOLOv8 and ONNX',
    'agente que joga': 'game-playing agent',
    'PyTorch e Transformers.js': 'PyTorch and Transformers.js',
    'LLMs por dentro': 'LLMs from the inside',
    'Algoritmos genéticos': 'Genetic algorithms',
    'carros que evoluem': 'evolving cars',
    'Dados e engenharia': 'Data and engineering',
    'DuckDB e dbt': 'DuckDB and dbt',
    'Pandas e Polars': 'Pandas and Polars',
    'estudos e artigos': 'studies and articles',
    'Comex Stat e ANAC': 'Comex Stat and ANAC',
    'bases públicas usadas': 'public datasets used',
    'Entrega': 'Delivery',
    'FastAPI e Docker': 'FastAPI and Docker',
    'Web Worker e Playwright': 'Web Worker and Playwright',
    'este site e os painéis': 'this site and the dashboards',

    // Projetos
    'Cada projeto tem um painel interativo para explorar os dados e o código aberto no GitHub.': 'Each project has an interactive dashboard to explore the data, and open-source code on GitHub.',
    'Abrir painel →': 'Open dashboard →',
    'Código': 'Code',
    'Artigo': 'Article',

    'Voos do período de teste em 10 faixas de risco previsto: quantos de fato atrasaram': 'Test-period flights in 10 bands of predicted risk: how many were actually late',
    'Taxa real de atraso por faixa de risco, de 5% a 42%': 'Actual delay rate by risk band, from 5% to 42%',
    'Atrasos de voos no Brasil': 'Flight delays in Brazil',
    'Qual a chance de um voo chegar com mais de 15 minutos de atraso? Modelo treinado com os microdados da ANAC e testado em meses que nunca viu.':
      "What are the odds a flight arrives more than 15 minutes late? A model trained on ANAC's microdata and tested on months it never saw.",
    '2,5 mi': '2.5 M',
    'voos analisados': 'flights analyzed',
    '0,73': '0.73',
    'ROC-AUC prevendo 2h antes': 'ROC-AUC predicting 2h ahead',
    'mais atraso no maior risco': 'more delays in the highest-risk band',

    'Exportações brasileiras de bens por ano, em US$ bilhões FOB: histórico e projeção até 2030': 'Brazilian goods exports per year, in US$ billions FOB: history and forecast to 2030',
    'Exportações anuais de 1997 a 2025 e projeção até 2030': 'Annual exports from 1997 to 2025 and forecast to 2030',
    'séries temporais · TCC': 'time series · thesis',
    'Comércio exterior brasileiro até 2030': 'Brazilian foreign trade to 2030',
    'Qual modelo projeta melhor exportações e importações? Três métodos comparados em validação temporal desde 1997, com faixas de erro empíricas.':
      'Which model best forecasts exports and imports? Three methods compared with time-based validation since 1997, with empirical error bands.',
    '30 anos': '30 years',
    'de série mensal oficial': 'of official monthly data',
    '381 bi': '381 B',
    'US$ em exportações projetadas em 2030': 'US$ in projected exports in 2030',
    'erro no teste de 4 anos à frente': 'error on the 4-years-ahead test',

    'Aeroportos que mais exportam, em US$ bilhões FOB (jan/2023 a out/2026)': 'Top exporting airports, in US$ billions FOB (Jan 2023 to Oct 2026)',
    'Cinco aeroportos com maior valor exportado': 'Five airports with the highest export value',
    'análise de dados': 'data analysis',
    'Exportações aéreas por aeroporto': 'Air exports by airport',
    'O que o Brasil exporta de avião, por onde sai e para onde vai. Busque um produto, escolha o aeroporto e veja a curva mensal e a projeção.':
      'What Brazil exports by air, where it leaves from and where it goes. Search a product, pick an airport and see the monthly curve and the forecast.',
    '7.533': '7,533',
    'produtos (códigos NCM)': 'products (NCM codes)',
    'meses de dados': 'months of data',
    'unidades de embarque': 'shipping points',

    'Que nome um detector pronto (COCO) dá às aves de papel do jogo, em 2.462 aves de teste': "What an off-the-shelf detector (COCO) calls the game's paper birds, across 2,462 test birds",
    '59% não detectadas, 40% chamadas de kite e só 1 chamada de bird': '59% not detected, 40% called kite and only 1 called bird',
    'visão computacional': 'computer vision',
    'Como uma IA enxerga um jogo e decide onde clicar': 'How an AI sees a game and decides where to click',
    'Um agente que só vê os pixels de um jogo original, detecta os alvos com YOLOv8 no seu navegador e decide onde atirar. Detector pronto contra detector treinado no jogo, e quanto a latência custa.':
      'An agent that only sees the pixels of an original game, detects targets with YOLOv8 in your browser and decides where to shoot. Off-the-shelf detector versus one trained on the game, and what latency costs.',
    '5 mil': '5 K',
    'quadros rotulados pelo próprio jogo': 'frames labeled by the game itself',
    'de 2.462 aves o COCO chamou de "bird"': 'of 2,462 birds COCO called "bird"',
    '0,27': '0.27',
    'AP@0,5 do COCO tratando bird/kite como alvo': 'COCO AP@0.5 counting bird/kite as target',
    'Jogar com o agente →': 'Play with the agent →',

    'Melhor carro encontrado com as mesmas 1.200 avaliações, em metros sem capotar (média de 5 sementes)': 'Best car found with the same 1,200 evaluations, in meters without flipping (mean of 5 seeds)',
    'Algoritmo genético 235 m, busca aleatória 213 m, hill climbing 187 m': 'Genetic algorithm 235 m, random search 213 m, hill climbing 187 m',
    'algoritmos genéticos': 'genetic algorithms',
    'Carros que ninguém projetou': 'Cars nobody designed',
    'Uma população de carros 2D evolui numa pista, ao vivo no seu navegador. Ninguém programou como um bom carro deve ser, só o que conta como bom. Com experimentos sobre aptidão mal formulada, diversidade, generalização e linhas de base.':
      'A population of 2D cars evolves on a track, live in your browser. Nobody programmed what a good car looks like, only what counts as good. With experiments on badly specified fitness, diversity, generalization and baselines.',
    'Algoritmo genético': 'Genetic algorithm',
    'Simulação determinística': 'Deterministic simulation',
    'genes descrevem cada carro': 'genes describe each car',
    '3 de 5': '3 of 5',
    'campeões da aptidão errada andam de cabeça para baixo': 'winners under the wrong fitness drive upside down',
    'de distância em pistas nunca vistas': 'distance on unseen tracks',
    'Ver a evolução →': 'Watch it evolve →',

    'Quantos tokens o português gasta para cada token do inglês, mesmo texto (960 trechos do WMT24++)': 'How many Portuguese tokens per English token, same text (960 WMT24++ passages)',
    'GPT-2 inglês 1,74 vezes, Qwen2.5 1,35, GPT-4o 1,15 e GPT-2 português 0,72': 'English GPT-2 1.74×, Qwen2.5 1.35, GPT-4o 1.15 and Portuguese GPT-2 0.72',
    'modelos de linguagem': 'language models',
    'LLMs não pensam em palavras': "LLMs don't think in words",
    'Um GPT-2 em português rodando inteiro no seu navegador: veja os tokens, os vetores, a atenção de cada camada e as probabilidades do próximo token, com temperatura, top-k e top-p. Os números do artigo, agora medidos num modelo de verdade.':
      "A Portuguese GPT-2 running entirely in your browser: see the tokens, the vectors, each layer's attention and the next-token probabilities, with temperature, top-k and top-p. The article's numbers, now measured on a real model.",
    '124 mi': '124 M',
    'parâmetros rodando no navegador': 'parameters running in the browser',
    '1 camada': '1 layer',
    'basta para separar 83% dos sentidos de "banco"': 'is enough to separate 83% of the senses of "banco" (bank/bench)',
    'da atenção vai para o 1º token, que pesa 5%': 'of attention goes to the 1st token, which carries 5%',
    'Ver por dentro →': 'Look inside →',

    'Acerto nas perguntas que os documentos respondem, mesmo modelo (Qwen2.5-0.5B), com e sem RAG': 'Accuracy on questions the documents answer, same model (Qwen2.5-0.5B), with and without RAG',
    'Sem RAG 7%, RAG BM25 59%, RAG densa 57%, RAG híbrida 58% e oráculo 74%': 'No RAG 7%, BM25 RAG 59%, dense RAG 57%, hybrid RAG 58% and oracle 74%',
    'RAG · avaliação': 'RAG · evaluation',
    'RAG na prática: com e sem RAG': 'RAG in practice: with and without RAG',
    'O que é RAG, passo a passo, e um experimento com 176 perguntas sobre a base SQuAD (Kaggle): o mesmo modelo responde com e sem RAG. Mede acerto, recusa quando a resposta não está nos documentos, recall da busca e custo, e mostra quando RAG é a ferramenta errada.':
      "What RAG is, step by step, and an experiment with 176 questions over the SQuAD dataset (Kaggle): the same model answers with and without RAG. It measures accuracy, refusal when the answer is not in the documents, retrieval recall and cost, and shows when RAG is the wrong tool.",
    'Avaliação': 'Evaluation',
    'de acerto ao entregar os trechos ao modelo': 'accuracy when the passages are given to the model',
    'de recusa correta fora da base, com portão de relevância': 'correct refusals outside the base, with a relevance gate',
    '0% × 100%': '0% vs 100%',
    'para contar: RAG contra consulta direta': 'for counting: RAG vs a direct query',
    'Ver o experimento →': 'See the experiment →',
    'RAG na prática': 'RAG in practice',
    'Sem RAG': 'No RAG',
    'RAG · densa': 'RAG · dense',
    'RAG · híbrida': 'RAG · hybrid',
    'Oráculo': 'Oracle',

    // Open source
    'Open source': 'Open source',
    'Projetos maiores, abertos e em público: a proposta, a arquitetura e os prazos ficam no GitHub desde o primeiro dia.': 'Larger projects, built in the open: the proposal, the architecture and the deadlines are on GitHub from day one.',
    'em planejamento': 'planning',
    'início jan/2027': 'starts Jan 2027',
    'v1.0 dez/2027': 'v1.0 Dec 2027',
    'Infraestrutura aberta para reconstruir, prever e simular como os atrasos se espalham pela rede aérea: um voo atrasado passa o atraso para o próximo voo da mesma aeronave. Combina grafos temporais, regras matemáticas de propagação, machine learning (de XGBoost a redes neurais de grafos) e simulação de eventos discretos, com dados reais do BTS e da ANAC.':
      'Open infrastructure to reconstruct, predict and simulate how delays spread through the air network: a late flight passes its delay to the next flight of the same aircraft. It combines temporal graphs, mathematical propagation rules, machine learning (from XGBoost to graph neural networks) and discrete-event simulation, on real BTS and ANAC data.',
    'Grafos temporais': 'Temporal graphs',
    'Simulação': 'Simulation',
    '5 motores': '5 engines',
    'grafo, propagação, ML, simulação e resiliência': 'graph, propagation, ML, simulation and resilience',
    '12 meses': '12 months',
    'de roadmap, em 9 releases com critério de aceite': 'of roadmap, in 9 releases with acceptance criteria',
    'dos voos dos EUA chegaram atrasados em 2026 (BTS)': 'of US flights arrived late in 2026 (BTS)',
    'Ver o projeto →': 'See the project →',
    'Grafo temporal de voos, aeronaves, aeroportos e clima': 'Temporal graph of flights, aircraft, airports and weather',
    'Matemática da propagação: margem de solo e atraso residual': 'Propagation math: ground buffer and residual delay',
    'Baselines, XGBoost e GNN com previsão por quantis': 'Baselines, XGBoost and GNN with quantile forecasts',
    'Simulação de eventos: replay, preditiva e contrafactual': 'Event simulation: replay, predictive and counterfactual',
    'Resiliência: atraso reacional e efeito cascata': 'Resilience: reactionary delay and cascade effect',
    'Prazos · 2027': 'Timeline · 2027',
    'fev': 'Feb', 'mar': 'Mar', 'mai': 'May', 'jun': 'Jun', 'ago': 'Aug', 'set': 'Sep', 'nov': 'Nov', 'dez': 'Dec',
    'fontes, literatura e contratos': 'sources, literature and contracts',
    'pipeline com 12 meses do BTS': 'pipeline with 12 months of BTS data',
    'rotações reconstruídas': 'reconstructed rotations',
    'baselines reproduzíveis': 'reproducible baselines',
    'GNN contra baselines fortes': 'GNN against strong baselines',
    'simulador calibrado': 'calibrated simulator',
    'métricas de cascata': 'cascade metrics',
    'API, SDK e interface': 'API, SDK and interface',
    'artigo e reprodução completa': 'paper and full reproduction',
    'Rede temporal de dependências entre voos, com um ponto de origem de atraso irradiando para os vizinhos': 'Temporal network of flight dependencies, with a delay origin radiating to its neighbours',

    // Open source · Veritas
    'início jan/2028': 'starts Jan 2028',
    'v1.0 dez/2028': 'v1.0 Dec 2028',
    'Infraestrutura aberta para rastrear como retratações e correções se propagam pela literatura científica: um artigo retratado continua sendo citado, e a retratação não chega a todos. Combina um grafo temporal de evidências, NLP de contextos de citação (com abstenção), uma fila de revisão auditável e RAG verificável, em que toda afirmação aponta para um trecho real.':
      'Open infrastructure to track how retractions and corrections propagate through the scientific literature: a retracted paper keeps being cited, and the retraction does not reach everyone. It combines a temporal evidence graph, NLP over citation contexts (with abstention), an auditable review queue and verifiable RAG, where every claim points to a real passage.',
    'NLP científico': 'Scientific NLP',
    '4 motores': '4 engines',
    'grafo, NLP de citações, priorização e RAG verificável': 'graph, citation NLP, prioritisation and verifiable RAG',
    'das citações pós-retratação reconheciam a retratação (Hsiao e Schneider, 2022)': 'of post-retraction citations acknowledged the retraction (Hsiao and Schneider, 2022)',
    'Grafo temporal de obras, versões e eventos editoriais': 'Temporal graph of works, versions and editorial events',
    'Classifica cada contexto de citação, com abstenção': 'Classifies each citation context, with abstention',
    'Transforma uma retratação numa fila de revisão auditável': 'Turns a retraction into an auditable review queue',
    'Busca híbrida em que toda afirmação aponta para um trecho': 'Hybrid search where every claim points to a passage',
    'Prazos · 2028': 'Timeline · 2028',
    'jul': 'Jul',
    'protocolo, licenças e amostra': 'protocol, licences and sample',
    'ingestão e identidade': 'ingestion and identity',
    'grafo e status por data': 'graph and status by date',
    'corpus anotado e baselines': 'annotated corpus and baselines',
    'fila de revisão validada': 'validated review queue',
    'V-RAG e benchmark': 'V-RAG and benchmark',
    'CLI, API e SDK': 'CLI, API and SDK',
    'interface de revisão': 'review interface',
    'experimentos e relatório': 'experiments and report',
    'Grafo de evidências: um evento editorial, as citações que dependem dele, contextos, evidências e revisão': 'Evidence graph: an editorial event, the citations that depend on it, contexts, evidence and review',

    // Open source · Horizon
    'início jan/2029': 'starts Jan 2029',
    'v1.0 dez/2029': 'v1.0 Dec 2029',
    'Infraestrutura aberta para modelar barreiras nas calçadas e calcular rotas a pé compatíveis com as necessidades de cada pessoa, sem confundir falta de informação com falta de obstáculo. Combina grafo pedonal, fusão de evidências com incerteza explícita, custo por perfil e roteamento multicritério, com dados reais do Project Sidewalk, do OpenStreetMap e do GeoSampa, começando por São Paulo.':
      'Open infrastructure to model sidewalk barriers and compute walking routes that fit each person\'s needs, without mistaking missing information for a missing obstacle. It combines a pedestrian graph, evidence fusion with explicit uncertainty, profile-based costs and multi-objective routing, on real data from Project Sidewalk, OpenStreetMap and GeoSampa, starting with São Paulo.',
    'Geoespacial': 'Geospatial',
    'Roteamento multicritério': 'Multi-objective routing',
    'Incerteza': 'Uncertainty',
    'Acessibilidade': 'Accessibility',
    'grafo, evidências, custo, rotas e visão': 'graph, evidence, cost, routing and vision',
    'de roadmap, em 7 marcos com critério de aceite': 'of roadmap, in 7 milestones with acceptance criteria',
    '5 estados': '5 states',
    'por atributo: confirmado, candidato, conflitante, desconhecido, obsoleto': 'per attribute: confirmed, candidate, conflicting, unknown, outdated',
    'Grafo pedonal com lados da rua e sentidos separados': 'Pedestrian graph with separate street sides and directions',
    'Fusão de evidências com fonte, data e conflitos visíveis': 'Evidence fusion with source, date and visible conflicts',
    'Custo por perfil: restrições duras e penalidades explícitas': 'Per-profile cost: hard constraints and explicit penalties',
    'Rotas não dominadas ou abstenção explicada': 'Non-dominated routes or an explained abstention',
    'Visão computacional opcional, só como evidência candidata': 'Optional computer vision, only as candidate evidence',
    'Prazos · 2029': 'Timeline · 2029',
    'abr': 'Apr', 'out': 'Oct',
    'fontes, licenças e cobertura': 'sources, licences and coverage',
    'grafo e associação auditada': 'graph and audited matching',
    'custos, rotas e alternativas': 'costs, routes and alternatives',
    'auditoria independente': 'independent audit',
    'condicional a imagens licenciadas': 'conditional on licensed imagery',
    'benchmark e relatório': 'benchmark and report',
    'Rede pedonal: a rota mais curta passa por uma escada; a alternativa segue por travessia e rampa; um trecho sem evidência aparece tracejado': 'Pedestrian network: the shortest route goes through stairs; the alternative uses a crossing and a ramp; a segment with no evidence is dashed',

    // Open source · Argus
    'início jan/2030': 'starts Jan 2030',
    'v1.0 dez/2030': 'v1.0 Dec 2030',
    'Infraestrutura aberta para analisar compras públicas com dados oficiais: integrar processos do PNCP e do Compras.gov.br, resolver órgãos e fornecedores, encontrar itens realmente comparáveis, estimar preços de referência com estatística robusta e gerar pacotes de evidência para revisão humana, sem acusar ninguém por algoritmo.': 'Open infrastructure to analyse public procurement with official data: integrate PNCP and Compras.gov.br records, resolve agencies and suppliers, find truly comparable items, estimate reference prices with robust statistics and build evidence packages for human review, without accusing anyone by algorithm.',
    'Resolução de entidades': 'Entity resolution',
    'Busca semântica': 'Semantic search',
    'Estatística robusta': 'Robust statistics',
    'Dados abertos': 'Open data',
    '4 pilares': '4 pillars',
    'entidades, comparáveis, grafo e evidências': 'entities, comparables, graph and evidence',
    'de roadmap, em 10 marcos com critério de aceite': 'of roadmap, in 10 milestones with acceptance criteria',
    '4 estados': '4 states',
    'por indicador: calculado, não aplicável, desconhecido, revisão': 'per indicator: computed, not applicable, unknown, review',
    'Órgãos e fornecedores resolvidos; casos ambíguos ficam sem vínculo': 'Agencies and suppliers resolved; ambiguous cases stay unlinked',
    'Itens equivalentes por especificação, unidade e período': 'Equivalent items by specification, unit and period',
    'Grafo temporal de relações documentais, nunca de conluio': 'Temporal graph of documented relations, never of collusion',
    'Evidência reproduzível para revisão humana': 'Reproducible evidence for human review',
    'Prazos · 2030': 'Timeline · 2030',
    'fontes e snapshots': 'sources and snapshots',
    'modelo canônico': 'canonical model',
    'itens comparáveis': 'comparable items',
    'preço de referência': 'reference price',
    'grafo e indicadores': 'graph and indicators',
    'pacotes de evidência': 'evidence packages',
    'anotação e revisão': 'annotation and review',
    'API, SDK e CLI': 'API, SDK and CLI',
    'Grafo de uma compra pública: órgão, processo, fornecedor e item; o item é comparado a compras de mesma especificação e mesmo período, uma compra em outra unidade é descartada, e as comparações válidas viram evidência': 'Graph of a public purchase: agency, process, supplier and item; the item is compared with purchases of the same specification and period, a purchase in a different unit is discarded, and the valid comparisons become evidence',

    // Open source · Gaia
    'início jan/2031': 'starts Jan 2031',
    'v1.0 dez/2031': 'v1.0 Dec 2031',
    'Infraestrutura aberta para antecipar cheias em bacias brasileiras: fusão de dados de chuva e vazão, topologia fluvial, modelos hidrológicos híbridos e previsão probabilística, avaliados em bacias que o modelo nunca viu e só com o que se sabia na hora da previsão. Começa pelo CAMELS-BR e não substitui os alertas oficiais.': 'Open infrastructure to anticipate floods in Brazilian river basins: rainfall and streamflow data fusion, river topology, hybrid hydrological models and probabilistic forecasting, evaluated on basins the model has never seen and only with what was known at forecast time. It starts with CAMELS-BR and does not replace official warnings.',
    'Hidrologia': 'Hydrology',
    'Previsão probabilística': 'Probabilistic forecasting',
    'Séries temporais': 'Time series',
    'fusão, topologia, modelagem, previsão e exposição': 'fusion, topology, modelling, forecasting and exposure',
    '897 bacias': '897 basins',
    'no CAMELS-BR, o primeiro laboratório': 'in CAMELS-BR, the first testbed',
    'Fusão de estações e grades; ausência nunca vira zero': 'Fusion of gauges and grids; missing never becomes zero',
    'Grafo de sub-bacias e trechos no sentido do escoamento': 'Graph of sub-basins and reaches in the direction of flow',
    'Baselines primeiro, depois LSTM e MC-LSTM': 'Baselines first, then LSTM and MC-LSTM',
    'Probabilidade de excedência calibrada por horizonte': 'Exceedance probability calibrated per lead time',
    'Exposição, só se houver observações independentes': 'Exposure, only with independent observations',
    'Prazos · 2031': 'Timeline · 2031',
    'fontes e qualidade': 'sources and quality',
    'fusão por bacia': 'per-basin fusion',
    'topologia fluvial': 'river topology',
    'modelos de referência': 'reference models',
    'LSTM e MC-LSTM': 'LSTM and MC-LSTM',
    'calibração': 'calibration',
    'condicional ao gate G4': 'conditional on gate G4',
    'benchmarks e relatório': 'benchmarks and report',
    'Rede fluvial: duas sub-bacias convergem numa confluência, com um pluviômetro e um afluente sem dado tracejados, até uma estação em destaque, de onde sai a previsão': 'River network: two sub-basins meet at a confluence, with a rain gauge and an ungauged tributary dashed, down to a highlighted station from which the forecast comes',

    // Open source · Bibliotecas
    'Bibliotecas': 'Libraries',
    'Dez pacotes Python pequenos e independentes, um por quinzena, cada um com repositório, testes e publicação próprios no PyPI. Correm em paralelo aos projetos maiores.': 'Ten small, independent Python packages, one every two weeks, each with its own repository, tests and PyPI release. They run alongside the larger projects.',
    'Índice e calendário': 'Index and schedule',
    'Repositório-modelo': 'Template repository',
    'Validação offline de CPF e CNPJ, inclusive o alfanumérico, sem perder zeros nem letras': 'Offline CPF and CNPJ validation, including the alphanumeric CNPJ, without losing zeros or letters',
    'v0.1 · 20 dez 2026': 'v0.1 · Dec 20, 2026',
    'Detecta incompatibilidades de schema entre partições Parquet antes de quebrar o pipeline': 'Detects schema mismatches across Parquet partitions before they break the pipeline',
    'v0.1 · 17 jan 2027': 'v0.1 · Jan 17, 2027',
    'Compara duas versões de uma base por chave: inseridos, removidos e alterados': 'Compares two versions of a dataset by key: inserted, removed and changed rows',
    'v0.1 · 31 jan 2027': 'v0.1 · Jan 31, 2027',
    'Vincula estabelecimentos entre cadastros quando o CNPJ falta ou não confere, com evidência': 'Links Brazilian businesses across registries when the CNPJ is missing or inconsistent, with evidence',
    'v0.1 · 14 fev 2027': 'v0.1 · Feb 14, 2027',
    'Sugere subclasses CNAE a partir de descrições reais de atividade, com versão da taxonomia': 'Suggests CNAE codes from real activity descriptions, with the taxonomy version',
    'v0.1 · 28 fev 2027': 'v0.1 · Feb 28, 2027',
    'Contratos de qualidade versionados que bloqueiam uma publicação inconsistente': 'Versioned data-quality contracts that block an inconsistent release',
    'v0.1 · 14 mar 2027': 'v0.1 · Mar 14, 2027',
    'Audita vazamento temporal e gera validação walk-forward sem informação do futuro': 'Audits temporal leakage and builds walk-forward validation without future information',
    'v0.1 · 28 mar 2027': 'v0.1 · Mar 28, 2027',
    'Interface Python uniforme para dados públicos brasileiros, com cache e proveniência': 'A uniform Python interface to Brazilian open data, with cache and provenance',
    'v0.1 · 11 abr 2027': 'v0.1 · Apr 11, 2027',
    'Mede quando recuperação e memória preservam a qualidade de LLMs com contexto longo': 'Measures when retrieval and memory preserve LLM answer quality as context grows',
    'v0.1 · 25 abr 2027': 'v0.1 · Apr 25, 2027',
    'Benchmark de índices vetoriais: recall, latência e memória em coleções reais': 'Vector index benchmark: recall, latency and memory on real collections',
    'v0.1 · 9 mai 2027': 'v0.1 · May 9, 2027',

    // Trabalhos acadêmicos · ESPM
    'A pesquisa da pós na Unicamp, os trabalhos da pós na ESPM e o projeto final da formação em ciência de dados da IBM.': 'My graduate research at Unicamp, coursework from my graduate program at ESPM and the capstone of IBM\'s data science certificate.',
    'Análise de Mercado e Posicionamento Competitivo': 'Market Analysis and Competitive Positioning',
    'set–out/2026': 'Sep–Oct 2026',
    'O desafio:': 'The brief:',
    'uma consultoria de marketing estratégico recebe investidores que querem entrar no mercado de cervejas premium e pedem análise do macroambiente, do setor, um mapa perceptual dos concorrentes e um posicionamento vencedor.': 'a strategic marketing consultancy is asked by investors entering the premium beer market for a macro-environment analysis, an industry analysis, a perceptual map of competitors and a winning positioning.',
    'O que entreguei:': 'What I delivered:',
    'relatório de 19 páginas com PESTEL focado em economia e sociedade (IPCA, renda, Selic, envelhecimento), leitura cuidadosa dos dados do MAPA e da Ambev (produção, premium, importadas, sem álcool), grupos estratégicos, mapa perceptual exploratório e a marca-conceito ENTRE, uma cerveja premium brasileira para encontros urbanos de pequena escala, com piloto de 6 a 9 meses e painel de indicadores para os investidores.': 'a 19-page report with a PESTEL focused on the economy and society (inflation, income, interest rates, ageing), a careful reading of MAPA and Ambev data (production, premium, imports, alcohol-free), strategic groups, an exploratory perceptual map and the concept brand ENTRE, a contemporary Brazilian premium beer for small urban gatherings, with a 6–9 month pilot and a KPI dashboard for investors.',
    'Avaliação:': 'Feedback:',
    'o professor destacou a profundidade dos indicadores econômicos, as conexões do PESTEL com as decisões, o cuidado metodológico na análise de mercado e a criatividade e coerência da proposta ENTRE; como melhoria, eixos mais distintos no mapa perceptual, mais cervejarias locais e referências padronizadas.': 'the professor highlighted the depth of the economic indicators, how the PESTEL connected to decisions, the methodological care in the market analysis and the creativity and coherence of ENTRE; as improvements, more distinct perceptual-map axes, more local breweries and standardised references.',
    'Análise setorial': 'Industry analysis',
    'Grupos estratégicos': 'Strategic groups',
    'Mapa perceptual': 'Perceptual map',
    'Posicionamento': 'Positioning',
    'Ler o relatório (PDF)': 'Read the report (PDF, Portuguese)',
    'Inteligência de Mercado & Tomada de Decisão': 'Market Intelligence & Decision Making',
    'Pós-graduação · trabalhos das disciplinas, na ordem em que foram feitos': 'Graduate program · course assignments, in the order they were done',
    'nota': 'grade',
    '8,8': '8.8',
    '9,2': '9.2',
    'Cenários de Riscos e Trade-Offs de Mercado': 'Risk Scenarios and Market Trade-Offs',
    'nov/2026': 'Nov 2026',
    'escolher uma empresa, de preferência ligada à realidade profissional, e montar um plano estratégico até 2040 com objetivos no tripé da sustentabilidade, pelo menos três cenários construídos com o método GBN ou Godet e o portfólio projetado em números para 2030 e 2040.': 'pick a company, ideally tied to one\'s own professional context, and build a strategic plan to 2040 with goals across the sustainability triple bottom line, at least three scenarios built with the GBN or Godet method and the portfolio projected in numbers for 2030 and 2040.',
    '23 slides sobre a VINCI Airports, onde trabalhei de 2021 a 2024: diagnóstico da rede (73 aeroportos, 334 milhões de passageiros) e de cinco anos de finanças, comparação com a Aena, objetivos econômicos, ambientais e sociais, matriz GBN 2×2 (demanda × fricção da transição) com análise de atores de Godet, quatro cenários quantificados até 2040 e decisões de portfólio (manter, expandir, transformar, desenvolver, reduzir, desinvestir) com gatilhos e CAPEX indicativo. Estudo independente, só com fontes públicas.': '23 slides on VINCI Airports, where I worked from 2021 to 2024: a diagnosis of the network (73 airports, 334 million passengers) and five years of financials, a comparison with Aena, economic, environmental and social goals, a GBN 2×2 matrix (demand × transition friction) with Godet actor analysis, four scenarios quantified to 2040 and portfolio decisions (keep, expand, transform, develop, reduce, divest) with triggers and indicative capex. An independent study based only on public sources.',
    'o professor destacou o rigor ao aplicar GBN e Godet, os quatro cenários bem contrastados, a quantificação matemática, a leitura da dependência do tráfego e da receita aeronáutica, a série financeira 2021–2025 e a coerência entre diversificação, resiliência climática e disciplina de capital; como melhoria, explicitar as premissas da receita não aeronáutica e harmonizar alguns valores entre quadros.': 'the professor highlighted the rigour in applying GBN and Godet, four well-contrasted scenarios, the mathematical quantification, the reading of traffic and aeronautical-revenue dependence, the 2021–2025 financial series and the coherence between diversification, climate resilience and capital discipline; as improvements, make the non-aeronautical revenue assumptions explicit and reconcile some figures across tables.',
    'Cenários GBN': 'GBN scenarios',
    'Planejamento estratégico': 'Strategic planning',
    'Portfólio 2030–2040': '2030–2040 portfolio',
    'Ver a apresentação (PDF)': 'View the deck (PDF, Portuguese)',
    'Estratégia Integrada para Performance em Vendas': 'Integrated Strategy for Sales Performance',
    'out–nov/2026': 'Oct–Nov 2026',
    'a MedSupply, distribuidora de insumos hospitalares, cresceu 34% em receita em três anos enquanto a margem líquida caiu de 11% para 6,2% e a inadimplência subiu de 4% para 11%; a diretoria quer crescer mais 20%. O plano de ação precisava cobrir problemas, segmentação de clientes, estrutura de vendas, venda consultiva e pós-venda.': 'MedSupply, a hospital-supplies distributor, grew revenue 34% in three years while net margin fell from 11% to 6.2% and bad debt rose from 4% to 11%; the board wants another 20% growth. The action plan had to cover problems, customer segmentation, sales structure, consultative selling and after-sales.',
    '14 slides com a cadeia de falhas, uma simulação econômica mostrando que crescer 20% com margem abaixo de 5,17% reduz o lucro, score de atratividade de 0 a 100 com cobertura A, B e C, estrutura com KAMs, consultores, SDRs e inside sales sem aumentar o quadro, matriz de responsabilidades para preço, crédito e serviço, roteiro de venda consultiva, plano para a conta de R$ 3,1 milhões em risco, pós-venda com alertas no CRM e implantação em quatro ondas com metas e indicadores.': '14 slides with the chain of failures, an economic simulation showing that growing 20% with a margin below 5.17% lowers profit, a 0–100 attractiveness score with A, B and C coverage, a structure with KAMs, consultants, SDRs and inside sales without adding headcount, a responsibility matrix for price, credit and service, a consultative selling path, a plan for the R$3.1 million account at risk, after-sales with CRM alerts and a four-wave rollout with targets and KPIs.',
    'nota máxima. O professor considerou o trabalho acima das expectativas: diagnóstico preciso, simulação econômica que mostra por que crescer sem mudar o modelo destrói valor, segmentação sofisticada e prática, estrutura bem dimensionada e plano em ondas como diferencial, sem pontos a melhorar.': 'full marks. The professor rated it above expectations: a precise diagnosis, an economic simulation showing why growing without changing the model destroys value, a sophisticated yet practical segmentation, a well-sized structure and the wave-based plan as a differentiator, with no points to improve.',
    'Segmentação de clientes': 'Customer segmentation',
    'Venda consultiva': 'Consultative selling',
    'Pós-venda': 'After-sales',
    'Governança comercial': 'Sales governance',
    'ENEB · Escuela de Negocios Europea de Barcelona · jul/2022 – jul/2023': 'ENEB · Escuela de Negocios Europea de Barcelona · Jul 2022 – Jul 2023',
    'Projeto final do MBA em Business Administration and Management · nota 10 · média do curso 9,23': 'Final project of the MBA in Business Administration and Management · grade 10 · program average 9.23',
    'Análise crítica do mercado espanhol de acessórios de luxo e propostas de otimização e expansão: como empreendedorismo, inovação e estratégias digitais podem ampliar vendas sem enfraquecer a exclusividade que sustenta o preço, com diagnóstico de mercado, benchmarking de marcas, plano de expansão seletiva e modelagem financeira.': 'A critical analysis of Spain\'s luxury accessories market with proposals for optimisation and expansion: how entrepreneurship, innovation and digital strategies can grow sales without weakening the exclusivity that sustains price, with a market diagnosis, brand benchmarking, a selective expansion plan and financial modelling.',
    'Estratégia': 'Strategy',
    'Mercado de luxo': 'Luxury market',
    'Estratégias digitais': 'Digital strategies',
    'A pesquisa da pós na Unicamp, os trabalhos da pós na ESPM, o projeto final da formação em ciência de dados da IBM e o projeto final do MBA na ENEB.': 'My graduate research at Unicamp, coursework from my graduate program at ESPM, the capstone of IBM\'s data science certificate and the final project of my MBA at ENEB.',
    'Ler o projeto (PDF, revisado em 2026)': 'Read the project (PDF, Portuguese, revised in 2026)',
    'Universidad Isabel I · jan/2023 – ago/2023': 'Universidad Isabel I · Jan 2023 – Aug 2023',
    'Dissertação do Mestrado em Gestão de Projetos · nota 10 · média do curso 9,66': 'Dissertation for the Master\'s Degree in Project Management · grade 10 · program average 9.66',
    'Riscos e retornos de projetos em mercados emergentes: compara três modelos de previsão de câmbio para Brasil, México e Índia (2000–2022, séries do Federal Reserve), avalia um investimento hipotético de cinco anos em dólar com fluxo de caixa descontado, prêmio de risco-país e 50 mil simulações de Monte Carlo, e propõe um critério que liga a previsão à decisão: quanto capital comprometer conforme a exposição cambial e os limites de perda.': 'Risks and returns of projects in emerging markets: it compares three exchange-rate forecasting models for Brazil, Mexico and India (2000–2022, Federal Reserve series), values a hypothetical five-year US-dollar investment with discounted cash flow, country-risk premium and 50,000 Monte Carlo paths, and proposes a forecast-to-decision rule: how much capital to commit given currency exposure and downside limits.',
    'Gestão de projetos': 'Project management',
    'Fluxo de caixa descontado': 'Discounted cash flow',
    'Previsão de câmbio': 'Exchange-rate forecasting',
    'Risco-país': 'Country risk',
    'Ler a dissertação (PDF em inglês, revisado em 2026)': 'Read the dissertation (PDF, revised in 2026)',
    'A pesquisa da pós na Unicamp, os trabalhos da pós na ESPM, o projeto final da formação em ciência de dados da IBM, a dissertação do mestrado na Universidad Isabel I e o projeto final do MBA na ENEB.': 'My graduate research at Unicamp, coursework from my graduate program at ESPM, the capstone of IBM\'s data science certificate, my master\'s dissertation at Universidad Isabel I and the final project of my MBA at ENEB.',
    'Ver a página do mestrado →': "View the master's page →",
    'Código no GitHub': 'Code on GitHub',
    'Trabalho final do MBA em Gestão da Aviação (MBAAM)': 'Final project of the MBA in Aviation Management (MBAAM)',
    'Na licitação de uma loja de aeroporto costuma vencer a maior garantia mínima, mas a loja nova pode vender sobretudo para quem já compraria ao lado. O modelo CAACP avalia a licitação como um portfólio: demanda por segmento e zona (incluindo visitantes e funcionários), escolha com a opção de não comprar, economia de cada loja e limites de canibalização. No caso sintético, só 2 de 192 portfólios passam, e metade das vendas novas sai das lojas atuais.': 'Airport concession tenders usually go to the highest minimum guarantee, but a new unit may mostly sell to people who would have bought next door. The CAACP model evaluates the tender as a portfolio: demand by segment and zone (including visitors and staff), choice with an outside option, outlet economics and cannibalization limits. In the synthetic case, only 2 of 192 portfolios pass, and half of new-unit sales come from existing stores.',
    'Gestão aeroportuária': 'Airport management',
    'Receita não aeronáutica': 'Non-aeronautical revenue',
    'Modelos de escolha': 'Discrete choice',
    'Licitações': 'Tenders',
    'Ver a página do trabalho →': 'View the project page →',
    'Ler a dissertação (PDF em inglês)': 'Read the dissertation (PDF)',
    'A pesquisa da pós na Unicamp, os trabalhos da pós na ESPM, os projetos finais dos MBAs na ITAérea e na ENEB, a dissertação do mestrado na Universidad Isabel I e o projeto final da formação em ciência de dados da IBM.': 'My graduate research at Unicamp, coursework from my graduate program at ESPM, the final projects of my MBAs at ITAérea and ENEB, my master\'s dissertation at Universidad Isabel I and the capstone of IBM\'s data science certificate.',
    'Aprendendo Python? Siga a trilha “Python para dados, do zero”: 7 módulos com código que roda no navegador →': 'Learning Python? Follow the “Python for data, from scratch” track (in Portuguese): 7 modules with code that runs in your browser →',
    'Trilha: Python para dados, do zero (7 módulos, código executável no navegador) →': 'Track: Python for data, from scratch (7 modules, runnable in the browser, in Portuguese) →',
    'The Wharton School · University of Pennsylvania · jan–ago/2024': 'The Wharton School · University of Pennsylvania · Jan–Aug 2024',
    'Capstone da Business and Financial Modeling Specialization · nota 9,1': 'Capstone of the Business and Financial Modeling Specialization · grade 9.1',
    'Vale a pena gastar R$ 4 milhões para reformar a praça de alimentação de um aeroporto brasileiro? Um modelo mensal de 10 anos transforma passageiros em visitas, passagem pela praça, compras e ticket médio, e compara a reforma com o cenário sem obra, descontando a perda durante a construção e as vendas desviadas de outras áreas. No cenário base, VPL de R$ 5,6 milhões, TIR de 34% e retorno do capital em 43 meses; no pessimista, o investimento não se paga em 10 anos.': 'Is it worth spending BRL 4 million to refurbish a Brazilian airport\'s food court? A 10-year monthly model turns passengers into visits, food-court capture, purchases and average ticket, and compares the project with a no-works counterfactual, net of construction losses and sales diverted from other areas. In the base case, NPV is BRL 5.6m, IRR 34% and payback 43 months; in the downside, the investment does not pay back within 10 years.',
    'Modelagem financeira': 'Financial modeling',
    'Orçamento de capital': 'Capital budgeting',
    'Cenários e sensibilidade': 'Scenarios and sensitivity',
    'Ver a apresentação (PDF em inglês, revisado em 2026)': 'View the deck (PDF, revised in 2026)',
    'Baixar o modelo (Excel)': 'Download the model (Excel)',
    'VPL e TIR': 'NPV and IRR',
    'A pesquisa da pós na Unicamp, os trabalhos da pós na ESPM, os projetos finais dos MBAs na ITAérea e na ENEB, a dissertação do mestrado na Universidad Isabel I e os projetos finais das especializações de Wharton e da IBM.': 'My graduate research at Unicamp, coursework from my graduate program at ESPM, the final projects of my MBAs at ITAérea and ENEB, my master\'s dissertation at Universidad Isabel I and the capstones of my Wharton and IBM specializations.',
    // Menu
    'Projetos em destaque': 'Featured projects',
    'Painel de atrasos de voos': 'Flight delays dashboard',
    'Painel de comércio exterior': 'Brazilian trade dashboard',
    'Pesquisa aplicada': 'Applied research',
    'Bibliotecas Python': 'Python libraries',
    'Artigos e contos': 'Articles and stories',
    'Trilha: Python para dados': 'Track: Python for data',
    'Dissertação de mestrado · Master of Business Administration in Aviation Management (MBAAM)': "Master's dissertation · Master of Business Administration in Aviation Management (MBAAM)",
    'A pesquisa da pós na Unicamp, os trabalhos da pós na ESPM, as dissertações dos dois mestrados (ITAérea e Universidad Isabel I), o projeto final do MBA na ENEB e os projetos finais das especializações de Wharton e da IBM.': "My graduate research at Unicamp, coursework from my graduate program at ESPM, the dissertations of my two master's degrees (ITAérea and Universidad Isabel I), the final project of my MBA at ENEB and the capstones of my Wharton and IBM specializations.",
    // Formação: graus
    'Graduação, MBA e mestrados': 'Degrees: bachelor, MBA and master',
    'graduação': 'bachelor\'s degree',
    'Bacharelado em Administração': 'Bachelor\'s in Business Administration',
    'A base em gestão que orienta o trabalho com dados': 'The management grounding behind my data work',
    'Ver o projeto final →': 'See the final project →',
    'mestrado': 'master\'s',
    'Mestrado em Gestão de Projetos': 'Master\'s in Project Management',
    'Ver a dissertação →': 'See the dissertation →',
    // Contribuições (dez/2026)
    "Aplicativo de desktop local-first que reúne documentos, conversas, tabelas e agenda. Os três cálculos de tamanho repetidos na interface (barra lateral, painéis e colunas de tabela) passaram a usar a função compartilhada clamp, mantendo o comportamento de cada um, com 17 casos de teste novos": "Local-first desktop app that brings docs, threads, tables and a calendar together. The three repeated sizing calculations in the interface (sidebar, panes and table columns) now use the shared clamp helper, keeping each one’s behavior, with 17 new test cases",
    "Plataforma aberta de preparação para entrevistas técnicas. A biblioteca de exercícios passou a mostrar a dificuldade de cada problema de algoritmos ao lado do tema, conferida nos 30 rótulos, no celular e pelo teclado": "Open platform for technical-interview practice. The exercise library now shows each algorithms problem’s difficulty beside its topic, checked across all 30 labels, on mobile and by keyboard",
    "Cada página de exercício ganhou um título próprio na aba do navegador, gerado a partir do catálogo, para o estudante distinguir os exercícios abertos. Conferido nos 32 exercícios": "Each exercise page now has its own browser-tab title, generated from the catalog, so learners can tell open exercises apart. Checked across all 32 exercises",
    "7 dez 2026": "Dec 7, 2026",
    "aceito": "merged",
    "A descoberta, o empacotamento e o registro de ferramentas e hooks deixaram de apagar uma cópia antiga do SDK, sem uso desde que ele passou a ser embutido em cada pacote. Aprovado pela mantenedora, que abriu uma issue de continuação a partir da revisão": "Discovering, bundling and registering tools and hooks no longer deletes an old copy of the SDK, unused since the SDK became embedded in each bundle. Approved by the maintainer, who opened a follow-up issue from the review",
    "10 dez 2026": "Dec 10, 2026",
    "Contribuições": "Contributions",
    "Em projetos de outras pessoas": "To other people’s projects",
    "Correções enviadas a projetos abertos de outras pessoas, revisadas e aceitas por quem os mantém. A ideia é seguir ajudando: escolher um problema real, resolver com testes e deixar o projeto melhor do que encontrei.": "Fixes sent to other people’s open projects, reviewed and accepted by their maintainers. The plan is to keep helping: pick a real problem, solve it with tests and leave the project better than I found it.",
    "Todas as contribuições aceitas": "All accepted contributions",
    "Automação open source de atendimento no WhatsApp. Imagens do chat ficaram acessíveis: texto alternativo a partir da legenda, link para o arquivo original e foco visível pelo teclado, com 11 testes": "Open-source WhatsApp customer-service automation. Made chat images accessible: alt text from the caption, a link to the original file and visible keyboard focus, with 11 tests",
    "6 dez 2026": "Dec 6, 2026",
    "aceito e publicado": "merged and deployed",
    // Habilidades (dez/2026)
    "comércio exterior e todos os empregos desde 2007": "foreign trade and every job since 2007",
    "estudos, artigos e trilha Python": "studies, articles and the Python track",
    "Parquet e PyArrow": "Parquet and PyArrow",
    "no trabalho: Claro, UNIFACS e VINCI": "at work: Claro, UNIFACS and VINCI",
    "Tableau, Grafana e SAP": "Tableau, Grafana and SAP",
    "no trabalho: Claro": "at work: Claro",
    "no trabalho": "at work",
    "BM25, embeddings e reranker": "BM25, embeddings and reranker",
    "Modelagem e decisão": "Modeling and decisions",
    "Monte Carlo e fluxo de caixa descontado": "Monte Carlo and discounted cash flow",
    "mestrado na Universidad Isabel I": "master's at Universidad Isabel I",
    "Modelo de escolha (logit)": "Choice model (logit)",
    "mestrado na ITAérea": "master's at ITAérea",
    "Modelagem financeira em Excel": "Financial modeling in Excel",
    "capstone de Wharton": "Wharton capstone",
    "Wharton e os dois mestrados": "Wharton and both master's degrees",
    "Qualidade e publicação": "Quality and publishing",
    "pytest e Hypothesis": "pytest and Hypothesis",
    "ode-alfa e Toolkit": "ode-alfa and the Toolkit",
    "mypy e ruff": "mypy and ruff",
    "PyPI com Trusted Publishing": "PyPI with Trusted Publishing",
    "GitHub Actions e CodeQL": "GitHub Actions and CodeQL",
    "bibliotecas, painéis e mestrados": "libraries, dashboards and master's repos",
    "trilha Python no navegador": "in-browser Python track",
    // Rodapé
    'Ciência de dados, machine learning e IA aplicados a problemas reais do Brasil, com dados públicos, avaliação honesta e código aberto.': 'Data science, machine learning and AI applied to real Brazilian problems, with public data, honest evaluation and open code.',
    'Pesquisa, bibliotecas Python e tecnologia para autonomia, desenvolvidas em público.': 'Research, Python libraries and technology for autonomy, built in public.',
    'Dados públicos da ANAC e do Comex Stat (MDIC), atualizados toda semana por GitHub Actions; o agente de visão computacional usa dados gerados pelo próprio jogo. Site estático feito à mão, sem cookies e sem rastreadores.': 'Public data from ANAC and Comex Stat (MDIC), refreshed every week by GitHub Actions; the computer vision agent uses data generated by the game itself. A static, hand-made site with no cookies and no trackers.',
    'Trabalho': 'Work',
    'Painéis e demos': 'Dashboards and demos',
    'Comércio exterior até 2030': 'Brazilian trade to 2030',
    'IA que joga sozinha': 'AI that plays by itself',
    'Carros que evoluem': 'Cars that evolve',
    'Como um LLM pensa': 'How an LLM thinks',
    'Com e sem RAG': 'With and without RAG',
    // Calendário revisado e Technology for Human Autonomy
    'Prazos · jan–jun 2027': 'Timeline · Jan–Jun 2027',
    'v1.0 jun/2027': 'v1.0 Jun 2027',
    'Prazos · jul–dez 2027': 'Timeline · Jul–Dec 2027',
    'início jul/2027': 'starts Jul 2027',
    'Prazos · jan–jun 2028': 'Timeline · Jan–Jun 2028',
    'v1.0 jun/2028': 'v1.0 Jun 2028',
    'Prazos · jul–dez 2028': 'Timeline · Jul–Dec 2028',
    'início jul/2028': 'starts Jul 2028',
    'Prazos · jan–jun 2029': 'Timeline · Jan–Jun 2029',
    'v1.0 jun/2029': 'v1.0 Jun 2029',
    'jan': 'Jan',
    'v0.1 · 10 jan 2027': 'v0.1 · Jan 10, 2027',
    'v0.1 · 21 fev 2027': 'v0.1 · Feb 21, 2027',
    'v0.1 · 7 mar 2027': 'v0.1 · Mar 7, 2027',
    'v0.1 · 21 mar 2027': 'v0.1 · Mar 21, 2027',
    'v0.1 · 4 abr 2027': 'v0.1 · Apr 4, 2027',
    'Dez pacotes Python pequenos e independentes, um a cada uma ou duas semanas, cada um com repositório, testes e publicação próprios no PyPI. Correm em paralelo aos projetos maiores.': 'Ten small, independent Python packages, one every one or two weeks, each with its own repository, tests and PyPI release. They run alongside the larger projects.',
    'v0.1 · 18 abr 2027': 'v0.1 · Apr 18, 2027',
    'Gráficos e tabelas navegáveis por teclado e leitor de tela, com resumo estatístico exato': 'Charts and tables navigable by keyboard and screen reader, with exact statistical summaries',
    'v0.1 · 2 mai 2027': 'v0.1 · May 2, 2027',
    'alpha 0.1.0a3 · 9 dez 2026': 'alpha 0.1.0a3 · Dec 9, 2026',
    'alpha 0.1.0a1 · 9 dez 2026': 'alpha 0.1.0a1 · Dec 9, 2026',
    'alpha 0.1.0a2 · 9 dez 2026': 'alpha 0.1.0a2 · Dec 9, 2026',
    'alpha publicado': 'alpha released',
    'Audita PDFs e DOCX e gera HTML acessível sem perder a origem nem esconder lacunas': 'Audits PDFs and DOCX and produces accessible HTML without losing provenance or hiding gaps',
    'Mede a complexidade de textos públicos e confere se a revisão preservou fatos e prazos': 'Measures the complexity of public texts and checks that a rewrite kept facts and deadlines',
    'v0.1 · 16 mai 2027': 'v0.1 · May 16, 2027',
    'Detecta e reduz a exposição acidental de dados pessoais em arquivos e textos, localmente': 'Detects and reduces accidental exposure of personal data in files and text, locally',
    'v0.1 · 30 mai 2027': 'v0.1 · May 30, 2027',
    'Cruza produto e lote com recalls e alertas oficiais, indicando a data de atualização': 'Matches product and batch against official recalls and alerts, stating data freshness',
    'v0.1 · 8 ago 2027': 'v0.1 · Aug 8, 2027',
    'Ajuda cidadãos a localizar direitos e serviços públicos com regras versionadas e revisadas': 'Helps citizens find rights and public services using versioned, reviewed rules',
    'v0.1 · 31 out 2027': 'v0.1 · Oct 31, 2027',
    'Informação oficial sobre acesso a medicamentos: apresentações, programas e preços': 'Official information on access to medicines: presentations, programmes and prices',
    'v0.1 · 9 jan 2028': 'v0.1 · Jan 9, 2028',
    'Caminhos de aprendizagem entre ocupações a partir de competências, com explicações': 'Learning paths between occupations based on skills, with explanations',
    'v0.1 · 30 abr 2028': 'v0.1 · Apr 30, 2028',
    'Conhecimento e exercícios num servidor local que funciona sem internet': 'Knowledge and exercises on a local server that works without internet',
    'v0.1 · 23 jul 2028': 'v0.1 · Jul 23, 2028',
    'Assistente local para profissionais com deficiência analisarem dados com autonomia': 'Local assistant that helps professionals with disabilities analyse data independently',
    'pacote': 'package',
    'planejado': 'planned',
    'alpha no PyPI': 'alpha on PyPI',
    '2 de 10 no PyPI': '2 of 10 on PyPI',
    '1 de 10 no PyPI': '1 of 10 on PyPI',
    '5 aceitas': '5 merged',
    'Cards anteriores': 'Previous cards',
    'Próximos cards': 'Next cards',
    'plataforma': 'platform',
    'Cinco pacotes e cinco plataformas para ampliar autonomia, compreensão e acesso a serviços: gráficos e documentos acessíveis, linguagem simples, proteção de dados pessoais, segurança do consumidor, direitos, medicamentos, carreira, conhecimento offline e análise de dados assistiva. Execução local, privacidade por padrão e teste com pessoas antes de qualquer piloto.': 'Five packages and five platforms that expand autonomy, understanding and access to services: accessible charts and documents, plain language, personal data protection, consumer safety, civic rights, medicines, careers, offline knowledge and assistive data analysis. Local-first, private by default and tested with people before any pilot.',
    'Impacto humano': 'Human impact',
    'Índice, calendário e governança': 'Index, schedule and governance',

    // Mais no GitHub
    'Mais no GitHub': 'More on GitHub',
    'Projetos a caminho e estudos com código': 'Projects on the way and studies with code',
    'Em construção': 'In progress',
    'em construção': 'in progress',
    'RAG com avaliação quantitativa': 'RAG with quantitative evaluation',
    'Perguntas e respostas sobre documentos públicos com busca híbrida, reranker e citação da fonte, medindo recuperação e fidelidade das respostas.':
      'Question answering over public documents with hybrid search, a reranker and source citations, measuring retrieval and answer faithfulness.',
    'Previsão com deep learning': 'Forecasting with deep learning',
    'Séries temporais em PyTorch, comparando LSTM e Transformer com modelos clássicos, com dados externos e intervalos de incerteza.':
      'Time series in PyTorch, comparing LSTM and Transformer with classical models, using external data and uncertainty intervals.',
    'Estudos com código': 'Studies with code',
    'Tutoriais do LinkedIn': 'LinkedIn tutorials',
    'Código dos artigos, como "Previsão Não É Magia" e árvores de decisão do zero com Polars.': 'Code for the articles, such as "Previsão Não É Magia" (Forecasting Isn\'t Magic) and decision trees from scratch with Polars.',
    'Gráficos do artigo sobre visualização de dados com Python.': 'Charts from the article on data visualization with Python.',
    'Receita de bagagem extra com Pandas e ML; comparação entre SHAP e LIME.': 'Extra-baggage revenue with Pandas and ML; SHAP vs. LIME comparison.',
    'Fundamentos de machine learning: árvores, SVM, KNN, PCA, clusterização e viés-variância.': 'Machine learning fundamentals: trees, SVM, KNN, PCA, clustering and bias-variance.',

    // Textos (a seção é gerada por scripts/atualizar_artigos.py)
    'Ver tudo no Medium': 'See everything on Medium',
    'Categorias de textos': 'Writing categories',
    'Deep learning, IA e RAG': 'Deep learning, AI and RAG',
    'IA e escrita': 'AI and writing',
    'Data science e dados': 'Data science and data',
    'Python e programação': 'Python and programming',
    'Gestão e negócios': 'Management and business',
    'Crônicas pessoais': 'Personal essays',
    'Contos': 'Fiction',
    'Algoritmos explicados pela intuição e pela geometria: regressão, árvores, SVM, KNN, clusterização, anomalias e explicabilidade.': 'Algorithms explained through intuition and geometry: regression, trees, SVM, KNN, clustering, anomalies and explainability.',
    'Redes neurais, sistemas de recomendação, RAG e previsão com deep learning, sem mágica.': 'Neural networks, recommender systems, RAG and deep learning forecasting, no magic.',
    'Detectores de IA, autoria, marcas d’água e como usar IA para editar sem perder a própria voz.': 'AI detectors, authorship, watermarks, and how to edit with AI without losing your own voice.',
    'Carreira, arquitetura de dados, governança, bancos NoSQL e por que projetos de dados falham.': 'Career, data architecture, governance, NoSQL databases, and why data projects fail.',
    'Tutoriais de Python para dados (Pandas, NumPy, Polars, Matplotlib, Seaborn, séries temporais) e a passagem de Python para JavaScript.': 'Python tutorials for data (Pandas, NumPy, Polars, Matplotlib, Seaborn, time series) and the move from Python to JavaScript.',
    'Estudos de caso de estratégia e marketing.': 'Strategy and marketing case studies.',
    'Textos em primeira pessoa sobre saúde, rotina e recomeços.': 'First-person pieces about health, routine and starting over.',
    'Uma mensagem de áudio de uma amiga morta há treze anos': 'A voice message from a friend who died thirteen years ago',
    'Ficção em séries curtas, publicadas parte por parte. O link abre a primeira parte.': 'Short fiction serials, published part by part. The link opens part one.',
    'Uma história do universo de The People Who Look Away': 'A story set in the world of The People Who Look Away',
    'Inspirada em “Ugly” e “Lonely”, do 2NE1': 'Inspired by “Ugly” and “Lonely” by 2NE1',
    'As horas depois de uma má notícia e a decisão de transformar a solidão em culpa': 'The hours after bad news, and the choice to turn loneliness into guilt',
    'Inspirada em “Would’ve, Could’ve, Should’ve”': 'Inspired by “Would’ve, Could’ve, Should’ve”',
    'As versões de nós que deixamos para trás e as pessoas que se lembram delas': 'The versions of ourselves we leave behind, and the people who remember them',
    'Perda, um amor inacabado e o preço de voltar': 'Loss, an unfinished love, and the price of coming back',
    'Inspirada em “Delilah”, de Florence + the Machine': 'Inspired by “Delilah” by Florence + the Machine',

    // Certificações
    'Certificações': 'Certifications',
    '14 badges verificados no Credly. Clique em um para ver a verificação.': '14 verified badges on Credly. Click one to see its verification.',
    'Ver perfil no Credly': 'See Credly profile',
    'certificado profissional · avançado': 'professional certificate · advanced',
    'Programa de 10 cursos: ferramentas e metodologia, Python, SQL, análise e visualização de dados, machine learning e um projeto final aplicado.':
      'A 10-course program: tools and methodology, Python, SQL, data analysis and visualization, machine learning, and an applied capstone project.',

    // Trabalhos acadêmicos
    'Acadêmico': 'Academic',
    'Trabalhos acadêmicos': 'Academic work',
    'A pesquisa da pós em andamento e o projeto final da formação em ciência de dados da IBM.': "My ongoing graduate research and the final project of IBM's data science program.",
    'concluído': 'completed',
    'Pouso do Falcon 9: o capstone da IBM, revisitado': 'Falcon 9 landing: the IBM capstone, revisited',
    'Projeto final do IBM Data Science Professional Certificate': 'Final project of the IBM Data Science Professional Certificate',
    'Prever se o primeiro estágio do Falcon 9 volta inteiro, com dados da API da SpaceX, SQL, mapas, dashboard e quatro modelos. Revi o projeto com o que eu faria hoje: entender o rótulo, medir a incerteza e validar na ordem do tempo.':
      'Predicting whether the Falcon 9 first stage comes back in one piece, with SpaceX API data, SQL, maps, a dashboard and four models. I revisited it with what I would do today: understand the label, measure uncertainty and validate in time order.',
    'Ver o projeto revisitado →': 'See the revisited project →',
    'em desenvolvimento': 'in progress',
    'publicado no PyPI': 'on PyPI',
    'v0.3.0 · 5 dez 2026': 'v0.3.0 · Dec 5, 2026',
    'Validação offline de CPF e CNPJ, inclusive o alfanumérico, em lote (CSV e Parquet), com scanner de código e auditoria de migração': 'Offline CPF and CNPJ validation, including the alphanumeric CNPJ, in batch (CSV and Parquet), with a code scanner and migration audit',
    'Unicamp · Faculdade de Tecnologia · 2026': 'Unicamp · School of Technology · 2026',
    'A Geometria dos Dados': 'The Geometry of Data',
    'Pós-graduação em Engenharia e Administração de Banco de Dados': 'Graduate program in Database Engineering and Administration',
    'Como a geometria dos dados (dimensionalidade intrínseca e espaços métricos) pode reduzir o custo das consultas em bancos de dados vetoriais sem perder qualidade na recuperação. A avaliação experimental usa 2,68 milhões de textos da Wikipédia (Natural Questions / BEIR) representados em vetores de 384 dimensões.':
      'How the geometry of data (intrinsic dimensionality and metric spaces) can lower query cost in vector databases without losing retrieval quality. The experiments use 2.68 million Wikipedia passages (Natural Questions / BEIR) represented as 384-dimensional vectors.',
    'Bancos de dados vetoriais': 'Vector databases',
    'Espaços métricos': 'Metric spaces',
    'Redução de dimensionalidade': 'Dimensionality reduction',

    // Experiência e formação
    'Foto de Yury Cavalcante': 'Photo of Yury Cavalcante',
    'em andamento': 'in progress',
    'Experiência': 'Experience',
    'Desde 2007 trabalhando com dados em telecomunicações, aviação, bens de consumo, bebidas e educação.': 'Working with data since 2007 in telecom, aviation, consumer goods, beverages and education.',
    'Inteligência comercial, análise de performance e desenvolvimento de soluções de dados para o negócio.': 'Sales intelligence, performance analysis and building data solutions for the business.',
    'mar/2026 – atual': 'Mar 2026 – present',
    'jan/2025 – mar/2026': 'Jan 2025 – Mar 2026',
    'Indicadores de receita não aeronáutica e comerciais do Aeroporto de Salvador, como gasto e receita por passageiro, yield e taxa de ocupação, e acompanhamento do plano de negócios de longo prazo.': 'Non-aeronautical revenue and commercial KPIs for Salvador Airport, such as spend and revenue per passenger, yield and occupancy rate, and tracking of the long-term business plan.',
    'mai/2021 – dez/2024': 'May 2021 – Dec 2024',
    'KPIs do canal de recarga na Bahia, painel diário de resultados dos distribuidores e definição de metas de vendas a partir do histórico e das comissões.': 'Recharge channel KPIs in Bahia, a daily distributor results dashboard, and sales targets set from historical data and commissions.',
    'fev/2017 – mai/2021': 'Feb 2017 – May 2021',
    'Painéis de indicadores acadêmicos, de RH e financeiros, e acompanhamento de rankings e avaliações como QS Stars, ENADE e IGC.': 'Dashboards of academic, HR and financial indicators, and tracking of rankings and assessments such as QS Stars, ENADE and IGC.',
    'Analista de dados · indicadores internacionais de educação': 'Data Analyst · international education KPIs',
    'jul/2016 – jan/2017': 'Jul 2016 – Jan 2017',
    'Início de carreira (2007 a 2016)': 'Early career (2007 to 2016)',
    'Auditorias SOX e ISO 9001 e acompanhamento do plano de negócios nas regionais Bahia/Sergipe, Nordeste e São Paulo.': 'SOX and ISO 9001 audits and business plan monitoring across the Bahia/Sergipe, Northeast and São Paulo regions.',
    'Auditor interno · dados e KPIs': 'Internal Auditor · data and KPIs',
    'mar/2015 – mar/2016': 'Mar 2015 – Mar 2016',
    'Indicadores de vendas, churn e portabilidade, metas e abastecimento dos centros de distribuição do Pará, Amazonas e Maranhão, e controle do orçamento regional.': 'Sales, churn and portability KPIs, targets and supply for distribution centers in Pará, Amazonas and Maranhão, and regional budget control.',
    'Analista de dados · BI e inteligência comercial': 'Data Analyst · BI and commercial intelligence',
    'dez/2012 – fev/2015': 'Dec 2012 – Feb 2015',
    'Análise por ponto de venda, participação de mercado e preços com dados Nielsen, e apoio ao orçamento e ao P&L da área comercial.': 'Point-of-sale analysis, market share and pricing with Nielsen data, and support for the commercial budget and P&L.',
    'Analista de dados · performance comercial': 'Data Analyst · commercial performance',
    'abr/2011 – nov/2012': 'Apr 2011 – Nov 2012',
    'Auditorias de sistemas de qualidade em montadoras e inspeções para os bancos das montadoras.': 'Quality system audits at automakers and inspections for automaker banks.',
    'Auditor de certificação · indústria automotiva': 'Certification Auditor · automotive industry',
    'set/2010 – abr/2011': 'Sep 2010 – Apr 2011',
    'Painéis de controle gerencial e indicadores de qualidade (Seis Sigma e metas da Anatel).': 'Management dashboards and quality indicators (Six Sigma and Anatel targets).',
    'Estagiário de análise de dados · Qualidade': 'Data Analysis Intern · Quality',
    'nov/2008 – out/2010': 'Nov 2008 – Oct 2010',
    'Indicadores de qualidade e implantação da ISO 9001 na área de licitações.': 'Quality indicators and ISO 9001 implementation in the bidding department.',
    'Estagiário de análise de dados · Licitações': 'Data Analysis Intern · Bidding',
    'mai/2007 – out/2008': 'May 2007 – Oct 2008',
    'Formação e estudos': 'Education and studies',
    'O que estou estudando agora e as especializações que já concluí.': 'What I am studying now and the specializations I have completed.',
    'Estudando agora': 'Studying now',
    'Especialização em Engenharia e Administração de Banco de Dados': 'Specialization in Database Engineering and Administration',
    'abr/2025 – mai/2027': 'Apr 2025 – May 2027',
    'Especialização em Engenharia de Software com IA Aplicada': 'Specialization in Software Engineering with Applied AI',
    'set/2026 – out/2027': 'Sep 2026 – Oct 2027',
    'Pós-graduação em Market Intelligence & Decision-Making': 'Graduate program in Market Intelligence & Decision-Making',
    'Especializações concluídas': 'Completed specializations',
    '4 cursos': '4 courses',
    'jan/2024 – ago/2024': 'Jan 2024 – Aug 2024',
    '5 cursos': '5 courses',
    'jul/2023 – jan/2024': 'Jul 2023 – Jan 2024',
    'Ver o projeto final revisitado →': 'See the revisited final project →',
    'Outras certificações': 'Other certifications',
    'Idiomas': 'Languages',
    'Português (nativo)': 'Portuguese (native)',
    'Inglês (profissional)': 'English (full professional)',
    'Espanhol (básico)': 'Spanish (elementary)',
    'Formação': 'Education',

    // Contato e rodapé
    'Vamos conversar': "Let's talk",
    'Para conversar sobre dados, vagas ou projetos, me chame no LinkedIn. Todo o código está no GitHub.': 'To talk about data, roles or projects, reach me on LinkedIn. All the code is on GitHub.',
    'Ciência de dados e machine learning com dados públicos brasileiros, avaliação honesta e código aberto.': 'Data science and machine learning with Brazilian public data, honest evaluation and open-source code.',
    'Painéis': 'Dashboards',
    'Atrasos de voos': 'Flight delays',
    'Comércio exterior': 'Foreign trade',
    'Agente que joga': 'Game-playing agent',
    'Dados públicos da ANAC e do Comex Stat (MDIC); o agente de visão computacional usa dados gerados pelo próprio jogo. Página feita à mão, sem rastreadores.':
      'Public data from ANAC and Comex Stat (MDIC); the computer vision agent uses data generated by the game itself. Handmade page, no trackers.',

    // Rótulos dos mini gráficos (desenhados por JavaScript)
    'menor risco': 'lowest risk',
    'maior risco': 'highest risk',
    'não detectada': 'not detected',
    'ave': 'bird',
    'aves': 'birds',
    'Busca aleatória': 'Random search',
    'GPT-2 (inglês)': 'GPT-2 (English)',
    'GPT-2 português': 'GPT-2 Portuguese',
  };

  // Páginas internas podem trazer os próprios textos (window.I18N_EXTRA) antes de carregar este arquivo
  Object.assign(EN, window.I18N_EXTRA || {});

  const MESES = { jan: 'Jan', fev: 'Feb', mar: 'Mar', abr: 'Apr', mai: 'May', jun: 'Jun', jul: 'Jul', ago: 'Aug', set: 'Sep', out: 'Oct', nov: 'Nov', dez: 'Dec' };
  const mes = (m, a) => `${MESES[m] || m} ${a}`;
  // Textos com números que mudam sempre que os artigos são atualizados
  const REGRAS = [
    [/^meta (\d+) (\w{3}) (\d{4})$/, (_, d, m, a) => `target ${MESES[m] || m} ${d}, ${a}`],
    [/^lançado em (\d+) (\w{3}) (\d{4}) · (.+)$/, (_, d, m, a, v) => `released ${MESES[m] || m} ${d}, ${a} · ${v}`],
    [/^(\w{3})\/(\d{4})$/, (_, m, a) => mes(m, a)],
    [/^Coursera · IBM · (\w{3})\/(\d{4})$/, (_, m, a) => `Coursera · IBM · ${mes(m, a)}`],
    [/^(\w{3})\/(\d{4}) · (português|inglês)(?: · (\d+) partes)?$/, (_, m, a, l, p) =>
      `${mes(m, a)} · ${l === 'inglês' ? 'English' : 'Portuguese'}${p ? ` · ${p} parts` : ''}`],
    [/^(\d+) textos publicados no Medium, de (\w{3})\/(\d{4}) a (\w{3})\/(\d{4}): artigos técnicos, tutoriais, crônicas e contos\.$/, (_, n, m1, a1, m2, a2) =>
      `${n} pieces published on Medium, from ${mes(m1, a1)} to ${mes(m2, a2)}: technical articles, tutorials, essays and fiction.`],
  ];

  const traduz = (pt) => {
    if (Object.prototype.hasOwnProperty.call(EN, pt)) return EN[pt];
    for (const [re, fn] of REGRAS) if (re.test(pt)) return pt.replace(re, fn);
    return null;
  };

  const raiz = document.documentElement;
  const META = {
    pt: { title: document.title, desc: document.querySelector('meta[name="description"]').content },
    en: window.I18N_META_EN || { title: 'Yury Cavalcante · Data Science', desc: 'Portfolio of Yury Cavalcante: end-to-end projects in machine learning, computer vision, genetic algorithms, time series and data analysis, with honest evaluation and open-source code.' },
  };
  const originais = new Map();   // nó de texto → texto em português
  let idioma = 'pt';

  // Função usada pelos mini gráficos: traduz um rótulo e diz o idioma atual
  window.t = (s) => (idioma === 'en' ? traduz(s) ?? s : s);
  window.idioma = () => idioma;

  function aplicar(novo) {
    idioma = novo;
    raiz.lang = novo === 'en' ? 'en' : 'pt-BR';
    document.title = META[novo].title;
    document.querySelector('meta[name="description"]').content = META[novo].desc;

    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest('script, style, svg[data-viz], .txt-t, [data-auto]') || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n; (n = w.nextNode());) {
      if (!originais.has(n)) originais.set(n, n.nodeValue);
      const pt = originais.get(n);
      const chave = pt.replace(/\s+/g, ' ').trim();
      const en = novo === 'en' ? traduz(chave) : null;
      n.nodeValue = en == null ? pt : pt.replace(pt.trim(), () => en);   // mantém os espaços das pontas
    }
    for (const nome of ['aria-label', 'alt']) {
      for (const el of document.querySelectorAll(`[${nome}]`)) {
        const chave = el.getAttribute(`data-pt-${nome}`) ?? el.getAttribute(nome);
        if (!el.hasAttribute(`data-pt-${nome}`)) el.setAttribute(`data-pt-${nome}`, chave);
        el.setAttribute(nome, novo === 'en' ? traduz(chave) ?? chave : chave);
      }
    }
    for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.lang === novo));
    document.dispatchEvent(new CustomEvent('idioma', { detail: novo }));
  }

  // Idioma inicial: ?lang= na URL, depois a escolha salva, depois o idioma do navegador
  const daUrl = new URLSearchParams(location.search).get('lang');
  let salvo = null;
  try { salvo = localStorage.getItem('idioma'); } catch (e) { /* armazenamento bloqueado */ }
  const inicial = ['pt', 'en'].includes(daUrl) ? daUrl
    : ['pt', 'en'].includes(salvo) ? salvo
    : (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';

  for (const b of document.querySelectorAll('.lang button')) {
    b.addEventListener('click', () => {
      aplicar(b.dataset.lang);
      try { localStorage.setItem('idioma', b.dataset.lang); } catch (e) { /* ignora */ }
      const u = new URL(location.href);
      if (u.searchParams.has('lang')) { u.searchParams.set('lang', b.dataset.lang); history.replaceState(null, '', u); }
    });
  }
  if (inicial !== 'pt') aplicar(inicial);
})();
