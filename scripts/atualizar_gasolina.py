"""Preço da gasolina comum por posto, das últimas quatro semanas da pesquisa da ANP, para a página /gasolina/.

Uso: python scripts/atualizar_gasolina.py [arquivo.csv]
Sem argumento, baixa o arquivo da ANP. Fica o preço mais recente de cada posto (CNPJ).
"""
from __future__ import annotations

import csv
import io
import json
import re
import statistics
import sys
import unicodedata
import urllib.request
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
ANP = ("https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/shpc/qus/"
       "ultimas-4-semanas-gasolina-etanol.csv")
MUNICIPIOS = "https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/csv/municipios.csv"
UFS = dict(zip("11 12 13 14 15 16 17 21 22 23 24 25 26 27 28 29 31 32 33 35 41 42 43 50 51 52 53".split(),
               "RO AC AM RR PA AP TO MA PI CE RN PB PE AL SE BA MG ES RJ SP PR SC RS MS MT GO DF".split()))
MARCAS = {"BRANCA": "Bandeira branca", "VIBRA": "Petrobras (Vibra)", "RAIZEN": "Shell (Raízen)", "IPIRANGA": "Ipiranga", "ATEM' S": "Atem", "SP": "SP"}
MINIMO = 5          # postos para a cidade entrar
BARATOS = 5         # postos com endereço em cada cidade
MIUDAS = {"De", "Da", "Do", "Das", "Dos", "E"}


def baixar(url: str) -> str:
    pedido = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(pedido, timeout=90) as r:
        return r.read().decode("utf-8-sig")


def chave(s: str) -> str:
    s = unicodedata.normalize("NFD", s.upper())
    return re.sub(r"[^A-Z]", "", s)


def titulo(s: str) -> str:
    palavras = re.sub(r"\s+", " ", s).strip().title().split(" ")
    return " ".join(p.lower() if i and p in MIUDAS else p for i, p in enumerate(palavras))


def dia(s: str) -> str:
    return "-".join(reversed(s.split("/")))


def main() -> None:
    texto = Path(sys.argv[1]).read_text(encoding="utf-8-sig") if len(sys.argv) > 1 else baixar(ANP)
    acentos = {(UFS[m["codigo_uf"]], chave(m["nome"])): m["nome"] for m in csv.DictReader(io.StringIO(baixar(MUNICIPIOS)))}

    ultimo: dict[tuple[str, str], dict] = {}
    for r in csv.DictReader(io.StringIO(texto), delimiter=";"):
        if r["Produto"] not in ("GASOLINA", "ETANOL"):
            continue
        k = (r["CNPJ da Revenda"].strip(), r["Produto"])
        if k not in ultimo or dia(r["Data da Coleta"]) > dia(ultimo[k]["Data da Coleta"]):
            ultimo[k] = r
    if not ultimo:
        raise SystemExit("O arquivo da ANP veio sem gasolina nem etanol.")
    preco = lambda r: round(float(r["Valor de Venda"].replace(",", ".")) * 100)

    cidades: dict[tuple[str, str], list] = {}
    razoes: dict[tuple[str, str], list] = {}
    for (cnpj, produto), r in ultimo.items():
        if produto != "GASOLINA":
            continue
        onde = (r["Estado - Sigla"], r["Municipio"])
        cidades.setdefault(onde, []).append(r)
        if (cnpj, "ETANOL") in ultimo:
            razoes.setdefault(onde, []).append(preco(ultimo[cnpj, "ETANOL"]) / preco(r))

    marcas: list[str] = []
    def marca(r: dict) -> int:
        nome = MARCAS.get(r["Bandeira"], titulo(r["Bandeira"]))
        if nome not in marcas:
            marcas.append(nome)
        return marcas.index(nome)

    saida = []
    for (uf, mun), postos in sorted(cidades.items()):
        if len(postos) < MINIMO:
            continue
        postos.sort(key=lambda r: (preco(r), r["Revenda"]))
        etanol = razoes.get((uf, mun), [])
        saida.append({
            "uf": uf, "nome": acentos.get((uf, chave(mun)), titulo(mun)),
            "postos": [[preco(r), marca(r), titulo(r["Bairro"]), dia(r["Data da Coleta"])[5:]] for r in postos],
            "baratos": [[titulo(r["Revenda"]), titulo(f'{r["Nome da Rua"]}, {r["Numero Rua"]}'.rstrip(", "))] for r in postos[:BARATOS]],
            "etanol": round(statistics.median(etanol), 3) if len(etanol) >= MINIMO else None,
        })
    datas = [dia(r["Data da Coleta"]) for r in ultimo.values()]
    dados = {"de": min(datas), "ate": max(datas), "marcas": marcas, "cidades": saida}
    arq = SITE / "gasolina" / "postos.json"
    arq.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f'{len(saida)} cidades, {sum(len(c["postos"]) for c in saida)} postos, {dados["de"]} a {dados["ate"]}, {arq.stat().st_size / 1e3:.0f} KB')


if __name__ == "__main__":
    main()
