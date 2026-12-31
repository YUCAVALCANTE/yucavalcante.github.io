# yucavalcante.github.io

Site pessoal de Yury Cavalcante, publicado pelo GitHub Pages.

| Caminho | Conteúdo |
|---|---|
| `/` | Página inicial do portfólio |
| `/voos/` | Dashboard interativo de atrasos de voos (dados da ANAC) |
| `/comercio-exterior-brasileiro/` | Vem do repositório [comercio-exterior-brasileiro](https://github.com/YUCAVALCANTE/comercio-exterior-brasileiro), que publica a pasta `docs/` |

## Adicionar um projeto à vitrine

1. Ligue o GitHub Pages no repositório do projeto (**Settings → Pages**). Ele passa a ser servido em `yucavalcante.com/<nome-do-repositório>/`. Um projeto pequeno, como `rede-neural/`, pode ser só uma pasta deste repositório.
2. Em `index.html`, na seção `#projetos`, copie um botão de `.pq-lista` e um `<article class="pq-item">`, com o mesmo `data-projeto` nos dois. Acrescente o link ao menu "Projetos" (`#projeto-<nome>`) e ajuste o número de perguntas no texto da seção.
3. Acrescente os dados em `scripts/atualizar_vitrine.py` e rode `python scripts/atualizar_vitrine.py`.
4. Em `projetos.js`, acrescente a mesma chave em `PROJETOS`: a legenda, os controles e a formação dos círculos, com as frases em português e inglês.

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

## Jogo Coral.py

O jogo mudou para o próprio repositório, [YUCAVALCANTE/coral-py](https://github.com/YUCAVALCANTE/coral-py), publicado em https://yucavalcante.com/coral-py/. Lá ficam o código, as lições, os testes, o banco de dados e as instruções de login. Aqui ficam só o cartão na seção Open source da página inicial e os endereços antigos `/python/` e `/python/jogo/`, que redirecionam para o novo (mantendo `?` e `#`, para o retorno do login continuar funcionando). O progresso de quem já jogava não se perde: fica no mesmo domínio.

## Jogo Silk.web

O irmão do Coral.py, para HTML, CSS e JavaScript, fica em [YUCAVALCANTE/silk-web](https://github.com/YUCAVALCANTE/silk-web), publicado em https://yucavalcante.com/silk-web/. Ele substituiu o Coral Web: o repositório [YUCAVALCANTE/coral-web](https://github.com/YUCAVALCANTE/coral-web) agora só redireciona `/coral-web/...` para o mesmo caminho no Silk.web. Aqui fica só o cartão na seção Open source (`img/silk-web-capa.png`).

## Domínio próprio

1. No DNS do domínio, crie quatro registros **A** para `@` apontando para `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`, e um **CNAME** `www` → `yucavalcante.github.io`.
2. Em **Settings → Pages → Custom domain**, informe o domínio e marque **Enforce HTTPS** quando o certificado ficar pronto.
