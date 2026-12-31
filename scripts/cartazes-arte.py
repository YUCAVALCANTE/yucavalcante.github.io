"""Gera as artes das páginas acadêmicas (SVG) e grava entre <!-- arte --> e <!-- /arte -->.

Uso: python scripts/cartazes-arte.py circulos|ondas|trama|voos pagina.html
"""

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def circulos():
    """Concessões: o alcance de duas lojas, que se cruza."""
    w, h = 1080, 540

    def aneis(cx, cy, n, passo, grosso):
        return "".join(
            f'<circle cx="{cx}" cy="{cy}" r="{16 + i * passo:.1f}" stroke-width="{max(grosso * (1 - i / n) ** 0.8, 0.5):.2f}"/>'
            for i in range(n)
        )

    a, b = aneis(318, 372, 36, 16.5, 11.5), aneis(792, 150, 36, 16.5, 11.5)
    return (
        f'<svg viewBox="0 0 {w} {h}" aria-hidden="true" focusable="false"><g fill="none" stroke="var(--accent)">'
        f'<g class="anda" style="--ax:26px;--ay:-10px">{a}</g><g class="anda volta" style="--ax:-26px;--ay:10px">{b}</g></g></svg>'
    )


def ondas():
    """Projetos financeiros: a mesma operação medida em duas moedas."""
    w, h, passo, grosso, amp, meia = 1080, 430, 46, 27, 24, 270

    def fita(y, sinal):
        def linha(y0, ida):
            xs = range(-1, 6) if ida else range(5, -2, -1)
            p = []
            for k in xs:
                s = sinal * (1 if k % 2 == 0 else -1) * amp
                x0, x1 = (k * meia, (k + 1) * meia) if ida else ((k + 1) * meia, k * meia)
                c = (x1 - x0) * 0.3642
                if not p:
                    p.append(f"{'M' if ida else 'L'}{x0} {y0 + s:g}")
                p.append(f"C{x0 + c:.0f} {y0 + s:g} {x1 - c:.0f} {y0 - s:g} {x1} {y0 - s:g}" if ida
                         else f"C{x0 + c:.0f} {y0 - s:g} {x1 - c:.0f} {y0 + s:g} {x1} {y0 + s:g}")
            return p

        ida = linha(y - grosso / 2, True)
        volta = linha(y + grosso / 2, False)
        volta[0] = f"L{6 * meia} {y + grosso / 2 - sinal * (1 if 5 % 2 == 0 else -1) * amp:g}"
        return f'<path d="{"".join(ida)}{"".join(volta)}z"/>'

    ys = [50 + i * passo for i in range(8)]
    um = "".join(fita(y, 1) for y in ys)
    dois = "".join(fita(y, -1) for y in ys)
    return (
        f'<svg viewBox="0 0 {w} {h}" aria-hidden="true" focusable="false" style="isolation:isolate">'
        f'<g class="mistura" fill="var(--petroleo)"><g class="anda" style="--ax:-120px">{dois}</g></g>'
        f'<g class="mistura" fill="var(--accent)"><g class="anda" style="--ax:120px">{um}</g></g></svg>'
    )


def trama():
    """Wharton: dois fluxos, passageiros e lojas, que se cruzam na praça."""
    w, h = 520, 680

    def arcos(cx, cy, r0):
        return "".join(f'<circle cx="{cx}" cy="{cy}" r="{r0 + i * 34}"/>' for i in range(9))

    pontos = (
        '<pattern id="reticula" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<rect width="7" height="7" fill="var(--rosa)"/><circle cx="3.5" cy="3.5" r="1.7" fill="var(--accent)"/></pattern>'
        f'<clipPath id="sobe"><path d="M0 0H{w}V250L330 330L190 420L0 380Z"/></clipPath>'
        f'<clipPath id="desce"><path d="M0 380L190 420L330 330L{w} 250V{h}H0Z"/></clipPath>'
    )
    esq, dir_ = arcos(-60, 340, 130), arcos(w + 60, 340, 130)
    return (
        f'<svg viewBox="0 0 {w} {h}" aria-hidden="true" focusable="false"><defs>{pontos}</defs>'
        f'<g fill="none" stroke-width="17"><g clip-path="url(#sobe)"><g stroke="url(#reticula)">{esq}</g><g stroke="var(--accent)">{dir_}</g></g>'
        f'<g clip-path="url(#desce)"><g stroke="var(--rosa)">{esq}</g><g stroke="url(#reticula)">{dir_}</g></g></g></svg>'
    )


def voos():
    """Capstone: 90 anéis, um por voo, do centro para fora."""
    dados = json.loads((RAIZ / "capstone-spacex/dados.json").read_text(encoding="utf-8"))["voos"]
    w, h, cx, cy, passo = 1080, 560, 540, 560, 5.8
    pecas = ""
    for v in dados:
        r = 14 + v["n"] * passo
        if v["tipo"] == "pousou":
            estilo = 'stroke-width="4.1"'
        elif v["tipo"] == "falhou":
            estilo = 'stroke-width="4.1" stroke="var(--text)"'
        else:
            estilo = 'stroke-width=".7"'
        pecas += f'<path d="M{cx - r:.1f} {cy}A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {cy}" {estilo}/>'
    assert len(dados) == 90
    return f'<svg viewBox="0 0 {w} {h}" aria-hidden="true" focusable="false"><g fill="none" stroke="var(--accent)">{pecas}</g></svg>'


def main():
    arte = {"circulos": circulos, "ondas": ondas, "trama": trama, "voos": voos}[sys.argv[1]]()
    pagina = Path(sys.argv[2])
    s = pagina.read_bytes().decode("utf-8")
    ini, fim = s.index("<!-- arte -->") + len("<!-- arte -->"), s.index("<!-- /arte -->")
    pagina.write_bytes((s[:ini] + arte + s[fim:]).encode("utf-8"))


if __name__ == "__main__":
    main()
