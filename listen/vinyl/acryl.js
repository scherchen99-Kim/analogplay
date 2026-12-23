/* 투명 아크릴 누름쇠 (형 12/24 '요런 건 음반이 다 가리니 투명 아크릴로' · 'LP도 하나'): CD 1 · LP 공용.
   1) 뒤쪽 벽을 옅게 → 2) 그 자리 화면을 떠 옴 → 3) 앞면에서 빛을 굴절시켜(1.49) 바닥에 닿는 곳의 그림을 보여 줌(옆벽에선 한두 번 되비침) → 4) 색 없이 방 조명 반사만 더함(기기와 같은 조명 계산) */
import * as G from './gl-util.js?v=wn7';
const VS = `#version 300 es
in vec3 aP, aN; uniform mat4 uM, uVP; out vec3 vW, vN;
void main() { vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = mat3(uM) * aN; gl_Position = uVP * w; }`;
const FS = `#version 300 es
precision highp float; in vec3 vW, vN; out vec4 o;
uniform mat4 uVP; uniform vec3 uEye, uC; uniform float uR, uH; uniform sampler2D uBg; uniform vec4 uBox; uniform int uBack; uniform float uLit, uEd;
vec3 bg(vec3 p) { vec4 c = uVP * vec4(p, 1.0); vec2 q = (c.xy / c.w * 0.5 + 0.5 - uBox.xy) / uBox.zw; return texture(uBg, clamp(q, 0.004, 0.996)).rgb; }
void main() {
  vec3 N = normalize(vN), V = normalize(uEye - vW); float nv = dot(N, V);
  if (uBack == 1) { float e = pow(1.0 - min(1.0, abs(nv)), 3.0); o = vec4(vec3(uLit), 0.05 + 0.30 * e); return; }
  nv = max(nv, 0.0);
  vec3 d = refract(-V, N, 1.0 / 1.49), p = vW - uC; float loss = 1.0; vec3 c = vec3(0.0); bool hit = false;
  for (int i = 0; i < 3; i++) {
    float a = dot(d.xy, d.xy), b = dot(p.xy, d.xy), k = dot(p.xy, p.xy) - uR * uR;
    float tc = a > 1e-6 ? (-b + sqrt(max(b * b - a * k, 0.0))) / a : 1e3, tz = d.z < -1e-4 ? -p.z / d.z : d.z > 1e-4 ? (uH - p.z) / d.z : 1e3;
    if (tz <= tc) { p += d * tz; if (d.z < 0.0) { c = bg(p + uC); hit = true; } break; }
    p += d * tc; vec3 n = vec3(-p.xy / uR, 0.0); d = reflect(d, n); loss *= 0.86;
  }
  if (!hit) c = mix(bg(vW), vec3(uLit), 0.35);
  float F = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
  c = c * loss * 0.97 * (1.0 - F) + vec3(uLit) * (0.012 + 0.45 * F);
  float ch = smoothstep(0.15, 0.45, N.z) * (1.0 - smoothstep(0.90, 0.985, N.z)), rr = length((vW - uC).xy) / uR; vec3 Lh = normalize(vec3(-0.5, 0.6, 0.6)); c += vec3(uLit) * ch * smoothstep(0.90, 0.96, rr) * (uEd * (0.35 + 0.65 * abs(dot(normalize(N.xy + 1e-5), Lh.xy)) * 1.28));   /* 깎은 모서리가 하얗게 빛나는 선 */
  o = vec4(c, 1.0);
}`;
export const spool = (r, h) => { const k = r / 0.0365, z = h / 0.0222;   /* CD 누름쇠와 같은 실패 모양, 모서리만 더 곱게 */
  return [[0, 0], [0.0358, 0], [0.0365, 0.0007], [0.0365, 0.0040], [0.0355, 0.0052], [0.033, 0.0060], [0.0305, 0.0074], [0.0290, 0.0092], [0.0285, 0.0111], [0.0290, 0.0130], [0.0305, 0.0148], [0.033, 0.0162], [0.0353, 0.0170], [0.0360, 0.0177], [0.0360, 0.0209], [0.0348, 0.0222], [0, 0.0222]].map(([a, b]) => [a * k, b * z]); };
export class Acryl {
  constructor(gl, r, h) { this.gl = gl; this.r = r; this.h = h; this.mesh = G.mesh(gl, G.lathe(spool(r, h), 128)); this.w = this.hh = 0; }
  /* M: 놓는 자리(회전·크기 포함) · s: 크기 배율 · std/common: 기기와 같은 조명 계산 · lit: 방 밝기(0~1) */
  draw(M, s, vp, eye, std, common, lit) {
    const gl = this.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, R = this.r * s, HT = this.h * s, C = [M[12], M[13], M[14]];
    if (window.__acX === 3) return; if (!this.pg) this.pg = G.program(gl, VS, FS);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 24; i++) { const a = i / 12 * Math.PI, x = C[0] + R * 1.04 * Math.cos(a), y = C[1] + R * 1.04 * Math.sin(a), z = C[2] + (i & 1 ? HT : 0), q = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; if (q <= 0) return; const X = ((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / q + 1) / 2 * W, Y = ((vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / q + 1) / 2 * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    x0 = Math.max(0, Math.floor(x0) - 4); y0 = Math.max(0, Math.floor(y0) - 4); x1 = Math.min(W, Math.ceil(x1) + 4); y1 = Math.min(H, Math.ceil(y1) + 4); const w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
    const u = this.pg.u, n = this.mesh.count; gl.useProgram(this.pg.p); gl.uniformMatrix4fv(u.uM, false, M); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uC, C); gl.uniform1f(u.uR, R); gl.uniform1f(u.uH, HT); gl.uniform1f(u.uLit, lit); gl.uniform1i(u.uBg, 0); gl.uniform1f(u.uEd, window.__acE || 0.8);
    gl.bindVertexArray(this.mesh.vao); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.cullFace(gl.FRONT); gl.uniform1i(u.uBack, 1); gl.drawArrays(gl.TRIANGLES, 0, n);
    gl.activeTexture(gl.TEXTURE0); if (!this.tx) { this.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tx); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); } else gl.bindTexture(gl.TEXTURE_2D, this.tx);
    if (w !== this.w || h !== this.hh) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); this.w = w; this.hh = h; }
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x0, y0, w, h);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.cullFace(gl.BACK); gl.uniform1i(u.uBack, 0); gl.uniform4f(u.uBox, x0 / W, y0 / H, w / W, h / H); gl.drawArrays(gl.TRIANGLES, 0, n);
    if (window.__acX === 1) { gl.disable(gl.CULL_FACE); return; } const q = std.u; gl.useProgram(std.p); common(q); gl.uniformMatrix4fv(q.uM, false, M); gl.uniform3fv(q.uCol, [0, 0, 0]); gl.uniform3fv(q.uEmis, [0, 0, 0]); gl.uniform1f(q.uRough, 0.05); gl.uniform1f(q.uMetal, 0); gl.uniform1i(q.uMode, 0); gl.uniform1f(q.uCoat, 1); gl.uniform1f(q.uAmb, 0); if (q.uChrome) gl.uniform1f(q.uChrome, 0); if (q.uTopS) gl.uniform1f(q.uTopS, 0); if (q.uGlass) gl.uniform1f(q.uGlass, 0); if (q.uDim) gl.uniform2f(q.uDim, 0, 0);
    gl.enable(gl.BLEND); { const k = window.__acR || 0.5; gl.blendColor(k, k, k, 1); } gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(this.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, n);
    gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  }
}
