// 바닥 LP 재킷의 투명 겉비닐 (형 12/25 '싸구려 얇은 비닐은 번쩍임만 있어, 고급 두께 있는 비닐 씌우면 고급스럽거든'): 도톰한 비닐 두 장을 세 변에서 눌러 붙이고 오른쪽은 입구. 표지 위는 색을 안 바꾸고 옅은 반사만. 끄기 window.__slv = 0
import * as G from './gl-util.js?v=wn7';
import { drawClear } from '../cd/cases.js?v=8';
const H = 0.157, N = 10;
/* 단면: [재킷 가장자리에서 밖으로, 높이] — 위·아래·왼쪽 세 변만 눌러 붙임 */
const SEAL = [[-0.0010, 0.00345], [0.0006, 0.00330], [0.0011, 0.00270], [0.0026, 0.00100], [0.0030, 0.00085], [0.0080, 0.00085], [0.0083, 0.00060], [0.0083, 0.00005]];
/* 오른쪽 = 입구 (형 12/25 '비닐 사방이 다 막힌 거 같은데 어디로 꺼내지? 오른쪽은 열려 있는 느낌'): 가운데가 살짝 들려 벌어짐. 형 12/25 '그냥 잘라냈더니 음반 표지가 튀어나와': 실물처럼 비닐이 재킷보다 5mm 길고, 그 끝이 위아래 두 장으로 열려 있음 (전: 6mm 짧아 재킷이 밖으로 나왔음) */
const XT = H + 0.005, TH = 0.0006;
let DZ = 0, BOW = 0.0022;   /* DZ: 두꺼운 재킷이면 윗면이 그만큼 올라감, BOW: 입구가 벌어진 높이 */
const lift = (x, y) => { const t = Math.max(0, Math.min(1, (x - (H - 0.075)) / (XT - H + 0.075))), v = Math.max(0, 1 - (y / H) ** 2); return BOW * t * t * (3 - 2 * t) * v; };
function path(i) { const s = SEAL[i], r = 0.0012 + Math.max(0, s[0]) * 0.55, a = H + s[0], xe = XT, z = s[1] + (s[1] > 0.0015 ? DZ : 0), o = [[xe, a, z]];   /* 오른쪽 위에서 왼쪽으로 돌아 오른쪽 아래까지 — 닫히지 않음 */
  for (const [cx, cy, a0] of [[-a + r, a - r, 1], [-a + r, -a + r, 2]]) for (let k = 0; k <= N; k++) { const t = (a0 + k / N) * Math.PI / 2; o.push([cx + r * Math.cos(t), cy + r * Math.sin(t), z]); }
  o.push([xe, -a, z]); return o; }
