{
/* ───────── 규칙 엔진: 같은 씨앗(seed) + 같은 수순이면 항상 같은 결과 ───────── */
const SHAPES=[['1',3],['11',4],['1/1',4],['111',4],['1/1/1',4],['1111',3],['1/1/1/1',3],['11111',1],['1/1/1/1/1',1],['11/11',5],['111/111',2],['11/11/11',2],['111/111/111',1],
['10/11',3],['01/11',3],['11/10',3],['11/01',3],['100/111',2],['001/111',2],['111/100',2],['111/001',2],['10/10/11',2],['01/01/11',2],['11/10/10',2],['11/01/01',2],
['010/111',2],['111/010',2],['10/11/10',2],['01/11/01',2],['110/011',1],['011/110',1],['10/11/01',1],['01/11/10',1],['100/100/111',1],['001/001/111',1],['111/100/100',1],['111/001/001',1]]
 .map(([s,w])=>{const r=s.split('/'),c=[];r.forEach((l,y)=>[...l].forEach((v,x)=>v==='1'&&c.push([y,x])));return{c,w,h:r.length,wd:r[0].length}});
const WSUM=SHAPES.reduce((a,s)=>a+s.w,0);
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* v3: 모양 종류를 먼저 뽑고(한 묶음에 같은 종류는 한 번만) 방향은 똑같은 확률로 뽑음. [첫 번호, 방향 수, 비중] */
const FAM=[[0,1,2],[1,2,4],[3,2,5],[5,2,3],[7,2,2],[9,1,5],[10,2,4],[12,1,2],[13,4,5],[17,8,5],[25,4,5],[29,4,5],[33,4,2]];
/* v10 혼자 하기: 1,000점마다 한 단계. 단계가 오를수록 작은 조각은 줄고 큰 조각과 꺾인 조각이 늘어남 */
const CLEAR=500,STEP=1000,TOP=10,stageOf=S=>1+Math.floor(S.score/STEP),hardOf=S=>Math.min(1,(stageOf(S)-1)/(TOP-1));
const PUSH=[-.9,-.8,-.5,.3,2.5,-.3,.6,3,-.5,.3,.3,1.6,2.5];
function deal(seed,k,v,h=0){const r=rng(seed^Math.imul(k+1,0x9E3779B1)),left=h?FAM.map((f,i)=>[f[0],f[1],f[2]*(1+PUSH[i]*h)]):[...FAM];return[0,1,2].map(()=>{let i=0;
  if(v>2){let n=r()*left.reduce((a,f)=>a+f[2],0),j=0;while((n-=left[j][2])>=0&&j<left.length-1)j++;const f=left.splice(j,1)[0];i=f[0]+Math.floor(r()*f[1])}
  else{let n=r()*WSUM;while((n-=SHAPES[i].w)>=0)i++}
  const col=1+Math.floor(r()*5);return{s:i,v:SHAPES[i].c.map(()=>{const q=r();return col+(v>6?0:q<.1?10:q<.2?20:0)})}})}
/* v1: 판을 비우면 +300 (옛 기록용), v2: 판을 비우면 전체 점수 1.5배 */
/* v7~9: 하트와 번개가 없는 규칙. v7 혼자 하기, v8 v7 기록과의 대결, v9 1:1 대결과 모험. v4~6은 옛 기록을 다시 계산할 때만 씀 */
const newGame=(seed,v=9)=>({v,lv:1,goal:5,seed,k:0,tray:deal(seed,0,v),b:Array(64).fill(0),score:0,streak:0,btn:0,flw:0,lines:0,moves:[],fx:[]});
/* ───────── 모험: 단계마다 판 모양과 모을 개수가 정해져 있음 ───────── */
const LAST=100,PAT=['c0c0000000000303','0018187e7e181800','e7818100008181e7','183c7e1818180000','4444440000222222','00000000a5bd7e7e','80c0e0f000000000','667e7e3c18000000','00666600423c0000','a500a50000a500a5','0018244242241800','0042241818244200','00000000eebbdd77','81c37e5a7e3c0000','cc66330000cc6633'];
/* 단계 목표: 지울 줄 수 */
/* 30단계까지는 단계마다 .6줄씩, 그 뒤로는 천천히 .15줄씩 늘어남 (한 판이 너무 길어지지 않게) */
const NEED0=4,NEEDK=.6,needOf=L=>NEED0+(Math.min(L,30)-1)*NEEDK+Math.max(0,L-30)*.15;
/* 매주 월요일에 새 지도: 주 번호로 판 모양, 뒤집기, 색, 길이 바뀌고 모두에게 같은 지도가 나옴 */
/* up: 모든 단계를 모두 깬 주마다 1씩 쌓이는 난이도. 모든 단계에서 지울 줄이 그만큼 늘어남 */
function level(L,w=week(),up=0){
  const r=rng(L*7919+w*104729+13),i=(L-1)%PAT.length,lap=Math.floor((L-1)/PAT.length),flip=(lap&1)!==(w>>1&1),mir=(w^lap>>1)&1,hx=PAT[Math.floor(i/3)*3+(i+w+lap)%3].match(/../g).map(h=>parseInt(h,16));if(flip)hx.reverse();
  const need=[Math.round(needOf(L))+(L%5?0:2)+Math.min(up,20)],c1=1+(L+w)%5,c2=1+(L+w+2)%5,b=[];
  hx.forEach((h,y)=>{for(let x=0;x<8;x++){let v=0;if(h>>(mir?x:7-x)&1){v=(y+(flip?x:0))%4<2?c1:c2}b.push(v)}});
  return{need,b}}
/* 되도록 셋 중 둘, 적어도 하나는 놓을 수 있게 */
function advDeal(S){let t;S.k++;if(S.moves.length){const w=guide(S,Math.random);if(w)return dress(w,Math.random,9)}for(let i=0;i<30;i++){t=deal(Math.floor(Math.random()*2**32)|0,S.k,9);if(t.filter(p=>canFit(S.b,p)).length>(i<20?1:0))break}return t}
function advNew(L,up=0){const l=level(L,week(),up),S=newGame(1);S.b=l.b;S.adv={L,w:week(),need:l.need,all:[...l.need],cont:false};S.tray=advDeal(S);return S}
/* 이어하기: 작은 블록 3개 */
function advSmall(S){const ok=[0,1,2,3,4].filter(i=>canFit(S.b,{s:i}));return[0,1,2].map(i=>{const k=i?ok[Math.floor(Math.random()*ok.length)]:ok[Math.min(1,ok.length-1)];return{s:k,v:SHAPES[k].c.map(()=>1+Math.floor(Math.random()*5))}})}
/* ───────── 판을 다 비우는 순서: 스택이 쌓이면, 잘 놓았을 때 판이 모두 비는 조각을 차례로 준다 ─────────
   가로줄과 세로줄을 함께 지울 때는 마지막 조각이 모든 줄을 한꺼번에 완성해야 겹친 칸이 다시 비지 않는다.
   그래서 마지막 조각을 먼저 정하고, 나머지 빈칸을 다른 조각으로 딱 맞게 채운다. 판은 줄마다 8비트 수로 다룬다 */
const BITS=Array.from({length:256},(_,m)=>{let n=0;for(;m;m&=m-1)n++;return n}),RUN=[];
for(let n=1;n<6;n++)for(let a=0;a+n<9;a++)RUN.push((1<<n)-1<<a);
const MASK=SHAPES.map(s=>{const m=Array(s.h).fill(0);for(const[a,c]of s.c)m[a]|=1<<c;return m}),FST=SHAPES.map(s=>s.c[0][1]),FAMOF=SHAPES.map((_,i)=>FAM.findIndex(f=>i>=f[0]&&i<f[0]+f[1]));
const rowsOf=b=>Array.from({length:8},(_,y)=>{let m=0;for(let x=0;x<8;x++)if(b[y*8+x])m|=1<<x;return m}),count=b=>b.reduce((n,v)=>n+(v?1:0),0);
function drop(w,i,y,x){const t=[...w];MASK[i].forEach((m,a)=>t[y+a]|=m<<x);let C=255;for(const m of t)C&=m;return t.map(m=>m===255?0:m&~C)}
/* 채워진 칸을 모두 덮으면서 한 번에 지울 수 있는 줄 고르기: [빈칸 수, 가로줄, 세로줄] */
function covers(w){
  const o=[],add=(R,C)=>{let n=0;for(let y=0;y<8;y++)n+=BITS[(R>>y&1?255:C)&~w[y]];o.push([n,R,C])};let R=0,A=0;w.forEach((m,y)=>{if(m)R|=1<<y;A|=m});if(!A)return[[0,0,0]];add(R,0);add(0,A);
  for(const r of RUN){let C=0;for(let y=0;y<8;y++)if(!(r>>y&1))C|=w[y];if(!C)continue;const lo=31-Math.clz32(C&-C),hi=31-Math.clz32(C);C=(2<<hi)-(1<<lo);const a=BITS[r],c=BITS[C];if(a<4&&c<4||a===1&&c<6||c===1&&a<6)add(r,C)}
  return o.sort((p,q)=>p[0]-q[0]||p[1]-q[1])}
/* covers의 가장 작은 빈칸 수만 빠르게 */
function toGo(w){let R=0,A=0,f=0;for(let y=0;y<8;y++){const m=w[y];if(m)R|=1<<y;A|=m;f+=BITS[m]}if(!A)return 0;let best=Math.min(BITS[R],BITS[A])*8-f;
  for(const r of RUN){let C=0,g=0;for(let y=0;y<8;y++)if(!(r>>y&1))C|=w[y];if(!C)continue;C=(2<<31-Math.clz32(C))-(C&-C);const a=BITS[r],c=BITS[C];if(!(a<4&&c<4||a===1&&c<6||c===1&&a<6))continue;g=a*8+c*8-a*c-f;if(g<best)best=g}
  return best}
/* 빈칸을 left개 이하의 조각으로 딱 맞게 채우기 */
function tile(need,left,r,job){
  let y=0,rest=0;while(y<8&&!need[y])y++;if(y>7)return[];for(const m of need)rest+=BITS[m];if(!left||rest>left*6||job.n++>job.max)return null;
  const x=31-Math.clz32(need[y]&-need[y]),opt=[];
  for(let i=0;i<SHAPES.length;i++){const s=SHAPES[i],x0=x-FST[i];if(x0<0||x0+s.wd>8||y+s.h>8)continue;if(MASK[i].every((m,a)=>!(m<<x0&~need[y+a])))opt.push([(s.c.length>2?s.c.length:0)+r()*4-(s.c.length>5?2:0),i,x0])}
  opt.sort((p,q)=>q[0]-p[0]);
  for(const[,i,x0]of opt.slice(0,left>3?5:9)){const nx=[...need];MASK[i].forEach((m,a)=>nx[y+a]&=~(m<<x0));const t=tile(nx,left-1,r,job);if(t)return[[i,y,x0],...t]}
  return null}
/* n개 이하의 조각으로 판을 비우는 순서. 없으면 null */
function planClear(w,n,r){const job={n:0,max:n>3?600:400};
  for(const[c,R,C]of covers(w)){if(!c||c>n*5)continue;const need=w.map((m,y)=>(R>>y&1?255:C)&~m);
    if(!R||!C){const t=tile(need,n,r,job);if(t)return t;continue}
    const last=[];SHAPES.forEach((s,i)=>{for(let y=0;y+s.h<=8;y++)for(let x=0;x+s.wd<=8;x++){let rr=0,cc=0,ok=true;MASK[i].forEach((m,a)=>{if(m<<x&~need[y+a])ok=false;rr|=1<<y+a;cc|=m<<x});if(ok&&!(R&~rr)&&!(C&~cc))last.push([r(),i,y,x])}});
    for(const[,i,y,x]of last.sort((p,q)=>p[0]-q[0]).slice(0,6)){const nx=[...need];MASK[i].forEach((m,a)=>nx[y+a]&=~(m<<x));const t=tile(nx,n-1,r,job);if(t)return[...t,[i,y,x]]}}
  return null}
/* 아직 비울 수 없는 판이면, 비우기에 가장 가까워지는 조각 셋 */
function nearSet(w0,r){
  let beam=[{w:w0,ids:[],n:0}];
  for(let d=0;d<3;d++){const nx=new Map();for(const e of beam)for(const[,R,C]of covers(e.w).slice(0,3)){const no=e.w.map((m,y)=>(R>>y&1?0:255&~C)|m);for(let i=1;i<SHAPES.length;i++){if(e.ids.some(j=>FAMOF[j]===FAMOF[i]))continue;const s=SHAPES[i];for(let y=0;y+s.h<=8;y++)for(let x=0;x+s.wd<=8;x++){const M=MASK[i];let hit=0;for(let a=0;a<M.length;a++)hit|=M[a]<<x&no[y+a];if(hit)continue;
        const w=drop(e.w,i,y,x),k=w.join();if(!nx.has(k))nx.set(k,{w,ids:[...e.ids,i],n:toGo(w)+r()})}}}
    if(!nx.size)return null;beam=[...nx.values()].sort((p,q)=>p.n-q.n).slice(0,3)}
  return beam[0].ids}
/* 비우기 한 번에 최대 TRY묶음까지 이어 줌. 쉬는 간격은 줄 때마다 조금씩 늘어남 */
const STACK=24,TRY=6,gapOf=n=>4+n*2;
/* 이번 묶음에 줄 조각 셋. 비우기를 시작할 때가 아니면 null */
function guide(S,r){
  if(!S.go&&S.k-(S.last||0)>=gapOf(S.runs||0)+(S.v===10?2+stageOf(S):0)&&count(S.b)>=STACK){S.go=S.v===10?4:TRY;S.runs=(S.runs||0)+1}
  if(!S.go)return null;S.last=S.k;const w=rowsOf(S.b);if(w.every(m=>!m)){S.go=0;S.next=null;return null}
  S.go--;const key=w.join();let p=S.next&&S.next[0]===key?S.next[1]:planClear(w,3,r)||planClear(w,6,r);S.next=null;let ids;
  if(p){const now=p.slice(0,3),more=p.slice(3);let t=w;for(const[i,y,x]of now)t=drop(t,i,y,x);if(more.length)S.next=[t.join(),more];ids=now.map(q=>q[0]);while(ids.length<3)ids.push([0,1,2,3,4][Math.floor(r()*5)])}
  else ids=nearSet(w,r);
  if(!ids)return null;for(let i=2;i;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}return ids}
const dress=(ids,r,v)=>ids.map(s=>{const col=1+Math.floor(r()*5);return{s,v:SHAPES[s].c.map(()=>{const q=r();return col+(v>6?0:q<.1?10:q<.2?20:0)})}});
const GUIDED=[5,7,10],GIVEN=[6,8,11];
/* v5(혼자 하기): 판과 씨앗만으로 정해져서 기록을 다시 계산해도 같은 조각이 나옴
   v6(v5 기록과의 대결): 상대가 받은 조각을 같은 차례에 그대로 받음
   v10(단계가 있는 혼자 하기)은 점수에 따라 조각이 달라져서 모든 묶음을 남기고, v11(그 기록과의 대결)이 그대로 받음 */
function nextTray(S){const k=++S.k,r=rng(S.seed^Math.imul(k+3,0x85EBCA6B));let w=null;
  if(GIVEN.includes(S.v))w=S.fx.find(f=>f[0]===k)?.slice(1);else if(GUIDED.includes(S.v)){w=guide(S,r);if(!w&&S.v===10)w=deal(S.seed,k,10,hardOf(S)).map(p=>p.s);if(w)S.fx.push([k,...w])}
  return w?dress(w,r,S.v):deal(S.seed,k,S.v,S.v>9?hardOf(S):0)}
function fits(b,p,y,x){const s=SHAPES[p.s];return y>=0&&x>=0&&y+s.h<=8&&x+s.wd<=8&&s.c.every(([a,c])=>!b[(y+a)*8+x+c])}
const canFit=(b,p)=>{for(let i=0;i<64;i++)if(fits(b,p,i>>3,i&7))return true;return false};
const isOver=S=>!S.tray.some(p=>p&&canFit(S.b,p));
function full(b){const o=[];for(let i=0;i<8;i++){const r=[],c=[];for(let j=0;j<8;j++){r.push(i*8+j);c.push(j*8+i)}if(r.every(q=>b[q]))o.push(r);if(c.every(q=>b[q]))o.push(c)}return o}
function place(S,slot,pos){
  const p=S.tray[slot],y=pos>>3,x=pos&7;if(!p||!fits(S.b,p,y,x))return null;
  SHAPES[p.s].c.forEach(([a,c],i)=>S.b[(y+a)*8+x+c]=p.v[i]);
  let gain=p.v.length,all=false,won=0;const L=full(S.b),cells=[...new Set(L.flat())];
  if(L.length){S.streak++;S.lines+=L.length;gain+=L.length*(L.length+1)*40+(S.streak-1)*20;
    for(const q of cells){const t=Math.floor(S.b[q]/10);if(t===1)S.btn++;if(t===2)S.flw++;if(t)gain+=20;S.b[q]=0}
    if(S.adv)S.adv.need[0]=Math.max(0,S.adv.need[0]-L.length);
    /* v4: 하트와 번개를 목표만큼 모으면 보너스, 다음 목표는 3개씩 커짐 */
    if(S.v>3&&S.v<7&&!S.adv&&S.btn>=S.goal&&S.flw>=S.goal){won=300*S.lv;gain+=won;S.lv++;S.goal=Math.min(S.goal+3,20);S.btn=S.flw=0}
    all=S.b.every(v=>!v);if(all)gain=S.v===1?gain+300:S.v>9?gain+CLEAR:Math.round((S.score+gain)*1.5)-S.score}
  else S.streak=0;
  S.score+=gain;S.tray[slot]=null;S.moves.push(slot*64+pos);
  if(S.tray.every(t=>!t))S.tray=S.adv?advDeal(S):nextTray(S);
  return{gain,cells,lines:L.length,all,won};
}
/* 혼자 하기 이어하기: 막힌 순간에만 한 번. 수순에 255로 남겨서 기록을 다시 계산해도 같은 블록이 나옴 */
function contSolo(S){
  if(S.v<4||S.adv||S.cont||!S.moves.length||!isOver(S))return null;
  const q=rng(S.seed^Math.imul(S.k+7,0x5BD1E995)),ok=[0,1,2,3,4].filter(i=>canFit(S.b,{s:i}));if(!ok.length)return null;
  S.cont=true;S.tray=[0,1,2].map(i=>{const k=i?ok[Math.floor(q()*ok.length)]:ok[Math.min(1,ok.length-1)];return{s:k,v:SHAPES[k].c.map(()=>{const c=1+Math.floor(q()*5),t=q();return c+(S.v>6?0:t<.1?10:t<.2?20:0)})}});
  S.moves.push(255);return{gain:0,cells:[],lines:0}}
const step=(S,v)=>v===255?contSolo(S):place(S,v>>6,v&63);
/* 이어하기 전까지만 남긴 기록: 순위와 대결에 씀 */
const cut=code=>{const p=code.split('.'),u=un64(p[3]),i=u.indexOf(255);if(i<0)return code;p[3]=b64(u.slice(0,i));return p.join('.')};
/* 기록 코드: JB+규칙 버전.닉네임.씨앗.수순 — 점수는 다시 계산하므로 고칠 수 없음 */
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const encode=(n,S)=>['JB'+S.v,b64(new TextEncoder().encode(n)),(S.seed>>>0).toString(36),b64(S.moves),...(GIVEN.includes(S.v)?[b64(S.fx.flatMap(([k,...w])=>[k>>8,k&255,...w]))]:[])].join('.');
function decode(text){try{
  const m=String(text).match(/JB(6|8|11)\.([\w-]*)\.([a-z0-9]+)\.([\w-]+)\.([\w-]*)/)||String(text).match(/JB(10|[1-579])\.([\w-]*)\.([a-z0-9]+)\.([\w-]+)/);if(!m||m[4].length>9000)return null;
  const S=newGame(parseInt(m[3],36)|0,+m[1]),track=[{score:0,b:'0'.repeat(64)}];
  if(GIVEN.includes(+m[1])){const u=un64(m[5]);if(u.length%5||u.length>9000)return null;for(let i=0;i<u.length;i+=5){const w=[...u.slice(i+2,i+5)];if(w.some(s=>s>=SHAPES.length))return null;S.fx.push([u[i]<<8|u[i+1],...w])}}
  for(const v of un64(m[4])){if(!step(S,v))return null;track.push({score:S.score,b:mini(S.b)})}
  return{name:(new TextDecoder().decode(un64(m[2]))||'이름 없음').slice(0,10),cont:!!S.cont,v:S.v,fx:S.fx,seed:S.seed,score:S.score,track,code:m[0]};
}catch(e){return null}}
const mini=b=>b.map(v=>v%10).join('');
if(location.protocol==='file:')window.JB={contSolo,step,cut, /* 개발 확인용: 배포된 게임에서는 열리지 않음 */level,advNew,advSmall,LAST,rkTop,SPR:()=>SPR,deal,SHAPES,newGame,place,isOver,encode,decode,fits,canFit};

/* ───────── 공통 ───────── */
const $=i=>document.getElementById(i),fmt=n=>Number(n).toLocaleString('ko-KR');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('jogakbo.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('jogakbo.'+k,JSON.stringify(v))}catch(e){}}};
const newSeed=()=>Math.floor(Math.random()*4294967296)|0;
let hist=store.get('hist',[]),snd=store.get('snd',true),G=null,sel=-1,cur=[3,3],busy=false,drag=null;
/* ───────── 리워드: 코인은 번 합계 - 산 물건 값. 꾸미기만 바뀌고 승부에는 영향 없음 ───────── */
/* 배경만 바꾸던 상품은 뺐다. 샀던 사람은 own에서 빠지면서 코인을 그대로 돌려받는다 */
const THEMES={coral:['기본',0,'#e2d5bb','#e2d5bb','#1f2d4c','#435a86','#bfae88']};
/* 컬러 조합: [이름, 값, 바탕, 바탕, 글자·판 테두리, 판, 판 그림자, {주 버튼, 그 그림자, 그 글자, 대결 버튼, 그 그림자, 그 글자, 블록 다섯 색}] */
const MIX={blck:['올블랙',200,'#0a0a0b','#0a0a0b','#000000','#17171a','#2b2b30',{acc:'#3d3d44',accl:'#1d1d21',act:'#ffffff',cob:'#26262b',cobl:'#101013',cot:'#ffffff',blk:'#55555d #d0d0d6 #85858e #3f3f46 #a9a9b2'.split(' '),v:{plum:'#f1f1f3',cream:'#161618',sand:'#2a2a2f',paper:'#222226',sdl:'#0c0c0e',lock:'#4a4a52',inp:'#222226',line:'#ffffff2e',ph:'#ffffff8c',glass:'#ffffff1f',path:'#ffffff2e',veil:'#000000b8'}}],
whit:['올화이트',200,'#ffffff','#ffffff','#adadb8','#cfcfd7','#d9d9df',{acc:'#3b3b40',accl:'#1f1f23',act:'#ffffff',cob:'#6d6d77',cobl:'#4c4c54',cot:'#ffffff',blk:'#9a9aa8 #ffffff #b9b9c6 #7d7d8c #e6e6ee'.split(' '),v:{plum:'#3b3b40',ft:'#3b3b40',cream:'#f7f7f9',sand:'#e6e6eb',sdl:'#c4c4cc',lock:'#8f8f9a'}}],
nite:['한밤 네이비',200,'#0f1a2e','#0f1a2e','#060c18','#1b2a47','#24365a',{acc:'#e8b04a',accl:'#9c6f1f',act:'#1b1407',cob:'#35517f',cobl:'#1e3152',cot:'#ffffff',blk:'#e8b04a #e9eef7 #6f9be0 #f0835a #8fc7c0'.split(' '),v:{plum:'#eef2fa',cream:'#17243d',sand:'#28395c',paper:'#213152',sdl:'#0b1424',lock:'#4b618c',inp:'#213152',line:'#ffffff2e',ph:'#ffffff8c',glass:'#ffffff1f',path:'#ffffff2e',veil:'#000000b8'}}],
wine:['다크 와인',200,'#210d14','#210d14','#100408','#3b1a25','#4a2230',{acc:'#b8324a',accl:'#701a2a',act:'#ffffff',cob:'#6b4a2a',cobl:'#432c15',cot:'#ffffff',blk:'#d8475f #f3e3d3 #c79a5b #9a5a78 #f0a08c'.split(' '),v:{plum:'#fbeeee',cream:'#30151e',sand:'#4c2632',paper:'#40202b',sdl:'#17070c',lock:'#7a4a58',inp:'#40202b',line:'#ffffff2e',ph:'#ffffff8c',glass:'#ffffff1f',path:'#ffffff2e',veil:'#000000b8'}}],
neon:['네온 나이트',200,'#14122b','#14122b','#08071a','#221f45','#2f2a5c',{acc:'#ff4d8d',accl:'#a8245a',act:'#1a0714',cob:'#3ddcff',cobl:'#1a8fae',cot:'#06202a',blk:'#ff4d8d #ffe14d #3ddcff #9dff5c #a66bff'.split(' '),v:{plum:'#f3f0ff',cream:'#1f1c3f',sand:'#332e60',paper:'#2a2650',sdl:'#14122b',lock:'#5a53a0',inp:'#2a2650',line:'#ffffff2e',ph:'#ffffff8c',glass:'#ffffff1f',path:'#ffffff2e',veil:'#000000b8'}}],
milk:['딸기 우유',200,'#ffdfe4','#ffdfe4','#5a2233','#8f4358','#e5b3bd',{acc:'#d0304f',accl:'#8c1a33',act:'#ffffff',cob:'#8f4358',cobl:'#5a2233',cot:'#ffffff',blk:'#ff8fa5 #fff6f2 #f9c6d0 #e0405e #ffe3a8'.split(' ')}],
mint2:['민트 초코',200,'#bfe8d9','#bfe8d9','#3a2318','#5e4032','#8fc4b0',{acc:'#5a3524',accl:'#2f190f',act:'#fffaf0',cob:'#277d68',cobl:'#175243',cot:'#ffffff',blk:'#7fd6bb #fff7ea #c79a72 #3fae90 #e8d2b4'.split(' ')}],
brik:['원색 브릭',200,'#ffffff','#ffffff','#111111','#1e1e20','#c4c4c8',{acc:'#e60008',accl:'#9c0006',act:'#ffffff',cob:'#004ec4',cobl:'#003382',cot:'#ffffff',blk:'#e8141b #ffdd1f #1a6df0 #ff8a00 #0f9a34'.split(' ')}],
flor:['꽃집',200,'#edf2d4','#edf2d4','#4b4a3e','#667f60','#c3cba0',{acc:'#667f60',accl:'#48603f',act:'#fffaf0',cob:'#cac4f6',cobl:'#9d95d6',cot:'#4b4a3e',blk:'#cac4f6 #edf2d4 #9d92e6 #b9cfa0 #f0a35e'.split(' ')}],
bike:['하늘 자전거',200,'#f7f1d6','#f7f1d6','#4a3318','#658294','#d3c79b',{acc:'#835c2d',accl:'#5b3e1b',act:'#fffaf0',cob:'#cbeefd',cobl:'#8fbdd2',cot:'#4a3318',blk:'#cbeefd #f7f1d6 #dd9a4e #f2c48a #835c2d'.split(' ')}],
cake:['체리 케이크',200,'#a2b9d5','#a2b9d5','#2b3a55','#6f87a8','#7f98b8',{acc:'#b01013',accl:'#74090b',act:'#fffaf0',cob:'#aaccb1',cobl:'#7ba385',cot:'#2b3a55',blk:'#b01013 #f4f2e2 #aaccb1 #ea8f8f #d3e2f4'.split(' ')}],
meri:['베리 머랭',200,'#e5e8e1','#e5e8e1','#2c3846','#445363','#bcc2b8',{acc:'#a94228',accl:'#742a17',act:'#fffaf0',cob:'#445363',cobl:'#2c3846',cot:'#fffaf0',blk:'#a94228 #e5e8e1 #c9ae84 #93a7bb #e2886a'.split(' ')}],
papa:['파파야',200,'#b7ad76','#b7ad76','#181b17','#434a3b','#8d8453',{acc:'#d07e42',accl:'#935324',act:'#181b17',cob:'#181b17',cobl:'#000000',cot:'#f9f6f1',blk:'#d07e42 #f9f6f1 #b7ad76 #f3b783 #7f9a5b'.split(' ')}],
figs:['무화과',200,'#efe7ca','#efe7ca','#473439','#6b5157','#cdc19a',{acc:'#5b2018',accl:'#36110c',act:'#fffaf0',cob:'#4d3219',cobl:'#2d1c0c',cot:'#fffaf0',blk:'#a63f2f #efe7ca #cd9094 #d9a25f #5b2018'.split(' ')}],
delf:['델프트',200,'#fafafa','#fafafa','#00246f','#0033a0','#c3cde4',{acc:'#ff8200',accl:'#b85c00',act:'#1a1f33',cob:'#0033a0',cobl:'#00206a',cot:'#fafafa',blk:'#ff8200 #fafafa #7fa6f0 #ffc04d #5f8f56'.split(' ')}],
amal:['아말피',200,'#86c5ff','#86c5ff','#17356b','#2e5aa7','#5b9ad6',{acc:'#ffa62b',accl:'#bd7410',act:'#17356b',cob:'#2e5aa7',cobl:'#1b3a72',cot:'#fffaf0',blk:'#ffa62b #f8e6a0 #86c5ff #ffd06e #f27c4a'.split(' ')}],
bouq:['꽃다발',200,'#fcc74b','#fcc74b','#4a2413','#7d4424','#cf9a25',{acc:'#e17126',accl:'#a04b12',act:'#331508',cob:'#f28983',cobl:'#bb5a55',cot:'#331508',blk:'#f28983 #fcc74b #c8d35f #ffe6b8 #e17126'.split(' ')}],
lily:['오렌지 백합',200,'#d0d0f5','#d0d0f5','#33402a','#5f7049','#a5a5d6',{acc:'#fe9542',accl:'#bd6420',act:'#2b3523',cob:'#92a477',cobl:'#6a7b51',cot:'#212a19',blk:'#fe9542 #f0f6e2 #d0d0f5 #b9cb98 #fbcb9b'.split(' ')}]};
Object.assign(THEMES,MIX);
const BLK=['#d66f45','#e8dcc2','#9db6e3','#efab74','#a8452a'],blkOf=k=>THEMES[k][7]?.blk||BLK,inkOf=k=>k==='whit'?'#3b3b40':THEMES[k][7]?THEMES[k][4]:'#1f2d4c';
const SKINS={bevel:['입체',0],flat:['플랫',200],jelly:['젤리',300],brick:['장난감 브릭',300],ice:['얼음',300],gem:['보석',400],food:['음식',400],cakes:['케이크',400],face:['표정',500],fur:['복슬 털',500],wood:['원목',300],ball:['반짝 유리',300],pixel:['픽셀',300],choco:['초콜릿',400],zoo:['동물 친구',500],key:['키보드',300],yang:['양갱',300],dice:['주사위',400],glass:['유리',400],bub:['투명 젤리',400],gloss:['말랑 젤리',400],sugar:['설탕 젤리',500],crys:['크리스털',500]};
/* 코인 균형: 매일 하는 사람이 약 한 달이면 꾸미기를 모두 열도록 계산한 값 */
const GIFT=[5,5,10,10,15,15,30],MIS=[['games','한 판 끝내기',1,5],['lines','줄 20개 지우기',20,10],['duel','대결 한 판 하기',1,10]],PLAYCAP=45;
/* 폰 시계를 앞당겨 출석을 여러 번 받지 못하게, 설치형 앱은 서버 시각으로 날짜를 셈 */
let tOff=0,tOk=!window.JBNet;
async function syncTime(){if(!window.JBNet)return;try{const q=await fetch('manifest.webmanifest',{method:'HEAD',cache:'no-store'}),d=Date.parse(q.headers.get('date'));if(!q.ok||!d)return;tOff=Math.abs(d-Date.now())>120000?d-Date.now():0;tOk=true;if(!$('home').hidden)home()}catch(e){}}
const dayKey=(o=0)=>{const d=new Date(Date.now()+tOff);d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayNo=()=>{const d=new Date(Date.now()+tOff);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+3},weekNow=()=>Math.floor(dayNo()/7);
/* 이번 주 지도 번호와 진행도. 날짜처럼 앞으로만 넘어감 */
/* 다 깨고 주가 바뀌면 난이도가 하나 오름 */
/* 모험을 이만큼(일) 안 하면 난이도가 처음으로 돌아감 */
const IDLE=14;
const upNext=a=>a.up+(a.n>=LAST?1:0);
const week=()=>{if(!rw.adv.w||tOk&&rw.adv.w<weekNow())rw.adv={w:weekNow(),n:0,up:upNext(rw.adv),d:rw.adv.d};if(tOk&&rw.adv.up&&dayNo()-rw.adv.d>=IDLE)rw.adv={...rw.adv,up:0};return rw.adv.w},prog=()=>(week(),rw.adv.n);
const leftText=()=>{const d=7-dayNo()%7;if(d>1)return d+'일 남음';const n=new Date(Date.now()+tOff);return Math.max(1,24-n.getHours())+'시간 남음'};
const num=v=>Number.isFinite(v)&&v>0?Math.min(1e7,Math.floor(v)):0;
const cleanRw=x=>{x=x&&typeof x==='object'?x:{};const d=x.day&&typeof x.day==='object'?x.day:{},g=x.gift&&typeof x.gift==='object'?x.gift:{};const own=(Array.isArray(x.own)?x.own:[]).filter(k=>Object.hasOwn(THEMES,k)||Object.hasOwn(SKINS,k));
  return{earned:num(x.earned),own:[...new Set(own)],theme:Object.hasOwn(THEMES,x.theme)?x.theme:'coral',skin:Object.hasOwn(SKINS,x.skin)?x.skin:'bevel',seeds:(Array.isArray(x.seeds)?x.seeds:[]).filter(Number.isFinite).slice(-60),adv:{w:num(x.adv?.w),n:Math.min(LAST,num(x.adv?.n)),up:num(x.adv?.up),d:num(x.adv?.d)||num(x.adv?.w)*7+6},spent:num(x.spent),gift:{last:String(g.last||''),n:num(g.n)},day:{d:String(d.d||''),games:num(d.games),lines:num(d.lines),duel:num(d.duel),win:num(d.win),play:num(d.play),got:(Array.isArray(d.got)?d.got:[]).filter(k=>MIS.some(m=>m[0]===k))}}};
/* 저장값에 확인용 지문을 붙여서, 저장소 숫자를 직접 고치면 무시함 */
const mark=t=>{let a=0x9e3779b9,b=0x41c6ce57;for(const ch of'jgb:'+t+':'+t.length){const c=ch.codePointAt(0);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(a>>>0).toString(36)+(b>>>0).toString(36)};
function readRw(){const w=store.get('wallet',null);if(w&&typeof w.d==='string')try{if(w.h===mark(w.d))return cleanRw(JSON.parse(w.d))}catch(e){}
  const o=cleanRw(w?null:store.get('rw',null));o.earned=Math.min(o.earned,3000);return o}
const writeRw=()=>{const d=JSON.stringify(rw);store.set('wallet',{d,h:mark(d)});try{localStorage.removeItem('jogakbo.rw')}catch(e){}};
let rw=readRw();
const price=k=>(THEMES[k]||SKINS[k])[1],coins=()=>Math.max(0,rw.earned-rw.spent-rw.own.reduce((a,k)=>a+price(k),0));
/* 날짜는 앞으로만 넘어감: 시계를 되돌려도 미션이 다시 열리지 않음 */
const today=()=>{if(!rw.day.d||tOk&&rw.day.d<dayKey())rw.day={d:dayKey(),games:0,lines:0,duel:0,win:0,play:0,got:[]};return rw.day};
const mergeRw=(a,b)=>{const m={...a,seeds:[...new Set([...a.seeds,...b.seeds])].slice(-60),adv:a.adv.w===b.adv.w?{w:a.adv.w,n:Math.max(a.adv.n,b.adv.n),up:Math.max(a.adv.up,b.adv.up),d:Math.max(a.adv.d,b.adv.d)}:((n,o)=>({...n,up:Math.max(n.up,upNext(o)),d:Math.max(n.d,o.d)}))(...(a.adv.w>b.adv.w?[a.adv,b.adv]:[b.adv,a.adv])),spent:Math.max(a.spent,b.spent),earned:Math.max(a.earned,b.earned),own:[...new Set([...a.own,...b.own])]};if(b.gift.last>a.gift.last)m.gift=b.gift;
  if(b.day.d>a.day.d)m.day=b.day;else if(b.day.d===a.day.d)m.day={d:a.day.d,games:Math.max(a.day.games,b.day.games),lines:Math.max(a.day.lines,b.day.lines),duel:Math.max(a.day.duel,b.day.duel),win:Math.max(a.day.win,b.day.win),play:Math.max(a.day.play,b.day.play),got:[...new Set([...a.day.got,...b.day.got])]};return m};
const giftReady=()=>tOk&&rw.gift.last<dayKey(),misReady=()=>tOk&&MIS.some(([k,,n])=>today()[k]>=n&&!today().got.includes(k));
const saveRw=()=>{writeRw();pushHist()};
/* 다른 탭에서 쓰거나 번 코인을 먼저 합친 뒤에만 코인을 바꿈 (두 탭으로 코인 되돌리기 방지) */
const sync=()=>{const t=rw.theme,k=rw.skin;rw=mergeRw(readRw(),rw);rw.theme=t;rw.skin=k};
addEventListener('storage',e=>{if(e.key==='jogakbo.wallet'){sync();if(!$('home').hidden)home()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();syncTime()}});syncTime();
function applyTheme(){const t=THEMES[rw.theme],e=document.documentElement.style;['--top','--bot','--plum','--cell','--lip'].forEach((k,i)=>e.setProperty(k,t[i+2]));const m=t[7];/* 테두리 색과 글자 색이 다른 조합 */for(const k of['ft','cream','sand','paper','sdl','lock','inp','line','ph','glass','path','veil'])m?.v?.[k]?e.setProperty('--'+k,m.v[k]):e.removeProperty('--'+k);if(m?.v){e.setProperty('--plum',m.v.plum);e.setProperty('--frame',t[4])}else e.removeProperty('--frame');for(const k of['acc','accl','act','cob','cobl','cot'])m?e.setProperty('--'+k,m[k]):e.removeProperty('--'+k);for(const[k,v]of[['--btl',t[6]],['--acs',m?.act]])m?e.setProperty(k,v):e.removeProperty(k);document.querySelector('meta[name=theme-color]')?.setAttribute('content',t[2])}
applyTheme();
/* 보물상자: 줄 BOX개를 지울 때마다 코인 CHEST개. 코인은 판이 끝날 때 한꺼번에 들어옴 */
const BOX=10,CHEST=5,chests=S=>Math.floor(S.lines/BOX),boxLeft=()=>PLAYCAP-today().play;
/* 한 판이 끝날 때 한 번 */
function reward(S,mode,won){if(!S.moves.length)return 0;sync();
  /* 같은 판은 한 번만: 탭을 복제해 같은 판을 두 번 끝내도 코인은 한 번 */
  if(mode==='solo'){if(rw.seeds.includes(S.seed))return 0;rw.seeds=[...rw.seeds,S.seed].slice(-60)}
  const d=today(),bonus=won&&d.win<3;let c=Math.max(0,Math.min(PLAYCAP-d.play,chests(S)*CHEST));d.play+=c;if(bonus){c+=5;d.win++}
  rw.earned+=c;d.games++;d.lines+=S.lines;if(mode!=='solo')d.duel++;saveRw();return c}
$('nick').value=store.get('nick','');
$('nick').oninput=e=>store.set('nick',e.target.value.trim());
const nick=()=>$('nick').value.trim()||'이름 없음';
const show=id=>{for(const s of['home','map','play'])$(s).hidden=s!==id;if(id==='home')home()};
/* 닫기는 모든 창에서 오른쪽 위 X. closeBtn을 어디에 적어도 맨 앞으로 옮겨서 내려도 따라옴 */
const XB='<button id="xClose" class="xb" aria-label="닫기"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>',closeBtn=XB.replace('"xb"','"xb xtop"');
const sheet=h=>{$('card').innerHTML=h.includes(closeBtn)?closeBtn+h.replace(closeBtn,''):h;$('sheet').hidden=false;$('card').scrollTop=0};
const closeSheet=()=>{$('sheet').hidden=true;rkStop?.();rkStop=null;$('rk')?.remove()};
const msg=t=>{const m=$('msg');if(m)m.textContent=t};
const BASE=location.origin+location.pathname;
async function send(text,url){if(navigator.share){try{await navigator.share({text,url});return}catch(e){if(e.name==='AbortError')return}}copy(text+'\n'+url)}
async function copy(t){try{await navigator.clipboard.writeText(t);msg('복사했어요. 메신저에 붙여넣어 보내세요.')}catch(e){const m=$('msg');if(m){m.innerHTML='복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.<textarea id="cp" readonly rows="4"></textarea>';$('cp').value=t;$('cp').select()}}}
const fair=r=>{const c=cut(r.code);return c===r.code?r:{...r,code:c,score:decode(c)?.score||0}};
const shareRec=r0=>{const r=fair(r0);return send(r.name+'님의 조각보 기록 '+fmt(r.score)+'점! 같은 조각으로 도전해 보세요.',BASE+'#duel-'+r.code)};
let ac;function beep(f,d=.09,at=0){if(!snd)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
/* ───────── 블록 모양마다 재질 소리. 파일 없이 바로 만들어 냄 ─────────
   t: 음 [시작 음높이, 끝 음높이, 길이, 크기, 늦게 시작, 파형]   n: 부딪히고 스치는 소리 [음높이, 좁은 정도, 길이, 크기, 늦게 시작] */
const SFX={
  flat:{t:[[240,160,.09,.2]],n:[[1200,1,.04,.12]]},
  jelly:{t:[[180,430,.16,.24,0,'sine'],[430,300,.1,.1,.15,'sine']]},
  brick:{t:[[900,800,.035,.12],[1500,1400,.03,.1,.035]],n:[[3200,2,.025,.3],[2400,2,.02,.2,.035]]},
  ice:{t:[[2400,2350,.13,.09,0,'sine'],[3700,3650,.1,.06,.02,'sine']],n:[[6000,1,.05,.16],[4500,3,.03,.12,.07]]},
  gem:{t:[[1760,1760,.3,.09,0,'sine'],[2640,2640,.32,.07,.05,'sine'],[3520,3520,.36,.05,.1,'sine']]},
  food:{n:[[2600,1.2,.04,.3],[1900,1.2,.04,.26,.055],[3000,1.2,.03,.2,.1]],t:[[260,200,.05,.1]]},
  cakes:{n:[[480,.8,.13,.42]],t:[[880,900,.09,.1,.07,'sine']]},
  face:{t:[[500,950,.1,.14],[950,760,.09,.1,.1]]},
  fur:{n:[[700,.7,.17,.34],[1300,.7,.13,.18,.07]]},
  wood:{t:[[430,400,.075,.26,0,'sine'],[1010,980,.04,.12,0,'sine']],n:[[1000,1.5,.03,.3]]},
  ball:{t:[[3100,3080,.16,.09,0,'sine'],[4700,4680,.1,.05,0,'sine'],[3300,3280,.09,.05,.1,'sine'],[3450,3440,.06,.03,.16,'sine']],n:[[5000,2,.015,.14]]},
  pixel:{t:[[660,660,.05,.06,0,'square'],[990,990,.08,.06,.05,'square']]},
  choco:{n:[[2000,1.5,.03,.36],[3000,2,.02,.24,.04]],t:[[300,220,.06,.16]]},
  zoo:{t:[[620,900,.09,.13],[900,520,.15,.12,.09]]},
  key:{n:[[4200,1.5,.016,.34],[3000,2,.013,.2,.075]],t:[[190,150,.05,.26,0,'sine'],[260,240,.025,.1,.075,'sine']]},
  yang:{t:[[165,110,.13,.3,0,'sine']],n:[[420,1,.06,.22]]},
  dice:{t:[[1700,1650,.025,.13],[2050,2000,.02,.11,.06],[1550,1500,.02,.09,.11],[1850,1800,.02,.07,.15]],n:[[3500,2,.02,.24],[3900,2,.016,.2,.06],[3300,2,.015,.15,.11],[3600,2,.014,.11,.15]]},
  glass:{t:[[2100,2095,.34,.1,0,'sine'],[3350,3340,.24,.06,0,'sine'],[5300,5290,.14,.03,0,'sine']],n:[[4200,2,.014,.14]]},
  bub:{t:[[300,900,.06,.17,0,'sine'],[450,1300,.055,.13,.075,'sine'],[620,1700,.05,.1,.14,'sine']]},
  gloss:{t:[[140,390,.11,.26,0,'sine'],[390,190,.13,.18,.1,'sine']]},
  sugar:{n:[[7000,1.5,.018,.24],[6200,1.5,.016,.2,.028],[7600,1.5,.016,.2,.052],[5800,1.5,.018,.18,.08],[6900,1.5,.02,.14,.105]],t:[[520,430,.045,.1]]},
  crys:{t:[[1568,1568,.4,.08,0,'sine'],[2093,2093,.42,.07,.05,'sine'],[3136,3136,.45,.05,.1,'sine'],[4186,4186,.5,.035,.15,'sine']]}};
let hiss;
function sfx(k,c,at=0,p=1,v=1){const S=SFX[k],T=c.currentTime+at,out=(d,g,t)=>{const a=c.createGain();a.gain.setValueAtTime(g*v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);a.connect(c.destination);return a};
  for(const[f,e,d,g,w=0,o='triangle']of S.t||[]){const q=c.createOscillator(),t=T+w;q.type=o;q.frequency.setValueAtTime(f*p,t);q.frequency.exponentialRampToValueAtTime(e*p,t+d);q.connect(out(d,g,t));q.start(t);q.stop(t+d)}
  for(const[f,Q,d,g,w=0]of S.n||[]){if(!hiss||hiss.sampleRate!==c.sampleRate){hiss=c.createBuffer(1,c.sampleRate/2,c.sampleRate);const h=hiss.getChannelData(0);for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1}
    const q=c.createBufferSource(),b=c.createBiquadFilter(),t=T+w;q.buffer=hiss;b.type='bandpass';b.frequency.value=f*p;b.Q.value=Q;q.connect(b).connect(out(d,g*1.6,t));q.start(t,Math.random()*.2);q.stop(t+d)}}
/* 녹음된 소리가 있는 모양: [짧은 소리 개수, 하나의 길이(초), 크기, 그 뒤에 붙은 긴 소리의 길이(살 때 한 번)]. sfx/이름.wav에 이어 붙어 있고, 놓을 때마다 하나를 골라 냄.
   아직 못 받았으면 위의 만든 소리를 씀. 녹음 출처: Pixabay, fur는 Kenney Impact Sounds의 카펫 소리(CC0) */
const REC={key:[5,.15,.8],dice:[4,.1,.8,.9],glass:[4,.24,.7],ice:[4,.2,.8,1.5],wood:[3,.13,.85],jelly:[4,.16,.85],sugar:[4,.24,.65,1.6],fur:[4,.36,.8,1.4]},recBuf={};
const recLoad=k=>REC[k]?recBuf[k]??=fetch('sfx/'+k+'.wav').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{ac=ac||new AudioContext();return ac.decodeAudioData(b)}).then(b=>recBuf[k]=b).catch(()=>{delete recBuf[k]}):null;
let recN=-1;
function hit(k,c,at,p,v){const b=recBuf[k];if(!(b instanceof AudioBuffer))return sfx(k,c,at,p,v);const[n,d,g]=REC[k];recN=(recN+1+Math.floor(Math.random()*(n-1)))%n;const q=c.createBufferSource(),a=c.createGain();a.gain.value=g;q.buffer=b;q.connect(a).connect(c.destination);q.start(c.currentTime+at,recN*d,d)}
/* 놓을 때는 한 번, 사거나 바꿀 때는 세 번 울려서 어떤 소리인지 들려줌 */
function tap(k,show){if(!snd)return;if(!SFX[k]){beep(300);if(show){beep(380,.09,.16);beep(480,.12,.32)}return}
  try{ac=ac||new AudioContext();const play=()=>{const b=recBuf[k],R=REC[k];if(show&&R?.[3]&&b instanceof AudioBuffer){const q=ac.createBufferSource(),a=ac.createGain();a.gain.value=R[2];q.buffer=b;q.connect(a).connect(ac.destination);q.start(ac.currentTime,R[0]*R[1],R[3])}else if(show)[1,1.12,1.3].forEach((p,i)=>hit(k,ac,i*.21,p,1.15));else hit(k,ac,0,.94+Math.random()*.12)};const w=recLoad(k);if(show&&w?.then)w.then(play);else play()}catch(e){}}
const warm=()=>{try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch(e){}};
function sndUI(){$('sndOn').style.display=snd?'':'none';$('sndOff').style.display=snd?'none':''}
$('bSnd').onclick=()=>{snd=!snd;store.set('snd',snd);sndUI()};sndUI();

/* ───────── 기록 보관: 이 기기 + (가능하면) 계정 ───────── */
let hdoc=null,hsave=Promise.resolve();
/* 기록 점수는 수순을 다시 계산한 값과 같을 때만 인정. 한 번 확인한 기록은 지문을 남겨 다시 계산하지 않음 */
const okMemo=new Map(),okRec=r=>{if(!r||typeof r.id!=='string'||typeof r.code!=='string'||!Number.isFinite(r.score)||!Number.isFinite(r.at))return false;const k=mark(r.code+':'+r.score);if(r.k===k)return true;let v=okMemo.get(r.code);if(v===undefined){v=decode(r.code)?.score;okMemo.set(r.code,v)}if(v!==r.score)return false;r.k=k;return true};
const merge=(a,b)=>{const m=new Map();[...b,...a].filter(okRec).forEach(r=>m.set(r.id,r));return[...m.values()].sort((x,y)=>y.at-x.at).slice(0,40)};
const pushHist=()=>{hist=merge(hist,store.get('hist',[]));store.set('hist',hist);if(hdoc){const l=JSON.parse(JSON.stringify(hist)),w=JSON.parse(JSON.stringify(rw));hsave=hsave.then(()=>hdoc.set({list:l,rw:w})).catch(()=>{})}};
function addRec(S,mode,vs){if(!S.moves.length)return null;const r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),mode,score:S.score,name:nick(),code:encode(nick(),S)};if(vs)r.vs=vs;const dup=hist.find(h=>h.code===r.code);if(dup&&mode==='solo')return dup;hist=merge([r],hist);pushHist();return r}
hist=merge(hist,[]);
/* 단계가 생기기 전 기록은 점수가 훨씬 잘 나와서 최고 기록에 넣지 않음 (내 기록 목록에는 남음) */
const best=()=>hist.reduce((a,r)=>/^JB1[01]\./.test(r.code)?Math.max(a,r.score):a,0);
(async()=>{try{const[db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);const id=await user?.id?.();if(db)shared={db,id};if(!db||!id)return;
  const d=db.doc('data/users/'+id+'/history');
  const off=d.onSnapshot(s=>{if(s.metadata.fromCache)return;const old=s.exists?(s.data().list||[]):[];const first=!hdoc,or=cleanRw(s.exists?s.data().rw:null);hdoc=d;const pt=rw.theme,ps=rw.skin;sync();rw=mergeRw(rw,or);if(first&&!store.get('wallet',null)){rw.theme=or.theme;rw.skin=or.skin}writeRw();if(rw.theme!==pt)applyTheme();if(rw.skin!==ps||rw.theme!==pt){bake(rw.skin);redraw()}hist=merge(hist,old);store.set('hist',hist);if(first&&(rw.earned>or.earned||rw.adv.w>or.adv.w||rw.adv.w===or.adv.w&&rw.adv.n>or.adv.n||hist.some(r=>!old.some(o=>o.id===r.id))))pushHist();if(!$('home').hidden)home()},()=>{hdoc=null});
}catch(e){}})();

/* ───────── 전체 순위: 한 사람당 최고 점수 하나. 점수는 수순을 다시 계산해 확인하고, 연습할 수 있는 기록 대결은 제외 ───────── */
const RULES=[10],rkCache=new Map();let pid=store.get('pid','');if(!/^[a-z0-9]{12,24}$/.test(pid)){pid=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>(x%36).toString(36)).join('');store.set('pid',pid)}
function rkRead(e){
  if(!e||typeof e.p!=='string'||e.p.length>120||typeof e.c!=='string'||e.c.length>2600||!Number.isFinite(e.t))return null;
  let d=rkCache.get(e.c);if(d===undefined){const o=decode(e.c);d=o&&o.code===e.c&&RULES.includes(o.v)&&!o.cont?{name:o.name,score:o.score}:null;if(rkCache.size>400)rkCache.clear();rkCache.set(e.c,d)}
  return d&&{p:e.p,c:e.c,t:e.t,...d}}
function rkTop(list){
  const P=new Map(),K=new Set();
  for(const e of list.map(rkRead).filter(Boolean).sort((a,b)=>b.score-a.score||a.t-b.t)){const k=e.c.split('.').slice(2).join('.');if(P.has(e.p)||K.has(k))continue;P.set(e.p,e);K.add(k);if(P.size===5)break}
  return[...P.values()]}
const rkPack=l=>l.map(({p,c,t})=>({p,c,t}));
let shared=null,rkStop=null;
/* cb(목록, 상태) 상태: wait 불러오는 중, ok, ro 내 점수는 저장 못 함, off 연결 안 됨 */
function rankSync(mine,cb){
  rkStop?.();let live=true,list=rkTop([...store.get('rank',[]),...(mine&&window.JBNet?[mine]:[])]);
  const put=(l,st)=>{if(!live)return;list=l;store.set('rank',rkPack(l));cb(l,st)};
  if(window.JBNet){cb(list,'wait');const b=JBNet.board(()=>rkPack(list),got=>{put(rkTop([...list,...got]),'ok');return rkPack(list)},()=>live&&cb(list,'ok'),()=>live&&cb(list,'off'));rkStop=()=>{live=false;b()};return}
  rkStop=()=>{live=false};
  if(!shared){cb([],'off');return}
  cb([],'wait');(async()=>{const{db,id}=shared;let st='ok',me=null;
    if(mine&&id){me={p:id,c:mine.c,t:mine.t};try{const d=db.doc('scores/'+id),q=await d.get(),old=q.exists?rkRead({...q.data(),p:id}):null,now=rkRead(me);if(now&&(!old||now.score>old.score))await d.set({c:me.c,t:me.t,s:now.score})}catch(e){st='ro'}}else if(mine)st='ro';
    try{const q=await db.collection('scores').orderBy('s','desc').limit(40).get();put(rkTop(q.docs.map(d=>({...d.data(),p:d.id}))),st)}catch(e){if(live)cb([],'off')}})();
}
function showRank(r){
  const box=$('rk');if(!box)return;const rc=r?cut(r.code):'',cont=r&&rc!==r.code,mine=r&&G.mode!=='ghost'?{p:pid,c:rc,t:r.at}:null,sc=cont?decode(rc)?.score||0:r?.score||0;
  rankSync(mine,(l,st)=>{if($('rk')!==box)return;const id=window.JBNet?pid:shared?.id,i=l.findIndex(e=>e.p===id);
    const note=st==='wait'?'순위를 불러오는 중이에요…':st==='off'?(l.length?'지금 연결할 수 없어서 마지막으로 본 순위예요.':'지금은 순위를 불러올 수 없어요.'):st==='ro'?'공개 링크로 들어오면 내 점수는 순위에 저장되지 않아요.':!l.length?'아직 순위가 없어요. 첫 번째 주인공이 되어 보세요.':G?.mode==='ghost'?'기록 대결 점수는 순위에 들어가지 않아요.':cont?'순위에는 이어하기 전 점수 '+fmt(sc)+'점이 쓰여요.':i<0&&l.length===5&&mine?'5위까지 '+fmt(Math.max(1,l[4].score-sc+1))+'점 남았어요.':'닉네임과 최고 점수가 모두에게 보여요.';
    box.innerHTML='<h3>전체 순위</h3><ol>'+l.map((e,n)=>`<li class="${n===i?'me':''}"><b>${n+1}</b><span>${esc(e.name)}${n===i?' (나)':''}</span><b>${fmt(e.score)}</b></li>`).join('')+'</ol><small>'+note+'</small>'})}

/* ───────── 그리기 ───────── */
$('board').innerHTML='<i></i>'.repeat(64)+'<div id="pop" class="num"></div>';
$('mini').innerHTML='<i></i>'.repeat(64);
const cells=[...$('board').children].slice(0,64),minis=[...$('mini').children];
/* 블록은 시작할 때 한 번만 그림으로 구워 두고 계속 재사용 */
const SPR={};
/* ───────── 블록 모양 그림: 한 칸(112x112)을 블록 색으로 그림. ci는 색 번호(음식은 색마다 다른 음식) ───────── */
/* 모든 모양의 바깥 둥글기는 기본(입체) 블록과 같음 */
const RAD=13;
/* 색 섞기: t가 +면 흰색, -면 검정 쪽으로 */
const tone=(h,t,to=t>0?[255,255,255]:[24,20,32])=>'rgb('+[1,3,5].map((i,k)=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(v+(to[k]-v)*Math.abs(t))}).join()+')';
/* 동물, 음식이 놓이는 밝은 바탕 칸 */
const base=(g,c)=>{g.fillStyle=tone(c,-.12);g.fillRect(0,0,112,112);g.fillStyle=tone(c,.5);g.beginPath();g.roundRect?g.roundRect(0,0,112,107,RAD):g.rect(0,0,112,107);g.fill()};
const ART={
  choco(g,c,ci,u){g.fillStyle=tone(c,-.34);g.fillRect(0,0,112,112);u.poly(tone(c,.38),[4,4],[108,4],[90,22],[22,22]);u.poly(tone(c,.16),[4,4],[22,22],[22,90],[4,108]);u.poly(tone(c,-.2),[108,4],[108,108],[90,90],[90,22]);u.poly(tone(c,-.42),[4,108],[22,90],[90,90],[108,108]);g.fillStyle=c;g.fillRect(22,22,68,68);
    g.lineCap='round';g.lineWidth=6;g.strokeStyle=tone(c,-.26);g.strokeRect(32,34,48,46);g.strokeStyle=tone(c,.3);g.lineWidth=3;g.strokeRect(31,32,48,46);u.poly('#ffffff4d',[24,24],[52,24],[24,52])},
  pixel(g,c,ci,u){const M=['11111113','12222223','12000003','10000003','10000003','10000003','13333333','33333333'],T={0:c,1:tone(c,.6),2:tone(c,.28),3:tone(c,-.38)};M.forEach((row,y)=>[...row].forEach((v,x)=>{g.fillStyle=T[v];g.fillRect(x*14,y*14,14,14)}));g.fillStyle='#fff';g.fillRect(28,28,14,14)},
  zoo(g,c,ci,u){base(g,c);g.translate(56,57);g.scale(.86,.86);g.translate(-56,-58);const d=tone(c,-.28),li=tone(c,.5),k='#2a1f24',el=(x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
    /* 곰, 토끼, 고양이, 강아지, 돼지 */
    if(ci===0)for(const s of[-1,1]){u.dot(56+s*36,24,20,d);u.dot(56+s*36,24,12,li)}
    else if(ci===1)for(const s of[-1,1]){el(56+s*22,26,13,26,d,s*.12);el(56+s*22,28,7,19,'#f5a9b4',s*.12)}
    else if(ci===2)for(const s of[-1,1]){u.poly(d,[56+s*46,2],[56+s*50,54],[56+s*8,28]);u.poly('#f5a9b4',[56+s*41,14],[56+s*42,42],[56+s*20,28])}
    else if(ci===4)for(const s of[-1,1])u.poly(d,[56+s*46,6],[56+s*46,46],[56+s*12,24]);
    const y0=ci===1?70:62,ry=ci===1?40:48;el(56,y0+2,52,ry,d);el(56,y0,52,ry,c);el(40,y0-ry*.62,16,6,'#ffffff40',-.25);
    if(ci===3)for(const s of[-1,1])el(56+s*43,50,13,30,d,-s*.22);
    const ey=y0-6;for(const s of[-1,1]){u.dot(56+s*22,ey,7.5,k);u.dot(56+s*22+2,ey-3,2.6,'#fff');el(56+s*34,ey+15,7,4.5,'#ff7f8f8c')}
    g.strokeStyle=k;g.lineWidth=3.5;g.lineCap='round';
    if(ci===4){el(56,y0+13,17,12,li);u.dot(50,y0+13,3.4,k);u.dot(62,y0+13,3.4,k)}
    else{if(ci===0||ci===3)el(56,y0+15,19,14,li);el(56,y0+9,ci===2||ci===1?4.5:7,ci===2||ci===1?3.4:5,ci===1||ci===2?'#e8788a':k);g.beginPath();g.arc(50,y0+15,6,0,2.6);g.stroke();g.beginPath();g.arc(62,y0+15,6,.54,3.14);g.stroke()}
    if(ci===2){g.lineWidth=2.4;for(const s of[-1,1])for(const t of[-3,5]){g.beginPath();g.moveTo(56+s*32,y0+9+t/2);g.lineTo(56+s*47,y0+7+t);g.stroke()}}},
  flat(g,c){g.fillStyle=c;g.fillRect(0,0,112,112);g.strokeStyle=tone(c,-.14);g.lineWidth=5;g.beginPath();g.roundRect?g.roundRect(1,1,110,110,13):g.rect(1,1,110,110);g.stroke()},
  brick(g,c,ci,u){g.fillStyle=c;g.fillRect(0,0,112,112);u.poly(tone(c,.35),[0,0],[112,0],[107,5],[5,5],[5,107],[0,112]);u.poly(tone(c,-.32),[112,0],[112,112],[0,112],[5,107],[107,107],[107,5]);g.fillStyle=c;g.fillRect(5,5,102,102);
    const s=g.createRadialGradient(66,68,20,66,68,44);s.addColorStop(0,tone(c,-.5));s.addColorStop(1,c);g.fillStyle=s;g.beginPath();g.arc(65,67,42,0,7);g.fill();
    u.dot(56,56,32,tone(c,.45));u.dot(57.5,57.5,31,tone(c,-.18));const l=g.createLinearGradient(30,30,80,84);l.addColorStop(0,tone(c,.26));l.addColorStop(1,tone(c,.04));u.dot(56.5,56.5,29,l)},
  /* 보석: 네모 칸 전체를 깎은 면으로 채움. 바깥 여덟 면(네 변 + 네 모서리)과 가운데 큰 면 */
  gem(g,c,ci,u){g.fillStyle=c;g.fillRect(0,0,112,112);
    const O=[[34,0],[78,0],[112,34],[112,78],[78,112],[34,112],[0,78],[0,34]],I=[[40,25],[72,25],[87,40],[87,72],[72,87],[40,87],[25,72],[25,40]],K={1:[112,0],3:[112,112],5:[0,112],7:[0,0]},T=[.6,.3,-.04,-.26,-.4,-.26,.1,.46];
    O.forEach((o,i)=>{const n=(i+1)%8,k=K[i],t=T[i],m=k?[(k[0]*3+112-k[0])/4,(k[1]*3+112-k[1])/4]:[(o[0]+O[n][0])/2,(o[1]+O[n][1])/2];
      if(k){u.poly(tone(c,t+.1),o,k,I[i]);u.poly(tone(c,t-.08),k,O[n],I[n]);u.poly(tone(c,Math.min(.8,t+.24)),k,I[n],I[i])}
      else{u.poly(tone(c,t),o,O[n],I[n],I[i]);u.poly(tone(c,Math.min(.8,t+.17)),m,I[n],I[i])}});
    const l=g.createLinearGradient(25,25,87,87);l.addColorStop(0,tone(c,.55));l.addColorStop(.5,tone(c,.12));l.addColorStop(1,tone(c,-.08));u.poly(l,...I);u.poly('#ffffff6b',[40,25],[60,25],[25,60],[25,40]);u.poly('#ffffff2e',[70,25],[72,25],[80,33],[33,80],[25,72],[25,70]);
    g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const r=i%2?3:14,a=i*Math.PI/4;g.lineTo(88+r*Math.sin(a),24-r*Math.cos(a))}g.fill()},
  food(g,c,ci,u){const d=tone(c,-.3),li=tone(c,.4),R=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
    const plate=()=>{base(g,c);g.translate(56,56);g.scale(.88,.88);g.translate(-56,-56)};
    if(ci===0){ /* 도넛 */plate();u.dot(56,58,53,'#a8672f');u.dot(56,56,52,'#dca261');g.fillStyle=c;g.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.2832,r=45+2.6*Math.sin(a*7);g.lineTo(56+r*Math.cos(a),54+r*Math.sin(a))}g.fill();g.strokeStyle='#ffffff73';g.lineWidth=6;g.lineCap='round';g.beginPath();g.arc(56,54,37,3.5,4.6);g.stroke();
      g.lineWidth=5;[[30,40,1],[44,22,0],[72,22,2],[90,44,1],[86,70,0],[70,88,2],[40,88,1],[24,66,2]].forEach(([x,y,k])=>{g.strokeStyle=['#fff6dc','#ffd257','#8fd6e8'][k];g.beginPath();g.moveTo(x-3,y-3+k*3);g.lineTo(x+4,y+3-k*2);g.stroke()});u.dot(56,55,17,'#a8672f');u.dot(56,57,14,'#0000004d')}
    else if(ci===1){ /* 달걀 토스트 */R(0,0,112,112,0,'#a8672f');R(0,0,112,107,RAD,'#c98744');R(9,9,94,90,9,tone(c,.12));g.fillStyle='#fff';g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,r=33+3.5*Math.sin(a*3+1)+2*Math.cos(a*5);g.lineTo(56+r*Math.cos(a),55+r*Math.sin(a))}g.fill();u.dot(57,57,16,'#e8950f');u.dot(56,55,15.5,'#ffbd33');u.dot(50,49,4.5,'#fff3c9')}
    else if(ci===2){ /* 마카롱 */plate();R(5,60,102,46,24,d);R(5,56,102,44,24,c);R(9,46,94,20,9,'#fff6e2');g.fillStyle=d;for(let i=0;i<11;i++)u.dot(13+i*8.6,48,5,d);R(5,6,102,42,30,c);R(5,6,102,38,30,tone(c,.12));R(22,13,42,9,5,'#ffffff8c');for(let i=0;i<11;i++)u.dot(13+i*8.6,66,4.6,tone(c,-.18))}
    else if(ci===3){ /* 와플 */R(0,0,112,112,0,d);R(0,0,112,108,RAD,c);for(let y=0;y<3;y++)for(let x=0;x<3;x++){const X=13+x*30,Y=13+y*30;R(X,Y,25,25,6,d);R(X+3,Y+5,22,20,5,tone(c,-.14))}R(38,34,38,34,9,'#e2a51f');R(38,31,38,33,9,'#ffe07a');R(43,35,16,6,3,'#fff6cf')}
    else{ /* 초코칩 쿠키 */plate();u.dot(56,58,53,d);u.dot(56,55,52,c);u.dot(50,48,40,tone(c,.1));[[34,34,8],[66,28,7],[86,52,8],[58,56,9],[30,64,7],[48,86,8],[78,82,7]].forEach(([x,y,r])=>{u.dot(x,y+1.5,r,'#2a1510');u.dot(x-1,y-.5,r-1.5,'#5a3020');u.dot(x-2.5,y-3,1.8,'#ffffff8c')})}},
  cakes(g,c,ci,u){const cr='#fffaf0';g.fillStyle=c;g.fillRect(0,0,112,112);g.fillStyle=tone(c,-.2);g.fillRect(0,96,112,16);g.fillStyle=cr;g.fillRect(0,68,112,11);g.fillStyle=tone(c,-.16);for(const[x,y]of[[14,60],[36,64],[62,61],[90,63],[22,88],[48,90],[74,87],[98,90]])u.dot(x,y,2.6,tone(c,-.22));
    g.fillStyle='#0000001f';g.beginPath();g.rect(0,0,112,42);[[10,48],[33,58],[56,47],[79,60],[102,50]].forEach(([x,y])=>{g.rect(x-11,30,22,y-30);g.moveTo(x+11,y);g.arc(x,y,11,0,Math.PI)});g.fill();
    g.fillStyle=cr;g.beginPath();g.rect(0,0,112,38);[[10,43],[33,53],[56,42],[79,55],[102,45]].forEach(([x,y])=>{g.rect(x-11,28,22,y-28);g.moveTo(x+11,y);g.arc(x,y,11,0,Math.PI)});g.fill();g.fillStyle='#e9dcc4';g.fillRect(0,0,112,4);
    u.dot(56,27,18,'#a3121c');u.dot(55,25,17,'#d9222e');u.dot(49,19,4.5,'#ffc2c2');g.strokeStyle='#4f7a35';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(57,11);g.quadraticCurveTo(62,3,72,5);g.stroke()},
  /* 복슬 털: 가는 털을 아래부터 겹겹이 빗어 내리고, 가장자리를 어둡게 해 폭신하게 부푼 느낌 */
  fur(g,c,ci,u){const r=rng(ci*97+11);g.fillStyle=tone(c,-.15);g.fillRect(0,0,112,112);g.lineCap='round';
    for(let y=122;y>-14;y-=3)for(let x=-6;x<118;x+=2.5){const X=x+r()*3,Y=y+r()*4-6,n=noise(X/17,Y/21,ci*4+3),a=1.57+(noise(X/30,Y/30,ci*4)-.5)*2.4+(n-.5)*1.2,L=12+r()*8,v=(56-Y)/56*.12+(n-.5)*.62+(r()-.5)*.24+.1;
      g.strokeStyle=tone(c,Math.max(-.34,Math.min(.66,v)));g.lineWidth=.9+r()*.9;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a-.35)*L*.6,Y+Math.sin(a-.35)*L*.6,X+Math.cos(a)*L,Y+Math.sin(a)*L);g.stroke()}
    let l=g.createRadialGradient(48,42,30,54,52,82);l.addColorStop(0,'#1f2d4c00');l.addColorStop(1,'#1f2d4c66');g.fillStyle=l;g.fillRect(0,0,112,112);
    l=g.createRadialGradient(42,32,0,42,32,46);l.addColorStop(0,'#ffffff4d');l.addColorStop(1,'#ffffff00');g.fillStyle=l;g.fillRect(0,0,112,112)}
};
/* ───────── 질감 그림: 한 점씩 높이와 빛을 계산해 실제 재질처럼 보이게 함 ───────── */
const lumOf=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const NZ=(()=>{const r=rng(20261231);return Float32Array.from({length:4096},r)})();
const mixN=(a,b,t)=>a+(b-a)*t,sat=v=>v<0?0:v>1?1:v,ease=(a,b,v)=>{const t=sat((v-a)/(b-a));return t*t*(3-2*t)};
const noise=(x,y,s=0)=>{const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(i,j)=>NZ[((X+i)*73+(Y+j)*641+s*197)&4095];return mixN(mixN(q(0,0),q(1,0),u),mixN(q(0,1),q(1,1),u),v)};
const cloud=(x,y,s)=>noise(x,y,s)*.55+noise(x*2.1,y*2.1,s+3)*.3+noise(x*4.3,y*4.3,s+7)*.15;
/* 모서리가 둥근 네모 안쪽으로 들어온 거리 */
const inBox=(x,y,m,r)=>{const a=Math.abs(x-56)-(56-m-r),b=Math.abs(y-56)-(56-m-r);return r-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(Math.max(a,b),0)};
/* 모서리는 덜 둥글어도 표면은 매끈하게 부풀도록, 가장자리에서 들어온 정도를 부드럽게 잰 값 */
const soft=(x,y,p=9)=>55*(1-(Math.abs((x-56)/55)**p+Math.abs((y-56)/55)**p)**(1/p));
const rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>[mixN(a[0],b[0],t),mixN(a[1],b[1],t),mixN(a[2],b[2],t)];
const WHT=[255,255,255],DRK=[22,16,28];
/* H(x,y)=높이, C(x,y,빛,반짝임,높이)=색. 빛은 왼쪽 위에서 옴. */
function relief(g,H,C,shine=30){
  /* Z: 표면의 맨 끝이 잘린 모서리에 걸리지 않게 살짝 키움 */
  const Z=v=>56+(v-56)*.965,N=112,h=new Float32Array((N+2)*(N+2)),W=N+2;for(let y=0;y<W;y++)for(let x=0;x<W;x++)h[y*W+x]=H(Z(x-.5),Z(y-.5));
  const im=g.createImageData(N,N),o=im.data;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=(y+1)*W+x+1,nx=(h[q-1]-h[q+1])/2,ny=(h[q-W]-h[q+W])/2,l=1/Math.hypot(nx,ny,1);
    const d=(-nx*.45-ny*.65+.62)*l,s=Math.pow(sat((-nx*.27-ny*.4+.88)*l),shine),c=C(Z(x+.5),Z(y+.5),d,s,h[q]),i=(y*N+x)*4;o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];o[i+3]=255}
  const t=document.createElement('canvas');t.width=t.height=N;t.getContext('2d').putImageData(im,0,0);g.drawImage(t,0,0)}
