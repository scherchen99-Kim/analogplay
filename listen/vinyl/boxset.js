// 여러 장짜리 앨범 (형 12/25 '오페라·교향곡 전집을 낱장으로 하면 말이 안 되잖아 … 3장부터 적용하자 · 2장은 두께로 표현'): 2장 = 두꺼운 펼침 재킷, 3장부터 = 덮는 뚜껑이 있는 하드케이스, 옆면에 제목·연주자. 끄기 window.__bset = 0
import * as G from './gl-util.js?v=wn7';
const O = [0, 0, 0], N = 8, SIDE = 2700;   /* LP 한 장 = 45분 */
export const lpCount = (T) => { T = T || []; const k = T.filter((t) => t.d > 0); if (T.length < 2 || k.length * 2 < T.length) return 1; const tot = k.reduce((s, t) => s + t.d, 0) * T.length / k.length; return Math.max(1, Math.ceil(tot / SIDE - 0.02)); };
export const boxH = (n) => (n < 2 ? 0.003 : n === 2 ? 0.007 : Math.min(0.040, 0.020 + (n - 3) * 0.004));
/* 둥근 네모 고리를 높이대로 쌓아 상자를 만듦: prof = [바깥으로, 높이]… , cap = 위·아래 막기 */
const ring = ([h, z], r) => { const o = [], q = Math.max(0.0002, r + h - 0.157); for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= N; k++) { const a = (a0 + k / N) * Math.PI / 2; o.push([sx * (h - q) + q * Math.cos(a), sy * (h - q) + q * Math.sin(a), z]); } return o; };
const nrm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
function shell(prof, r, bot, top) { const L = prof.map((p) => ring(p, r)), o = [], n = L[0].length, tri = (a, b, c) => { if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-9) return; const m = nrm(a, b, c); for (const p of [a, b, c]) o.push(...p, ...m); };
  for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; tri(L[i][k], L[i][j], L[i + 1][j]); tri(L[i][k], L[i + 1][j], L[i + 1][k]); }
  const T = L[L.length - 1], B = L[0]; if (top) for (let k = 1; k < n - 1; k++) tri(T[0], T[k], T[k + 1]); if (bot) for (let k = 1; k < n - 1; k++) tri(B[0], B[k + 1], B[k]); return new Float32Array(o); }
const RIM = 0.0045;   /* 뚜껑 아래로 보이는 바닥 상자 높이 */
function build(gl, n) { const H = boxH(n), M = (d) => G.mesh(gl, d);
  if (n === 2) { const pan = (z0, z1) => shell([[0.1566, z0], [0.157, z0 + 0.0004], [0.157, z1 - 0.0004], [0.1566, z1]], 0.0012, true, true);
    return { H, half: 0.157, lo: M(pan(0, 0.0032)), mid: M(shell([[0.1556, 0.0030], [0.1556, 0.0040]], 0.001, false, false)), hi: M(pan(0.0038, H)), sp: M(G.box(-0.1573, -0.1566, 0.0003, -0.1560, 0.1566, H - 0.0003)) }; }
  return { H, half: 0.1592, base: M(shell([[0.1566, 0], [0.1572, 0.0006], [0.1572, RIM + 0.002]], 0.0015, true, false)), lid: M(shell([[0.1574, RIM], [0.1588, RIM], [0.1592, RIM + 0.0004], [0.1592, H - 0.0010], [0.1589, H - 0.0003], [0.1582, H]], 0.0022, false, true)) }; }
const get = (base, n) => { const k = n === 2 ? 2 : Math.min(8, n), C = base._bsetM || (base._bsetM = {}); return C[k] || (C[k] = build(base.gl, k)); };
const on = (base) => base.jkBox && base.jkBox.n > 1 && window.__bset !== 0 ? base.jkBox : null;
export const boxTop = (base) => { const b = on(base); return b ? boxH(b.n) : 0.003; };
export const isBox = (base) => { const b = on(base); return !!b && b.n > 2; };
/* 상자 색: 표지 가장자리에서 가장 많은 색. 색이 탁하면 회색으로 두지 않고 검정이나 흰색으로 */
export function edgeCol(c) { try { const S = 24, k = document.createElement('canvas'); k.width = k.height = S; const x = k.getContext('2d'); x.drawImage(c, 0, 0, S, S); const D = x.getImageData(0, 0, S, S).data, B = {};
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { if (i > 1 && i < S - 2 && j > 1 && j < S - 2) continue; const q = (j * S + i) * 4, p = [D[q], D[q + 1], D[q + 2]], id = p.map((v) => v >> 5).join(), b = B[id] || (B[id] = [0, 0, 0, 0]); b[0] += p[0]; b[1] += p[1]; b[2] += p[2]; b[3]++; }
  const b = Object.values(B).sort((p, q) => q[3] - p[3])[0], v = [b[0], b[1], b[2]].map((t) => t / b[3] / 255), mx = Math.max(...v), mn = Math.min(...v);
  if (mx < 0.22) return [0.045, 0.045, 0.047]; if ((mx - mn) / mx < 0.22) return mx > 0.62 ? [0.93, 0.925, 0.91] : [0.045, 0.045, 0.047]; return v; } catch (e) { return [0.045, 0.045, 0.047]; } }
