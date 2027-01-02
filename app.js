"use strict";
const $=i=>document.getElementById(i),desk=$('desk'),PW=1000,GAP=26,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={back:'M15 5l-7 7 7 7',undo:'M9 7L4 12l5 5M4 12h10a5 5 0 010 10h-2',redo:'M15 7l5 5-5 5M20 12H10a5 5 0 000 10h2',pen:'M4 20l1.2-5L16 4.2a2 2 0 012.8 0l1 1a2 2 0 010 2.8L9 18.8zM14 6l4 4',penc:'M4 20l2-6L17 3l4 4L10 18zM6 14l4 4M4.8 17.6l1.6 1.6',hi:'M7 14l8-9 5 5-9 8H7zM7 18l-3 3h6',era:'M8 19l-4-4a2 2 0 010-3l8-8a2 2 0 013 0l5 5a2 2 0 010 3l-7 7zM8 8l8 8M8 19h12',txt:'M5 6V4h14v2M12 4v16M9 20h6',las:'M12 4c5 0 8 2.5 8 6s-3.500 6-8 6-8-2.500-8-6 3-6 8-6zM8 15.500c-2 1-2 3.500 0 4',plus:'M12 5v14M5 12h14',hand:'M8 12V6a1.500 1.500 0 013 0v5V4.500a1.500 1.500 0 013 0V11V6a1.500 1.500 0 013 0v8c0 4-2 7-6 7-3 0-4-1-6-4l-2-3c-.8-1.500 1-2.500 2-1.500z',laser:'M4 20L14 10M17 3v4M15 5h4M20 9v3M10 3v2',func:'M4 4v16h16M6 17c3 0 3-9 6-9s3 6 7-3',ruler:'M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l3 3M13 6l2 2',pages:'M5 4h6v7H5zM13 4h6v7h-6zM5 13h6v7H5zM13 13h6v7h-6z',share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',set:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',focus:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const MM=1000/210,mm=w=>Math.round(w/MM*10)/10,SIZES=[.2,.3,.4,.5,.6,.7,.8,1,1.2,1.5,2,3],HW=[2,3,4,5,6,8,10,12],EW=[.1,1,2,3,4,5,6,8,10,12,15,20,30],COL=['#16151c','#55525f','#8b8895','#c4c1cf','#ffffff','#7a4a2b','#1261d6','#0c3f8f','#dc3128','#f0685c','#f28c28','#ffc400','#fff06a','#2f9e44','#8fd16a','#00a7a0','#4cc3f0','#9cc8ff','#6a4fc4','#a45cbb','#d98fe0','#e0457b','#ffa9c0','#5b3a1e','#665c9b','#3e5233','#97c45b','#2c2a52','#aacadf','#b52830','#f4d9ac','#003b36'];
/* 설정 */
const S={tool:'pen',last:'pen',pen:{y:'ball',c:'#16151c',w:.6*MM,pr:true},hi:{y:'round',c:'#ffc400',w:5*MM},era:{m:'part',w:5,hi:false,back:false},las:{m:'free'},fax:false,fas:false,laser:{m:'trail'},txt:{f:'gothic',s:22,c:'#16151c'},smooth:2,v5:1,shape:true,snap:true,sl:'',hold:500,v6:1,v7:1,finger:false,press:true,dark:false,favbar:true,v:2,pi:0,
  pre:[['볼펜','pen','ball','#16151c',.6],['직선','pen','line','#16151c',.6],['파랑 볼펜','pen','ball','#1261d6',.6],['빨강 볼펜','pen','ball','#dc3128',.6],['만년필','pen','foun','#16151c',.8],['붓펜','pen','brush','#16151c',1.5],['연필','pen','penc','#55525f',.7],['사인펜','pen','gel','#16151c',1],['캘리','pen','cali','#0c3f8f',2],['점선','pen','dot','#16151c',.7],['마커','pen','mark','#f28c28',3],['형광펜','hi','round','#ffc400',5]].map(([n,t,y,c,w])=>({n,t,o:{y,c,w:w*MM,...(t=='pen'?{pr:true}:{})}})),cols:[]};
let sT;const keepSet=()=>{clearTimeout(sT);sT=setTimeout(()=>DB.put('kv','set',S).catch(()=>{}),300)};
/* 캔버스 */
const ctx=['base','live','tail','knob','fx'].map(i=>$(i).getContext('2d',i=='base'?{}:{desynchronized:true})),[B,L,T,K,X]=ctx;let dpr=1,W=0,H=0;
const world=c=>c.setTransform(V.s*dpr,0,0,V.s*dpr,V.x*dpr,V.y*dpr),wipe=c=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);world(c)};
/* 지금 노트 */
let N=null,P=[],Y=[],IT=new Map(),undoL=[],redoL=[],sel=null,clip=null,hide=null;
const layout=()=>{let y=0;Y=P.map(p=>{const t=y;y+=p.h+GAP;return t});Y.end=y-GAP};
const pageAt=y=>{let a=0,b=P.length-1;while(a<b){const m=(a+b+1)>>1;Y[m]-GAP/2<=y?a=m:b=m-1}return a};
const loading=new Set,ready=i=>IT.has(P[i].id),items=i=>{const d=P[i]?.id;if(N?.lz&&!N.ink)return[];if(d&&!IT.has(d)&&!loading.has(d)){loading.add(d);(N.lz?N.ink(d):DB.get('pages',d)).then(v=>{loading.delete(d);if(!IT.has(d))IT.set(d,v||[]);soon()}).catch(()=>loading.delete(d))}return IT.get(d)||[]};
const loadAll=async L=>{await Promise.all(L.map(async p=>{if(!IT.has(p.id)){const v=N?.lz&&N.ink?await N.ink(p.id):await DB.get('pages',p.id)||[];if(!IT.has(p.id)&&!(N?.lz&&!N.ink))IT.set(p.id,v)}}))};
const dirty=new Set;let dT,dW=0,metaDirty=false,viewDirty=false,edited=false,saveErr=false;   // viewDirty: 보던 자리만 바뀜(고친 날짜를 바꾸지 않는다)
function touch(pid){if(pid){dirty.add(pid);snaps.delete(pid)}metaDirty=true;dW=dW||Date.now();clearTimeout(dT);dT=setTimeout(flush,Math.max(0,Math.min(350,dW+1200-Date.now())))}   // 쉬지 않고 써도 1.2초마다 저장한다
/* 페이지마다 필기한 날짜(n.wd)를 남긴다: 나중에 기간을 정해 손풀이를 찾을 때 쓴다 */
const today=()=>{const d=new Date;return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
async function flush(){
  if(!N)return;while(lateP.size)await Promise.all(lateP);if(!N)return;const n=N,D=[...dirty];dirty.clear();clearTimeout(dT);dW=0;
  try{for(const d of D){const v=IT.get(d)||[];await DB.put('pages',d,v);n.cnt[d]=v.length;const k=today(),w=(n.wd=n.wd||{})[d]=n.wd[d]||[];if(!w.includes(k))w.push(k);const t=v.filter(s=>s.t=='txt').map(s=>s.x).join(' ');if(t)n.txt[d]=t;else delete n.txt[d]}
    if(metaDirty||D.length){metaDirty=viewDirty=false;edited=true;n.m=Date.now();n.pages=P;await DB.put('notes',n.id,n);odSoon()}else if(viewDirty){viewDirty=false;await DB.patch('notes',n.id,m=>{m.view=n.view;if(n.th)m.th=n.th})}saveErr=false}
  catch(e){D.forEach(d=>dirty.add(d));if(!saveErr)say('저장하지 못했습니다. 저장 공간을 확인하고 노트를 내보내 두세요.',6000);saveErr=true}
}
addEventListener('visibilitychange',()=>{if(document.hidden){if(N)N.view={...V,w:W};viewDirty=!!N;flush()}});addEventListener('pagehide',()=>flush());addEventListener('blur',()=>{if(dirty.size||metaDirty)flush()});
let mT;function say(t,ms=2200){$('msg').textContent=t;$('msg').hidden=false;clearTimeout(mT);mT=setTimeout(()=>$('msg').hidden=true,ms)}
/* 아직 읽지 못한 쪽에 쓴 획. 빈 쪽으로 여기고 덮어쓰면 원래 필기가 사라지므로, 읽은 것 뒤에 붙인다 */
const lateP=new Set;function late(no,ch,rec){
  const n=N,was=new Set(no.map(p=>p.id)),q=loadAll(no).then(()=>{if(N!=n)return;change(ch.map(([d,a])=>[d,was.has(d)?[...IT.get(d),...a]:a]),rec);render()}).catch(()=>say('원래 필기를 읽지 못해 방금 쓴 것을 저장하지 않았습니다. 노트를 다시 열어 주세요.',6000)).finally(()=>lateP.delete(q));lateP.add(q);
}
/* 되돌리기 */
function change(ch,rec=true){                 // ch: [[pid, 새 항목들]…]
  if(N?.lz)return;                           // 필기를 아직 받는 중
  const no=ch.filter(([d])=>!IT.has(d)).map(([d])=>({id:d}));if(no.length){late(no,ch,rec);return}   // 원래 필기를 읽기 전에 쓴 것: 읽은 뒤에 얹는다
  const e=ch.map(([d,a])=>({d,b:IT.get(d)||[],a}));for(const c of e){IT.set(c.d,c.a);touch(c.d)}if(rec){undoL.push({ch:e});if(undoL.length>300)undoL.shift();redoL=[]}btns();
}
function repage(n,rec=true){if(N?.lz)return;if(rec){undoL.push({pg:[P,n]});redoL=[]}P=n;layout();touch();btns();keep();soon();if(!$('pages').hidden)thumbs()}
function step(f,t){
  if(cur||!f.length)return;unsel();const e=f.pop();t.push(e);const back=f==undoL;
  if(e.ch){for(const c of e.ch){IT.set(c.d,back?c.b:c.a);touch(c.d)}const i=P.findIndex(p=>p.id==e.ch[0].d);if(i>=0){const a=Y[i]*V.s+V.y,b=a+P[i].h*V.s;if(b<0||a>H)go(i)}}else{P=e.pg[back?0:1];layout();touch();keep();if(!$('pages').hidden)thumbs()}
  btns();render();
}
const btns=()=>{if($('b-undo')){$('b-undo').disabled=!undoL.length;$('b-redo').disabled=!redoL.length}};
/* 사진 */
const imgs=new Map();const env={img(f){const m=imgs.get(f);if(m)return m.width?m:null;imgs.set(f,{});fileOf(f).then(b=>createImageBitmap(new Blob([b]))).then(i=>{imgs.set(f,i);snaps.clear();soon()}).catch(()=>{});return null}};
const loadImgs=L=>Promise.all([...new Set(L.flat().filter(s=>s.t=='img').map(s=>s.f))].map(async f=>{if(!imgs.get(f)?.width)imgs.set(f,await createImageBitmap(new Blob([await fileOf(f)])))}));
/* PDF 그림: 필요한 크기로, 보이는 페이지부터 */
const bgs=new Map();
const bgKey=p=>p.pdf.f+'/'+p.pdf.n+'/'+(p.rot||0),seen=()=>{const a=pageAt(-V.y/V.s),b=pageAt((H-V.y)/V.s);return[a,b]};
/* 두 벌로 둔다: 작은 그림(lows)은 여러 쪽을 미리 그려 넘길 때 바로 보이고, 또렷한 그림(bgs)은 보이는 쪽만 이어서 그린다 */
const lows=new Map(),LOW=900;let bgY=0,bgDir=1,bgRun2=0;
const bgOf=p=>{const k=bgKey(p);return bgs.get(k)||lows.get(k)};
async function bgNext(){
  if(bgRun2>=2||!N)return;const[a,b]=seen(),want=V.s*dpr*1000,lv=[1100,1600,2200,2800].find(v=>v>=want*.93)||2800,o=[],mv=!!(g||glide||wT2);
  if(Math.abs(V.y-bgY)>4){bgDir=V.y<bgY?1:-1;bgY=V.y}
  for(let i=Math.max(0,a-1);i<=Math.min(P.length-1,b+2);i++)items(i);          // 옆 쪽 필기도 미리 읽어 둔다
  const low=i=>o.push([i,LOW]),far=bgDir>0?[b+1,b+2,a-1,b+3]:[a-1,a-2,b+1,a-3];for(let i=a;i<=b;i++)low(i);low(far[0]);if(!mv)for(let i=a;i<=b;i++)o.push([i,lv]);far.slice(1).forEach(low);if(!mv)o.push([far[0],Math.min(lv,2200)]);
  for(const[i,w]of o){const p=P[i];if(!p?.pdf)continue;const k=bgKey(p),h=bgs.get(k),key=k+'@'+w;if(h&&(h.bad||h.w>=w)||w==LOW&&lows.has(k)||bgIng.has(key))continue;
    bgIng.add(key);bgRun2++;const nid=N.id;
    PDF.raster(p,w,true).then(c=>{if(w==LOW){lows.set(k,{w,c});for(const[q,v]of lows)if(lows.size>14&&q!=k){v.c.width=0;lows.delete(q)}else break}else{const z=bgs.get(k);bgs.delete(k);bgs.set(k,{w,c});if(z?.c)z.c.width=0;snaps.delete(p.id)}if(!N)return;
      const[x,y]=seen(),near=new Set;for(let j=x-1;j<=y+1;j++)if(P[j]?.pdf)near.add(bgKey(P[j]));for(const[q,v]of bgs)if(bgs.size>4&&!near.has(q)){if(v.c)v.c.width=0;bgs.delete(q)}})
    .catch(e=>{if(N?.id==nid&&!/destroy|cancel/i.test(e.message)){bgs.set(k,{w,bad:true});say(e.message||'PDF를 그리지 못했습니다',4000)}})
    .finally(()=>{bgIng.delete(key);bgRun2--;soon();bgNext()});
    if(bgRun2>=2)return}
}
const bgIng=new Set;let wT2=0;
/* 그리기 */
function paper(c,p){
  c.fillStyle=p.paper?.c||'#fff';c.fillRect(0,0,PW,p.h);
  if(p.pdf){const g=bgOf(p);if(g?.c)c.drawImage(g.c,0,0,PW,p.h);else{c.fillStyle='#888';c.font='22px sans-serif';c.fillText(g?.bad?'이 페이지를 그리지 못했습니다':'불러오는 중…',40,60)}}
  else sheet(c,p);
}
function drawPage(c,i,view){
  const p=P[i];c.save();c.beginPath();c.rect(0,0,PW,p.h);c.clip();paper(c,p);for(const s of items(i))if(!(hide&&hide.has(s))&&(!view||meet(bbox(s),view)))draw(c,s,env);
  if(p.bm){c.fillStyle='#dc3128';c.beginPath();c.moveTo(930,0);c.lineTo(962,0);c.lineTo(962,52);c.lineTo(946,38);c.lineTo(930,52);c.fill()}c.restore();
}
function render(fast){
  wipe(B);if(!N)return;const[a,b]=seen();
  for(let i=a;i<=b;i++){
    const p=P[i];B.save();B.translate(0,Y[i]);B.fillStyle='#00000018';B.fillRect(-1.5/V.s,-1/V.s,PW+3/V.s,p.h+4/V.s);
    const q=snaps.get(p.id);if(fast&&q)B.drawImage(q,0,0,PW,p.h);else if(fast&&items(i).length>120){B.save();paper(B,p);B.restore()}else{const t=-V.y/V.s-Y[i],l=-V.x/V.s;drawPage(B,i,[l,t,l+W/V.s,t+H/V.s])}
    B.restore();
  }
  if(!fast){world(L);world(T);marks();bgNext();snapSoon();clearTimeout(vT);vT=setTimeout(()=>{if(N&&(N.view?.y!=V.y||N.view?.s!=V.s)){N.view={...V,w:W};DB.put('notes',N.id,N).catch(()=>{})}},900)}else{wipe(K);bgNext()}
  const n=pageAt((H/2-V.y)/V.s);if($('pg').n!=n||$('pg').t!=P.length){$('pg').n=n;$('pg').t=P.length;$('pg').textContent=`${n+1} / ${P.length}`}
}
let vT;let sR;const soon=()=>{if(!sR)sR=requestAnimationFrame(()=>{sR=0;render(!!(g||glide||wT2))})};
const snaps=new Map();let nT;
const snapSoon=()=>{clearTimeout(nT);nT=setTimeout(()=>{if(cur||g||glide||!N)return snapSoon();const[a,b]=seen();for(let i=a-1;i<=b+1;i++){const p=P[i];if(!p||snaps.has(p.id)||!ready(i))continue;const c=document.createElement('canvas'),z=Math.min(1.5,Math.sqrt(3.2e6/(PW*p.h)));c.width=PW*z;c.height=p.h*z;const x=c.getContext('2d');x.scale(z,z);drawPage(x,i);snaps.set(p.id,c);if(snaps.size>5){const k=snaps.keys().next().value;snaps.get(k).width=0;snaps.delete(k)}return snapSoon()}},260)};
const zmin=()=>Math.min(.3,W/PW*.5);
function keep(){const w=PW*V.s,h=Y.end*V.s,m=14;V.x=w+2*m<W?(W-w)/2:Math.min(m,Math.max(W-w-m,V.x));V.y=h+2*m<H?m:Math.min(m,Math.max(H-h-m,V.y))}
const fit=()=>{const c=(H/3-V.y)/V.s;V.s=Math.min((W-28)/PW,1.5);V.y=H/3-c*V.s;keep();render()},go=i=>{V.y=14-Y[i]*V.s;keep();render()};
function size(){const r=desk.getBoundingClientRect();if(!r.width||r.width==W&&r.height==H)return;const o=W;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);for(const c of ctx){c.canvas.width=W*dpr;c.canvas.height=H*dpr}if(!N)return;if(o&&o!=W)fit();else{keep();render()}}
const ro=new ResizeObserver(size);ro.observe(desk);
/* 좌표 */
let R0={left:0,top:0};const rect=()=>R0=desk.getBoundingClientRect(),wpt=e=>[(e.clientX-R0.left-V.x)/V.s,(e.clientY-R0.top-V.y)/V.s],loc=(q,i)=>[q[0],q[1]-Y[i]],on=(c,i)=>{world(c);c.translate(0,Y[i])};
/* ── 펜 ── */
let cur=null,lastPen=-1e9;
const wid=(o,p,a,b)=>{if(S.press===false)p=.5;                       // 펜 종류마다 굵기가 변하는 방식
  if(o.y=='cali'){const t=b&&dist(a,b)>.01?Math.atan2(b[1]-a[1],b[0]-a[0]):.8;return o.w*(.16+.95*Math.abs(Math.sin(t+.75)))}
  if(o.y=='gel'||o.y=='mark'||!o.pr)return o.w;if(o.y=='foun')return o.w*(.25+1.6*Math.pow(p,1.1));if(o.y=='brush')return o.w*(.1+2.3*Math.pow(p,1.5));return o.w*(.6+.8*Math.pow(p,.8))};
