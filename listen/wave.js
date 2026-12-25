/* 음반 여행 (형 12/25, 처음 이름은 추천 물결): 취향 음반을 기울어진 격자로 펼치고, 하나 고르면 그 둘레 = 같은 사람 → 비슷한 → 이어지는 음악. 누를 때마다 물결처럼 퍼짐.
   여는 곳 = 앨범 창 Apple Music·Roon 칸의 단추(listen.js data-wave). 추천 자료는 애플, 재생은 들어온 칸(opt.from, 왼쪽 위에 늘 표시). 애플 요청은 음반 하나에 3~6번 — 늘리지 말 것(앨범 창 검색과 같은 열쇠를 씀) */

const U=(f)=>new URL(f,import.meta.url).href,F=(...a)=>(window.apRealFetch||fetch)(...a),t9=(s)=>(window.__i18n&&window.__i18n.t?window.__i18n.t(s):s);
const TH=-14.5*Math.PI/180,CS=Math.cos(TH),SN=Math.sin(TH),W=(ms)=>new Promise(r=>setTimeout(r,ms));
/* 나라 = am-shim 과 같은 규칙(로그인했으면 그 계정 나라). 화면 말이 그 나라 말이 아니면 영어 이름으로 */
const sf=()=>{let m=null;try{m=window.MusicKit&&window.MusicKit.getInstance()}catch(e){}const c=(m&&m.isAuthorized&&m.storefrontId)||(navigator.language||'').split('-')[1]||(/^ko/.test(navigator.language||'')?'kr':'us');return/^[a-z]{2}$/i.test(c)?c.toLowerCase():'us'};
const LN={kr:'ko',jp:'ja'},API=()=>'https://api.music.apple.com/v1/catalog/'+SF+'/',LQ=(u)=>{const n=LN[SF],l=window.__apLang?window.__apLang():'en';return n&&l!==n?u+(u.includes('?')?'&':'?')+'l='+EN():u};let SF='us';const EN=()=>SF==='us'||SF==='jp'?'en-US':'en-GB';/* 한국 등은 en-US가 없어 한글로 돌아옴 */
let TK=null;const tk=()=>TK||(TK=F(U('am-token.json')).then(r=>r.json()).then(j=>({headers:{Authorization:'Bearer '+j.token}})).catch(e=>{TK=null;throw e})),mem=new Map();
const get=(p)=>{const u=API()+LQ(p);if(!mem.has(u)){if(mem.size>60)mem.delete(mem.keys().next().value);mem.set(u,tk().then(H=>F(u,H).then(async r=>{if(r.status===429||r.status>=500){await W(900+Math.random()*900);r=await F(u,H)}return r})).then(r=>{if(!r.ok)throw r.status;return r.json()}).catch(()=>{mem.delete(u);return null}))}return mem.get(u)};
const nk=(s)=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').toLowerCase().replace(/[(\[].*?[)\]]/g,'').replace(/\s*-\s*(ep|single)$/,'').replace(/[^\p{L}\p{N}]/gu,'');
const mk=(x)=>{const a=x&&x.attributes;if(!a||!a.artwork||!a.artwork.url||a.isSingle||a.trackCount<3||/^(various artists|여러 아티스트|다수의 아티스트)/i.test(a.artistName||'')||/karaoke|노래방|tribute|\bBGM\b/i.test(a.name+a.artistName))return null;return{id:x.id,t:a.name.replace(/ - EP$/,''),a:a.artistName,y:(a.releaseDate||'').slice(0,4),g:(a.genreNames||[])[0]||'',gs:a.genreNames||[],img:a.artwork.url}};
const url=(al,px)=>al.img.replace(/\{w\}x\{h\}(bb)?/,px+'x'+px+'bb').replace(/\/\d+x\d+bb\./,'/'+px+'x'+px+'bb.');
const art=(x)=>x.img.replace(/\/[^\/]*$/,'');
const shuf=(A)=>{A=[...A];for(let i=A.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]]}return A};
const mixIn=(...L)=>{const o=[];for(let i=0;L.some(l=>i<l.length);i++)for(const l of L)if(i<l.length)o.push(l[i]);return o};

