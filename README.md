# yucavalcante.github.io

Site pessoal de Yury Cavalcante, publicado pelo GitHub Pages.

| Caminho | Conteúdo |
|---|---|
| `/` | Página inicial do portfólio |
| `/voos/` | Dashboard interativo de atrasos de voos (dados da ANAC) |
| `/comercio-exterior-brasileiro/` | Vem do repositório [comercio-exterior-brasileiro](https://github.com/YUCAVALCANTE/comercio-exterior-brasileiro), que publica a pasta `docs/` |

## Adicionar um projeto à vitrine

1. Ligue o GitHub Pages no repositório do projeto (**Settings → Pages**). Ele passa a ser servido em `yucavalcante.com/<nome-do-repositório>/`.
2. Em `index.html`, copie um `<article class="card">` e troque os textos e os links.
3. Para o mini gráfico, acrescente uma função em `desenhos` (no fim de `index.html`) e os dados em `scripts/atualizar_vitrine.py`, depois rode `python scripts/atualizar_vitrine.py`. Sem gráfico, apague a `<figure>` do card.

## Português e inglês

A página inicial tem um botão **PT / EN** no topo. O texto em português fica no `index.html`; as traduções ficam em `i18n.js`, num dicionário cuja chave é o texto em português.

- Ao mudar ou acrescentar um texto no `index.html`, acrescente a tradução em `i18n.js` com o texto em português exatamente igual como chave. Sem tradução, o texto aparece em português também no modo inglês.
- Os títulos dos artigos do Medium não são traduzidos. A data, o idioma e a contagem de textos são traduzidos por regras, então `atualizar_artigos.py` continua funcionando sem mudanças; só descrições e subtítulos novos precisam de entrada no dicionário.
- O idioma inicial vem de `?lang=en` / `?lang=pt` na URL, depois da última escolha do visitante, depois do idioma do navegador. Para mandar o link em inglês: `https://yucavalcante.com/?lang=en`.

## Textos do Medium

A seção "Textos" da página inicial é gerada a partir de `dados/artigos.json`. Para incluir um texto novo, acrescente-o na categoria certa (mais recente primeiro; uma série de contos é um item só, com `partes`) e rode:

```bash
python scripts/atualizar_artigos.py
```

## Atualizar o dashboard de voos

O dashboard é gerado a partir do repositório [atrasos-voos-brasil](https://github.com/YUCAVALCANTE/atrasos-voos-brasil):

```bash
# no repositório atrasos-voos-brasil, depois de rodar o pipeline
python -m atrasos.dashboard_dados

# aqui
python scripts/atualizar_voos.py ../atrasos-voos-brasil
git add -A && git commit -m "Atualiza dados do dashboard" && git push
```

`voos/dash.js` reproduz, sobre arquivos JSON, a interface `dash` que a página do dashboard espera. Por isso o corpo da página (`dashboard/index.html`) é o mesmo do repositório atrasos-voos-brasil.

## Jogo Coral.py (`/python/jogo/`)

Um jogo de lições curtas (estilo app de idiomas, visual 8 bits), do `print` aos pacotes de dados e a uma árvore de decisão. O endereço antigo `/python/` só redireciona para o jogo. O nome do jogo e da mascote ficam na constante `JOGO`. O código do jogo é open source, sob a licença MIT (`python/jogo/LICENSE`), e aparece na seção Open source da página inicial. As lições ficam no array `UNITS` em `python/jogo/index.html`; cada lição tem `cards` (explicações em sequência, com `tx`, `code` opcional e `fig` opcional, um gráfico de `FIG` desenhado com os dados reais em `DADOS`) e `qs` (exercícios); cada exercício é `M` (múltipla escolha, resposta certa no índice indicado), `T` (digitar o resultado) ou `B` (montar com blocos).

O login é opcional: quem preferir joga sem conta e o progresso fica no navegador. Depois da 2ª lição, a Coral convida (uma vez, e de novo só 5 lições depois de um "agora não") a entrar com Google ou GitHub; ao entrar, o progresso do navegador se junta ao da conta, no Supabase. Enquanto `NUVEM.url` e `NUVEM.chave` estiverem vazios, o jogo abre sem cadastro e guarda o progresso só no navegador.

Para ligar o cadastro:

1. Em [supabase.com](https://supabase.com), crie um projeto (região São Paulo).
2. **SQL Editor → New query**: cole `python/jogo/supabase.sql` e clique em **Run**. Isso cria a tabela `progresso`, em que cada pessoa só lê e grava a própria linha.
3. No GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `https://yucavalcante.com`
   - Authorization callback URL: `https://<id-do-projeto>.supabase.co/auth/v1/callback`
   - Copie o **Client ID** e gere um **Client secret**.
4. No Supabase: **Authentication → Sign In / Providers → GitHub**: ative e cole o Client ID e o secret.
5. **Authentication → URL Configuration**: em Site URL, `https://yucavalcante.com/python/jogo/`; em Redirect URLs, acrescente também `http://localhost:8790/python/jogo/` para testar localmente.
6. **Project Settings → API**: copie a **Project URL** e a chave **anon / publishable** para `NUVEM` no começo do script de `python/jogo/index.html`. Essa chave é feita para ficar no navegador. **Nunca** use a `service_role`.

Para o login com Google: no [Google Cloud Console](https://console.cloud.google.com/), configure a tela de consentimento OAuth (tipo externo) e crie um **ID do cliente OAuth** do tipo **Aplicativo da Web**, com origens `https://yucavalcante.com` e `http://localhost:8790` e URI de redirecionamento `https://<id-do-projeto>.supabase.co/auth/v1/callback`. Depois ative **Google** em **Authentication → Sign In / Providers** no Supabase com o Client ID e o secret. O jogo só mostra os botões dos provedores que estiverem ativos no Supabase.

## Domínio próprio

1. No DNS do domínio, crie quatro registros **A** para `@` apontando para `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`, e um **CNAME** `www` → `yucavalcante.github.io`.
2. Em **Settings → Pages → Custom domain**, informe o domínio e marque **Enforce HTTPS** quando o certificado ficar pronto.
