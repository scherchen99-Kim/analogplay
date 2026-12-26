// TAPE 3 (형 12/20 'Tape3은 예전에 너가 했던 이 디자인으로 하자'): 책상에 눕힌 13.8cm 정사각형 데크. 예전 Album Library 첫 화면의 검은 데크 그림을 실제 치수로 3D로.
// 윗면 = 유리 뚜껑(뒤쪽 경첩) 아래 카세트 · 이름 · 빨간 불 · 앞쪽에 넓은 단추 넷. 볼륨 +/−와 헤드폰은 오른쪽 옆면.
// 크기는 그림의 카세트 폭 432px = 실제 10cm로 잼. 옛 휴대용(워크맨)은 git 기록(67d6351)에 있음.
// 카세트 그림·릴은 TAPE 1 것을, 글자 인쇄는 CD 1 셰이더를 같이 씀 (TAPE 2·CD 3와 같은 방식).
import { cassette, cassetteEnd } from './cassette.js?v=10'; import { tapeMech } from './mech.js?v=4';
import { monoItems } from './mono.js?v=4';
import * as G from '../vinyl/gl-util.js';
import { TAPE, TAPE_SHELL } from './render-tape.js?v=me7e';
import { DayRoom } from './dayroom.js?v=52';

function drawIcon(x, k, cx, cy, h) { const tri = (x0, d, w) => { x.moveTo(x0, cy - h / 2); x.lineTo(x0 + d * w, cy); x.lineTo(x0, cy + h / 2); x.closePath(); }; x.beginPath();
  if (k === 'stop') { const q = h * 0.86; x.rect(cx - q / 2, cy - q / 2, q, q); }
  else if (k === 'pp') { const w = h * 0.87, b = h * 0.26, sp = h * 0.42, gp = h * 0.2, t0 = cx - (w + sp + 2 * b + gp) / 2; tri(t0, 1, w); x.rect(t0 + w + sp, cy - h / 2, b, h); x.rect(t0 + w + sp + b + gp, cy - h / 2, b, h); }
  else if (k === 'play') { const w = h * 0.87; tri(cx - w / 2, 1, w); }
  else if (k === 'next' || k === 'prev') { const w = h * 0.62, d = k === 'next' ? 1 : -1; tri(cx - d * w, d, w); tri(cx, d, w); }
  else if (k === 'plus') { const b = h * 0.2; x.rect(cx - h / 2, cy - b / 2, h, b); x.rect(cx - b / 2, cy - h / 2, b, h); }
  else if (k === 'minus') { const b = h * 0.2; x.rect(cx - h / 2, cy - b / 2, h, b); }
  else if (k === 'arrow') { const L = h * 4.2, hw = h * 0.16; x.rect(cx - L / 2, cy - hw / 2, L - h * 0.5, hw); x.moveTo(cx + L / 2, cy); x.lineTo(cx + L / 2 - h * 0.75, cy - h * 0.42); x.lineTo(cx + L / 2 - h * 0.75, cy + h * 0.42); x.closePath(); }
  else if (k === 'stopej') { const s = h * 0.78, g = h * 0.45, ex = cx + (s + g) / 2, x0 = cx - (s + g) / 2 - s / 2; x.rect(x0, cy - s / 2, s, s);   /* ■ + ⏏ (멈춤 · 한 번 더 = 문 열림) */
    const ew = h * 0.9; x.moveTo(ex - ew / 2, cy + h * 0.12); x.lineTo(ex + ew / 2, cy + h * 0.12); x.lineTo(ex, cy - h * 0.5); x.closePath(); x.rect(ex - ew / 2, cy + h * 0.28, ew, h * 0.2); }
  x.fill(); }

const PAPER_W = 0.66;   /* 종이 바닥 한 변 (m) */
const MEMO = window.__memo = { ptmmail: [['pen', 0.035, 0.118, 24]], ptmnews: [['cup', 0.045, 0.142, 38]], ptmmap: [['cam', -0.034, 0.128, 186], ['film', 0.062, 0.100, -24]], ptmbook: [['watch', -0.035, 0.112, 14]] }, MEMO_L = window.__memoL = { ptmmail: [['pen', 0.232, 0.030, 66]], ptmnews: [['cup', 0.232, 0.052, -30]], ptmmap: [['cam', 0.214, 0.082, -12], ['film', 0.236, -0.012, -40]], ptmbook: [['watch', 0.222, 0.040, -12]] };
/* 가로: 카세트 케이스는 늘 기기 바로 오른쪽, 소품은 그 뒤·옆 (형 12/26 '테이프 옆에 기본적으로 케이스, 소품은 보기 좋게, 카메라 밑면은 안 보이게') */ const MEMO_CASE = window.__memoC = [0.142, -0.022, -0.10];
/* 바닥 그늘 치수: [가운데 x, y, 반폭, 반깊이, 높이, 둥글기] (소품 제 자리 기준) */ const MEMO_SH = window.__memoS = { pen: [0, 0, 0.066, 0.0055, 0.011, 0.005], cup: [0, 0, 0.0215, 0.0215, 0.012, 0.0215], film: [0.001, 0, 0.0225, 0.0118, 0.025, 0.003], watch: [0, 0, 0.0200, 0.0200, 0.010, 0.0200] };   /* 세로 = 기기 뒤, 가로 = 기기 오른쪽 */
const MEMO_MAT = { China: [[0.40, 0.355, 0.28], 0.18, 0, 0, [0.35, 1.5]], Gold: [[0.83, 0.58, 0.24], 0.24, 1, 0, [0.2, 1.2]], Coffee: [[0.020, 0.008, 0.004], 0.06, 0, 0, [0.9, 1.0]], Crema: [[0.16, 0.070, 0.025], 0.3, 0, 0, null], Leather: [[0.060, 0.024, 0.010], 0.55, 0, 18, [0.1, 0.9]] /* 형 12/26 '오래된 건 옛스럽게, 녹슬고 때 묻히진 말고': 갈색 가죽 + 따뜻한 니켈 + 황동 */, Chrome: [[0.70, 0.64, 0.54], 0.30, 1, 0, [0.15, 1.1]], Lens: [[0.006, 0.007, 0.020], 0.04, 0, 0, [1.0, 1.0]], Frost: [[0.45, 0.47, 0.45], 0.3, 0, 0, null], Black: [[0.010, 0.010, 0.011], 0.35, 0, 0, [0.15, 0.8]], Dial: [[0.82, 0.78, 0.68], 0.5, 0, 0, null], Ink: [[0.012, 0.012, 0.014], 0.6, 0, 0, null], Red: [[0.55, 0.02, 0.015], 0.4, 0, 0, null], Brass: [[0.78, 0.54, 0.25], 0.26, 1, 0, [0.2, 1.2]], Blue: [[0.02, 0.045, 0.22], 0.3, 0.3, 0, null], Pen: [[0.008, 0.008, 0.010], 0.10, 0, 0, [0.7, 1.0]], FilmRed: [[0.20, 0.016, 0.012], 0.34, 0, 0, [0.15, 1.0]], Film: [[0.030, 0.017, 0.012], 0.16, 0, 0, [0.5, 1.0]] };
export const TAPE3 = {
  A: 0.0691, B: 0.0691, R: 0.0050,                             // 반길이·반폭 · 모서리 둥글기
  FLOOR: -0.080, BOTTOM: -0.0785, TOP: -0.0500,                // 두께 2.85cm
  DOOR: [-0.0546, -0.0195, 0.0546, 0.0532],                    // 유리 뚜껑 바깥 테
  OPEN: [-0.0513, -0.0165, 0.0513, 0.0504],                    // 유리 = 테이프 칸
  DT: 0.0020, BAY: -0.0680,                                    // 뚜껑 두께 · 칸 바닥
  CX: 0, CY: 0.0170, CAS_W: 0.100,                             // 카세트 가운데 · 실제 크기 10cm
  TRAY: [-0.0658, -0.0650, 0.0658, -0.0450], TD: 0.0060,       // 단추 자리 (깊이 6mm)
  KEYS: [[1, -0.04905], [2, -0.01635], [5, 0.01635], [3, 0.04905]], KEY_W: 0.0320, KEY_H: 0.0190, KY: -0.0550, KUP: 0.0010,   // 앞 곡 · 재생 · 멈춤 · 뒤 곡 (형 12/19 '모든 기기 이 순서')
  LED: [0.0568, -0.0304], NAME: [-0.0587, -0.0304],
  VOLY: [-0.0400, -0.0260], VOL_R: 0.0042, VZ: -0.0640,        // 오른쪽 옆면 볼륨 +(앞) / −(뒤)
  JACK: [0.0120, -0.0640],                                     // 오른쪽 옆면 헤드폰 (y, z)
};
const WIDE = { TRAY: TAPE3.TRAY, KEYS: TAPE3.KEYS, KEY_W: TAPE3.KEY_W, LED: TAPE3.LED, NAME: TAPE3.NAME }, NARROW = { TRAY: [-0.0478, -0.0650, 0.0478, -0.0450], KEYS: [[1, -0.03555], [2, -0.01185], [5, 0.01185], [3, 0.03555]], KEY_W: 0.0230, LED: [0.0456, -0.0304], NAME: [-0.0474, -0.0304] };
const PHQ = /[?&]phone=1/.test(location.search), T = TAPE3;
/* 아이폰 새 구조 (형 12/26 '카세트랑 버튼이 따로 노는 것 같아, 위아래 공간이 너무 넓어서'): 단추가 창 바로 아래, 폭도 창과 같게. 치수 = design_versions/tape3-1226/SPEC.md. PC는 원래 모양 */
const P3 = PHQ; if (P3) Object.assign(T, { A: 0.0635, B: 0.0635, R: 0.0060, DOOR: [-0.0550, -0.0242, 0.0550, 0.0480], OPEN: [-0.0513, -0.0214, 0.0513, 0.0454], CY: 0.0120, TRAY: [-0.0554, -0.0554, 0.0554, -0.0274], TD: 0.0080, KEYS: [[1, -0.0414], [2, -0.0138], [5, 0.0138], [3, 0.0414]], KEY_W: 0.0271, KEY_H: 0.0266, KY: -0.0414, KUP: 0.0014, LED: [0.0500, 0.0562], NAME: [-0.0545, 0.0562] });
const T3N = ['body', 'trim', 'bridge', 'door', 'well', 'tray', 'key', 'ledRing', 'led', 'vkey', 'jack', 'dark', 'feet', 'screws'];   /* 새 겉몸통 (3D Builds, 형 12/26): 묶는 법 arm-tools/packarm.py. 아직 받는 중이면 같은 치수의 옛 모양. 끄기 window.__cadT3 = 0 */
const FY = -T.B - 0.0001, NY = P3 ? [0.0505, 0.0630] : [-0.0440, -0.0200] /* 이름 인쇄 띠 */;
const FIN3P = { col: [0.0050, 0.0051, 0.0055], rough: 0.62, metal: 0, key: [0.0036, 0.0037, 0.0040] };   /* 아이폰 검정 (형 12/26 '검은색이 너무 회색 같아') */
const FIN3 = { black: { col: [0.011, 0.0112, 0.012], rough: 0.62, metal: 0, key: [0.0085, 0.0087, 0.0092] },   /* 그림대로 무광 먹색 하나 */
  white: { col: [0.86, 0.86, 0.85], rough: 0.62, metal: 0, key: [0.82, 0.82, 0.81] }, red: { col: [0.22, 0.003, 0.003], rough: 0.55, metal: 0, key: [0.20, 0.0028, 0.0028] }, blue: { col: [0.004, 0.028, 0.165], rough: 0.55, metal: 0, key: [0.0037, 0.026, 0.152] }, wood: { col: [0.0060, 0.0058, 0.0056], rough: 0.62, metal: 0, key: [0.0042, 0.0041, 0.0040], wood: 'walnut' } /* 형 12/26 'tape는 몸체색 나무랑 투명 추가': 몸통만 월넛, 뚜껑 테·단추는 검정 */ };   /* 형 12/20 '색상 흰색 빨강 파랑 추가': 몸체·뚜껑 테·단추가 한 색 */
