/* LP 3 누름쇠 시안: 얇고 긴 니켈 건반 넷 + 검은 홈 + 얇은 테두리 (낡은 금속) */
export const KEYK = (() => {
  const tri = (v, a, b, c) => v.push(...a, ...b, ...c);
  /* (y,z) 옆모습을 x로 뽑음: 앞이 낮고 뒤로 갈수록 오르며 가운데가 살짝 파임 */
  const loft = (x0, x1, P, z0, ch, sel) => { const v = [], n = P.length, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz) || 1; return [-dz / l, dy / l]; });
    const yc = (P[0][0] + P[n - 1][0]) / 2, sh = P.map((p, i) => [p[0] - N[i][0] * ch, Math.max(z0, p[1] - N[i][1] * ch)]), k = Math.SQRT1_2;
    for (let i = 0; i < n - 1; i++) { const j = i + 1; if (sel(i)) {
      const q = (x, S, i2, nx) => [x, S[i2][0], S[i2][1], nx, N[i2][0] * (nx ? k : 1), N[i2][1] * (nx ? k : 1)];
      for (const [xa, Sa, xb, Sb, nx] of [[x0, sh, x0 + ch, P, -k], [x0 + ch, P, x1 - ch, P, 0], [x1 - ch, P, x1, sh, k]]) { tri(v, q(xa, Sa, i, nx), q(xb, Sb, i, nx), q(xb, Sb, j, nx)); tri(v, q(xa, Sa, i, nx), q(xb, Sb, j, nx), q(xa, Sa, j, nx)); } }
      if (sel(-1)) for (const [x, nx] of [[x0, -1], [x1, 1]]) { const a = [x, sh[i][0], sh[i][1], nx, 0, 0], b = [x, sh[j][0], sh[j][1], nx, 0, 0], c = [x, yc, z0, nx, 0, 0]; nx > 0 ? tri(v, a, c, b) : tri(v, a, b, c); } }
    return new Float32Array(v); };
  const prof = (y0, y1, z0, zf, zb, r) => { const P = [[y0, z0]]; for (let i = 0; i <= 6; i++) { const a = Math.PI - i / 6 * Math.PI / 2 * 0.86; P.push([y0 + r + r * Math.cos(a), zf - r + r * Math.sin(a)]); } const nf = P.length; const ya = P[nf - 1][0], za = P[nf - 1][1]; for (let i = 1; i <= 12; i++) { const t = i / 12; P.push([ya + (y1 - r * 0.8 - ya) * t, za + (zb - za) * t - 0.0007 * Math.sin(Math.PI * t)]); } for (let i = 1; i <= 5; i++) { const a = Math.PI / 2 - i / 5 * Math.PI / 2, q = r * 0.8; P.push([y1 - q + q * Math.cos(a), zb - q + q * Math.sin(a)]); } P.push([y1, z0]); return [P, nf]; };
  return { loft, prof };
})();
