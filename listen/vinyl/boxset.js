// 여러 장짜리 앨범 (형 12/25 '오페라·교향곡 전집을 낱장으로 하면 말이 안 되잖아 … 3장부터 적용하자 · 2장은 두께로 표현'): 2장 = 두꺼운 펼침 재킷, 3장부터 = 덮는 뚜껑이 있는 하드케이스, 옆면에 제목·연주자. 끄기 window.__bset = 0
import * as G from './gl-util.js?v=wn7'; import { cdCase, cdCaseEnd, cdCaseItems, cdBook, cdFat, pic } from '../cd/cases.js?v=8';
const O = [0, 0, 0], N = 8, SIDE = 2700;   /* LP 한 장 = 45분 */
export const lpCount = (T, SD = SIDE) => { T = T || []; const k = T.filter((t) => t.d > 0); if (T.length < 2 || k.length * 2 < T.length) return 1; const tot = k.reduce((s, t) => s + t.d, 0) * T.length / k.length; return Math.max(1, Math.ceil(tot / SD - 0.02)); };
export const discCount = (T) => { T = T || []; const D = T.map((t) => +t.dn || 0), n = D.length && D.every((d) => d > 0) ? new Set(D).size : 0; return Math.max(n, lpCount(T, 4740)); };   /* 음반에 적힌 디스크 수, 없으면 길이(79분에 한 장) */
/* 겉비닐은 한 장짜리만: 두 장짜리는 입구에 비닐 선이 겹쳐 구조가 안 읽힘 (형 12/25 '비닐 때문에 불확실하게 보여서') */
export const slvOn = (base) => !on(base);
/* 두 장짜리 펼침 재킷 (형 12/25 '두께만 표현하지 말고 책처럼 한쪽은 막혀 있고 한쪽은 뚫려 있는 진짜 두 장짜리'): 왼쪽 = 책등, 오른쪽 = 앞장·뒷장이 벌어지고 주머니 입구로 속지와 판 끝이 보임. L·R = 책등 쪽·입구 쪽 윗면 높이, P = 한 장(주머니) 두께, T = 종이 두께 */
const GF = { L: 0.0053, R: 0.0062, P: 0.0026, T: 0.0005 } /* 형 12/25 '너무 벌려져서 오른쪽이 책등처럼 느껴짐, 비닐에 넣으니 두께를 눌러줌' (전: .0060 / .0104 / .0028) */, GH = 0.157, lift = (x) => (GF.R - GF.L) * (x + GH) / (2 * GH);
export const boxH = (n) => (n < 2 ? 0.003 : n === 2 ? GF.R : Math.min(0.040, 0.020 + (n - 3) * 0.004));
/* 둥근 네모 고리를 높이대로 쌓아 상자를 만듦: prof = [바깥으로, 높이]… , cap = 위·아래 막기 */
const ring = ([h, z], r) => { const o = [], q = Math.max(0.0002, r + h - 0.157); for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= N; k++) { const a = (a0 + k / N) * Math.PI / 2; o.push([sx * (h - q) + q * Math.cos(a), sy * (h - q) + q * Math.sin(a), z]); } return o; };
const nrm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
function shell(prof, r, bot, top) { const L = prof.map((p) => ring(p, r)), o = [], n = L[0].length, tri = (a, b, c) => { if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-9) return; const m = nrm(a, b, c); for (const p of [a, b, c]) o.push(...p, ...m); };
  for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; tri(L[i][k], L[i][j], L[i + 1][j]); tri(L[i][k], L[i + 1][j], L[i + 1][k]); }
  const T = L[L.length - 1], B = L[0]; if (top) for (let k = 1; k < n - 1; k++) tri(T[0], T[k], T[k + 1]); if (bot) for (let k = 1; k < n - 1; k++) tri(B[0], B[k + 1], B[k]); return new Float32Array(o); }
