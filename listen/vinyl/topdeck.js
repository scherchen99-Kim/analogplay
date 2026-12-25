/* 아이폰 전용 LP 1 (형 12/25 '아래위로 길쭉, 톤암 위치 변경, 버튼 위치 변경'): 화면 전체가 윗판. 판·톤암은 LP 1 모형 그대로, 축–판 거리도 실제 치수.
   톤암을 판 둘레로 돌려 앉힘 = 카메라를 az만큼 돌리고, 윗판·단추·볼륨은 화면에 맞춰 새로 놓음. 배치는 화면 px로 적고 s(px/m)로 바꿈. */
const Z = -0.022, D2 = Math.PI / 180;
/* 톤암이 쉬는 자리(바늘이 판 가운데에서 떨어진 거리): 세로 = 판 바로 밖, 가로 = 판 옆에 똑바로 (형 12/25 그림) */ export const restR = () => (innerWidth > innerHeight ? 0.248 : 0.160);
/* 앱은 화면 끝까지 씀: 시계·카메라·홈 막대 자리 [위,오른쪽,아래,왼쪽] (형 12/25 '우리 이거 앱용이잖아') */ let sfE = null, sfT = 0, sfV = [0, 0, 0, 0]; const safe = () => { if (!document.body) return sfV; if (!sfE) { sfE = document.createElement('div'); sfE.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(sfE); } const n = performance.now(); if (n - sfT > 400 || !sfT) { sfT = n; const c = getComputedStyle(sfE); sfV = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map((v) => parseFloat(v) || 0); } return sfV; };
export function layout(W, H0) { const [sT, sR, sB, sL] = safe(), H = W < H0 ? H0 - sT - sB : H0;
  if (W < H) { /* 형 12/25 그림 치수(그림 폭 524 → 393). 위 아이콘 줄과 아래 곡 정보 사이에만. 짧은 화면(사파리 주소창, 형 12/25 '주소창이 있어서 어색')은 판·톤암을 오른쪽에 붙이고 단추 줄은 화면 폭대로 */
    const kx = W / 393, k0 = Math.min(kx, (H - 178) / 625), full = 393 * k0 + 137 * k0 - W > 74 * k0 ? 0 : 1 /* 형 12/25 '비율 때문에 애매하게 잘리넹': 조금만 잘릴 거면 판을 통째로 */, k = full ? Math.min(k0, (W - 18) / 534) : k0, free = H - 178 - 625 * k, y0 = sT + 66 + Math.min(34, free) + Math.max(0, free - 49) / 2 - 100 * k, X = full ? 8 + 149 * k : W - 393 * k, kr = Math.min(kx, k * 1.22), r = (347 - 34) * k + X - 45 * k, g = Math.min(kr, (r - 24 * kx) / 284);
    return { W, H: H0, land: false, k, s: 1600 * k, cx: X + 104 * k, cy: y0 + 388 * k, az: -1 * D2, key: [0, 1, 2, 3].map((i) => [24 * kx + (34.5 + i * 71) * g, y0 + 683 * k]), kw: 71 * g - 2.5 * k, kh: 48 * k, vert: true, vol: [y0 + 709.6 * k, y0 + 575.6 * k, X + 347 * k] /* 홈 아래 끝 = 단추 홈 아래 끝 */ }; }
  /* 가로: 왼쪽 위 아이콘(카메라 자리 포함) · 판 · 톤암 · 단추가 서로 안 겹치게 */ const a = sL + 56, k = Math.min(H / 393, W / 852, (W - sR - 15 - a) / 702), x0 = (W - 852 * k) / 2, cx = Math.max(x0 + 300 * k, a + 222 * k), x1 = Math.min(x0, W - sR - 6 - 815.1 * k);
  return { W, H, land: true, k, s: 1400 * k, cx, cy: H / 2 - 92 * k, az: 40.3 * D2, key: [2, 0, 1, 3].map((i) => [x1 + (708 + (i % 2) * 70.5) * k, H / 2 + (-54 + (i >> 1) * 50.5) * k]) /* 위 = 재생·되돌림, 아래 = 앞 곡·뒤 곡 (형 12/25) */, kw: 68 * k, kh: 48 * k, vert: false, vol: [x1 + 671.4 * k, x1 + 815.1 * k, H / 2 + 52 * k] /* 홈 길이 = 단추 홈 폭 */ };
}
/* 카세트 (형 12/25): 단추·볼륨 자리는 LP와 똑같이, 판 자리에 카세트 · 톤암 자리에 두 줄 소리 불빛. cw·ch = 카세트 칸(px), met = [가운데 x, y, 긴 쪽 반, 짧은 쪽 반] */
export function layoutTape(W, H0) { const L = layout(W, H0), k = L.k, [sT, sR, sB, sL] = safe(), xs = L.key.map((q) => q[0]), ys = L.key.map((q) => q[1]), x0 = Math.min(...xs) - L.kw / 2, x1 = Math.max(...xs) + L.kw / 2, G = 5.5 * k;
  if (L.vert) { const top = sT + 122, bot = Math.min(...ys) - L.kh / 2 - 26 * k, ch = Math.min(bot - top, (x1 - x0 + 5 * k) * 1.5555), y = bot - ch - Math.max(0, bot - top - ch) * 0.5, s = (ch - 2 * G) / 0.1040, cw = 0.0660 * s + 2 * G, cx = (x0 + x1) / 2;
    const mt = y, mb = L.vol[1] - 34 * k; return { ...L, s, cx, cy: y + ch / 2, az: 0, cw, ch, met: [L.vol[2], (mt + mb) / 2, (mb - mt) / 2, 11.5 * k] }; }
  const a = sL + 60, b = x0 - 26 * k, top = 16, bot = H0 - sB - 56, cw = Math.min(b - a, (bot - top - 2 * G) / 0.0660 * 0.1040 + 2 * G), s = (cw - 2 * G) / 0.1040, ch = 0.0660 * s + 2 * G, yt = Math.min(...ys) - L.kh / 2 - 29 * k;
  return { ...L, s, cx: (a + b) / 2, cy: (top + bot) / 2, az: 0, cw, ch, met: [(x0 + x1) / 2, yt, (x1 - x0) / 2 + 2.6 * k, 10.5 * k] }; }