const SM=[0,7,12,18];                         // 손떨림 보정 세기: 화면에서 앞뒤로 살피는 길이(px)
function begin(e){
  rect();const w=wpt(e),i=pageAt(w[1]),q=loc(w,i),t=S.tool,p=e.pointerType=='mouse'||!e.pressure?.5:e.pressure;if(!N||q[0]<-40||q[0]>PW+40)return false;if(t=='era'&&!IT.has(P[i].id)){items(i);return false}
  cur={id:e.pointerId,i,pid:P[i].id,tool:t,t0:performance.now(),t:[[e.clientX,e.clientY,performance.now()]],last:q,pr:p,at:q,far:0,ty:e.pointerType};
  const o=S[t];
  if(t=='era'){cur.b=items(i);rub(q,q)}
  else if(t=='las'){cur.P=[q];wipe(L)}
  else if(t=='tape'){cur.s={t:'tape',p:[q,q],w:o.w,c:o.c,pt:o.pt}}
  else if(t=='txt'||t=='hand')cur.P=[q];
  else{const r=ruled(q,i);cur.ru=r;if(r)q.splice(0,2,...r(q));if(t=='pen'&&!r){SN.take(i);if(o.y=='line'){const z=SN.start(q);if(z)cur.at=z}}else SN.none();cur.a0=q;
    cur.s={t:t=='hi'?'hi':'pen',y:o.y,c:o.c,w:o.w,p:[[...q,t=='hi'?o.w:wid(o,p)]]};cur.A=[cur.s.p[0].slice()];cur.D=[0];cur.n=0;cur.H=(SM[S.smooth]??0)/V.s;$('live').style.opacity=$('tail').style.opacity=alphaOf(cur.s);wipe(L);wipe(T);pre();tip();if(S.shape&&o.y!='line')cur.h=setInterval(still,40)}
  return true;
}
function pre(){for(const c of[L,T]){on(c,cur.i);c.setLineDash([]);c.lineCap=cur.s.y=='flat'?'butt':'round';c.lineJoin='round';c.strokeStyle=cur.s.y=='penc'||cur.s.y=='cray'?pencil(c,cur.s.c):cur.s.c}}
function tip(f){const s=cur.s;wipe(T);on(T,cur.i);if(plain(s)){T.lineWidth=s.w;T.setLineDash(dashOf(s));pathOf(T,f?[...s.p,f]:s.p);T.stroke()}else{for(let i=Math.max(1,cur.n);i<s.p.length;i++)seg(T,s.p,i);ends(T,s.p);if(f){const b=s.p[s.p.length-1];T.lineWidth=b[2];T.beginPath();T.moveTo(b[0],b[1]);T.lineTo(f[0],f[1]);T.stroke()}}}
function still(){                            // 잠깐 멈추면 도형으로
  if(!cur||cur.k||!cur.s)return;const n=performance.now(),t=cur.t;while(t.length>1&&t[1][2]<n-S.hold)t.shift();if(n-cur.t0<S.hold+60)return;
  const z=t[t.length-1];if(!t.every(q=>Math.hypot(q[0]-z[0],q[1]-z[1])<6)){cur.no=false;return}if(cur.no)return;const k=guess(cur.s.p);if(!k){cur.no=true;if(cur.far>40)say('도형으로 알아보지 못해 글씨로 두었습니다');return}
  const r=cur.ru?k:SN.reach(k,loc(wpt({clientX:z[0],clientY:z[1]}),cur.i));cur.k0=cur.k=SN.make(r);cur.hold=z;show();
}
function tag(c,k,q,say1){                         // 딱 멈춘 각도를 펜 옆에 보여 준다
  if(k.k!='line')return;const d=incl(k.p[0],k.p[1]);if(d==null&&!say1)return;const z=1/V.s,t=say1||d+'°';q=q||k.p[1];c.save();c.setLineDash([]);c.globalAlpha=1;c.font=`700 ${15*z}px sans-serif`;const w=c.measureText(t).width+14*z,x=q[0]+18*z,y=q[1]-38*z;c.fillStyle='#111';c.fillRect(x,y,w,25*z);c.fillStyle='#fff';c.fillText(t,x+7*z,y+18*z);c.restore();
}
const show=()=>{wipe(L);wipe(T);on(L,cur.i);const{p,...s}=cur.s;$('live').style.opacity=1;draw(L,{...s,k:cur.k});SN.mark(L);tag(L,cur.k)};
function move(e){
  let E=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!E.length)E=[e];const q=loc(wpt(e),cur.i),t=cur.tool;cur.far=Math.max(cur.far,Math.hypot(e.clientX-cur.t[0][0],e.clientY-cur.t[0][1]),dist(q,cur.a0||cur.at)*V.s);
  if(t=='era'){cur.e=q;if(!cur.raf)cur.raf=requestAnimationFrame(()=>{if(cur?.raf){cur.raf=0;rub(cur.last,cur.e);cur.last=cur.e}});return}
  if(t=='las'){for(const v of E)cur.P.push(loc(wpt(v),cur.i));cur.last=q;return lasso()}
  if(t=='tape'){cur.s={...cur.s,p:[cur.at,level(cur.at,q)]};wipe(L);on(L,cur.i);draw(L,cur.s);return}
  if(!cur.s)return;
  if(cur.k){if(!cur.go&&Math.hypot(e.clientX-cur.hold[0],e.clientY-cur.hold[1])<7)return;if(!cur.go){cur.go=true;cur.from=q}const k=cur.k0;cur.k=k.k=='line'?{...k,p:[k.p[0],SN.end(k.p[0],q,level(k.p[0],q))]}:SN.grow(stretch(k,cur.from,q));return show()}
  if(cur.s.y=='line'){let r=cur.ru?cur.ru(q):q;const m=cur.ru||t!='pen'?null:slopeOf(S.sl);cur.sl=m!=null;cur.s.p=[cur.at.slice(0,2).concat(cur.s.w),[...(m!=null?SN.rail(cur.at,r,m):SN.end(cur.at,r,level(cur.at,r))),cur.s.w]];wipe(L);wipe(T);on(L,cur.i);draw(L,{...cur.s,y:'ball',p:undefined,k:{k:'line',p:cur.s.p.map(a=>a.slice(0,2))}});SN.mark(L);tag(L,{k:'line',p:cur.s.p},null,m!=null&&'기울기 '+S.sl);return}
  const A=cur.A,D=cur.D,o=S[t],hi=t=='hi',put=(r,w)=>{A.push([r[0],r[1],w]);D.push(D[D.length-1]+dist(r,A[A.length-2]))},z=cur.end;if(z){A.pop();D.pop();cur.end=null}
  for(const v of E){
    let r=loc(wpt(v),cur.i);if(cur.ru)r=cur.ru(r);const b=A[A.length-1];
    const p=v.pointerType=='mouse'||!v.pressure?.5:v.pressure;cur.pr+=(p-cur.pr)*.4;if(dist(r,b)*V.s<.8){cur.end=r;continue}cur.end=null;let w=hi?o.w:wid(o,cur.pr,b,r);if(o.y=='cali'||o.y=='brush')w=b[2]+(w-b[2])*.35;put(r,w);
  }
  {const s=cur.s.p,n0=cur.n;if(cur.end)put(cur.end,A[A.length-1][2]);s.length=n0;s.push(...steady(A,D,n0,cur.H));const E=D[D.length-1]-steadyLag(cur.H)-1.6/V.s;let n=n0;while(n<A.length-2&&D[n]<E)n++;cur.n=n;if(!plain(cur.s))for(let i=Math.max(1,n0);i<n;i++)seg(L,s,i)}
  const F=e.getPredictedEvents?e.getPredictedEvents():[];let f=cur.ru?cur.ru(q):q;if(F.length&&!cur.ru){const z=loc(wpt(F[F.length-1]),cur.i);if(dist(z,q)*V.s<40)f=z}tip(f);cur.t.push([e.clientX,e.clientY,performance.now()]);
}
function end(e){
  const c=cur;cur=null;clearInterval(c.h);wipe(T);const t=c.tool,small=c.far<6;if(c.k&&!SN.ok(c.k))c.k=SN.ok(c.k0)?c.k0:null;if(small&&c.un&&!c.k&&(t=='pen'||t=='hi'))return wipe(L);   // 고른 것이 있을 때 톡 찍으면 고르기만 풀린다
  if(t=='era'){if(c.raf){cancelAnimationFrame(c.raf);cur=c;rub(c.last,c.e);cur=null;wipe(T)}const n=IT.get(c.pid);if(n!=c.b){IT.set(c.pid,c.b);change([[c.pid,n]])}if(small){const s=[...items(c.i)].reverse().find(s=>s.t=='tape'&&over(s,c.at,0));}if(S.era.back)pick(S.last=='era'?'pen':S.last);return}
  if(t!='era'&&small&&!c.k){const s=[...items(c.i)].reverse().find(s=>s.t=='tape'&&over(s,c.at,0));if(s){wipe(L);return change([[c.pid,items(c.i).map(x=>x==s?{...s,open:!s.open}:x)]],false),render()}}
  if(t=='las')return catchSel(c,small);if(t=='txt'){if(small)textAt(c.i,c.at);return}if(t=='hand')return;
  let s=c.s;if(s.y=='line'){if(small||c.sl&&dist(s.p[0],s.p[1])*V.s<4)return wipe(L);c.k={k:'line',...(c.sl?{f:'sl'}:{}),p:s.p.map(a=>a.slice(0,2))};s.y='ball'}if(t=='tape'){wipe(L);if(small)return}
  else{if(c.k){const{p,...r}=s;s={...r,k:c.k}}else{if(s.y=='brush'&&s.p.length>8){const n=s.p.length,k=Math.min(7,n>>2);s.p=s.p.map((q,i)=>[q[0],q[1],q[2]*Math.min(1,.25+(i+1)/k,.12+(n-1-i)/k)])}s={...s,p:s.p.map(q=>q.map(v=>Math.round(v*100)/100))}}}
  if(t=='hi'&&!s.k&&S.hiStraight){const p=s.p;s={...s,k:{k:'line',p:[p[0].slice(0,2),level(p[0],p[p.length-1])]}};delete s.p}
  change([[c.pid,[...items(c.i),s]]]);B.save();on(B,c.i);B.beginPath();B.rect(0,0,PW,P[c.i].h);B.clip();draw(B,s,env);B.restore();wipe(L);snapSoon();
  if(s.k&&s.t=='pen')select(c.i,[s],true);
}
const drop=()=>{if(!cur)return;clearInterval(cur.h);if(cur.tool=='era')IT.set(cur.pid,cur.b);cur=null;wipe(L);wipe(T);render()};
/* 펜이 중간에 끊기거나(아이패드가 입력을 가져감) 뗀 신호가 빠지면, 쓰던 데까지 남긴다 */
const settle=()=>{if(cur)cur.s||cur.tool=='era'?end({}):drop()};
/* 기록: 필기가 줄어든 까닭을 나중에 찾을 수 있게 노트에 짧게 남긴다(시각, 까닭) */
const lg=k=>{if(N){const a=N.lg=N.lg||[];a.push([Date.now(),k]);if(a.length>80)a.splice(0,a.length-80)}};
/* 지우개 */
const cross4=(a,b,c,d)=>{const f=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return f(a,b,c)*f(a,b,d)<0&&f(c,d,a)*f(c,d,b)<0};
function brushed(s,a,b,r){const p=trace(s),d=r+s.w/2;if(p.length==1)return near(p[0],a,b)<d;for(let i=1;i<p.length;i++){const u=p[i-1],v=p[i];if(near(v,a,b)<d||near(a,u,v)<d||near(b,u,v)<d||cross4(a,b,u,v))return true}return near(p[0],a,b)<d}
const eraR=()=>S.era.w*MM/2;
function rub(a,b){
  const r=eraR(),all=items(cur.i),bb=[Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r],part=S.era.m=='part';let n=null,re=null;
  for(let i=0;i<all.length;i++){const s=all[i],hit=!s.lock&&!isObj(s)&&!(S.era.hi&&s.t!='hi')&&meet(bbox(s),bb)&&brushed(s,a,b,r);
    if(!hit){if(n)n.push(s);continue}n=n||all.slice(0,i);const whole=!part||s.t=='tape'||s.k||plain(s),m=s.w+4,u=whole?bbox(s):[bb[0]-m,bb[1]-m,bb[2]+m,bb[3]+m];re=re?[Math.min(re[0],u[0]),Math.min(re[1],u[1]),Math.max(re[2],u[2]),Math.max(re[3],u[3])]:u;if(part&&s.t!='tape')n.push(...cut(s,a,b,r))}
  if(n){IT.set(cur.pid,n);snaps.delete(cur.pid);patch(cur.i,re)}
  wipe(T);on(T,cur.i);T.strokeStyle='#d9261c';T.lineWidth=1.5/V.s;T.beginPath();T.arc(b[0],b[1],r,0,TAU);T.stroke();
}
function patch(i,b){                         // 한 페이지의 네모난 자리만 다시 그린다
  const z=V.s*dpr,x0=Math.max(0,Math.floor(b[0]*z+V.x*dpr)-1),y0=Math.max(0,Math.floor((b[1]+Y[i])*z+V.y*dpr)-1),x1=Math.min(B.canvas.width,Math.ceil(b[2]*z+V.x*dpr)+1),y1=Math.min(B.canvas.height,Math.ceil((b[3]+Y[i])*z+V.y*dpr)+1);if(x1<=x0||y1<=y0)return;
  B.save();B.setTransform(1,0,0,1,0,0);B.beginPath();B.rect(x0,y0,x1-x0,y1-y0);B.clip();on(B,i);drawPage(B,i,[(x0/dpr-V.x)/V.s,(y0/dpr-V.y)/V.s-Y[i],(x1/dpr-V.x)/V.s,(y1/dpr-V.y)/V.s-Y[i]]);B.restore();world(B);
}
/* 자 */
const RU={x:0,y:0,r:0};
function ruled(q,i){                          // 자 가장자리 가까이에서 시작하면 그 선에 붙인다
  if($('ruler').hidden)return null;const C=Math.cos(RU.r),Z=Math.sin(RU.r),sc=a=>[a[0]*V.s+V.x-RU.x,(a[1]+Y[i])*V.s+V.y-RU.y],a=sc(q),v=-a[0]*Z+a[1]*C,u=a[0]*C+a[1]*Z;if(Math.abs(u)>380||Math.abs(Math.abs(v)-46)>24)return null;const side=Math.sign(v)*47;
  return p=>{const b=sc(p),u=b[0]*C+b[1]*Z,x=RU.x+u*C-side*Z,y=RU.y+u*Z+side*C;return[(x-V.x)/V.s,(y-V.y)/V.s-Y[i]]};
}
const ruler=()=>{const r=$('ruler');r.style.left=RU.x+'px';r.style.top=RU.y+'px';r.style.transform=`rotate(${RU.r}rad)`;let d=Math.round(-RU.r*57.2958)%180;if(d<0)d+=180;$('deg').textContent=d+'°'};
{const m=new Map;let s;const r=$('ruler'),st=()=>{const p=[...m.values()];s={x:RU.x,y:RU.y,r:RU.r,c:p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]),a:p[1]?Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]):0}};
 r.addEventListener('pointerdown',e=>{if(e.target.id=='deg')return;if(e.pointerType=='pen'){return}e.stopPropagation();r.setPointerCapture(e.pointerId);m.set(e.pointerId,[e.clientX,e.clientY]);st()});
 r.addEventListener('pointermove',e=>{if(!m.has(e.pointerId))return;m.set(e.pointerId,[e.clientX,e.clientY]);const p=[...m.values()],c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);RU.x=s.x+c[0]-s.c[0];RU.y=s.y+c[1]-s.c[1];if(p[1]){let a=s.r+Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])-s.a;const n=[0,30,45,60,90,120,135,150,180].flatMap(v=>[v,-v,v+180,v-360]).map(v=>v/57.29578).find(v=>Math.abs(a-v)<.04);RU.r=n??a}ruler()});
 for(const n of['pointerup','pointercancel'])r.addEventListener(n,e=>{m.delete(e.pointerId);if(m.size)st()});
 let tt;$('deg').addEventListener('click',()=>{if(tt){clearTimeout(tt);tt=0;RU.r+=Math.PI/2}else{tt=setTimeout(()=>{tt=0;const k=Math.PI/4;RU.r=Math.abs(RU.r/k-Math.round(RU.r/k))<.01?RU.r+k:Math.round(RU.r/k)*k;ruler()},260);return}ruler()})}
