// Quebra uma senha por força bruta, testando combinações e comparando o SHA-256.
// Roda num worker, longe da tela, para a página não travar. Nenhuma senha sai do aparelho.
const K = new Int32Array(64), H0 = new Int32Array(8);
{ let n = 2, c = 0; const f = (x) => (x - Math.floor(x)) * 4294967296 | 0; while (c < 64) { let p = 1; for (let i = 2; i * i <= n; i++) if (n % i === 0) p = 0; if (p) { if (c < 8) H0[c] = f(Math.sqrt(n)); K[c++] = f(Math.cbrt(n)); } n++; } }
const W = new Int32Array(64), bloco = new Int32Array(16);
function sha(bytes, L) {
  bloco.fill(0); for (let i = 0; i < L; i++) bloco[i >> 2] |= bytes[i] << 24 - (i % 4) * 8; bloco[L >> 2] |= 128 << 24 - (L % 4) * 8; bloco[15] = L * 8;
  for (let i = 0; i < 16; i++) W[i] = bloco[i]; for (let i = 16; i < 64; i++) { const x = W[i - 15], y = W[i - 2]; W[i] = W[i - 16] + W[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) | 0; }
  let a = H0[0], b = H0[1], c = H0[2], d = H0[3], e = H0[4], f = H0[5], g = H0[6], h = H0[7];
  for (let i = 0; i < 64; i++) { const t1 = h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + W[i] | 0, t2 = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0; h = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0; }
  return [a + H0[0] | 0, b + H0[1] | 0];
}
onmessage = (ev) => {
  const { hash, tamanho, codigos, de, ate } = ev.data, base = codigos.length, bytes = new Uint8Array(tamanho), pos = new Int32Array(tamanho);
  let c = 0; const t0 = performance.now(); let aviso = t0;
  for (let primeiro = de; primeiro < ate; primeiro++) {
    pos.fill(0); pos[0] = primeiro; for (let i = 0; i < tamanho; i++) bytes[i] = codigos[pos[i]];
    for (;;) {
      const r = sha(bytes, tamanho); c++;
      if (r[0] === hash[0] && r[1] === hash[1]) { postMessage({ achou: String.fromCharCode(...bytes.subarray(0, tamanho)), c, ms: performance.now() - t0 }); return; }
      let i = tamanho - 1; while (i > 0 && ++pos[i] === base) { pos[i] = 0; bytes[i] = codigos[0]; i--; } if (i === 0) break; bytes[i] = codigos[pos[i]];
      if ((c & 0x3ffff) === 0) { const agora = performance.now(); if (agora - aviso > 120) { aviso = agora; postMessage({ c, ms: agora - t0, atual: String.fromCharCode(...bytes.subarray(0, tamanho)) }); } }
    }
  }
  postMessage({ fim: true, c, ms: performance.now() - t0 });
};
