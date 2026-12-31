"""Gera dados/vitrine.json: os recortes pequenos que ilustram cada card da página inicial.

Uso:
    python scripts/atualizar_vitrine.py

Lê os dados já publicados de cada projeto (voos, comércio exterior, aeroportos, agente-revoada, algoritmos-geneticos, llm-por-dentro e rag-na-pratica) e grava
um único arquivo leve, para a página inicial não precisar baixar as bases completas.
"""

from __future__ import annotations

import csv
import io
import json
import statistics
import urllib.request
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
COMEX = "https://yucavalcante.github.io/comercio-exterior-brasileiro"
REVOADA = "https://yucavalcante.com/agente-revoada"
GENETICOS = "https://yucavalcante.com/algoritmos-geneticos"
LLM = "https://yucavalcante.com/llm-por-dentro"
RAG = "https://yucavalcante.com/rag-na-pratica"


def baixar(url: str) -> bytes:
    with urllib.request.urlopen(url, timeout=60) as r:
        return r.read()


def rede() -> list[dict]:
    """Acerto no círculo por número de neurônios (rede-neural/resultados.json, gerado por experimentos.mjs)."""
    r = json.loads((SITE / "rede-neural" / "resultados.json").read_text(encoding="utf-8"))
    return [{"neuronios": x["neuronios"], "acerto": x["teste"]} for x in r["neuronios"]]


def postos() -> dict:
    """Preços por posto, gerados por atualizar_gasolina.py."""
    return json.loads((SITE / "gasolina" / "postos.json").read_text(encoding="utf-8"))


def gasolina() -> list[dict]:
    """Preço de cada posto, em centavos, em quatro cidades, e a distância entre as posições 10% e 90%."""
    cidades = {(c["uf"], c["nome"]): [p[0] for p in c["postos"]] for c in postos()["cidades"]}
    linhas = []
    for onde in [("SP", "São Paulo"), ("GO", "Goiânia"), ("RJ", "Rio de Janeiro"), ("PR", "Curitiba")]:
        if len(precos := cidades.get(onde, [])) >= 10:
            q = statistics.quantiles(precos, n=10, method="inclusive")
            linhas.append({"cidade": onde[1], "distancia": round(q[8] - q[0]), "precos": precos})
    return sorted(linhas, key=lambda x: -x["distancia"])


def testeab() -> list[dict]:
    """Falsos vencedores por número de olhadas (teste-ab/resultados.json, gerado por experimentos.mjs)."""
    r = json.loads((SITE / "teste-ab" / "resultados.json").read_text(encoding="utf-8"))
    return [x for x in r["olhadas"] if x["olhadas"] in (1, 5, 20, 100)]


def streaming() -> list[dict]:
    """Sugestões que repetem gente ou série já vista, por nível de surpresa (streaming/resultados.json)."""
    return json.loads((SITE / "streaming" / "resultados.json").read_text(encoding="utf-8"))["niveis"]


def brasil() -> list[dict]:
    """Parte da população e do território em cada região (brasil/dados.json)."""
    estados = json.loads((SITE / "brasil" / "dados.json").read_text(encoding="utf-8"))["estados"]
    gente = [sum(e["populacao"] for e in estados if e["regiao"] == r) for r in range(5)]
    area = [sum(e["area"] for e in estados if e["regiao"] == r) for r in range(5)]
    # Reparte 100 pessoas sem perder nenhuma no arredondamento, como na página
    partes = [g * 100 / sum(gente) for g in gente]
    cem = [int(x) for x in partes]
    for r in sorted(range(5), key=lambda r: cem[r] - partes[r])[:100 - sum(cem)]:
        cem[r] += 1
    return [{"gente": cem[r], "area": round(area[r] / sum(area), 4)} for r in range(5)]


def rota() -> dict:
    """Capitais [lon, lat] e três viagens por elas (rota/resultados.json)."""
    pasta = SITE / "rota"
    capitais = json.loads((pasta / "capitais.json").read_text(encoding="utf-8"))
    r = json.loads((pasta / "resultados.json").read_text(encoding="utf-8"))
    viagens = [("sorteada_rota", "sorteada_km"), ("vizinho_rota", "vizinho_sp"), ("otimo_rota", "otimo")]
    return {"capitais": [[c["lon"], c["lat"]] for c in capitais], "viagens": [{"km": r[k], "ordem": r[o]} for o, k in viagens]}