/* 레이저(굿노트 방식): 점 / 꼬리, 꼬리는 1초 뒤 사라짐. 저장되지 않음 */
let las=[],lasOn=null,lasR=0;
function laser(e,ph){rect();const E=e.getCoalescedEvents&&ph==1?e.getCoalescedEvents():[e],q=v=>[v.clientX-R0.left,v.clientY-R0.top];
  if(ph==0){lasOn={id:e.pointerId,p:[q(e)],dot:S.laser.m=='dot'};las.push(lasOn)}else if(ph==1)(E.length?E:[e]).forEach(v=>lasOn.p.push(q(v)));else{lasOn.end=performance.now();lasOn=null}if(!lasR)lasR=requestAnimationFrame(lasDraw)}
function lasDraw(){lasR=0;const n=performance.now();X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,W,H);las=las.filter(l=>!l.end||!l.dot&&n-l.end<1000);X.lineCap=X.lineJoin='round';
  for(const l of las){X.globalAlpha=l.end?Math.min(1,(1000-(n-l.end))/350):1;const e=l.p[l.p.length-1];if(l.dot){const d=X.createRadialGradient(e[0],e[1],0,e[0],e[1],16);d.addColorStop(0,'#fff');d.addColorStop(.25,'#ff3b30');d.addColorStop(.5,'#ff3b3099');d.addColorStop(1,'#ff3b3000');X.fillStyle=d;X.beginPath();X.arc(e[0],e[1],16,0,TAU);X.fill()}
    else for(const[w,c]of[[13,'#ff3b3030'],[8,'#ff3b3066'],[5,'#ff3b30'],[1.8,'#fff']]){X.strokeStyle=c;X.lineWidth=w;pathOf(X,l.p);X.stroke()}}
  X.globalAlpha=1;if(las.length)lasR=requestAnimationFrame(lasDraw)}
