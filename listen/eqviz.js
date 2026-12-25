/* 형 12/22 '내 파일은 음악 추적 가능하니 데모 때 쓴 이퀄라이저 왼쪽 하단에, 무드 말고 포커스, 타입도 교체 가능하게'
   데스크탑 + 우리가 직접 트는 소리(데모·내 파일)만: 실제 소리를 나눠 그림. Roon은 12/24부터 Analog Play Connect가 잰 24칸 세기(window.__sysBands)로 그림. Apple Music은 소리 데이터를 안 줘서 안 띄움.
   누르면 다음 모양 (Glow → Bars → 칸 막대 → 컬러 선 → 음파 → 띠 → 끔), 고른 것은 apEqViz에 기억. */
const TYPES = ['glow', 'bars', 'led', 'strand', 'wave', 'ribbon', 'off']; /* 형 12/25 참고 영상 셋: led = 칸 막대 무지개(bars의 컬러판), strand = 가는 컬러 선 위아래 + 반사, wave = 흰 음파 (12/25 저녁부터 곡 전체 = 가로, 재생된 만큼 그려짐) */ /* 형 12/22 '4가지로, 하나는 사라지는 거': off = 안 보임(누를 자리만 남음, 다시 누르면 Glow) */ /* 형 12/22 '1,2,3' — 빛줄기(beam) 그림은 남겨 두고 목록에서만 뺌 */ /* 형 12/22 '첫번째 두번째만' + 클래시컬 아틀라스의 띠·빛줄기 (거기선 소리 흉내, 여기선 실제 소리) */
const COL = [[255, 80, 190], [190, 90, 255], [40, 170, 255], [80, 220, 255], [255, 255, 255], [150, 230, 200], [120, 120, 255], [200, 110, 255]];
let type = (() => { try { const v = localStorage.getItem('apEqViz'); return TYPES.includes(v) ? v : 'glow'; } catch (e) { return 'glow'; } })();
const cv = document.createElement('canvas'); cv.id = 'apEqViz'; cv.title = 'Equalizer — click to change style';
cv.style.cssText = 'position:fixed!important;left:28px!important;top:auto!important;right:auto!important;bottom:30px!important;width:240px!important;height:72px!important;z-index:30;cursor:pointer;opacity:0;transition:opacity .4s;pointer-events:none';
document.body.appendChild(cv); const g = cv.getContext('2d');
cv.addEventListener('click', (e) => { e.stopPropagation(); type = TYPES[(TYPES.indexOf(type) + 1) % TYPES.length]; try { localStorage.setItem('apEqViz', type); } catch (er) {} });
const NB = 24, lv = new Float32Array(NB), pk = new Float32Array(NB); let fd = null, td = null, vu = 0, show = 0, last = 0;
const edges = Array.from({ length: NB + 1 }, (_, i) => 40 * Math.pow(16000 / 40, i / NB));
const bands = (an) => { if (!fd || fd.length !== an.frequencyBinCount) fd = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(fd); const hz = an.context.sampleRate / an.fftSize;
  for (let i = 0; i < NB; i++) { const a = Math.max(1, Math.floor(edges[i] / hz)), b = Math.max(a + 1, Math.floor(edges[i + 1] / hz)); let m = 0; for (let k = a; k < b && k < fd.length; k++) m = Math.max(m, fd[k]); const v = Math.pow(m / 255, 1.6); lv[i] += (v - lv[i]) * (v > lv[i] ? 0.4 : 0.09); } };