/* ---------- 추천 ---------- */
const uniq=(L)=>{const s=new Set();return L.filter(x=>{const k=nk(x.t)+nk(x.a).slice(0,6);return!s.has(k)&&s.add(k)})};
const views=(d)=>((d&&d.data&&d.data[0])||{}).views||{},vd=(v,k)=>(v[k]&&v[k].data)||[],aname=(d)=>((((d&&d.data)||[])[0]||{}).attributes||{}).name||'';
const people=(ids,q)=>ids.length?get('artists?ids='+ids.join(',')+q).then(d=>((d||{}).data||[]).map(a=>Object.assign({},a.views||{},{name:(a.attributes||{}).name||'',id:a.id,more:((((a.relationships||{}).albums||{}).data)||[]).map(mk).filter(Boolean)}))):Promise.resolve([]);
const ORC=/orchest|philharmoni|symphon|staatskapelle|gewandhaus|ensemble|choir|chor|필하모|오케스트라|교향악단|합창단|管弦|交響|楽団/i;   /* 악단은 음반이 수천 장이라 '그 사람의 음반'이 흐려짐 → 연주자·지휘자 먼저 */
const albumsOf=(v)=>{const s=new Set();return[...vd(v,'featured-albums'),...vd(v,'full-albums')].map(mk).filter(x=>x&&!s.has(nk(x.t))&&s.add(nk(x.t)))},by=(v,x)=>nk(x.a).includes(nk(v.name));
async function rings(al,put){ /* put(고리, 음반들) — 준비되는 대로 안쪽부터. 애플 요청은 모두 3번 */
  const d=await get('albums/'+al.id+'?include=artists&views=related-albums'),A=((d||{}).data||[])[0]||{},who=nk((A.attributes||{}).artistName),ar=((((A.relationships||{}).artists||{}).data)||[]).map(x=>x.id).slice(0,6);
  const base=mk(A);if(base){al.g=base.g;al.gs=base.gs;al.y=al.y||base.y}
  let vs=(await people(ar,'&views=featured-albums,full-albums,similar-artists')).sort((x,y)=>ORC.test(x.name)-ORC.test(y.name)||who.indexOf(nk(x.name))-who.indexOf(nk(y.name)));const solo=vs.filter(v=>!ORC.test(v.name));if(solo.length)vs=solo;vs=vs.slice(0,2);
  const mineOf=()=>uniq(mixIn(...vs.map(v=>[...albumsOf(v),...v.more].filter(x=>by(v,x)))).filter(x=>nk(x.t)!==nk(al.t)));let own=mineOf();
  if(own.length<8&&vs[0]){vs[0].more=await get('artists/'+vs[0].id+'/albums?limit=30').then(j=>((j&&j.data)||[]).map(mk).filter(Boolean));own=mineOf()}   /* 첫 칸이 모자랄 때만 한 번 더 */
  put(1,own);
  const sim=mixIn(...vs.map(v=>vd(v,'similar-artists').map(x=>x.id))).filter((x,i,L)=>L.indexOf(x)===i&&!ar.includes(x)).slice(0,12),sv=await people(sim,'&views=featured-albums,full-albums');
  put(2,[...vd(views(d),'related-albums').map(mk).filter(Boolean).map(x=>({x,lv:1,era:yr(x)})),...sv.flatMap(v=>cand(v,1))]);put(3,[])}

/* ---------- 애플 전체 (형 12/25 '불러온 곡에서만 한정짓지 말고 애플 전체로') ----------
   wave.json: Apple Music이 고른 장르·연도별 재생목록 600개에서 꺼낸 음반 약 7천 장 + Discovery (만드는 법 tools/wave). 미리 받아 둔 파일이라 눌러도 애플에 요청이 안 감.
   줄 = [id, 제목, 연주자, 연도(재발매가 아니라 목록의 연도), 장르번호, 표지 길, 들을 수 있는 나라(j.sf 순서의 비트)] */
let WV=null,NM={};const wv=()=>WV||(WV=F(U('wave.json?v=1')).then(r=>r.json()).catch(()=>{WV=null;return{sf:[],genres:{},al:[]}})),
wl=(j)=>{NM=j.genres;const b=j.sf.indexOf(SF),bits=(n)=>{let c=0;for(;n;n&=n-1)c++;return c},ok=b<0?(m)=>bits(m)>=j.sf.length-1:(m)=>m>>b&1;return j.al.filter(r=>ok(r[6])).map(([id,t,a,y,g,im])=>({id,t,a,y:String(y),py:1,gi:g,g,gs:[],img:'https://is1-ssl.mzstatic.com/image/thumb/'+im.replace('|p','')+'/{w}x{h}bb.'+(im.endsWith('|p')?'png':'jpg')}))};
const gid=(x)=>x.gi||(x.gs||[]).map(n=>NM[n]).find(k=>k&&k!=='34')||x.g||'',KIN={21:['20','1153'],20:['21'],14:['15','20'],15:['18','14'],18:['15'],51:['27','cn'],cn:['51'],fr:['14'],12:['19'],11:['2','19'],2:['11','21'],5:[],10:['6','20'],6:['10'],7:['20'],27:['51'],1153:['21']};