/* ── 올가미와 고르기 ── */
function lasso(){wipe(L);on(L,cur.i);$('live').style.opacity=1;L.strokeStyle='#d9261c';L.lineWidth=1.8/V.s;L.setLineDash([7/V.s,5/V.s]);const p=cur.P;if(S.las.m=='box'){const a=p[0],b=p[p.length-1];L.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}else{L.beginPath();p.forEach((q,i)=>i?L.lineTo(...q):L.moveTo(...q));L.stroke()}L.setLineDash([])}
function catchSel(c,small){
  wipe(L);const all=items(c.i);if(small){const s=hitItem(c.i,c.at);return s?select(c.i,[s]):unsel()}
  let p=c.P;if(S.las.m=='box'){const a=p[0],b=p[p.length-1];p=[a,[b[0],a[1]],b,[a[0],b[1]]]}
  const X1=p.map(q=>q[0]),Y1=p.map(q=>q[1]),pb=[Math.min(...X1),Math.min(...Y1),Math.max(...X1),Math.max(...Y1)];if(p.length>400)p=p.filter((_,i)=>i%Math.ceil(p.length/400)==0);const o=all.filter(s=>{if(s.lock||!meet(bbox(s),pb))return false;if(isObj(s)){const q=[...trace(s).slice(0,4),[s.cx,s.cy]];return q.filter(v=>inside(v,p)).length>2}const q=trace(s);return q.some(v=>inside(v,p))||q.some((v,i)=>i&&p.some((w,j)=>cross4(q[i-1],v,w,p[(j+1)%p.length])))});if(o.length)select(c.i,o,false,p);else unsel();
}
const hitItem=(i,q,r=12)=>{const A=items(i);for(let n=A.length-1;n>=0;n--)if(over(A[n],q,r/V.s)&&!(A[n].t=='tape'))return A[n];return null};
function select(i,L0,quiet,z){                // z: 그린 올가미. 있으면 고른 뒤에도 크기를 필기에 맞추지 않고 그대로 둔다
  const A=items(i),G=new Set(L0.map(s=>s.g).filter(Boolean)),set=new Set(L0);for(const s of A)if(s.g&&G.has(s.g))set.add(s);
  for(const s of[...set])if(s.t=='note'){const b=trace(s);for(const x of A)if(x!=s&&!set.has(x)&&A.indexOf(x)>A.indexOf(s)){const c=bbox(x);if(inside([(c[0]+c[2])/2,(c[1]+c[3])/2],b))set.add(x)}}   // 메모지 위의 글씨는 함께
  sel={i,pid:P[i].id,set,auto:quiet};if(z&&!(set.size==1&&isObj(L0[0])))sel.z=z;box();marks();$('menu').hidden=true;
}
const one=()=>sel&&sel.set.size==1?[...sel.set][0]:null,box=()=>{const s=one();if(sel.z){const X=sel.z.map(q=>q[0]),Y1=sel.z.map(q=>q[1]);sel.r=0;sel.b=[Math.min(...X),Math.min(...Y1),Math.max(...X),Math.max(...Y1)];return}sel.r=s&&isObj(s)?s.r||0:0;if(s&&isObj(s))sel.b=[s.cx-s.w/2,s.cy-s.h/2,s.cx+s.w/2,s.cy+s.h/2];else sel.b=unite([...sel.set])};
const unsel=()=>{if(sel){sel=null;hide=null;$('menu').hidden=true;wipe(K)}};
const mid=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],turnAt=(q,c,r)=>{const C=Math.cos(r),Z=Math.sin(r),x=q[0]-c[0],y=q[1]-c[1];return[c[0]+x*C-y*Z,c[1]+x*Z+y*C]};
const pads=()=>{const g=9/V.s,b=[sel.b[0]-g,sel.b[1]-g,sel.b[2]+g,sel.b[3]+g],c=mid(b),t=q=>turnAt(q,c,sel.r),o={tl:t([b[0],b[1]]),tr:t([b[2],b[1]]),br:t([b[2],b[3]]),bl:t([b[0],b[3]]),rot:t([c[0],b[1]-34/V.s])};if(one()?.t=='txt')o.side=t([b[2],c[1]]);return o};
const knobby=()=>{if(sel.z)return null;const s=one();if(s)return s.k&&!s.lock?[s]:null;const A=[...sel.set],g=A[0]?.g;if(!g||A.some(x=>x.g!=g||x.lock))return null;const C=A.filter(x=>x.k?.k=='curve');return C.length&&C.length<5?C:null};
function marks(){
  wipe(K);if(!sel||sel.M)return;on(K,sel.i);const z=1/V.s,h=pads(),s=knobby();K.lineWidth=1.6*z;K.strokeStyle='#d9261c';K.setLineDash([6*z,4*z]);K.beginPath();(sel.z||[h.tl,h.tr,h.br,h.bl]).forEach((q,i)=>i?K.lineTo(q[0],q[1]):K.moveTo(q[0],q[1]));K.closePath();if(!(s&&sel.auto))K.stroke();K.setLineDash([]);
  const dot=(q,r,f)=>{K.beginPath();K.arc(q[0],q[1],r*z,0,TAU);K.fillStyle=f;K.fill();K.stroke()};if([...sel.set].every(x=>x.lock))return;
  if(!(s&&sel.auto)){const m=turnAt([mid(sel.b)[0],sel.b[1]-9*z],mid(sel.b),sel.r);K.beginPath();K.moveTo(...m);K.lineTo(...h.rot);K.stroke();dot(h.rot,7,'#fff');for(const k of['tl','tr','br','bl'])dot(h[k],6,'#111');if(h.side)dot(h.side,6,'#fff')}
  if(s){K.lineWidth=2*z;for(const c of s)knobs(c.k).forEach(q=>dot(q,7,'#fff'))}
}
function grabSel(e){                          // 고른 것을 잡았으면 true
  if(!sel)return false;rect();const q=loc(wpt(e),sel.i),r=(e.pointerType=='touch'?26:15)/V.s,h=pads(),s=knobby(),lock=[...sel.set].every(x=>x.lock);let m=null,n=-1,ks=null;
  if(!lock){if(s){let d=r;for(const c of s)knobs(c.k).forEach((a,i)=>{const t=dist(a,q);if(t<d){d=t;n=i;m='knob';ks=c}})}
    if(!m&&!(s&&sel.auto)&&!(sel.z&&inside(q,sel.z))){if(dist(h.rot,q)<r)m='rot';else if(h.side&&dist(h.side,q)<r)m='side';else for(const k of['tl','tr','br','bl'])if(dist(h[k],q)<r)m='size'}}
  if(!m){if(s&&sel.auto)return false;if(inside(q,[h.tl,h.tr,h.br,h.bl]))m='move';else return false}
  $('menu').hidden=true;SN.take(sel.i,sel.set);sel.d={id:e.pointerId,ty:e.pointerType,m,n,q,c:mid(sel.b),s:ks,lock,e:[e.clientX,e.clientY],far:0};if(m=='knob'){const a=knobs(ks.k)[n];sel.d.o=[a[0]-q[0],a[1]-q[1]]}return true;
}
function slideSel(e){
  const d=sel.d,q=loc(wpt(e),sel.i),c=d.c;d.far=Math.max(d.far,Math.hypot(e.clientX-d.e[0],e.clientY-d.e[1]));if(d.lock||d.far<5&&!sel.M)return;
  if(d.m=='knob'){let t=[q[0]+d.o[0],q[1]+d.o[1]];d.g=null;const sn=SN.knob(d.s.k,d.n,t);if(sn){d.t=sn.t;sel.N=new Map([[d.s,{...d.s,k:sn.k}]]);return paintSel()}
    if(d.s.k.k=='curve'){const a=knobs(d.s.k)[d.n],x=(t[0]-a[0])*V.s,y=(t[1]-a[1])*V.s;if(Math.abs(y)>=Math.abs(x)&&Math.abs(x)<Math.max(10,Math.abs(y)*.21)){t=[a[0],t[1]];d.g=[a,0]}else if(Math.abs(x)>Math.abs(y)&&Math.abs(y)<Math.max(10,Math.abs(x)*.21)){t=[t[0],a[1]];d.g=[a,1]}}   // 거의 위아래·양옆이면 똑바로
    const tu=SN.tune(d.s.k,d.n,t,d.g),k=tu?tu.k:turnKnob(d.s.k,d.n,t);if(tu)t=tu.t;d.t=k.k=='poly'?k.p[d.n]:t;sel.N=new Map([[d.s,{...d.s,k}]])}
  else if(d.m=='side'){const t=one(),C=Math.cos(t.r||0),Z=Math.sin(t.r||0),dx=(q[0]-d.q[0])*C+(q[1]-d.q[1])*Z,w=Math.max(60,t.w+dx),n={...t,w};n.h=textH(n);const a=(w-t.w)/2,b=(n.h-t.h)/2;n.cx+=a*C-b*Z;n.cy+=a*Z+b*C;sel.N=new Map([[t,n]])}
  else{let M;if(d.m=='move')M=slip([1,0,0,1,q[0]-d.q[0],q[1]-d.q[1]]);else if(d.m=='size'){let z=Math.max(.05,dist(q,c)/dist(d.q,c));const s=one();if(s?.k?.k=='ell'&&s.t=='pen'){const k=xf(s,around(c,z,0)).k;z*=SN.grow(k).rx/k.rx}else z*=SN.scale([...sel.set].map(s=>xf(s,around(c,z,0))),c);M=around(c,z,0)}else{let r=Math.atan2(q[1]-c[1],q[0]-c[0])-Math.atan2(d.q[1]-c[1],d.q[0]-c[0]);const k=Math.PI/12,t=r+sel.r,n=Math.round(t/k)*k;if(Math.abs(t-n)<.03)r=n-sel.r;M=around(c,1,r)}warp(M);return}
  paintSel();
}
/* 옮기는 도형의 중요한 점이 다른 도형의 중요한 점·선에 가까우면 그만큼 더 옮겨 딱 맞춘다 */
const slip=M=>{const L0=[...sel.set].filter(s=>s.k&&s.t=='pen');if(!L0.length||L0.length>24)return M;const d=SN.drag(L0.map(s=>xf(s,M)));return d?mul([1,0,0,1,d[0],d[1]],M):M};
function warp(M){sel.W=M;sel.N=new Map([...sel.set].map(s=>[s,s.lock?s:xf(s,M)]));paintSel()}
function paintSel(){if(!sel.M){sel.M=true;hide=sel.set;render();wipe(K)}wipe(L);$('live').style.opacity=1;on(L,sel.i);for(const s of items(sel.i))if(sel.set.has(s))draw(L,sel.N.get(s)||s,env);SN.mark(L);const d=sel.d;if(d?.m=='knob'){const z=1/V.s;L.save();L.setLineDash([5*z,5*z]);L.lineWidth=1.4*z;L.strokeStyle='#d9261c';if(d.g){const[a,h]=d.g;L.beginPath();h?(L.moveTo(0,a[1]),L.lineTo(PW,a[1])):(L.moveTo(a[0],0),L.lineTo(a[0],P[sel.i].h));L.stroke()}L.restore();const k=sel.N.get(d.s).k;if(d.t&&k.k!='line'){L.beginPath();L.arc(d.t[0],d.t[1],8*z,0,TAU);L.fillStyle='#fff';L.fill();L.lineWidth=2*z;L.strokeStyle='#d9261c';L.stroke()}if(d.s.k.k=='line')tag(L,k,knobs(k)[d.n])}}
function dropSel(ok){
  const d=sel.d;sel.d=null;if(!sel.M){if(ok&&d&&d.far<6){if(d.m!='knob')menu();else if(sel.auto&&d.ty!='touch')unsel()}return}hide=null;sel.M=false;wipe(L);const N2=sel.N,W2=sel.W;sel.N=sel.W=null;if(!ok){marks();return render()}
  const i=sel.i,A=items(i).map(s=>N2.get(s)||s),moved=[...sel.set].map(s=>N2.get(s)||s),c=mid(unite(moved)),j=pageAt(c[1]+Y[i]);sel.auto=false;if(sel.z&&W2)sel.z=sel.z.map(q=>at(W2,q));
  if(j!=i&&ready(j)){const D=[1,0,0,1,0,Y[i]-Y[j]],m=moved.map(s=>xf(s,D)),k=new Set(moved);change([[P[i].id,A.filter(s=>!k.has(s))],[P[j].id,[...items(j),...m]]]);select(j,m,false,sel.z&&sel.z.map(q=>at(D,q)))}
  else{change([[sel.pid,A]]);sel.set=new Set(moved);if(d&&d.m=='knob'&&sel.set.size==1&&!sel.full)sel.auto=true;box()}render();
}
/* 올가미 메뉴: 노타빌리티 도움말의 항목과 차례 */
const M_={style:'스타일',copy:'복사',cut:'오려두기',dup:'복제',group:'그룹',ungroup:'그룹 풀기',save:'저장',del:'삭제',fx:'좌우 뒤집기',fy:'상하 뒤집기',crop:'자르기',lock:'잠금',unlock:'잠금 풀기',up:'앞으로 보내기',down:'뒤로 보내기',top:'맨 앞으로',bottom:'맨 뒤로',fit:'페이지에 맞추기',round:'모서리 둥글게',sharp:'모서리 각지게',edit:'글 고치기',paste:'붙여넣기',text:'글상자 추가',all:'모두 고르기',more:'더 보기'};
function menu(more){
  const s=one(),A=[...sel.set],lock=A.every(x=>x.lock),g=A.some(x=>x.g);let L1,L2=[];
  if(lock)L1=['unlock','copy'];
  else if(s?.t=='img'){L1=['crop','dup','cut','copy','lock','up','down','del'];L2=[s.rd?'sharp':'round','fit','fy','fx','top','bottom','save']}
  else if(s?.t=='txt'){L1=['edit','style','dup','cut','copy','lock','del'];L2=['up','down','top','bottom','save']}
  else if(s?.t=='note'){L1=['dup','cut','copy','lock','del'];L2=['top','bottom']}
  else{L1=['style','copy','cut','dup',g?'ungroup':'group','save','del'];L2=['fx','fy',...(A.some(x=>x.k||isObj(x))?['lock']:[]),'top','bottom'];if(A.length<2&&!g)L1=L1.filter(x=>x!='group')}
  put(more?L2:[...L1,...(L2.length?['more']:[])],sel.i,[sel.b[0],sel.b[1],sel.b[2],sel.b[3]]);
}
function put(L0,i,b){const m=$('menu');m.innerHTML=L0.map(k=>`<button data-m="${k}">${M_[k]}</button>`).join('');m.hidden=false;const w=m.offsetWidth,h=m.offsetHeight,x=(b[0]+b[2])/2*V.s+V.x,y=(b[1]+Y[i])*V.s+V.y-54-h,y2=(b[3]+Y[i])*V.s+V.y+22;m.style.left=Math.max(8,Math.min(W-w-8,x-w/2))+'px';m.style.top=(y>8?y:Math.min(H-h-8,Math.max(8,y2)))+'px'}
const swap=(f,keepSel=true)=>{const A=[...sel.set],N2=new Map(A.map(s=>[s,f(s)]));change([[sel.pid,items(sel.i).map(s=>N2.get(s)||s)]]);sel.set=new Set(N2.values());box();render()};
const fresh=(L0,M)=>{const g=new Map;return L0.map(s=>{const o=xf(s,M);if(s.g){if(!g.has(s.g))g.set(s.g,uid());o.g=g.get(s.g)}return o})};
function paste(i,q){if(!clip?.length)return;const c=mid(unite(clip)),n=fresh(clip,[1,0,0,1,q[0]-c[0],q[1]-c[1]]);change([[P[i].id,[...items(i),...n]]]);select(i,n);render()}
const ORDER={up(A,S0){for(let i=A.length-2;i>=0;i--)if(S0.has(A[i])&&!S0.has(A[i+1]))[A[i],A[i+1]]=[A[i+1],A[i]]},down(A,S0){for(let i=1;i<A.length;i++)if(S0.has(A[i])&&!S0.has(A[i-1]))[A[i],A[i-1]]=[A[i-1],A[i]]},top(A,S0){const a=A.filter(s=>!S0.has(s)),b=A.filter(s=>S0.has(s));A.splice(0,A.length,...a,...b)},bottom(A,S0){const a=A.filter(s=>S0.has(s)),b=A.filter(s=>!S0.has(s));A.splice(0,A.length,...a,...b)}};
$('menu').addEventListener('click',async e=>{
  const k=e.target.dataset.m;if(!k)return;if(k=='more')return menu(true);$('menu').hidden=true;
  if(k=='paste')return paste(press.i,press.q);if(k=='text')return textAt(press.i,press.q);if(k=='all'){const A=items(press.i).filter(s=>!s.lock);if(A.length){pick('las');select(press.i,A)}return}
  const A=items(sel.i).filter(s=>sel.set.has(s)),c=mid(sel.z?unite(A):sel.b);
  if(k=='copy'||k=='cut'){clip=A;DB.put('kv','clip',A).catch(()=>{});say(k=='cut'?'오려두었습니다. 빈 곳을 길게 누르면 붙여넣습니다.':'복사했습니다. 빈 곳을 길게 누르면 붙여넣습니다.')}
  if(k=='cut'||k=='del'){change([[sel.pid,items(sel.i).filter(s=>!sel.set.has(s))]]);unsel();return render()}
  if(k=='dup'){const n=fresh(A,[1,0,0,1,24,24]);change([[sel.pid,[...items(sel.i),...n]]]);select(sel.i,n,false,sel.z&&sel.z.map(q=>[q[0]+24,q[1]+24]));return render()}
  if(k=='group'){const g=uid();return swap(s=>({...s,g}))}if(k=='ungroup')return swap(({g,...s})=>s);
  if(k=='lock')return swap(s=>({...s,lock:1})),say('잠갔습니다. 손가락으로 누르면 잠금을 풀 수 있습니다.');if(k=='unlock')return swap(({lock,...s})=>s);
  if(k=='fx')return swap(s=>xf(s,around(c,1,0,-1,1)));if(k=='fy')return swap(s=>xf(s,around(c,1,0,1,-1)));if(k=='round')return swap(s=>({...s,rd:1}));if(k=='sharp')return swap(({rd,...s})=>s);
  if(k=='fit'){const s=one(),p=P[sel.i],z=Math.min(960/s.w,(p.h-40)/s.h);return swap(s=>({...s,w:s.w*z,h:s.h*z,cx:500,cy:p.h/2,r:0}))}
  if(ORDER[k]){const L0=[...items(sel.i)];ORDER[k](L0,sel.set);change([[sel.pid,L0]]);return render()}
  if(k=='save'){const b=unite(A),st=await DB.get('kv','stick')||[];st.unshift({id:uid(),b,L:A});await DB.put('kv','stick',st.slice(0,80));return say('스티커에 저장했습니다. + 메뉴에서 꺼내 씁니다.')}
  if(k=='edit')return edit(sel.i,one());if(k=='crop')return cropBox(one());if(k=='style')return styleBox(A);
});
/* ── 손가락 ── */
const palmy=()=>performance.now()-lastPen<1500;       // 쓰는 중에 놓인 손바닥
const F=new Map();let g=null,glide=0,press=null,lp;
const cen=()=>{const p=[...F.values()];return[p.reduce((t,a)=>t+a[0],0)/p.length-R0.left,p.reduce((t,a)=>t+a[1],0)/p.length-R0.top]},spread=()=>{const p=[...F.values()];return p[1]?[Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])]:[0,0]};
function grab(){rect();const c=cen(),[d,a]=spread();g={...(g||{t:performance.now(),m:0,v0:{...V}}),n:F.size,top:Math.max(g?.top||0,F.size),v:{...V},c,d,a,l:[[...c,performance.now()]]};
  if(F.size==2&&sel&&!sel.M&&!sel.d){const h=pads(),q=loc([(c[0]-V.x)/V.s,(c[1]-V.y)/V.s],sel.i);if(inside(q,[h.tl,h.tr,h.br,h.bl])&&![...sel.set].some(s=>s.lock)){g.sel=q;SN.take(sel.i,sel.set)}}}
