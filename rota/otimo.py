"""Prova de que a rota de resultados.json é a mais curta possível (programação inteira).

pip install numpy scipy && python rota/otimo.py
"""
import json
from math import asin, cos, radians, sin, sqrt
from pathlib import Path

import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp

AQUI = Path(__file__).parent
C = json.loads((AQUI / "capitais.json").read_text(encoding="utf-8"))
n = len(C)


def km(a, b):
    la, lb = radians(a["lat"]), radians(b["lat"])
    h = sin((lb - la) / 2) ** 2 + cos(la) * cos(lb) * sin(radians(b["lon"] - a["lon"]) / 2) ** 2
    return 2 * 6371.0088 * asin(sqrt(h))


E = [(i, j) for i in range(n) for j in range(i + 1, n)]
custo = np.array([km(C[i], C[j]) for i, j in E])
linhas = [[1.0 if k in e else 0.0 for e in E] for k in range(n)]  # duas ligações por capital
minimo, maximo = [2.0] * n, [2.0] * n
while True:
    r = milp(custo, constraints=LinearConstraint(np.array(linhas), minimo, maximo), integrality=np.ones(len(E)), bounds=Bounds(0, 1), options={"mip_rel_gap": 0})
    assert r.status == 0, r.message
    viz = {i: [] for i in range(n)}
    for x, (i, j) in zip(r.x, E):
        if x > 0.5:
            viz[i].append(j)
            viz[j].append(i)
    ciclos, falta = [], set(range(n))
    while falta:
        pilha, ciclo = [min(falta)], set()
        while pilha:
            u = pilha.pop()
            if u not in ciclo:
                ciclo.add(u)
                pilha += viz[u]
        ciclos.append(ciclo)
        falta -= ciclo
    if len(ciclos) == 1:
        break
    for c in ciclos:  # proíbe os círculos menores que apareceram
        linhas.append([1.0 if i in c and j in c else 0.0 for i, j in E])
        minimo.append(-np.inf)
        maximo.append(len(c) - 1.0)
esperado = json.loads((AQUI / "resultados.json").read_text(encoding="utf-8"))["otimo"]
print(f"ótimo provado: {r.fun:.2f} km; em resultados.json: {esperado} km")
assert round(r.fun) == esperado
