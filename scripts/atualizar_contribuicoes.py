"""Atualiza a seção Contribuições do site com os PRs aceitos em projetos de outras pessoas.

Busca no GitHub os PRs do usuário aceitos (merged) em repositórios que não são dele, da mais
nova para a mais velha, e reescreve:
  - em index.html, o trecho entre <!-- contribuicoes:inicio --> e <!-- contribuicoes:fim -->
    (o contador e os cards);
  - em i18n.js, o trecho entre // contribuicoes:inicio e // contribuicoes:fim (as traduções);
  - o ?v= do i18n.js nas páginas, quando as traduções mudam.

Os textos vêm do mesmo arquivo do README do perfil (YUCAVALCANTE/YUCAVALCANTE,
assets/contribuicoes.json); CONTRIBUICOES_JSON aponta para um arquivo local, se preciso.
Um PR que não esteja lá entra com o próprio título.

Uso: python scripts/atualizar_contribuicoes.py   (usa GITHUB_TOKEN ou GH_TOKEN, se houver)
"""

import hashlib
import html
import json
import os
import pathlib
import re
import urllib.parse
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[1]
USUARIO = os.environ.get("PERFIL_USUARIO", "YUCAVALCANTE")
TEXTOS_URL = f"https://raw.githubusercontent.com/{USUARIO}/{USUARIO}/main/assets/contribuicoes.json"
BUSCA = f"is:pr author:{USUARIO} is:merged -user:{USUARIO}"
PAGINAS = ["index.html", "capstone-spacex/index.html"]
HTML_INICIO, HTML_FIM = "<!-- contribuicoes:inicio -->", "<!-- contribuicoes:fim -->"
JS_INICIO, JS_FIM = "// contribuicoes:inicio", "// contribuicoes:fim"
MESES_PT = "jan fev mar abr mai jun jul ago set out nov dez".split()
MESES_EN = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()


def pedir(url: str):
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json",
                                               "User-Agent": "site-contribuicoes"})
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token and url.startswith("https://api.github.com/"):
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def buscar() -> list:
    itens, pagina = [], 1
    while True:
        dados = pedir("https://api.github.com/search/issues?" +
                      urllib.parse.urlencode({"q": BUSCA, "per_page": 100, "page": pagina}))
        itens += dados.get("items", [])
        if len(itens) >= dados.get("total_count", 0) or not dados.get("items"):
            break
        pagina += 1
    prs = []
    for it in itens:
        merged = (it.get("pull_request") or {}).get("merged_at")
        if merged:
            prs.append({"repo": it["repository_url"].split("/repos/", 1)[1], "numero": it["number"],
                        "titulo": it["title"], "url": it["html_url"], "data": merged[:10]})
    prs.sort(key=lambda p: (p["data"], p["numero"]), reverse=True)
    return prs


def textos() -> dict:
    local = os.environ.get("CONTRIBUICOES_JSON")
    dados = json.loads(pathlib.Path(local).read_text(encoding="utf-8")) if local else pedir(TEXTOS_URL)
    return dados["contribuicoes"]


def completar(prs: list) -> list:
    tx = textos()
    for p in prs:
        t = tx.get(f"{p['repo']}#{p['numero']}", {})
        titulo = re.sub(r"^\w+(\([^)]*\))?!?:\s*", "", p["titulo"]).strip()
        titulo = titulo[:1].upper() + titulo[1:]
        p["nome"] = t.get("nome") or p["repo"].split("/")[1]
        p["descricao"] = t.get("descricao") or {"pt": titulo, "en": titulo}
        p["status"] = t.get("status") or {"pt": "aceito", "en": "merged"}
    return prs


def data_pt(iso: str) -> str:
    a, m, d = (int(x) for x in iso.split("-"))
    return f"{d} {MESES_PT[m - 1]} {a}"


def data_en(iso: str) -> str:
    a, m, d = (int(x) for x in iso.split("-"))
    return f"{MESES_EN[m - 1]} {d}, {a}"


def bloco_html(prs: list, recuo: str) -> str:
    e = html.escape
    cards = [
        f'{recuo}  <article class="lib pub"><span class="lib-n">{i:02d}</span><b><a class="lib-a" '
        f'href="{e(p["url"])}">{e(p["nome"])}</a></b><span class="lib-c"><code>{e(p["repo"])} #{p["numero"]}</code></span>'
        f'<span class="lib-d">{e(p["descricao"]["pt"])}</span><span class="lib-q">{data_pt(p["data"])}</span>'
        f'<span class="lib-rod"><span class="lib-st ativo">{e(p["status"]["pt"])}</span></span></article>'
        for i, p in enumerate(prs, 1)]
    return "\n".join([
        HTML_INICIO,
        f'{recuo}<div class="libs-nav"><span>{len(prs)} aceitas</span><button type="button" class="libs-btn" '
        f'data-dir="-1" aria-label="Cards anteriores">←</button><button type="button" class="libs-btn" '
        f'data-dir="1" aria-label="Próximos cards">→</button></div>',
        f'{recuo}<div class="libs">',
        *cards,
        f'{recuo}</div>',
        f'{recuo}{HTML_FIM}'])


def bloco_js(prs: list, recuo: str) -> str:
    pares = {f"{len(prs)} aceitas": f"{len(prs)} merged"}
    for p in prs:
        pares[p["descricao"]["pt"]] = p["descricao"]["en"]
        pares[p["status"]["pt"]] = p["status"]["en"]
        pares[data_pt(p["data"])] = data_en(p["data"])
    linhas = [f"{recuo}{json.dumps(pt, ensure_ascii=False)}: {json.dumps(en, ensure_ascii=False)}," for pt, en in pares.items()]
    return "\n".join([JS_INICIO + " (gerado por scripts/atualizar_contribuicoes.py)", *linhas, f"{recuo}{JS_FIM}"])


def trocar(caminho: pathlib.Path, inicio: str, fim: str, gerar) -> bool:
    texto = caminho.read_text(encoding="utf-8")
    i, f = texto.index(inicio), texto.index(fim) + len(fim)
    linha = texto.rfind("\n", 0, i) + 1
    recuo = texto[linha:i]
    novo = texto[:i] + gerar(recuo) + texto[f:]
    if novo == texto:
        return False
    caminho.write_text(novo, encoding="utf-8", newline="\n")
    return True


def main() -> None:
    prs = completar(buscar())
    if not prs:
        raise SystemExit("Nenhuma contribuição aceita encontrada; nada foi alterado.")
    mudou_html = trocar(RAIZ / "index.html", HTML_INICIO, HTML_FIM, lambda r: bloco_html(prs, r))
    i18n = RAIZ / "i18n.js"
    mudou_js = trocar(i18n, JS_INICIO, JS_FIM, lambda r: bloco_js(prs, r))
    if mudou_js:
        versao = "c" + hashlib.sha1(i18n.read_bytes()).hexdigest()[:8]
        for pagina in PAGINAS:
            caminho = RAIZ / pagina
            texto = caminho.read_text(encoding="utf-8")
            caminho.write_text(re.sub(r"i18n\.js\?v=[\w-]+", f"i18n.js?v={versao}", texto),
                               encoding="utf-8", newline="\n")
    print(f"{len(prs)} contribuições ({'mudou' if mudou_html or mudou_js else 'sem mudanças'}): " +
          ", ".join(f"{p['repo']}#{p['numero']}" for p in prs))


if __name__ == "__main__":
    main()
