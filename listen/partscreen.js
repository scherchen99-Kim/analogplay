/* 아이폰 발열 (형 12/26 '전체적으로 발열 있는데 낮출 방법'): 다 그린 화면 한 장을 기억해 두고, 움직이는 네모 안(도는 판·릴·글자 창)만 새로 그림. 네모 밖은 기억한 그림으로 채움.
   각도·색·불빛·글자 등 무엇이든 달라지면 전부 새로, 그대로여도 1초에 한 번은 전부. 끄기: window.__noPS = 1 */
const VS = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0, 1); }`;
const FS = `#version 300 es
precision highp float; uniform highp sampler2D uT; out vec4 o; void main(){ o = vec4(texelFetch(uT, ivec2(gl_FragCoord.xy), 0).rgb, 1); }`;
export function partScreen(gl) {
  const bf = gl.bindFramebuffer.bind(gl), ti = gl.texImage2D.bind(gl), ts = gl.texSubImage2D.bind(gl);
  let part = false, box = null, up = 0, snap = null, SW = 0, SH = 0, prog = null, vao = null, key = '', mov = '', at = 0, have = false, busy = false, mine = false, want = false, up0 = 0, uOK = false;
  const clip = () => { gl.enable(gl.SCISSOR_TEST); gl.scissor(box[0], box[1], box[2], box[3]); };
  gl.bindFramebuffer = (t, f) => { bf(t, f); if (part && t !== gl.READ_FRAMEBUFFER) { if (f) gl.disable(gl.SCISSOR_TEST); else clip(); } };
  gl.texImage2D = (...a) => { if (!mine) up++; return ti(...a); }; gl.texSubImage2D = (...a) => { if (!mine) up++; return ts(...a); };
  const ids = new WeakMap(); let idN = 0;
  const rd = (k, v) => { if (typeof v === 'number') return Math.round(v * 1e4); if (!v || typeof v !== 'object' || Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype) return v; if (ArrayBuffer.isView(v)) return Array.from(v); let n = ids.get(v); if (!n) ids.set(v, n = ++idN); return '#' + n; };
  const make = () => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); prog = { p, t: gl.getUniformLocation(p, 'uT') }; vao = gl.createVertexArray(); };
  const drop = () => { key = ''; have = false; };
  const reset = () => { part = busy = false; snap = prog = vao = null; SW = SH = 0; drop(); };
  gl.canvas.addEventListener('webglcontextrestored', reset);
  const S = { n: 0, full: 0, skip: 0, drop,
    /* 0 = 전부 그림, 1 = 네모 안만, 2 = 안 그려도 됨(움직인 게 없음). omit = 매 장면 바뀌지만 네모 안에서만 보이는 값들, pts = 네모로 감쌀 점들(화면 0~1, 아래가 0) */
    begin(name, st, omit, pts, canSkip, upOK) {
      busy = want = part = false; if (window.__noPS || gl.isContextLost()) { drop(); return 0; }
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, now = performance.now(), o = [name, w, h], m = []; for (const k in st) (omit.includes(k) ? m : o).push(k, st[k]);
      const K = JSON.stringify(o, rd), M = JSON.stringify(m, rd), same = K === key && up === up0; if (window.__psLog && K !== key && key) { const a = JSON.parse(key), b = JSON.parse(K); for (let i = 0; i < b.length; i++) if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) window.__psLog.push(b[i - 1] + ':' + JSON.stringify(a[i]) + '>' + JSON.stringify(b[i])); }
      const m0 = mov; key = K; mov = M; up0 = up; uOK = !!upOK; busy = true; want = same; /* 두 장면이 같을 때만 기억해 둠 (손으로 돌리는 동안엔 안 함) */
      if (!same || !have || now - at > 1000) { S.full++; return 0; }
      if (canSkip && M === m0) { busy = false; S.skip++; return 2; }
      if (!pts || !pts.length) { S.full++; return 0; } let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const p of pts) { if (!p) { S.full++; return 0; } x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      x0 = Math.max(0, Math.floor(x0 * w) - 6); y0 = Math.max(0, Math.floor(y0 * h) - 6); x1 = Math.min(w, Math.ceil(x1 * w) + 6); y1 = Math.min(h, Math.ceil(y1 * h) + 6); if (x1 <= x0 || y1 <= y0 || (x1 - x0) * (y1 - y0) > w * h * 0.8) { S.full++; return 0; }
      box = [x0, y0, x1 - x0, y1 - y0]; part = true; bf(gl.FRAMEBUFFER, null); clip(); S.n++; return 1; },
    get part() { return part; }, get box() { return box; },
    end() { if (!busy) return; busy = false; const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, P = part; part = false; gl.disable(gl.SCISSOR_TEST); if (!P && !want) { have = false; return; } if (up !== up0 && uOK) up0 = up; if (up !== up0) { have = have && P; if (!P) { up0 = up; return; } } /* 그리는 중에 새 그림이 올라오면 다음 장면은 전부 */
      const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const b0 = gl.getParameter(gl.TEXTURE_BINDING_2D); bf(gl.FRAMEBUFFER, null);
      if (!P) { mine = true; if (!snap || SW !== w || SH !== h) { if (snap) gl.deleteTexture(snap); snap = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, snap); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB8, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); SW = w; SH = h; } else gl.bindTexture(gl.TEXTURE_2D, snap); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); mine = false; have = true; at = performance.now(); }
      else { if (!prog) make(); const dt = gl.isEnabled(gl.DEPTH_TEST), bl = gl.isEnabled(gl.BLEND), cf = gl.isEnabled(gl.CULL_FACE), dm = gl.getParameter(gl.DEPTH_WRITEMASK); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.viewport(0, 0, w, h); gl.useProgram(prog.p); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, snap); gl.uniform1i(prog.t, 0); gl.enable(gl.SCISSOR_TEST);
        const [x, y, a, b] = box; for (const r of [[0, 0, w, y], [0, y + b, w, h - y - b], [0, y, x, b], [x + a, y, w - x - a, b]]) if (r[2] > 0 && r[3] > 0) { gl.scissor(...r); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null); gl.depthMask(dm); if (dt) gl.enable(gl.DEPTH_TEST); if (bl) gl.enable(gl.BLEND); if (cf) gl.enable(gl.CULL_FACE); }
      gl.bindTexture(gl.TEXTURE_2D, b0); gl.activeTexture(act); } };
  return S;
}