/* 빛 d(평평한 곳=.62)를 색에 입히기 */
const lightOn=(c,d,k=1)=>{const t=(d-.62)*k;return t>0?blend(c,WHT,Math.min(.75,t)):blend(c,DRK,Math.min(.75,-t))};
const PIPS=[[[56,56]],[[34,78],[78,34]],[[32,80],[56,56],[80,32]],[[34,34],[78,34],[34,78],[78,78]],[[33,33],[79,33],[56,56],[33,79],[79,79]]];
Object.assign(ART,{
  /* 주사위: 색마다 눈의 수가 다르고, 진주·상아·투명 재질이 번갈아 나옴 */
  dice(g,c,ci){const C0=rgbOf(c),L=lumOf(c),pip=L>.3?blend(C0,DRK,.78):ci%2?[246,240,226]:[240,205,120],P=PIPS[ci],ed=(x,y)=>inBox(x,y,0,RAD);
    relief(g,(x,y)=>{let h=15*Math.sqrt(1-(1-sat(soft(x,y)/20))**2);for(const[a,b]of P){const r=Math.hypot(x-a,y-b);if(r<11)h-=5*Math.sqrt(1-(r/11)**2)}return h},(x,y,d,s)=>{
      let k=C0;if(ci%3===0){const v=cloud(x/30+noise(x/40,y/40,5)*2.4,y/52,ci);k=blend(blend(C0,WHT,ease(.5,.72,v)*.34),DRK,ease(.5,.26,v)*.26)}else if(ci%3===2){const e=sat(ed(x,y)/46);k=blend(blend(C0,WHT,.26),blend(C0,DRK,.2),e);k=blend(k,WHT,ease(66,112,y)*.22)}else k=blend(C0,WHT,.05+noise(x/9,y/9,2)*.04);
      let m=0;for(const[a,b]of P)m=Math.max(m,sat(11.5-Math.hypot(x-a,y-b)));return blend(lightOn(blend(k,pip,m),d,1.05),WHT,sat(s*.6))},26)},
  /* 키보드: 넓은 치마와 오목한 윗면, 무광 */
  key(g,c,ci,u){const C0=rgbOf(c),ed=(x,y)=>inBox(x,y,0,RAD),top=(x,y)=>{const a=Math.abs(x-56)-23,b=Math.abs(y-50)-23;return 14-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(Math.max(a,b),0)};
    relief(g,(x,y)=>ease(0,9,ed(x,y))*5+15*ease(-20,3,top(x,y))-(top(x,y)>0?3.4*(1-((x-56)/38)**2)*sat(top(x,y)/12):0),(x,y,d,s)=>{const t=ease(-3,3,top(x,y));let k=blend(blend(C0,DRK,.1),blend(C0,WHT,.08),t);k=blend(k,DRK,(1-t)*ease(66,112,y)*.3);k=lightOn(k,d,.8);const n=(NZ[(x|0)*53+(y|0)*907&4095]-.5)*9;return[k[0]+n,k[1]+n,k[2]+n].map((v,i)=>mixN(v,255,s*.13))},14);
    g.strokeStyle=g.fillStyle=lumOf(c)>.26?tone(c,-.76):'#fbf6ea';g.lineWidth=6;g.lineCap='round';g.lineJoin='round';const ln=(...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
    if(ci===0)for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.sin(a),y=Math.cos(a);ln([56+x*5,50+y*5],[56+x*13,50+y*13]);u.dot(56+x*15,50+y*15,5,g.fillStyle)}
    else if(ci===2){ln([56,35],[56,65]);ln([41,50],[71,50])}else if(ci===3){ln([38,50],[73,50]);ln([61,38],[73,50],[61,62])}else if(ci===4){g.beginPath();g.arc(56,50,13,0,7);g.stroke()}},
  /* 원목: 모서리를 깎은 나무 조각, 결은 색마다 다르게 */
  wood(g,c,ci){const C0=rgbOf(c),F=(x,y)=>{const e=Math.min(x,y,112-x,112-y);return Math.min(e,11)*.62};
    relief(g,F,(x,y,d,s)=>{const bend=noise(x/60,y/90,ci*5)*9,w=x+bend,gr=cloud(w/3.6,y/90,ci+2),ring=.5+.5*Math.sin(w*.4+noise(x/50,y/80,ci+9)*9),fine=NZ[(w*1.7|0)*31+(y/13|0)*7+ci*99&4095];
      let k=blend(C0,[255,224,160],.13);k=blend(k,[92,46,14],ease(.45,.85,gr)*.26+ring**5*.12+fine*.06);k=blend(k,WHT,ease(.42,.2,gr)*.14+.03);return blend(lightOn(k,d,1.25),WHT,s*.09)},20)},
  /* 유리 블록: 두꺼운 테두리 안에 물결치는 유리 */
  glass(g,c,ci,u){const C0=rgbOf(c),ed=(x,y)=>inBox(x,y,0,RAD),wv=(x,y)=>{const a=noise(x/30,y/24,ci*3)*1.9,b=noise(x/24,y/34,ci*3+4)*1.5;return noise(x/34+y/46+a,y/15-x/44+b,ci*3+1)*.72+noise(x/15+a,y/8+b,ci*3+2)*.28},fr=(x,y)=>14+(noise(x/12,y/12,ci+20)-.5)*4;
    relief(g,(x,y)=>{const e=ed(x,y);return ease(0,6,e)*5-ease(fr(x,y)-4,fr(x,y)+1,e)*4+(e>14?wv(x,y)*7:0)},(x,y,d,s)=>{const e=ed(x,y),v=wv(x,y),f=fr(x,y);let k=blend(C0,WHT,.24+ease(100,10,x+y-56)*.12);
      if(e>f-1){k=blend(k,blend(C0,DRK,.45),ease(.5,.3,v)*.55);k=blend(k,WHT,ease(.52,.62,v)*.38+ease(.66,.74,v)*.45);k=blend(k,blend(C0,DRK,.4),ease(f+7,f-1,e)*.42)}else{k=blend(k,WHT,ease(2,5,e)*ease(9,5,e)*.5);k=blend(k,blend(C0,DRK,.5),ease(f-5,f-1,e)*.5+ease(2,0,e)*.35)}
      return blend(lightOn(k,d,.45),WHT,sat(s*.3))},40);
    g.lineCap='round';g.strokeStyle='#ffffffe6';g.lineWidth=3.4;g.beginPath();g.moveTo(9,46);g.lineTo(9,12);g.quadraticCurveTo(9,9,12,9);g.lineTo(58,9);g.stroke();g.strokeStyle='#ffffff99';g.lineWidth=2.6;g.beginPath();g.moveTo(103,70);g.lineTo(103,103);g.lineTo(76,103);g.stroke()},
  /* 얼음: 가장자리는 맑고 속은 뿌옇게, 기포와 금 */
  ice(g,c,ci,u){const C0=rgbOf(c),r=rng(ci*77+9),B=Array.from({length:10},(_,i)=>[24+r()*64,24+r()*64,i<2?9+r()*6:1.8+r()*3]),ed=(x,y)=>inBox(x,y,0,RAD)+(noise(x/17,y/17,ci+30)-.5)*2.6;
    relief(g,(x,y)=>14*Math.sqrt(1-(1-sat(ed(x,y)/18))**2)+cloud(x/30,y/30,ci+40)*10,(x,y,d,s)=>{const e=ed(x,y),v=cloud(x/26+noise(x/30,y/30,ci+52),y/30,ci+50);let k=blend(C0,[224,243,255],.42);k=blend(k,blend(C0,DRK,.16),ease(15,3,e)*.5);k=blend(k,[246,251,255],ease(.38,.7,v)*ease(8,30,e)*.62);k=blend(k,WHT,ease(6,3.4,e)*ease(.6,3,e)*.6);
      const cr=Math.abs(noise(x/34+y/46,y/30-x/60,ci+61)-.5);k=blend(k,WHT,ease(.016,0,cr)*.6*ease(4,14,e));k=lightOn(k,d,.6);
      for(const[a,b,q]of B){const t=Math.hypot(x-a,y-b)/q;if(t<1.1){k=blend(k,blend(C0,DRK,.3),ease(.55,.95,t)*ease(1.1,.98,t)*(q>8?.32:.45));k=blend(k,WHT,ease(.42,.1,Math.hypot((x-a)/q+.38,(y-b)/q+.42))*.8)}}return blend(k,WHT,sat(s*.8))},34);
    g.strokeStyle='#ffffffcc';g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(15,40);g.quadraticCurveTo(14,15,38,14);g.stroke();u.dot(50,14,2.6,'#ffffffcc')},
  /* 설탕 젤리: 알갱이가 붙은 표면 */
  sugar(g,c,ci){const C0=rgbOf(c),G=4.1,pt=(i,j)=>[(i+NZ[i*57+j*311+ci&4095])*G,(j+NZ[i*91+j*173+ci*7&4095])*G,NZ[i*23+j*719+ci*3&4095]],ed=(x,y)=>inBox(x,y,0,RAD)+(noise(x/3,y/3,ci+70)-.5)*4.4;
    const near=(x,y)=>{const X=x/G|0,Y=y/G|0;let m=99,v=0,a=0,b=0;for(let j=Y-1;j<Y+2;j++)for(let i=X-1;i<X+2;i++){const p=pt(i+2,j+2),t=Math.hypot(p[0]-2*G-x,p[1]-2*G-y);if(t<m){m=t;v=p[2];a=p[0]-2*G-x;b=p[1]-2*G-y}}return[m,v,a,b]};
    relief(g,(x,y)=>15*Math.sqrt(1-(1-sat(soft(x,y)/27))**2),(x,y,d,s)=>{const[m,v,a,b]=near(x,y),e=soft(x,y),f=(a+b)/G;const mx=(C0[0]+C0[1]+C0[2])/3;let k=C0.map(q=>Math.max(0,Math.min(255,mx+(q-mx)*1.3)));k=blend(k,WHT,ease(22,0,e)*.36+.04);k=lightOn(k,d,.75);k=blend(k,v>.5?WHT:DRK,Math.abs(v-.5)*(v>.5?.62:.34)*(1.15-m/G));k=f>0?blend(k,WHT,f*.2):blend(k,DRK,-f*.13);if(v>.9)k=blend(k,WHT,sat(1.25-m/1.7)*.95);return blend(k,WHT,s*.12)},10)},
  /* 투명 젤리: 가장자리가 진하고 아래로 빛이 고이는 맑은 사탕 */
  bub(g,c,ci,u){const C0=rgbOf(c),ed=(x,y)=>inBox(x,y,0,RAD);
    relief(g,()=>0,(x,y)=>{const e=soft(x,y);let k=blend(C0,WHT,.16+ease(46,104,y)*.34);k=blend(k,blend(C0,DRK,.42),ease(15,2,e)*.6);k=blend(k,WHT,ease(6,3,e)*ease(0,2.4,e)*.4*ease(40,100,y));return blend(k,blend(C0,DRK,.2),ease(.6,.35,noise(x/46,y/20,ci+80))*.22)});
    const l=g.createLinearGradient(0,8,0,34);l.addColorStop(0,'#ffffffe6');l.addColorStop(1,'#ffffff1f');g.fillStyle=l;g.beginPath();g.roundRect?g.roundRect(13,9,86,24,11):g.rect(13,9,86,24);g.fill();g.strokeStyle='#ffffff99';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(101,80);g.quadraticCurveTo(101,101,80,101);g.stroke()},
  /* 말랑 젤리: 색이 번지는 반투명 풍선 같은 표면 */
  gloss(g,c,ci,u){const C0=rgbOf(c),W=[C0[0]*.75+70,C0[1]*.8+42,C0[2]*.62],K=[C0[0]*.7+20,C0[1]*.82+30,C0[2]*.75+70],ed=(x,y)=>inBox(x,y,0,RAD);
    relief(g,(x,y)=>24*Math.sqrt(1-(1-sat(soft(x,y)/34))**2),(x,y,d,s)=>{const t=(x*.35+y)/150,gl=sat(1-Math.hypot((x-62)/42,(y-86)/22));let k=blend(blend(C0,K,ease(.55,.05,t)*.5),W,ease(.35,.95,t)*.55);k=lightOn(k,d,.55);k=blend(k,WHT,gl*gl*.6+.06);return blend(k,WHT,ease(7,0,soft(x,y))*.24)});
    g.lineCap='round';g.shadowColor='#fff';g.shadowBlur=5;g.strokeStyle='#ffffffd9';g.lineWidth=7;g.beginPath();g.moveTo(17,34);g.quadraticCurveTo(18,17,46,15);g.stroke();g.shadowBlur=0;u.dot(61,15,3.6,'#ffffffd9')},
  /* 반짝 유리: 속에 반짝이가 떠 있는 투명한 네모 유리 */
  ball(g,c,ci,u){const C0=rgbOf(c),r=rng(ci*53+17),ed=(x,y)=>inBox(x,y,0,RAD),SP=[[255,255,255],[255,236,170],[190,240,255],[255,200,235]],V=C0.map((v,i)=>v*.72+[70,30,86][i]*.5);
    relief(g,()=>0,(x,y)=>{const e=soft(x,y),q=(y-56)/55,ln=66+Math.sin(x/19+ci)*4-((x-56)/22)**2;let k=blend(C0,WHT,.16);k=blend(k,blend(V,DRK,.3),ease(66,20,y+noise(x/20,y/20,ci)*22)*.55);const sw=cloud(x/26+noise(x/24,y/24,ci+5)*1.6,y/13,ci+8);if(y>ln)k=blend(k,WHT,ease(.42,.7,sw)*.6);else k=blend(k,WHT,ease(.58,.76,noise(x/19,y/27,ci+11))*.42);
      k=blend(k,WHT,ease(3,0,Math.abs(y-ln))*.4*ease(2,12,e));k=blend(k,blend(C0,DRK,.5),ease(9,3,e)*.5*ease(1.1,-.6,q));k=blend(k,WHT,ease(3.4,1.4,e)*.45+ease(16,3,e)*ease(.35,.95,q)*.5);return k});
    for(let i=0;i<44;i++){const x=11+r()*90,y=14+r()*88,w=SP[r()*4|0];g.globalAlpha=.55+r()*.45;u.dot(x,y,.7+r()*1.5,'rgb('+w.join()+')')}g.globalAlpha=1;
    const star=(x,y,z)=>{const l=g.createRadialGradient(x,y,0,x,y,z*.75);l.addColorStop(0,'#ffffffe6');l.addColorStop(1,'#ffffff00');g.fillStyle=l;g.fillRect(x-z,y-z,z*2,z*2);g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,t=i%2?z*.14:z;g.lineTo(x+t*Math.sin(a),y-t*Math.cos(a))}g.fill()};star(27,25,15);star(82,90,11);star(88,40,7)},
  /* 크리스털: 두꺼운 가장자리에서 빛이 꺾이는 투명한 큐브 */
  crys(g,c,ci,u){const C0=rgbOf(c),mx=(C0[0]+C0[1]+C0[2])/3,S=C0.map(q=>Math.max(0,Math.min(255,mx+(q-mx)*1.45))),ed=(x,y)=>inBox(x,y,0,RAD),bw=(x,y)=>18+(noise(x/28,y/28,ci+13)-.5)*7;
    relief(g,(x,y)=>{const e=ed(x,y);return 13*Math.sqrt(1-(1-sat(e/13))**2)-ease(bw(x,y)-5,bw(x,y)+3,e)*4},(x,y,d,s)=>{const e=ed(x,y),b=bw(x,y),a=Math.atan2(y-56,x-56);let k;
      if(e>b){k=blend(C0,WHT,.44);const p=noise(x/38+y/52,y/34-x/60,ci+21);k=blend(k,S,ease(.6,.42,p)*.42);k=blend(k,WHT,ease(.52,.58,p)*.3+ease(1,0,Math.hypot((x-66)/36,(y-76)/20))*.42)}
      else{const ca=Math.cos(a),sa=Math.sin(a),st=noise(ca*2.6+9,sa*2.6+e/5+9,ci+31),t2=noise(ca*4+30,sa*4+e/2.6+9,ci+37);k=blend(S,WHT,.12);k=blend(k,blend(S,DRK,.45),ease(.5,.25,st)*.55);k=blend(k,WHT,ease(.55,.72,st)*.7+ease(.62,.8,t2)*.3)}
      k=blend(k,WHT,ease(2.6,.4,Math.abs(e-b))*.6);k=blend(k,blend(S,DRK,.35),ease(2.4,0,e)*.45);return blend(lightOn(k,d,.4),WHT,sat(s*.55))},34);
    g.lineCap='round';g.strokeStyle='#ffffffe6';g.lineWidth=4;g.beginPath();g.moveTo(7,52);g.lineTo(7,20);g.quadraticCurveTo(7,7,20,7);g.lineTo(62,7);g.stroke();g.lineWidth=2.5;g.beginPath();g.moveTo(105,64);g.lineTo(105,94);g.quadraticCurveTo(105,105,94,105);g.lineTo(78,105);g.stroke()},
  /* 양갱: 은은한 두 색이 스며드는 새틴 표면 */
  yang(g,c,ci){const C0=rgbOf(c),P=blend(C0,[255,238,205],.68),ed=(x,y)=>inBox(x,y,0,RAD),an=[.4,2.2,-.7,1.3,3.4][ci];
    relief(g,(x,y)=>{const e=ed(x,y);return 10*Math.sqrt(1-(1-sat(e/13))**2)+noise(x/34,y/34,ci+90)*7},(x,y,d,s)=>{const p=((x-56)*Math.cos(an)+(y-56)*Math.sin(an))/56,t=ease(-.75,.85,p+noise(x/40,y/40,ci+95)*.5-.25),e=ed(x,y);let k=blend(blend(C0,DRK,.12),P,t);k=blend(k,P,ease(12,0,e)*.5);k=lightOn(k,d,.7);const n=(NZ[(x|0)*37+(y|0)*611&4095]-.5)*5;return[mixN(k[0]+n,255,s*.2),mixN(k[1]+n,255,s*.2),mixN(k[2]+n,255,s*.2)]},16)}
});
function bake(skin,into=SPR,only,th=rw.theme){const N=112,css=[],ink=inkOf(th);blkOf(th).forEach((col,ci)=>{{const it=0;
  const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  /* 네 면을 다른 밝기로 깎고, 가운데 면은 위가 살짝 밝게 */
  const B=16,M=N-B,face=(f,...q)=>{g.fillStyle=f;g.beginPath();q.forEach(([x,y])=>g.lineTo(x,y));g.fill()};
  g.save();
  if(ART[skin])ART[skin](g,col,ci,{dot,poly:face});else{
  g.fillStyle=col;g.fillRect(0,0,N,N);
  if(skin==='jelly'){const lg=g.createLinearGradient(0,0,0,N);lg.addColorStop(0,'#ffffff4d');lg.addColorStop(.5,'#ffffff00');lg.addColorStop(1,'#1f2d4c59');g.fillStyle=lg;g.fillRect(0,0,N,N);
    g.fillStyle='#ffffffa6';g.beginPath();g.ellipse(40,20,22,8,-.12,0,7);g.fill();dot(76,20,6,'#ffffffa6')}
  else{
  face('#ffffff8c',[0,0],[N,0],[M,B],[B,B]);face('#ffffff3d',[0,0],[B,B],[B,M],[0,N]);
  face('#1f2d4c30',[N,0],[N,N],[M,M],[M,B]);face('#1f2d4c73',[0,N],[B,M],[M,M],[N,N]);
  const lg=g.createLinearGradient(0,B,0,M);lg.addColorStop(0,'#ffffff30');lg.addColorStop(.55,'#ffffff00');lg.addColorStop(1,'#1f2d4c1a');g.fillStyle=lg;g.fillRect(B,B,M-B,M-B);
  }
  }
  if(skin==='face'&&!it){for(const x of[37,75]){dot(x,50,11,'#fff');dot(x+2,52,7,ink);dot(x+4,49,2.4,'#fff')}g.strokeStyle=ink;g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(56,65,11,.25,2.89);g.stroke()}
  /* 어떤 모양이든 마지막에 같은 둥근 네모로 잘라 냄 */
  g.restore();g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.beginPath();g.roundRect?g.roundRect(0,0,N,N,RAD):g.rect(0,0,N,N);g.fill();
  into[it*10+ci+1]=c;if(only)return;css.push('i.t.t'+(it*10+ci+1)+'{background-image:url('+c.toDataURL()+')}')}});
if(only)return into;for(let i=0;i<5;i++)css.push('.c'+(i+1)+'{--c:'+blkOf(th)[i]+'}');$('bk')?.remove();const st=document.createElement('style');st.id='bk';st.textContent=css.join('');document.head.append(st)}
bake(rw.skin);
const redraw=()=>{delete $('art').dataset.k;if(!$('home').hidden)hero();else if(G&&!drag)drawTray()};
const cls=v=>v?'t t'+v%10:'';
const setC=(e,c)=>{if(e.className!==c)e.className=c};
/* 조각 하나 = 캔버스 한 장. 끌 때는 이 한 장의 위치만 바뀜 */
function pieceCanvas(p,z,sh=0,set=SPR){const q=SHAPES[p.s],d=Math.min(window.devicePixelRatio||1,2),c=document.createElement('canvas'),k=Math.round(z*d),o=Math.round(sh*k);c.width=q.wd*k+o;c.height=q.h*k+o;c.style.width=c.width*z/k+'px';c.style.height=c.height*z/k+'px';
  const g=c.getContext('2d');if(o){/* 그림자는 블록과 같은 둥글기 */const rr=RAD/112*(k-2);g.fillStyle='#131d3366';g.beginPath();q.c.forEach(([y,x])=>g.roundRect?g.roundRect(x*k+o+1,y*k+o+1,k-2,k-2,rr):g.rect(x*k+o,y*k+o,k,k));g.fill()}q.c.forEach(([y,x],i)=>g.drawImage(set[p.v[i]%10],x*k+1,y*k+1,k-2,k-2));return c}
