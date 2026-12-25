// CD 케이스 · 카세트 케이스 (형 12/25 '우선 cd케이스랑 테이프케이스등 수정', 3D Builds): 뚜껑·바닥·경첩·속지·받침이 따로인 진짜 구조. 설계 design_versions/cd-case-1225 · tape-case-1225 · 옛 그림으로 보기 window.__cadCase = 0
import * as G from '../vinyl/gl-util.js';
const O = [0, 0, 0], SC = (x, y, z) => { const m = G.ident(); m[0] = x; m[5] = y; m[10] = z; return m; };
export const caseNew = (st) => window.__cadCase !== 0 && !st.toon;
/* 모형의 점을 다시 읽어 와 (1) 윗·아랫면 / 옆면으로 나누고 (2) 실제로 꺾이는 모서리마다 양쪽 면을 따라 가는 띠를 냄 → 두꺼운 투명 플라스틱의 빛나는 모서리 */
export function clearParts(gl, m, w) {
  if (m._cp) return m._cp; gl.bindVertexArray(m.vao); const b = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), D = new Float32Array(m.count * 6); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, D); gl.bindBuffer(gl.ARRAY_BUFFER, null);
  const id = new Map(), P = [], E = new Map(), F = [[], []], L = [], sub = (a, c) => [a[0] - c[0], a[1] - c[1], a[2] - c[2]], cr = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
  const vid = (i) => { const k = [0, 1, 2].map((q) => Math.round(D[i + q] * 1e5)).join(); let v = id.get(k); if (v == null) { id.set(k, v = P.length); P.push([D[i], D[i + 1], D[i + 2]]); } return v; };
  for (let t = 0; t < m.count; t += 3) { const v = [0, 6, 12].map((q) => vid(t * 6 + q)), [a, c, d] = v.map((i) => P[i]), n = cr(sub(c, a), sub(d, a)), l = Math.hypot(...n); if (l < 1e-14) continue; for (let i = 0; i < 3; i++) n[i] /= l;
    const f = F[Math.abs(n[2]) > 0.9 ? 0 : 1]; for (let i = t * 6; i < t * 6 + 18; i++) f.push(D[i]);
    for (let i = 0; i < 3; i++) { const x = v[i], y = v[(i + 1) % 3], k = x < y ? x * 1e6 + y : y * 1e6 + x, e = E.get(k); if (e) e.push([x, y, n]); else E.set(k, [[x, y, n]]); } }
  for (const e of E.values()) { if (e.length !== 2 || dot(e[0][2], e[1][2]) > 0.85) continue; const n0 = e[0][2], n1 = e[1][2], av = [n0[0] + n1[0], n0[1] + n1[1], n0[2] + n1[2]], al = Math.hypot(...av) || 1;
    for (const [x, y, n] of e) { const a = P[x], c = P[y], d = sub(c, a), l = Math.hypot(...d); if (l < 5e-5) continue; const q = cr(n, d).map((v) => v / l * w), up = (p, s) => { L.push(p[0] + q[0] * s + n[0] * 3e-5, p[1] + q[1] * s + n[1] * 3e-5, p[2] + q[2] * s + n[2] * 3e-5, av[0] / al, av[1] / al, av[2] / al); }; up(a, 0); up(c, 0); up(c, 1); up(a, 0); up(c, 1); up(a, 1); } }
  const M = (v) => v.length ? G.mesh(gl, new Float32Array(v)) : null; return (m._cp = { flat: M(F[0]), side: M(F[1]), line: M(L) });
}
/* 투명 플라스틱 그리기: list = [모형, 윗면 진하기, 옆면 진하기, 선 진하기] (아래 것부터) */
export function drawClear(gl, u, P, list) {
  gl.uniformMatrix4fv(u.uM, false, P); gl.uniform3fv(u.uEmis, O); gl.uniform1i(u.uMode, 41); gl.uniform1f(u.uCoat, 0);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  const put = (m, c, amb, eg, rf) => { if (!m || !amb && !rf) return; gl.uniform3fv(u.uCol, [c, c, c * 1.01]); gl.uniform1f(u.uAmb, amb); gl.uniform1f(u.uMetal, eg); gl.uniform1f(u.uRough, rf); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count); };
  for (const [m, a, s, l, w, rf] of list) { const c = clearParts(gl, m, w); put(c.flat, 0.5, a, 0.3, rf); put(c.side, 0.9, s, 0.7, 1); put(c.line, 1.3, l, 1, 1); }
  gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
}
/* 그림 붙일 판: 재킷 상자(31.4cm, 두께 3mm)를 얇게 줄여 씀 — rect mm, 윗면 z mm */
export const pic = (P, r, z) => G.chain(P, G.T((r[0] + r[2]) / 2000, (r[1] + r[3]) / 2000, z / 1000 - 0.00002), SC((r[2] - r[0]) / 314, (r[3] - r[1]) / 314, 0.025));
const CDN = ['base', 'booklet', 'inlay', 'lid', 'strip', 'tray'];
export const cdCase = (base) => base._armN('case-cd.bin?v=1', CDN);
export const CD_COVER = [-53.28, -60, 66.5, 60, 9.1], CD_TITLE = [-69.3, -58.75, -57.3, 58.75, 8.1];
/* 여러 장 CD 케이스 (형 12/25 '보통 2~4장 수납하는 CD는 두 장 겹쳐 쌓은 느낌이 아냐' + 실물 사진 두 장):
   2장 = 한 장짜리와 같은 두께, 안에 넘기는 검은 받침 → 옆의 줄무늬 띠가 검정. 3~4장 = 24mm 두꺼운 케이스 하나: 검은 몸통 + 저마다 옆면이 있는 투명 뚜껑 둘, 옆면 가운데가 갈라져 검정이 보이고 글자는 위쪽 옆면에만. 설계 design_versions/cd-fat-1225/gen.py */
