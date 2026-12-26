// 추억의 카세트 (형 12/26 'Tape는 추억을 모토로 · 옛날 펜으로 쓴 글씨체 · 릴테이프 모양 · 글자색 통일'): 옛 종이 라벨 + 펜 글씨 한 가지 색 + 써지는 움직임 + 릴 모양 허브
import * as G from '../vinyl/gl-util.js';
import { spineTitle, cutFit } from './title.js';
export const INK = '#1b1b20', HAND = '"AP Hand", "Covered By Your Grace", "AP Hand KR", "Nanum Pen Script", "Marker Felt", "Apple SD Gothic Neo", cursive';
/* 펜 글씨체 (형 12/26 '2번으로 받아'): 영문 = Covered By Your Grace, 한글 = 나눔 펜 글씨. 카세트를 볼 때만, 한글 파일은 한글 제목일 때만 받음. 허가서는 fonts/ */
const FF = {}; try { const add = (n, f, r) => { const v = new FontFace(n, 'url(' + new URL('../fonts/' + f, import.meta.url).href + ')', r ? { unicodeRange: r } : {}); document.fonts.add(v); }; add('AP Hand', 'hand-latin.woff?v=1'); add('AP Hand KR', 'hand-kr.woff?v=1', 'U+1100-11FF,U+3130-318F,U+AC00-D7A3'); } catch (e) {}
const KRX = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
export function handReady(t, again) { const go = (n, w) => { let f = FF[n]; if (!f) { f = FF[n] = { ok: 0, t: performance.now(), cb: new Set() }; const end = () => { f.ok = 1; f.cb.forEach((c) => c()); f.cb.clear(); }; try { document.fonts.load('40px "' + n + '"', w).then(end, end); } catch (e) { end(); } } if (!f.ok && again) f.cb.add(again); return f.ok || performance.now() - f.t > 4000; }; const a = go('AP Hand', 'Aa'); return KRX.test(t || '') ? go('AP Hand KR', '가') && a : !!a; }
export const isMemo = (k) => typeof k === 'string' && k.startsWith('p-');
const PAPER = { 'p-ivory': ['paper-ivory.jpg?v=1', '#efe5cd'], 'p-tape': ['paper-tape.jpg?v=1', '#d9bd84'], 'p-grid': ['paper-ivory.jpg?v=1', '#efe5cd'], 'p-band': ['paper-ivory.jpg?v=1', '#efe5cd'] }, IM = {};
function paper(k, again) { const f = (PAPER[k] || PAPER['p-ivory'])[0]; let e = IM[f]; if (!e) { e = IM[f] = { im: new Image(), ok: 0, cb: new Set() }; e.im.onload = () => { e.ok = 1; e.cb.forEach((c) => c()); e.cb.clear(); }; e.im.src = new URL('../labels/' + f, import.meta.url).href; } if (!e.ok && again) e.cb.add(again); return e.ok ? e.im : null; }
/* 종이 한 장 깔기: 아리가 그린 옛 종이 결 */
export function lay(x, k, X, Y, W, H, again) { x.fillStyle = (PAPER[k] || PAPER['p-ivory'])[1]; x.fillRect(X, Y, W, H); const im = paper(k, again); if (im) { const s = Math.max(W / im.width, H / im.height); x.drawImage(im, (im.width - W / s) / 2, (im.height - H / s) / 2, W / s, H / s, X, Y, W, H); }
  if (k === 'p-tape') { x.fillStyle = 'rgba(206,184,146,.62)'; x.fillRect(X, Y, W, H); }
  if (k === 'p-grid') { x.save(); x.fillStyle = 'rgba(255,255,255,.62)'; x.fillRect(X, Y, W, H); x.strokeStyle = 'rgba(70,120,170,.30)'; x.lineWidth = 1.6; x.beginPath(); for (let a = X + 17; a < X + W; a += 34) { x.moveTo(a, Y); x.lineTo(a, Y + H); } for (let b = Y + 17; b < Y + H; b += 34) { x.moveTo(X, b); x.lineTo(X + W, b); } x.stroke(); x.restore(); } }