const sys = (b) => { for (let i = 0; i < NB; i++) { const v = Math.pow(b[i], 1.6); lv[i] += (v - lv[i]) * (v > lv[i] ? 0.4 : 0.09); } };
const cAt = (f) => { const x = f * (COL.length - 1), i = Math.min(COL.length - 2, Math.floor(x)), t = x - i, A = COL[i], B = COL[i + 1]; return [0, 1, 2].map((k) => Math.round(A[k] + (B[k] - A[k]) * t)); };
/* 가는 선용 촘촘한 세기: 우리가 트는 소리는 진짜 잘게 나눔, Roon은 24칸 사이를 잇고 선마다 조금씩 다르게 */
const NS = 150, fine = new Float32Array(NS), seed = Array.from({ length: NS }, (_, i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }), hist = new Float32Array(240); let hi = 0, ha = 0; const SN = 360, song = { k: '', f: 0, b: 0, t: 0, mx: -26,  s: new Float32Array(SN), m: new Float32Array(SN), c: new Uint16Array(SN) };
let tdf = null; const dB = (x) => 20 * Math.log10(Math.max(1e-5, x)), rmsOf = (an) => { if (an) { if (!tdf || tdf.length !== an.fftSize) tdf = new Float32Array(an.fftSize); an.getFloatTimeDomainData(tdf); let q = 0; for (let i = 0; i < tdf.length; i++) q += tdf[i] * tdf[i]; return Math.sqrt(q / tdf.length); } try { return (window.__sysRms && window.__sysRms()) || 0; } catch (e) { return 0; } };   /* 음파 높이 = 진짜 소리 크기 (감도 조절 전), 그 곡에서 가장 큰 소리에 맞춤 */
const songUp = (a, radio, T) => { let p = null; if (!radio) try { p = window.__apPos && window.__apPos(); } catch (e) {} if (!p || !(p.len > 3)) { song.k = ''; return; }
  const f = Math.max(0, Math.min(0.9999, p.pos / p.len)), k = p.key + '|' + p.idx + '|' + Math.round(p.len), b = Math.floor(f * SN); if (k !== song.k) { song.k = k; song.s.fill(0); song.m.fill(0); song.c.fill(0); song.f = f; song.b = b; song.mx = -26; }
  if (f < song.f - 0.004) for (let i = b; i < SN; i++) song.s[i] = song.m[i] = song.c[i] = 0;   /* 뒤로 돌아가면 그 자리부터 다시 그림 */ song.f = f; if (a > 0) song.mx = Math.max(song.mx, dB(a));
  const from = b > song.b && b - song.b < 12 && T - song.t < 1500 ? song.b + 1 : b;   /* 짧은 곡·늦은 위치 소식에 칸이 건너뛰면 사이도 채움 */ for (let i = from; i <= b; i++) if (song.c[i] < 60000) { song.s[i] += a * a; song.m[i] = Math.max(song.m[i], a); song.c[i]++; } song.b = b; song.t = T; };
const lvAt = (x) => { const f = x * (NB - 1), i = Math.min(NB - 2, Math.floor(f)), t = f - i; return lv[i] + (lv[i + 1] - lv[i]) * t; };
const fineUp = (an, T) => { const hz = an && fd ? an.context.sampleRate / an.fftSize : 0;
  for (let i = 0; i < NS; i++) { const x = i / (NS - 1); let v; if (hz) { const f0 = 40 * Math.pow(400, x), k = f0 / hz, a = Math.floor(k), t = k - a; v = Math.pow(((fd[a] || 0) * (1 - t) + (fd[a + 1] || 0) * t) / 255, 1.7) * (0.55 + 0.75 * seed[i]); } else v = lvAt(x) * (0.28 + 0.95 * Math.pow(seed[i], 1.6) + 0.22 * Math.sin(T / 1000 * (2 + 5 * seed[(i * 7) % NS]) + i * 2.3));
    v = Math.max(0, Math.min(1, v)); fine[i] += (v - fine[i]) * (v > fine[i] ? 0.55 : 0.13); } };