const LUM = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const Rx = (a) => { const m = G.ident(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
const Ry = (a) => { const m = G.ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = s; m[8] = -s; m[10] = c; return m; };   // +x 쪽이 위로
const SC = (x, y, z) => { const m = G.ident(); m[0] = x; m[5] = y; m[10] = z; return m; };
const K = 160;
const se = (a, b, t) => { const c = Math.cos(t), s = Math.sin(t), p = 2 / T.N; return [a * Math.sign(c) * Math.abs(c) ** p, b * Math.sign(s) * Math.abs(s) ** p]; };
const sring = ([k, v, z]) => Array.from({ length: K }, (_, j) => { const t = 2 * Math.PI * j / K; if (k === 'o') return [0, 0, z]; const [x, y] = se(T.A - v, T.B - v, t); return [x, y, z]; });
/* 둥근 네모 둘레 (반시계) */
const rrRing = (x0, y0, x1, y1, r, z) => { const out = [], n = K / 4; for (const [cx, cy, a0] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.5], [x0 + r, y0 + r, 1], [x1 - r, y0 + r, 1.5]]) for (let i = 0; i < n; i++) { const a = (a0 + 0.5 * i / (n - 1)) * Math.PI; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); } return out; };
/* 고리들을 이어 붙인 껍데기 — 위로 올라가며 이으면 법선이 바깥 */
function loft(R) {
  const n = R.length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(a[0], a[1], a[2]);
  const N = R.map((r, i) => r.map((p, j) => { const tu = sub(r[(j + 1) % K], r[(j + K - 1) % K]); let tv = sub(R[Math.min(i + 1, n - 1)][j], R[Math.max(i - 1, 0)][j]);
    if (len(tv) < 1e-7) tv = sub(R[Math.min(i + 2, n - 1)][j], R[Math.max(i - 2, 0)][j]);
    const c = [tu[1] * tv[2] - tu[2] * tv[1], tu[2] * tv[0] - tu[0] * tv[2], tu[0] * tv[1] - tu[1] * tv[0]], l = len(c); return l < 1e-9 ? null : [c[0] / l, c[1] / l, c[2] / l]; }));
  for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) if (!N[i][j]) N[i][j] = (N[i + 1] && N[i + 1][j]) || (N[i - 1] && N[i - 1][j]) || [0, 0, 1];
  const v = [], V = (i, j) => [...R[i][j], ...N[i][j]];
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < K; j++) { const j1 = (j + 1) % K; v.push(...V(i, j), ...V(i + 1, j), ...V(i + 1, j1), ...V(i, j), ...V(i + 1, j1), ...V(i, j1)); }
  return new Float32Array(v); }
/* 평평한 판 (가로 줄 띠): wl(y), wr(y) = 그 줄의 왼·오른 끝 · H = 네모 구멍 · nz 법선 위(1)/아래(-1) */
function plate(z, y0, y1, wl, wr, H, nz = 1) { const Y = [], n = 72; for (let i = 0; i <= n; i++) Y.push(y0 + (y1 - y0) * i / n); if (H) Y.push(H[1], H[3]); Y.sort((p, q) => p - q);
  const v = [], N = [0, 0, nz], q = (xa0, xa1, xb0, xb1, ya, yb) => v.push(xa0, ya, z, ...N, xa1, ya, z, ...N, xb1, yb, z, ...N, xa0, ya, z, ...N, xb1, yb, z, ...N, xb0, yb, z, ...N);
  for (let i = 0; i + 1 < Y.length; i++) { const ya = Y[i], yb = Y[i + 1]; if (yb - ya < 1e-7) continue; const ym = (ya + yb) / 2;
    if (H && ym > H[1] && ym < H[3]) { q(wl(ya), H[0], wl(yb), H[0], ya, yb); q(H[2], wr(ya), H[2], wr(yb), ya, yb); } else q(wl(ya), wr(ya), wl(yb), wr(yb), ya, yb); }
  return new Float32Array(v); }
const rrW = (x0, y0, x1, y1, r) => { const ins = (y) => { const d = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0; return r - Math.sqrt(Math.max(0, r * r - d * d)); }; return [(y) => x0 + ins(y), (y) => x1 - ins(y)]; };
const rrPlate = (z, x0, y0, x1, y1, r, H, nz) => { const [wl, wr] = rrW(x0, y0, x1, y1, r); return plate(z, y0, y1, wl, wr, H, nz); };
const quad = (A, B, C, D, n) => [...A, ...n, ...B, ...n, ...C, ...n, ...A, ...n, ...C, ...n, ...D, ...n];
const walls = (x0, y0, x1, y1, za, zb, inward = 1) => new Float32Array([...quad([x0, y0, za], [x0, y1, za], [x0, y1, zb], [x0, y0, zb], [inward, 0, 0]), ...quad([x1, y0, za], [x1, y1, za], [x1, y1, zb], [x1, y0, zb], [-inward, 0, 0]),
  ...quad([x0, y0, za], [x1, y0, za], [x1, y0, zb], [x0, y0, zb], [0, inward, 0]), ...quad([x0, y1, za], [x1, y1, za], [x1, y1, zb], [x0, y1, zb], [0, -inward, 0])]);
