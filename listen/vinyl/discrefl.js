/* 바늘이 판에 닿은 느낌 (형 12/24 '바늘이 바닥에 닿는 느낌을 어떻게 주지? 그림자는 위에서 봐야 생기는데'):
   검은 판 위 검은 그림자는 안 보임 → 반들반들한 판에 카트리지가 거꾸로 비치고, 바늘 끝에서 비친 것과 만나게. 닿는 자리엔 짙고 좁은 그늘 */
import * as G from './gl-util.js?v=wn7';
/* 칠하는 네모를 24cm → 11cm로: 그 밖은 어차피 0이라 모양은 같고 칸 수는 1/5 (형 12/24 '바늘 닿은 느낌 사라짐' → 기본 화면에서도 켜려고 가볍게) */
const VS = `#version 300 es
uniform mat4 uVP; uniform vec3 uT; out vec2 q; void main() { vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; q = uT.xy + c * 0.055; gl_Position = uVP * vec4(q, 0.00006, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D uS; uniform vec4 uV; uniform vec3 uT, uE; uniform float uK, uR; uniform vec2 uA; uniform float uN, uL;
float bx(vec2 p, vec2 a, vec2 b) { vec2 c = (a + b) * 0.5, g = abs(p - c) - (b - a) * 0.5; return length(max(g, 0.0)) + min(max(g.x, g.y), 0.0); }   /* 네모까지 거리 */
void main() { float r = length(q), d = length(q - uT.xy); if (r > uR) discard; float lab = smoothstep(0.0502, 0.0512, r);
  vec3 V = normalize(uE - vec3(q, 0.0)); float F = mix(0.26, 0.80, pow(1.0 - clamp(V.z, 0.0, 1.0), 1.8));
  vec2 uv = (gl_FragCoord.xy - uV.xy) / uV.zw; float b = (0.35 + smoothstep(0.002, 0.026, d) * 1.9) * uV.w / 900.0; vec4 c = vec4(0.0); float w = 0.0; vec2 rd = q / max(r, 1e-4);   /* 떨어질수록 흐려짐 */
  for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) { float k = exp(-float(i * i + j * j) * 0.16); c += texture(uS, uv + vec2(float(i), float(j)) * b / (uV.zw * 0.5)) * k; w += k; } c /= w;
  vec2 pt = q - uT.xy, hp = vec2(dot(pt, uA), dot(pt, vec2(-uA.y, uA.x)));   /* 헤드셸 방향 좌표: 바늘 끝 = 0, 앞이 +x */
  float dB = bx(hp, mix(vec2(-0.0220, -0.0080), vec2(-0.0160, -0.0033), uN), mix(vec2(0.0040, 0.0080), vec2(0.0056, 0.0033), uN)), dG = bx(hp, vec2(-0.0120, -0.0050), vec2(0.0048, 0.0050));   /* 몸통(판에서 약 6mm 위) · 바늘 덮개(약 2mm 위) */
  float near = smoothstep(0.016, 0.0, dB), k = F * near * lab * uK; float h = uT.z, ao = exp(-d * d / (2.0 * pow(0.0042 + h * 0.9, 2.0))) * 0.38 / (1.0 + h * 260.0) + exp(-d * d / (2.0 * pow(0.013 + h, 2.0))) * 0.16 / (1.0 + h * 160.0);
  float lf = 1.0 / (1.0 + h * 90.0), sB = smoothstep(0.0085 - 0.0035 * uN + h, -0.0065 + 0.0032 * uN, dB) * (0.36 - 0.04 * uN) * lf, sG = smoothstep(0.0036 + h, -0.0030, dG) * 0.24 * lf * (1.0 - uN); ao = 1.0 - (1.0 - ao) * (1.0 - sB) * (1.0 - sG);   /* 카트리지 전체가 판을 가리는 그늘 (형 12/25 '바늘만 그림자가 있다, 카트리지까지'): 높이 뜬 몸통은 넓고 옅게, 판에 가까운 덮개는 좁고 짙게. 12/25 형 '너무 강하니 조금 줄여줘': 가운데 95% → 75% */
  float a = 1.0 - (1.0 - c.a * k * 0.92 * uL) * (1.0 - ao * uK * uL); o = vec4(c.rgb * k * mix(0.45, 1.0, uL), a); /* 밝은 판: 비친 상이 판 색을 덮지 않고 옅게 더해지기만 */ }`;
export class DiscRefl {
  constructor(gl) { this.gl = gl; this.w = this.h = 0; }
  draw(items, tip, vp, eye, std, common, R, k, ax, thin, lum = 0) {
    const gl = this.gl, V = gl.getParameter(gl.VIEWPORT), W = Math.max(8, V[2] >> 1), H = Math.max(8, V[3] >> 1); if (!this.p) { this.p = G.program(gl, VS, FS); this.vao = gl.createVertexArray(); this.f = gl.createFramebuffer(); this.t = gl.createTexture(); this.d = gl.createRenderbuffer(); }
    if (W !== this.w || H !== this.h) { this.w = W; this.h = H; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindRenderbuffer(gl.RENDERBUFFER, this.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, this.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.d); }
    const st = gl.isEnabled(gl.STENCIL_TEST), cc = gl.getParameter(gl.COLOR_CLEAR_VALUE); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindFramebuffer(gl.FRAMEBUFFER, this.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const Mi = G.ident(); Mi[10] = -1; const u = std.u; gl.useProgram(std.p); common(u); gl.uniformMatrix4fv(u.uVP, false, G.mul(vp, Mi)); gl.uniform3f(u.uEye, eye[0], eye[1], -eye[2]); gl.uniform2f(u.uClip, 1, 0.0001);
    for (const [m, M, col, ro, me, mode, em, ex] of items) { gl.uniformMatrix4fv(u.uM, false, M); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uEmis, em); gl.uniform1f(u.uRough, ro); gl.uniform1f(u.uMetal, me); gl.uniform1i(u.uMode, mode); gl.uniform1f(u.uCoat, ex ? ex[0] : 0); gl.uniform1f(u.uAmb, ex ? ex[1] : 0); gl.uniform1f(u.uChrome, ex && ex[2] ? 1 : 0); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count); }
    gl.uniform2f(u.uClip, 0, 0); gl.uniform1f(u.uChrome, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(V[0], V[1], V[2], V[3]); gl.clearColor(...cc); if (st) gl.enable(gl.STENCIL_TEST);
    const p = this.p.u; gl.useProgram(this.p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.uniform1i(p.uS, 0); gl.uniformMatrix4fv(p.uVP, false, vp); gl.uniform3f(p.uT, ...tip); gl.uniform1f(p.uN, thin ? 1 : 0); { const b = Math.max(0, Math.min(1, (lum - 0.06) / 0.08)); gl.uniform1f(p.uL, window.__drB ? 1 : 1 - b * b * (3 - 2 * b)); } /* 형 12/25 '그림자는 검은 LP에만 넣을까?': 어두운 판에만 덧그늘. 밝은 판은 조명 그림자가 이미 또렷함 */ /* LP 4 = 가는 카트리지 (폭 6.6mm) */ { const l = Math.hypot(ax[0], ax[1]) || 1; gl.uniform2f(p.uA, ax[0] / l, ax[1] / l); } gl.uniform3fv(p.uE, eye); gl.uniform4f(p.uV, V[0], V[1], V[2], V[3]); gl.uniform1f(p.uK, k); gl.uniform1f(p.uR, R);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -6); gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0, 0); gl.depthMask(true); gl.disable(gl.BLEND);
  }
}
