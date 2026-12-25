/* 음반 여행 → Roon에서 같은 음반 찾기 (형 12/25 '10장 중 6장은 못 찾고 가요는 다 실패').
   Roon 검색은 넣은 말이 모두 맞아야 나오고, 가요 가수를 'Kwang-seok Kim · Kim Kwang Seok'처럼 제각각 적음
   → 제목+연주자 말고 연주자만으로도 찾고, 한글·영어 두 이름으로 비교. 확실하면 hit, 아니면 같은 연주자의 음반만 near 로 */
const N = (t) => String(t || '').normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/[‘’ʼ`´]/g, "'");
const W = (t) => N(t).replace(/(\p{L})'(?=\p{L})/gu, '$1').split(/[^\p{L}\p{N}]+/u).filter(Boolean), K = (t) => W(t).join(''), CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3]/;
const noBr = (t) => String(t || '').replace(/[(\[][^)\]]*[)\]]/g, ' ').replace(/\s+/g, ' ').trim() || String(t || '');
const near1 = (a, b) => { if (a === b) return true; if (a.length < 7 || b.length < 7 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.length > b.length ? a.slice(i + 1) : a.slice(i + (a.length === b.length ? 1 : 0)), y = b.length > a.length ? b.slice(i + 1) : b.slice(i + (a.length === b.length ? 1 : 0)); return x === y; };
/* 이름: 성·이름 순서와 띄어쓰기를 안 따짐, 긴 이름은 한 글자 차이(shik·sik)까지 */
const rot = (s) => { const w = W(s); return w.length > 4 ? [w.join('')] : w.map((_, i) => w.slice(i).concat(w.slice(0, i)).join('')); };
const split = (a) => String(a || '').split(/\s*(?:[,;\/&×]|\bfeat\.?|\band\b)\s*/i).map((v) => v.trim()).filter((v) => K(v).length > 1 || CJK.test(v));
const whole = (a) => { const s = split(a); return s.length > 1 ? [String(a), ...s] : s; };
const sameWho = (a, b) => { const A = whole(a).flatMap(rot), B = whole(b).map(K); return A.some((x) => B.some((y) => near1(x, y))); };
/* 제목에서 뜻만: 연주자 이름·'리마스터'·'앨범' 같은 말을 빼고, 3집 = 3rd = III = Vol.3 = 세 번째 */
const ORD = { 첫: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 }, ROM = { ii: 2, iii: 3, iv: 4, vi: 6, vii: 7, viii: 8, ix: 9, xi: 11, xii: 12 }, ROM1 = { i: 1, v: 5, x: 10 };
const NOISE = new Set('the a an of and album albums ep single lp remaster remastered remastering deluxe edition version expanded anniversary special reissue mono stereo 앨범 리마스터 리마스터링 리마스터링앨범 정규 vinyl original jazz classics'.split(' ')), KIND = [[/\b(live|concert|unplugged)\b|라이브|콘서트|실황/, 'live'], [/\bbest\b|\bhits\b|베스트/, 'best'], [/\bremake\b|리메이크|\btribute\b|트리뷰트|\bcover\b/, 'cover'], [/instrument/, 'inst'], [/\bremix/, 'remix'], [/re-?performance/, 'reperf']];
const parse = (t, who) => { const full = N(t), kind = KIND.filter(([r]) => r.test(full)).map((k) => k[1]).join(); let s = ' ' + N(noBr(t)) + ' ';
  for (const w of who.map(N).sort((a, b) => b.length - a.length)) if (w.length > 1) s = CJK.test(w) ? s.split(w).join(' ') : s.replace(new RegExp('(?<![\\p{L}\\p{N}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'gu'), ' ');
  let vol = 0; const v = (n) => { vol = vol || +n; return ' '; };
  s = s.replace(/(?:제\s*)?(\d+)\s*집/g, (m, n) => v(n)).replace(/(첫|두|둘|세|셋|네|넷|다섯|여섯|일곱|여덟|아홉|열)\s*번\s*째/g, (m, n) => v(ORD[n])).replace(/(?<=\S\s)(둘|셋|넷)(?=\s*(?:$|[:\-(\[]))/g, (m, n) => v(ORD[n])).replace(/\bvol(?:ume)?\b\.?\s*(\d+)/g, (m, n) => v(n)).replace(/\b(\d+)(?:st|nd|rd|th)\b(?! anniversary)(?! century)/g, (m, n) => v(n));
  let w = W(s).filter((x) => !NOISE.has(x)); if (!vol && w.length < 4) { const l = w[w.length - 1]; const n = /^\d{1,2}$/.test(l) ? +l : ROM[l] || ROM1[l]; if (n) { vol = n; w = w.slice(0, -1); } }
  return { k: w.join(''), w, vol, kind }; };
const years = (t) => (String(t).match(/\b(?:19|20)\d\d\b(?!\s*(?:remaster|re-?issue|리마스터))/gi) || []);
/* 3 = 같은 음반, 2 = 거의 같음, 1 = 고르게 보여 줄 만함, 0 = 아님 (연주자가 맞는 것끼리만) */
const fitT = (ct, xt, who) => { const a = parse(ct, who), b = parse(xt, who), ya = years(ct), yb = years(xt), yBad = ya.length && yb.length && !ya.some((y) => yb.includes(y)), sig = (S) => [...S].filter((q) => /^\d+$/.test(q)).sort().join();
  if (K(ct) === K(xt)) return 3.5; if (a.vol && b.vol && a.vol !== b.vol) return 0; let r = 0;
  if (a.k && a.k === b.k && a.vol === b.vol) r = 3; else if (a.vol && a.vol === b.vol && (!a.k || !b.k) && (a.k + b.k).length < 40) r = 3;
  else if (a.k && b.k) { const m = CJK.test(b.k) ? 3 : 6, s = a.k.length < b.k.length ? a.k : b.k, l = s === a.k ? b.k : a.k, A = new Set(a.w), B = new Set(b.w), n = [...B].filter((q) => A.has(q)).length;
    if (s.length >= m && l.startsWith(s) && !(a.vol && !b.vol && s === b.k) && !/^(둘|셋|넷|\d|ii|iii|iv|two|three|part|pt)/.test(l.slice(s.length))) r = 2; else if (sig(A) === sig(B) && n >= 2 && n / B.size >= 0.8 && n / A.size >= 0.5) r = 2; else if (n && [...B].some((q) => A.has(q) && q.length > 2)) r = 1; }
  if (r > 1 && r < 3 && ((a.vol > 1 && !b.vol) || (b.k.startsWith(a.k) && a.k.length < b.k.length * 0.5))) r = 1; /* 꽃갈피 ≠ 꽃갈피 둘, 'Chopin'만 적힌 음반 ≠ 쇼팽 전주곡 */ if (r > 1 && (a.kind !== b.kind || yBad || (yb.length && !ya.length && /:/.test(xt)) /* 클래식은 같은 연주자가 여러 번 녹음: 해가 적혀 있으면 해까지 맞아야 */)) r = 1; return r; };
/* 클래식 제목: 작곡가는 성만, 작품번호 빼고 */
const surname = (t) => { const [h, ...r] = String(t || '').split(':'); if (!r.length || /[&\/;]/.test(h)) return t; return (W(h.split(',')[0]).pop() || h) + ': ' + r.join(':'); };
const plain = (t) => noBr(t).replace(/\b(bwv|lwv|hwv|twv|rv|kv?|op|hob|woo|nos?)\b\.?\s*[\d\-–.,/]+\w*/gi, ' ').replace(/\bin [a-h]([ -](flat|sharp))? (major|minor)\b/gi, ' ');
export function roonFinder(post) {
  const ask = async (q) => { const d = await Promise.race([post('/rl/search', { query: q }), new Promise((r, j) => setTimeout(() => j(new Error('time')), 12000))]); if (!d || (!d.candidates && d.ok === false)) throw new Error('roon'); return (d.candidates || []).map((c) => ({ c, q: c.via || q })); };
  const cut = (v) => v.replace(/\s+/g, ' ').trim().slice(0, 120);
  return async (x, en) => { const odd = /[^\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}\p{M}]/u.test(x.t + x.a) && en, /* 한국·일본·중국·대만·러시아 애플은 이름을 제 나라 글자로 줌 → 영어 이름을 받아 옴 */ y = odd ? await Promise.resolve(en()).catch(() => null) : null, F = [x, ...(y && y.t + y.a !== x.t + x.a ? [y] : [])], va = /^(various artists|여러 아티스트|various|ヴァリアス)/i.test((y || x).a);
    const who = [...new Set(F.flatMap((f) => whole(f.a)))], all = new Map(), done = new Set();
    const rate = (c) => { const by = String(c.subtitle || ''), ok = va ? /various/i.test(by) : F.some((f) => sameWho(f.a, by)) || who.some((w) => CJK.test(w) && K(w).length > 1 && K(c.title).startsWith(K(w))); if (!ok) return 0;
      return Math.max(0.5, ...F.map((f) => Math.max(fitT(c.title, f.t, who), fitT(plain(surname(c.title)), plain(surname(f.t)), who) - 0.2))); };
    const run = async (q) => { q = cut(q); if (!q || done.has(q)) return null; done.add(q); for (const v of await ask(q)) { const k = K(v.c.title) + '|' + K(v.c.subtitle); if (!all.has(k)) all.set(k, [rate(v.c), v, all.size]); } const b = [...all.values()].sort((m, n) => n[0] - m[0] || m[2] - n[2])[0]; return b && b[0] >= 1.7 ? b : null; };
    const f = F[F.length - 1], one = (a) => split(a)[0] || a, tl = noBr(f.t), roman = !CJK.test(f.t + f.a);
    /* 영어로 적힌 음반은 제목+연주자가 빠르고 정확, 한글·일본어가 섞이면 연주자부터. 형 12/25 '룬은 영어로 기본': 영어 이름 먼저, 한글은 못 찾았을 때만 (김현식 3집처럼 한글로만 나오는 음반이 있음) */
    const [h, ...r] = tl.split(':'), short = [r.length ? W(h).pop() || '' : '', ...(plain(r.length ? r.join(' ') : h).replace(/\b(for|and|the|from|of|in|no|a)\b/gi, ' ').match(/[\p{L}\p{N}'’]+/gu) || []).slice(0, 3)].join(' ');
    const Q = roman ? [tl + ' ' + one(f.a), short + ' ' + one(f.a), one(f.a), one(x.a)] : [one(f.a), tl + ' ' + one(f.a), one(x.a), noBr(x.t)]; if (va) Q.splice(0, 9, tl, noBr(x.t));
    for (const q of Q) { const b = await run(q); if (b) return { hit: b[1], near: [] }; }
    return { near: [...all.values()].filter((v) => v[0] > 0).sort((m, n) => n[0] - m[0] || m[2] - n[2]).slice(0, 5).map((v) => v[1]) }; };
}
