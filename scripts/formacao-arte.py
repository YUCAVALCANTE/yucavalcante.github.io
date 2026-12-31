"""Desenha os módulos geométricos da seção Formação e estudos e grava no index.html.

Uso: python scripts/formacao-arte.py
Graus: composições que sobem a cada título. Em andamento: 6 quadros, preenchidos conforme o
tempo de curso. Especializações: um módulo por curso.
"""

import re
from pathlib import Path

PAGINA = Path(__file__).resolve().parent.parent / "index.html"
U = 40
COR = {"r": "var(--red)", "o": "var(--ouro)", "t": "var(--ink)", "b": "var(--rosa)"}


class Arte:
    def __init__(self, ident, linhas, sobra=0):
        self.id, self.linhas, self.alto = ident, linhas, linhas * U + sobra
        self.defs, self.pecas, self.n = {}, [], 0

    def xy(self, c, r):
        return c * U, self.alto - (r + 1) * U

    def grad(self, cor, a, b, sobe):
        chave = (cor, round(a, 2), round(b, 2), sobe)
        if chave not in self.defs:
            self.defs[chave] = f"{self.id}{len(self.defs)}"
        return f"url(#{self.defs[chave]})"

    def poli(self, pts, fill, extra=""):
        p = " ".join(f"{x:g},{y:g}" for x, y in pts)
        self.pecas.append(f'<polygon points="{p}" fill="{fill}"{extra}/>')

    def bloco(self, c, r, cor="t"):
        x, y = self.xy(c, r)
        self.pecas.append(f'<g style="--k:{self.n}"><path d="M{x} {y}h{U}v{U}h-{U}z" fill="{COR[cor]}"/></g>')
        self.n += 1

    def faixa(self, c, r, n, sentido, cor, inverte=False, cheios=None):
        """Quadro que desliza n casas na diagonal; sentido +1 sobe, -1 desce."""
        total = n + 1
        cheios = total if cheios is None else cheios
        forca = [1 - 0.72 * k / max(n, 1) for k in range(total)]
        if not inverte:
            forca.reverse()
        if cheios < total:
            forca = [1.0] * total
        for k in range(total):
            x, y = self.xy(c + k, r + sentido * k)
            a = forca[k]
            ini = len(self.pecas)
            cheio = k < cheios
            q = [(x, y), (x + U, y), (x + U, y + U), (x, y + U)]
            if cheio:
                sobe = sentido > 0
                self.poli(q, COR[cor], f' fill-opacity="{a:.2f}"')
                meio = [q[0], q[1], q[3]] if not sobe else [q[0], q[1], q[2]]
                self.poli(meio, self.grad("claro", 0.0, 0.2, sobe))
            else:
                self.poli(q, "none", ' class="fo"')
            if k < n:
                d = -U if sentido > 0 else U
                if sentido > 0:
                    t1 = [(x, y), (x + U, y), (x + U, y + d)]
                    t2 = [(x + U, y), (x + U, y + U), (x + 2 * U, y)]
                else:
                    t1 = [(x + U, y), (x + 2 * U, y + U), (x + U, y + U)]
                    t2 = [(x, y + U), (x + U, y + U), (x + U, y + 2 * U)]
                for t, f in ((t1, 0.85), (t2, 0.6)):
                    if k + 1 < cheios:
                        self.poli(t, self.grad(cor, a * f, forca[k + 1] * f * 0.45, sentido > 0))
                    else:
                        self.poli(t, "none", ' class="fo"')
            corpo = "".join(self.pecas[ini:])
            del self.pecas[ini:]
            self.pecas.append(f'<g style="--k:{self.n}">{corpo}</g>')
            self.n += 1

    def svg(self, extra="", largura=240):
        defs = ""
        for (cor, a, b, sobe), ident in self.defs.items():
            tom = "#fff" if cor == "claro" else COR[cor]
            eixo = 'x1="0" y1="1" x2="1" y2="0"' if sobe else 'x1="0" y1="0" x2="1" y2="1"'
            defs += (
                f'<linearGradient id="{ident}" {eixo}><stop style="stop-color:{tom}" stop-opacity="{a:.2f}"/>'
                f'<stop offset="1" style="stop-color:{tom}" stop-opacity="{b:.2f}"/></linearGradient>'
            )
        defs = f"<defs>{defs}</defs>" if defs else ""
        return (
            f'<svg class="form-arte" viewBox="0 0 {largura} {self.alto}" aria-hidden="true" focusable="false">'
            f"{defs}{''.join(self.pecas)}{extra}</svg>"
        )