def cores() -> list[dict]:
    """Parte da variação de cor guardada por quantidade de cores (cores/resultados.json)."""
    r = json.loads((SITE / "cores" / "resultados.json").read_text(encoding="utf-8"))["cores"]
    return [{"k": c["k"], "guarda": c["guarda"]} for c in r if 2 <= c["k"] <= 16]


def boato() -> list[dict]:
    """Parte da cidade alcançada, por chance de repassar (boato/resultados.json)."""
    return json.loads((SITE / "boato" / "resultados.json").read_text(encoding="utf-8"))["chance"]


def enganar() -> list[dict]:
    """Tentativas em que a IA foi enganada, por força da mudança (enganar-ia/resultados.json)."""
    r = json.loads((SITE / "enganar-ia" / "resultados.json").read_text(encoding="utf-8"))["forca"]
    return [{"maximo": c["maximo"], "enganou": c["enganou"], "acaso": c["acaso"]} for c in r if c["maximo"] <= 2]


def som() -> list[dict]:
    """Parte da foto que chega certa, por nível de barulho (foto-pelo-som/resultados.json)."""
    return json.loads((SITE / "foto-pelo-som" / "resultados.json").read_text(encoding="utf-8"))["barulho"]


def maestro() -> list[dict]:
    """Batidas que o programa pega, por velocidade da câmera (maestro/resultados.json)."""
    r = json.loads((SITE / "maestro" / "resultados.json").read_text(encoding="utf-8"))["camera"]
    return [{"quadros": c["quadros"], "certas": c["certas"]} for c in r]


def senha() -> list[dict]:
    """Tempo numa placa de vídeo (em segundos) e força visual, por comprimento (só minúsculas)."""
    import math as _m
    out = []
    for L in (4, 6, 8, 10, 12):
        seg = 26 ** L / 2 / 27.7e9
        forca = max(0, min(100, round((_m.log10(26 ** L) - 4) / (18 - 4) * 100)))
        out.append({"L": L, "seg": round(seg, 3), "forca": forca})
    return out


def qr() -> list[dict]:
    """Maior mancha que cada nível de correção aguenta (qr/resultados.json)."""
    r = json.loads((SITE / "qr" / "resultados.json").read_text(encoding="utf-8"))["niveis"]
    return [{"nivel": c["nivel"], "aguenta": c["aguenta"]} for c in r]


def voos() -> list[dict]:
    decis = json.loads((SITE / "voos" / "dados" / "modelo_decis.json").read_text(encoding="utf-8"))
    return [{"decil": d["decil"], "taxa": d["taxa_real"]} for d in decis if d["cenario"] == "Planejamento"]


def comex() -> list[dict]:
    texto = baixar(f"{COMEX}/dados/projecao-anual.csv").decode("utf-8")
    linhas = list(csv.DictReader(io.StringIO(texto)))
    return [
        {"ano": int(r["year"]), "tipo": r["type"], "exportacao_bi": round(float(r["export"]) / 1e9, 1)}
        for r in linhas
    ]


def aeroportos() -> list[dict]:
    indice = json.loads(baixar(f"{COMEX}/aeroportos/dados/index.json").decode("utf-8"))
    aero = [o for o in indice["origins"] if o.get("airport")]
    top = sorted(aero, key=lambda o: o["fob"], reverse=True)[:5]
    apelidos = {
        "GUARULHOS": "Guarulhos (SP)", "VIRACOPOS": "Viracopos (SP)", "EDUARDO GOMES": "Manaus (AM)",
        "RIO DE JANEIRO": "Galeão (RJ)", "GUARARAPES": "Recife (PE)", "BRASILIA": "Brasília (DF)",
        "CONFINS": "Confins (MG)", "SALVADOR": "Salvador (BA)", "FORTALEZA": "Fortaleza (CE)",
    }
    def nome(o: dict) -> str:
        bruto = o["name"].upper()
        return next((v for k, v in apelidos.items() if k in bruto), o["name"].split(" - ", 1)[-1].title())
    return [{"aeroporto": nome(o), "fob_bi": round(o["fob"] / 1e9, 1)} for o in top]