const RIM = 0.0045;   /* 뚜껑 아래로 보이는 바닥 상자 높이 */
function build(gl, n) { const H = boxH(n), M = (d) => G.mesh(gl, d);
  if (n === 2) { const h = GH, T = GF.T, card = [], wrap = [], inn = [], paper = [], up = (x) => GF.L - GF.P + lift(x), dn = () => 0;
    const quad = (o, a, b, c, d) => { const m = nrm(a, b, c); for (const p of [a, b, c, a, c, d]) o.push(...p, ...m); };
    const slab = (o, f, x0, x1, y0, y1, z0, z1) => { const v = (x, y, z) => [x, y, f(x) + z], A = v(x0, y0, z0), B = v(x1, y0, z0), C = v(x1, y1, z0), D = v(x0, y1, z0), E = v(x0, y0, z1), F = v(x1, y0, z1), I = v(x1, y1, z1), J = v(x0, y1, z1); quad(o, A, D, C, B); quad(o, E, F, I, J); quad(o, A, B, F, E); quad(o, C, D, J, I); quad(o, B, C, I, F); quad(o, D, A, E, J); };
    const e = 0.0005, fold = [[-e, 0], [-0.00015, 0.00015], [0, e], [0, GF.P - e], [-0.00015, GF.P - 0.00015], [-e, GF.P]];   /* 위·아래 변: 표지 종이가 돌아 접힌 자리 */
    for (const f of [dn, up]) { slab(card, f, -h + 0.0014, h, -h + e, h - e, 0, T); slab(card, f, -h + 0.0014, h, -h + e, h - e, GF.P - T, f === up ? GF.P - 0.0002 : GF.P); if (f === up) slab(wrap, f, -h + 0.0010, h, -h + e, h - e, GF.P - 0.0002, GF.P + 0.00002);   /* 앞장 겉면은 표지와 같은 색 종이 */
      for (const s of [-1, 1]) for (let k = 0; k < fold.length - 1; k++) { const [a, z0] = fold[k], [b, z1] = fold[k + 1], q = [[-h, s * (h + a), f(-h) + z0], [h, s * (h + a), f(h) + z0], [h, s * (h + b), f(h) + z1], [-h, s * (h + b), f(-h) + z1]]; quad(wrap, ...(s < 0 ? q : q.reverse())); }
      for (const s of [-1, 1]) slab(card, f, h - 0.012, h, s < 0 ? -h + 0.0001 : h - 0.0008, s < 0 ? -h + 0.0008 : h - 0.0001, e, GF.P - e);   /* 입구에서 보이는 접힌 종이 두께 */
      const m = GF.P / 2; slab(paper, f, -h + 0.004, h - 0.0016, -h + 0.0016, h - 0.0016, m - 0.00080, m - 0.00058); slab(paper, f, -h + 0.004, h - 0.0016, -h + 0.0016, h - 0.0016, m + 0.00058, m + 0.00080); }
    slab(inn, () => 0, -h + 0.001, h - 0.0035, -h + 0.003, h - 0.003, GF.P - 0.0001, GF.P + 0.0002); { const a = -h + 0.001, b = h - 0.0035, y = h - 0.003; for (const s of [-1, 1]) { const q = [[a, s * y, GF.P], [b, s * y, GF.P], [b, s * y, up(b)], [a, s * y, up(a)]]; quad(inn, ...(s < 0 ? q : q.reverse())); } quad(inn, [b, -y, GF.P], [b, y, GF.P], [b, y, up(b)], [b, -y, up(b)]); }   /* 벌어진 틈 안쪽은 어두움 */
    const sp = [[-h + 0.0018, 0], [-h + 0.0004, 0.00005], [-h - 0.0002, 0.0006], [-h - 0.0002, GF.L - 0.0006], [-h + 0.0004, GF.L - 0.00005], [-h + 0.0018, GF.L]];   /* 책등: 두 장을 한 장의 종이가 감쌈 */
    for (let k = 0; k < sp.length - 1; k++) { const [a, z0] = sp[k], [b, z1] = sp[k + 1]; quad(wrap, [a, h, z0], [a, -h, z0], [b, -h, z1], [b, h, z1]); } for (const s of [-1, 1]) for (let k = 1; k < sp.length - 1; k++) { const t = [sp[0], sp[k], sp[k + 1]].map(([x, z]) => [x, s * (h + 0.00005), z]); if (s < 0) t.reverse(); const m = [0, s, 0]; for (const p of t) wrap.push(...p, ...m); }
    const F = (o) => M(new Float32Array(o)), disc = (f) => { const o = [], N2 = 96, r = 0.1505, c = GF.P / 2 + f(0); for (let k = 0; k < N2; k++) { const a = k / N2 * 2 * Math.PI, b = (k + 1) / N2 * 2 * Math.PI, sl = f === up ? (GF.R - GF.L) / (2 * GH) : 0, v = (t, z) => [r * Math.cos(t), r * Math.sin(t), c + z + sl * r * Math.cos(t)]; quad(o, v(a, -0.0005), v(b, -0.0005), v(b, 0.0005), v(a, 0.0005)); } return o; };
    return { H, HS: GF.L, half: 0.157, card: F(card), wrap: F(wrap), inn: F(inn), paper: F(paper), disc: F([...disc(dn), ...disc(up)]) }; }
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
export function boxItems(base, P, off, b = on(base), m0) { if (!b) return null; const m = m0 || get(base, b.n), c = lin(base.jkCol || [0.05, 0.05, 0.05]), E = off || O, S = G.ident(); S[0] = S[5] = (b.n === 2 ? 0.1566 : 0.1582) / 0.157; S[10] = 0.05;
  const TL = G.ident(); if (b.n === 2) TL[2] = (GF.R - GF.L) / (2 * GH);   /* 표지는 윗장을 따라 기욺 */
  const cover = [base.jacket, G.chain(P, G.T(0, 0, (b.n === 2 ? (GF.L + GF.R) / 2 : m.H) + 0.00006 - 0.00015), TL, S), [0.3, 0.3, 0.3], 0.55, 0, 9, E], card = [0.30, 0.29, 0.27];
  if (b.n === 2) return [[m.wrap, P, c, 0.6, 0, 0, E], [m.card, P, [0.20, 0.19, 0.17], 0.85, 0, 0, E], [m.inn, P, [0.012, 0.012, 0.012], 0.95, 0, 0, E], [m.paper, P, [0.62, 0.61, 0.58], 0.85, 0, 0, E], [m.disc, P, [0.012, 0.012, 0.013], 0.35, 0, 0, E], cover];
  return [[m.base, P, dark(base.jkCol || [0, 0, 0]) ? c.map((v) => v * 0.6) : c.map((v) => v * 0.8), 0.8, 0, 0, E], [m.lid, P, c, 0.62, 0, 0, E], cover]; }
/* 옆면 글자: 왼쪽(책등)만. 상자와 같은 빛을 받는 잉크 */
const FT = '"Helvetica Neue", Helvetica, "Apple SD Gothic Neo", "Noto Sans KR", "Hiragino Sans", Arial, sans-serif';
function ink(gl, base, b, m, sl = '_bsetI') { const z0 = m.z0 != null ? m.z0 : b.n === 2 ? 0.0010 : RIM + 0.0008, z1 = (m.HS || m.H) - 0.0010, hh = z1 - z0, W = 0.300, key = [b.n > 8 && b.n < 100 ? 8 : b.n, b.t, b.a].join('|'); let K = base[sl]; if (K && K.key === key) return K;
  const w = 3072, h = Math.max(16, Math.round(w * hh / W)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textBaseline = 'middle';
  const px = Math.min(0.0125 / W * w, h * 0.74), pad = (m.pad || 0.006) / W * w, fit = (s, mw) => { if (x.measureText(s).width <= mw) return s; while (s.length > 1 && x.measureText(s + '…').width > mw) s = s.slice(0, -1); return s.trimEnd() + '…'; };
  x.font = '500 ' + px * 0.80 + 'px ' + FT; const A = x.measureText(b.a).width <= w * 0.36 ? b.a : fit(b.a.split(/\s*[,;\/&]\s*/)[0], w * 0.36), aw = A ? x.measureText(A).width : 0; x.textAlign = 'right'; x.fillText(A, w - pad, h * 0.52); x.font = '700 ' + px + 'px ' + FT; x.textAlign = 'left'; { const mw = w - aw - pad * (m.pad ? 3 : 4), k = Math.max(0.70, Math.min(1, mw / (x.measureText(b.t).width || 1))); x.font = '700 ' + px * k + 'px ' + FT; x.fillText(fit(b.t, mw), pad, h * 0.52); }
  if (!K) K = base[sl] = { tex: gl.createTexture() }; K.key = key; gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, K.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const d = m.half + (b.n === 2 ? 0.0004 : 0.0001), v = [], q = (p, nn) => { const [a, e, f, g] = p; for (const [t, s] of [[a, [0, 0]], [e, [1, 0]], [f, [1, 1]], [a, [0, 0]], [f, [1, 1]], [g, [0, 1]]]) v.push(...t, ...nn, ...s); }, R = W / 2;
  /* 앞면(아랫면) 글자는 뺌 (형 12/25 '아랫면 글자는 삭제') — 왼쪽 책등에만 */ q([[-d, R, z0], [-d, -R, z0], [-d, -R, z1], [-d, R, z1]], [-1, 0, 0]);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf || (K.buf = gl.createBuffer())); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null); if (K.vao) gl.deleteVertexArray(K.vao); K.vao = vao; K.n = v.length / 8; return K; }