export const CDF = 0.0136, cdFat = (n) => n > 2 && n < 5, cdTop = (P, n) => cdFat(n) ? G.chain(P, G.T(0, 0, CDF)) : P;
const lin = (c) => c.map((v) => Math.pow(v, 2.2)), fatM = (base) => base._armN('case-cd4.bin?v=9', ['lidF', 'lidB', 'tray', 'frame', 'paper', 'book']);
export const cdBook = (base, P) => { const F = fatM(base); return F ? [[F.book, P, [0.52, 0.50, 0.45], 0.8, 0, 0, O]] : []; };
export function cdCaseItems(base, P0, n = 1) { const A = cdCase(base); if (!A) return []; const P = cdTop(P0, n), T = window.__caseT || [0.012, 0.012, 0.013], bk = [0.35, 0.4];
  const top = [[A.booklet, P, [0.62, 0.61, 0.58], 0.8, 0, 0, O], [base.jacket, pic(P, CD_COVER, CD_COVER[4]), [0.5, 0.5, 0.5], 0.5, 0, 9, O]];
  if (cdFat(n)) { const F = fatM(base); return F ? [[F.frame, P0, [0.007, 0.007, 0.008], 0.8, 0, 0, O, [0, 0.15]], [F.tray, P0, T, 0.40, 0, 0, O, bk], [F.paper, P0, lin(base.jkCol || [0.05, 0.05, 0.05]), 0.7, 0, 0, O], ...top] : []; }
  return [[A.inlay, P, [0.50, 0.49, 0.46], 0.8, 0, 0, O], [A.tray, P, T, 0.40, 0, 0, O, bk], ...(n === 2 ? [[A.strip, P, T, 0.40, 0, 0, O, bk]] : []), ...top]; }
export function cdCaseEnd(gl, base, u, P0, n = 1) { const A = cdCase(base); if (!A) return; const K = window.__caseK || { b: [0.05, 0.30, 0.62], s: [0, 0.02, 0.045], l: [0, 0.26, 0.80] };
  if (cdFat(n)) { const F = fatM(base); if (F) drawClear(gl, u, P0, [[F.lidB, ...K.b, 0.00028, 0.4], [F.lidF, ...K.l, 0.00030, 0.55]]); return; }
  drawClear(gl, u, P0, [[A.base, ...K.b, 0.00028, 0.4], ...(n === 2 ? [] : [[A.strip, ...K.s, 0.00012, 0.25]]), [A.lid, ...K.l, 0.00030, 0.55]]); }