const toX = (d, s = 1) => { const o = new Float32Array(d.length); for (let i = 0; i < d.length; i += 6) { o[i] = s * d[i + 2]; o[i + 1] = d[i + 1]; o[i + 2] = -s * d[i]; o[i + 3] = s * d[i + 5]; o[i + 4] = d[i + 4]; o[i + 5] = -s * d[i + 3]; } return o; };
const swapYZ = (d) => { const o = new Float32Array(d.length); for (let i = 0; i < d.length; i += 6) { o[i] = d[i]; o[i + 1] = d[i + 2]; o[i + 2] = d[i + 1]; o[i + 3] = d[i + 3]; o[i + 4] = d[i + 5]; o[i + 5] = d[i + 4]; } return o; };
const rotZ = (d, a) => { const o = new Float32Array(d.length), c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < d.length; i += 6) { o[i] = c * d[i] - s * d[i + 1]; o[i + 1] = s * d[i] + c * d[i + 1]; o[i + 2] = d[i + 2]; o[i + 3] = c * d[i + 3] - s * d[i + 4]; o[i + 4] = s * d[i + 3] + c * d[i + 4]; o[i + 5] = d[i + 5]; } return o; };

export class Tape3Renderer {
  constructor(base, tape1, cd1) { this.dayR = new DayRoom(base.gl, T.FLOOR, { lampB: 1.2, lamp: [-0.235, 0.175, 0.95, -0.80, 0.55], phAll: 1, phP: { lamp: [-0.235, 0.175, 0.95, -0.80, 0.55] }, box: [-T.A, -T.B, T.BOTTOM, T.A, T.B, T.TOP], stone: [0.60, 0.595, 0.58], ps: 1, dx: 0, fx: T.A, fy: T.B });
    this.base = base; this.t1 = tape1; this.cd1 = cd1; const gl = this.gl = base.gl, m = (d) => G.mesh(gl, d), L = G.lathe, { BOTTOM: B0, TOP, DT, BAY, CX, CY } = T;
    this.FY = FY; this.KNOB_R = 0.008;
    const [ox0, oy0, ox1, oy1] = T.OPEN, g = 0.0003, D0 = T.DOOR, d0 = [D0[0] + g, D0[1] + g, D0[2] - g, D0[3] - g], zb = TOP - DT, A = T.A, R = T.R, TR = T.TRAY, tz = TOP - T.TD, ring = (v, z) => rrRing(-A + v, -T.B + v, A - v, T.B - v, Math.max(0.0005, R - v), z), [wl, wr] = rrW(-A + 0.0012, -T.B + 0.0012, A - 0.0012, T.B - 0.0012, R - 0.0012);
    const keyParts = (TR) => ({
      shell: m(G.merge(loft([Array.from({ length: K }, () => [0, 0, B0]), ring(0.0012, B0), ring(0.0003, B0 + 0.0004), ring(0, B0 + 0.0012), ring(0, TOP - 0.0012), ring(0.00035, TOP - 0.00035), ring(0.0012, TOP)]),
        plate(TOP, -T.B + 0.0012, (TR[3] + D0[1]) / 2, wl, wr, TR, 1), plate(TOP, (TR[3] + D0[1]) / 2, T.B - 0.0012, wl, wr, D0, 1))),
      /* 투명 몸체 (형 12/26 '테이프 아래 버튼 위 몸체가 투명으로 될 수도'): 밑판 없는 옆벽 + 나머지 윗면 / 투명 띠(카세트 아래~단추 위) · 윗띠 */
      shSide: m(loft([ring(0, B0 + 0.0012), ring(0, TOP - 0.0012), ring(0.00035, TOP - 0.00035), ring(0.0012, TOP)])),
      shLow: m(plate(TOP, -T.B + 0.0012, TR[3], wl, wr, [TR[0], TR[1], TR[2], TR[3] + 0.001], 1)), shUp: m(plate(TOP, D0[1], T.B - 0.0012, wl, wr, D0, 1)),
      glMid: m(plate(TOP, TR[3], D0[1], wl, wr, null, 1)), glUp: m(plate(TOP, D0[1], T.B - 0.0012, wl, wr, D0, 1)), glLow: m(plate(TOP, -T.B + 0.0012, TR[3], wl, wr, [TR[0], TR[1], TR[2], TR[3] + 0.001], 1)),
      glEdge: m(G.merge(G.box(-A + 0.0012, TR[3], TOP - 0.0026, A - 0.0012, TR[3] + 0.00028, TOP), G.box(-A + 0.0012, D0[1] - 0.00028, TOP - 0.0026, A - 0.0012, D0[1], TOP))),
      tray: m(G.merge(walls(...TR, tz, TOP - 0.00005), new Float32Array(quad([TR[0], TR[1], tz], [TR[2], TR[1], tz], [TR[2], TR[3], tz], [TR[0], TR[3], tz], [0, 0, 1])))),   /* 단추 자리 검은 홈 */
      key: m(G.rbox(-T.KEY_W / 2, -T.KEY_H / 2, T.KEY_W / 2, T.KEY_H / 2, -T.TD + 0.0018, T.KUP, 0.0014, 0.0006)),
      kPrint: T.KEYS.map(([, x]) => m(new Float32Array(quad([x - T.KEY_W / 2, T.KY - T.KEY_H / 2, 0], [x + T.KEY_W / 2, T.KY - T.KEY_H / 2, 0], [x + T.KEY_W / 2, T.KY + T.KEY_H / 2, 0], [x - T.KEY_W / 2, T.KY + T.KEY_H / 2, 0], [0, 0, 1])))),
    });
    this.m = { ...keyParts(TR),
      floor: m(G.box(-60, -60, T.FLOOR - 0.02, 60, 60, T.FLOOR)),
      feet: m(G.merge(...[[-0.055, -0.055], [0.055, -0.055], [-0.055, 0.055], [0.055, 0.055]].map(([x, y]) => [L([[0, T.FLOOR], [0.0050, T.FLOOR], [0.0055, T.FLOOR + 0.0005], [0.0055, B0 + 0.0003], [0, B0 + 0.0003]], 24), [x, y, 0]]))),
      /* 테이프 칸: 뚜껑 턱 + 벽 + 바닥 */
      well: m(G.merge(walls(...D0, zb - 0.0004, TOP - 0.00005), rrPlate(zb - 0.0004, ...D0, 0.0004, T.OPEN, 1), walls(ox0, oy0, ox1, oy1, BAY, zb - 0.0004), new Float32Array(quad([ox0, oy0, BAY], [ox1, oy0, BAY], [ox1, oy1, BAY], [ox0, oy1, BAY], [0, 0, 1])))),
      spindle: m(G.merge(...[-0.0213, 0.0213].map((x) => [G.merge(L([[0, BAY + 0.0090], [0.0026, BAY + 0.0090], [0.0030, BAY + 0.0086], [0.0030, BAY + 0.0010], [0.0055, BAY + 0.0010], [0.0055, BAY], [0, BAY]], 24),
        ...[0, 1, 2, 3, 4, 5].map((k) => rotZ(G.box(-0.0005, 0.0022, BAY + 0.0020, 0.0005, 0.0038, BAY + 0.0088), k * Math.PI / 3))), [CX + x, CY + 0.0015, 0]]))),
      head: m(G.rbox(CX - 0.0050, CY - 0.0330, CX + 0.0050, CY - 0.0300, BAY, BAY + 0.0075, 0.0010, 0.0003)),
      pinch: m(G.merge(...[-0.0150, 0.0150].map((x) => [L([[0, BAY + 0.0072], [0.0024, BAY + 0.0072], [0.0024, BAY], [0, BAY]], 24), [CX + x, CY - 0.0308, 0]]))),
      capstan: m(G.merge(...[-0.0118, 0.0118].map((x) => [L([[0, BAY + 0.0080], [0.0007, BAY + 0.0080], [0.0007, BAY], [0, BAY]], 12), [CX + x, CY - 0.0312, 0]]))),
      /* 뚜껑: 윤나는 검은 테 (윗면·아랫면·안팎 벽) + 유리 */
      door: m(G.merge(rrPlate(TOP + 0.0004, d0[0] + 0.0005, d0[1] + 0.0005, d0[2] - 0.0005, d0[3] - 0.0005, 0.0030, T.OPEN, 1), rrPlate(zb, ...d0, 0.0035, T.OPEN, -1), walls(ox0, oy0, ox1, oy1, zb, TOP + 0.0004))),
      doorEdge: m(loft([rrRing(...d0, 0.0035, zb), rrRing(...d0, 0.0035, TOP - 0.0001), rrRing(d0[0] + 0.0005, d0[1] + 0.0005, d0[2] - 0.0005, d0[3] - 0.0005, 0.0030, TOP + 0.0004)])),
      winGlass: m(new Float32Array(quad([ox0, oy0, TOP], [ox1, oy0, TOP], [ox1, oy1, TOP], [ox0, oy1, TOP], [0, 0, 1]))),
      casFace: m(new Float32Array(quad([TAPE.CAS[0], 0, TAPE.CAS[1]], [TAPE.CAS[2], 0, TAPE.CAS[1]], [TAPE.CAS[2], 0, TAPE.CAS[3]], [TAPE.CAS[0], 0, TAPE.CAS[3]], [0, -1, 0]))),   // 카세트 앞면 그림 (TAPE 1 좌표)
      tPrint: m(new Float32Array(quad([-A, NY[0], TOP + 0.00006], [A, NY[0], TOP + 0.00006], [A, NY[1], TOP + 0.00006], [-A, NY[1], TOP + 0.00006], [0, 0, 1]))),
      ledRing: m(L([[0.0013, 0.0005], [0.0019, 0.0006], [0.0022, 0.0002], [0.0022, 0]], 32)), led: m(L([[0, 0.0008], [0.0007, 0.0007], [0.0012, 0.0004], [0.0013, 0]], 24)),
      glow: m(new Float32Array(quad([0.002, -0.009, 0], [0.020, -0.009, 0], [0.020, 0.009, 0], [0.002, 0.009, 0], [0, 0, 1]))),
      vkey: m(toX(L([[0, 0.0016], [T.VOL_R - 0.0004, 0.0016], [T.VOL_R, 0.0012], [T.VOL_R, 0]], 40))),
      vPlus: m(G.merge(G.box(0.0016, -0.0015, -0.0003, 0.0018, 0.0015, 0.0003), G.box(0.0016, -0.0003, -0.0015, 0.0018, 0.0003, 0.0015))), vMinus: m(G.box(0.0016, -0.0015, -0.0003, 0.0018, 0.0015, 0.0003)),
      jack: m(toX(L([[0.0022, 0.0006], [0.0040, 0.0006], [0.0040, 0], [0.0022, 0]], 32))), jackHole: m(toX(L([[0, 0.0003], [0.0022, 0.0003], [0.0022, 0], [0, 0]], 24))),
    };
    /* 아이폰 세로 가까이 (형 12/26 '사이즈에 맞춰 버튼크기 조절'): 카세트가 화면을 꽉 채우는 크기에서 단추 넷이 다 보이게 폭을 줄임. 이름·표시등도 화면 안으로. 가로·데스크탑은 원래 폭 */
    this.fit = (n) => { n = !!n; if (P3 || n === !!this._nar) return; this._nar = n; Object.assign(T, n ? NARROW : WIDE); const R1 = T.TRAY, del = (x) => { if (!x) return; gl.bindVertexArray(x.vao); const b = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); gl.bindVertexArray(null); gl.deleteBuffer(b); gl.deleteVertexArray(x.vao); }; ['shell', 'shSide', 'shLow', 'shUp', 'glMid', 'glUp', 'glLow', 'glEdge'].map((k) => this.m[k]).concat([this.m.tray, this.m.key, ...this.m.kPrint]).forEach(del); Object.assign(this.m, keyParts(R1)); print(R1); };
    this.tex = { top: gl.createTexture(), keys: gl.createTexture() };
    const print = (TR) => {
    { const PPM = 7000, c = document.createElement('canvas'); c.width = Math.round(2 * A * PPM); c.height = Math.round((NY[1] - NY[0]) * PPM); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textBaseline = 'middle';   /* 이름 */
      try { x.letterSpacing = Math.round(0.00075 * PPM) + 'px'; } catch (e) {} x.font = '500 ' + Math.round(0.0033 * PPM) + 'px Pretendard, "Helvetica Neue", Helvetica, sans-serif'; x.fillText('ANALOG PLAY', (T.NAME[0] + A) * PPM, (NY[1] - T.NAME[1]) * PPM); this._topCanvas = c; }
    { const PPM = 7000, c = document.createElement('canvas'); c.width = Math.round((TR[2] - TR[0]) * PPM); c.height = Math.round((TR[3] - TR[1]) * PPM); const x = c.getContext('2d'); x.fillStyle = '#fff';
      const up = P3 ? 0.0006 : this._nar ? 0.0022 : 0; for (const [i, kx] of T.KEYS) { drawIcon(x, { 1: 'prev', 2: 'pp', 3: 'next', 5: 'stop' }[i], (kx - TR[0]) * PPM, (TR[3] - T.KY - up) * PPM, 0.0032 * PPM);
        if (up) { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; try { x.letterSpacing = Math.round(0.00022 * PPM) + 'px'; } catch (e) {} x.font = '600 ' + Math.round(0.0022 * PPM) + 'px Pretendard, "Helvetica Neue", Helvetica, sans-serif'; x.fillText({ 1: 'REW', 2: 'PLAY', 3: 'FF', 5: 'STOP' }[i], (kx + 0.00011 - TR[0]) * PPM, (TR[3] - T.KY + (P3 ? 0.0062 : 0.0046)) * PPM); } } /* 형 12/26 '버튼 아이콘 약간 올리고 글자 넣어줘' (아이폰 세로만, 말은 TAPE 1과 같게) */ this._keyCanvas = c; } }; print(TR);
  }
  /* 누르는 자리들 (listen.js가 화면 좌표로 바꿔 씀) — i = listen 번호 (5 ■⏏ · 1 ◀◀ · 2 ▶ · 3 ▶▶) */
  keyPos(i) { const k = T.KEYS.find((q) => q[0] === i); if (!k) return null; return [k[1], T.KY, T.TOP + T.KUP]; }
  volPos(k) { return [T.A + 0.0016, T.VOLY[k], T.VZ]; }
  knobPos() { return [T.A + 0.0016, (T.VOLY[0] + T.VOLY[1]) / 2, T.VZ]; }
  /* 'door' = 문 윗면 (움직임 따라) · 'bay' = 문 자리 (테이프 칸) · 'win' = 카세트 앞면 */
  doorQuad(kind) { const [x0, y0, x1, y1] = T.DOOR, z = T.TOP, M = kind === 'door' ? (this._D || G.ident()) : kind === 'win' && this._Cm ? this._Cm : G.ident();
    const P = kind === 'win' ? [[TAPE.CAS[0], 0, TAPE.CAS[3]], [TAPE.CAS[2], 0, TAPE.CAS[3]], [TAPE.CAS[2], 0, TAPE.CAS[1]], [TAPE.CAS[0], 0, TAPE.CAS[1]]] : [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    return P.map(([x, y, zz]) => [M[0] * x + M[4] * y + M[8] * zz + M[12], M[1] * x + M[5] * y + M[9] * zz + M[13], M[2] * x + M[6] * y + M[10] * zz + M[14]]); }

  /* 헤드폰 (형 12/21 '휴대용 CDP처럼 헤드폰, 대신 같은 검은색·검은 줄'): tools/headphone-black-blender.py 로 만든 amp/headphone-black.glb — 무드를 처음 켤 때 한 번 읽음. 상표 없음 */
  _hpItems(st = {}) { const gl = this.gl, base = this.base, Z = T.FLOOR, off = [0, 0, 0];
    if (!this._hp) { this._hp = { g: null };
      import('../vinyl/glb.js?v=1').then(({ loadGLB }) => loadGLB(new URL('../amp/headphone-black.glb?v=1', import.meta.url).href)).then((parts) => { this._hp.g = parts.map((p) => [p.mat.name, G.mesh(gl, p.data)]); }).catch((e) => console.warn('headphone', e)); }
    if (!this._hp.g) return [];
    const an = -62 * Math.PI / 180, M = this._hp.M = this._hp.M || G.chain(G.T(0.226, 0.020, Z), G.Rz(an)), w = (q) => [M[0] * q[0] + M[4] * q[1] + M[12], M[1] * q[0] + M[5] * q[1] + M[13], q[2] + Z];
    if (!this._hp.c) { const { smoothPath, ribbon, loose } = base.wire, r = 0.0014, f = Z + r + 0.0001, jx = T.A, [jy, jz] = T.JACK, Lp = base._lampP || [-0.2, 0.1];
      const a = w([-0.07135, -0.06155, 0.04546]), b = w([-0.07062, -0.07192, 0.04699]);
      const p = loose(smoothPath([a, b, [b[0] - 0.009, b[1] - 0.007, Z + 0.043], [0.1190, 0.028, Z + 0.022], [0.1200, 0.013, Z + 0.006], [0.1280, -0.008, f], [0.1450, -0.036, f], [0.1540, -0.068, f], [0.1420, -0.097, f], [0.1160, -0.102, f], [0.0990, -0.084, f], [0.0980, -0.056, f], [0.1070, -0.024, f], [0.1130, -0.004, f + 0.0015], [0.1090, 0.0085, jz - 0.0025], [0.1000, jy, jz], [0.0900, jy, jz]], 16, f), 4.3, 0.003, f);   /* 왼쪽 컵 → 바닥에서 앞으로 한 바퀴 → 옆면 잭 */
      const X = (pr) => { const d = G.alongX(G.lathe(pr, 24)); for (let i = 0; i < d.length; i += 6) { d[i] += jx; d[i + 1] += jy; d[i + 2] += jz; } return d; };
      const blob = (cx, cy, rx, ry, k) => { const o = [], n = 36, c = Math.cos(an), s = Math.sin(an), P = (i) => { const t = i / n * 2 * Math.PI, x = rx * Math.cos(t), y = ry * Math.sin(t); return [cx + c * x - s * y, cy + s * x + c * y, Z + 0.0004, 1, k, 0]; }; for (let i = 0; i < n; i++) o.push(cx, cy, Z + 0.0004, 0, k, 0, ...P(i), ...P(i + 1)); return G.mesh(gl, new Float32Array(o)); };
      const low = p.filter((q) => q[2] < Z + 0.010), ca = w([0.073, 0.002, 0]), cb = w([-0.073, 0.002, 0]), bp = []; for (let k = 0; k <= 12; k++) { const t = Math.PI * (0.06 + 0.88 * k / 12); bp.push(w([0.0745 * Math.cos(t), 0.080 + 0.058 * Math.sin(t), 0])); }
      this._hp.c = { cord: G.mesh(gl, G.tube(p, r, 12)), plug: G.mesh(gl, X([[0, 0.0002], [0.0034, 0.0002], [0.0034, 0.0140], [0.0028, 0.0150], [0.0022, 0.0215], [0, 0.0215]])), band: G.mesh(gl, X([[0.0032, 0.0030], [0.0036, 0.0032], [0.0036, 0.0042], [0.0032, 0.0044]])),
        sh: [blob(ca[0], ca[1], 0.030, 0.046, 0.75), blob(cb[0], cb[1], 0.030, 0.046, 0.75), ...bp.map((q) => blob(q[0], q[1], 0.024, 0.024, 0.28)), G.mesh(gl, ribbon(low, r, Z, Lp))] }; }
    base._xSh = this._hp.c.sh;
    const LOOK = { Body: [[0.012, 0.0121, 0.0128], 0.44, 0, 0, [0.22, 1.1]], Leather: [[0.012, 0.012, 0.0125], 0.46, 0, 18, [0.22, 0.9]], Cloth: [[0.005, 0.005, 0.005], 0.95, 0, 0, null], Black: [[0.006, 0.006, 0.0065], 0.35, 0, 0, [0.3, 0.8]], Metal: [[0.20, 0.20, 0.21], 0.28, 1, 0, [0.4, 1.4]] }, I = G.ident(), c = this._hp.c;
    const dq = Math.max(0, Math.min(1, (st.day || 0) * (1 - (window.__dayN || 0)))), it = this._hp.g.map(([n, me]) => { const L = LOOK[String(n).split('.')[0]] || LOOK.Black, mt = L[2] > 0.5; return [me, M, mt ? L[0] : L[0].map((v) => v * (1 - 0.45 * dq)), mt ? L[1] : L[1] + (0.72 - L[1]) * dq, L[2], L[3], off, L[4] && !mt ? [L[4][0] * (1 - 0.75 * dq), L[4][1] * (1 - 0.65 * dq)] : L[4]]; });   /* 낮 햇빛에 가죽이 쇠처럼 번들거리지 않게 무광으로 */
    it.push([c.cord, I, [0.013, 0.013, 0.014], 0.5, 0, 0, off, [0.12, 0.8]], [c.plug, I, [0.012, 0.012, 0.013], 0.4, 0, 0, off, [0.3, 0.8]], [c.band, I, [0.30, 0.30, 0.31], 0.28, 1, 0, off, [0.4, 1.2]]); return it; }

  /* 필름에 찍힌 흑백 네거티브 세 칸 (cd/film-neg.jpg) */
  _film() { const gl = this.gl; if (this._fl && this._fl.gl === gl) return this._fl.t; const o = this._fl = { gl, t: null }, im = new Image(); im.onload = () => { if (this._fl !== o || gl.isContextLost()) return; const pa = gl.getParameter(gl.ACTIVE_TEXTURE), fy = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL); gl.activeTexture(gl.TEXTURE5); const pb = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fy); gl.bindTexture(gl.TEXTURE_2D, pb); gl.activeTexture(pa); o.t = t; window.__apTouchT = performance.now(); }; im.src = new URL('./film-neg.jpg?v=1', import.meta.url).href; return null; }
  /* 옛 종이 바닥 (형 12/26): bg/<이름>.jpg 한 장을 기기 밑에 실제 크기로. 그림은 tools/paper-floor 로 만듦 */
  _paper(n) { const gl = this.gl; if (this._pf && this._pf.n === n && this._pf.gl === gl) return this._pf.t; if (this._pf && this._pf.t) gl.deleteTexture(this._pf.t); const o = this._pf = { n, gl, t: null }, im = new Image(); im.onload = () => { if (this._pf !== o || gl.isContextLost()) return; const pa = gl.getParameter(gl.ACTIVE_TEXTURE), fy = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), pm = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL); gl.activeTexture(gl.TEXTURE6); const pb = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), ax = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (ax) gl.texParameterf(gl.TEXTURE_2D, ax.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fy); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm); gl.bindTexture(gl.TEXTURE_2D, pb); gl.activeTexture(pa); o.t = t; window.__apTouchT = performance.now(); }; im.src = './bg/' + n + '.jpg?v=12'; return null; }

  /* 옛 종이 위 소품 (형 12/26 '카메라 옛날시계 커피잔, 테이프 크기랑 어울리는 거 · 세트로 3~4개 만들어 TV 배경 바꾸듯이'): cd/memo-props.glb = tools/tape-memo-props-blender.py. 바탕마다 [소품, x, y, 각도] */
  _memo(n) { const gl = this.gl, Z = T.FLOOR, off = [0, 0, 0]; if (!this._mp) { const o = this._mp = { g: null }; import('../vinyl/glb.js?v=1').then(({ loadGLB }) => loadGLB(new URL('./memo-props.glb?v=6', import.meta.url).href)).then((ps) => { if (gl.isContextLost()) return; o.g = ps.map((p) => { const [k, mt] = p.name.split(':'); return [k, String(mt || p.mat.name).split('.')[0], G.mesh(gl, p.data)]; }); window.__apTouchT = performance.now(); }).catch((e) => { console.warn('memo', e); setTimeout(() => { this._mp = null; }, 8000); }); }
    if (!this._mp.g) return []; const L = MEMO_MAT, it = []; for (const [k, x, y, d] of (innerWidth > innerHeight ? MEMO_L : MEMO)[n] || []) { const sc = k === 'cup' ? 0.74 : k === 'cam' && innerWidth > innerHeight ? 0.80 : 1 /* 작은 에스프레소 잔: 데크(13.8cm)와 어울리게 */, M = G.chain(G.T(x, y, Z), G.Rz(d * Math.PI / 180), ...(k === 'cam' && innerWidth > innerHeight ? [G.T(0, 0, 0.0365 * sc), Rx(Math.PI / 2)] /* 가로는 세워 둠: 렌즈가 이쪽, 밑면은 바닥에. 세로는 눕히되 다이얼 달린 윗면이 이쪽 (전엔 밑면이 이쪽) */ : []), new Float32Array([sc, 0, 0, 0, 0, sc, 0, 0, 0, 0, sc, 0, 0, 0, 0, 1])); for (const [q, mt, me] of this._mp.g) if (q === k) { const m = L[mt] || L.Black, fl = mt === 'Film' && this._film(); it.push([me, M, m[0], m[1], m[2], fl ? 56 : m[3] || 0, off, m[4]]); } } return it; }

  // st: door 0..1, lift 0..1, q, spinL/R, press (listen 번호, 10/11 = 볼륨 +/−), latch, finish, toon, mono, camera fields
  draw(st) {
    this.fit(st.nar); const base = this.base, gl = this.gl, c = base.canvas, m = this.m, I = G.ident(), cd = this.cd1, t1 = this.t1, { TOP, DT, CX, CY } = T;
    const dpr = window.__apLite ? 1 : Math.min(2, window.__ss || window.devicePixelRatio || 1), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const pn = st.pan || [0, 0], cam = base.camera({ ...st, zoom: 0, al: 3, at: [pn[0], pn[1], -0.064] });
    const off = [0, 0, 0], toon = +(st.toon || 0), DARK = [0.012, 0.012, 0.013];
    const F3 = FIN3[st.finish] || (PHQ ? FIN3P : FIN3.black), KD = LUM(F3.key) > 0.35, CLQ = !toon && (!!st.nar || !(st.day > 0)) && st.finish === 'clear' /* 세로 화면만: 가로 방에선 몸체가 없어 보여 검정 그대로 */, TD = CLQ ? !!st.clrInk : LUM(st.mono && !st.mono.keepBody ? st.mono.body : F3.col) > 0.35 /* 밝은 몸체엔 검은 글자 */, OWN = F3 !== FIN3.black && F3 !== FIN3P, DM = (OWN || PHQ) && (!TD || CLQ) ? 44 : 0 /* 아이폰은 검정 몸체·단추도 (형 12/26 '검은색이 너무 회색 같아') */, PB = F3 === FIN3P /* 아이폰 검정은 둘레 빛도 덜 받아 회색으로 안 뜨게 */, SH = [F3.col, F3.rough, F3.metal, DM, off, PB ? [0.03, 0.5] : [0.06, 1.2]], on = st.off ? 0 : 1, LVP = this.dayR.begin(st, base.lvp), RM = this.dayR.on;   /* 형 12/21 '이 아이는 무드가 없네, 바닥은 다른 테이프랑 통일': TAPE 1·2와 같은 돌 책상 방 */
    const door = Math.max(0, Math.min(1, st.door || 0)), lift = Math.max(0, Math.min(1, st.lift || 0)), tapeIn = lift < 0.999;
    const hy = P3 ? 0.0474 : T.DOOR[3] - 0.0006, D = this._D = G.chain(G.T(0, hy, TOP), Rx(-1.18 * door), G.T(0, -hy, -TOP));   /* 뚜껑: 뒤쪽 경첩 — 앞이 68° 들림 */
    const k = T.CAS_W / (TAPE.CAS[2] - TAPE.CAS[0]), cx1 = (TAPE.CAS[0] + TAPE.CAS[2]) / 2, cz1 = (TAPE.CAS[1] + TAPE.CAS[3]) / 2, yF1 = TAPE.Y0 + TAPE.INSET + 0.004, zF = TOP - DT - 0.0010;
    const seat = G.chain(G.T(CX, CY, zF), Rx(-Math.PI / 2)), up = G.T(0, -0.050 * lift * lift, 0.045 * lift);   /* 꺼낼 때: 위로 들렸다가 앞으로 — 젖힌 뚜껑과 안 겹치게 */
    const Cm = this._Cm = G.chain(up, seat, SC(k, k, k), G.T(-cx1, 0, -cz1));                   // 앞면 그림
    const CmS = G.chain(up, seat, SC(k, 1, k), G.T(-cx1, -yF1, -cz1));                          // 몸통: 두께 1.2cm
    const lampM = G.chain(G.T(0, 0, 0.0085 * (1 - lift)), seat, SC(k, 1, k), G.T(-cx1, -yF1, -cz1));                            // 칸 바닥 주황 판 (기계에 붙음)
    { /* 건반 눌림: 빨리 들어갔다 천천히 나옴 · 재생 중엔 ▶가 눌린 채 */ const t = performance.now(), dt = Math.min(0.1, (t - (this._kt || t)) / 1000); this._kt = t; this._ka = this._ka || {};
      for (const i of [5, 1, 2, 3, 10, 11]) { const to = i === st.press ? (i > 9 ? 0.0009 : 0.0016) : i === st.latch ? 0.0011 : 0, a = this._ka[i] || 0; this._ka[i] = a + (to - a) * (1 - Math.exp(-dt / (to > a ? 0.03 : 0.08))); } }
    const KM = (i, x) => G.T(x, T.KY, TOP - (this._ka[i] || 0)), VM = (q) => G.T(T.A - (this._ka[10 + q] || 0), T.VOLY[q], T.VZ), LM = G.T(T.LED[0], T.LED[1], TOP);
    const CLR = CLQ ? 2 : 0;   /* 1 = 띠만 투명, 2 = 몸체 전부 투명 */
    const PAP = !RM && !toon && st.paper ? this._paper(st.paper) : null;
    const items = [
      ...(PAP ? [[m.floor, I, [-2, 0, PAPER_W], 0.95, 0, 5, off], ...this._memo(st.paper)] : window.__shotBare || RM ? [] : [[m.floor, I, [0.020, 0.020, 0.022], 0.55, 0, 5, off]]), ...(CLR ? [] : [[m.feet, I, DARK, 0.7, 0, 0, off]]),
      ...(CLR ? [...(CLR === 1 ? [[m.shSide, I, ...SH], [m.shLow, I, ...SH], [m.shUp, I, ...SH]] : [])] : [F3.wood && !toon ? [m.shell, I, [1, 1, 1], P3 ? 0.58 : 0.40, 0, 7, off, [P3 ? 0.04 : 0.10, 1.2]] : [m.shell, I, ...SH]]), [m.well, I, [0.018, 0.018, 0.020], 0.6, 0, 0, off], [m.tray, I, [0.006, 0.006, 0.007], 0.8, 0, 0, off],
      [m.spindle, I, [0.86, 0.86, 0.84], 0.45, 0, 0, off, [0.3, 1.0]], [m.head, I, [0.70, 0.70, 0.72], 0.2, 1, 0, off], [m.pinch, I, [0.02, 0.02, 0.022], 0.7, 0, 0, off], [m.capstan, I, [0.72, 0.72, 0.74], 0.2, 1, 0, off],
      [t1.m.deckLamp, lampM, [0.36, 0.095, 0.010], 0.8, 0, 0, [0.12, 0.030, 0.003]],   /* 카세트 창 아래 주황 판: 테이프 남은 양이 보이게 (TAPE 1·2와 같음) */
      ...(tapeIn ? [[t1.m.shell, CmS, [0.03, 0.03, 0.032], 0.5, 0, 0, off], 'face'] : []),
      [m.door, D, OWN ? F3.col : [0.008, 0.008, 0.009], 0.35, 0, DM, off, [0.14, 1.0]], [m.doorEdge, D, OWN ? F3.col : [0.012, 0.012, 0.013], 0.35, 0, DM, off, [0.14, 1.0]],
      ...T.KEYS.map(([i, x]) => [m.key, KM(i, x), F3.key, 0.60, 0, DM, off, PB ? [0.03, 0.5] : [0.06, 1.2]]),
      [m.ledRing, LM, [0.30, 0.30, 0.31], 0.25, 1, 0, off], [m.led, LM, [0.20, 0.010, 0.008], 0.35, 0, 0, on ? [0.75, 0.035, 0.015] : off, [0.2, 0.6]],
      ...[0, 1].flatMap((q) => [[m.vkey, VM(q), F3.key, 0.60, 0, DM, off, [0.06, 1.2]], [q ? m.vMinus : m.vPlus, VM(q), KD ? [0.03, 0.03, 0.03] : [0.55, 0.55, 0.55], 0.6, 0, 0, off]]),
      [m.jack, G.T(T.A, T.JACK[0], T.JACK[1]), [0.72, 0.72, 0.74], 0.3, 1, 0, off], [m.jackHole, G.T(T.A + 0.0001, T.JACK[0], T.JACK[1]), [0.004, 0.004, 0.004], 0.9, 0, 0, off],
    ];
    { const NC = tapeIn ? cassette(t1, base, G.chain(up, G.T(CX, CY, zF - 0.012)), st, TAPE_SHELL, 1, 1) : (t1._cas = null); if (NC) { for (let i = items.length - 1; i >= 0; i--) if (items[i] === 'face' || items[i][0] === t1.m.shell) items.splice(i, 1); items.push(...NC); } }   /* 새 카세트 (형 12/25) */
    { const MQ = tapeMech(this, base, G.T(CX, CY, zF - 0.012), 'plateA', st, items.find((it) => it[0] === t1.m.deckLamp)); if (MQ) { const old = new Set([m.spindle, m.head, m.pinch, m.capstan]); for (let i = items.length - 1; i >= 0; i--) if (old.has(items[i][0])) items.splice(i, 1); items.push(...MQ); } }   /* 옛 축·헤드 대신 속 기계 (형 12/25) */
    const A = P3 && !toon && window.__cadT3 !== 0 ? base._armN('tape3.bin?v=1', T3N) : null; this._A3 = A;
    if (A) { const DK = [[0.006, 0.006, 0.007], 0.85, 0, 0, off], MT = [[0.50, 0.495, 0.48], 0.30, 0.9, 0, [0.010, 0.010, 0.0098], [0.25, 1.1]];
      const out = items.flatMap((it) => { const g = it[0], w = (a, M) => [a, M || it[1], ...it.slice(2)];
        if (g === m.shell) return [w(A.body), [A.trim, I, ...MT], [A.dark, I, ...DK], [A.screws, I, ...MT]]; if (g === m.feet) return [w(A.feet)]; if (g === m.well) return CLR ? [w(A.well), [A.trim, I, ...MT]] /* 투명 몸체에도 은색 테 */ : [w(A.well)]; if (g === m.tray) return [w(A.tray)];
        if (g === m.door) return [w(A.door), w(A.bridge, I)]; if (g === m.doorEdge) return [];
        if (g === m.key) return [w(A.key, G.chain(it[1], G.T(0, 0, -TOP)))];   /* 설계는 실제 높이로 그림 */
        if (g === m.ledRing) return [w(A.ledRing, I)]; if (g === m.led) return [w(A.led, I)]; if (g === m.vkey) return [w(A.vkey)]; if (g === m.jack) return [w(A.jack, I)]; if (g === m.jackHole) return []; return [it]; });
      items.length = 0; items.push(...out); }
    /* 투명일 때 옛 속 (형 12/26 '내부도 같이 투명으로, 옛날 기기라는 거 감안하고'): 레버는 단추와 같이 내려가고, 단추가 지날 때 걸쇠가 비켰다 돌아옴 · 재생하면 플라이휠과 모터 풀리가 돎 */
    let KG = null; if (A && CLR) { const t = performance.now(), dt = Math.min(0.1, (t - (this._it || t)) / 1000); this._it = t; if (st.playing) this._ia = ((this._ia || 0) + dt * 3) % (2 * Math.PI * 1000); const a = this._ia || 0, ka = T.KEYS.map(([i]) => this._ka[i] || 0), lt = Math.max(...ka.map((v) => Math.max(0, Math.min(1, Math.min(v - 0.0002, 0.0016 - v) / 0.0003))));
      const at = (x, y, r) => G.chain(G.T(x, y, 0), G.Rz(r), G.T(-x, -y, 0)), F = at(0.0144, -0.0122, -a), V = base._in('t3', { flyB: ['brass', F], flyS: ['steel', F], latch: ['steel', G.T(0.0015 * lt, 0, 0)], lever: ['steel', G.T(T.KEYS[0][1], 0, -ka[0])], mpul: ['brass', at(-0.0276, -0.0350, -a * 7)] }, { ...st, toon: 0 });
      if (V) { const hide = new Set([A.well, A.tray, A.key]); KG = items.filter((it) => it[0] === A.key).map((it) => it[1]); for (let i = items.length - 1; i >= 0; i--) if (hide.has(items[i][0])) items.splice(i, 1); const L = V.find((it) => Math.abs(it[1][12] - T.KEYS[0][1]) < 1e-6); items.push(...V, ...T.KEYS.slice(1).map(([i, x], n) => { const q = [...L]; q[1] = G.T(x, 0, -ka[n + 1]); return q; })); } }
    base._ampM = base._xSh = null; const PL = PAP && innerWidth > innerHeight, CO = (RM && st.jacket || PL) && this.caseOf && st.toon !== 2 ? this.caseOf : null, cst = PL ? { ...st, jacket: 1, caseAt: MEMO_CASE } : { ...st, caseAt: st.jph || [-0.196, -0.062] }; if (PL && CO) items.push(...CO._caseItems(cst, off));
    if (RM) { this.dayR.lamp(base, items, st); items.push(...this._hpItems(st)); if (CO) items.push(...CO._caseItems(cst, off)); }   /* 형 '요거 넣어 주고' = 검은 스탠드 + 카세트 케이스 */
    // 1. 그림자
    const SZ = base.shadowSize || 2048; gl.bindFramebuffer(gl.FRAMEBUFFER, base.fbo); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(base.dep.p); gl.uniformMatrix4fv(base.dep.u.uVP, false, LVP);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
    for (const it of items) { if (typeof it === 'string' || it[0] === m.floor || it[0].noSh) continue; gl.uniformMatrix4fv(base.dep.u.uM, false, it[1]); gl.bindVertexArray(it[0].vao); gl.drawArrays(gl.TRIANGLES, 0, it[0].count); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // 2. 본 그림
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); if (RM) this.dayR.clear(); else gl.clearColor(0.004, 0.004, 0.005, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, base.tex.shadow);
    const common = (u) => { gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix4fv(u.uLVP, false, LVP); this.dayR.uni(u); if (this.dayR.lampAt) base.moodU(u, st); gl.uniform3fv(u.uEye, cam.eyeS || cam.eye); gl.uniform1i(u.uShadow, 3); gl.uniform4f(u.uLamp, 0, 0, 0, 0); gl.uniform1f(u.uToon, toon); };
    let u = base.std.u; const stdOn = () => { gl.useProgram(base.std.p); common(u); gl.uniform2f(u.uPivot, 9, 9); gl.uniform1f(u.uBot, T.BOTTOM); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, base.tex.jk); gl.uniform1i(u.uJk, 7); gl.uniform4f(u.uFoot, 0, 0, T.A, T.B); gl.uniform1f(u.uWoodOn, 0); gl.activeTexture(gl.TEXTURE3); };
    stdOn();
    if (st.mono) monoItems(items, st.mono, m.floor, A ? [A.body, A.door, A.bridge] : [m.shell, m.door, m.doorEdge], []);
    if (PAP) { const a = new Float32Array(24), b = new Float32Array(24); let n = 0; const add = (x, y, hx, hy, r, h, rd) => { if (n > 4) return; a.set([x, y, hx, hy], n * 4); b.set([Math.cos(r), Math.sin(r), h, rd], n * 4); n++; }; add(0, 0, T.A, T.B, 0, 0.036, 0.012); if (PL && CO) add(MEMO_CASE[0], MEMO_CASE[1], 0.0600, 0.0385, MEMO_CASE[2], 0.017, 0.003); for (const [k, x, y, d] of (PL ? MEMO_L : MEMO)[st.paper] || []) { const q = k === 'cam' ? PL ? [0, -0.013, 0.0536, 0.0128, 0.060, 0.012] : [0, 0.003, 0.067, 0.0395, 0.030, 0.012] : MEMO_SH[k], r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); add(x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c, q[2], q[3], r, q[4], q[5]); } { const f = ((PL ? MEMO_L : MEMO)[st.paper] || []).find((q) => q[0] === 'film'); if (f) { const r = f[3] * Math.PI / 180; a.set([f[1], f[2], Math.cos(r), Math.sin(r)], 20); add(f[1] - Math.sin(r) * 0.073, f[2] + Math.cos(r) * 0.073, 0.0172, 0.058, r, 0.0075, 0.0005); if (this._fl && this._fl.t) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this._fl.t); gl.uniform1i(u.uWood, 5); gl.activeTexture(gl.TEXTURE3); } } } gl.uniform4fv(u.uPpA, a); gl.uniform4fv(u.uPpB, b); }
    if (PAP) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, PAP); gl.uniform1i(u.uWood2, 6); gl.activeTexture(gl.TEXTURE3); }
    for (const it of items) {
      if (it === 'face') { // 카세트 앞면 그림 (TAPE 1 그림을 같이 씀)
        if (toon === 2) t1.drawFaceLine(st.q || 0, st.spinL || 0, st.spinR || 0); else { if (t1.faceKey && t1.faceKey[0] === 'L') t1.faceKey = ''; t1.drawFace(st.q || 0, st.spinL || 0, st.spinR || 0); }
        const pu = t1.prog.u; gl.useProgram(t1.prog.p); common(pu); gl.uniformMatrix4fv(pu.uM, false, Cm); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(pu.uTex, 0); gl.bindTexture(gl.TEXTURE_2D, t1.tex.art); gl.uniform1i(pu.uKind, 1); gl.uniform1f(pu.uTrue, 1); gl.uniform4fv(pu.uMonoA, st.mono && !st.mono.keepFace ? [...st.mono.labA, 1] : [0, 0, 0, 0]); gl.uniform3fv(pu.uMonoB, st.mono ? st.mono.labB : [1, 1, 1]);
        gl.uniform4f(pu.uRect, TAPE.CAS[0], TAPE.CAS[1], TAPE.CAS[2], TAPE.CAS[3]); gl.uniform1f(pu.uGlow, TAPE.WIN[3]); t1.clrFace(pu, 1, toon); gl.bindVertexArray(m.casFace.vao); gl.drawArrays(gl.TRIANGLES, 0, m.casFace.count); t1.clrFace(pu, 0); gl.uniform1f(pu.uTrue, 0);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, base.tex.shadow); stdOn(); continue; }
      if (it === 'jcard') { CO._drawJcard(cst, u); continue; }
      const [mesh, M, col, ro, me, mode, emis, e2] = it;
      gl.uniformMatrix4fv(u.uM, false, M); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uEmis, emis); gl.uniform1f(u.uRough, ro); gl.uniform1f(u.uMetal, me); gl.uniform1i(u.uMode, mode);
      gl.uniform1f(u.uCoat, e2 ? e2[0] : 0); gl.uniform1f(u.uAmb, e2 ? e2[1] : 0); if (mode === 56) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this._fl.t); gl.uniform1i(u.uWood, 5); gl.activeTexture(gl.TEXTURE3); } const wd = mode === 7 && (mesh === m.shell || (A && mesh === A.body)) ? base.woodTex(F3.wood) : null; if (wd) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, wd); gl.uniform1i(u.uWood, 5); gl.uniform1f(u.uWoodOn, 1); gl.uniform4f(u.uWoodBox, -T.A, T.A, -T.B, T.TOP); gl.uniform4f(u.uWoodTint, 1, 1, 1, 0); gl.activeTexture(gl.TEXTURE3); } const cs = mesh === t1.m.shell && t1.clr(toon); if (cs) t1.clrShell(u, 1); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count); if (wd) gl.uniform1f(u.uWoodOn, 0); if (cs) t1.clrShell(u, 0);
    }
    cassetteEnd(t1, base, common, st); stdOn();
    if (CLR) { const gp = (me, M, rf, th, col) => { gl.uniformMatrix4fv(u.uM, false, M); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uEmis, off); gl.uniform1f(u.uRough, rf); gl.uniform1f(u.uMetal, 0.5); gl.uniform1i(u.uMode, 41); gl.uniform1f(u.uCoat, 0); gl.uniform1f(u.uAmb, th); gl.bindVertexArray(me.vao); gl.drawArrays(gl.TRIANGLES, 0, me.count); };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (KG) { /* 단추 = 연기색 투명: 안이 비치면서 흰 기호가 읽힘 */ gl.uniform1i(u.uMode, 0); gl.uniform3f(u.uEmis, 0, 0, 0); gl.uniform1f(u.uRough, 0.30); gl.uniform1f(u.uMetal, 0); gl.uniform1f(u.uCoat, 0.5); gl.uniform1f(u.uAmb, 0.4); gl.uniform3f(u.uCol, 0.012, 0.012, 0.013); gl.blendColor(0, 0, 0, window.__t3k || 0.50); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.enable(gl.CULL_FACE); for (const M of KG) { gl.uniformMatrix4fv(u.uM, false, M); gl.bindVertexArray(A.key.vao); gl.drawArrays(gl.TRIANGLES, 0, A.key.count); } gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } for (const q of CLR === 2 ? [m.glMid, m.glUp, m.glLow, m.shSide] : [m.glMid]) gp(q, I, 1.0, 0.10, [0.9, 0.92, 0.95]); if (!A) gp(m.glEdge, I, 1.0, 0.45, [1, 1, 1]); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (PL && CO) { stdOn(); CO._caseClear(cst, common); } if (RM) { stdOn(); this.dayR.cas = CO ? CO.caseBox(cst) : null; this.dayR.draw(base, base.std.u, off); this.cam = cam; base.cam = base.cam || cam; base._ampGlass(st, common); if (CO) CO._caseClear(cst, common); }   /* 방 · 바닥 그늘 · 불빛 번짐 · 케이스 투명 */
    // 3. 글자 (CD 1 셰이더, 윗면 인쇄): 이름 · 단추 기호(단추와 같이 눌림) · 빨간 불 번짐
    const pu = cd.prog.u; gl.useProgram(cd.prog.p); common(pu); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(pu.uTex, 0);
    if (this._topCanvas) { cd._upload(this.tex.top, this._topCanvas); cd._upload(this.tex.keys, this._keyCanvas); this._topCanvas = this._keyCanvas = null; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, base.tex.shadow); gl.activeTexture(gl.TEXTURE0); }
    gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1i(pu.uKind, 3); gl.blendFunc(gl.ONE, gl.ONE);
    const pr = (mesh, M, tex, rect, ink) => { gl.uniformMatrix4fv(pu.uM, false, M); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform4f(pu.uRect, ...rect); gl.uniform4f(pu.uInk, ...ink); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count); };
    const INK = (dark) => (dark ? gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR) : gl.blendFunc(gl.ONE, gl.ONE)); INK(TD);
    if (!KG) /* 속 부품 위에선 글자가 겹쳐 안 읽힘 */ pr(m.tPrint, I, this.tex.top, [-T.A, NY[0], T.A, NY[1]], [1, 1, 1, TD ? 0.80 : OWN ? 0.75 : 0.50]); INK(KD);
    T.KEYS.forEach(([i], n) => pr(m.kPrint[n], G.T(0, 0, TOP + T.KUP + 0.00006 - (this._ka[i] || 0)), this.tex.keys, T.TRAY, [1, 1, 1, 0.72]));
    INK(0); if (on) { gl.uniform1i(pu.uKind, 4); pr(m.glow, G.T(T.LED[0] - 0.011, T.LED[1], TOP + 0.0010), this.tex.top, [0, 0, 1, 1], [0.95, 0.07, 0.04, 0.55]); gl.uniform1i(pu.uKind, 3); }
    gl.depthMask(true); gl.disable(gl.BLEND);
    // 4. 문 창: 연기색 투명 — 카세트 릴이 비침
    if (toon !== 2) { u = base.std.u; gl.useProgram(base.std.p); common(u); gl.uniformMatrix4fv(u.uM, false, D); gl.uniform3fv(u.uCol, [0.05, 0.05, 0.06]); gl.uniform3fv(u.uEmis, off); gl.uniform1f(u.uRough, 0.04); gl.uniform1f(u.uMetal, 0); gl.uniform1i(u.uMode, 0); gl.uniform1f(u.uCoat, 1.0); gl.uniform1f(u.uAmb, 0.2);
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 0.10); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.depthMask(false); gl.bindVertexArray(m.winGlass.vao); gl.drawArrays(gl.TRIANGLES, 0, m.winGlass.count); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (toon) { const OL = [...items.filter((it) => typeof it !== 'string' && it[0] !== m.floor).map((it) => [it[0], it[1], 0, null, 0, false, null, it[0] === m.key || it[0] === m.vkey, it[0] === m.shell]), ...(tapeIn ? [[m.casFace, Cm]] : [])]; base.outline(OL, cam.vp, toon); }
    this.dayR.end([base.std, cd.prog, t1.prog]); this.cam = cam; return cam;
  }
}
