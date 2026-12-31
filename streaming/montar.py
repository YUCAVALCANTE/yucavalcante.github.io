"""Transforma a coleta da Wikidata no arquivo compacto da página (filmes.json). Chamado por coletar.py."""
import json
import re
from pathlib import Path

from titulos import BRASIL

TIPO = {"genero": "g", "direcao": "d", "roteiro": "r", "elenco": "e", "pais": "p", "tema": "t", "serie": "s"}
# Fora: pornografia e rótulos que não ajudam a explicar uma sugestão
FORA = re.compile(r"pornogr", re.I)
RUIM = re.compile(r"salvador branco|girls with guns|exploitation|erótic|erotic|fleeting|filme sem som|melhores filmes|^AFI", re.I)
FILMES_FORA = {"Hungry Bitches", "Amor Estranho Amor"}
TROCA = {"comédia cinematográfica": "comédia", "sobre crimes": "crime", "de suspense": "suspense", "familiar": "família", "de amigos": "amizade entre dois",
         "infantil": "infantil", "de humor negro": "humor negro", "cinema lgbt": "LGBT", "cinema western": "faroeste", "cinema catástrofe": "catástrofe", "cinema de época": "época",
         "animado em live-action": "animação com atores", "vendeta": "vingança", "O Padrinho": "O Poderoso Chefão", "Walt Disney Animation Studios feature film": "Disney", "DreamWorks Animation feature films": "DreamWorks",
         "list of Illumination films": "Illumination", "list of Sony Pictures Animation productions": "Sony Animation", "de amadurecimento": "amadurecimento", "com flashback": "flashback", "drama histórico": "histórico"}


def genero(n):
    n = TROCA.get(n.lower(), n.lower())
    resto = re.sub(r"^filme ", "", n)
    curto = TROCA.get(resto) or re.sub(r"^(de |sobre |com )", "", resto)
    return re.sub(r"^western", "faroeste", {"natal": "Natal", "lgbt": "LGBT", "animação com personagens lgbt": "LGBT"}.get(curto, curto))


def montar(bruto, saida):
    nome, tabela, ordem, filmes = bruto["nome"], {}, [], []
    for f in sorted(bruto["fama"], key=lambda x: (-bruto["fama"][x], x)):
        titulo = re.sub(r" \(\d{4}\)$", "", BRASIL.get(f) or nome.get(f, ""))
        campos = bruto["filmes"].get(f, {})
        generos = [nome.get(v, "") for v in campos.get("genero", [])]
        if not titulo or titulo in FILMES_FORA or nome.get(f) in FILMES_FORA or any(FORA.search(g) for g in generos) or not generos:
            continue
        ligs = {("g", "animação")} if f in bruto["animados"] else set()
        for campo, t in TIPO.items():
            for v in campos.get(campo, []):
                n = nome.get(v)
                if campo in ("genero", "tema") and v in bruto["sem_traducao"]:
                    continue
                if n and not RUIM.search(n) and not re.fullmatch(r"Q\d+", n):
                    ligs.add((t, genero(n) if t == "g" else TROCA.get(n, n)))
        ids = []
        for par in sorted(ligs):
            if par not in tabela:
                tabela[par] = len(ordem)
                ordem.append(par)
            ids.append(tabela[par])
        outro = nome.get(f) if nome.get(f) != titulo else ""      # também acha pelo título original
        filmes.append([titulo, bruto["ano"][f], bruto["fama"][f], ids] + ([outro] if outro else []))
    saida.write_text(json.dumps({"ligacoes": ordem, "filmes": filmes}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(filmes)} filmes, {len(ordem)} ligações, {saida.stat().st_size / 1e3:.0f} KB")


if __name__ == "__main__":
    montar(json.loads(Path("/tmp/filmes-bruto.json").read_text()), Path(__file__).with_name("filmes.json"))