function pan(){
  const c=cen(),[d,a]=spread();g.m=Math.max(g.m,Math.hypot(c[0]-g.c[0],c[1]-g.c[1])+(g.d?Math.abs(d/g.d-1)*200:0));if(g.m>8)clearTimeout(lp);
  if(g.sel){if(g.m<8&&!sel.M)return;$('menu').hidden=true;const M=mul([1,0,0,1,(c[0]-g.c[0])/V.s,(c[1]-g.c[1])/V.s],around(g.sel,d/g.d,a-g.a));return warp(slip(M))}
  if(g.m<5)return;const s=Math.min(8,Math.max(zmin(),g.v.s*(g.d?d/g.d:1))),z=s/g.v.s;V.s=s;V.x=c[0]-(g.c[0]-g.v.x)*z;V.y=c[1]-(g.c[1]-g.v.y)*z;keep();$('menu').hidden=true;hideTx();g.l.push([...c,performance.now()]);if(g.l.length>6)g.l.shift();if(!g.r)g.r=requestAnimationFrame(()=>{if(g){g.r=0;render(true)}});
}
function letgo(){
  const q=g;g=null;clearTimeout(lp);if(!q)return;if(q.sel&&sel?.M)return dropSel(true);
  if(q.m<10&&performance.now()-q.t<320&&!palmy()){if(q.top==4)return focus();if(q.top==1)return tapAt(q.c)}
  const l=q.l,a=l[0],b=l[l.length-1],dt=b[2]-a[2];if(q.n==1&&l.length>2&&dt>0&&performance.now()-b[2]<50){let vy=(b[1]-a[1])/dt,t=performance.now();if(Math.abs(vy)>.15){const f=n=>{const d=Math.min(40,n-t);t=n;V.y+=vy*d;const y=V.y;keep();vy*=Math.pow(.9965,d);if(Math.abs(vy)<.03||V.y!=y){glide=0;return render()}render(true);glide=requestAnimationFrame(f)};glide=requestAnimationFrame(f);return}}
  render();
}
function tapAt(c){                            // 손가락으로 톡: 테이프 열기, 사진·도형 고르기, 글상자
  const w=[(c[0]-V.x)/V.s,(c[1]-V.y)/V.s],i=pageAt(w[1]),q=loc(w,i);
  if(sel){const h=pads();if(inside(q,[h.tl,h.tr,h.br,h.bl]))return menu();unsel()}$('menu').hidden=true;
  const t=[...items(i)].reverse().find(s=>s.t=='tape'&&over(s,q,0));if(t){change([[P[i].id,items(i).map(x=>x==t?{...t,open:!t.open}:x)]],false);return render()}
  if(S.tool=='hand')return;const s=hitItem(i,q,16);if(s&&(isObj(s)||s.k||s.g||S.tool=='las')){select(i,[s]);if(s.lock)menu();return}if(S.tool=='txt')textAt(i,q);
}
function longAt(e,x,y){const w=[(x-R0.left-V.x)/V.s,(y-R0.top-V.y)/V.s],i=pageAt(w[1]),q=loc(w,i);if(sel)unsel();press={i,q};F.clear();g=null;put([...(clip?.length?['paste']:[]),'text','all'],i,[q[0],q[1],q[0],q[1]])}
desk.addEventListener('pointerdown',e=>{
  if(e.target.closest('#pages,#menu,#pg,#tx,#deg,#upd2'))return;if(!$('pop').hidden)shutPop();if(!$('tx').hidden)$('tx').blur();
  e.preventDefault();rect();try{desk.setPointerCapture(e.pointerId)}catch{}if(glide){cancelAnimationFrame(glide);glide=0}
  const finger=N?.lz||e.pointerType=='touch'&&!S.finger||S.tool=='hand'&&e.pointerType!='mouse'||S.tool=='hand';
  if(sel&&!cur&&!sel.d&&!F.size&&(!finger||e.pointerType=='touch')&&grabSel(e))return;if(sel?.d)return finger&&0;
  if(finger&&!(S.tool=='laser'&&0)){if(cur||performance.now()-lastPen<350)return;F.set(e.pointerId,[e.clientX,e.clientY]);grab();clearTimeout(lp);if(F.size==1){const x=e.clientX,y=e.clientY;lp=setTimeout(()=>{if(g&&g.m<8&&F.size==1&&!palmy())longAt(e,x,y)},520)}return}
  if(e.pointerType=='touch'&&(F.size||cur)){if(cur&&cur.ty=='touch'){F.set(cur.id,cur.xy||[e.clientX,e.clientY]);drop()}F.set(e.pointerId,[e.clientX,e.clientY]);return grab()}
  if(e.pointerType=='pen'&&cur?.ty=='pen'){lg('뗌 빠짐');clearTimeout(lp);settle()}if(e.pointerType=='pen'&&lasOn){lasOn.end=performance.now();lasOn=null}
  if(cur||lasOn||e.button>0&&e.button!=5)return;if(F.size){F.clear();g=null;render()}$('menu').hidden=true;
  if(S.tool=='laser')return laser(e,0);const un=!!sel;unsel();if(begin(e)){cur.un=un;cur.xy=[e.clientX,e.clientY];if(S.tool=='las'||S.tool=='txt'){const x=e.clientX,y=e.clientY;clearTimeout(lp);lp=setTimeout(()=>{if(cur&&cur.far<6){cur=null;wipe(L);longAt(e,x,y)}},520)}}
});
desk.addEventListener('pointermove',e=>{
  const pen=e.pointerType=='pen';if(sel?.d&&e.pointerId==sel.d.id){if(pen)lastPen=performance.now();return slideSel(e)}if(lasOn&&e.pointerId==lasOn.id)return laser(e,1);
  if(cur&&e.pointerId==cur.id){cur.xy=[e.clientX,e.clientY];if(pen)lastPen=performance.now();move(e);if(cur&&cur.far>6)clearTimeout(lp)}else if(F.has(e.pointerId)){F.set(e.pointerId,[e.clientX,e.clientY]);pan()}
});
function up(e){
  const ok=e.type=='pointerup';if(e.pointerType=='pen')lastPen=performance.now();if(sel?.d&&e.pointerId==sel.d.id)return dropSel(ok);if(lasOn&&e.pointerId==lasOn.id)return laser(e,2);
  if(cur&&e.pointerId==cur.id){clearTimeout(lp);if(ok)end(e);else{lg('끊김');cur.ty=='pen'||cur.far>=6?settle():drop()}}else if(F.delete(e.pointerId)){if(F.size){if(g?.sel&&sel?.M)return;grab()}else letgo()}
}
desk.addEventListener('pointerup',up);desk.addEventListener('pointercancel',up);
let wT;desk.addEventListener('wheel',e=>{if(e.target.closest('#pages'))return;e.preventDefault();rect();const x=e.clientX-R0.left,y=e.clientY-R0.top;if(e.ctrlKey){const s=Math.min(8,Math.max(zmin(),V.s*Math.exp(-e.deltaY*.004))),z=s/V.s;V.x=x-(x-V.x)*z;V.y=y-(y-V.y)*z;V.s=s}else{V.x-=e.deltaX;V.y-=e.deltaY}keep();hideTx();$('menu').hidden=true;render(true);clearTimeout(wT);wT2=1;wT=setTimeout(()=>{wT2=0;render()},90)},{passive:false});
for(const n of['touchstart','touchmove'])desk.addEventListener(n,e=>{if(!e.target.closest('#pages,#menu,#pg,#tx,#deg'))e.preventDefault()},{passive:false});
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault());desk.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!N||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('dlg').open)return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),c=n=>{e.preventDefault();$('menu').innerHTML=`<button data-m="${n}"></button>`;$('menu').firstChild.click()};
  if(m&&k=='z'){e.preventDefault();e.shiftKey?step(redoL,undoL):step(undoL,redoL)}else if(m&&k=='y'){e.preventDefault();step(redoL,undoL)}else if(sel&&(k=='delete'||k=='backspace'))c('del');else if(sel&&m&&k=='c')c('copy');else if(sel&&m&&k=='x')c('cut');else if(sel&&m&&k=='d')c('dup');else if(m&&k=='v'&&clip){e.preventDefault();const i=pageAt((H/2-V.y)/V.s);paste(i,[500,Math.max(80,(H/2-V.y)/V.s-Y[i])])}else if(k=='escape')unsel()});