const shown=Array(64).fill('');
const paint=out=>{for(let i=0;i<64;i++)if(shown[i]!==out[i]){shown[i]=out[i];cells[i].className=out[i]}};
const drawBoard=()=>paint(G.S.b.map(cls));
/* 아래 조각: 셋이 같은 크기로 들어가는 만큼 크게. 넓은 조각은 자리를 넓게 쓰고, 하나를 놓아도 남은 조각은 그 자리에 그대로 */
let lay=[2,2,2,3],layS=null,layK=-1;
function drawTray(){const S=G.S;if(layS!==S||layK!==S.k||S.tray.every(p=>p)){layS=S;layK=S.k;const T=S.tray.filter(p=>p).map(p=>SHAPES[p.s]);lay=[...S.tray.map(p=>Math.max(1.6,p?SHAPES[p.s].wd:1.6)+.45),Math.max(...T.map(q=>q.h),1)];$('tray').style.gridTemplateColumns=lay.slice(0,3).map(v=>`minmax(0,${v}fr)`).join(' ')}
  const z=Math.min(boxOf().s*.6,$('tray').clientWidth/(lay[0]+lay[1]+lay[2]),($('tray').clientHeight-6)/(lay[3]+.1)),f=document.createDocumentFragment();G.S.tray.forEach((p,i)=>{const e=document.createElement('div');e.className='slot'+(sel===i?' sel':'')+(p&&!canFit(G.S.b,p)?' no':'');e.dataset.i=i;if(p){const c=pieceCanvas(p,z,.1);c.dataset.c=JSON.stringify(SHAPES[p.s].c);e.append(c)}f.append(e)});$('tray').replaceChildren(f)}
