# Mede quantas vezes a IA é enganada: 10 fotos x 10 alvos sorteados, com quatro forças de mudança.
# Refaz a MobileNet em PyTorch a partir dos mesmos pesos da página, porque a conta é mais rápida fora do navegador.
# pip install torch pillow numpy && python enganar-ia/experimentos.py
import io, json, random
from pathlib import Path
import numpy as np, torch, torch.nn.functional as F
from PIL import Image

AQUI = Path(__file__).parent
FOTOS = ["cafe", "gata", "foguete", "bule", "trono", "capacete", "vaso", "violao", "relogio", "mascara"]

def pesos():
    m = json.loads((AQUI / "modelo/model.json").read_text()); b = (AQUI / "modelo/pesos.bin").read_bytes(); w, i = {}, 0
    for p in m["weightsManifest"][0]["weights"]:
        n = int(np.prod(p["shape"])); w[p["name"]] = torch.tensor(np.frombuffer(b, "<f4", n, i).reshape(p["shape"]).copy()); i += 4 * n
    return w
W = pesos()

def norma(x, n):
    v = lambda k: W[f"{n}_bn/{k}"][None, :, None, None]
    return F.relu6((x - v("moving_mean")) / torch.sqrt(v("moving_variance") + 1e-3) * v("gamma") + v("beta"))

def notas(x):  # x: n x 3 x 224 x 224, de 0 a 255
    junta = lambda x, s: F.pad(x, (0, 1, 0, 1)) if s == 2 else F.pad(x, (1, 1, 1, 1))
    x = norma(F.conv2d(junta(x / 127.5 - 1, 2), W["conv1/kernel"].permute(3, 2, 0, 1), stride=2), "conv1")
    for k in range(1, 14):
        s = 2 if k in (2, 4, 6, 12) else 1; d = W[f"conv_dw_{k}/depthwise_kernel"].permute(2, 3, 0, 1)
        x = norma(F.conv2d(junta(x, s), d, stride=s, groups=d.shape[0]), f"conv_dw_{k}")
        x = norma(F.conv2d(x, W[f"conv_pw_{k}/kernel"].permute(3, 2, 0, 1)), f"conv_pw_{k}")
    return x.mean((2, 3)) @ W["conv_preds/kernel"][0, 0] + W["conv_preds/bias"]

def abrir(n):  # média de cada bloco de 3 x 3 pontos, como na página
    a = np.asarray(Image.open(AQUI / f"fotos/{n}.jpg").convert("RGB"), np.float32)
    return torch.tensor(a.reshape(224, 3, 224, 3, 3).mean((1, 3))).permute(2, 0, 1)

def ver(x):
    with torch.no_grad(): return notas(x).argmax(1)

def atacar(x0, alvo, maximo, passos=40, basta=0.9):
    x = x0.clone(); vivos = torch.ones(len(x), dtype=bool)
    for _ in range(passos):
        x.requires_grad_(True); p = F.log_softmax(notas(x), 1)[torch.arange(len(x)), alvo]
        g, = torch.autograd.grad(p.sum(), x); x = x.detach(); vivos &= p.detach().exp() < basta
        if not vivos.any(): break
        x[vivos] = (x0 + (x + g.sign() - x0).clamp(-maximo, maximo)).clamp(0, 255)[vivos]
    return x

def jpeg(x):
    r = []
    for i in x.permute(0, 2, 3, 1).numpy():
        g = np.repeat(np.repeat(i.round().clip(0, 255).astype("uint8"), 3, 0), 3, 1); f = io.BytesIO(); Image.fromarray(g).save(f, "JPEG", quality=60)
        r.append(np.asarray(Image.open(f), np.float32).reshape(224, 3, 224, 3, 3).mean((1, 3)))
    return torch.tensor(np.stack(r)).permute(0, 3, 1, 2)

if __name__ == "__main__":
    random.seed(7); torch.manual_seed(7); nomes = json.loads((AQUI / "rotulos.json").read_text())
    fotos = torch.stack([abrir(n) for n in FOTOS]); antes = ver(fotos); p = F.softmax(notas(fotos), 1)
    for n, k, q in zip(FOTOS, antes, p): print(n, nomes[k], f"{q[k]:.0%}")
    x0 = fotos.repeat_interleave(10, 0); a0 = antes.repeat_interleave(10)
    alvo = torch.tensor([t for k in antes for t in random.sample([i for i in range(1000) if i != k], 10)])
    saida = []
    for m in (1, 2, 4, 8):
        partes = [atacar(x0[i:i + 25], alvo[i:i + 25], m) for i in range(0, 100, 25)]; x = torch.cat(partes); d = x - x0
        acaso = torch.stack([v.flatten()[torch.randperm(v.numel())].view_as(v) for v in d]); v = ver(x)
        r = {"maximo": m, "total": len(x), "enganou": int((v == alvo).sum()), "errou": int((v != a0).sum()), "acaso": int((ver((x0 + acaso).clamp(0, 255)) != a0).sum()),
             "jpeg": int((ver(jpeg(x)) == alvo).sum()), "media": round(float(d.abs().mean()), 2)}
        saida.append(r); print(r, flush=True)
    (AQUI / "resultados.json").write_text(json.dumps({"fotos": len(FOTOS), "forca": saida}) + "\n")
