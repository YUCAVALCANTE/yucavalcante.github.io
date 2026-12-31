"""Monta filmes.json com dados da Wikidata (domínio público, CC0). Uso: python streaming/coletar.py

Entram filmes com página em pelo menos 48 idiomas da Wikipédia, mais os brasileiros com pelo menos 7.
O número de idiomas serve de medida de fama.
"""
import csv
import io
import json
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from montar import montar

SPARQL = "https://query.wikidata.org/sparql"
TIPOS = "wd:Q11424 wd:Q202866 wd:Q24869 wd:Q506240 wd:Q29168811"
PROPS = {"genero": "P136", "direcao": "P57", "roteiro": "P58", "elenco": "P161", "pais": "P495", "tema": "P921", "serie": "P179"}


def consulta(q):
    corpo = urllib.parse.urlencode({"query": q}).encode()
    for tentativa in range(4):
        try:
            r = urllib.request.Request(SPARQL, corpo, {"Accept": "text/csv", "User-Agent": "recomendador-estudo/1.0"})
            with urllib.request.urlopen(r, timeout=65) as f:
                return list(csv.DictReader(io.StringIO(f.read().decode())))
        except OSError:
            if tentativa == 3:
                raise
            time.sleep(5 * (tentativa + 1))


def q(uri):
    return uri.rsplit("/", 1)[1]


def lotes(ids, n=200):
    ids = sorted(ids)
    return [" ".join("wd:" + i for i in ids[k:k + n]) for k in range(0, len(ids), n)]


def varias(modelo, ids):
    with ThreadPoolExecutor(3) as ex:
        return [r for parte in ex.map(lambda v: consulta(modelo.replace("LOTE", v)), lotes(ids)) for r in parte]


fama = {}
for r in consulta(f"SELECT DISTINCT ?f ?s WHERE {{ VALUES ?t {{ {TIPOS} }} ?f wdt:P31 ?t; wikibase:sitelinks ?s. FILTER(?s >= 48) }}"):
    fama[q(r["f"])] = int(r["s"])
for r in consulta(f"SELECT DISTINCT ?f ?s WHERE {{ VALUES ?t {{ {TIPOS} }} ?f wdt:P31 ?t; wdt:P495 wd:Q155; wikibase:sitelinks ?s. FILTER(?s >= 7) }}"):
    fama[q(r["f"])] = int(r["s"])

ligacoes = defaultdict(lambda: defaultdict(set))
for campo, p in PROPS.items():
    for r in varias(f"SELECT ?f ?v WHERE {{ VALUES ?f {{ LOTE }} ?f wdt:{p} ?v }}", fama):
        if "/entity/Q" in r["v"]:
            ligacoes[q(r["f"])][campo].add(q(r["v"]))
ano = {}
for r in varias("SELECT ?f (MIN(YEAR(?d)) AS ?a) WHERE { VALUES ?f { LOTE } ?f wdt:P577 ?d } GROUP BY ?f", fama):
    if r["a"]:
        ano[q(r["f"])] = int(r["a"])

animados = {q(r["f"]) for r in varias("SELECT DISTINCT ?f WHERE { VALUES ?f { LOTE } ?f wdt:P31 ?t. VALUES ?t { wd:Q202866 wd:Q29168811 } }", fama)}


def nomes(ids):
    """Nome em português; na falta, o rótulo comum a todas as línguas ou o inglês."""
    n = {}
    for r in varias('SELECT ?i ?l (LANG(?l) AS ?g) WHERE { VALUES ?i { LOTE } ?i rdfs:label ?l FILTER(LANG(?l) IN ("pt-br", "pt", "mul", "en")) }', ids):
        n.setdefault(q(r["i"]), {})[r["g"]] = r["l"]
    return {i: next(v[g] for g in ("pt-br", "pt", "mul", "en") if g in v) for i, v in n.items()}, sorted(i for i, v in n.items() if "pt" not in v and "pt-br" not in v)


uso = Counter((c, v) for f in ligacoes.values() for c, vs in f.items() for v in vs)
nome, sem_traducao = nomes(set(fama) | {v for (c, v), n in uso.items() if n > 1})
bruto = {"nome": nome, "sem_traducao": sem_traducao, "fama": fama, "ano": ano, "animados": sorted(animados),
         "filmes": {f: {c: sorted(v for v in vs if uso[c, v] > 1) for c, vs in cs.items()} for f, cs in ligacoes.items()}}
Path("/tmp/filmes-bruto.json").write_text(json.dumps(bruto, ensure_ascii=False))
print(len(fama), "filmes,", len(animados), "animações")
montar(bruto, Path(__file__).with_name("filmes.json"))