const lin = (c) => c.map((v) => Math.pow(v, 2.2) * 0.75), dark = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 0.56;
export function boxItems(base, P, off) { const b = on(base); if (!b) return null; const m = get(base, b.n), c = lin(base.jkCol || [0.05, 0.05, 0.05]), E = off || O, S = G.ident(); S[0] = S[5] = (b.n === 2 ? 0.1566 : 0.1582) / 0.157; S[10] = 0.05;
  const cover = [base.jacket, G.chain(P, G.T(0, 0, m.H + 0.00006 - 0.00015), S), [0.3, 0.3, 0.3], 0.55, 0, 9, E], card = [0.30, 0.29, 0.27];
  if (b.n === 2) return [[m.lo, P, card, 0.8, 0, 0, E], [m.mid, P, [0.02, 0.02, 0.02], 0.9, 0, 0, E], [m.hi, P, card, 0.8, 0, 0, E], [m.sp, P, c, 0.6, 0, 0, E], cover];
  return [[m.base, P, dark(base.jkCol || [0, 0, 0]) ? c.map((v) => v * 0.6) : c.map((v) => v * 0.8), 0.8, 0, 0, E], [m.lid, P, c, 0.62, 0, 0, E], cover]; }
/* 옆면 글자: 앞면과 왼쪽(책등). 상자와 같은 빛을 받는 잉크 */
const FT = '"Helvetica Neue", Helvetica, "Apple SD Gothic Neo", "Noto Sans KR", "Hiragino Sans", Arial, sans-serif';
function ink(gl, base, b, m) { const z0 = b.n === 2 ? 0.0010 : RIM + 0.0008, z1 = m.H - 0.0010, hh = z1 - z0, W = 0.300, key = [b.n > 8 ? 8 : b.n, b.t, b.a].join('|'); let K = base._bsetI; if (K && K.key === key) return K;
  const w = 3072, h = Math.max(16, Math.round(w * hh / W)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textBaseline = 'middle';
  const px = Math.min(0.0125 / W * w, h * 0.74), pad = 0.006 / W * w, fit = (s, mw) => { if (x.measureText(s).width <= mw) return s; while (s.length > 1 && x.measureText(s + '…').width > mw) s = s.slice(0, -1); return s.trimEnd() + '…'; };
  x.font = '500 ' + px * 0.80 + 'px ' + FT; const A = x.measureText(b.a).width <= w * 0.36 ? b.a : fit(b.a.split(/\s*[,;\/&]\s*/)[0], w * 0.36), aw = A ? x.measureText(A).width : 0; x.textAlign = 'right'; x.fillText(A, w - pad, h * 0.52); x.font = '700 ' + px + 'px ' + FT; x.textAlign = 'left'; { const mw = w - aw - pad * 4, k = Math.max(0.70, Math.min(1, mw / (x.measureText(b.t).width || 1))); x.font = '700 ' + px * k + 'px ' + FT; x.fillText(fit(b.t, mw), pad, h * 0.52); }
  if (!K) K = base._bsetI = { tex: gl.createTexture() }; K.key = key; gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, K.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const d = m.half + (b.n === 2 ? 0.0004 : 0.0001), v = [], q = (p, nn) => { const [a, e, f, g] = p; for (const [t, s] of [[a, [0, 0]], [e, [1, 0]], [f, [1, 1]], [a, [0, 0]], [f, [1, 1]], [g, [0, 1]]]) v.push(...t, ...nn, ...s); }, R = W / 2;
  if (b.n > 2) q([[-R, -d, z0], [R, -d, z0], [R, -d, z1], [-R, -d, z1]], [0, -1, 0]); q([[-d, R, z0], [-d, -R, z0], [-d, -R, z1], [-d, R, z1]], [-1, 0, 0]);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf || (K.buf = gl.createBuffer())); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null); if (K.vao) gl.deleteVertexArray(K.vao); K.vao = vao; K.n = v.length / 8; return K; }
export function boxEnd(gl, base, u, P) { const b = on(base); if (!b) return; const K = ink(gl, base, b, get(base, b.n)), w = dark(base.jkCol || [0, 0, 0]) ? 0.80 : 0.004;
  gl.uniformMatrix4fv(u.uM, false, P); gl.uniform1i(u.uMode, 31); gl.uniform3fv(u.uCol, [w, w, w]); gl.uniform3fv(u.uEmis, O); gl.uniform1f(u.uRough, 0.6); gl.uniform1f(u.uMetal, 0); gl.uniform1f(u.uCoat, 0.95); gl.uniform1f(u.uAmb, 0.5);
  gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, K.tex); gl.uniform1i(u.uJk, 12); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.depthMask(false);
  gl.bindVertexArray(K.vao); gl.drawArrays(gl.TRIANGLES, 0, K.n); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.uniform1i(u.uJk, 7); gl.uniform1f(u.uCoat, 0); gl.uniform1f(u.uAmb, 0); gl.uniform1i(u.uMode, 0); gl.activeTexture(gl.TEXTURE0); }
