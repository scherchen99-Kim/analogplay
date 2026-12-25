/* 아이폰 전용 위에서 본 카세트 (형 12/25 '카세트 만들기', LP와 같은 방식): 화면 전체가 윗판. 세로 = 카세트를 세워(라벨이 오른쪽) 크게, 가로 = 눕혀 읽히게.
   카세트는 진짜 모형(cassette.js), 윗판·단추·볼륨·계기판은 셰이더 식(uMode 49 tpBody, uTpU.w 3 = 가로 · 4 = 세로) */
import * as G from '../vinyl/gl-util.js';
import * as TP from '../vinyl/topdeck.js?v=14';
import { cassette, cassetteEnd } from './cassette.js?v=3'; import { tapeMech } from './mech.js?v=4';
import { TAPE_FIN, TAPE_SHELL } from './render-tape.js?v=an62tmn';
const Z = -0.022, off = [0, 0, 0], ez = (a, b, q) => Math.abs(b - a) < 0.004 ? b : a + (b - a) * q;
export class TopTape {
  constructor(base, t1) { this.base = base; this.t1 = t1; this.gl = base.gl; this.plate = G.mesh(this.gl, G.box(-0.7, -0.7, Z - 0.02, 0.7, 0.7, Z)); this.dn = [0, 0, 0, 0]; this.lit = 0; }
  draw(st) {
    const base = this.base, gl = this.gl, t1 = this.t1, c = base.canvas, dpr = Math.min(2, window.__ss || window.devicePixelRatio || 1), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const L = this.L = TP.layoutTape(c.clientWidth, c.clientHeight), cs = {}; TP.cam(L, cs); const cam = base.camera(cs);
    const F = TAPE_FIN[st.finish] && st.finish !== 'clear' ? TAPE_FIN[st.finish] : TAPE_FIN.grey, MB = st.mono && !st.mono.keepBody ? st.mono.body : null, wood = !MB && F.wood ? F.wood : null, PC = MB || (wood ? [0.20, 0.105, 0.055] : F.col);
    window.__tpC = PC; window.__tpLt = PC[0] * 0.3 + PC[1] * 0.59 + PC[2] * 0.11 > 0.30 ? 1 : 0;
    /* 넣고 빼기: 살짝 들려 화면 왼쪽으로 미끄러짐 */ const pk = 0.0100 / cs.dist, PX = (L.W / 2 - L.cx) / L.s * pk, PY = (L.cy - L.H / 2) / L.s * pk; /* 높이만큼 화면 바깥으로 밀려 보이는 것 되돌림 → 칸 가운데 */ const lift = Math.max(0, Math.min(1, st.lift || 0)), go = lift * lift, inn = lift < 0.999, M = G.chain(G.T(-go * (L.cx + L.cw) / L.s + (L.vert ? 0.0004 : 0) + PX, (L.vert ? 0 : 0.0004) + PY, Z + 0.006 * Math.min(1, lift * 5)), G.Rz(L.vert ? -Math.PI / 2 : 0)), DM = G.chain(G.T(0, 0, Z), G.Rz(L.vert ? -Math.PI / 2 : 0));
    const items = [[this.plate, G.ident(), PC, 0.6, wood ? 1 : 0, 49, off]], NC = inn ? cassette(t1, base, M, st, TAPE_SHELL, 1, 1) : (t1._cas = null); if (NC) { if (t1.shell !== 'clear') for (const it of NC.slice(0, 2)) { it[2] = it[2].map((v) => v * (t1.shell && t1.shell !== 'black' ? 0.9 : 0.42)); it[3] = 1; it[7] = [0, 0.06]; } /* 천장 빛이 되비쳐 검은 껍데기가 회색으로 뜨지 않게 */ items.push(...NC); }
    if (lift < 0.02) this._mc = 1; /* 카세트가 들어 있으면 헤드 판은 안으로 (칸 테두리 위로 삐져나오지 않게) */ const MQ = tapeMech(this, base, DM, 'plateA', st, null); if (MQ) items.push(...(lift < 0.02 ? MQ.slice(5).filter((it, i) => i !== 2) : MQ));   /* 카세트가 들어 있으면 받침 부품은 가려짐 (칸 가장자리로 삐져나와 보임) */
    /* 그림자 지도: 왼쪽 위에서 거의 머리 위 */ const l = Math.hypot(0.30, 0.26, 1), d = [-0.30 / l, 0.26 / l, 1 / l], OR = 0.16, at = [0, 0, Z], lvp = G.mul(G.ortho(-OR, OR, -OR, OR, 0.3, 1.7), G.lookAt(at.map((v, i) => v + d[i]), at, [0, 1, 0]).m), SZ = base.shadowSize || 2048;
    gl.bindFramebuffer(gl.FRAMEBUFFER, base.fbo); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(base.dep.p); gl.uniformMatrix4fv(base.dep.u.uVP, false, lvp); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
    for (const it of items) { if (it[0] === this.plate || it[0].noSh) continue; gl.uniformMatrix4fv(base.dep.u.uM, false, it[1]); gl.bindVertexArray(it[0].vao); gl.drawArrays(gl.TRIANGLES, 0, it[0].count); } gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0.004, 0.004, 0.005, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, base.tex.shadow);
    /* 식에 넘길 값 (단위 = 카세트 가운데에서 잰 px, k로 나눔) */ const k = L.k, U = (x, y) => [(x - L.cx) / k, (y - L.cy) / k], on = st.playing && window.__tpOn ? 1 : 0, C = []; this.lit = ez(this.lit, on, 0.16);
    L.key.forEach((q, i) => { this.dn[i] = ez(this.dn[i], window.__tpP === i || (i === 1 && on) ? 1 : 0, 0.35); C.push(...U(...q), this.dn[i], i === 1 ? this.lit : 0); });
    const xs = L.key.map((q) => q[0]), ys = L.key.map((q) => q[1]), mid = (a) => (Math.max(...a) + Math.min(...a)) / 2, hf = (a) => (Math.max(...a) - Math.min(...a)) / 2, g = 2.6 * k, v = Math.max(0, Math.min(1, window.__tpV == null ? 0.5 : window.__tpV)), len = Math.abs(L.vol[1] - L.vol[0]) / k / 2, vm = (L.vol[0] + L.vol[1]) / 2;
    const E = st.led, lv = (x) => Math.max(0, Math.min(1, (x + 24) / 28)), I = { uTpA: [0, 0, 0, 0], uTpR: [0, 0, 0, 0], uTpU: [...U(L.W / 2, L.H / 2), L.s / k, L.vert ? 4 : 3], uTpT: [...U(mid(xs), mid(ys)), (hf(xs) + L.kw / 2 + g) / k, (hf(ys) + L.kh / 2 + g) / k], uTpW: [...(L.vert ? U(L.vol[2], vm) : U(vm, L.vol[2])), len, 3.6], uTpK: [(v * 2 - 1) * (len - 9.4), 0, L.kw / 2 / k, L.kh / 2 / k],
      uTpQ: [0, 0, L.cw / 2 / k, L.ch / 2 / k], uTpM: [...U(L.met[0], L.met[1]), L.met[2] / k, L.met[3] / k], uTpN: E ? [lv(E.v[0]), lv(E.v[1]), lv(E.p[0]), lv(E.p[1])] : [0, 0, 0, 0] };
    t1.dayR.begin({ ...st, day: 0, amp: 0 }, base.lvp);
    const common = (u) => { gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix4fv(u.uLVP, false, lvp); t1.dayR.uni(u); gl.uniform3fv(u.uEye, cam.eye); gl.uniform1i(u.uShadow, 3); gl.uniform4f(u.uLamp, 0, 0, 0, 0); gl.uniform1f(u.uToon, 0); for (const n in I) if (u[n]) gl.uniform4fv(u[n], I[n]); if (u.uTpC) gl.uniformMatrix4fv(u.uTpC, false, C); };
    const u = base.std.u, wt = wood ? base.woodTex(wood) : null; gl.useProgram(base.std.p); common(u); gl.uniform2f(u.uPivot, 9, 9); gl.uniform1f(u.uBot, Z - 0.05); gl.uniform4f(u.uFoot, 0, 0, 9, 9); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, wt); gl.uniform1i(u.uWood, 5); gl.uniform1f(u.uWoodOn, wt ? 1 : 0); gl.activeTexture(gl.TEXTURE3);
    for (const [mesh, m, col, ro, me, mode, em, e2] of items) { gl.uniformMatrix4fv(u.uM, false, m); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uEmis, em); gl.uniform1f(u.uRough, ro); gl.uniform1f(u.uMetal, me); gl.uniform1i(u.uMode, mode); gl.uniform1f(u.uCoat, e2 ? e2[0] : 0); gl.uniform1f(u.uAmb, e2 ? e2[1] : 0); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count); }
    cassetteEnd(t1, base, common, st); gl.useProgram(base.std.p); gl.uniform1f(u.uWoodOn, 0); t1.dayR.end([base.std, t1.prog]); this.cam = cam; return cam;
  }
}