def graus():
    a = Arte("ga", 4, 60)
    a.faixa(0, 0, 1, 1, "r"); a.bloco(2, 0); a.faixa(3, 1, 1, -1, "o", True)
    b = Arte("gb", 4, 60)
    b.faixa(0, 0, 2, 1, "o"); b.bloco(3, 0); b.faixa(3, 2, 2, -1, "r", True); b.bloco(5, 2)
    c = Arte("gc", 4, 60)
    c.bloco(0, 0); c.faixa(0, 2, 1, 1, "o"); c.faixa(2, 0, 3, 1, "r"); c.bloco(5, 0); c.bloco(2, 3)
    d = Arte("gd", 4, 60)
    d.faixa(0, 0, 3, 1, "r"); d.faixa(3, 1, 1, -1, "o", True); d.faixa(4, 2, 1, -1, "b")
    d.bloco(0, 3); d.bloco(5, 3)
    x, y = d.xy(5, 3)
    figura = f'<use href="#s-luneta" class="silh" x="{x + 5}" y="{y - 58}" width="31" height="58"/>'
    return [a.svg(), b.svg(), c.svg(), d.svg(figura)]


def andamento():
    saida = []
    for i, (cheios, um, dois) in enumerate(((5, "r", "o"), (2, "o", "r"), (2, "r", "o"))):
        a = Arte(f"gp{i}", 3, 2)
        a.faixa(0, 0, 2, 1, um, cheios=min(cheios, 3))
        a.faixa(3, 2, 2, -1, dois, cheios=max(cheios - 3, 0))
        saida.append(a.svg())
    return saida


def cursos():
    ciclo = [("t", "r"), ("b", "t"), ("t", "o"), ("r", "o"), ("t", "b"), ("o", "t"), ("t", "r"), ("b", "r"), ("r", "t"), ("t", "o")]
    saida = []
    for i, n in enumerate((4, 5, 4, 10)):
        colunas = 5
        lado, m = 240 / colunas, 240 / colunas / 2
        pecas = ""
        for k in range(n):
            col, lin = k % colunas, k // colunas
            x, y = col * lado, 96 - (lin + 1) * lado
            corpo, topo = ciclo[(k + i * 3) % len(ciclo)]
            alto = (k + i) % 2 == 0
            sx, sy = (x + m, y) if alto else (x, y + m)
            pts = f"{x + m:g},{y:g} {x + lado:g},{y:g} {x + lado:g},{y + m:g} {x + m:g},{y + lado:g} {x:g},{y + lado:g} {x:g},{y + m:g}"
            pecas += (
                f'<g style="--k:{k}"><polygon points="{pts}" fill="{COR[corpo]}"/>'
                f'<path d="M{sx:g} {sy:g}h{m:g}v{m:g}h-{m:g}z" fill="{COR[topo]}"/></g>'
            )
        saida.append(f'<svg class="form-arte" viewBox="0 0 240 96" aria-hidden="true" focusable="false">{pecas}</svg>')
    return saida


def main():
    bruto = PAGINA.read_bytes().decode("utf-8")
    crlf = "\r\n" in bruto
    s = bruto.replace("\r\n", "\n")
    ini = s.index('<section class="band" id="formacao"')
    fim = s.index("</section>", ini)
    trecho = re.sub(r' *<svg class="form-(?:arte|fig)".*?</svg>\n', "", s[ini:fim])
    artes = iter(graus() + andamento() + cursos())
    trecho, n = re.subn(r'( *)<li class="form">\n', lambda m: f"{m[0]}{m[1]}  {next(artes)}\n", trecho)
    assert n == 11, n
    s = s[:ini] + trecho + s[fim:]
    PAGINA.write_bytes((s.replace("\n", "\r\n") if crlf else s).encode("utf-8"))


if __name__ == "__main__":
    main()