export function cam(L, st) { const c = Math.cos(L.az), s = Math.sin(L.az), x = (L.W / 2 - L.cx) / L.s, y = (L.cy - L.H / 2) / L.s; st.at = [c * x - s * y, s * x + c * y, Z]; st.az = L.az; st.el = 1.5700; st.zoom = 0; st.pan = [0, 0]; st.distK = 1; st.dist = L.H / L.s / (2 * Math.tan(15 * D2)); st.shift = 0; st.shiftY = 0; }
export function swap(R, G, items, st, L, ico, LPI) {
  R._ledL = null; const m = R.m, gl = R.gl, key = [L.W, L.H].join(), off = [0, 0, 0], B = Math.max(L.W, L.H) / L.s * 1.3;
  let T = R._tpD; if (!T || T.key !== key) { const mk = (d) => G.mesh(gl, d);
    T = R._tpD = { key,
      plate: mk(G.lathe([[B, Z - 0.004], [B, Z], [0.1600, Z], [0.1590, Z - 0.0004], [0.1583, Z - 0.0013], [0.1583, Z - 0.012]], 200)), well: mk(G.lathe([[0.1590, Z - 0.0102], [0, Z - 0.0102]], 96)),
      /* 짧은 톤암: 받침 · 도는 요크 · 곧은 대 · 짧은 추 (형 12/25 그림). 바늘·카트리지·헤드셸은 LP 1 것 */
      ...(() => { const h = 0.030, S = 96, X = (d) => { const o = new Float32Array(d.length); for (let i = 0; i < d.length; i += 3) { o[i] = d[i + 2]; o[i + 1] = d[i]; o[i + 2] = d[i + 1]; } return o; }, Y = (d) => { const o = new Float32Array(d.length); for (let i = 0; i < d.length; i += 3) { o[i] = d[i + 1]; o[i + 1] = d[i + 2]; o[i + 2] = d[i]; } return o; };
        return { aBase: mk(G.lathe([[0.0205, Z], [0.0205, Z + 0.0070], [0.0197, Z + 0.0078], [0.0160, Z + 0.0078], [0.0156, Z + 0.0082], [0.0156, h - 0.0145], [0.0148, h - 0.0137], [0, h - 0.0137]], S)), aRing: mk(G.lathe([[0.0176, Z + 0.0079], [0.0176, Z + 0.0088], [0.0166, Z + 0.0092], [0.0156, Z + 0.0092]], S)),
          aYoke: mk(G.merge(G.lathe([[0.0140, -0.0136], [0.0140, -0.0092], [0.0134, -0.0086], [0, -0.0086]], S), G.rbox(-0.0062, 0.0092, 0.0062, 0.0136, -0.0088, 0.0066, 0.0016, 0.0009), G.rbox(-0.0062, -0.0136, 0.0062, -0.0092, -0.0088, 0.0066, 0.0016, 0.0009))), aPin: mk(G.merge(Y(G.lathe([[0, -0.0148], [0.0026, -0.0148], [0.0032, -0.0143], [0.0032, 0.0143], [0.0026, 0.0148], [0, 0.0148]], 40)))),
          aBlk: mk(G.rbox(-0.0120, -0.0064, 0.0120, 0.0064, -0.0064, 0.0064, 0.0022, 0.0012)), aTube: mk(X(G.lathe([[0, 0.0100], [0.0052, 0.0100], [0.0052, 0.0168], [0.0046, 0.0174], [0.0036, 0.0176], [0.0036, 0.1395], [0.0050, 0.1398], [0.0056, 0.1404], [0.0056, 0.1528], [0.0050, 0.1534], [0, 0.1534]], 48))),
          aStem: mk(X(G.lathe([[0.0034, -0.0180], [0.0034, -0.0110]], 40))), aWgt: mk(X(G.lathe([[0, -0.0318], [0.0108, -0.0318], [0.0118, -0.0308], [0.0118, -0.0206], [0.0114, -0.0202], [0.0114, -0.0196], [0.0118, -0.0192], [0.0118, -0.0168], [0.0110, -0.0160], [0, -0.0160]], S))),
          aRest: mk(G.merge(G.lathe([[0.0052, Z], [0.0052, Z + 0.0016], [0.0046, Z + 0.0022], [0.0030, Z + 0.0022], [0.0030, h - 0.0125], [0, h - 0.0125]], 40), G.rbox(-0.0030, -0.0062, 0.0030, 0.0062, h - 0.0135, h - 0.0098, 0.0012, 0.0006), G.rbox(-0.0030, 0.0044, 0.0030, 0.0062, h - 0.0100, h - 0.0030, 0.0008, 0.0005), G.rbox(-0.0030, -0.0062, 0.0030, -0.0044, h - 0.0100, h - 0.0030, 0.0008, 0.0005))),
          aScr: mk(G.merge([G.lathe([[0.0021, 0], [0.0021, 0.0010], [0.0017, 0.0014], [0, 0.0014]], 28), [-0.0095, 0.0056, -0.0072]], [G.lathe([[0.0021, 0], [0.0021, 0.0010], [0.0017, 0.0014], [0, 0.0014]], 28), [-0.0095, -0.0056, -0.0072]])) }; })() }; }
  const pick = (q) => items.find((x) => x[0] === q); const P0 = pick(m.plate), PC = P0 ? P0[2] : [0.045, 0.047, 0.052]; window.__tpC = PC; window.__tpLt = PC[0] * 0.3 + PC[1] * 0.59 + PC[2] * 0.11 > 0.30 ? 1 : 0; /* 밝은 몸체면 글자·아이콘 검정 */
  const OUT = new Set([m.floor, m.body, m.plate, m.feet, m.strobe, m.lens, m.slot, m.fader, m.ledPitch, m.tMot, m.tGap, m.tPul, m.tBelt, ...m.btnL, ...m.bLed, ...Object.keys(m).filter((k) => /^lr[a-z]/.test(k)).map((k) => m[k])]);
  const fl = pick(m.floor); for (let i = items.length - 1; i >= 0; i--) if (OUT.has(items[i][0])) items.splice(i, 1);
  if (fl) items.unshift([fl[0], G.chain(fl[1], G.T(0, 0, -0.30)), ...fl.slice(2)]);   /* 0번은 늘 바닥: 윗판 아래로 숨김 */
  { const F = R._tpF, A = R._tpA; if (F && A) { const O = new Set(F.out); for (let i = items.length - 1; i >= 0; i--) if (O.has(items[i][0])) items.splice(i, 1); const sh = pick(F.shell); if (sh) sh[1] = G.chain(A.arm, G.T(A.le - 0.2286, 0, 0));
    const FX = G.T(A.x, A.y, 0), SW = G.chain(G.T(A.x, A.y, A.h), G.Rz(st.al)), SL = G.chain(A.arm, G.Ry(0.0846)), BK = [0.020, 0.020, 0.021], SV = [0.032, 0.032, 0.0335], AM = [0.2, 0.5];
    items.push([T.aBase, FX, BK, 0.36, 0.6, 0, off], [T.aRing, FX, SV, 0.24, 0.8, 0, off, AM], [T.aYoke, SW, BK, 0.34, 0.6, 0, off], [T.aPin, A.arm, SV, 0.24, 0.8, 0, off, AM], [T.aBlk, A.arm, [0.024, 0.024, 0.025], 0.36, 0.7, 0, off], [T.aTube, SL, [0.050, 0.050, 0.052], 0.20, 0.9, 0, off], [T.aStem, A.arm, SV, 0.24, 0.8, 0, off, AM], [T.aWgt, A.arm, [0.022, 0.022, 0.023], 0.34, 0.7, 0, off], [T.aScr, G.chain(A.arm, G.T(A.le, 0, 0)), SV, 0.24, 0.8, 0, off, AM], [T.aRest, G.chain(FX, G.Rz(A.rest), G.T(0.046, 0, 0)), BK, 0.36, 0.6, 0, off]); } }
  /* 윗판·단추·볼륨은 모형 대신 셰이더 식(uMode 49, tpBody)이 그림. 단위 = 판 가운데에서 잰 px(k로 나눔). 눌림·불빛은 스르르 */
  const U = (x, y) => [(x - L.cx) / L.k, (y - L.cy) / L.k], on = st.motor && window.__tpOn ? 1 : 0, D = R._tpDn || (R._tpDn = [0, 0, 0, 0]), ez = (a, b, q) => Math.abs(b - a) < 0.004 ? b : a + (b - a) * q;
  R._tpLit = ez(R._tpLit || 0, on, 0.16); const C = []; L.key.forEach((q, i) => { D[i] = ez(D[i], window.__tpP === i || (i === 1 && on) ? 1 : 0, 0.35); C.push(...U(...q), D[i], i === 1 ? R._tpLit : 0); });
  const xs = L.key.map((q) => q[0]), ys = L.key.map((q) => q[1]), mid = (a) => (Math.max(...a) + Math.min(...a)) / 2, hf = (a) => (Math.max(...a) - Math.min(...a)) / 2, hw = L.kw / 2, hh = L.kh / 2, g = 2.6 * L.k;
  const v = Math.max(0, Math.min(1, window.__tpV == null ? 0.5 : window.__tpV)), len = Math.abs(L.vol[1] - L.vol[0]) / L.k / 2, vm = (L.vol[0] + L.vol[1]) / 2, KN = 9.4;
  R._tpI = { U: [...U(L.W / 2, L.H / 2), L.s / L.k, L.vert ? 2 : 1], T: [...U(mid(xs), mid(ys)), (hf(xs) + hw + g) / L.k, (hf(ys) + hh + g) / L.k], W: [...(L.vert ? U(L.vol[2], vm) : U(vm, L.vol[2])), len, 3.6], K: [(v * 2 - 1) * (len - KN), 0, hw / L.k, hh / L.k], C };
  { const O = new Set([m.aPlatter, m.aMat, m.edge]); for (let i = items.length - 1; i > 0; i--) if (O.has(items[i][0])) items.splice(i, 1); }
  items.push([T.plate, G.ident(), PC, 0.6, P0 && P0[5] === 7 ? 1 : 0, 49, off], [T.well, G.ident(), PC, 0.6, P0 && P0[5] === 7 ? 1 : 0, 49, off]);
}