addEventListener('resize',()=>{if(G&&!drag)drawTray()});
function drawOpp(){
  const o=G.opp;$('mini').hidden=!o;
  if(!o){$('oName').textContent='최고 기록';$('oScore').textContent=fmt(Math.max(best(),G.S.score));$('oNote').textContent='';$('cMe').classList.remove('lead');$('cOp').classList.remove('lead');return}
  $('oName').textContent=o.name;let sc=o.score||0,b=o.b,n='';
  if(G.mode==='ghost'){const t=o.track[Math.min(G.S.moves.length,o.track.length-1)];sc=t.score;b=t.b;n='최종 '+fmt(o.score)}
  else n=o.gone?'연결 끊김':o.over?'끝남':'진행 중';
  $('oScore').textContent=fmt(sc);$('oNote').textContent=n;$('cMe').classList.toggle('lead',G.S.score>sc);$('cOp').classList.toggle('lead',sc>G.S.score);
  if(b)minis.forEach((e,i)=>setC(e,+b[i]?'c'+b[i]:''));
}
let stg=0;
function drawInfo(){const S=G.S,P=$('play');if(S.v>9&&!G.done){const n=stageOf(S);if(n>stg&&S.moves.length&&stg){beep(523,.12,.2);beep(659,.12,.3);beep(784,.25,.4)}stg=n}else stg=0;P.classList.toggle('vs2',!!G.opp);
  /* 모험은 남은 줄, 혼자 하기는 점수 하나만 크게. 대결은 두 사람 점수를 나란히 */
  $('myName').textContent=S.adv?'지울 줄':G.opp?'내 점수':'최고 기록 '+fmt(Math.max(best(),S.score));$('score').textContent=S.adv?S.adv.need[0]||'완료':fmt(S.score);
  const full=!S.adv&&boxLeft()<=chests(S)*CHEST;$('gauge').hidden=!!S.adv;$('gBar').style.width=(full?100:S.lines%BOX/BOX*100)+'%';$('gTxt').textContent=full?'오늘 코인을 다 모았어요':S.lines%BOX+'/'+BOX+(chests(S)?' · 상자 '+chests(S)+'개':'');$('gauge').classList.toggle('full',full);
  $('combo').textContent=S.streak>1?S.streak+'번 연속':'';drawOpp()}