/* ---------- 네 방향 (형 12/25 '일부러 대각선 구도 잡은 게 방향에 따라 뭔가 해볼까'): 거리 = 얼마나 다른가, 방향 = 어떻게 다른가 ----------
   n 오른쪽 위 = 더 새로운 / o 왼쪽 아래 = 더 옛날 / s 왼쪽 위 = 비슷한 연주자 / x 오른쪽 아래 = 조금 낯선(다른 장르)
   격자가 14.5° 기울어 어떤 칸도 위·아래·옆에 정확히 걸리지 않음 → 화면 기준 사분면으로 모든 칸이 한 방향에 들어감 */
const NOW=new Date().getFullYear(),REI=/remaster|deluxe|best of|greatest|collect|anthology|essential|complete|expanded|edition|anniversary|compilation|\bhits\b|\bbox\b|very best|베스트|리마스터|전집/i;
const yr=(x)=>{if(x.py)return +x.y;const y=+x.y||0,t=(x.t.match(/\b(19[2-9]\d|20[0-2]\d)\b/g)||[]).map(Number);return Math.min(y||9999,...t)},isCl=(g)=>/클래식|classic|クラシック|古典|clásic|كلاسي/i.test(g||'');
const cand=(v,lv)=>{const L=albumsOf(v).filter(x=>by(v,x)),era=Math.min(9999,...L.map(yr));return L.map(x=>({x,lv,era,aid:v.id}))};
const DIR=(i,j)=>{const x=i*CS-j*SN,y=i*SN+j*CS;return x>0?(y<0?'n':'x'):(y<0?'s':'o')};
const NAME={1:'Same artist',n:'Newer albums',o:'Older albums',s:'Similar artists',x:'Something different'};
const mkS=(al,my)=>({al,my,y:yr(al)<9999?yr(al):1990,ids:new Set([al.id]),nm:new Set([sig(al),art(al)]),all:[],used:{},ext:{n:0,o:0,s:0,x:0},busy:{},pend:[],ready:false}),sig=(x)=>nk(x.t)+nk(x.a).slice(0,6);
const feed=(S,L)=>{for(const c of L)if(!S.ids.has(c.x.id)){S.ids.add(c.x.id);S.all.push(c)}};
const goal=(S,d,far)=>{const lo=Math.max(S.lo||1945,1930),hi=S.hi||NOW;return d==='n'?S.y+(hi-S.y)*Math.min(1,(far-1)/9):S.y-(S.y-lo)*Math.min(1,(far-1)/9)};   /* 목표 연도는 그 장르에 실제로 있는 범위 안 */
const far2=(S,c)=>{const g=gid(c.x);return g===S.g?0:(KIN[S.g]||[]).includes(g)?9:null};