/* 제목 옆 작은 낙서: 같은 펜, 앨범마다 하나 */
const seed = (t) => { let h = 7; for (const c of String(t || '')) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const DOO = [
  (x) => { x.moveTo(12, 0); x.arc(0, 0, 12, 0, 6.1); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.1; x.moveTo(Math.cos(a) * 19, Math.sin(a) * 19); x.lineTo(Math.cos(a) * 28, Math.sin(a) * 27); } },
  (x) => { x.moveTo(0, 22); x.bezierCurveTo(-34, -2, -20, -26, 0, -9); x.bezierCurveTo(17, -28, 36, -4, 1, 23); },
  (x) => { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 25 + (i === 5 ? 2 : 0), Math.sin(a) * 25); } },
  (x) => { x.moveTo(8, -24); x.bezierCurveTo(-26, -18, -24, 22, 12, 22); x.bezierCurveTo(-7, 12, -7, -12, 8, -24); },
  (x) => { x.moveTo(-9, -12); x.lineTo(-9, -5); x.moveTo(9, -13); x.lineTo(9, -6); x.moveTo(-19, 5); x.quadraticCurveTo(0, 28, 19, 4); },
  (x) => { x.moveTo(-9, 18); x.ellipse(-15, 18, 7, 5, -0.3, 0, 6.2); x.moveTo(-8, 17); x.lineTo(-6, -20); x.lineTo(18, -25); x.lineTo(17, 11); x.ellipse(11, 12, 7, 5, -0.3, 0.2, 6.2); }];
function pen(x, t, px, X, Y, max, p, names) { if (p <= 0 || !t) return; let s = px; const F = (v) => '400 ' + v + 'px ' + HAND; x.font = F(s); while (s > px * 0.66 && x.measureText(t).width > max) x.font = F(s -= 3); const T = cutFit(x, t, max, names), w = x.measureText(T).width;
  x.save(); if (p < 1) { const e = X + (w + s * 0.5) * p; x.beginPath(); x.moveTo(X - 20, Y - s * 1.3); x.lineTo(e + s * 0.22, Y - s * 1.3); x.lineTo(e - s * 0.12, Y + s * 0.6); x.lineTo(X - 20, Y + s * 0.6); x.closePath(); x.clip(); } x.fillText(T, X, Y); x.strokeStyle = INK; x.lineJoin = 'round'; x.lineWidth = s * 0.022; x.strokeText(T, X, Y); /* 사인펜 굵기 */ x.restore(); return w; }