function draw(){drawBoard();drawTray();drawInfo()}

/* ───────── 게임 진행 ───────── */
const MODE={adv:'모험',solo:'혼자 하기',ghost:'기록 대결',live:'1:1 대결'};
function begin(mode,seed,opp,v=mode==='solo'?10:GUIDED.includes(opp?.v)?opp.v+1:opp?.v){
  stg=0;G={mode,S:newGame(seed,v),opp:opp||null,done:false};if(GIVEN.includes(v))G.S.fx=opp.fx;sel=-1;busy=false;$('play').classList.remove('done');
  /* 혼자 하기는 제목 없이 점수만 */
  $('mode').textContent=mode==='solo'?'':MODE[mode];$('play').classList.toggle('adv',mode==='adv');closeSheet();show('play');shown.fill('');cells.forEach(e=>e.className='');draw();warm();if(snd)recLoad(rw.skin);
}
const saveCur=()=>{if(G?.mode==='adv'){store.set('advcur',G.done||!G.S.moves.length?null:{...G.S,moves:[1]});return}if(G&&G.mode!=='live')store.set('cur',G.done||!G.S.moves.length?null:snapCur())};
const snapCur=()=>({mode:G.mode,code:encode('x',G.S),opp:G.opp?.code||null});
function resume(c){
  const r=decode(c?.code||''),o=c?.opp?decode(c.opp):null;if(!r||(c.mode==='ghost'&&!o)){store.set('cur',null);return false}
  begin(c.mode==='ghost'?'ghost':'solo',r.seed,o,r.v);for(const v of un64(r.code.split('.')[3]))step(G.S,v);draw();check();return true;
}
/* 얻은 점수만 작게. 흰색 대신 블록 색 가운데 판에서 읽히되 가장 덜 튀는 색을 쓴다 */
const popInk=k=>{const cell=THEMES[k][5],l=lumOf(cell),q=blkOf(k).map(c=>{const m=lumOf(c);return[(Math.max(l,m)+.05)/(Math.min(l,m)+.05),c]}).sort((a,b)=>a[0]-b[0]);return q.find(x=>x[0]>=3)?.[1]||inkOf(k)};
function pop(t,L){const e=$('pop'),n=L.length,y=L.reduce((a,q)=>a+(q>>3),0)/n,x=L.reduce((a,q)=>a+(q&7),0)/n;e.textContent=t;e.style.color=popInk(rw.theme);e.style.left=(x+.5)*12.5+'%';e.style.top=Math.max(12,(y+.5)*12.5)+'%';e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
const calm=matchMedia('(prefers-reduced-motion:reduce)');
/* 지워지는 줄을 따라 빛이 지나감 */
function sweep(L){if(calm.matches)return;const s=boxOf().s;for(const l of L){const row=l[1]===l[0]+1,e=document.createElement('div'),c=cells[l[0]];e.className='beam';e.style.cssText+=`left:${c.offsetLeft+(row?0:s*.3)}px;top:${c.offsetTop+(row?s*.3:0)}px;width:${row?s*8:s*.4}px;height:${row?s*.4:s*8}px`;$('board').append(e);
  e.animate([{opacity:0,transform:row?'scaleX(.1)':'scaleY(.1)'},{opacity:.9,offset:.45},{opacity:0,transform:'none'}],{duration:320,easing:'ease-out'}).onfinish=()=>e.remove()}}
function put(slot,y,x){
  if(!G||G.done||busy||!G.S.tray[slot]||!fits(G.S.b,G.S.tray[slot],y,x))return false;
  const p=G.S.tray[slot],b=[...G.S.b];SHAPES[p.s].c.forEach(([a,c],i)=>b[(y+a)*8+x+c]=p.v[i]);
  const n0=chests(G.S),r=place(G.S,slot,y*8+x),me=G,box=G.mode!=='adv'&&chests(G.S)>n0&&boxLeft()>=chests(G.S)*CHEST;sel=-1;paint(b.map(cls));tap(rw.skin);
  /* 줄이 사라지는 동안에도 다음 조각을 바로 집을 수 있음 */
  if(r.lines){sweep(full(b));for(const q of r.cells){cells[q].classList.add('gone');shown[q]=''}
    for(let i=0;i<Math.min(r.lines+2,6);i++)beep(440*Math.pow(1.19,i+Math.min(G.S.streak,6)),.16,i*.06);
    pop('+'+fmt(r.gain),r.cells);if(box&&!calm.matches)$('gauge').querySelector('svg').animate([{transform:'none'},{transform:'scale(1.45) rotate(-10deg)'},{transform:'scale(1.3) rotate(8deg)'},{transform:'none'}],600);
    setTimeout(()=>{for(const q of r.cells)if(shown[q]===''&&cells[q].classList.contains('gone'))cells[q].className='';if(G===me)check()},250)}
  drawTray();drawInfo();setTimeout(()=>{if(G===me)saveCur()},60);if(G.mode==='live')Live.send();if(!r.lines)check();
  return true;
}
function check(){if(G?.mode==='adv'&&!G.done&&G.S.adv.need.every(n=>!n)){advWin();return}if(G&&!G.done&&isOver(G.S))finish('더 놓을 곳이 없어요')}
function finish(why){
  if(G.done)return;if(G.mode==='adv'){advFail();return}if(G.mode==='solo'&&!G.asked&&!G.S.cont&&(sync(),coins()>=CONT)){offerSolo(why);return}G.done=true;G.why=why;cancelDrag();$('play').classList.add('done');beep(220,.3);beep(165,.4,.18);
  if(G.mode==='live'){Live.send();Live.tryResult();return}
  store.set('cur',null);const me=G,was=best(),o=G.opp,was0=hist.map(h=>h.code),r=addRec(G.S,G.mode,o?{name:o.name,score:o.score}:null);G.coin=reward(G.S,G.mode,!!o&&G.S.score>o.score&&!was0.includes(o.code));drawInfo();
  setTimeout(()=>{if(G===me)result(r,was)},900);
}
function offerSolo(why){
  const S=G.S,me=G;G.done=true;cancelDrag();$('play').classList.add('done');beep(220,.3);
  setTimeout(()=>{if(G!==me)return;sheet(`<h2>더 놓을 곳이 없어요</h2><p>지금 ${fmt(S.score)}점이에요. 작은 블록 3개를 받아 한 번만 더 이어갈 수 있어요.</p><div class="stack"><button class="main" id="sCont"><i class="coin"></i> ${CONT} · 작은 블록 3개로 이어하기</button><button id="sEnd">여기서 끝내기</button></div><p style="font-size:14px;margin:12px 0 0">가진 코인 ${fmt(coins())}개 · 순위와 기록 대결에는 이어하기 전 점수가 쓰여요.</p>`);
    $('sCont').onclick=()=>{sync();if(G!==me||!me.done||S.cont||coins()<CONT||!contSolo(S))return;rw.spent+=CONT;saveRw();me.done=false;$('play').classList.remove('done');closeSheet();draw();saveCur()};
    $('sEnd').onclick=()=>{if(G!==me||!me.done||me.asked)return;me.asked=true;me.done=false;closeSheet();finish(why)}},600)}
function result(r,was){
  const S=G.S,o=G.opp,os=o?(o.score||0):0,t=!o?(S.score>was&&was?'최고 기록이에요!':'끝났어요'):S.score>os?'이겼어요!':S.score<os?'아쉽게 졌어요':'비겼어요';
  sheet(`<h2>${t}</h2><p>${esc(G.why)}${o&&o.bad?' · 상대 점수가 기록과 맞지 않아 다시 계산했어요':''}${o&&o.gone?' · 상대 연결이 끊겼어요':''} · 지운 줄 ${S.lines}개${S.v>9?' · '+stageOf(S)+'단계까지':''}</p>`+
  (o?`<div class="vs"><div class="${S.score>=os?'win':''}">나<div class="num">${fmt(S.score)}</div></div><div class="${os>=S.score?'win':''}">${esc(o.name)}<div class="num">${fmt(os)}</div></div></div>`:`<div class="big num" style="letter-spacing:0;padding-left:0">${fmt(S.score)}</div>`)+
  '<div id="rk"></div>'+
  (G.coin?`<div class="earn"><i class="coin"></i>${chests(S)&&today().play?'보물상자 '+chests(S)+'개 · ':''}코인 ${G.coin}개를 받았어요</div>`:today().play>=PLAYCAP?'<div class="earn" style="font-size:15px">오늘 플레이로 받을 코인은 다 받았어요</div>':'')+
  `<div class="stack"><button class="main" id="rAgain">${G.mode==='solo'?'새 게임':G.mode==='ghost'?'다시 도전':'한 판 더'}</button>${r?'<button id="rShare">이 기록으로 친구에게 도전장</button>':''}<button class="text" id="rHome">처음으로</button></div><p id="msg" aria-live="polite"></p>`);
  $('rAgain').onclick=e=>{if(G.mode==='solo')begin('solo',newSeed());else if(G.mode==='ghost')begin('ghost',o.seed,o);else{e.target.disabled=true;Live.again()}};
  showRank(r);
  if(r)$('rShare').onclick=()=>shareRec(r);
  $('rHome').onclick=()=>{Live.leave();closeSheet();G=null;show('home')};
}

/* ───────── 끌어 놓기 ───────── */
/* 아이폰이 길게 누르기를 글자 선택으로 받아들이지 않게 (입력칸은 예외) */
const typing=e=>e.target.closest?.('input,textarea');
$('play').addEventListener('touchstart',e=>{if(!e.target.closest('button')&&e.cancelable)e.preventDefault()},{passive:false});
for(const t of['selectstart','contextmenu','dragstart'])document.addEventListener(t,e=>{if(!typing(e))e.preventDefault()});
const boxOf=()=>{const a=cells[0].getBoundingClientRect(),b=cells[1].getBoundingClientRect();return{x:a.left-.5,y:a.top-.5,s:b.left-a.left}};
function preview(slot,y,x){
  const p=G.S.tray[slot],out=G.S.b.map(cls);
  if(p&&fits(G.S.b,p,y,x)){const t=[...G.S.b];SHAPES[p.s].c.forEach(([a,c],i)=>{const q=(y+a)*8+x+c;t[q]=p.v[i];out[q]='pre'});new Set(full(t).flat()).forEach(q=>out[q]+=' will')}
  paint(out);
}
const flyOff=()=>{$('fly').hidden=true;$('fly').replaceChildren()};
function cancelDrag(){if(drag){drag=null;flyOff();if(G){drawBoard();drawTray()}}}
$('tray').addEventListener('pointerdown',e=>{
  if(!G||G.done||busy||drag)return;
  /* 조각을 조금 빗나가게 눌러도 가까운 조각을 집음 */
  let el=e.target.closest('.slot');if(!el||!G.S.tray[el.dataset.i]){let m=70;el=null;for(const q of $('tray').children){if(!q.firstElementChild)continue;const b=q.firstElementChild.getBoundingClientRect(),t=Math.max(b.left-e.clientX,e.clientX-b.right,0);if(t<m){m=t;el=q}}}
  if(!el)return;const i=+el.dataset.i,p=G.S.tray[i];
  e.preventDefault();const sl=getSelection();if(sl&&sl.rangeCount)sl.removeAllRanges();const z=boxOf(),q=SHAPES[p.s],m=e.pointerType==='mouse',w=q.wd*z.s,h=q.h*z.s;
  drag={i,p,id:e.pointerId,z,w,h,k:m?1:1.45,m,go:false,x0:e.clientX,y0:e.clientY,ox:e.clientX-w/2,oy:m?e.clientY-h/2:e.clientY-h-46,c:-9,r:-9,el:$('fly')};
  $('fly').replaceChildren(pieceCanvas(p,z.s,.14));$('fly').hidden=false;el.firstElementChild.style.opacity=.15;sel=-1;moveDrag(e);
});
/* 마우스는 커서 바로 아래에 그대로 붙어 다님. 손가락은 1.45배 멀리 움직여 조금만 밀어도 닿음. 판 밖으로는 새지 않음 */
function moveDrag(e){
  const d=drag,z=d.z,lim=z.s*.3,at=v=>[Math.max(z.x-lim,Math.min(z.x+8*z.s-d.w+lim,d.ox+(v.clientX-d.x0)*d.k)),Math.max(z.y-lim,d.oy+(v.clientY-d.y0)*d.k)],[x,y]=at(e);
  /* 보이는 조각은 브라우저가 예측한 다음 위치에 그려 화면 지연을 줄이고, 놓을 자리는 실제 위치로 정함 */
  const f=!d.m&&e.type==='pointermove'&&e.getPredictedEvents?.()[0],[vx,vy]=f?at(f):[x,y];d.el.style.transform='translate3d('+vx+'px,'+vy+'px,0)';
  /* 누르기만 했을 때는 놓지 않음 */
  if(!d.go){if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<10)return;d.go=true}
  /* 블록이 보이는 자리에서 한 칸 안에 있는, 가장 가까운 놓을 수 있는 자리로 붙음 */
  const fx=(x-z.x)/z.s,fy=(y-z.y)/z.s;let c=-9,r=-9,m=.95;
  const ya=Math.floor(fy)-1,xa=Math.floor(fx)-1;for(let a=ya;a<ya+4;a++)for(let b=xa;b<xa+4;b++){const t=Math.hypot(a-fy,b-fx);if(t<m&&fits(G.S.b,d.p,a,b)){m=t;r=a;c=b}}
  if(c!==d.c||r!==d.r){d.c=c;d.r=r;preview(d.i,r,c)}
}
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)moveDrag(e)},{passive:true});
addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;moveDrag(e);const d=drag;drag=null;
  /* 마지막 조각은 다음 세 조각을 고르는 계산이 있어서, 놓인 모습을 먼저 보여 주고 계산함 */
  const S=G?.S;if(S&&!G.done&&!busy&&d.r>=0&&S.tray.filter(q=>q).length===1){const me=G,o=S.b.map(cls);SHAPES[d.p.s].c.forEach(([a,c],i)=>o[(d.r+a)*8+d.c+c]=cls(d.p.v[i]));paint(o);flyOff();$('tray').children[d.i]?.replaceChildren();busy=true;
    requestAnimationFrame(()=>setTimeout(()=>{if(G!==me)return;busy=false;if(!put(d.i,d.r,d.c)){drawBoard();drawTray()}}));return}
  flyOff();if(!put(d.i,d.r,d.c)&&G){drawBoard();drawTray()}});
addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)cancelDrag()});
/* 키보드: 1~3 고르기, 방향키, Enter */
addEventListener('keydown',e=>{
  if($('play').hidden||!$('sheet').hidden||!G||G.done||busy||drag)return;
  if('123'.includes(e.key)&&G.S.tray[e.key-1])sel=e.key-1;
  else if(sel>=0&&e.key.startsWith('Arrow')){const s=SHAPES[G.S.tray[sel].s];cur[0]+=(e.key==='ArrowDown')-(e.key==='ArrowUp');cur[1]+=(e.key==='ArrowRight')-(e.key==='ArrowLeft');cur=[Math.max(0,Math.min(8-s.h,cur[0])),Math.max(0,Math.min(8-s.wd,cur[1]))]}
  else if(sel>=0&&e.key==='Enter'){e.preventDefault();put(sel,...cur);return}else return;
  e.preventDefault();const s=SHAPES[G.S.tray[sel].s];cur=[Math.min(cur[0],8-s.h),Math.min(cur[1],8-s.wd)];drawTray();preview(sel,...cur);
});

/* ───────── 1:1 실시간 대결: 서로의 상태를 presence로 주고받음 ───────── */
const LIMIT=180;
const Live={room:null,lob:null,ready:null,st:null,off:null,tick:0,
  async open(sec){this.leave();const tk=this.tk={};const r=await JBNet.room(sec);if(this.tk!==tk){r.close();return null}this.room=r;r.onPeers(()=>this.peers());r.onUp(v=>this.up?.(v));return r},
  /* 바로 상대 찾기: 모두가 아는 대기실에서 한 명에게 신청하고, 상대가 받으면 둘만의 새 방으로 옮긴다 */
  async find(){
    this.leave();const tk=this.tk={},L=await JBNet.room('jogakbo-lobby-1',60);if(this.tk!==tk){L.close();return}
    this.lob=L;const my=L.peers().find(p=>p.sameTab).peer,sent=new Map(),skip=new Map(),t0=Date.now();let q={},at=0,think=0,lock=false;
    const say=()=>L.presence({q:{...q,z:document.hidden}}).catch(()=>{});
    const note=()=>{if(!lock)msg(!L.connected()?'연결하는 중이에요…':Date.now()-t0<15000?'상대를 찾는 중이에요…':'아직 기다리는 사람이 없어요. 이 화면을 켜 두면 누가 들어왔을 때 바로 시작해요.')};
    const go=async(sec,role)=>{lock=true;msg('상대를 찾았어요! 곧 시작해요.');const r=await JBNet.room(sec);if(this.tk!==tk||this.lob!==L){r.close();return}
      this.room=r;r.onPeers(()=>this.peers());this[role]();
      this.st.find=setTimeout(()=>{if(this.room!==r||this.st?.ph!=='wait')return;this.st=null;this.room=null;r.close();lock=false;q={};think=0;say();note()},9000)};
    const step=()=>{if(lock||this.lob!==L)return;note();if(document.hidden||!L.connected())return;const now=Date.now();
      const all=L.peers().filter(p=>!p.sameTab&&p.presence.q&&typeof p.presence.q==='object').map(p=>({id:p.peer,...p.presence.q,id:p.peer}));
      const yes=all.find(p=>p.ok===my&&p.sec&&p.sec===sent.get(p.id));if(yes){go(yes.sec,'host');return}
      const ask=all.filter(p=>p.to===my&&!p.z&&/^[\w-]{20}$/.test(p.sec)).sort((a,b)=>a.id<b.id?-1:1)[0];
      if(ask&&(!q.to||q.to===ask.id&&ask.id<my)){q={ok:ask.id,sec:ask.sec};say();go(ask.sec,'join');return}
      if(q.to){const p=all.find(x=>x.id===q.to);if(!p||p.z||p.ok||p.to&&p.to!==my||now-at>4000){skip.set(q.to,now+5000);q={};think=0;say()}return}
      const can=all.filter(p=>!p.to&&!p.ok&&!p.z&&!(skip.get(p.id)>now));if(!can.length){think=0;return}
      if(!think){think=now+200+Math.random()*900;return}if(now<think)return;
      const p=can[Math.random()*can.length|0],sec=JBNet.secret();sent.set(p.id,sec);q={to:p.id,sec};at=now;say()};
    this.vis=()=>{if(!lock)say()};document.addEventListener('visibilitychange',this.vis);
    L.onPeers(step);L.onUp(step);this.seek=setInterval(step,300);say();step()},
  endFind(){clearInterval(this.seek);if(this.vis)document.removeEventListener('visibilitychange',this.vis);this.vis=null;this.lob?.close();this.lob=null},
  me(){return this.room?.peers().find(p=>p.sameTab)?.peer},
  host(){this.st={role:'h',g:'x',r:0,seed:0,to:null,ph:'wait'};this.send();this.peers()},
  join(){this.st={role:'g',g:'x',r:0,to:null,ph:'wait'};this.send();this.peers()},
  send(){const s=this.st;if(!s||!this.room)return;const L=G&&G.mode==='live'?G:null;
    this.room.presence({m:{g:s.g,role:s.role,n:nick(),r:s.r,seed:s.seed||0,to:s.to,ph:s.ph,again:!!s.again,sc:L?L.S.score:0,b:L?mini(L.S.b):'',over:!!(L&&L.done),c:L&&L.done&&L.S.moves.length?encode('x',L.S):''}}).catch(()=>{})},
  peers(){const s=this.st;if(!s||!this.room)return;
    const all=this.room.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence.m&&p.presence.m.g===s.g&&p.presence.m.role!==s.role);
    if(s.ph==='wait'){
      if(s.role==='h'){const p=all[0];if(p){s.to=p.peer;this.start(newSeed(),p)}}
      else{const p=all.find(q=>q.presence.m.to===this.me()&&q.presence.m.ph==='go');if(p){s.to=p.peer;this.start(p.presence.m.seed|0,p,p.presence.m.r)}else if(all.some(q=>q.presence.m.to)&&this.me()){s.busy=true;msg('이미 다른 사람과 대결 중인 방이에요.')}}
      return}
    const p=all.find(q=>q.peer===s.to);
    if(!p){if(!s.goneT)s.goneT=setTimeout(()=>this.lost(),5000);return}
    clearTimeout(s.goneT);s.goneT=0;const m=p.presence.m;
    if(s.role==='g'&&m.ph==='go'&&m.r>s.r){this.start(m.seed|0,p,m.r);return}
    if(s.role==='h'&&s.again&&m.again&&m.r===s.r){this.start(newSeed(),p);return}
    if(G&&G.mode==='live'&&G.opp&&m.r===s.r){const o=G.opp;o.name=String(m.n||'상대').slice(0,10);o.gone=false;o.score=Math.max(0,Math.min(9999999,Number(m.sc)||0));if(/^[0-5]{64}$/.test(m.b))o.b=m.b;o.over=m.over===true;if(o.over&&!o.chk){o.chk=1;const d=m.c?decode(m.c):null,z=d&&d.seed===G.S.seed&&d.v===9?d.score:0;if(z!==o.score){o.score=z;o.bad=true}o.fin=z}if(o.chk)o.score=o.fin;drawOpp();this.tryResult()}
    if(m.again&&!s.again&&G?.shown)msg('상대가 한 판 더 하고 싶어 해요.')},
  start(seed,p,r){const s=this.st;clearTimeout(s.find);this.endFind();s.r=r??s.r+1;s.seed=seed;s.ph='go';s.again=false;clearInterval(this.tick);
    begin('live',seed,{name:String(p.presence.m.n||'상대').slice(0,10),score:0,b:'0'.repeat(64),over:false});this.send();
    const me=G;let n=3;busy=true;$('count').hidden=false;$('count').textContent=n;beep(440);
    this.tick=setInterval(()=>{if(G!==me){clearInterval(this.tick);return}
      if(--n>0){$('count').textContent=n;beep(440);return}
      clearInterval(this.tick);$('count').hidden=true;busy=false;beep(880,.2);const end=Date.now()+LIMIT*1000;
      const t=()=>{if(G!==me||me.done){clearInterval(this.tick);return}const left=Math.max(0,Math.ceil((end-Date.now())/1000));const tx='남은 시간 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if($('mode').textContent!==tx)$('mode').textContent=tx;if(!left)finish('시간이 끝났어요')};
      t();this.tick=setInterval(t,250)},900)},
  tryResult(){if(!G||G.mode!=='live'||!G.done||G.shown)return;if(!G.opp.over&&!G.opp.gone){$('mode').textContent='상대가 끝나길 기다리는 중';return}
    G.shown=true;const me=G;G.coin=reward(G.S,'live',G.S.score>G.opp.score);setTimeout(()=>{if(G===me)result(addRec(G.S,'live',{name:G.opp.name,score:G.opp.score}),0)},800)},
  lost(){const s=this.st;if(!s)return;if(G&&G.mode==='live'&&G.opp){G.opp.gone=true;drawOpp();if(G.shown){msg('상대가 나갔어요.');if($('rAgain'))$('rAgain').disabled=true}else this.tryResult()}else msg('연결이 끊겼어요. 다시 시도해 주세요.')},
  again(){const s=this.st;if(!s||G.opp.gone){msg('상대가 나갔어요.');return}s.again=true;msg('상대를 기다리는 중이에요.');this.send();this.peers()},
  leave(){this.endFind();clearInterval(this.tick);$('count').hidden=true;if(this.st){clearTimeout(this.st.find);clearTimeout(this.st.goneT);this.st=null}this.tk=null;this.up=null;this.room?.close();this.room=null}
};