export function boxEnd(gl, base, u, P, b = on(base), m0) { if (!b) return; const K = ink(gl, base, b, m0 || get(base, b.n), m0 ? m0.sl : undefined), w = !(m0 && m0.blk) && dark(base.jkCol || [0, 0, 0]) ? 0.80 : 0.004;
  gl.uniformMatrix4fv(u.uM, false, P); gl.uniform1i(u.uMode, 31); gl.uniform3fv(u.uCol, [w, w, w]); gl.uniform3fv(u.uEmis, O); gl.uniform1f(u.uRough, 0.6); gl.uniform1f(u.uMetal, 0); gl.uniform1f(u.uCoat, 0.95); gl.uniform1f(u.uAmb, 0.5);
  gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, K.tex); gl.uniform1i(u.uJk, 12); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.depthMask(false);
  gl.bindVertexArray(K.vao); gl.drawArrays(gl.TRIANGLES, 0, K.n); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.uniform1i(u.uJk, 7); gl.uniform1f(u.uCoat, 0); gl.uniform1f(u.uAmb, 0); gl.uniform1i(u.uMode, 0); gl.activeTexture(gl.TEXTURE0); }
/* 여러 장 CD (형 12/25 'cd는 2-4장은 기본두께 혹은 두장두께고 그 이상은 종이 싸바리 하드케이스 또 씌우는 형태'): 1장 = 기본 케이스, 2장 = 같은 두께, 3~4장 = 두꺼운 케이스 하나, 5장부터 = 책자 + 케이스에 두꺼운 종이로 싼 상자를 옆에서 씌움. 형 'cd 열리는 방향 반대야' → 오른쪽이 열림, 막힌 왼쪽 옆면에 제목. 글자는 왼쪽 옆면에만 */
export const cdN = (base) => window.__bset !== 0 && base.jkBox && base.jkBox.cd || 1;
/* 상자 속 (아래 → 위): b = 해설 책자, f = 두꺼운 케이스, s = 얇은 케이스. 형 12/25 실물 사진대로. 오페라만 더 두껍게 하는 건 넣지 않음(형 '이건 무시해, 있는 것도 있고 없는 것도 있고 두께가 더 커지면 보기 싫고') → 5·6장 36mm, 7장부터 46mm 로 전과 같음 */
export const cdBox = (base) => { const n = cdN(base); return n > 6 ? 'bfs' : n > 4 ? 'bf' : ''; };
const BH = { b: 0.0071, f: 0.0241, s: 0.0105 };
export const mcN = (base) => window.__bset !== 0 && base.jkBox && base.jkBox.mc || 1;
const CK = 0.0670 / 0.1592, SX0 = -0.0700, SX1 = 0.0735, SB = 0.0652, ST = 0.0020, SN = 0.0085, slipH = (K) => { let h = 2 * ST + 0.0005; for (const k of K) h += BH[k]; return h; };
const slipP = (P, K, i) => { let z = ST + 0.0001; for (let j = 0; j < i; j++) z += BH[K[j]]; return G.chain(P, G.T(0, 0, z)); };
function slip(gl, K) { const H = slipH(K), wrap = [], inn = [], quad = (o, a, b, c, d) => { const f = (p) => [-p[0], p[1], p[2]]; [a, b, c, d] = [d, c, b, a].map(f); let m = nrm(a, b, c); if (!isFinite(m[0]) || Math.hypot(...m) < 0.5) m = nrm(a, c, d); for (const p of [a, b, c, a, c, d]) o.push(...p, ...m); };   /* 좌우를 뒤집음: 아래는 왼쪽이 열린 것으로 적혀 있음 */
  /* 단면(앞에서 본 y·z)을 도는 둥근 네모 */
  const loop = (b, z0, z1, r) => { const o = []; for (const [sy, cz, a0] of [[1, z0 + r, -1], [1, z1 - r, 0], [-1, z1 - r, 1], [-1, z0 + r, 2]]) for (let k = 0; k <= 4; k++) { const a = (a0 + k / 4) * Math.PI / 2; o.push([sy * (b - r) + r * Math.cos(a), cz + r * Math.sin(a)]); } return o; };
  const A = loop(SB, 0, H, 0.0008), B = loop(SB - ST, ST, H - ST, 0.0008), C = loop(SB - 0.0006, 0.0006, H - 0.0006, 0.0004), n = A.length, top = (i) => i === 9;   /* 9→10 = 윗판 평평한 곳 */
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = A[i], b = A[j], c = B[i], d = B[j], e = C[i], f = C[j]; quad(wrap, [SX1 - 0.0006, ...a], [SX1 - 0.0006, ...b], [SX1, ...f], [SX1, ...e]); if (top(i)) continue;
    quad(wrap, [SX0, ...a], [SX0, ...b], [SX1 - 0.0006, ...b], [SX1 - 0.0006, ...a]); quad(inn, [SX0, ...d], [SX0, ...c], [SX1 - ST, ...c], [SX1 - ST, ...d]); quad(wrap, [SX0, ...b], [SX0, ...a], [SX0, ...c], [SX0, ...d]); }
  for (let i = 1; i < n - 1; i++) { quad(wrap, [SX1, ...C[0]], [SX1, ...C[i]], [SX1, ...C[i + 1]], [SX1, ...C[i + 1]]); quad(inn, [SX1 - ST, ...B[0]], [SX1 - ST, ...B[i + 1]], [SX1 - ST, ...B[i]], [SX1 - ST, ...B[i]]); }
  /* 윗판: 열린 쪽 가운데에 반달 손가락 홈 */
  const Y = [A[9][0]], N2 = 28; for (let k = 0; k <= N2; k++) Y.push(SN * Math.cos(k / N2 * Math.PI)); Y.push(A[10][0]); const xs = (y) => SX0 + Math.sqrt(Math.max(0, SN * SN - y * y)), lim = (y) => Math.max(-SB + ST + 0.0008, Math.min(SB - ST - 0.0008, y));
  for (let k = 0; k < Y.length - 1; k++) { const a = Y[k], b = Y[k + 1], p = xs(a), q = xs(b), h = H - ST, c = lim(a), d = lim(b);
    quad(wrap, [p, a, H], [q, b, H], [SX1 - 0.0006, b, H], [SX1 - 0.0006, a, H]); quad(inn, [q, d, h], [p, c, h], [SX1 - ST, c, h], [SX1 - ST, d, h]); quad(wrap, [q, b, H], [p, a, H], [p, c, h], [q, d, h]); }
  const M = (o) => G.mesh(gl, new Float32Array(o)); return { H, wrap: M(wrap), inn: M(inn) }; }
