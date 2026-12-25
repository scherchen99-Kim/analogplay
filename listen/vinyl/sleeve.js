// 바닥 LP 재킷의 투명 겉비닐 (형 12/25 '싸구려 얇은 비닐은 번쩍임만 있어, 고급 두께 있는 비닐 씌우면 고급스럽거든'): 도톰한 비닐 두 장을 세 변에서 눌러 붙이고 오른쪽은 입구. 표지 위는 색을 안 바꾸고 옅은 반사만. 끄기 window.__slv = 0
import * as G from './gl-util.js?v=wn7';
import { drawClear } from '../cd/cases.js?v=5';
const H = 0.157, N = 10;
/* 단면: [재킷 가장자리에서 밖으로, 높이] — 붙인 변 / 입구 변 */
const SEAL = [[-0.0010, 0.00345], [0.0006, 0.00330], [0.0011, 0.00270], [0.0026, 0.00100], [0.0030, 0.00085], [0.0080, 0.00085], [0.0083, 0.00060], [0.0083, 0.00005]];
const OPEN = [[-0.0010, 0.00345], [0.0008, 0.00345], [0.0020, 0.00342], [0.0040, 0.00330], [0.0050, 0.00322], [0.0092, 0.00290], [0.0095, 0.00275], [0.0095, 0.00225]];
let DZ = 0;   /* 두꺼운 재킷이면 윗면이 그만큼 올라감 */
function loop(i) { const s = SEAL[i], q = OPEN[i], r = 0.0012 + Math.max(0, s[0]) * 0.55, o = [];   /* 네 모서리를 둥글게 도는 고리 */
  const x0 = -(H + s[0]), x1 = H + q[0], y0 = -(H + s[0]), y1 = H + s[0];
  for (const [cx, cy, a0] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]]) for (let k = 0; k <= N; k++) { const a = (a0 + k / N) * Math.PI / 2, c = Math.cos(a), w = Math.max(0, c); o.push([cx + r * c, cy + r * Math.sin(a), s[1] + (s[1] > 0.0015 ? DZ : 0) + (q[1] + DZ * (i < 3 ? 1 : 0.5) - s[1] - (s[1] > 0.0015 ? DZ : 0)) * w * w * (3 - 2 * w)]); }
  return o; }
const nrm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
function build(gl) { const L = SEAL.map((_, i) => loop(i)), top = [], side = [], line = [], n = L[0].length;
  const tri = (o, a, b, c) => { const m = nrm(a, b, c); for (const p of [a, b, c]) o.push(...p, ...m); }, quad = (o, a, b, c, d) => { tri(o, a, b, c); tri(o, a, c, d); };
  for (let k = 1; k < n - 1; k++) tri(top, L[0][0], L[0][k], L[0][k + 1]);
  for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; quad(i === 4 ? top : side, L[i][k], L[i + 1][k], L[i + 1][j], L[i][j]); }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 3e-5];
  const band = (i, t0, t1) => { for (let k = 0; k < n; k++) { const j = (k + 1) % n; quad(line, mix(L[i][k], L[i + 1][k], t0), mix(L[i][k], L[i + 1][k], t1), mix(L[i][j], L[i + 1][j], t1), mix(L[i][j], L[i + 1][j], t0)); } };
  band(1, 0, 1); band(4, 0, 0.14); band(4, 0.88, 1); band(6, 0, 1);   /* 재킷 어깨 · 눌러 붙인 선 · 바깥 끝(두께) */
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
export function sleeve(gl, base, u, P, common, items, dz = 0) { const C = base._slvMs || (base._slvMs = {}), dk = dz.toFixed(4), m = C[dk] || (DZ = dz, C[dk] = build(gl)), K = window.__slv || (window.__lpDay || !base._lampP ? [0.03, 0.34, 1.0, 0.0004, 0.6] : [0.02, 0.10, 0.30, 0.0004, 0.6]) /* 밤엔 가장자리가 네온처럼 떠서 낮춤 */; drawClear(gl, u, P, [[m, ...K]]); if (common) lampRefl(gl, base, common, m, P, items, dz); }
/* 상자 밑에 깐 LP의 속비닐: 같은 비닐 모형을 판 크기로 */
export function polyBag(gl, base, u, P) { const C = base._slvMs || (base._slvMs = {}), k = (0).toFixed(4), m = C[k] || (DZ = 0, C[k] = build(gl)), K = window.__bagK || (window.__lpDay || !base._lampP ? [0.16, 0.5, 1.9, 0.0005, 0.9] : [0.04, 0.12, 0.38, 0.0004, 0.8]), S = G.ident(); S[0] = S[5] = 0.965; S[10] = 0.75; drawClear(gl, u, G.chain(P, S), [[m, ...K]]); }