/* ───────── 모험 진행과 단계 지도 ───────── */
const prize=L=>L===LAST?100:L%50===0?50:L%5?2:7,CONT=50;
const goodSave=(c,L)=>L<=prog()+1&&c&&c.adv&&c.adv.w===week()&&c.adv.L===L&&Array.isArray(c.b)&&c.b.length===64&&Array.isArray(c.tray)&&c.tray.length===3&&c.tray.every(p=>!p||SHAPES[p.s]&&p.v?.length===SHAPES[p.s].c.length)&&c.adv.need?.length===1;
function advStart(L,fresh){week();if(rw.adv.d!==dayNo()){rw.adv.d=dayNo();writeRw()}const c=store.get('advcur',null);begin('adv',1);G.S=!fresh&&goodSave(c,L)?c:advNew(L,rw.adv.up);$('mode').textContent=L+'단계';draw();check()}
function advDone(){G.done=true;cancelDrag();saveCur();$('play').classList.add('done');sync();const d=today();d.games++;d.lines+=G.S.lines}
function advWin(){const L=G.S.adv.L,me=G;advDone();const old=G.S.adv.w!==week(),first=!old&&L===prog()+1;if(first){rw.adv={...rw.adv,w:week(),n:L};rw.earned+=prize(L)}saveRw();drawInfo();[523,659,784,1047].forEach((f,i)=>beep(f,.2,i*.09));
  setTimeout(()=>{if(G!==me)return;const end=L===LAST;sheet(`<h2>${L}단계를 깼어요!</h2><p>${old?'그사이 새 지도가 열렸어요. 새 지도에서 1단계부터 시작해요.':end?LAST+'단계를 모두 깼어요! 월요일에 열리는 새 지도는 1단계부터 '+LAST+'단계까지 한 단계씩 더 어려워져요.':'점수 '+fmt(me.S.score)+'점 · 지운 줄 '+me.S.lines+'개'}</p>${first?`<div class="earn"><i class="coin"></i>코인 ${prize(L)}개를 받았어요</div>`:''}<div class="stack">${end||old?'':`<button class="main" id="aNext">${L+1}단계로</button>`}<button id="aMap">지도 보기</button></div>`);
    if($('aNext'))$('aNext').onclick=()=>advStart(L+1,true);$('aMap').onclick=()=>openMap()},700)}
function advFail(){const S=G.S,L=S.adv.L,me=G,can=!S.adv.cont;G.done=true;cancelDrag();$('play').classList.add('done');beep(220,.3);beep(165,.4,.18);store.set('advcur',null);
  const lose=()=>{sync();const d=today();d.games++;d.lines+=S.lines;saveRw()};
  setTimeout(()=>{if(G!==me)return;const left='줄 '+S.adv.need[0]+'개',ok=coins()>=CONT;
    sheet(`<h2>더 놓을 곳이 없어요</h2><p>${left}만 더 지우면 ${L}단계를 깨요.</p><div class="stack">${can?`<button class="main" id="aCont"${ok?'':' disabled'}><i class="coin"></i> ${CONT} · 작은 블록 3개로 이어하기</button>${ok?'':`<p style="margin:0;font-size:14px;text-align:center">코인이 ${CONT-coins()}개 부족해요. 리워드에서 모을 수 있어요.</p>`}`:''}<button${can?'':' class="main"'} id="aRe">처음부터 다시</button><button class="text" id="aMap">지도 보기</button></div>`);
    if(can&&ok)$('aCont').onclick=()=>{sync();if(coins()<CONT||!G||G.S!==S||!G.done||S.adv.cont)return;rw.spent+=CONT;saveRw();S.adv.cont=true;S.tray=advSmall(S);G.done=false;$('play').classList.remove('done');closeSheet();draw();saveCur()};
    $('aRe').onclick=()=>{lose();advStart(L,true)};$('aMap').onclick=()=>{lose();openMap()}},700)}