/* ── 글상자 ── */
let tx=null;
function textAt(i,q){const s=[...items(i)].reverse().find(s=>s.t=='txt'&&!s.lock&&over(s,q,0));if(s)return edit(i,s);const w=Math.min(420,Math.max(160,PW-q[0]-20)),o={...S.txt,t:'txt',x:'',w,h:S.txt.s*1.4+16,r:0};o.cx=q[0]+w/2;o.cy=q[1]+o.h/2;edit(i,o,true)}
function edit(i,s,nu){unsel();tx={i,pid:P[i].id,s:{...s},o:nu?null:s};hide=nu?null:new Set([s]);render();const t=$('tx');t.value=s.x;t.hidden=false;placeTx();textBar();t.focus({preventScroll:true});const y=(s.cy+Y[i])*V.s+V.y;if(y>H*.45){V.y-=y-H*.3;keep();render();placeTx()}}
function placeTx(){const s=tx.s,t=$('tx');s.x=t.value;const h=textH(s),d=(h-s.h)/2;s.cx-=d*Math.sin(s.r||0);s.cy+=d*Math.cos(s.r||0);s.h=h;const st=t.style;st.width=s.w+'px';st.height=h+'px';st.font=fontOf(s);st.lineHeight=s.ls||1.4;st.color=s.c;st.textAlign=s.al=='c'?'center':s.al=='r'?'right':'left';st.textDecoration=s.u?'underline':'';st.background=s.bg||'transparent';st.transform=`translate(${s.cx*V.s+V.x}px,${(s.cy+Y[tx.i])*V.s+V.y}px) scale(${V.s}) rotate(${s.r||0}rad) translate(-50%,-50%)`}
const hideTx=()=>{if(tx)placeTx()};
$('tx').addEventListener('input',placeTx);
$('tx').addEventListener('keydown',e=>{if(e.key!='Enter'||e.isComposing)return;const t=$('tx'),a=t.value.lastIndexOf('\n',t.selectionStart-1)+1,l=t.value.slice(a,t.selectionStart),m=/^(• |☐ |☑ |(\d+)\. )/.exec(l);if(!m)return;e.preventDefault();if(l==m[0])t.setRangeText('',a,t.selectionStart,'end');else t.setRangeText('\n'+(m[2]?+m[2]+1+'. ':m[1]=='☑ '?'☐ ':m[1]),t.selectionStart,t.selectionEnd,'end');placeTx()});
$('tx').addEventListener('blur',()=>{if(!tx)return;const{i,pid,s,o}=tx;s.x=$('tx').value.normalize('NFC');tx=null;hide=null;$('tx').hidden=true;$('tbar').hidden=true;const A=items(i);if(s.x.trim())change([[pid,o?A.map(x=>x==o?s:x):[...A,s]]]);else if(o)change([[pid,A.filter(x=>x!=o)]]);render()});
function textBar(){const b=$('tbar'),s=tx.s,o=[['b','<b>가</b>','굵게'],['i','<i>가</i>','기울임'],['u','<u>가</u>','밑줄']].map(([k,h,l])=>`<button data-k="${k}" aria-label="${l}" aria-pressed="${!!s[k]}">${h}</button>`).join('');
  b.innerHTML=`<select id="tf" aria-label="글꼴"><option value="gothic">고딕</option><option value="myeongjo">명조</option><option value="hand">손글씨</option></select><select id="ts" aria-label="글자 크기">${[14,16,18,20,22,26,30,36,44,56].map(v=>`<option>${v}</option>`).join('')}</select>${o}<button data-al="l">왼쪽</button><button data-al="c">가운데</button><button data-al="r">오른쪽</button><select id="tl" aria-label="줄 간격"><option value="1.2">1.2줄</option><option value="1.4">1.4줄</option><option value="1.8">1.8줄</option><option value="2.2">2.2줄</option></select><button data-li="• ">• 목록</button><button data-li="1. ">1. 번호</button><button data-li="☐ ">☐ 할 일</button>${['#16151c','#1261d6','#dc3128','#665c9b'].map(c=>`<button data-c="${c}" aria-label="글자 색" style="color:${c}">●</button>`).join('')}<button data-bg>바탕색</button>`;
  b.hidden=false;$('tf').value=s.f;if(![...$('ts').options].some(x=>x.value==Math.round(s.s)))$('ts').add(new Option(Math.round(s.s)));$('ts').value=Math.round(s.s);$('tl').value=s.ls||1.4;const re=()=>{placeTx();S.txt={f:s.f,s:s.s,c:s.c,b:s.b,i:s.i,u:s.u,ls:s.ls};keepSet()};
  for(const[i,k]of[['tf','f'],['ts','s'],['tl','ls']])$(i).onchange=()=>{s[k]=k=='f'?$(i).value:+$(i).value;re()}}
$('tbar').addEventListener('pointerdown',e=>{if(e.target.tagName!='SELECT')e.preventDefault()});
$('tx').addEventListener('blur',e=>{},true);
$('tbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!tx)return;const s=tx.s,d=b.dataset,t=$('tx');if(d.k){s[d.k]=!s[d.k];b.setAttribute('aria-pressed',s[d.k])}if(d.al)s.al=d.al;if(d.c)s.c=d.c;if('bg'in d)s.bg=s.bg?null:'#fff3c4';
  if(d.li){const a=t.value.lastIndexOf('\n',t.selectionStart-1)+1,m=/^(• |[☐☑] |\d+\. )/.exec(t.value.slice(a));let n=d.li;if(m&&m[1][0]=='☐'&&n[0]=='☐')n='☑ ';else if(m&&(m[1]==n||m[1][0]=='☑'&&n[0]=='☐'))n='';t.setRangeText(n,a,a+(m?m[0].length:0),'end')}placeTx();S.txt={f:s.f,s:s.s,c:s.c,b:s.b,i:s.i,u:s.u,ls:s.ls};keepSet()});
