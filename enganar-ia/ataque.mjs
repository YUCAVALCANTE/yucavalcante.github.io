// O ataque: pergunta ao modelo para que lado mexer em cada cor da foto, e mexe um pouquinho nessa direção.
// Precisa do TensorFlow.js já carregado na página (tf.min.js).
/* global tf */
export const LADO = 224, ESCALA = 3, TELA = LADO * ESCALA;

export async function abrirModelo(base = 'modelo/model.json') {
  const m = await tf.loadLayersModel(base);
  // para antes da última conta, que transforma notas em porcentagens: assim a direção sai mais precisa
  return tf.model({ inputs: m.inputs, outputs: m.getLayer('conv_preds').output });
}
const notas = (m, x) => m.predict(x.div(127.5).sub(1)).reshape([1000]);

/** Porcentagens que o modelo dá a cada um dos 1.000 nomes, para uma foto de 224 × 224. */
export async function olhar(m, foto) { const t = tf.tidy(() => notas(m, tf.tensor(foto, [1, LADO, LADO, 3])).softmax()), p = await t.data(); t.dispose(); return p; }
export const maior = (p) => { let k = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[k]) k = i; return k; };

/**
 * Muda a foto até o modelo ver `alvo`. Nenhuma cor muda mais que `maximo` níveis, de 256 possíveis.
 * Devolve só a mudança, em números inteiros. `aviso` recebe as porcentagens a cada passo e para tudo se devolver false.
 */
export async function atacar(m, foto, alvo, maximo, { passos = 40, basta = 0.9, aviso = () => {} } = {}) {
  const x0 = tf.tensor(foto, [1, LADO, LADO, 3]), certo = tf.oneHot(tf.scalar(alvo, 'int32'), 1000).toFloat(); let x = x0.clone();
  const lado = tf.valueAndGrad((v) => notas(m, v).logSoftmax().mul(certo).sum());
  try {
    for (let k = 0; k < passos; k++) {
      const [novo, prob] = tf.tidy(() => { const { value, grad } = lado(x); return [x.add(grad.sign()).sub(x0).clipByValue(-maximo, maximo).add(x0).clipByValue(0, 255), value.exp()]; });
      const p = (await prob.data())[0]; prob.dispose();
      if (p >= basta || (await aviso(k, p)) === false) { novo.dispose(); break; }
      x.dispose(); x = novo;
    }
    const d = tf.tidy(() => x.sub(x0)), r = await d.data(); d.dispose(); return Int8Array.from(r, Math.round);
  } finally { x.dispose(); x0.dispose(); certo.dispose(); }
}
/** Mudança do mesmo tamanho, mas sorteada, para comparar. */
export function aoAcaso(mudanca) { const r = Int8Array.from(mudanca); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

// A tela tem 3 × 3 pontos para cada ponto que o modelo recebe; reduzir é tirar a média de cada bloquinho.
export function reduzir(rgba) {
  const f = new Float32Array(LADO * LADO * 3); for (let y = 0; y < TELA; y++) for (let x = 0; x < TELA; x++) { const i = (y * TELA + x) * 4, o = ((y / ESCALA | 0) * LADO + (x / ESCALA | 0)) * 3; f[o] += rgba[i]; f[o + 1] += rgba[i + 1]; f[o + 2] += rgba[i + 2]; }
  for (let i = 0; i < f.length; i++) f[i] /= ESCALA * ESCALA; return f;
}
/** Soma a mudança à foto grande. Com `so`, devolve apenas a mudança, ampliada, sobre cinza. */
export function aplicar(rgba, mudanca, so = 0) {
  const r = new Uint8ClampedArray(rgba.length); for (let y = 0; y < TELA; y++) for (let x = 0; x < TELA; x++) { const i = (y * TELA + x) * 4, o = ((y / ESCALA | 0) * LADO + (x / ESCALA | 0)) * 3; for (let c = 0; c < 3; c++) r[i + c] = so ? 128 + mudanca[o + c] * so : rgba[i + c] + mudanca[o + c]; r[i + 3] = 255; }
  return r;
}
