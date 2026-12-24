/* 풍경방 탁상시계 (형 12/24 '옆에 시계정도는 있어야할듯 시계보는용도로 체크할수도 있으니'): 이 컴퓨터의 실제 시각. 기기 옆 탁자 위.
   검은 무광 원통 몸통 + 얇은 금속 테 + 크림색 눈금판(숫자·눈금은 그림 한 장) + 바늘 셋(셰이더에서 계산해 또렷하게) + 볼록 유리 비침. 기기 그림 뒤에 같은 카메라로 덧그림 */
import * as G from './vinyl/gl-util.js?v=wn7';
const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uM, uVP; out vec3 vL, vW, vN;
void main() { vec4 w = uM * vec4(aP, 1.0); vL = aP; vW = w.xyz; vN = mat3(uM) * aN; gl_Position = uVP * w; }`;
const FS = `#version 300 es
precision highp float; in vec3 vL, vW, vN; out vec4 o; uniform vec3 uEye, uA, uK, uC; uniform vec4 uP; uniform vec3 uT; uniform int uMd; uniform sampler2D uD;
float hand(vec2 p, float a, float l, float b, float w0, float w1, float px) { vec2 d = vec2(sin(a), cos(a)); float y = dot(p, d), x = abs(dot(p, vec2(d.y, -d.x))), t = clamp((y + b) / (l + b), 0.0, 1.0), w = mix(w0, w1, t); return smoothstep(px, -px, max(x - w, max(y - l, -b - y))); }
void main() {
  if (uMd == 2) { float r = length(vL.xy / vec2(0.066, 0.040)); o = vec4(0.0, 0.0, 0.0, 0.62 * exp(-r * r * 2.6) * smoothstep(1.7, 0.9, r)); return; }   /* 탁자에 닿은 그늘 */
  vec3 N = normalize(vN), V = normalize(uEye - vW), L = normalize(vec3(-0.45, -0.62, 0.72)), H = normalize(L + V), R = reflect(-V, N); float nl = max(dot(N, L), 0.0), nh = max(dot(N, H), 0.0), F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float env = 0.16 + 0.84 * smoothstep(-0.15, 0.95, R.z) + 0.9 * smoothstep(0.90, 0.985, dot(R, normalize(vec3(-0.62, -0.50, 0.60))));
  if (uMd == 1) { vec2 p = vL.xy / 0.0436; float px = length(fwidth(p)) * 0.75; vec3 c = texture(uD, p * vec2(0.5, -0.5) + 0.5).rgb; vec2 sh = vec2(0.022, -0.030);
    float hs = max(max(hand(p - sh, uT.x, 0.50, 0.12, 0.040, 0.030, px + 0.03), hand(p - sh, uT.y, 0.76, 0.14, 0.031, 0.021, px + 0.03)), hand(p - sh * 1.2, uT.z, 0.84, 0.22, 0.008, 0.006, px + 0.02) * 0.7); c *= 1.0 - 0.32 * hs;
    vec3 bk = vec3(0.035); c = mix(c, bk, hand(p, uT.x, 0.50, 0.12, 0.040, 0.030, px)); c = mix(c, bk, hand(p, uT.y, 0.76, 0.14, 0.031, 0.021, px)); vec3 sc = vec3(0.80, 0.27, 0.07); c = mix(c, sc, hand(p, uT.z, 0.84, 0.22, 0.008, 0.006, px)); c = mix(c, sc, smoothstep(px, -px, length(p) - 0.044)); c = mix(c, bk, smoothstep(px, -px, length(p) - 0.014));
    float rr = length(p); c *= 1.0 - 0.34 * smoothstep(0.86, 1.0, rr) * smoothstep(-0.6, 0.9, dot(normalize(p + 1e-4), vec2(-0.55, 0.83)));   /* 테 그늘 */
    c *= uA * 1.05 + uK * (0.35 + 0.65 * nl); vec3 Ng = normalize(N + 0.30 * (mat3(1.0) * vec3(p.x, 0.0, p.y))), Rg = reflect(-V, Ng); c += (uA + uK) * (0.030 * smoothstep(0.1, 0.9, Rg.z) + 0.16 * smoothstep(0.93, 0.99, dot(Rg, normalize(vec3(-0.62, -0.50, 0.60))))); o = vec4(c, 1.0); return; }
  vec3 c = uC * (uA + uK * nl) * (1.0 - uP.y) + (uA + uK) * (uP.y > 0.5 ? uC * env * 1.15 : vec3(F * env * 0.55)) + uK * pow(nh, uP.x) * uP.z; c *= mix(0.55, 1.0, smoothstep(uP.w, uP.w + 0.030, vW.z)); o = vec4(c, 1.0); }`;
export class ViewClock {
  constructor(gl) { this.gl = gl; const L = (p) => G.lathe(p, 128), m = (d) => G.mesh(gl, d); this.pg = G.program(gl, VS, FS);
    this.body = m(L([[0, -0.034], [0.0430, -0.034], [0.0462, -0.0325], [0.0478, -0.029], [0.0478, -0.0022], [0.0470, -0.0008]]));
    this.ring = m(L([[0.0478, -0.0030], [0.0484, -0.0022], [0.0484, 0.0004], [0.0476, 0.0013], [0.0452, 0.0013], [0.0440, 0.0004], [0.0436, -0.0020]]));
    this.dial = m(new Float32Array([...Array(96).keys()].flatMap((i) => { const a = i / 96 * 2 * Math.PI, b = (i + 1) / 96 * 2 * Math.PI, r = 0.0437; return [0, 0, -0.0018, 0, 0, 1, r * Math.cos(a), r * Math.sin(a), -0.0018, 0, 0, 1, r * Math.cos(b), r * Math.sin(b), -0.0018, 0, 0, 1]; })));
    this.foot = m(G.rbox(-0.0290, 0.0005, 0.0290, 0.0345, 0, 0.0110, 0.005, 0.0016, 8)); const s = 0.12; this.sh = m(new Float32Array([-s, -s, 0, 0, 0, 1, s, -s, 0, 0, 0, 1, s, s, 0, 0, 0, 1, -s, -s, 0, 0, 0, 1, s, s, 0, 0, 0, 1, -s, s, 0, 0, 0, 1]));
    const cv = document.createElement('canvas'), W = cv.width = cv.height = 1024, g = cv.getContext('2d'); g.fillStyle = '#ece6d8'; g.fillRect(0, 0, W, W); g.translate(W / 2, W / 2); g.fillStyle = '#121212';
    for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); const h = i % 5 === 0; g.fillRect(h ? -5 : -2, -W * 0.470, h ? 10 : 4, h ? 34 : 20); g.restore(); }
    g.font = '500 92px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(String(i), Math.sin(a) * W * 0.366, -Math.cos(a) * W * 0.366 + 5); }
    const pt = gl.getParameter(gl.TEXTURE_BINDING_2D); this.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tx); const f = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, f); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const ax = gl.getExtension('EXT_texture_filter_anisotropic'); if (ax) gl.texParameterf(gl.TEXTURE_2D, ax.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.bindTexture(gl.TEXTURE_2D, pt); }
  /* c: { x, y 자리, z 탁자 높이, yaw 돌린 각, k 크기, a 둘레 빛, s 앞 빛 } */
  draw(cam, c) { const gl = this.gl, u = this.pg.u, on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE].map((q) => [q, gl.isEnabled(q)]), pr = gl.getParameter(gl.CURRENT_PROGRAM), pv = gl.getParameter(gl.VERTEX_ARRAY_BINDING), dm = gl.getParameter(gl.DEPTH_WRITEMASK), df = gl.getParameter(gl.DEPTH_FUNC), at = gl.getParameter(gl.ACTIVE_TEXTURE), bf = [gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map((q) => gl.getParameter(q)); gl.activeTexture(gl.TEXTURE0); const t0 = gl.getParameter(gl.TEXTURE_BINDING_2D);
    const k = c.k || 1, sc = G.ident(); sc[0] = sc[5] = sc[10] = k; const B = G.chain(G.T(c.x, c.y, c.z), G.Rz(c.yaw), sc), t = 0.10, X = G.ident(), q = Math.PI / 2 - t; X[5] = Math.cos(q); X[6] = Math.sin(q); X[9] = -Math.sin(q); X[10] = Math.cos(q);   /* 눈금판이 앞(-y)을 보게 세우고 살짝 뒤로 */
    const D = G.chain(B, G.T(0, 0, 0.0565), X), n = new Date(), s = n.getSeconds() + n.getMilliseconds() / 1000, mi = n.getMinutes() + s / 60, hr = (n.getHours() % 12) + mi / 60, TT = Math.PI * 2, go = (m, M, md, col, p) => { gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1i(u.uMd, md); if (col) gl.uniform3fv(u.uC, col); if (p) gl.uniform4f(u.uP, p[0], p[1], p[2], c.z); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count); };
    gl.useProgram(this.pg.p); gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniform3fv(u.uEye, cam.eye); gl.uniform3fv(u.uA, c.a); gl.uniform3fv(u.uK, c.s); gl.uniform3f(u.uT, hr / 12 * TT, mi / 60 * TT, s / 60 * TT); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.uniform1i(u.uD, 0);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); go(this.sh, G.chain(B, G.T(0, 0.012, 0.0004)), 2); gl.disable(gl.BLEND); gl.depthMask(true);
    go(this.foot, B, 0, [0.030, 0.030, 0.032], [40, 0, 0.10]); go(this.body, D, 0, [0.030, 0.030, 0.032], [40, 0, 0.10]); go(this.ring, D, 0, [0.62, 0.60, 0.57], [90, 1, 0.5]); go(this.dial, D, 1);
    gl.bindTexture(gl.TEXTURE_2D, t0); gl.activeTexture(at); gl.depthMask(dm); gl.depthFunc(df); gl.blendFuncSeparate(...bf); for (const [e, v] of on) v ? gl.enable(e) : gl.disable(e); gl.useProgram(pr); gl.bindVertexArray(pv); }
}