/* 라벨 그림 (1568×1003 그림판). strip = 투명·릴 카세트: 위쪽에 좁은 띠 한 장만 */
export function drawMemo(x, t1, k, strip, again) {
  handReady(t1.title + ' ' + t1.artist, again); const p = t1._wrP == null ? 1 : t1._wrP, title = spineTitle(t1.title || ''), art = String(t1.artist || ''), d = seed(title), side = t1.side || 'A', cl = (v) => Math.max(0, Math.min(1, v));
  const box = (X, Y, s) => { x.save(); x.lineWidth = 4; x.strokeStyle = x.fillStyle = INK; x.globalAlpha = 0.78; x.strokeRect(X, Y, s, s); x.font = '700 ' + Math.round(s * 0.74) + 'px "Helvetica Neue", Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(side, X + s / 2, Y + s * 0.77); x.restore(); };
  const doo = (X, Y, s) => { if (p < 0.94) return; x.save(); x.translate(X, Y); x.scale(s, s); x.rotate(((d >> 5) % 9 - 4) * 0.03); x.strokeStyle = INK; x.lineWidth = 4.6; x.lineCap = x.lineJoin = 'round'; x.beginPath(); DOO[d % DOO.length](x); x.stroke(); x.restore(); };
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = INK;
  if (strip) { const X = 150, Y = 122, W = 1268, H = 104; x.save(); x.beginPath(); x.roundRect(X, Y, W, H, 9); x.clip(); lay(x, k, X, Y, W, H, again); x.restore(); box(X + 20, Y + 25, 54); x.fillStyle = INK; const w = pen(x, title, 82, X + 104, Y + 76, art ? 720 : 1010, cl(p / 0.62)) || 0; if (art) pen(x, art, 58, X + 104 + w + 46, Y + 74, W - 104 - w - 46 - 110, cl((p - 0.62) / 0.32), true); doo(X + W - 54, Y + 52, 1); return; }
  const band = k === 'p-band';
  lay(x, k, 100, 110, 1370, 600, again);
  x.save(); if (k !== 'p-grid') { x.strokeStyle = 'rgba(190,60,50,.42)'; x.lineWidth = 2.6; for (const y of [234, 316]) { x.beginPath(); x.moveTo(214, y); x.lineTo(1420, y); x.stroke(); } } x.restore();
  if (band) { x.fillStyle = '#23508a'; x.fillRect(100, 540, 1370, 92); }   /* 파란 띠 (형 12/26 참고 사진) */
  box(140, 150, 58); x.fillStyle = INK; pen(x, title, 98, 222, 216, 1090, cl(p / 0.62)); pen(x, art, 72, 222, 307, 1150, cl((p - 0.62) / 0.32), true); doo(1386, 196, 1.15);
  x.save(); x.fillStyle = x.strokeStyle = INK; x.globalAlpha = 0.62; x.font = '600 25px "Helvetica Neue", Helvetica, Arial, sans-serif'; x.fillText('NOISE REDUCTION', 160, 672); x.lineWidth = 3; x.strokeRect(404, 650, 24, 24); x.textAlign = 'right'; x.font = '700 32px "Helvetica Neue", Helvetica, Arial, sans-serif'; x.fillText('C-60', 1408, 674); x.restore(); }
/* 펜으로 써지는 움직임 (형 12/26 '이런 기법도 있어'): 새 테이프가 끼워지면 제목이 한 번 써짐. 돌아오는 값 = 0~1 */
export function writeP(t1, inPlace) { const k = [t1.title, t1.artist].join('|'), now = performance.now(); if (t1._wrK !== k) { t1._wrK = k; t1._wrT = 0; t1._wrP = 0; } if (t1._wrP >= 1) return 1; if (!t1.title) return (t1._wrP = 0); if (!t1._wrT) { if (!inPlace || !handReady(t1.title + ' ' + t1.artist)) return 0; /* 글씨체가 온 뒤에 쓰기 시작 */ t1._wrT = now + 350; } const n = Math.min(26, [...String(t1.title)].length); return (t1._wrP = Math.max(0, Math.min(1, (now - t1._wrT) / (900 + n * 75)))); }
/* 릴 모양 허브: 얇은 금속 원판, 창 셋 (반지름 20.3mm, 두께 0.25mm). 아래로 감긴 테이프가 창으로 보임 */
export function reelMesh(gl) { const N = 288, ri = 0.0074, ro = 0.0203, a0 = 0.0111, a1 = 0.0172, half = 0.40, z1 = 0.00950, z0 = 0.00925, c = 0.0014, o = [], P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const win = (a) => { const t = 2 * Math.PI / 3; let d = ((a % t) + t) % t; if (d > t / 2) d -= t; const mid = (a0 + a1) / 2, e = (half - Math.abs(d)) * mid; if (e <= 0) return null; const k = e < c ? c - Math.sqrt(c * c - (c - e) * (c - e)) : 0; return [a0 + k, a1 - k]; };
  const tri = (A, B, C, D, n) => { for (const v of [A, B, C, A, C, D]) o.push(v[0], v[1], v[2], n[0], n[1], n[2]); }, face = (r0, r1, a, b, s0, s1) => { for (const [z, n] of [[z1, [0, 0, 1]], [z0, [0, 0, -1]]]) { const q = [P(r0, a), P(r1, a), P(s1, b), P(s0, b)].map((v) => [...v, z]); if (n[2] > 0) tri(...q, n); else tri(q[3], q[2], q[1], q[0], n); } };
  const wall = (r, a, s, b, dir) => { const A = P(r, a), B = P(s, b), m = (a + b) / 2, n = [Math.cos(m) * dir, Math.sin(m) * dir, 0]; const q = [[...A, z0], [...B, z0], [...B, z1], [...A, z1]]; if (dir > 0) tri(...q, n); else tri(q[3], q[2], q[1], q[0], n); };
  for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, b = (i + 1) / N * 2 * Math.PI, u = win(a), v = win(b); wall(ro, a, ro, b, 1); wall(ri, a, ri, b, -1); if (!u && !v) { face(ri, ro, a, b, ri, ro); continue; } const m = (a0 + a1) / 2, U = u || [m, m], V = v || [m, m]; face(ri, U[0], a, b, ri, V[0]); face(U[1], ro, a, b, V[1], ro); wall(U[0], a, V[0], b, 1); wall(U[1], a, V[1], b, -1); }
  return G.mesh(gl, new Float32Array(o)); }