const hsl = (h, l, a) => `hsla(${((h % 360) + 360) % 360},100%,${l}%,${a})`;
const STR = [[255, 60, 120], [255, 120, 40], [255, 180, 40], [30, 225, 215], [40, 160, 235], [255, 205, 50], [255, 130, 40], [255, 70, 110]];
const sAt = (f) => { const x = f * (STR.length - 1), i = Math.min(STR.length - 2, Math.floor(x)), t = x - i; return [0, 1, 2].map((k) => Math.round(STR[i][k] + (STR[i + 1][k] - STR[i][k]) * t)); };
const draw = {
  led(W, H, dpr, an, T) { const n = NB, gap = 3 * dpr, bw = (W - gap * (n - 1)) / n, sh = 3 * dpr, st = sh + 1.5 * dpr, m = Math.floor(H / st); /* 색은 옆으로 천천히 흐름 */
    for (let i = 0; i < n; i++) { const k = Math.max(1, Math.round(lv[i] * m)), x = i * (bw + gap), q = Math.abs(((i / n * 0.9 + T * 0.00006) % 2 + 2) % 2 - 1), hue = 192 + q * 232 /* 파랑 → 보라 → 분홍 → 주황 → 노랑, 초록은 안 지남 */; pk[i] = Math.max(pk[i] - 0.012, lv[i]);
      for (let j = 0; j < k; j++) { g.fillStyle = hsl(hue, 52 + 14 * j / m, 0.95); g.fillRect(x, H - (j + 1) * st + 1.5 * dpr, bw, sh); }
      const p = Math.round(pk[i] * m); if (p > k) { g.fillStyle = hsl(hue, 78, 0.9); g.fillRect(x, H - p * st + 1.5 * dpr, bw, sh); } } },
  strand(W, H, dpr, an, T) { fineUp(an, T); const base = Math.round(H * 0.66), up = base - 2 * dpr, dn = H - base, w = Math.max(dpr, W / NS * 0.55); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < NS; i++) { const f = i / (NS - 1), v = fine[i], x = f * (W - w), c = sAt(f).join(), h = up * (0.04 + 0.96 * v), h2 = dn * (0.05 + 0.95 * v);
      let gr = g.createLinearGradient(0, base, 0, base - h); gr.addColorStop(0, `rgba(${c},.95)`); gr.addColorStop(0.55, `rgba(${c},.85)`); gr.addColorStop(1, `rgba(${c},.25)`); g.fillStyle = gr; g.fillRect(x, base - h, w, h);
      gr = g.createLinearGradient(0, base, 0, base + h2); gr.addColorStop(0, `rgba(${c},.65)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x, base, w, h2); }
    const ln = g.createLinearGradient(0, 0, W, 0); STR.forEach((c, i) => ln.addColorStop(i / (STR.length - 1), `rgb(${c.join()})`)); g.fillStyle = ln; g.fillRect(0, base - dpr * 0.75, W, 1.5 * dpr); g.globalCompositeOperation = 'source-over'; },
  /* 형 12/25 '처음에는 라인이 있고 재생되는 만큼 음파를 그리는 건 어때?': 곡(악장) 하나 = 가로 전체. 가는 선에서 시작해 들은 자리만 음파로 채워짐 → 음파가 끝나는 곳이 지금. 라디오는 끝이 없어 예전처럼 흘러감(flow) */
  wave(W, H, dpr, an, T) { if (!song.k) return this.flow(W, H, dpr); const st = 2 * dpr, n = Math.min(SN, Math.floor(W / st)), mid = Math.round(H / 2), w = dpr, now = Math.min(n - 1, Math.floor(song.f * n));
    for (let i = 0; i < n; i++) { let v = 0, c = 0; const a = Math.floor(i * SN / n), b = Math.max(a + 1, Math.floor((i + 1) * SN / n)); for (let k = a; k < b; k++) if (song.c[k]) { v += dB(Math.sqrt(song.s[k] / song.c[k])) * 0.6 + dB(song.m[k]) * 0.4; c++; }
      if (c && i <= now) { const h = Math.max(dpr * 2, Math.pow(Math.max(0, Math.min(1, 1 + (v / c - song.mx + 1.5) / 26)), 1.7) * (H - 4 * dpr)); g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(i * st, mid - Math.round(Math.min(H - 2, h) / 2), w, Math.max(dpr * 2, 2 * Math.round(Math.min(H - 2, h) / 2))); }
      else { g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(i * st, mid - Math.round(dpr / 2), st, dpr); } } },
  flow(W, H, dpr) { const st = 2 * dpr, n = Math.min(hist.length, Math.floor(W / st)), mid = Math.round(H / 2), w = dpr, h0 = hi + hist.length - n; /* 오른쪽 = 지금, 왼쪽으로 흘러감 */ g.fillStyle = 'rgba(255,255,255,.88)';
    for (let i = 0; i < n; i++) { const v = hist[(h0 + i) % hist.length], ed = Math.min(1, i / 26), h = Math.max(dpr, v * (H - 4 * dpr)) * (0.35 + 0.65 * ed); g.globalAlpha = 0.15 + 0.85 * ed; g.fillRect(i * st, mid - Math.round(h / 2), w, Math.max(dpr, 2 * Math.round(h / 2))); } g.globalAlpha = 1; },
  glow(W, H) { const base = H - 3, n = 8; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const v = (lv[i * 3] + lv[i * 3 + 1] + lv[i * 3 + 2]) / 3, x = W * (0.06 + 0.88 * (i + 0.5) / n), r = W / n * 1.15, ht = (0.06 + 0.94 * v) * (base - 2), [R, G, B] = COL[i];
      g.save(); g.translate(x, base); g.scale(1, ht / r); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${R},${G},${B},${0.55 + 0.4 * v})`); gr.addColorStop(0.5, `rgba(${R},${G},${B},${0.18 + 0.2 * v})`); gr.addColorStop(1, `rgba(${R},${G},${B},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, Math.PI, 2 * Math.PI); g.fill(); g.restore(); }
    const ln = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i < n; i++) { const [R, G, B] = COL[i]; ln.addColorStop((i + 0.5) / n, `rgba(${R},${G},${B},.9)`); } g.fillStyle = ln; g.fillRect(0, base - 1, W, 2); g.globalCompositeOperation = 'source-over'; },
  bars(W, H, dpr) { const n = NB, gap = 3 * dpr, bw = (W - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) { const h = Math.max(2 * dpr, lv[i] * (H - 6 * dpr)); pk[i] = Math.max(pk[i] - 0.012, lv[i]); const x = i * (bw + gap); g.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * lv[i]})`; g.fillRect(x, H - h, bw, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x, H - pk[i] * (H - 6 * dpr) - 3 * dpr, bw, 1.5 * dpr); } },
  off() {},
  ribbon(W, H, dpr) { const N = 110, mid = Math.round(H * 0.55), A = mid - 2 * dpr, B = (H - mid) * 0.85, xs = (i) => W * i / (N - 1);
    const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, env = (i) => { const x = i / (N - 1); return ss(0.02, 0.22, x) * ss(0.02, 0.22, 1 - x); };
    const at = (x) => { const f = x * (NB - 1), i = Math.min(NB - 2, Math.floor(f)), t = f - i; return lv[i] + (lv[i + 1] - lv[i]) * t; }; /* 왼쪽 = 낮은음 */
    g.beginPath(); g.moveTo(0, mid); for (let i = 0; i < N; i++) g.lineTo(xs(i), mid - A * Math.min(1, 0.08 + 1.1 * at(i / (N - 1))) * env(i)); g.lineTo(W, mid); g.closePath();
    let gr = g.createLinearGradient(0, 0, 0, mid); gr.addColorStop(0, 'rgba(236,92,140,.95)'); gr.addColorStop(1, 'rgba(236,92,140,.08)'); g.fillStyle = gr; g.shadowColor = 'rgba(236,92,140,.5)'; g.shadowBlur = 8 * dpr; g.fill();
    g.beginPath(); g.moveTo(0, mid); for (let i = 0; i < N; i++) g.lineTo(xs(i), mid + B * Math.min(1, 0.06 + 1.0 * Math.pow(at(i / (N - 1)), 0.75)) * env(i)); g.lineTo(W, mid); g.closePath();
    gr = g.createLinearGradient(0, mid, 0, H); gr.addColorStop(0, 'rgba(40,170,220,.08)'); gr.addColorStop(1, 'rgba(40,170,220,.75)'); g.fillStyle = gr; g.shadowColor = 'rgba(40,170,220,.4)'; g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(60,200,200,.7)'; g.lineWidth = dpr; g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke(); },
  beam(W, H, dpr) { const lobes = ['236,92,140', '170,90,230', '60,140,240', '40,190,220', '60,210,180', '236,92,140', '120,110,240'], n = lobes.length, T = performance.now() / 1000;
    let tot = 0; for (let i = 0; i < NB; i++) tot += lv[i]; tot = Math.min(1, tot / NB * 2.2); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) { const c = (k - (n - 1) / 2) / ((n - 1) / 2), bi = Math.floor(k * NB / n), L = Math.min(1, (lv[bi] + lv[Math.min(NB - 1, bi + 1)] + lv[Math.min(NB - 1, bi + 2)]) / 3 * 1.6), flow = Math.sin(T * (0.5 + k * 0.13) + k) * 0.05, x = W * (0.5 + c * (0.17 + 0.13 * tot) + flow);
      const h = H * (0.15 + 1.05 * L * (1 - Math.abs(c) * 0.35)), w = W * (0.11 + 0.07 * tot), gr = g.createRadialGradient(x, H, 0, x, H, 1);
      gr.addColorStop(0, `rgba(${lobes[k]},${0.55 + 0.35 * L})`); gr.addColorStop(0.45, `rgba(${lobes[k]},${0.22 + 0.2 * L})`); gr.addColorStop(1, `rgba(${lobes[k]},0)`);
      g.save(); g.setTransform(w, 0, 0, h, x * (1 - w), H * (1 - h)); g.fillStyle = gr; g.beginPath(); g.arc(x, H, 1, 0, Math.PI * 2); g.fill(); g.restore(); }
    const cw = W * (0.25 + 0.4 * tot), g2 = g.createLinearGradient(W / 2 - cw, 0, W / 2 + cw, 0); g2.addColorStop(0, 'rgba(60,200,200,0)'); g2.addColorStop(0.5, `rgba(255,255,255,${0.35 + 0.5 * tot})`); g2.addColorStop(1, 'rgba(60,200,200,0)');
    g.fillStyle = g2; g.fillRect(W / 2 - cw, H - 2 * dpr, cw * 2, 2 * dpr); g.globalCompositeOperation = 'source-over'; },
};
/* 길이 = 위 곡 정보·재생 줄과 똑같이 (형 12/24 '길이는 맞춰줘, 어중간하게 짧다'). 창 크기가 바뀌면 따라감 */
let bw = 280, bl = 28, bt = 0; const fit = (T) => { if (T - bt < 400) return; bt = T; const e = document.querySelector('.info .np'), q = e && e.getBoundingClientRect(); if (q && q.width > 120 && q.width < 700) { bw = Math.round(q.width); bl = Math.round(q.left); } const w = bw + 'px', l = bl + 'px'; if (cv.style.width !== w) cv.style.setProperty('width', w, 'important'); if (cv.style.left !== l) cv.style.setProperty('left', l, 'important'); };
const frame = (T) => { requestAnimationFrame(frame); if (T - last < 30) return; last = T;
  const RA = window.__radio, ra = RA && RA.on && RA.an ? RA.an : null, au = window.__demoAu, an = ra || (au && !au.paused ? window.__demoAn : null), sb = !an && window.__sysBands ? window.__sysBands() : null, play = !!(an || sb), mood = window.__apMoodNow ? window.__apMoodNow() : false, off = document.documentElement.classList.contains('ui-off');
  const want = play && !mood && !off; if (want !== !!show) { show = want ? 1 : 0; cv.style.opacity = want ? '1' : '0'; cv.style.pointerEvents = want ? 'auto' : 'none'; } if (!show) return; fit(T);
  const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(bw * dpr), H = Math.round(72 * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  g.clearRect(0, 0, W, H); if (an) bands(an); else sys(sb); { let a = 0, b = 0; for (let i = 0; i < NB; i++) { a += lv[i]; b = Math.max(b, lv[i]); } a = 0.5 * a / NB + 0.5 * b; const d = Math.max(0, a - ha); ha += (a - ha) * 0.10; hist[hi] = Math.min(1, 0.55 * a * a + 5 * d) * (0.45 + 0.55 * seed[hi % NS]); hi = (hi + 1) % hist.length; if (type === 'wave' || !ra) songUp(ra ? 0 : rmsOf(an), !!ra, T); } /* 음파: 소리가 커지는 순간이 솟음 */
  draw[type](W, H, dpr, an, T); };
requestAnimationFrame(frame);
/* 다른 탭·MOOD·VIEW에 가 있는 동안에도 음파가 비지 않게: 그림 없이 크기만 가끔 잼 (음파를 고른 때만) */
setInterval(() => { const T = performance.now(); if (type !== 'wave' || T - song.t < 350) return; const RA = window.__radio, au = window.__demoAu, d = au && !au.paused; if (RA && RA.on) return; if (d ? !window.__demoAn : !(window.__sysBands && window.__sysBands())) return; songUp(rmsOf(d ? window.__demoAn : null), false, T); }, 400);
window.__eqViz = { set: (t) => { if (TYPES.includes(t)) type = t; }, get: () => type, TYPES };