const slipM = (base) => { const K = cdBox(base), C = base._bsetM || (base._bsetM = {}); return C['s' + K] || (C['s' + K] = slip(base.gl, K)); };
export function slipItems(base, P) { const A = cdCase(base); if (!A) return []; const m = slipM(base), K = cdBox(base), c = lin(base.jkCol || [0.05, 0.05, 0.05]), o = [[m.wrap, P, c, 0.62, 0, 0, O], [m.inn, P, c.map((v) => v * 0.35), 0.9, 0, 0, O], [base.jacket, pic(P, [-SX1 * 1000 + 0.9, -64.3, -SX1 * 1000 + 0.9 + 128.6, 64.3], m.H * 1000 + 0.02), [0.4, 0.4, 0.4], 0.55, 0, 9, O]];
  for (let i = 0; i < K.length; i++) { const Q = slipP(P, K, i); o.push(...(K[i] === 'b' ? cdBook(base, Q) : cdCaseItems(base, Q, K[i] === 'f' ? 4 : 1).slice(0, K[i] === 'f' ? 3 : 2))); } return o; }
export function slipEnd(gl, base, u, P) { if (!cdCase(base)) return; const m = slipM(base), S = G.ident(); S[0] = S[5] = S[10] = CK; boxEnd(gl, base, u, G.chain(P, S), { ...base.jkBox, n: 100 }, { half: SX1 / CK, H: m.H / CK, z0: 0.0015 / CK, sl: '_bsetS' }); { const K = cdBox(base); for (let i = 0; i < K.length; i++) if (K[i] !== 'b') cdCaseEnd(gl, base, u, slipP(P, K, i), K[i] === 'f' ? 4 : 1); } }
/* 형 12/25 '모든 앨범은 왼쪽 면이 옆면 글자 들어가는 곳': CD 케이스·디지팩·종이 슬리브도 왼쪽 옆면에 제목 · 연주자 (케이스는 투명 벽 안쪽 종이 위) */
export function cdSpine(gl, base, u, P, kind) { if (!base.jkBox) return; const n = cdN(base), S = G.ident(); S[0] = S[5] = S[10] = CK; const d2 = n > 1, put = (Q, half, z0, z1) => boxEnd(gl, base, u, G.chain(Q, S), { ...base.jkBox, n: 100 + (kind ? kind.length : 0) + (d2 ? 50 : 0) }, { half: half / CK, H: z1 / CK + 0.001, z0: z0 / CK, sl: '_bsetC', blk: 1, pad: kind ? 0 : 0.0135 });
  if (kind === 'digipak') return put(P, 0.0625, 0.0008, 0.003 * (d2 ? 3.6 : 2) - 0.0008); if (kind === 'sleeve') return put(P, 0.0710, 0.0008, 0.003 * (d2 ? 5.4 : 3.3) - 0.0008);
  if (cdFat(n)) {   /* 갈라진 옆면 두 칸 (형 12/25 '두 칸 중 하나엔 작곡가 곡목, 다음 줄엔 연주단체 이렇게 쓰는 경우도 많음'): 윗칸 곡목 · 아랫칸 연주자. 종이는 표지색, 글자는 어두우면 흰색·밝으면 검정 (형이 찍어 준 실물) */
    const J = base.jkBox, F = G.chain(P, S), row = (t, z0, z1, sl) => boxEnd(gl, base, u, F, { ...J, t, a: '', n: 170 }, { half: 0.06985 / CK, H: z1 / CK + 0.001, z0: z0 / CK, sl, pad: 0.0125 });
    row(J.t || '', 0.0151, 0.0225, '_bsetC4'); if (J.a) row(J.a, 0.0015, 0.0089, '_bsetD4'); return; }
  put(P, 0.0700, 0.0009, 0.0076); }