let mSel=1;
function openMap(sel){closeSheet();G=null;show('map');mSel=sel||Math.min(prog()+1,LAST);drawMap(true)}
/* 지도는 위아래로 밀어 봄. aim이면 지금 고른 단계가 보이는 곳으로 */
function drawMap(aim){
  const R=$('road'),W=R.clientWidth,GAP=86,H=(LAST/5-1)*GAP+112,top0=R.scrollTop,n0=prog(),now=n0+1,wk=week();if(!W)return;if(mSel>now)mSel=now;$('mCoin').textContent=fmt(coins());$('mTtl').textContent=rw.adv.up?'모험 · 난이도 '+(rw.adv.up+1):'모험';
  $('mSub').textContent=(n0>=LAST?'모두 깼어요!':n0?`${n0}/${LAST}단계 완료`:LAST+'단계를 다 깨면 100코인')+' · '+(tOk?'새 지도까지 '+leftText():'월요일마다 새 지도');
  /* 아래에서 위로, 다섯 칸마다 방향을 바꿔 올라가는 길 */
  const pos=L=>{const y=Math.floor((L-1)/5),x=(L-1)%5;const col=(y%2)!==(wk&1)?4-x:x;return[W*(.1+.2*col),H-44-y*GAP-(wk>>1&1?(col%2?14:0):0)]},pts=a=>a.map(L=>pos(L).map(v=>v.toFixed(1)).join()).join(' '),all=Array.from({length:LAST},(_,i)=>i+1),line=(a,c)=>a.length>1?`<polyline points="${pts(a)}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`:'';
  R.innerHTML='<svg aria-hidden="true" style="height:'+H+'px">'+line(all,'var(--path)')+line(all.slice(0,Math.min(now,LAST)),'var(--acc)')+'</svg>';
  const face=bake('face',{},true);
  for(const L of all){const e=document.createElement('button'),t=document.createElement('span'),[x,y]=pos(L),done=L<now;t.textContent=L;e.style.left=x+'px';e.style.top=y+'px';e.className=(done?'':L===now?'now':'lock')+(!done&&L%5===0?' gift':'')+(L===mSel&&done?' on':'');
    e.setAttribute('aria-label',L+'단계'+(done?', 깼어요':L===now?', 지금 할 단계':', 잠김'));if(done||L===now)e.append(pieceCanvas({s:0,v:[done?[3,4,2][(Math.floor((L-1)/5)+wk)%2+(wk%3===2?1:0)]:1]},done?52:62,0,done?SPR:face));else e.disabled=true;
    e.append(t);e.onclick=()=>{mSel=L;if(L===now)go();else drawMap()};R.append(e)}
  R.scrollTop=aim?pos(mSel)[1]-R.clientHeight*.6:top0;
  const c=store.get('advcur',null);$('mGo').textContent=mSel+'단계 '+(goodSave(c,mSel)?'이어하기':mSel<now?'다시 하기':'시작');
}
const go=()=>advStart(mSel);
$('mGo').onclick=go;$('mBack').onclick=()=>show('home');$('bAdv').onclick=()=>openMap();
new ResizeObserver(()=>{if(!$('map').hidden)drawMap(true)}).observe($('road'));

/* 첫 화면: 표정 있는 블록들이 굴러다니는 그림. [모양, 색, 가로%, 세로%, 기울기, 크기, 얼굴 칸] */
const HERO=[[9,4,9,21,-14,.8,0],[3,2,84,13,12,.72,1],[33,5,15,78,9,.86,2],[29,1,87,82,-10,.86,1],[25,3,76,43,8,.94,2],[17,1,27,50,-7,.94,2],[0,2,53,13,20,.7,0],[0,4,52,86,-16,.8,0]];
function hero(){const A=$('art'),W=A.clientWidth,H=A.clientHeight;if(!W||A.dataset.k===W+'x'+H)return;A.dataset.k=W+'x'+H;A.replaceChildren();const ink=inkOf(rw.theme);const u=Math.min(W/6.6,H/5.2);
  for(const[sh,col,x,y,rot,z,f]of HERO){const q=SHAPES[sh],c=pieceCanvas({s:sh,v:q.c.map(()=>col)},u*z,.12),g=c.getContext('2d'),k=(c.width/(q.wd+.12)),[cy,cx]=q.c[f],e=(a,b,r,t)=>{g.fillStyle=t;g.beginPath();g.arc((cx+a)*k,(cy+b)*k,r*k,0,7);g.fill()};
    if(rw.skin!=='face'&&rw.skin!=='zoo'){for(const a of[.33,.67]){e(a,.44,.105,'#fff');e(a+.015,.455,.066,ink);e(a+.035,.43,.022,'#fff')}
    g.strokeStyle=ink;g.lineWidth=.05*k;g.lineCap='round';g.beginPath();g.arc((cx+.5)*k,(cy+.57)*k,.1*k,.25,2.89);g.stroke()}
    c.style.left=W*x/100-parseFloat(c.style.width)/2+'px';c.style.top=H*y/100-parseFloat(c.style.height)/2+'px';c.style.transform='rotate('+rot+'deg)';A.append(c)}}
new ResizeObserver(hero).observe($('art'));

/* ───────── 메뉴 ───────── */
function home(){const b=best(),c=store.get('cur',null);$('best').textContent=b?'최고 기록 '+fmt(b)+'점':'';$('hCoin').textContent=fmt(coins());$('bRw').classList.toggle('dot',giftReady()||misReady());$('bResume').hidden=!c;$('bAdv').textContent=prog()?'모험 '+Math.min(prog()+1,LAST)+'단계':'모험'}
$('bSolo').onclick=()=>begin('solo',newSeed());
$('bResume').onclick=()=>{if(!resume(store.get('cur',null)))home()};
$('bBack').onclick=()=>{
  if(G&&G.mode==='live'){sheet('<h2>대결을 그만둘까요?</h2><p>나가면 이 판은 여기서 끝나요.</p><div class="two"><button id="qNo" class="main">계속하기</button><button id="qYes">나가기</button></div>');$('qNo').onclick=closeSheet;$('qYes').onclick=()=>{Live.leave();G=null;closeSheet();show('home')};return}
  cancelDrag();saveCur();const a=G?.mode==='adv';G=null;if(a)openMap();else show('home')};
const bindClose=()=>$('xClose').onclick=()=>{Live.leave();closeSheet()};
/* 숫자 코드도 초대 링크와 같은 방으로 이어진다 */
const CODE='jogakbo-code--';
const INV=/#?battle-([\w-]{20})(?![\w-])/;
const upMsg=t=>{Live.up=v=>{if(Live.st?.ph==='wait')msg(v?t:'연결하는 중이에요…')};Live.up(Live.room.connected())};
$('bLive').onclick=()=>{
  sheet('<h2>1:1 대결</h2><p>같은 조각을 받아 3분 동안 겨뤄요. 먼저 막혀도 점수가 높으면 이겨요.</p><div id="lv" class="stack"><button class="red" id="fd">바로 상대 찾기</button><button id="mk">친구와 하기 · 초대 코드 만들기</button><form id="jf" style="display:flex;gap:10px"><input id="jc" inputmode="numeric" autocomplete="off" placeholder="받은 코드 6자리" aria-label="받은 초대 코드 6자리"><button class="main" style="flex:none">들어가기</button></form></div><p id="msg" aria-live="polite"></p>'+closeBtn);bindClose();
  $('fd').onclick=()=>{$('lv').innerHTML='<p style="margin:0">같은 게임 링크로 들어온 사람 중에서 [바로 상대 찾기]를 누른 사람과 바로 시작해요.</p><button class="main" id="cg">친구에게 게임 링크 보내기</button>';
    $('cg').onclick=()=>send('조각보 같이 하자! 링크를 열고 [1:1 대결]에서 [바로 상대 찾기]를 눌러 줘.',BASE);msg('연결하는 중이에요…');Live.find()};
  $('mk').onclick=async()=>{const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0'),sec=CODE+code,lv=$('lv');lv.innerHTML='<div class="big num" id="cd" aria-label="초대 코드">'+code+'</div><p style="margin:0">친구가 [1:1 대결]에서 이 코드를 넣거나 초대 링크를 누르면 바로 시작해요. 이 화면을 켜 두고 기다려 주세요.</p><button class="main" id="cg">초대 링크 보내기</button>';
    $('cg').onclick=()=>send('조각보 1:1 대결 하자! 링크를 누르거나 초대 코드 '+code+'을 넣어 줘.',BASE+'#battle-'+sec);
    if(await Live.open(sec)){Live.host();upMsg('친구를 기다리는 중이에요…')}};
  $('jf').onsubmit=e=>{e.preventDefault();const v=$('jc').value,m=v.match(INV),c=v.replace(/\s/g,'');if(!m&&!/^\d{6}$/.test(c)){msg('초대 코드 숫자 6자리를 넣어 주세요.');return}joinLive(m?m[1]:CODE+c)};
};
function joinLive(sec){
  sheet('<h2>대결 신청이 왔어요</h2><p>같은 조각을 받아 3분 동안 겨뤄요.</p><div class="stack"><input id="jn" maxlength="10" autocomplete="off" placeholder="내 닉네임" aria-label="내 닉네임"><button class="red" id="jg">대결 시작</button></div><p id="msg" aria-live="polite"></p>'+closeBtn);bindClose();$('jn').value=$('nick').value;
  $('jg').onclick=async()=>{$('nick').value=$('jn').value.trim();store.set('nick',$('nick').value);$('jg').disabled=true;msg('연결하는 중이에요…');if(await Live.open(sec)){Live.join();upMsg('상대가 게임 화면으로 돌아오면 바로 시작해요…')}};
}
function joinDuel(o){sheet('<h2>도전장이 왔어요</h2><p>'+esc(o.name)+'님의 기록과 같은 조각으로 겨뤄요.</p><div class="big num" style="letter-spacing:0;padding-left:0">'+fmt(o.score)+'</div><div class="stack"><button class="red" id="jg">도전하기</button></div>'+closeBtn);bindClose();$('jg').onclick=()=>begin('ghost',o.seed,o)}
function openLink(){const h=location.hash;if(h.length<2)return;const b=h.match(INV),o=/^#duel-/.test(h)?decode(h):null;history.replaceState(null,'',location.pathname);
  if(!b&&!o)return;if(G?.mode==='live')return;if(G){saveCur();G=null;show('home')}if(b)joinLive(b[1]);else joinDuel(o)}
addEventListener('hashchange',openLink);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

function openHist(){
  Live.leave();const D=t=>{const d=new Date(t);return d.getMonth()+1+'월 '+d.getDate()+'일 '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
  sheet('<h2>기록 대결</h2><p>기록과 똑같은 조각을 받아, 같은 수마다 점수를 비교하며 겨뤄요.</p><div class="stack"><textarea id="ci" rows="2" placeholder="친구에게 받은 도전장 붙여넣기" aria-label="친구에게 받은 도전장"></textarea><button class="main" id="cgo">친구 기록에 도전</button></div><p id="msg" aria-live="polite"></p><h2 style="font-size:24px">내 기록</h2>'+
  (hist.length?hist.map((r,i)=>`<div class="rec"><div><span class="num">${fmt(r.score)}</span><small>${cut(r.code)!==r.code?'이어하기 사용 · 대결은 '+fmt(fair(r).score)+'점 기준<br>':''}${D(r.at)} · ${MODE[r.mode]||''}${r.vs?' · '+esc(r.vs.name)+' '+fmt(r.vs.score):''}</small></div><button data-v="${i}" class="red">대결</button><button data-s="${i}">보내기</button></div>`).join(''):'<p>아직 기록이 없어요. 한 판 끝내면 여기에 쌓이고, 그 기록과 다시 겨룰 수 있어요.</p>')+closeBtn);
  bindClose();
  $('cgo').onclick=()=>{const o=decode($('ci').value);if(!o){msg('도전장을 읽지 못했어요. 받은 링크 전체를 그대로 붙여넣어 주세요.');return}begin('ghost',o.seed,o)};
  $('card').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const o=decode(cut(hist[b.dataset.v].code));if(o)begin('ghost',o.seed,o);else msg('이 기록은 열 수 없어요.')});
  $('card').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{shareRec(hist[b.dataset.s]);$('card').scrollTop=0});
}
$('bHist').onclick=openHist;
const PVS={};let rwTab='rw';
function openRw(keep){
  sync();  const top=$('card').scrollTop,d=today(),rdy=giftReady(),on=rw.gift.last===dayKey()||rw.gift.last===dayKey(-1),n=on?rw.gift.n%7:0,got=!rdy&&n===0?7:n;
  const btn=(k,use)=>{const have=!price(k)||rw.own.includes(k);return use?'<button disabled>쓰는 중</button>':have?`<button data-u="${k}">쓰기</button>`:`<button data-b="${k}" class="${coins()>=price(k)?'main':''}"><i class="coin"></i> ${price(k)}</button>`};
  const TAB={rw:'리워드',col:'색상',shp:'블록 모양'},body={};
  body.rw=`<h3>출석 선물</h3><div class="week">${GIFT.map((c,i)=>`<div class="${i<got?'got':rdy&&i===n?'now':''}">${i+1}일<b>${c}</b></div>`).join('')}</div>
  <button class="main" id="gGet" style="width:100%;margin-top:10px"${rdy?'':' disabled'}>${rdy?'오늘 선물 받기':tOk?'내일 또 받을 수 있어요':'인터넷에 연결되면 받을 수 있어요'}</button>
  <h3>오늘의 미션</h3>${MIS.map(([k,t,m,c])=>`<div class="mis"><div>${t}<small>${Math.min(d[k],m)}/${m}</small></div><button data-m="${k}" class="${d[k]>=m&&!d.got.includes(k)?'main':''}"${d[k]>=m&&!d.got.includes(k)?'':' disabled'}>${d.got.includes(k)?'받았어요':'<i class="coin"></i> '+c}</button></div>`).join('')}
  <p style="font-size:14px;margin-top:16px">코인은 줄 10개를 지울 때마다 열리는 보물상자에서 5개(하루 45개까지), 대결에서 이기면 5개(하루 3번까지)를 받아요. 모험은 단계마다 2개, 다섯 단계마다 7개, 50단계에서 50개, 100단계를 다 깨면 100개예요. 돈으로 살 수 없고, 꾸미기는 승부에 영향을 주지 않아요.</p>`;
  body.col=`<p style="margin:4px 0 12px">배경과 판, 버튼, 블록 색이 한꺼번에 바뀌어요.</p><div class="shop">${Object.entries(THEMES).map(([k,t])=>`<div><div class="pv" style="background:${t[2]}"><span style="background:${t[4]}"><span style="background:${t[5]};padding:3px;border-radius:5px" data-p="${rw.skin}" data-t="${k}"></span></span></div>${t[0]}${btn(k,rw.theme===k)}</div>`).join('')}</div>`;
  body.shp=`<div class="shop">${Object.entries(SKINS).sort((a,b)=>a[1][1]-b[1][1]).map(([k,t])=>`<div><div class="pv" style="background:var(--frame)"><span data-p="${k}"></span></div>${t[0]}${btn(k,rw.skin===k)}</div>`).join('')}</div>`;
  sheet(`<div class="rwtop"><div class="bal"><h2>${TAB[rwTab]}</h2><div class="num"><i class="coin"></i> ${fmt(coins())}</div>${XB}</div>
  <div class="tabs" role="tablist">${Object.entries(TAB).map(([k,t])=>`<button role="tab" data-tab="${k}" aria-selected="${k===rwTab}">${t}</button>`).join('')}</div><p id="msg" aria-live="polite"></p></div>
  <div role="tabpanel" aria-label="${TAB[rwTab]}">${body[rwTab]}</div>`);
  const pv=[...$('card').querySelectorAll('[data-p]')],draw1=e=>{const k=e.dataset.p,th=e.dataset.t||rw.theme,m=THEMES[e.dataset.t],set=PVS[k+th]??=bake(k,{},true,th);e.append(pieceCanvas(m?{s:9,v:[1,2,3,4]}:{s:3,v:k==='food'||k==='zoo'?[1,2,3]:[1,2,4]},m?28:38,0,set))};
  /* 이미 그린 것은 바로, 처음 그리는 것은 하나씩 차례로 (느린 폰에서 멈추지 않게) */
  const wait=pv.filter(e=>!PVS[e.dataset.p+(e.dataset.t||rw.theme)]);pv.filter(e=>!wait.includes(e)).forEach(draw1);const nx=()=>{const e=wait.shift();if(!e||!e.isConnected)return;draw1(e);setTimeout(nx)};nx();
  if(keep)$('card').scrollTop=top;bindClose();const x=$('xClose').onclick;$('xClose').onclick=()=>{x();home()};
  const done=t=>{saveRw();home();openRw(true);msg(t)};
  $('card').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{rwTab=b.dataset.tab;openRw();$('card').querySelector('[data-tab="'+rwTab+'"]').focus({preventScroll:true})});
  if($('gGet'))$('gGet').onclick=()=>{sync();if(!giftReady())return openRw(true);const c=GIFT[n];rw.gift={last:dayKey(),n:n+1};rw.earned+=c;beep(660,.12);beep(880,.2,.1);done('코인 '+c+'개를 받았어요!')};
  $('card').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sync();const m=MIS.find(q=>q[0]===b.dataset.m),t=today();if(!tOk||t[m[0]]<m[2]||t.got.includes(m[0]))return openRw(true);t.got.push(m[0]);rw.earned+=m[3];beep(660,.12);beep(880,.2,.1);done('코인 '+m[3]+'개를 받았어요!')});
  const wear=k=>{if(THEMES[k]){rw.theme=k;applyTheme()}else rw.skin=k;bake(rw.skin);redraw()};
  $('card').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u;wear(k);if(SKINS[k])tap(k,true);done('바꿨어요.')});
  $('card').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{sync();const k=b.dataset.b,l=rw.own.includes(k)?0:price(k)-coins();if(l>0){msg('코인이 '+l+'개 더 필요해요.');return}if(!rw.own.includes(k))rw.own.push(k);wear(k);if(SKINS[k])tap(k,true);else{beep(660,.12);beep(990,.25,.1)}done((THEMES[k]||SKINS[k])[0]+'을(를) 열었어요!')});
}
$('bRw').onclick=()=>{rwTab='rw';openRw()};

/* 새 버전이 올라와도 하던 판을 이어감 */
const boot=d=>{if(!(d&&d.cur&&resume(d.cur)))home()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({cur:G&&G.mode!=='live'&&G.mode!=='adv'&&!G.done&&G.S.moves.length?snapCur():null}));
boot(hot?.data);openLink();
}