/* 이 화면만의 빛: 왼쪽 위에서 거의 머리 위 (세로·가로 어디서나 그림자는 화면 오른쪽 아래로 짧게) */
export function light(R, G, L, items) {
  const A = R._tpA; if (!A) return null; const c = Math.cos(L.az), s = Math.sin(L.az), l = Math.hypot(0.30, 0.26, 1), x = -0.30 / l, y = 0.26 / l, d = [c * x - s * y, s * x + c * y, 1 / l];
  const cx = (L.W / 2 - L.cx) / L.s, cy = (L.cy - L.H / 2) / L.s, at = [c * cx - s * cy, s * cx + c * cy, -0.02], OR = Math.max(L.W, L.H) / 2 / L.s * 1.06, lvp = G.mul(G.ortho(-OR, OR, -OR, OR, 0.3, 1.7), G.lookAt(at.map((v, i) => v + d[i]), at, [-s, c, 0]).m);
  R._tpNo = [R.m.aPlatter, R.m.aMat, R.m.edge].filter(Boolean); for (const q of R._tpNo) q.noSh = 1;
  const T = R._tpD; if (T) for (const k of ['aBase', 'aYoke', 'aPin', 'aBlk', 'aTube', 'aStem', 'aWgt', 'aScr', 'aRest']) T[k].noSh = 1;
  const M = A.arm, hx = M[0] * A.le + M[12], hy = M[1] * A.le + M[13]; for (const it of items) if (Math.hypot(it[1][12] - hx, it[1][13] - hy) < 0.0004 || (R._tpF && it[0] === R._tpF.shell)) it[0].noSh = 1;   /* 헤드셸·카트리지도 식으로 */
  return { lvp, A: [A.x, A.y, A.h, 1], L: [...d, 0.60], X: [M[0], M[1], M[2]], Y: [M[4], M[5], M[6]], R: [A.x + 0.046 * Math.cos(A.rest), A.y + 0.046 * Math.sin(A.rest), L.az, 0.55] };
}