const css=()=>{if(document.getElementById('wv-css'))return;const s=document.createElement('style');s.id='wv-css';s.textContent=`#wv{position:fixed;inset:0;z-index:50;background:#fff;color:#000;font-family:inherit;outline:0;overflow:hidden;overscroll-behavior:none;animation:wvin .28s ease-out}@keyframes wvin{from{opacity:0}}#wv *{box-sizing:border-box}#wv .wv-n *{margin:0;font-style:normal}#wv .wv-v,#wv .wv-w{direction:ltr}#wv [hidden]{display:none}
#wv .wv-x{all:unset;box-sizing:border-box;position:absolute;z-index:6;top:calc(12px + max(var(--sat,0px),env(safe-area-inset-top)));right:max(14px,env(safe-area-inset-right));width:42px;height:42px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.28);display:grid;place-items:center;cursor:pointer}#wv .wv-x svg{width:20px;height:20px;fill:none;stroke:#000;stroke-width:1.8;stroke-linecap:round}#wv .wv-x:focus-visible,#wv .wv-b button:focus-visible{outline:2px solid #000;outline-offset:2px}
#wv .wv-s{position:absolute;z-index:6;top:calc(16px + max(var(--sat,0px),env(safe-area-inset-top)));left:max(14px,env(safe-area-inset-left));padding:9px 13px;border-radius:5px;background:#fff;color:#000;font-size:15px;font-weight:650;line-height:1.1;box-shadow:0 2px 10px rgba(0,0,0,.28);pointer-events:none}
#wv .wv-v{position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}#wv .wv-v.dg{cursor:grabbing}
#wv .wv-w{position:absolute;left:50%;top:50%;width:0;height:0;will-change:transform}
#wv .wv-t{position:absolute;padding:0;border:0;background:#ededed;overflow:hidden;cursor:pointer;border-radius:2px;transition:transform .55s cubic-bezier(.2,.7,.2,1),box-shadow .55s}
#wv .wv-t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
#wv .wv-t.f{z-index:3;transform:scale(1.13);box-shadow:0 10px 26px rgba(0,0,0,.34)}
#wv .wv-t:focus-visible{outline:2px solid #000;outline-offset:2px}
#wv .wv-t::after{content:'';position:absolute;inset:0;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);pointer-events:none}


#wv .wv-dl{position:absolute;z-index:5;padding:6px 10px;border-radius:4px;background:#fff;color:#000;font-size:13px;font-weight:600;line-height:1.2;box-shadow:0 2px 10px rgba(0,0,0,.28);opacity:0;transition:opacity .22s;pointer-events:none}#wv .wv-dl.on{opacity:1}
#wv .wv-dl.n,#wv .wv-dl.s{top:calc(14px + max(var(--sat,0px),env(safe-area-inset-top)))}#wv .wv-dl.n,#wv .wv-dl.x{right:14px}#wv .wv-dl.n{right:68px}#wv .wv-dl.s{top:calc(62px + max(var(--sat,0px),env(safe-area-inset-top)))}#wv .wv-dl.s,#wv .wv-dl.o{left:14px}#wv .wv-dl.o,#wv .wv-dl.x{bottom:calc(var(--bh,92px) + 14px)}
#wv .wv-b{position:absolute;left:0;right:0;bottom:0;padding:16px max(22px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left));background:#fff;display:flex;gap:16px;align-items:center;min-height:78px}
#wv .wv-n{flex:1;min-width:0}#wv .wv-n b{display:block;font-size:17px;font-weight:650;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#wv .wv-n span{display:block;font-size:13px;line-height:1.45;opacity:.62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#wv .wv-b button{font:600 13px/1 Pretendard,sans-serif;color:#000;background:none;border:1px solid rgba(0,0,0,.28);border-radius:5px;padding:9px 13px;cursor:pointer;white-space:nowrap}#wv .wv-b .k{background:#000!important;color:#fff!important;border-color:#000!important}#wv .wv-b button:disabled{opacity:.3;cursor:default}
/* 폰 가로: 낮은 화면이라 띠를 얇게 */@media(max-height:480px){#wv .wv-b{min-height:0;padding-top:9px;padding-bottom:max(9px,env(safe-area-inset-bottom))}}@media(max-width:640px){#wv .wv-b{flex-wrap:wrap;gap:10px}#wv .wv-n{flex:1 0 100%}#wv .wv-b button{flex:1}}
@media(prefers-reduced-motion:reduce){#wv .wv-t{transition:none}}`;document.head.append(s)};