const nrm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
function build(gl) { const L = SEAL.map((_, i) => path(i)), top = [], side = [], line = [], n = L[0].length, zt = SEAL[0][1] + DZ, a = H + SEAL[0][0];
  const tri = (o, a, b, c) => { const m = nrm(a, b, c); for (const p of [a, b, c]) o.push(...p, ...m); }, quad = (o, a, b, c, d) => { tri(o, a, b, c); tri(o, a, c, d); };
  /* 윗장: 입구 쪽이 들린 부드러운 면 */
  const NX = 18, NY = 20, xs = (i) => i < 2 ? -a + (H - 0.075 + a) * i : H - 0.075 + (XT - H + 0.075) * (i - 1) / (NX - 1), ys = (j) => -a + 2 * a * j / NY, V = (i, j) => { const x = xs(i), y = ys(j), e = 1e-4, dx = (lift(x + e, y) - lift(x - e, y)) / (2 * e), dy = (lift(x, y + e) - lift(x, y - e)) / (2 * e), l = Math.hypot(dx, dy, 1); return [x, y, zt + lift(x, y), -dx / l, -dy / l, 1 / l]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const A = V(i, j), B = V(i + 1, j), C = V(i + 1, j + 1), D = V(i, j + 1); top.push(...A, ...B, ...C, ...A, ...C, ...D); }
  for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n - 1; k++) quad(i === 4 ? top : side, L[i][k], L[i + 1][k], L[i + 1][k + 1], L[i][k + 1]);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 3e-5];
  const band = (i, t0, t1) => { for (let k = 0; k < n - 1; k++) quad(line, mix(L[i][k], L[i + 1][k], t0), mix(L[i][k], L[i + 1][k], t1), mix(L[i][k + 1], L[i + 1][k + 1], t1), mix(L[i][k + 1], L[i + 1][k + 1], t0)); };
  band(1, 0, 1); band(4, 0, 0.14); band(4, 0.88, 1); band(6, 0, 1);   /* 재킷 어깨 · 눌러 붙인 선 · 바깥 끝(두께) */
  /* 윗장의 끝: 도톰한 두께가 보이는 활 모양 한 줄, 양 끝은 어깨를 타고 내려가 붙은 자리에서 끝남 */
  const rim = []; for (let i = 4; i > 0; i--) rim.push([-(H + SEAL[i][0]), L[i][n - 1][2]]); for (let j = 0; j <= NY; j++) rim.push([ys(j), zt + lift(XT, ys(j))]); for (let i = 1; i < 5; i++) rim.push([H + SEAL[i][0], L[i][0][2]]);
  for (let k = 0; k < rim.length - 1; k++) { const [y0, z0] = rim[k], [y1, z1] = rim[k + 1]; quad(line, [XT - 0.0007, y0, z0 + 4e-5], [XT, y0, z0 + 4e-5], [XT, y1, z1 + 4e-5], [XT - 0.0007, y1, z1 + 4e-5]); quad(side, [XT, y0, z0 - TH], [XT, y1, z1 - TH], [XT, y1, z1], [XT, y0, z0]); }
  /* 아랫장의 끝: 바닥에 놓인 곧은 한 줄 → 윗장과 사이가 입구 */
  for (const q of [-1, 1]) { const y0 = q * (H + SEAL[3][0]), y1 = q * (H + SEAL[6][0]), z = SEAL[4][1] + 6e-5, A = [XT - 0.0007, Math.min(y0, y1), z], B = [XT, Math.min(y0, y1), z], C = [XT, Math.max(y0, y1), z], D = [XT - 0.0007, Math.max(y0, y1), z]; quad(line, A, B, C, D); }   /* 붙인 날개의 끝도 닫아 모서리가 이어지게 */
  { const y = H + SEAL[6][0], z = 0.0005; quad(line, [XT - 0.0007, -y, z], [XT, -y, z], [XT, y, z], [XT - 0.0007, y, z]); quad(side, [XT, -y, 0.00005], [XT, y, 0.00005], [XT, y, z], [XT, -y, z]); quad(side, [H, -y, z - 5e-5], [XT, -y, z - 5e-5], [XT, y, z - 5e-5], [H, y, z - 5e-5]); }
  const M = (v) => G.mesh(gl, new Float32Array(v)); return { count: 0, _cp: { flat: M(top), side: M(side), line: M(line) } }; }
/* 비닐 윗면에 옆 스탠드가 실제 자리대로 비침: 윗면을 거울 삼아 스탠드만 작은 그림에 그려 두고(눈이 멈추면 다시 안 그림) 비스듬히 볼수록 진하게 얹음 */
const VS = `#version 300 es
in vec3 aP; in vec3 aN; uniform mat4 uVP, uM; out vec3 vP; out vec3 vN; void main() { vec4 p = uM * vec4(aP, 1.0); vP = p.xyz; vN = mat3(uM) * aN; gl_Position = uVP * p; }`, FS = `#version 300 es
precision highp float; in vec3 vP; in vec3 vN; uniform sampler2D uT; uniform vec2 uRes; uniform vec3 uEye; uniform float uK; out vec4 o;
void main() { float nv = max(dot(normalize(vN), normalize(uEye - vP)), 0.0), F = (0.04 + 0.96 * pow(1.0 - nv, 5.0)) * uK; vec2 q = gl_FragCoord.xy / uRes, d = 4.0 / vec2(textureSize(uT, 0)); vec3 c = vec3(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += textureLod(uT, q + vec2(i, j) * d, 2.5).rgb / 9.0;
  o = vec4(pow(pow(c, vec3(2.2)) * F, vec3(1.0 / 2.2)), 1.0); }`;