/* ---- 카세트 케이스: 앞판(속지 주머니)·뒤판(기둥 둘)·접힌 속지·등 제목 + 새 카세트 모형 ---- */
const TPN = ['back', 'card', 'front', 'spine'], CSN = ['hubL', 'hubR', 'label', 'labelB', 'liner', 'pad', 'pins', 'rollers', 'screws', 'shellB', 'shellF', 'spring', 'window'];
const tpA = (base) => base._armN('case-tape.bin?v=1', TPN), csA = (base) => base._armN('cassette.bin?v=1', CSN), inC = (P) => G.chain(P, G.T(0, -0.0008, 0.0023));
export const TP_CARD = [-50.5, -32.625, 50.5, 31.35, 15.77];
const RX90 = (() => { const m = G.ident(); m[5] = 0; m[6] = 1; m[9] = -1; m[10] = 0; return m; })();   /* +Z → −Y */
export const spineP = (P) => G.chain(P, G.T(0, -0.03362, 0.0085), RX90, SC(0.100 / 0.314, 0.0126 / 0.314, 0.02));
/* 카세트 여러 개 (형 12/25 '테이프는 여러 장 있는 걸로 표현'): 케이스째 포개 쌓음. 손으로 쌓은 것처럼 조금씩 어긋남, 표지는 맨 위 */
const STK = [[0, 0, 0], [0.0040, -0.0015, 0.060], [-0.0030, 0.0020, -0.045], [0.0025, -0.0010, 0.030]];
export const TPZ = 0.0171, tapeStack = (P, n) => { const o = []; for (let i = 0; i < Math.min(STK.length, Math.max(1, n)); i++) o.push(i ? G.chain(P, G.T(STK[i][0], STK[i][1], TPZ * i), G.Rz(STK[i][2])) : P); return o; };
export function tapeCaseItems(gl, base, P, shell, clear, paper) { const A = tpA(base), C = csA(base); if (!A || !C) return []; const M = inC(P), o = [[A.card, P, paper, 0.7, 0, 0, O]]; if (window.__tcEmpty) return o;
  const X = base._tcX || (base._tcX = { pack: G.mesh(gl, G.lathe([[0.007, 0.0092], [0.021, 0.0092], [0.021, 0.0028], [0.007, 0.0028], [0.007, 0.0092]], 72)) });
  o.push([C.hubL, M, [0.74, 0.74, 0.72], 0.42, 0, 0, O, [0.2, 0.9]], [C.hubR, M, [0.74, 0.74, 0.72], 0.42, 0, 0, O, [0.2, 0.9]], [X.pack, G.chain(M, G.T(-0.02068, 0.00162, 0)), [0.05, 0.028, 0.018], 0.42, 0, 0, O, [0.12, 0.5]], [C.screws, M, [0.60, 0.61, 0.63], 0.28, 0.9, 0, [0.008, 0.008, 0.0085], [0.2, 1.0]]);
  if (clear) o.push([C.rollers, M, [0.74, 0.74, 0.72], 0.42, 0, 0, O, [0.2, 0.9]], [C.pins, M, [0.60, 0.61, 0.63], 0.28, 0.9, 0, O, [0.2, 1.0]]); else o.push([C.shellF, M, shell, 0.42, 0, 0, O, [0.14, 0.9]], [C.shellB, M, shell, 0.42, 0, 0, O, [0.14, 0.9]], [C.label, M, [0.50, 0.49, 0.46], 0.8, 0, 0, O], [C.labelB, M, [0.50, 0.49, 0.46], 0.8, 0, 0, O], [C.liner, M, [0.05, 0.05, 0.053], 0.6, 0, 0, O]);
  return o; }
export function tapeCaseEnd(gl, base, u, P, clear) { const A = tpA(base), C = csA(base); if (!A || !C) return; const K = window.__tcK2 || { c: [0.04, 0.16, 0.30], b: [0.05, 0.14, 0.62], f: [0, 0.14, 0.80] };
  if (clear && !window.__tcEmpty) drawClear(gl, u, inC(P), [[C.shellB, ...K.c, 0.00025, 0.3], [C.shellF, ...K.c, 0.00025, 0.3]]);
  drawClear(gl, u, P, [[A.back, ...K.b, 0.00030, 0.4], [A.front, ...K.f, 0.00032, 0.55]]); }