/* ---------- 화면 (앱 위에 덮임. 듣던 음악은 그대로, 뒤의 기기 그리기만 쉼) ---------- */
export function openWave(opt){
if(document.getElementById('wv'))return;SF=sf();css();const R=document.createElement('div'),off1=new AbortController();R.id='wv';R.setAttribute('role','dialog');R.setAttribute('aria-modal','true');R.setAttribute('aria-label','Album Journey');R.tabIndex=-1;
R.innerHTML='<div class="wv-v" data-i="v"><div class="wv-w" data-i="w"></div></div><div class="wv-s" data-i="from"></div><button type="button" class="wv-x" data-i="x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="wv-b" data-i="b"><div class="wv-n" data-i="n"><b></b><span></span></div><button type="button" class="k" data-i="play" disabled>Play</button><button type="button" data-i="back" disabled>Previous</button><button type="button" data-i="mix">Shuffle</button></div>';
const $=(i)=>R.querySelector('[data-i="'+i+'"]'),V=$('v'),Wd=$('w'),was=document.activeElement;$('from').textContent=opt.from||'Apple Music';document.body.append(R);window.__wvOpen=1;R.focus({preventScroll:true});
const close=()=>{run++;pan++;off1.abort();ro.disconnect();clearTimeout(lt);R.remove();window.__wvOpen=0;delete window.__wv;try{was&&was.focus({preventScroll:true})}catch(e){}};
function take(S,d,far){let best=null,bc=1e9;for(const c of S.all){const k=sig(c.x);if(c.no||(c.only&&c.only!==d)||S.nm.has(k)||S.nm.has(art(c.x)))continue;const y=yr(c.x);let q=(S.used[nk(c.x.a)]||0)*7+(d==='n'||d==='o'?(S.used['y'+y]||0)*1.1:0)+Math.random()*3;
    if(d==='n'){if(y<S.y+2||y>NOW||(!c.x.py&&REI.test(c.x.t))||(!isCl(c.x.g)&&c.era<S.y-8))continue;const f2=far2(S,c);if(f2===null)continue;q+=Math.abs(y-goal(S,d,far))+f2}
    else if(d==='o'){if(y>S.y-2)continue;const f2=far2(S,c);if(f2===null)continue;q+=Math.abs(y-goal(S,d,far))+f2}
    else if(d==='s'){if(c.lv===3&&(gid(c.x)!==S.g||Math.abs(y-S.y)>12))continue;q+=(c.lv-1)*12+Math.min(20,Math.abs(y-S.y))*.25+(gid(c.x)!==S.g?6:0)}
    else q+=(S.used['g'+gid(c.x)]||0)*4+(c.lv===1?9:0)+(gid(c.x)===S.g?26:0)+Math.min(24,Math.abs(y-S.y))*.35;
    if(q<bc){bc=q;best=c}}
  if(best){best.no=1;S.nm.add(sig(best.x));S.nm.add(art(best.x));const a=nk(best.x.a);S.used[a]=(S.used[a]||0)+1;best.d=d;for(const k of['y'+yr(best.x),...(d==='x'?['g'+gid(best.x)]:[])])S.used[k]=(S.used[k]||0)+1}
  if(!best||bc>14)extend(S,d);return best&&best.x}
/* '비슷한 연주자' 쪽으로 계속 밀 때만 애플에 2번 더 물어봄(최대 3회). 나머지 방향은 파일에서 */
async function extend(S,d){if(!S.ready||d!=='s'||S.busy.s||S.ext.s>=3)return;S.busy.s=1;S.ext.s++;const ids=[...new Set(S.all.filter(c=>c.aid&&!c.ex).sort((a,b)=>(b.d==='s')-(a.d==='s')).map(c=>c.aid))].slice(0,4);for(const c of S.all)if(ids.includes(c.aid))c.ex=1;
  const vs=await people(ids,'&views=similar-artists'),have=new Set(S.all.map(c=>c.aid)),nx=[...new Set(mixIn(...vs.map(v=>vd(v,'similar-artists').map(x=>x.id))))].filter(i=>!have.has(i)).slice(0,12);feed(S,(await people(nx,'&views=featured-albums,full-albums')).flatMap(v=>cand(v,2)));S.busy.s=0;if(S.my!==run)return;const P=S.pend;S.pend=[];for(const c of P)if(!c.al||c.want===S.my){c.want=0;give(S,c,c.al?dist(c,cur)*30:0,1)}}
function give(S,c,wait,last){if(!cur)return;const i=c.i-cur.i,j=c.j-cur.j,far=Math.max(Math.abs(i),Math.abs(j));let d=DIR(i,j),x=take(S,d,far);if(!x&&!last&&S.busy[d]){c.want=S.my;S.pend.push(c);return}
  if(!x)for(const e of['s','x'])if(e!==d&&(x=take(S,e,far))){d=e;break}if(x)put(c,x,wait,d);else if(!c.al)put(c,nextPool(),wait)}

/* ---------- 처음 펼칠 음반: 내 앨범·최근 들은 음반 → 없으면 고른 명반 ---------- */
let pool=[];
let WL=[];
async function seeds(){let L=[];try{const m=JSON.parse(localStorage.getItem('apMyAlbums')||'[]');(Array.isArray(m)?m:m.albums||m.list||Object.values(m)).forEach(x=>x&&(x.title||x.t)&&L.push([x.title||x.t,x.artist||x.a||'']))}catch(e){}
  try{JSON.parse(localStorage.getItem('apPlayed')||'[]').slice(0,40).forEach(x=>L.push([x.t,x.a]))}catch(e){}
  const P=await F(U('picks.json')).then(r=>r.json()).catch(()=>({pop:[],cls:[]})),base=[...P.pop,...P.cls].flatMap(e=>e.al).map(x=>({id:x.id,t:x.t,a:x.a,y:x.y,img:x.img}));let mine=[];
  /* 취향 음반은 한 번 찾은 것을 이 기기에 기억(apWvSeed), 새로 찾는 건 한 번 열 때 6장까지 */
  let mem0={};try{mem0=JSON.parse(localStorage.getItem('apWvSeed'+SF)||'{}')}catch(e){}const lim=(p,ms)=>Promise.race([p,W(ms)]),LK=shuf(L).slice(0,40),miss=[];for(const [t,a] of LK){const h=mem0[t+'|'+a];if(h)mine.push(h);else if(h!==0)miss.push([t,a])}
  await lim(Promise.all([wv().then(j=>{WL=wl(j)}),...miss.slice(0,6).map(([t,a])=>get('search?types=albums&limit=1&term='+encodeURIComponent((t+' '+a).slice(0,100))).then(r=>{if(!r)return;const x=mk((((r.results||{}).albums)||{data:[]}).data[0]);mem0[t+'|'+a]=x||0;if(x)mine.push(x)}))]),1800);
  try{localStorage.setItem('apWvSeed'+SF,JSON.stringify(Object.fromEntries(Object.entries(mem0).slice(-120))))}catch(e){}
  const av=new Set(WL.map(x=>x.id)),bs=SF==='kr'?base:base.filter(x=>av.has(x.id));mine=uniq(mine);const gs=[...new Set(mine.map(gid))],like=shuf(WL.filter(x=>gs.includes(x.gi))).slice(0,120),any=shuf(WL).slice(0,240);
  pool=uniq(mine.length?mixIn(shuf(mine),like,shuf(bs).slice(0,60),any):mixIn(shuf(bs),any));}

/* ---------- 격자 ---------- */
let P=150,T=136,px=0,py=0,cur=null,foc=null,ST=null,trail=[],run=0,pi=0;const cells=new Map(),key=(i,j)=>i+','+j;
const size=()=>{const m=innerWidth<641?innerWidth/3.55:Math.max(118,Math.min(innerWidth/7.4,innerHeight/5.2,230));P=Math.round(m);T=Math.round(m*.905)};
const nextPool=()=>{const used=new Set([...cells.values()].map(c=>c.al&&c.al.id));for(let n=0;n<pool.length;n++){const x=pool[pi++%pool.length];if(!used.has(x.id))return x}return pool[pi++%pool.length]};
const place=(c)=>{Object.assign(c.el.style,{left:c.i*P-T/2+'px',top:c.j*P-T/2+'px',width:T+'px',height:T+'px'})};
const off=()=>(innerWidth<641?-64:-39);
function draw(){Wd.style.transform=`translate(${px}px,${py+off()}px) rotate(${TH}rad)`;const cx=-(px*CS+py*SN)/P,cy=-(-px*SN+py*CS)/P,hw=innerWidth/2+P*1.9,hh=innerHeight/2+P*1.9,n=Math.ceil(Math.hypot(hw,hh)/P),want=new Set();
  for(let j=Math.floor(cy)-n;j<=cy+n;j++)for(let i=Math.floor(cx)-n;i<=cx+n;i++){const x=(i*CS-j*SN)*P+px,y=(i*SN+j*CS)*P+py;if(Math.abs(x)<hw&&Math.abs(y)<hh){want.add(key(i,j));if(!cells.has(key(i,j)))add(i,j)}}
  if(cells.size>want.size+80)for(const[k,c]of cells)if(!want.has(k)&&c!==cur&&c!==foc){c.el.remove();cells.delete(k)}}
function add(i,j){const el=document.createElement('button');el.className='wv-t';el.type='button';const c={i,j,el,al:null,r:9};el.__c=c;el.append(document.createElement('i'));cells.set(key(i,j),c);place(c);Wd.append(el);if(ST&&ST.ready&&ST.my===run&&cur)give(ST,c,0);else if(pool.length)put(c,nextPool(),0);return c}
function put(c,al,wait,r=9){c.al=al;c.r=r;if(c===foc)tell();c.el.title=al.t+' — '+al.a;c.el.setAttribute('aria-label',al.t+', '+al.a);const my=c.tok=(c.tok||0)+1,im=new Image();im.decoding='async';im.alt='';im.src=url(al,T*devicePixelRatio>330?600:400);
  const go=()=>{if(c.tok!==my)return;c.el.dataset.r=r;c.el.insertBefore(im,c.el.lastChild);if(!wait){im.animate([{opacity:0},{opacity:1}],{duration:350});clean();return}
    im.animate([{opacity:0,transform:'scale(1.18)'},{opacity:1,transform:'scale(1)'}],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=clean;if(c!==cur&&c!==foc)bob(c.el,.9,560)},clean=()=>{for(const o of[...c.el.querySelectorAll('img')])if(o!==im&&o.compareDocumentPosition(im)&4)o.remove()};
  Promise.all([im.decode().then(()=>1,()=>im.naturalWidth>0),W(wait)]).then(([ok])=>{if(c.tok!==my)return;if(ok)go();else{const x=nextPool();if(x)put(c,x,1,9)}})}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,bob=(el,s,ms,delay=0)=>still||el.animate([{transform:'scale(1)'},{transform:`scale(${s})`,offset:.38},{transform:'scale(1)'}],{duration:ms,delay,easing:'cubic-bezier(.35,0,.25,1)'});
const dist=(c,o)=>Math.max(Math.abs(c.i-o.i),Math.abs(c.j-o.j)),say=(al,s)=>{$('n').firstChild.textContent=al?al.t:t9('New music, starting from one album');$('n').lastChild.textContent=al?[al.a,yr(al)<9999?yr(al):'',s].filter(Boolean).join(' · '):t9('Drag to look around, tap to spread')};
const tell=()=>say(foc&&foc.al,foc&&foc!==cur&&cur&&NAME[foc.r]&&t9(NAME[foc.r])||''),focus=(c)=>{if(!c||!c.al||c===foc)return;if(foc)foc.el.classList.remove('f');foc=c;c.el.classList.add('f');if(!pb)$('play').disabled=false;tell()};
const at=(x,y)=>{const u=-(x*CS+y*SN)/P,v=-(-x*SN+y*CS)/P,k=(i,j)=>cells.get(key(i,j));return k(Math.round(u),Math.round(v))||add(Math.round(u),Math.round(v))};
const snap=(vx=0,vy=0)=>{const sp=Math.hypot(vx,vy),far=Math.min(sp*230,P*4.5),x=px+(sp?vx/sp*far:0),y=py+(sp?vy/sp*far:0),c=at(x,y),x1=-(c.i*CS-c.j*SN)*P,y1=-(c.i*SN+c.j*CS)*P,d=Math.hypot(x1-px,y1-py);focus(c);way();clearTimeout(lt);lt=setTimeout(()=>show(''),1100);moveTo(c,Math.max(240,Math.min(900,sp>.05?3*d/sp:320)))};   /* 손 뗄 때 빠르기 그대로 이어서 가장 가까운 음반에 멈춤 */
let pan=0;function moveTo(c,ms=620){const x0=px,y0=py,x1=-(c.i*CS-c.j*SN)*P,y1=-(c.i*SN+c.j*CS)*P,t0=performance.now(),my=++pan;const f=(t)=>{if(my!==pan)return;const u=Math.min(1,(t-t0)/ms),e=1-(1-u)**3;px=x0+(x1-x0)*e;py=y0+(y1-y0)*e;draw();if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function pick(c,back){if(!c||!c.al)return;if(!back&&cur&&cur.al&&cur!==c)trail.push(cur.al);$('back').disabled=!trail.length;cur=c;focus(c);c.el.dataset.r=0;c.r=0;const al=c.al,my=++run;tell();moveTo(c);
  for(const o of cells.values()){const d=dist(c,o);if(d&&d<9)bob(o.el,1-.075/d**.7,520,d*85)}   /* 누르는 순간 물결이 먼저 지나감 */
  const S=ST=mkS(al,my),t0=performance.now(),hyp=(o)=>Math.hypot(o.i-c.i,o.j-c.j),ring=(r)=>{const L=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r)L.push(cells.get(key(c.i+i,c.j+j))||add(c.i+i,c.j+j));return L.sort((a,b)=>hyp(a)-hyp(b))},left=(r)=>Math.max(0,r*150-(performance.now()-t0));let lack=[];
  rings(al,(r,L)=>{if(my!==run)return;
    if(r===1){const own=[];for(const x of L){const k=sig(x);if(S.nm.has(k)||S.nm.has(art(x)))continue;S.nm.add(k);S.nm.add(art(x));S.ids.add(x.id);own.push(x)}ring(1).forEach((o,n)=>own[n]?put(o,own[n],left(1)+hyp(o)*70,1):lack.push(o))}
    else{if(r===2){S.g=gid(al);{const Y=WL.filter(x=>x.gi===S.g).map(x=>+x.y).sort((a,b)=>a-b);if(Y.length>20){S.lo=Math.min(S.y-3,Y[Math.floor(Y.length*.02)]);S.hi=Math.max(S.y,Y[Math.floor(Y.length*.98)])}}feed(S,WL.map(x=>({x,lv:3,era:+x.y})))}feed(S,L);S.y=yr(al)<9999?yr(al):S.y;if(r===2){for(const o of lack){const x=take(S,'s',1);if(x)put(o,x,60,'s')}for(const o of ring(2))give(S,o,left(2)+hyp(o)*70)}
      else{S.ready=true;ring(3);for(const o of[...cells.values()].filter(o=>dist(o,c)>2||(dist(o,c)===2&&o.r===9)).sort((a,b)=>hyp(a)-hyp(b)))give(S,o,left(3)+hyp(o)*75);hint()}}}).catch((e)=>console.warn('wave',e));}
/* 방향 글자: 미는 동안 그쪽 구석에만. 처음 퍼졌을 때 한 번은 네 구석 모두 */
const lab={};for(const d of'nosx'){const e=lab[d]=document.createElement('div');e.className='wv-dl '+d;e.textContent=NAME[d];V.append(e)}
let hinted=false,lt=0;const show=(D,ms)=>{for(const d in lab)lab[d].classList.toggle('on',D.includes(d));clearTimeout(lt);if(ms)lt=setTimeout(()=>show(''),ms)},hint=()=>{if(!hinted){hinted=true;show('nosx',3200)}};
const way=()=>{if(!cur||!foc||foc===cur)return show('');show(DIR(foc.i-cur.i,foc.j-cur.j))};
/* ---------- 손 ---------- */
let dn=null;V.addEventListener('pointerdown',(e)=>{if(e.button)return;pan++;dn={x:e.clientX,y:e.clientY,px,py,m:0,c:(e.target.closest('.wv-t')||{}).__c,vx:0,vy:0,t:e.timeStamp,lx:e.clientX,ly:e.clientY};V.setPointerCapture(e.pointerId)});
V.addEventListener('pointermove',(e)=>{if(!dn){const c=(e.target.closest&&e.target.closest('.wv-t')||{}).__c;if(e.pointerType==='mouse'){if(c&&c.al)say(c.al,c!==cur&&cur&&NAME[c.r]&&t9(NAME[c.r])||'');else tell()}return}const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(!dn.m&&Math.hypot(dx,dy)<6)return;dn.m=1;V.classList.add('dg');const dt=Math.max(1,e.timeStamp-dn.t);dn.vx=.6*dn.vx+.4*(e.clientX-dn.lx)/dt;dn.vy=.6*dn.vy+.4*(e.clientY-dn.ly)/dt;dn.t=e.timeStamp;dn.lx=e.clientX;dn.ly=e.clientY;px=dn.px+dx;py=dn.py+dy;draw();focus(at(px,py));way()});V.addEventListener('pointerleave',()=>{if(!dn)tell()});const tap=(c)=>{if(c!==cur)pick(c);else if(c===foc)play();else{focus(c);moveTo(c)}};
const up=(e)=>{if(!dn)return;const d=dn;dn=null;V.classList.remove('dg');if(!d.m){if(e.type==='pointerup'&&d.c)tap(d.c);else snap();return}const idle=e.timeStamp-d.t>80;snap(idle?0:d.vx,idle?0:d.vy)};V.addEventListener('pointerup',up);V.addEventListener('pointercancel',up);
V.addEventListener('wheel',(e)=>{e.preventDefault();pan++;px-=e.deltaX;py-=e.deltaY;draw();focus(at(px,py));way();clearTimeout(V.__w);V.__w=setTimeout(()=>{if(!dn)snap()},170)},{passive:false});
/* 열려 있는 동안 자판은 이 화면만 받음(뒤의 기기가 스페이스·화살표에 움직이지 않게). Esc = 이 화면만 닫기 */
addEventListener('keydown',(e)=>{if(document.querySelector('#pkbox.on'))return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close();return}const c=e.target&&e.target.__c;if((e.key==='Enter'||e.key===' ')&&c){e.preventDefault();tap(c)}},{capture:true,signal:off1.signal});
/* Roon은 찾는 데 1초쯤 걸려 단추에 표시. en = 영어 이름(애플에 1번, Roon에서 못 찾은 한글·일본어 이름일 때만) */
let pb=0;const play=async()=>{const c=foc||cur,b=$('play');if(!c||!c.al||pb)return;pb=1;const al=c.al;b.disabled=true;const tm=setTimeout(()=>{b.textContent=t9('Loading…')},250);try{await opt.play({id:al.id,t:al.t,a:al.a,cover:url(al,600)},()=>tk().then(H=>F(API()+'albums/'+al.id+'?l='+EN(),H)).then(r=>r.json()).then(j=>mk(j.data[0])).catch(()=>null))}finally{clearTimeout(tm);pb=0;b.textContent=t9('Play');b.disabled=!foc}};$('play').onclick=play;$('x').onclick=close;
$('back').onclick=()=>{const al=trail.pop();if(!al)return;const c=cur;put(c,al,1,0);pick(c,true)};
$('mix').onclick=()=>{run++;if(foc)foc.el.classList.remove('f');foc=cur=ST=null;show('');trail=[];$('back').disabled=true;$('play').disabled=true;pool=shuf(pool);pi=0;say();const o={i:Math.round(-(px*CS+py*SN)/P),j:Math.round(-(-px*SN+py*CS)/P)};for(const c of cells.values())c.al=null;for(const c of cells.values())put(c,nextPool(),dist(c,o)*90)};
addEventListener('resize',()=>{size();for(const c of cells.values())place(c);if(foc)moveTo(foc,1);else draw()},{signal:off1.signal});
window.__wv={ST:()=>ST,yr,DIR,try:async(id)=>{const x=mk((await get('albums/'+id)).data[0]),c=at(px,py);put(c,x,0,0);cur=null;pick(c)},pick:(i,j)=>pick(cells.get(key(i,j))),cells,cur:()=>cur,foc:()=>foc,mid:()=>{const c=foc,r=c.el.getBoundingClientRect();return[Math.round(r.x+r.width/2-innerWidth/2),Math.round(r.y+r.height/2-innerHeight/2-off())]}};
const ro=new ResizeObserver(()=>R.style.setProperty('--bh',$('b').offsetHeight+'px'));ro.observe($('b'));size();say();seeds().then(()=>{if(R.isConnected)draw()});
addEventListener('apswap',close,{signal:off1.signal}); /* 앨범을 제자리에서 바꾸면 닫음 (형 12/25) */return close}
