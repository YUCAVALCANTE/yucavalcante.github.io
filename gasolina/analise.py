"""Medidas da seção "O que muda o preço" da página /gasolina/. Grava medidas.json.

Uso: python gasolina/analise.py antes.csv depois.csv
Os arquivos são os da ANP (gasolina e etanol): o mensal de junho de 2026 e o das últimas quatro semanas.
Só entram cidades com pelo menos dez postos, com o preço mais recente de cada posto.
"""
import csv
import json
import statistics as st
import sys
from pathlib import Path

GRANDES = {"VIBRA", "IPIRANGA", "RAIZEN"}


def ler(arquivo):
    ult = {}
    for r in csv.DictReader(open(arquivo, encoding="utf-8-sig"), delimiter=";"):
        if r["Produto"] == "GASOLINA":
            d, k = "-".join(reversed(r["Data da Coleta"].split("/"))), r["CNPJ da Revenda"].strip()
            if k not in ult or d > ult[k][0]:
                ult[k] = (d, float(r["Valor de Venda"].replace(",", ".")), (r["Estado - Sigla"], r["Municipio"]), r["Bandeira"])
    return ult


def cidades(ult, minimo=10):
    c = {}
    for k, (_, p, onde, b) in ult.items():
        c.setdefault(onde, {})[k] = (p, b)
    return {o: v for o, v in c.items() if len(v) >= minimo}


def desvios(ult):
    d = {}
    for v in cidades(ult).values():
        m = st.median(p for p, _ in v.values())
        d.update({k: p - m for k, (p, _) in v.items()})
    return d


antes, depois = ler(sys.argv[1]), ler(sys.argv[2])
c = cidades(depois)

# 1. Dispersão: distância entre o posto na posição 10% e o na posição 90%, em cidades com 30 postos ou mais
disp = []
for (uf, mun), v in c.items():
    p = sorted(x for x, _ in v.values())
    if len(p) >= 30:
        q = st.quantiles(p, n=10, method="inclusive")
        disp.append({"uf": uf, "cidade": mun, "postos": len(p), "distancia": round(q[8] - q[0], 2),
                     "preco_mais_comum": st.mode(p), "fracao_mais_comum": round(p.count(st.mode(p)) / len(p), 3)})
disp.sort(key=lambda x: -x["distancia"])

# 2. Bandeira: média das três grandes menos a média da bandeira branca, na mesma cidade (três postos ou mais de cada)
dif = []
for v in c.values():
    b, g = [p for p, m in v.values() if m == "BRANCA"], [p for p, m in v.values() if m in GRANDES]
    if len(b) >= 3 and len(g) >= 3:
        dif.append(st.mean(g) - st.mean(b))

# 3. Persistência: quem estava 10 centavos ou mais acima da mediana da cidade antes, e onde está depois
a, d = desvios(antes), desvios(depois)
comuns = a.keys() & d.keys()
caros = [k for k in comuns if a[k] >= 0.0999]
baratos = [k for k in comuns if a[k] <= -0.0999]

medidas = {
    "antes": [min(x[0] for x in antes.values()), max(x[0] for x in antes.values())],
    "depois": [min(x[0] for x in depois.values()), max(x[0] for x in depois.values())],
    "dispersao": disp,
    "bandeira": {"cidades": len(dif), "branca_mais_barata": sum(x > 0 for x in dif), "mediana": round(st.median(dif), 2), "media": round(st.mean(dif), 2)},
    "persistencia": {"postos": len(comuns), "caros": len(caros), "caros_continuam": round(sum(d[k] > 0.0001 for k in caros) / len(caros), 3),
                     "todos_acima": round(sum(d[k] > 0.0001 for k in comuns) / len(comuns), 3),
                     "baratos": len(baratos), "baratos_continuam": round(sum(d[k] < -0.0001 for k in baratos) / len(baratos), 3)},
}
Path(__file__).with_name("medidas.json").write_text(json.dumps(medidas, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(json.dumps({k: v for k, v in medidas.items() if k != "dispersao"}, ensure_ascii=False))