def revoada() -> list[dict]:
    """Classes que o detector COCO dá às aves de papel do jogo (publicado pelo projeto agente-revoada)."""
    return json.loads(baixar(f"{REVOADA}/resultados.json").decode("utf-8"))["vitrine"]


def geneticos() -> list[dict]:
    """Melhor aptidão média de AG, hill climbing e busca aleatória com o mesmo orçamento (projeto algoritmos-geneticos)."""
    return json.loads(baixar(f"{GENETICOS}/resultados/vitrine.json").decode("utf-8"))


def llm() -> list[dict]:
    """Tokens em português ÷ tokens em inglês, por tokenizador, no WMT24++ (projeto llm-por-dentro)."""
    tok = json.loads(baixar(f"{LLM}/resultados/tokens.json").decode("utf-8"))
    linhas = [{"tokenizador": t["nome"], "razao": round(t["razao_pt_en"], 2)} for t in tok["tokenizadores"]]
    return sorted(linhas, key=lambda x: -x["razao"])


def rag() -> list[dict]:
    """Acerto nas perguntas cobertas pela base, com e sem RAG (projeto rag-na-pratica)."""
    m = json.loads(baixar(f"{RAG}/dados/metricas.json").decode("utf-8"))["por_tipo"]["na_base"]
    nomes = [("sem_rag", "Sem RAG"), ("rag_bm25", "RAG · BM25"), ("rag_densa", "RAG · densa"), ("rag_hibrida", "RAG · híbrida"), ("oraculo", "Oráculo")]
    return [{"condicao": n, "acerto": round(m[c]["acerto"], 3), "destaque": c == "rag_hibrida"} for c, n in nomes if c in m]


VOOS_SERIE = "https://raw.githubusercontent.com/YUCAVALCANTE/atrasos-voos-brasil/main/reports/projecao/serie_mensal.csv"


def atualizacao() -> dict:
    """Até quando vão os dados de cada projeto com atualização automática (workflows semanais nos repositórios)."""
    serie = list(csv.DictReader(io.StringIO(baixar(VOOS_SERIE).decode("utf-8"))))
    proj = json.loads(baixar(f"{COMEX}/dados/projecao.json").decode("utf-8"))
    anual = {r["year"]: r for r in csv.DictReader(io.StringIO(baixar(f"{COMEX}/dados/projecao-anual.csv").decode("utf-8")))}
    indice = json.loads(baixar(f"{COMEX}/aeroportos/dados/index.json").decode("utf-8"))
    ini, fim = (int(x) for x in indice["start"].split("-")), (int(x) for x in indice["end"].split("-"))
    (a0, m0), (a1, m1) = ini, fim
    return {
        "gasolina": {"ate": postos()["ate"][:7]},
        "voos": {"ate": max(r["mes"] for r in serie)},
        "comex": {"ate": proj["cutoff"], "exportacao_2030_bi": round(float(anual["2030"]["export"]) / 1e9, 1)},
        "aeroportos": {"inicio": indice["start"], "ate": indice["end"], "meses": (a1 - a0) * 12 + m1 - m0 + 1,
                       "urfs": len(indice["origins"])},
    }


def main() -> None:
    saida = SITE / "dados" / "vitrine.json"
    saida.parent.mkdir(exist_ok=True)
    dados = {"rede": rede(), "enganar": enganar(), "som": som(), "maestro": maestro(), "senha": senha(), "qr": qr(), "gasolina": gasolina(), "testeab": testeab(), "streaming": streaming(), "brasil": brasil(), "rota": rota(), "cores": cores(), "boato": boato(), "voos": voos(), "comex": comex(), "aeroportos": aeroportos(), "revoada": revoada(), "geneticos": geneticos(), "llm": llm(), "rag": rag(),
             "atualizacao": atualizacao()}
    saida.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps(dados["aeroportos"], ensure_ascii=False))
    print(f"{saida.relative_to(SITE)}: {saida.stat().st_size / 1e3:.1f} KB")


if __name__ == "__main__":
    main()