/* 상자 밑에 비닐에 든 LP 두 장 (형 12/25 'lp는 장수가 많으면 케이스 아래 비닐에 들어 있는 lp판 몇 장 깔아줄까'): 형 '두 장짜리도 한 장은 깔자, 세 장짜리 이상은 두 장으로 제한'. 왼쪽 앞으로 조금씩 어긋남. 끄기 window.__loose = 0 */
const LK = () => window.__looseK || 0.93, KM = (k) => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1];   /* 형 12/25 '기기 위 LP에 비해 너무 큰 느낌': 카메라에 가까워 커 보임 → 7% 줄이고 덜 빠져나오게. '기기에 약간 씹힘' → 비닐 오른쪽 끝이 상자 오른쪽 끝(0.157)을 넘지 않게 자리를 잡음. '비닐이 더 커서 상자에 안 들어가' → 비닐 바깥 폭 320 → 298mm (상자 바깥 316mm) */
const LZ = 0.0026, LSP = (ph) => window.__looseP || (ph ? [[-0.060, -0.022, 0.08], [-0.034, -0.030, -0.05]] : [[-0.007, -0.066, 0.07], [-0.010, -0.036, -0.04]]);   /* 아이폰 가로·풍경방은 왼쪽, 데스크탑은 앞쪽 빈자리로 */
export const looseH = (base) => { const b = on(base); return b && window.__loose !== 0 ? LZ * looseN(b) + 0.0002 : 0; }, looseN = (b) => (b.n === 2 ? 1 : 2);
export function looseEnd(gl, base, u, P, disc, bag, back, edge) { if (!looseH(base)) return; LSP(base._lsN).slice(0, looseN(on(base))).forEach(([x, y, r], i) => { const Q = G.chain(P, G.T(x, y, LZ * i), G.Rz(r), KM(LK())); disc(G.chain(Q, G.T(0, 0, DZ0), G.Rz(i * 2.1 - 0.5))); back(); if (edge) { gl.uniformMatrix4fv(u.uM, false, G.chain(Q, G.T(0, 0, DZ0))); gl.uniform3fv(u.uCol, [0.015, 0.015, 0.016]); gl.uniform3fv(u.uEmis, O); gl.uniform1f(u.uRough, 0.4); gl.uniform1f(u.uMetal, 0); gl.uniform1i(u.uMode, 0); gl.uniform1f(u.uCoat, 0); gl.uniform1f(u.uAmb, 0); gl.bindVertexArray(edge.vao); gl.drawArrays(gl.TRIANGLES, 0, edge.count); } bag(gl, base, u, Q); }); }
const DZ0 = 0.0019;