function lampRefl(gl, base, common, m, P, items, dz) { const Lp = base._lampP, cam = base.cam; if (!Lp || window.__slvR === 0) return;
  const it = items.filter((q) => q !== items[0] && q[1] && Math.hypot(q[1][12] - Lp[0], q[1][13] - Lp[1]) < 0.12 && Math.abs(q[1][14] - Lp[2]) < 0.5 && q[1] !== P); if (!it.length) return;
  const vp = gl.getParameter(gl.VIEWPORT), W = Math.max(2, vp[2] >> 1), H = Math.max(2, vp[3] >> 1), h = P[14] + 0.00345 + dz, T = base._slvTx || (base._slvTx = { tex: gl.createTexture(), fbo: gl.createFramebuffer(), rb: gl.createRenderbuffer(), p: G.program(gl, VS, FS), W: 0, H: 0, key: '' });
  gl.activeTexture(gl.TEXTURE0);
  if (T.W !== W || T.H !== H) { T.W = W; T.H = H; T.key = ''; gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindRenderbuffer(gl.RENDERBUFFER, T.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, T.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  const key = [...cam.vp, ...cam.eye, ...Lp, h, it.length, window.__lpDay ? 1 : 0].map((v) => (+v).toFixed(4)).join() + it.map((q) => q[2].map((v) => v.toFixed(2)) + '/' + q[6].map((v) => v.toFixed(2))).join();
  if (T.key !== key) { T.key = key; const cc = gl.getParameter(gl.COLOR_CLEAR_VALUE), Mi = G.ident(); Mi[10] = -1; Mi[14] = 2 * h; const VP = G.mul(cam.vp, Mi), u = base.std.u;
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, T.fbo); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(base.std.p); common(u); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, [cam.eye[0], cam.eye[1], 2 * h - cam.eye[2]]); gl.uniform2f(u.uClip, 1, h);
    for (const [mesh, M, col, rough, metal, mode, emis, ex] of it) { gl.uniformMatrix4fv(u.uM, false, M); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uEmis, emis); gl.uniform1f(u.uRough, rough); gl.uniform1f(u.uMetal, metal); gl.uniform1i(u.uMode, mode); gl.uniform1f(u.uCoat, ex ? ex[0] : 0); gl.uniform1f(u.uAmb, ex ? ex[1] : 0); gl.uniform1f(u.uChrome, ex && ex[2] ? 1 : 0); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count); }
    gl.uniform1f(u.uChrome, 0); gl.uniform2f(u.uClip, 0, 0); common(u); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(vp[0], vp[1], vp[2], vp[3]); gl.clearColor(cc[0], cc[1], cc[2], cc[3]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.generateMipmap(gl.TEXTURE_2D); }
  const q = T.p.u; gl.useProgram(T.p.p); gl.uniformMatrix4fv(q.uVP, false, cam.vp); gl.uniformMatrix4fv(q.uM, false, P); gl.uniform3fv(q.uEye, cam.eye); gl.uniform2f(q.uRes, vp[2], vp[3]); gl.uniform1f(q.uK, window.__slvR == null ? 0.55 : window.__slvR); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.uniform1i(q.uT, 0);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ZERO, gl.ONE); gl.depthMask(false); gl.bindVertexArray(m._cp.flat.vao); gl.drawArrays(gl.TRIANGLES, 0, m._cp.flat.count); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, null); gl.useProgram(base.std.p); }
export function sleeve(gl, base, u, P, common, items, dz = 0) { const C = base._slvMs || (base._slvMs = {}), dk = dz.toFixed(4), m = C[dk] || (DZ = dz, BOW = 0.0022, C[dk] = build(gl)), K = window.__slv || (base._jkV ? [0.02, 0.08, 0.26, 0.0004, 0.25] /* 형 12/25 'LP 재킷 흰 선이 너무 부각됨': 풍경방은 창빛뿐이라 가장자리를 약하게 */ : window.__lpDay || !base._lampP ? [0.03, 0.34, 1.0, 0.0004, 0.6] : [0.02, 0.10, 0.30, 0.0004, 0]) /* 밤엔 가장자리가 네온처럼 떠서 낮춤. 방 비침(마지막 값)도 0: 어두운 표지 왼쪽 위에 세모 그늘이 생김 — 스탠드는 lampRefl이 따로 비춤 */; drawClear(gl, u, P, [[m, ...K]]); if (common) lampRefl(gl, base, common, m, P, items, dz); }
/* 상자 밑에 깐 LP의 속비닐: 같은 비닐 모형을 판 크기로 */
export function polyBag(gl, base, u, P) { const C = base._slvMs || (base._slvMs = {}), k = 'bag', m = C[k] || (DZ = 0, BOW = 0.0004, C[k] = build(gl)), K = window.__bagK || (base._jkV ? [0.06, 0.16, 0.50, 0.0004, 0.5] : window.__lpDay || !base._lampP ? [0.16, 0.5, 1.9, 0.0005, 0.9] : [0.04, 0.12, 0.38, 0.0004, 0.8]), S = G.ident(); S[0] = S[5] = 0.965; S[10] = 0.75; drawClear(gl, u, G.chain(P, S), [[m, ...K]]); }
