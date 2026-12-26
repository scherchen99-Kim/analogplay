// 카세트테이프 (형 12/25 '한김에 카세트테이프도 다시 모델링해봐'): 상자에 그림을 붙이던 것 → 껍데기 두 쪽·라벨·릴·롤러·나사·누름 패드가 따로인 진짜 구조
// 설계 design_versions/cassette-1225 (좌표 = 카세트 뒷면 가운데, +x 오른쪽 +y 위 +z 앞) · 옛 그림으로 보기: window.__cadCas = 0
import * as G from '../vinyl/gl-util.js'; import { isMemo, reelMesh } from './memo.js?v=4';
const NG = ['hubL', 'hubR', 'label', 'labelB', 'liner', 'pad', 'pins', 'rollers', 'screws', 'shellB', 'shellF', 'spring', 'window'];
const O = [0, 0, 0], R0 = 0.007, R1 = 0.021, HX = 0.02068, HY = 0.00162, RX = 0.0309, RY = -0.0257, RR = 0.00225, SY = -0.02268;
const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));
const S3 = (x, y, z) => { const m = G.ident(); m[0] = x; m[5] = y; m[10] = z; return m; };
const RT = [0.05, 0.03198];   /* 라벨 그림(1568×1003)이 덮는 자리: 가로 ±50mm */
/* M = 카세트 뒷면 가운데 자리 (문·꺼내기 움직임 포함) · glow = 창 윗턱 높이(라벨 좌표, 그늘용) → null = 옛 그림, [] = 받는 중 */
export function cassette(t1, base, M, st, SHELL, glow, flat) {
  t1._cas = null; if (window.__cadCas === 0 || st.toon) return null; const A = base._armN('cassette.bin?v=1', NG), k = t1.shell || 'black'; t1._cas = { A: null }; if (!A) return [];
  const gl = base.gl, X = t1._cx || (t1._cx = { pack: {}, tape: G.mesh(gl, G.box(0, -0.00005, 0.0028, 1, 0.00005, 0.0092)) }), CL = k === 'clear', C = SHELL[k];
  const col = CL ? null : C ? lin(C[0]).map((v, i) => v * lin(C[1])[i]) : flat ? (window.__shB || [0.0042, 0.0042, 0.0045]) : [0.010, 0.010, 0.0106] /* 형 12/26 '검은색이 너무 회색 같아' (전 0.017) */, sh = (g) => [A[g], M, col, flat ? 0.6 : 0.42, 0, flat && !C ? 44 : 0 /* 흰 반사를 줄여 검정이 회색으로 안 뜨게 */, O, flat ? [0, C ? 0.5 : 0.18] : [0.14, 0.9]];
  const pack = (r) => { const n = Math.round(r * 4000); if (X.pack[n]) return X.pack[n]; const P = [[R0, 0.0092]], N = Math.max(1, Math.round((r - R0) / 0.0005)); for (let i = 1; i <= N; i++) P.push([R0 + (r - R0) * i / N, 0.0092 - (i % 2 ? 0.000025 : 0)]); P.push([r, 0.0028], [R0, 0.0028], [R0, 0.0092]); return (X.pack[n] = G.mesh(gl, G.lathe(P, 96))); };   /* 감긴 테이프: 가는 결이 있는 고리 */
  const q = Math.max(0, Math.min(1, st.q || 0)), B = R1 * R1 - R0 * R0, rl = Math.sqrt(R0 * R0 + B * (1 - q)), rr = Math.sqrt(R0 * R0 + B * q), up = 0.0025 * (t1._casC = (t1._casC || 0) + ((st.playing && !(st.lift > 0.02) ? 1 : 0) - (t1._casC || 0)) * 0.16);
  const TT = { normal: [0.058, 0.031, 0.018], chrome: [0.028, 0.019, 0.014], metal: [0.016, 0.016, 0.019] }[t1.ttype || 'normal'], TP = (mesh, m) => [mesh, m, flat ? TT.map((v, i) => v * [3.2, 2.2, 1.5][i]) : TT, flat ? 1 : 0.42, 0, 0, O, flat ? [0, 0] : [0.12, 0.5]], WP = (g, m) => [A[g], m, [0.74, 0.74, 0.72], 0.42, 0, 0, O, [0.2, 0.9]], ST = (g) => [A[g], M, [0.60, 0.61, 0.63], 0.28, 0.9, 0, [0.008, 0.008, 0.0085], [0.2, 1.0]];
  const at = (s, a) => G.chain(M, G.T(s * HX, HY, 0), G.Rz(a), G.T(-s * HX, -HY, 0)), seg = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return TP(X.tape, G.chain(M, G.T(a[0], a[1], 0), G.Rz(Math.atan2(dy, dx)), S3(l, 1, 1))); };
  const tan = (s, r) => { const dx = RX - HX, dy = RY - HY, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.acos((r - RR) / d), c = Math.cos(a), n = Math.sin(a); return [[s * (HX + r * c), HY + r * n], [s * (RX + RR * c), RY + RR * n]]; };   /* 뭉치와 롤러를 바깥쪽에서 잇는 접선 */
  const L = tan(-1, rl), R = tan(1, rr), y = RY - RR, P = [[-RX, y], [-0.0085, y + up * 0.55], [-0.004, y + up], [0.004, y + up], [0.0085, y + up * 0.55], [RX, y]];
  const items = [...(CL ? [] : [sh('shellF'), sh('shellB'), [A.liner, M, [0.05, 0.05, 0.053], 0.6, 0, 0, O, [0.1, 0.6]]]), TP(pack(rl), G.chain(M, G.T(-HX, HY, 0))), TP(pack(rr), G.chain(M, G.T(HX, HY, 0))), WP('hubL', at(-1, -(st.spinL || 0))), WP('hubR', at(1, -(st.spinR || 0))), WP('rollers', M), ST('pins'), ST('screws'),
    [A.spring, G.chain(M, G.T(0, SY, 0), S3(1, 1 - up / 0.0043, 1), G.T(0, -SY, 0)), [0.70, 0.32, 0.12], 0.32, 0.9, 0, [0.010, 0.004, 0.001], [0.2, 1.0]], [A.pad, G.chain(M, G.T(0, up, 0)), [0.42, 0.36, 0.25], 0.9, 0, 0, O, [0, 0.8]], seg(...L), seg(...R), ...P.slice(1).map((b, i) => seg(P[i], b))];
  if (CL && t1.reel) { const RM = X.reel || (X.reel = reelMesh(gl)), C2 = t1.reel === 'gold' ? [flat ? [0.46, 0.195, 0.030] : [0.62, 0.32, 0.055], 0.30, 1, 1, O, [0.1, 0.5]] : [flat ? [0.50, 0.495, 0.47] : [0.70, 0.69, 0.66], 0.42, 0.25, 0, O, [0.15, 0.7]], bk = (m) => G.chain(m, G.T(0, 0, -0.00675)); for (const s of [-1, 1]) { const m = G.chain(at(s, -((s < 0 ? st.spinL : st.spinR) || 0)), G.T(s * HX, HY, 0)); items.push([RM, m, ...C2], [RM, bk(m), ...C2]); } }
  t1._casIn = !(st.lift > 0.02);
  t1._cas = { A, M, CL, col, glow: st.lift > 0.02 ? 1 : glow, flat, spin: 0 }; return items;
}
/* 투명 껍데기의 모서리 (형 12/25 '너무 투명해서 구조가 하나도 안보여'): 모형에서 실제로 꺾이는 모서리만 찾아 그 자리에 가는 띠를 냄 → 플라스틱 두께가 빛을 받는 자리 */
function edges(gl, m, w, dz) {
  gl.bindVertexArray(m.vao); const b = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), D = new Float32Array(m.count * 6); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, D); gl.bindBuffer(gl.ARRAY_BUFFER, null);
  const id = new Map(), Pt = [], E = new Map(), vid = (i) => { const k = Math.round(D[i] * 1e5) + ',' + Math.round(D[i + 1] * 1e5) + ',' + Math.round(D[i + 2] * 1e5); let v = id.get(k); if (v == null) { v = Pt.length; id.set(k, v); Pt.push([D[i], D[i + 1], D[i + 2]]); } return v; };
  for (let t = 0; t < m.count; t += 3) { const v = [vid(t * 6), vid(t * 6 + 6), vid(t * 6 + 12)], [a, b1, c] = v.map((i) => Pt[i]), u = [b1[0] - a[0], b1[1] - a[1], b1[2] - a[2]], q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]]; const l = Math.hypot(...n); if (l < 1e-14) continue; n = n.map((x) => x / l);
    for (let i = 0; i < 3; i++) { const x = v[i], y = v[(i + 1) % 3], k = x < y ? x * 1e6 + y : y * 1e6 + x, e = E.get(k); if (e) e.push(n); else E.set(k, [x, y, n]); } }
  const o = []; for (const e of E.values()) { if (e.length < 4) continue; const n = e[2], q = e[3]; if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0.85) continue; const a = Pt[e[0]], b1 = Pt[e[1]], dx = b1[0] - a[0], dy = b1[1] - a[1], l = Math.hypot(dx, dy); if (l < 5e-5 || Math.abs(b1[2] - a[2]) > l * 0.5) continue;
    const X = -dy / l * w / 2, Y = dx / l * w / 2, V = (p, s) => o.push(p[0] + X * s, p[1] + Y * s, p[2] + dz, 0, 0, 1); V(a, -1); V(b1, -1); V(b1, 1); V(a, -1); V(b1, 1); V(a, 1); }
  return G.mesh(gl, new Float32Array(o));
}
/* 맑은 창·투명 껍데기 → 라벨 (불투명한 것들을 다 그린 뒤) */
export function cassetteEnd(t1, base, common, st) {
  const c = t1._cas; if (!c || !c.A) return; const gl = base.gl, A = c.A, u = base.std.u;
  gl.useProgram(base.std.p); common(u); gl.uniformMatrix4fv(u.uM, false, c.M); gl.uniform3fv(u.uEmis, O); gl.uniform1f(u.uRough, 0.04); gl.uniform1f(u.uMetal, 0); gl.uniform1f(u.uCoat, 1); gl.uniform1f(u.uAmb, 0.35); gl.uniform1i(u.uMode, 0); gl.uniform3fv(u.uCol, O);
  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.uGlass, 1);
  for (const g of window.__casG || (c.CL ? ['shellB', 'window', 'shellF'] : ['window'])) { gl.bindVertexArray(A[g].vao); gl.drawArrays(gl.TRIANGLES, 0, A[g].count); }
  if (c.CL) {   /* 뿌연 플라스틱 결(아주 옅게) + 두께 띠 + 또렷한 모서리 선: 진짜 빛을 받는 흰 재질을 옅게 겹침 */
    const X = t1._cx; if (!X.e1) { X.e1 = edges(gl, A.shellF, 0.00028, 0.00006); X.e2 = edges(gl, A.shellF, 0.0011, 0.00004); X.e3 = edges(gl, A.window, 0.00028, 0.00006); }
    gl.uniform1f(u.uGlass, 0); const AM = t1.tint === 'amber'; gl.uniform3fv(u.uCol, AM ? [0.36, 0.105, 0.010] : [0.80, 0.81, 0.83]); gl.uniform1f(u.uRough, 0.5); gl.uniform1f(u.uCoat, 0.1); gl.uniform1f(u.uAmb, 0.8); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    if (AM) { /* 갈색 필터: 속을 희게 덮지 않고 색만 곱함 */ gl.uniform3fv(u.uCol, O); gl.uniform1f(u.uAmb, 0); gl.uniform1f(u.uCoat, 0); gl.uniform1f(u.uRough, 1); gl.uniform3fv(u.uEmis, window.__ambF || (c.flat ? [0.95, 0.29, 0.045] : [1.1, 0.48, 0.10])); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.bindVertexArray(A.shellF.vao); gl.drawArrays(gl.TRIANGLES, 0, A.shellF.count); gl.uniform3fv(u.uEmis, O); gl.uniform3fv(u.uCol, [0.36, 0.105, 0.010]); gl.uniform1f(u.uAmb, 0.8); gl.uniform1f(u.uCoat, 0.1); gl.uniform1f(u.uRough, 0.5); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); }
    const K = window.__casK || (c.flat ? [0.05, 0.085, 0.23] : [0.05, 0.085, 0.40]); for (const [m, a] of [[A.shellF, AM ? (c.flat ? 0.12 : 0.22) : K[0]] /* 갈색 반투명 (형 12/26 참고 사진) */, [X.e2, AM ? 0.22 : K[1]], [X.e1, K[2]], [X.e3, K[2]]]) { if (!a) continue; gl.blendColor(0, 0, 0, a); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count); } }
  gl.uniform1f(u.uGlass, 0); gl.uniform1f(u.uCoat, 0); gl.uniform1f(u.uAmb, 0); gl.depthMask(true); gl.disable(gl.BLEND);
  if (t1.faceKey && t1.faceKey[0] === 'L') t1.faceKey = ''; t1.drawFace(0, 0, 0);
  const pu = t1.prog.u, sp = c.CL && isMemo(t1.lstyle), tx = t1.lstyle === 'clear', ink = t1._ink ? 1 : 0, Q = G.ident(); Q[5] = 0; Q[6] = -1; Q[9] = 1; Q[10] = 0;   /* 그림 셰이더는 (x, z)로 그림 자리를 셈 → 라벨을 세워 둔 좌표로 돌림 */
  if (!c.A.lab3) { const n = 2 * 3, d = []; const x0 = -0.04325, x1 = 0.04325, y0 = -0.01275, y1 = 0.02435, z = 0.01014, k = 0.003, hw = 0.0200, hy = HY, r = 0.0088, N = 120, out = [], inn = [];   /* 라벨 앞면 한 장: 네 귀 사선, 가운데 알약 자리 비움 */
    const hl = 0.0288 - r, ang = (i) => i / (N * 4) * 2 * Math.PI, edge = (cx, cy, a) => { const dx = Math.cos(a), dy = Math.sin(a); let t = 1e9; const H = [[1, 0, x1], [-1, 0, -x0], [0, 1, y1], [0, -1, -y0], [1, 1, x1 + y1 - k], [-1, 1, -x0 + y1 - k], [1, -1, x1 - y0 - k], [-1, -1, -x0 - y0 - k]]; for (const [a1, b1, c1] of H) { const v = a1 * dx + b1 * dy; if (v > 1e-9) t = Math.min(t, (c1 - a1 * cx - b1 * cy) / v); } return [cx + dx * t, cy + dy * t]; };
    const cor = [[x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k], [x0 + k, y0], [x1 - k, y0], [x1, y0 + k]].map(([x, y]) => Math.atan2(y - hy, x)), AN = [...Array.from({ length: N * 4 }, (_, i) => { const a = ang(i); return a > Math.PI ? a - 2 * Math.PI : a; }), ...cor].sort((a, b) => a - b);
    const pill = (a) => { const dx = Math.cos(a), dy = Math.sin(a); if (Math.abs(dy) > 1e-9) { const t = r / Math.abs(dy); if (Math.abs(dx * t) <= hl) return [dx * t, hy + dy * t]; } const s = Math.sign(dx) || 1, b = s * hl * dx, t = b + Math.sqrt(b * b - hl * hl + r * r); return [dx * t, hy + dy * t]; };
    const V = (p) => d.push(p[0], -z, p[1], 0, -1, 0); for (let i = 0; i < AN.length; i++) { const a = AN[i], b = AN[(i + 1) % AN.length], p = pill(a), q = edge(0, hy, a), p2 = pill(b), q2 = edge(0, hy, b); V(p); V(q); V(q2); V(p); V(q2); V(p2); }
    c.A.lab3 = G.mesh(gl, new Float32Array(d)); }
  gl.useProgram(t1.prog.p); common(pu); gl.uniformMatrix4fv(pu.uM, false, G.chain(c.M, Q)); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(pu.uTex, 0); gl.bindTexture(gl.TEXTURE_2D, t1.tex.art); gl.uniform1i(pu.uKind, 1); gl.uniform4f(pu.uRect, -RT[0], -RT[1], RT[0], RT[1]); gl.uniform1f(pu.uGlow, c.glow); gl.uniform1f(pu.uTrue, (c.flat || isMemo(t1.lstyle)) && !tx ? 1 : 0);
  const mo = !tx && st.mono && !st.mono.keepFace; gl.uniform4fv(pu.uMonoA, tx ? [ink, ink, ink, 1] : mo ? [...st.mono.labA, 1] : [0, 0, 0, 0]); gl.uniform3fv(pu.uMonoB, tx ? [ink, ink, ink] : st.mono ? st.mono.labB : [1, 1, 1]); gl.uniform1f(pu.uClr, tx || sp ? 1 : 0);
  if (tx || sp) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
  gl.bindVertexArray(c.A.lab3.vao); gl.drawArrays(gl.TRIANGLES, 0, c.A.lab3.count);
  if (tx || sp) { gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(pu.uClr, 0); } gl.uniform1f(pu.uTrue, 0); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, base.tex.shadow); gl.useProgram(base.std.p); common(u);
}
