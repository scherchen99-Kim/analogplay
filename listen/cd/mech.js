// 테이프·CD 속 기계 (형 12/25 '이제 다른 기기들도 3D Builds로 손보자')
// 설계 design_versions/tape-mech-1225, cd-mech-1225 · 묶는 법 design_versions/arm-tools/packin.sh · 옛 그림으로 보기: window.__cadMech = 0
import * as G from '../vinyl/gl-util.js';
const TG = ['black', 'rubber', 'steel', 'capstan', 'carriage', 'carriageBlack', 'carriageChrome', 'chrome', 'pinch', 'plateA', 'plateB', 'reelL', 'reelR'];
const E = [0.010, 0.0103, 0.011], O = [0, 0, 0];
const MAT = { plate: [[0.050, 0.051, 0.054], 0.50, 0.3, [0.2, 1.0], [0.003, 0.003, 0.0032]], black: [[0.014, 0.014, 0.015], 0.5, 0, [0.15, 0.6], O], rubber: [[0.012, 0.012, 0.012], 0.8, 0, [0.2, 0.5], O], steel: [[0.58, 0.59, 0.61], 0.28, 0.8, [0.2, 0.9], E], chrome: [[0.74, 0.75, 0.77], 0.16, 1, [0.4, 1.0], E], reel: [[0.62, 0.62, 0.60], 0.42, 0, [0.2, 0.9], E] };
export const FRONT = (x, y, z, s = 1, d = 1) => { const m = G.ident(); m[0] = s; m[5] = 0; m[6] = s; m[9] = -d; m[10] = 0; m[12] = x; m[13] = y; m[14] = z; return m; };   /* 서 있는 데크: 설계 위 = 위, 설계 앞 = -y. s = 가로세로 배율, d = 깊이 배율 */
/* M = 카세트 뒷면 가운데 자리 · plate = 'plateA' | 'plateB' · 없으면 null (아직 받는 중이거나 옛 그림) */
export function tapeMech(o, base, M, plate, st, lamp) {
  if (window.__cadMech === 0 || st.toon) return null; const A = base._armN('mech-tape.bin?v=1', TG); if (!A) return null;
  const t = performance.now(), dt = Math.min(0.1, (t - (o._mt || t)) / 1000); o._mt = t; o._mc = (o._mc || 0) + ((st.playing ? 1 : 0) - (o._mc || 0)) * (1 - Math.exp(-dt / 0.09));   /* 재생하면 헤드 판이 4mm 올라감 */
  if (st.playing) o._ma = ((o._ma || 0) + dt * 14) % (2 * Math.PI);
  if (lamp && (st.lift || 0) > 0.02 /* 카세트가 들어 있으면 창에 꽉 차던 옛 판 그대로 (비스듬히 볼 때 철판이 안 보이게) */) { lamp[0] = o._mlp || (o._mlp = G.mesh(base.gl, G.box(-0.0117, -0.0045, -0.0022, 0.0117, 0.0077, -0.0010))); lamp[1] = M; }   /* 주황 판: 철판 가운데 파인 자리에 꼭 맞게 (카세트 창 자리와 같음) */
  const turn = (x, y, a) => G.chain(M, G.T(x, y, 0), G.Rz(a), G.T(-x, -y, 0)), car = G.chain(M, G.T(0, 0.004 * o._mc, 0)), rl = turn(-0.02068, 0.00162, -(st.spinL || 0)), rr = turn(0.02068, 0.00162, -(st.spinR || 0));
  return [[plate, 'plate', M], ['black', 'black', M], ['rubber', 'rubber', M], ['steel', 'steel', M], ['chrome', 'chrome', M], ['reelL', 'reel', rl], ['reelR', 'reel', rr], ['pinch', 'rubber', turn(0.0144, -0.0297, o._ma || 0)], ['capstan', 'steel', turn(0.0144, -0.0242, -(o._ma || 0) * 2)], ['carriage', 'steel', car], ['carriageChrome', 'chrome', car], ['carriageBlack', 'black', car]]
    .map(([g, k, m]) => { const [c, r, mt, ex, em] = MAT[k]; return [A[g], m, c, r, mt, 0, em, ex]; });
}
const CG = ['deck', 'flex', 'hub', 'hubCone', 'hubPad', 'hubSteel', 'lensRing', 'rails', 'screwRod', 'sledBody', 'sledCoil', 'sledCover', 'sledLens', 'sledMetal'];
const CM = { hub: [[0.30, 0.302, 0.31], 0.34, 0.8, [0.3, 1.2], [0.006, 0.006, 0.0065]], hubPad: MAT.rubber, hubCone: MAT.black, hubSteel: MAT.steel, deck: MAT.plate, rails: MAT.chrome, screwRod: MAT.steel, sledBody: [[0.16, 0.162, 0.168], 0.42, 0.5, [0.2, 1.0], [0.005, 0.005, 0.0055]], sledCover: MAT.black, sledCoil: [[0.80, 0.30, 0.10], 0.32, 1, [0.3, 1.2], [0.020, 0.007, 0.002]], sledMetal: MAT.steel, sledLens: [[0.05, 0.03, 0.11], 0.05, 0, [1.0, 0.3], [0.004, 0.002, 0.010]], lensRing: MAT.steel, flex: [[0.42, 0.20, 0.035], 0.5, 0, [0.1, 0.8], O] };
/* S = CD 1 좌표 → 기기 자리 (판 크기 배율 포함) · H = 축 자리 (z 0 = 판 밑면, 도는 각 전) · C1 = CD 1 치수 · hc = 축 색 바꿈 {묶음: 재질} */
export function cdMech(base, S, H, C1, st, hc = {}) {
  if (window.__cadMech === 0 || st.toon) return null; const A = base._armN('mech-cd.bin?v=1', CG); if (!A) return null;
  const s0 = Math.max(0, Math.min(1, st.sled || 0)), x = C1.SLOT[0] + 0.009 + s0 * (C1.SLOT[2] - C1.SLOT[0] - 0.018), B = G.chain(S, G.T(C1.D[0], C1.D[1], C1.DISC_Z)), sl = G.chain(B, G.T(x, 0, 0)), h = G.chain(H, G.Rz(-(st.spin || 0))), fl = G.ident(); fl[0] = (0.0888 - x) * 1000;   /* 케이블은 1mm로 그려 두고 늘임 */
  const R = G.ident(), a = s0 * (C1.SLOT[2] - C1.SLOT[0] - 0.018) / 0.0036 * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a); R[5] = c; R[6] = n; R[9] = -n; R[10] = c; const sc = G.chain(B, G.T(0, -0.0046, -0.0169), R, G.T(0, 0.0046, 0.0169));   /* 픽업이 가는 만큼 나사 축도 돎 (3.6mm에 한 바퀴) */
  return [['deck', B], ['rails', B], ['screwRod', sc], ['flex', G.chain(sl, fl)], ['sledBody', sl], ['sledCover', sl], ['sledCoil', sl], ['sledMetal', sl], ['sledLens', sl], ['lensRing', sl], ['hub', h], ['hubPad', h], ['hubCone', h], ['hubSteel', h]]
    .map(([g, m]) => { const [cc, r, mt, ex, em] = hc[g] || CM[g]; return [A[g], m, cc, r, mt, 0, em, ex]; });
}
/* 옛 부품을 빼고 그 자리에 넣음 (그리는 차례 유지) */
export function swapIn(items, old, add) { if (!add) return; const s = new Set(old); let at = items.length; for (let i = items.length - 1; i >= 0; i--) if (s.has(items[i][0])) { items.splice(i, 1); at = i; } items.splice(at, 0, ...add); }
