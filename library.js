"use strict";
/* ── 도구 막대 ── */
const TOOLS=[['txt','글상자'],['pen','펜'],['hi','형광펜'],['era','지우개'],['las','올가미'],['laser','레이저'],['hand','보기']];
const KIND={ball:'볼펜',line:'직선',gel:'사인펜',foun:'만년필',brush:'붓펜',cali:'캘리그래피',penc:'연필',cray:'색연필',mark:'마커',dash:'파선',dot:'점선',round:'둥근 촉',flat:'납작 촉'};
function bar(){
  const b=(id,i,n,x='')=>`<button id="${id}" ${x} aria-label="${n}">${ic(i)}<small>${n}</small></button>`;
  $('bar').innerHTML=`<div class="g1">${b('b-back','back','목록')}<button id="title"></button></div><div class="g2">${TOOLS.map(([k,n])=>b('t-'+k,k,n,`data-t="${k}" class="${['pen','hi'].includes(k)?'ink':''}"`)).join('')}${b('b-func','func','함수')}${b('b-plus','plus','넣기')}${b('b-ruler','ruler','자')}</div><div class="g3">${b('b-undo','undo','되돌리기')}${b('b-redo','redo','다시')}${b('b-pages','pages','페이지')}${b('b-share','share','내보내기')}${b('b-set','set','설정')}</div>`;
  $('bar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t)return S.tool==t?toolPop(t,b):pick(t);({'b-back':shelf,title:rename,'b-undo':()=>step(undoL,redoL),'b-redo':()=>step(redoL,undoL),'b-func':()=>funcPop(b),'b-plus':()=>plusPop(b),'b-ruler':()=>{const r=$('ruler');r.hidden=!r.hidden;RU.x=W/2;RU.y=H/2;ruler();b.setAttribute('aria-pressed',!r.hidden)},'b-pages':()=>{$('pages').hidden=!$('pages').hidden;if(!$('pages').hidden)thumbs(true)},'b-share':exportBox,'b-set':()=>setPop(b)})[b.id]?.()};paintBar();
}
/* 펜 프리셋: 이름 붙은 펜을 한 번에 꺼내 쓴다 */
const same=f=>S.tool==f.t&&S[f.t].y==f.o.y&&S[f.t].c==f.o.c&&Math.abs(S[f.t].w-f.o.w)<.01;
function paintBar(){
  for(const[k]of TOOLS){const b=$('t-'+k);if(!b)continue;b.setAttribute('aria-pressed',S.tool==k);if(S[k]?.c)b.style.setProperty('--c',S[k].c)}$('title').textContent=N?.t||'';const on=S.pre[S.pi];if(!on||!same(on))S.pi=S.pre.findIndex(same);
  $('fav').hidden=!S.favbar||$('bar').hidden;desk.classList.toggle('dark',S.dark);btns();if(S.tool=='era')return eraBar();$('fav').innerHTML=S.pre.map((f,i)=>`<button data-i="${i}" aria-pressed="${i==S.pi}" aria-label="${esc(f.n)} ${mm(f.o.w)}밀리미터"><canvas width="104" height="44"></canvas><small>${esc(f.n)} <em>${mm(f.o.w)}</em></small></button>`).join('')+`<button id="preAdd" aria-label="펜 추가">${ic('plus')}<small>펜 추가</small></button>`;
  [...$('fav').querySelectorAll('canvas')].forEach((c,i)=>sample(c,S.pre[i]));desk.classList.toggle('dark',S.dark);btns();
}
const eraSize=d=>{S.era.w=Math.min(40,Math.max(.1,Math.round((S.era.w+d)*2)/2||.1));keepSet()};
function eraBar(){                            // 지우개를 들면 프리셋 자리에 지우개 크기가 나온다
  const o=S.era,Z=[.1,1,2,3,5,8,12,20,30];$('fav').innerHTML=`<button data-em="part" aria-pressed="${o.m=='part'}">${ic('era')}<small>부분</small></button><button data-em="all" aria-pressed="${o.m=='all'}">${ic('era')}<small>획 전체</small></button><button data-ed="-.5" aria-label="0.5밀리미터 작게"><b>−</b><small>0.5 작게</small></button><button class="now" data-eo aria-label="지우개 설정"><b>${o.w}</b><small>mm</small></button><button data-ed=".5" aria-label="0.5밀리미터 크게"><b>＋</b><small>0.5 크게</small></button>${Z.map(v=>`<button data-ew="${v}" aria-pressed="${v==o.w}" aria-label="지우개 ${v}밀리미터"><i style="width:${Math.min(28,4+v)}px;height:${Math.min(28,4+v)}px"></i><small>${v} mm</small></button>`).join('')}`;
}
function sample(c,f){                         // 펜마다 실제로 써 본 모양
  const x=c.getContext('2d'),o=f.o,hi=f.t=='hi',p=[];x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);const w=Math.max(2.4,Math.min(hi?24:13,o.w*(hi?.9:1.15)));let b=null;
  for(let i=0;i<=40;i++){const t=i/40,q=[14+(c.width-28)*t,c.height/2-Math.sin(t*6.28)*c.height*.24],g=.28+.5*Math.sin(t*3.14);p.push([...q,hi?w:wid({...o,w},g,b||[q[0]-1,q[1]+1],q)]);b=q}
  if(o.y=='line')return draw(x,{t:'pen',y:'ball',c:o.c,w,k:{k:'line',p:[[12,c.height*.76],[c.width-12,c.height*.24]]}});
  draw(x,{t:f.t,y:o.y,c:o.c,w,p});
}
{let t,h;const f=$('fav');f.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-i]');h=false;if(b)t=setTimeout(()=>{h=true;usePre(+b.dataset.i);prePop()},500)});for(const n of['pointerup','pointercancel','pointerleave'])f.addEventListener(n,()=>clearTimeout(t));
 f.addEventListener('click',e=>{if(h)return;if(e.target.closest('#preAdd'))return preGallery();const q=e.target.closest('button'),d=q?.dataset||{};if(d.em)S.era.m=d.em;if(d.ed)eraSize(+d.ed);if(d.ew)S.era.w=+d.ew;if('eo'in d)return toolPop('era',q);if(d.em||d.ed||d.ew){keepSet();return paintBar()}const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(i==S.pi&&S.tool==S.pre[i].t)return prePop();usePre(i)})}
function usePre(i){const v=S.pre[i];S[v.t]={...S[v.t],...v.o};S.pi=i;if(S.tool!=v.t)pick(v.t);else{keepSet();paintBar()}S.pi=i;paintBar()}
const preBtn=()=>$('fav').querySelector(`[data-i="${S.pi}"]`)||$('preAdd');
const KINDS=t=>t=='hi'?['round','flat','dash']:['ball','line','gel','foun','brush','cali','penc','cray','mark','dash','dot'];
const kinds=(t,y)=>`<div class="kinds">${KINDS(t).map(k=>`<button data-y="${k}" aria-pressed="${k==y}"><canvas width="104" height="44" data-ky="${k}"></canvas><small>${KIND[k]}</small></button>`).join('')}</div>`;
const paintKinds=(t,o)=>{for(const c of document.querySelectorAll('[data-ky]'))sample(c,{t,o:{pr:true,c:o.c,w:t=='hi'?5*MM:(c.dataset.ky=='brush'||c.dataset.ky=='cali'||c.dataset.ky=='mark'?1.6:.8)*MM,y:c.dataset.ky}})};
/* 직선 펜의 기울기: 비우면 자유롭게 긋는다 */
const QS=['1/2','1','√3','2','3'],slopes=()=>`<h3>기울기 <b id="slb">${S.sl?esc(S.sl):'자유'}</b></h3><div class="row"><input id="sl" value="${esc(S.sl||'')}" placeholder="예: 2, -1/2, √3" maxlength="12" inputmode="numeric" autocomplete="off" aria-label="직선의 기울기"><button data-sl="" aria-pressed="${!S.sl}" style="white-space:nowrap">자유</button></div><div class="seg"><button data-sl="±" aria-label="부호 바꾸기">+ / −</button>${QS.map(v=>`<button data-sl="${v}" aria-pressed="${v==S.sl}">${v}</button>`).join('')}</div>`;
const slopePick=v=>{S.sl=v!='±'?v:!S.sl?'':S.sl[0]=='-'?S.sl.slice(1):'-'+S.sl};
const slopeKeys=()=>{const t=$('sl');if(!t)return;const set=()=>{const v=t.value.trim().replace(/^\+/,'').replace(/[−–—－]/g,'-').replace(/루트/g,'√'),ok=!v||slopeOf(v)!=null;if(ok){S.sl=v;keepSet();$('slb').textContent=v||'자유'}return ok};t.oninput=set;t.onkeydown=e=>{if(e.key=='Enter')t.blur()};t.onchange=()=>{if(!set()){say('기울기는 2, -1/2, 0.5, √3처럼 적어 주세요',3500);t.value=S.sl}}};
/* 이름을 직접 짓지 않은 프리셋은 펜 종류와 색에 맞춰 이름이 저절로 바뀐다 */
const CN={'#1261d6':'파랑','#0c3f8f':'남색','#dc3128':'빨강','#b52830':'빨강','#f0685c':'다홍','#f28c28':'주황','#ffc400':'노랑','#fff06a':'노랑','#2f9e44':'초록','#3e5233':'초록','#8fd16a':'연두','#97c45b':'연두','#00a7a0':'청록','#003b36':'청록','#4cc3f0':'하늘','#9cc8ff':'하늘','#aacadf':'하늘','#6a4fc4':'보라','#a45cbb':'보라','#665c9b':'보라','#d98fe0':'연보라','#2c2a52':'남색','#e0457b':'분홍','#ffa9c0':'분홍','#7a4a2b':'갈색','#5b3a1e':'갈색','#55525f':'회색','#8b8895':'회색','#c4c1cf':'회색','#ffffff':'흰색','#f4d9ac':'살구'};
function naming(v){if(v.cu)return;const k=v.t=='hi'?(v.o.y=='round'?'형광펜':'형광 '+KIND[v.o.y]):KIND[v.o.y],c=CN[v.o.c];v.n=(c&&!(v.t=='hi'&&c=='노랑')&&!(v.o.y=='penc'&&c=='회색')?c+' ':'')+k}
function prePop(){                            // 프리셋 고치기
  const i=S.pi,v=S.pre[i];if(!v)return;const o=v.o,t=v.t,re=()=>{S[t]={...S[t],...o};keepSet();paintBar();S.pi=i;paintBar();prePop()};
  pop(preBtn(),`<label class="row"><span>이름</span><input id="pn" value="${esc(v.n)}" maxlength="12" style="width:190px"></label>${kinds(t,o.y)}${o.y=='line'?slopes():''}${wids(o.w,t=='hi'?HW:SIZES)}<h3>색</h3>${colors(o.c)}<div class="seg"><button data-a="l">◀ 왼쪽으로</button><button data-a="r">오른쪽으로 ▶</button><button data-a="x">빼기</button></div>`,d=>{
    if('sl'in d)slopePick(d.sl);if(d.y)o.y=d.y;if(d.c)o.c=d.c;if(d.w)o.w=+d.w*MM;if(d.y||d.c)naming(v);if(d.a=='x'){S.pre.splice(i,1);S.pi=-1;keepSet();paintBar();return shutPop()}if(d.a=='l'||d.a=='r'){const j=i+(d.a=='l'?-1:1);if(!S.pre[j])return;[S.pre[i],S.pre[j]]=[S.pre[j],S.pre[i]];S.pi=j;keepSet();paintBar();S.pi=j;paintBar();return prePop()}re()});
  slopeKeys();paintKinds(t,o);$('pn').onchange=e=>{const n=nfc(e.target.value.trim());v.cu=!!n;if(n)v.n=n;else naming(v);keepSet();paintBar()};$('colr').onchange=e=>{o.c=e.target.value;addCol(o.c);naming(v);re()};fine(w=>{o.w=w;re()},o.w);
}
function preGallery(){pop($('preAdd'),`<h3>추가할 펜을 고르세요</h3><h3>펜</h3>${kinds('pen')}<h3>형광펜</h3>${kinds('hi').replaceAll('data-y="','data-t="hi" data-y="')}`,d=>{if(!d.y)return;const t=d.t||'pen';S.pre.push({n:'',t,o:{y:d.y,c:t=='hi'?'#ffc400':S.pen.c,w:(t=='hi'?5:{brush:1.5,cali:2,mark:3,gel:1}[d.y]||.7)*MM,...(t=='pen'?{pr:true}:{})}});naming(S.pre[S.pre.length-1]);usePre(S.pre.length-1);$('fav').scrollLeft=1e5;prePop()});const K=[...document.querySelectorAll('[data-ky]')];K.forEach((c,i)=>sample(c,{t:i<11?'pen':'hi',o:{pr:true,c:i<11?S.pen.c:'#ffc400',y:c.dataset.ky,w:i<11?(/brush|cali|mark/.test(c.dataset.ky)?1.6:.8)*MM:5*MM}}))}
function pick(t){if(!t)return;if(t!=S.tool){if(!['era','hand','laser'].includes(S.tool))S.last=S.tool;unsel()}S.tool=t;keepSet();paintBar();shutPop();if(t=='las'&&!S.seenLas){S.seenLas=1;say('고를 부분을 둘러 그리세요. 고른 것을 누르면 메뉴가 나옵니다.',4000)}}
function focus(){const h=!$('bar').hidden;$('bar').hidden=h;$('fav').hidden=h||!S.favbar;say(h?'도구를 숨겼습니다. 네 손가락으로 톡 치거나 아래 쪽수를 누르면 돌아옵니다.':'도구를 다시 보입니다',3000)}
/* ── 팝업 ── */
const shutPop=()=>{$('pop').hidden=true};
function pop(b,html,f){const p=$('pop');p.innerHTML=html;p.hidden=false;const r=b.getBoundingClientRect();p.classList.toggle('at',!r.width);const w=p.offsetWidth;p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.width?r.left+r.width/2-w/2:r.left))+'px';p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-p.offsetHeight-8))+'px';p.onclick=e=>{const q=e.target.closest('button');if(q)f?.(q.dataset,q)};p.oninput=null}
document.addEventListener('pointerdown',e=>{if(!$('pop').hidden&&!e.target.closest('#pop,#bar,#desk,.more,#libMore'))shutPop()});
const segs=(k,v,o)=>`<div class="seg">${o.map(([a,n])=>`<button data-k="${k}" data-v="${a}" aria-pressed="${String(a)==String(v)}">${n}</button>`).join('')}</div>`;
const colors=(c,id='colr')=>`<div class="cols">${[...COL,...S.cols].map(x=>`<button data-c="${x}" style="--c:${x}" aria-label="색 ${x}" aria-pressed="${x==c}"></button>`).join('')}</div><div class="row"><span>색 직접 고르기</span><input type="color" id="${id}" value="${c}" aria-label="색 직접 고르기"></div>`;
const wids=(w,o,eraser)=>{const v=eraser?w:mm(w);return`<h3>${eraser?'크기':'굵기'} <b>${v} mm</b></h3><div class="wids">${o.map(x=>`<button data-w="${x}" aria-pressed="${x==v}" aria-label="${x}밀리미터"><i style="--h:${Math.max(1,Math.min(20,x*(o==SIZES?4:o==EW?.7:1.4)))}px"></i><small>${x}</small></button>`).join('')}</div><div class="row"><button id="wm" aria-label="${eraser?.5:.1}밀리미터 작게">− ${eraser?.5:.1}</button><span>조금씩 바꾸기</span><button id="wp" aria-label="${eraser?.5:.1}밀리미터 크게">＋ ${eraser?.5:.1}</button></div>`};
const fine=(f,w)=>{if($('wm')){$('wm').onclick=()=>f(Math.max(.1,mm(w)-.1)*MM);$('wp').onclick=()=>f(Math.min(20,mm(w)+.1)*MM)}};
const addCol=c=>{if(!COL.includes(c)&&!S.cols.includes(c)){S.cols.push(c);if(S.cols.length>32)S.cols.shift()}};
function toolPop(t,b){
  const o=S[t],re=()=>{keepSet();paintBar();toolPop(t,b)};let h='';
  const sm=`<h3>손떨림 보정</h3>${segs('sm',S.smooth,[[0,'끄기'],[1,'약하게'],[2,'보통'],[3,'강하게']])}`;
  if(t=='pen')h=kinds('pen',o.y)+(o.y=='line'?slopes():'')+wids(o.w,SIZES)+`<h3>색</h3>${colors(o.c)}<div class="row"><span>누르는 힘에 따라 굵기 바꾸기</span><input type="checkbox" id="pr" ${o.pr?'checked':''} aria-label="필압"></div>${sm}`;
  if(t=='hi')h=kinds('hi',o.y)+wids(o.w,HW)+`<h3>색</h3>${colors(o.c)}<div class="row"><span>항상 반듯한 직선으로</span><input type="checkbox" id="st" ${S.hiStraight?'checked':''} aria-label="직선 형광펜"></div>`;
  if(t=='era')h=segs('m',o.m,[['part','부분 지우기'],['all','획 전체 지우기']])+`${wids(o.w,EW,1)}<div class="row"><span>형광펜만 지우기</span><input type="checkbox" id="eh" ${o.hi?'checked':''} aria-label="형광펜만"></div><div class="row"><span>지운 뒤 쓰던 도구로 돌아가기</span><input type="checkbox" id="eb" ${o.back?'checked':''} aria-label="자동 해제"></div><div class="col"><button data-do="clear">이 페이지 필기 모두 지우기</button></div>`;
  if(t=='las')h=segs('m',o.m,[['free','자유롭게'],['box','네모로']])+'<h3>고른 것을 누르면 메뉴가 나옵니다. 두 손가락으로 크기와 각도를 바꿀 수 있습니다.</h3>';
  if(t=='laser')h=segs('m',o.m,[['dot','점'],['trail','꼬리']])+'<h3>꼬리는 펜을 떼고 1초 뒤 사라집니다. 저장되지 않습니다.</h3>';
  if(t=='txt')h='<h3>쓸 곳을 누르면 글상자가 생깁니다. 글꼴과 크기는 쓰는 동안 위쪽 막대에서 바꿉니다.</h3>';if(t=='hand')h='<h3>보기 도구에서는 펜으로도 화면만 움직입니다.</h3>';
  pop(b,h,d=>{if('sl'in d)slopePick(d.sl);if(d.c)o.c=d.c;if(d.y)o.y=d.y;if(d.w)o.w=t=='era'?+d.w:+d.w*MM;if(d.k=='sm')S.smooth=+d.v;else if(d.k)o[d.k]=d.k=='pt'?+d.v:d.v;
    if(d.do=='clear'){const i=now();change([[P[i].id,items(i).filter(s=>s.lock)]]);render();return shutPop()}re()});
  slopeKeys();if(t=='pen'||t=='hi')paintKinds(t,o);fine(w=>{o.w=w;re()},o.w);if(t=='era'){$('wm').onclick=()=>{eraSize(-.5);re()};$('wp').onclick=()=>{eraSize(.5);re()}}if($('colr'))$('colr').onchange=e=>{o.c=e.target.value;addCol(o.c);re()};for(const[i,f]of[['pr',v=>{o.pr=v;const q=S.pre[S.pi];if(q&&same(q))q.o.pr=v;if(v)S.press=true}],['st',v=>S.hiStraight=v],['eh',v=>o.hi=v],['eb',v=>o.back=v]])if($(i))$(i).onchange=e=>{f(e.target.checked);re()};
}
const now=()=>pageAt((H/2-V.y)/V.s);
function styleBox(A){                          // 올가미 → 스타일
  const b=$('menu').getBoundingClientRect().width?$('menu'):$('t-las'),s0=A.find(s=>!isObj(s))||A[0],txt=A.every(s=>s.t=='txt'),closed=A.some(s=>s.k&&(s.k.z||s.k.k=='ell')),line=A.some(s=>s.k&&!s.k.z&&s.k.k!='ell'),hi=A.every(s=>s.t=='hi');
  const h=(txt||hi?'':segs('y',s0.y,[['ball','실선'],['dash','파선'],['dot','점선']]))+(txt?'':wids(s0.w,hi?HW:SIZES))+`<h3>색</h3>${colors(s0.c)}`+(closed?`<h3>안쪽 채우기</h3>${segs('fl',s0.fl?s0.fa||.25:0,[[0,'없음'],[.12,'옅게'],[.25,'보통'],[1,'진하게']])}`:'')+(line?`<h3>화살표</h3>${segs('ar',s0.ar||0,[[0,'없음'],[1,'한쪽'],[2,'양쪽']])}`:'');
  const r={getBoundingClientRect:()=>({left:W/2,width:0,bottom:70})};
  const ap=f=>{swap(s=>f(s));styleBox([...sel.set])};
  pop(r,h,d=>{if(d.c)ap(s=>s.t=='img'||s.t=='note'?s:{...s,c:d.c,...(s.fl?{fl:d.c}:{})});if(d.w)ap(s=>{if(isObj(s))return s;const u=+d.w*MM,z=u/s.w;return{...s,w:u,...(s.p&&s.t!='tape'?{p:s.p.map(q=>[q[0],q[1],q[2]*z])}:{})}});
    if(d.k=='y')ap(s=>isObj(s)||s.t!='pen'?s:{...s,y:d.v});if(d.k=='fl')ap(s=>s.k&&(s.k.z||s.k.k=='ell')?+d.v?{...s,fl:s.c,fa:+d.v}:(({fl,fa,...o})=>o)(s):s);if(d.k=='ar')ap(s=>s.k&&!s.k.z&&s.k.k!='ell'?{...s,ar:+d.v}:s)});
  fine(w=>ap(s=>{if(isObj(s))return s;const z=w/s.w;return{...s,w,...(s.p&&s.t!='tape'?{p:s.p.map(q=>[q[0],q[1],q[2]*z])}:{})}}),s0.w||1);$('colr').onchange=e=>{addCol(e.target.value);ap(s=>s.t=='img'||s.t=='note'?s:{...s,c:e.target.value})};
}
async function plusPop(b){
  const st=await DB.get('kv','stick').catch(()=>0)||[];
  pop(b,`<div class="col"><button data-a="img">사진 넣기 · 카메라</button><button data-a="pdf">PDF 끼워 넣기(지금 페이지 뒤)</button><button data-a="page">빈 페이지 추가(지금 페이지 뒤)</button></div><h3>메모지</h3><div class="cols">${['#fff3a8','#ffd3dc','#cfe8ff','#d5f0cf'].map(c=>`<button data-n="${c}" style="--c:${c};border-radius:8px" aria-label="메모지"></button>`).join('')}</div>${segs('np',S.np||0,[[0,'무지'],[1,'줄'],[2,'모눈'],[3,'점']])}<h3>스티커 ${st.length?'':'— 올가미로 고르고 저장하면 여기에 모입니다'}</h3><div class="cols" style="grid-template-columns:repeat(3,1fr)">${st.map((s,i)=>`<button data-s="${i}" aria-label="스티커 ${i+1}" style="--c:#fff;border-radius:8px"><canvas width="150" height="150" data-cv="${i}" style="width:100%;display:block"></canvas></button>`).join('')}</div>${st.length?'<div class="col"><button data-a="sdel">가장 최근 스티커 지우기</button></div>':''}`,async d=>{
    const i=now(),c=[500,Math.max(120,Math.min(P[i].h-120,(H/2-V.y)/V.s-Y[i]))];
    if(d.k){S.np=+d.v;keepSet();return plusPop(b)}shutPop();
    if(d.n){const s={t:'note',cx:c[0],cy:c[1],w:300,h:300,r:0,c:d.n,pp:S.np||0};change([[P[i].id,[...items(i),s]]]);select(i,[s]);render()}
    if(d.s){const k=st[+d.s],m=mid(k.b),n=fresh(k.L,[1,0,0,1,c[0]-m[0],c[1]-m[1]]);change([[P[i].id,[...items(i),...n]]]);select(i,n);render()}
    if(d.a=='sdel'){await DB.put('kv','stick',st.slice(1));say('지웠습니다')}
    if(d.a=='page')addPage(i);if(d.a=='img'){const f=await ask1('image/*');if(f)putImg(f,i,c)}if(d.a=='pdf'){const f=await ask1('application/pdf,.pdf');if(f){const n=await readPdf(f);if(n){const Q=[...P];Q.splice(i+1,0,...n.pages);repage(Q);go(i+1)}}}
  });
  for(const c of document.querySelectorAll('#pop [data-cv]')){const k=st[+c.dataset.cv],x=c.getContext('2d'),z=130/Math.max(k.b[2]-k.b[0],k.b[3]-k.b[1],1),m=mid(k.b);x.translate(75-m[0]*z,75-m[1]*z);x.scale(z,z);await loadImgs([k.L]).catch(()=>{});k.L.forEach(s=>draw(x,s,env))}
}
function ask1(type,many){return new Promise(ok=>{const f=$('file');f.accept=type;f.multiple=!!many;f.value='';f.onchange=()=>ok(many?[...f.files]:f.files[0]);f.oncancel=()=>ok(null);f.click()})}
async function putImg(f,i,c){try{let im=await createImageBitmap(f);const z=Math.min(1,2400/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*z;cv.height=im.height*z;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const png=/png|gif|webp/.test(f.type),b=await new Promise(r=>cv.toBlob(r,png?'image/png':'image/jpeg',.9)),id=uid();await DB.put('files',id,await b.arrayBuffer());imgs.set(id,await createImageBitmap(b));
  const w=Math.min(560,cv.width),s={t:'img',f:id,cx:c[0],cy:c[1],w,h:w*cv.height/cv.width,r:0};change([[P[i].id,[...items(i),s]]]);select(i,[s]);render()}catch{say('이 사진을 열지 못했습니다')}}
addEventListener('paste',e=>{if(!N||/INPUT|TEXTAREA/.test(e.target.tagName))return;const f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(f)putImg(f,now(),[500,P[now()].h/2])});
desk.addEventListener('dragover',e=>e.preventDefault());desk.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f?.type.startsWith('image/'))putImg(f,now(),[500,P[now()].h/2])});
function setPop(b){
  const c=(k,n)=>`<div class="row"><span>${n}</span><input type="checkbox" data-s="${k}" ${S[k]?'checked':''} aria-label="${n}"></div>`;
  pop(b,`${c('shape','그리고 멈추면 도형으로 바꾸기')}${c('snap','도형 딱 맞추기(끝점·중심·높이·교점·선 위)')}<h3>펜을 떼지 않고 멈추는 시간</h3>${segs('hold',S.hold,[[500,'0.5초'],[1000,'1초'],[1500,'1.5초']])}${c('press','누르는 힘에 따라 굵기 바꾸기(모든 펜)')}${c('finger','손가락으로도 쓰기')}${c('dark','어두운 종이')}${c('favbar','펜 프리셋 막대 보이기')}<div class="col"><button data-a="focus">도구 숨기고 보기</button><button data-a="fit">화면 너비에 맞추기</button><button data-a="paper">종이 바꾸기</button></div>`,d=>{if(d.k){S.hold=+d.v;keepSet();return setPop(b)}if(d.a=='focus'){shutPop();focus()}if(d.a=='fit'){shutPop();fit()}if(d.a=='paper'){shutPop();paperBox()}});
  $('pop').onchange=e=>{const k=e.target.dataset.s;if(k){S[k]=e.target.checked;keepSet();paintBar()}};
}
/* ── 대화 상자 ── */
function dlg(html,ok='확인'){return new Promise(r=>{const d=$('dlg');d.innerHTML=`<form method="dialog">${html}<div class="end"><button type="button" id="dno">취소</button><button class="main" id="dok">${ok}</button></div></form>`;d.onclose=()=>r(null);$('dno').onclick=()=>d.close();d.querySelector('form').onsubmit=e=>{e.preventDefault();const v={};for(const i of d.querySelectorAll('[name]'))v[i.name]=i.type=='checkbox'?i.checked:i.value;d.onclose=null;d.close();r(v)};d.showModal()})}
async function rename(){const v=await dlg(`<h2>노트 이름</h2><label>이름<input name="t" id="nm" value="${esc(N.t)}"></label>`);if(v&&v.t.trim()){N.t=nfc(v.t.trim());if(P.some(p=>p.paper?.k==8))repage(P.map(p=>p.paper?.k==8?{...p,paper:{...p.paper,t:N.t}}:p),false),snaps.clear(),render();touch();paintBar();tabs()}}
async function paperBox(){
  const i=now(),p=P[i];if(p.pdf)return say('PDF 페이지의 종이는 바꿀 수 없습니다');const a=p.paper||{},m=pmm(p),land=p.h<1000,z=Object.entries(PSIZE).find(([,v])=>Math.abs((land?v[2]:v[1])-m)<1);
  const v=await sheetDlg({size:z?z[0]:'a4',land,c:a.c||'#ffffff',k:a.k==8?0:a.k||0,sp:a.sp||(a.g?Math.round(a.g*.42)/2:5)});if(!v)return;const q=pageOf(v);N.paper=q.paper;N.ph=q.h;repage(P.map((x,j)=>x.pdf||x.paper?.k==8&&j!=i||!(v.all||j==i)?x:{...x,...q}));snaps.clear();render();
}
/* ── 페이지 ── */
const blank=()=>({id:uid(),h:N?.ph||1414,paper:N?.paper||{k:0,g:38,c:'#ffffff'}});
function addPage(i){const Q=[...P],n=blank();if(P[i]&&!P[i].pdf&&P[i].paper?.k!=8){n.h=P[i].h;n.paper=P[i].paper}IT.set(n.id,[]);Q.splice(i+1,0,n);repage(Q);go(i+1)}
let PS=new Set,pMode=false,pFil='all',pClip=null;
const tIO=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){tIO.unobserve(e.target);tq.push(e.target);tNext()}},{root:$('thumbs'),rootMargin:'200px'});let tq=[],tBusy=false;
async function tNext(){if(tBusy)return;tBusy=true;while(tq.length){const b=tq.shift(),p=P.find(p=>p.id==b.dataset.p);if(!p||!b.isConnected)continue;try{await loadAll([p]);const c=b.querySelector('canvas'),x=c.getContext('2d'),z=.28;c.width=PW*z;c.height=p.h*z;if(p.pdf){const r=await PDF.raster(p,280);x.drawImage(r,0,0,c.width,c.height)}x.scale(z,z);if(!p.pdf)paper(x,p);for(const s of IT.get(p.id)||[])draw(x,s,env)}catch{}}tBusy=false}
async function thumbs(jump){
  const n=now();$('pf').innerHTML=[['all','전체'],['bm','북마크'],['ink','필기'],['toc','차례']].map(([k,t])=>`<button data-f="${k}" aria-pressed="${pFil==k}">${t}</button>`).join('');tIO.disconnect();tq=[];
  $('pact').innerHTML=[['sel',pMode?'고르기 끝':'여러 장 고르기'],['add','추가'],['dup','복제'],['copy','복사'],['cut','오려두기'],['paste','붙여넣기'],['prev','앞으로 옮기기'],['next','뒤로 옮기기'],['rot','돌리기'],['bm','북마크'],['clear','필기 비우기'],['del','삭제']].map(([k,t])=>`<button data-a="${k}" ${k=='paste'&&!pClip?'disabled':''}>${t}</button>`).join('');
  if(pFil=='toc'){const f=P.find(p=>p.pdf)?.pdf.f;let o=[];try{o=f?await PDF.outline(f):[]}catch{}$('thumbs').innerHTML=o.length?`<div class="col" style="grid-column:1/-1">${o.map(([t,p,d])=>`<button data-go="${p}" style="padding-left:${12+d*16}px">${esc(t)} <small>${p}</small></button>`).join('')}</div>`:'<p style="grid-column:1/-1">이 PDF에는 차례가 들어 있지 않습니다.</p>';return}
  await flush();const Q=P.map((p,i)=>[p,i]).filter(([p])=>pFil=='bm'?p.bm:pFil=='ink'?N.cnt[p.id]:true);
  $('thumbs').innerHTML=Q.map(([p,i])=>`<button class="tp${i==n?' now':''}" data-p="${p.id}" aria-pressed="${PS.has(p.id)}"><canvas style="--a:1000/${p.h}"></canvas>${i+1}${p.bm?' ⚑':''}</button>`).join('')||'<p style="grid-column:1/-1">해당하는 페이지가 없습니다.</p>';
  for(const b of $('thumbs').querySelectorAll('.tp'))tIO.observe(b);if(jump)$('thumbs').querySelector('.now')?.scrollIntoView({block:'center'});
}
$('pf').onclick=e=>{const f=e.target.dataset.f;if(f){pFil=f;thumbs(true)}};
$('thumbs').onclick=e=>{const g=e.target.closest('[data-go]');if(g){const i=P.findIndex(p=>p.pdf&&p.pdf.n==+g.dataset.go);if(i>=0)go(i);return}const b=e.target.closest('.tp');if(!b)return;const d=b.dataset.p;if(pMode){PS.has(d)?PS.delete(d):PS.add(d);b.setAttribute('aria-pressed',PS.has(d));return}go(P.findIndex(p=>p.id==d));$('thumbs').querySelector('.now')?.classList.remove('now');b.classList.add('now')};
$('pact').onclick=async e=>{
  const a=e.target.dataset.a;if(!a)return;if(a=='sel'){pMode=!pMode;PS.clear();return thumbs()}const i=now(),T=PS.size?P.filter(p=>PS.has(p.id)):[P[i]],has=new Set(T.map(p=>p.id)),last=P.findLastIndex(p=>has.has(p.id));await loadAll(T);
  const copy=L0=>L0.map(({p,A})=>{const id=uid();IT.set(id,A);touch(id);return{...p,id}}),pack=T.map(p=>({p,A:IT.get(p.id)}));
  if(a=='add')return addPage(last);if(a=='copy'||a=='cut')pClip=pack;if(a=='dup'||a=='paste'){const Q=[...P];Q.splice(last+1,0,...copy(a=='dup'?pack:pClip));PS.clear();repage(Q);return go(last+1)}
  if(a=='cut'||a=='del'){let Q=P.filter(p=>!has.has(p.id));if(!Q.length){const b=blank();IT.set(b.id,[]);Q=[b]}PS.clear();repage(Q);return say('지웠습니다. 되돌리기로 살릴 수 있습니다.')}
  if(a=='copy'){say(T.length+'장을 복사했습니다');return thumbs()}if(a=='bm'){const on=!T.every(p=>p.bm);return repage(P.map(p=>has.has(p.id)?{...p,bm:on}:p)),render()}if(a=='clear'){change(T.map(p=>[p.id,[]]));render();return thumbs()}
  if(a=='rot'){const ch=[],Q=P.map(p=>{if(!has.has(p.id))return p;const z=1000/p.h,h=1000*z;ch.push([p.id,IT.get(p.id).map(s=>xf(s,[0,z,-z,0,1000,0]))]);return{...p,h,...(p.pdf?{rot:((p.rot||0)+90)%360}:{})}});for(const[d,A]of ch){IT.set(d,A);touch(d)}undoL=[];redoL=[];repage(Q,false);snaps.clear();return render()}
  if(a=='prev'||a=='next'){const Q=[...P];if(a=='prev')for(let j=1;j<Q.length;j++){if(has.has(Q[j].id)&&!has.has(Q[j-1].id))[Q[j],Q[j-1]]=[Q[j-1],Q[j]]}else for(let j=Q.length-2;j>=0;j--)if(has.has(Q[j].id)&&!has.has(Q[j+1].id))[Q[j],Q[j+1]]=[Q[j+1],Q[j]];repage(Q)}
};
$('pg').onclick=async()=>{if($('bar').hidden)return focus();const v=await dlg(`<h2>페이지로 가기</h2><label>페이지(1~${P.length})<input name="n" id="pgn" type="number" inputmode="numeric" min="1" max="${P.length}" value="${now()+1}"></label>`,'가기');if(v&&+v.n>=1)go(Math.min(P.length,Math.round(+v.n))-1)};
/* ── 사진 자르기 ── */
async function cropBox(s){
  const im=env.img(s.f);if(!im)return;let c=[...(s.cr||[0,0,1,1])];const i=sel.i;setTimeout(()=>{const v=$('cv');if(!v)return;const z=Math.min(1,900/im.width);v.width=im.width*z;v.height=im.height*z;const x=v.getContext('2d'),dr=()=>{x.drawImage(im,0,0,v.width,v.height);x.fillStyle='#0008';const[l,t,r,b]=[c[0]*v.width,c[1]*v.height,c[2]*v.width,c[3]*v.height];x.fillRect(0,0,v.width,t);x.fillRect(0,b,v.width,v.height);x.fillRect(0,t,l,b-t);x.fillRect(r,t,v.width,b-t);x.strokeStyle='#d9261c';x.lineWidth=4;x.strokeRect(l,t,r-l,b-t);x.fillStyle='#f4d9ac';for(const[a,d]of[[l,t],[r,t],[r,b],[l,b]])x.fillRect(a-10,d-10,20,20)};dr();let h=null;const q=e=>{const r=v.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
    v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);const a=q(e);h=[Math.abs(a[0]-c[0])<Math.abs(a[0]-c[2])?0:2,Math.abs(a[1]-c[1])<Math.abs(a[1]-c[3])?1:3]};v.onpointermove=e=>{if(!h)return;const a=q(e).map(k=>Math.max(0,Math.min(1,k)));c[h[0]]=h[0]?Math.max(c[0]+.05,a[0]):Math.min(c[2]-.05,a[0]);c[h[1]]=h[1]==3?Math.max(c[1]+.05,a[1]):Math.min(c[3]-.05,a[1]);dr()};v.onpointerup=()=>h=null});
  if(!await dlg('<h2>사진 자르기</h2><div id="crop"><canvas id="cv"></canvas></div><p>모서리를 끌어 남길 부분을 정하세요.</p>','자르기'))return;
  const o=s.cr||[0,0,1,1],kw=s.w/(o[2]-o[0]),kh=s.h/(o[3]-o[1]),n={...s,cr:c,w:kw*(c[2]-c[0]),h:kh*(c[3]-c[1])},dx=((c[0]+c[2])-(o[0]+o[2]))/2*kw,dy=((c[1]+c[3])-(o[1]+o[3]))/2*kh,C=Math.cos(s.r||0),Z=Math.sin(s.r||0);n.cx+=dx*C-dy*Z;n.cy+=dx*Z+dy*C;change([[P[i].id,items(i).map(x=>x==s?n:x)]]);select(i,[n]);render();
}
/* ── 내보내기 ── */
async function exportBox(){
  unsel();await flush();const n=now()+1,base=safe(N.t),nm=(a,b)=>`${base}${a==1&&b==P.length?'':a==b?`_${a}페이지`:`_${a}-${b}페이지`}_필기`;
  setTimeout(()=>{const d=$('dlg'),f=$('xa'),t=$('xb'),x=$('xn'),w=$('xw');let own=false;if(!f)return;const ck=()=>{const a=+f.value||1,b=+t.value||P.length,bad=a<1||b>P.length||a>b||a%1||b%1;w.textContent=bad?(a>b?'끝 페이지가 시작 페이지보다 앞에 있습니다.':`이 노트는 1~${P.length}페이지입니다.`):`${$('xi').checked?P.slice(a-1,b).filter(p=>N.cnt[p.id]).length:b-a+1}장을 내보냅니다.`;$('dok').disabled=bad||$('xi').checked&&!P.slice(a-1,b).some(p=>N.cnt[p.id]);if(!own)x.value=nm(a,b)};for(const q of[f,t,$('xi')])q.oninput=ck;x.oninput=()=>own=true;$('xall').onclick=()=>{f.value=1;t.value=P.length;ck()};ck()});
  const v=await dlg(`<h2>내보내기</h2><div class="two"><label>시작 페이지<input name="a" id="xa" type="number" inputmode="numeric" min="1" max="${P.length}" value="${n}"></label><label>끝 페이지<input name="b" id="xb" type="number" inputmode="numeric" min="1" max="${P.length}" value="${n}"></label></div><button type="button" id="xall">전체 ${P.length}페이지</button><label class="ck"><input type="checkbox" name="ink" id="xi">필기가 있는 페이지만</label><p id="xw"></p><label>파일 이름<input name="n" id="xn"></label><label>형식<select name="f" id="xf"><option value="pdf">PDF</option><option value="zip">PDF를 zip으로 묶기(이름이 깨질 때)</option><option value="png">그림(PNG, 여러 장이면 zip)</option></select></label>`,'내보내기');
  if(!v)return;const a=(+v.a||1)-1,b=+v.b||P.length;let Q=P.slice(a,b);if(v.ink)Q=Q.filter(p=>N.cnt[p.id]);
  try{
    say('만드는 중…',600000);await loadAll(Q);const L0=Q.map(p=>({p,items:IT.get(p.id)}));await loadImgs(L0.map(x=>x.items));const name=safe(v.n);
    if(v.f=='png'){const o=[];for(const[j,{p,items:A}]of L0.entries()){const w=2000,c=document.createElement('canvas');c.width=w;c.height=p.h*2;const x=c.getContext('2d');if(p.pdf)x.drawImage(await PDF.raster(p,w),0,0,w,p.h*2);x.scale(2,2);if(!p.pdf)paper(x,p);A.forEach(s=>s.t!='tape'&&draw(x,s,env));o.push([`${name}_${P.indexOf(p)+1}.png`,new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/png'))).arrayBuffer())]);c.width=0;say(`그림 만드는 중 ${j+1}/${Q.length}`,600000)}
      await(o.length==1?saveFile(o[0][0],new Blob([o[0][1]],{type:'image/png'})):saveFile('note-'+Date.now()+'.zip',zip(o)))}
    else{const y=await makePdf(L0,env,(i,n)=>{if(i%20==0||i==n)say(`PDF 만드는 중 ${i}/${n}`,600000)});self.lastPdf=y;await(v.f=='zip'?saveFile('note-'+Date.now()+'.zip',zip([[name+'.pdf',y]])):saveFile(name+'.pdf',new Blob([y],{type:'application/pdf'})))}
    say(`${Q.length}장을 내보냈습니다`);
  }catch(e){console.error(e);say(/declin|cancel|abort/i.test(e.code||e.message||'')?'내보내기를 취소했습니다':'내보내지 못했습니다: '+(e.message||''),5000)}
}
/* ── 노트 목록 ── */
let NL=[],fol='',FL=[];               // fol: ''=맨 위(내 폴더), SYS의 것, 또는 폴더 경로
let opn;try{opn=new Set(JSON.parse(localStorage.getItem('jin-tree'))||[''])}catch{opn=new Set([''])}
const keepT=()=>{try{localStorage.setItem('jin-tree',JSON.stringify([...opn]))}catch{}},reveal=f=>{if(SYS.includes(f)||!f)return;for(let p=upF(f);;p=upF(p)){opn.add(p);if(!p)break}keepT()};let shown;
/* 폴더 이름은 '위/아래' 꼴. 위 폴더가 없으면 함께 만든다 */
const SYS=['all','recent','star','trash'],upF=f=>f.includes('/')?f.slice(0,f.lastIndexOf('/')):'',lastF=f=>f.slice(f.lastIndexOf('/')+1),inF=(f,k)=>f==k||f.startsWith(k+'/'),byN=(a,b)=>a.localeCompare(b,'ko',{numeric:true}),fopt=v=>[...FL].sort(byN).map(f=>`<option value="${esc(f)}" ${f==v?'selected':''}>${esc(f.split('/').join(' › '))}</option>`).join('');
let fq=Promise.resolve();const addF=f=>fq=fq.then(async()=>{const F=await DB.get('kv','folders')||[],n=F.length;f.split('/').forEach((_,i,a)=>{const p=a.slice(0,i+1).join('/');if(!F.includes(p))F.push(p)});if(F.length>n)await DB.put('kv','folders',F)});
async function readPdf(f,at=''){
  say(at+'PDF 여는 중…',600000);try{const d=await PDF.open({size:f.size,read:(a,b)=>f.slice(a,b).arrayBuffer()}),id=uid(),pages=[];for(let a=1;a<=d.numPages;a+=40){for(const g of await Promise.all(Array.from({length:Math.min(40,d.numPages-a+1)},(_,k)=>d.getPage(a+k)))){const v=g.getViewport({scale:1});pages.push({id:uid(),h:Math.round(1000*v.height/v.width),pdf:{f:id,n:g.pageNumber}})}if(a>1)say(`${at}PDF 여는 중 ${a}/${d.numPages}`,600000)}
    await DB.put('files',id,f.size>1e6?new Blob([f]):await f.arrayBuffer());PDF.docs.set(id,Promise.resolve(d));pages.forEach(p=>IT.set(p.id,[]));$('msg').hidden=true;return{pages,id,doc:d}}
  catch(e){say(e.name=='PasswordException'?'암호가 걸린 PDF는 열 수 없습니다':'PDF를 열지 못했습니다: '+(e.message||''),5000);return null}
}
const mk=(t,pages)=>({id:uid(),t:nfc(t),c:Date.now(),m:Date.now(),f:['all','recent','star','trash'].includes(fol)?'':fol,pages,cnt:{},txt:{},paper:{k:0,g:38,c:'#ffffff'}});
async function newPdf(f){const r=await readPdf(f);if(!r)return N?0:shelf();if(N){await leave()}const n=mk(f.name.replace(/\.pdf$/i,''),r.pages);await DB.put('notes',n.id,n);await openNote(n);index(n,r.doc)}
/* 여러 PDF를 한 번에: 하나마다 노트 하나씩, 지금 보던 폴더에 넣고 목록에 머문다. 안 열리는 것이 있어도 나머지는 가져온다 */
let pdfs=false;
async function newPdfs(A){
  if(A.length<2)return A[0]&&newPdf(A[0]);if(pdfs)return say('앞에서 고른 PDF를 가져오는 중입니다. 끝난 뒤 다시 골라 주세요.',3000);pdfs=true;
  const bad=[],ix=[],T0=Date.now()+A.length;try{if(N)await shelf();const fo=['all','recent','star','trash'].includes(fol)?'':fol;A=[...A].sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true}));
    for(let i=0;i<A.length;i++){const r=await readPdf(A[i],`${i+1}/${A.length} `);if(!r){bad.push(A[i].name);continue}const n=mk(A[i].name.replace(/\.pdf$/i,''),r.pages);n.f=fo;n.m=n.c=T0-i;try{await DB.put('notes',n.id,n)}catch{bad.push(A[i].name);continue}ix.push([n,r.doc]);if(!N)await list()}}
  finally{pdfs=false}
  const k=A.length-bad.length;if(k)say(`PDF ${k}개를 가져왔습니다`,3500);if(!N)sync();
  (async()=>{for(const[n,d]of ix)await index(n,d)})();
  if(bad.length)dlg(`<h2>열지 못한 PDF가 있습니다</h2><p>${k}개는 가져왔고, 아래 ${bad.length}개는 열지 못했습니다. 암호가 걸렸거나 아직 기기에 내려받지 못한 파일일 수 있습니다.</p><p>${bad.map(esc).join('<br>')}</p>`);
}
async function index(n,d){try{let o='';for(let i=1;i<=d.numPages&&o.length<600000;i++){const t=await(await d.getPage(i)).getTextContent();o+=' '+t.items.map(x=>x.str).join('');await new Promise(r=>setTimeout(r,i%10?15:120));while(cur||g||glide)await new Promise(r=>setTimeout(r,300))}await DB.put('kv','ix-'+n.id,nfc(o).replace(/\s+/g,''))}catch{}}
/* ── 위쪽 노트 탭: 크롬처럼 여러 노트를 열어 두고 오간다 ── */
let TB=[],sw=false;const TS=new Map;try{TB=JSON.parse(localStorage.getItem('jin-tabs'))||[]}catch{}
function tabs(){
  const e=$('tabs');e.hidden=!TB.length;try{localStorage.setItem('jin-tabs',JSON.stringify(TB))}catch{}if(N){const t=TB.find(t=>t.id==N.id);if(t)t.t=N.t}
  e.innerHTML=`<button class="thm" data-home aria-pressed="${!N}" aria-label="노트 목록"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg></button>`+TB.map(t=>`<div class="tab" data-tab="${t.id}" aria-selected="${N?.id==t.id}"><button class="tt">${esc(t.t)}</button><button class="txx" aria-label="${esc(t.t)} 탭 닫기">×</button></div>`).join('')+'<button class="thm" data-plus aria-label="다른 노트 열기">＋</button>';
  e.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
async function openTab(id){if(sw||N?.id==id)return;sw=true;try{const had=!!N;await leave();const n=await DB.get('notes',id);if(!n||n.del){TB=TB.filter(t=>t.id!=id);N=null;sw=false;return shelf()}await openNote(n)}finally{sw=false}}
async function shutTab(id){const i=TB.findIndex(t=>t.id==id);if(i<0||sw)return;TB.splice(i,1);TS.delete(id);if(N?.id!=id)return tabs();const t=TB[i]||TB[i-1];return t?openTab(t.id):shelf()}
{const e=$('tabs');let d;
e.onclick=v=>{if(d?.on){d=null;return}const b=v.target.closest('button');if(!b)return;if('home'in b.dataset)return N&&shelf();if('plus'in b.dataset)return pop(b,'<div class="col"><button data-a="l">목록에서 고르기</button><button data-a="n">새 노트</button><button data-a="p">PDF 열기</button></div>',async q=>{shutPop();if(q.a=='p')return $('openPdf').onclick();if(N)await shelf();if(q.a=='n')$('newNote').onclick()});const id=b.parentNode.dataset.tab;b.className=='txx'?shutTab(id):openTab(id)};
e.onauxclick=v=>{const t=v.target.closest('.tab');if(t&&v.button==1){v.preventDefault();shutTab(t.dataset.tab)}};
/* 탭을 옆으로 끌면 순서가 바뀐다 */
e.onpointerdown=v=>{const t=v.target.closest('.tab');d=t&&v.button==0&&v.pointerType!='touch'?{id:t.dataset.tab,x:v.clientX}:null};
e.onpointermove=v=>{if(!d||!v.buttons)return;if(!d.on&&Math.abs(v.clientX-d.x)<8)return;if(!d.on){d.on=1;e.setPointerCapture(v.pointerId)}const o=document.elementFromPoint(v.clientX,e.getBoundingClientRect().top+15)?.closest?.('.tab')?.dataset.tab;if(!o||o==d.id)return;const a=TB.findIndex(t=>t.id==d.id),b=TB.findIndex(t=>t.id==o),q=e.querySelector(`[data-tab="${o}"]`).getBoundingClientRect();if(b>a?v.clientX<q.left+q.width/2:v.clientX>q.left+q.width/2)return;TB.splice(b,0,TB.splice(a,1)[0]);tabs()};
e.onpointerup=()=>{const k=d;if(k?.on)setTimeout(()=>{if(d==k)d=null});else if(d)d=null}}
async function openNote(n){
  const lz=n.lz;N=n;bgStop();BC?.postMessage({id:n.id,w:WID});P=n.pages;IT=new Map;undoL=[];redoL=[];const k=TS.get(n.id);if(k&&k.m==n.m){undoL=k.u;redoL=k.r}sel=null;dirty.clear();edited=metaDirty=viewDirty=false;snaps.clear();layout();
  if(!TB.some(t=>t.id==n.id))TB.push({id:n.id,t:n.t});$('lib').hidden=true;$('ed').hidden=false;$('pages').hidden=true;PS.clear();pMode=false;tabs();bar();btns();size();paintOd();
  const v=n.view;if(v){V.s=v.s*(v.w?W/v.w:1);V.x=v.x;V.y=v.y*(v.w?W/v.w:1)}else{V.s=Math.min((W-28)/PW,1.5);V.y=14}keep();render();try{localStorage.setItem('jin-open',n.id)}catch{}
  if(!lz)return;say('필기를 받는 중…',600000);      // 교재는 먼저 보이고, 필기는 받는 대로 얹는다
  try{await inkOf(n,()=>{if(N?.id==n.id){$('msg').hidden=true;loading.clear();render()}});if(N?.id==n.id){delete N.lz;loading.clear();$('msg').hidden=true;render();if(!$('pages').hidden)thumbs()}}
  catch(e){console.warn('ink',e);if(N?.id!=n.id)return;$('msg').hidden=true;TB=TB.filter(t=>t.id!=n.id);await shelf();return dlg('<h2>아직 열 수 없습니다</h2><p>이 노트의 필기를 처음 받으려면 인터넷과 원드라이브 연결이 필요합니다. 연결을 확인하고 다시 열어 주세요.</p>')}
}
/* 같은 노트를 창 두 개에서 쓰면 서로 덮어쓴다: 나중에 연 창에서만 쓴다 */
const WID=uid(),BC=self.BroadcastChannel?new BroadcastChannel('jin-note'):null;if(BC)BC.onmessage=async e=>{const{id,w}=e.data;if(w==WID||N?.id!=id)return;TB=TB.filter(t=>t.id!=id);await shelf();say('이 노트를 다른 창에서 열어 여기서는 닫았습니다.',6000)};
/* 지금 노트를 저장하고 놓는다 */
async function leave(){
  if($('tx')&&!$('tx').hidden)$('tx').blur();if(!N)return;while(lateP.size)await Promise.all(lateP);N.view={...V,w:W};viewDirty=true;if(dirty.size||metaDirty)await flush();if(edited)metaDirty=true;
  if((edited||!N.th)&&!N.lz)try{const c=document.createElement('canvas'),p=P[0];c.width=300;c.height=Math.min(420,p.h*.3);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,300,420);if(p.pdf)x.drawImage(bgOf(p)?.c||await PDF.raster(p,300),0,0,300,p.h*.3);x.scale(.3,.3);if(!p.pdf)paper(x,p);await loadAll([p]);IT.get(p.id).forEach(s=>draw(x,s,env));N.th=c.toDataURL('image/jpeg',.7)}catch{}
  await flush();unsel();TS.set(N.id,{u:undoL,r:redoL,m:N.m});N=null;$('msg').hidden=true;
}
async function shelf(){
  pickOff();  await leave();$('ed').hidden=true;$('lib').hidden=false;try{localStorage.removeItem('jin-open')}catch{}await list();sync({leave:1,pull:1});
}
async function list(){
  try{NL=await DB.all('notes');FL=await DB.get('kv','folders')||[]}catch{$('list').innerHTML='<p id="empty">이 브라우저에서는 저장 공간을 쓸 수 없어 노트를 보관하지 못합니다.</p>';return}
  TB=TB.filter(t=>{const n=NL.find(n=>n.id==t.id);if(n)t.t=n.t;return n&&!n.del});tabs();
  const old=NL.filter(n=>n.del&&Date.now()-n.del>30*864e5);for(const n of old)await wipeNote(n);NL=NL.filter(n=>!old.includes(n));
  if(!SYS.includes(fol)&&fol&&!FL.includes(fol))fol='';if(shown!==fol){shown=fol;reveal(fol)}tree();
  const q=nfc($('q').value).trim().toLowerCase(),s=$('sort').value;let A=NL.filter(n=>fol=='trash'?n.del:!n.del&&(fol=='all'||fol=='recent'||(fol=='star'?n.st:(n.f||'')==fol||(!fol&&!FL.includes(n.f)))));
  if(q){const k=q.replace(/\s+/g,''),o=[];for(const n of A)if((n.t+Object.values(n.txt||{}).join(' ')).toLowerCase().replace(/\s+/g,'').includes(k)||(await DB.get('kv','ix-'+n.id)||'').toLowerCase().includes(k))o.push(n);A=o}
  if(pk&&pkF!==fol)pickOff();A.sort((a,b)=>fol!='recent'&&s=='t'?a.t.localeCompare(b.t,'ko',{numeric:true}):b[fol!='recent'&&s=='c'?'c':'m']-a[fol!='recent'&&s=='c'?'c':'m']);if(fol=='recent')A=A.slice(0,10);
  const sub=SYS.includes(fol)||q?[]:FL.filter(f=>upF(f)==fol).sort(byN),parts=SYS.includes(fol)||!fol?[]:fol.split('/');$('crumb').hidden=!parts.length;$('crumb').innerHTML='<button data-f="">내 폴더</button><i>›</i>'+parts.map((p,i)=>`<button data-f="${esc(parts.slice(0,i+1).join('/'))}" ${i==parts.length-1?'aria-current="page"':''}>${esc(p)}</button>`).join('<i>›</i>');
  $('list').innerHTML=sub.map(f=>`<button class="fd" data-f="${esc(f)}"><svg viewBox="0 0 24 24"><path d="M3 6.5h6.5l2 2.5H21v10.5H3z"/></svg><b>${esc(lastF(f))}</b><small>노트 ${NL.filter(n=>!n.del&&inF(n.f||'',f)).length}개</small></button>`).join('')+A.map(n=>`<article class="card" data-id="${n.id}"><button class="th" data-o="${n.id}" aria-label="${esc(n.t)} 열기" style="${n.th?`background-image:url(${n.th})`:''}"></button><b>${n.st?'★ ':''}${esc(n.t)}</b><small>${new Date(n.m).toLocaleDateString('ko')} · ${n.pages.length}페이지</small><button class="more" data-m="${n.id}" aria-label="${esc(n.t)} 메뉴">⋯</button></article>`).join('')||(sub.length?'':`<p id="empty">${q?'찾는 노트가 없습니다.':fol=='trash'?'휴지통이 비어 있습니다.':`<span id="odm">${NL.length?'':odEmpty()}</span>${NL.length||(LINK&&OD.key())?'이 폴더에는 아직 노트가 없습니다. ':''}‘PDF 열기’를 누르면 교재를 불러와 바로 쓸 수 있습니다.`}</p>`);if(NL.length&&$('odm'))$('odm').removeAttribute('id');if(pk)paintPick();
}
/* 윈도우 탐색기 같은 폴더 나무: 화살표로 접고 펼치고, 이름을 누르면 오른쪽에 그 폴더가 열린다 */
const ICO={all:'M6 3h9l4 4v14H6zM15 3v4h4',recent:'M12 7v5l3.5 2M12 3a9 9 0 1 0 .01 0',star:'m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',trash:'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13',fd:'M3 6.5h6.5l2 2.5H21v10.5H3z'};
function tree(){
  const live=NL.filter(n=>!n.del),cn={};for(const n of live){const a=n.f&&FL.includes(n.f)?n.f.split('/'):[];for(let i=0;i<=a.length;i++){const p=a.slice(0,i).join('/');cn[p]=(cn[p]||0)+1}}
  const kids={};for(const f of[...FL].sort(byN))(kids[upF(f)]??=[]).push(f);
  const row=(k,t,d,ic,c,kid)=>`<div class="tr" role="treeitem" aria-level="${d+1}" aria-selected="${fol===k}" ${kid?`aria-expanded="${opn.has(k)}"`:''} style="--d:${d}"><button class="tw" data-t="${esc(k)}" ${kid?`aria-label="${esc(t)} ${opn.has(k)?'접기':'펼치기'}"`:'hidden'}><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button><button class="tn" data-f="${esc(k)}"><svg viewBox="0 0 24 24"><path d="${ICO[ic]}"/></svg><span>${esc(t)}</span><small>${c||''}</small></button>${fol===k&&k&&ic=='fd'?'<button class="tm" data-menu aria-label="폴더 메뉴">⋯</button>':''}</div>`;
  const walk=(f,d)=>row(f,f?lastF(f):'내 폴더',d,'fd',cn[f],kids[f]?.length)+(opn.has(f)?(kids[f]||[]).map(g=>walk(g,d+1)).join(''):'');
  $('chips').innerHTML=row('all','전체 노트',0,'all',live.length)+row('recent','최근',0,'recent')+row('star','즐겨찾기',0,'star',live.filter(n=>n.st).length)+'<hr>'+walk('',0)+'<button data-new>＋ 새 폴더</button><hr>'+row('trash','휴지통',0,'trash',NL.length-live.length);
}
const wide=()=>innerWidth>=700,side=on=>{$('lib').classList.toggle('notree',!on);$('tog').setAttribute('aria-expanded',on)};
{let on=wide();try{if(on)on=localStorage.getItem('jin-side')!='0'}catch{}side(on)}
$('tog').onclick=()=>{const on=$('lib').classList.contains('notree');side(on);if(wide())try{localStorage.setItem('jin-side',on?'1':'0')}catch{}};
/* ── 여러 노트 고르기: 노트를 꾹 누르거나 Ctrl·Shift를 누른 채 누르면 시작한다. 보이는 폴더 안에서만 고른다 ── */
let pk=false,pkF='',pkL=null;const SEL=new Set;
const cards=()=>[...$('list').querySelectorAll('.card')],picked=()=>NL.filter(n=>SEL.has(n.id));
/* 목록을 다시 그리지 않고 표시만 바꾼다(다시 그리면 누르고 있던 손가락의 움직임을 잃는다) */
function paintPick(){
  const C=cards(),ids=new Set(C.map(c=>c.dataset.id));for(const i of[...SEL])if(!ids.has(i))SEL.delete(i);$('list').classList.toggle('pick',pk);$('pkb').hidden=!pk;
  for(const c of C){const o=pk&&SEL.has(c.dataset.id);c.classList.toggle('on',o);const b=c.querySelector('.th');pk?b.setAttribute('aria-pressed',o):b.removeAttribute('aria-pressed')}if(!pk)return;
  const n=SEL.size,A=picked(),b=(a,t,k='')=>`<button data-a="${a}" class="${k}" ${n||a=='all'||a=='end'?'':'disabled'}>${t}</button>`;
  $('pkb').innerHTML=`<b aria-live="polite">${n}개 선택</b>`+b('all',n&&n==C.length?'모두 풀기':'모두 선택')+(pkF=='trash'?b('back','되살리기')+b('wipe','완전히 지우기','bad'):b('move','폴더로 옮기기')+b('star',n&&A.every(v=>v.st)?'즐겨찾기 빼기':'즐겨찾기')+b('dup','복제')+b('del','휴지통으로','bad'))+b('end','닫기','end');
}
function pickOn(id,only){if(!pk){pk=true;pkF=fol;SEL.clear()}if(id)SEL.has(id)&&!only?SEL.delete(id):SEL.add(id);if(id)pkL=id;shutPop();paintPick()}
function pickOff(){if(!pk)return;pk=false;pkL=null;SEL.clear();paintPick()}
function pickTo(id){const I=cards().map(c=>c.dataset.id),a=I.indexOf(pkL),b=I.indexOf(id);if(a<0)return pickOn(id);for(let i=Math.min(a,b);i<=Math.max(a,b);i++)SEL.add(I[i]);paintPick()}
const putAll=async A=>{for(const n of A){n.m=Date.now();await DB.put('notes',n.id,n)}};
async function moveMany(ids,f){const A=NL.filter(n=>ids.includes(n.id)&&(n.f||'')!=f);pickOff();if(!A.length)return;for(const n of A)n.f=f;await putAll(A);await list();say(`노트 ${A.length}개를 ‘${f?lastF(f):'내 폴더'}’ 폴더로 옮겼습니다`,2500);sync()}
let pkW=false;$('pkb').onclick=async e=>{
  const a=e.target.closest('button')?.dataset.a;if(!a||pkW)return;if(a=='end')return pickOff();
  if(a=='all'){const C=cards(),all=SEL.size==C.length;SEL.clear();if(!all)for(const c of C)SEL.add(c.dataset.id);return paintPick()}
  const ids=[...SEL],k=ids.length,A=()=>NL.filter(n=>ids.includes(n.id));if(!k)return;   // 물어보는 사이 목록이 새로 읽힐 수 있어 그때그때 다시 찾는다
  pkW=true;try{
    if(a=='move'){const v=await dlg(`<h2>노트 ${k}개를 옮길 폴더</h2><label>폴더<select name="f" id="mv"><option value="">내 폴더(맨 위)</option>${fopt(SYS.includes(fol)?'':fol)}</select></label>`,'옮기기');if(v)await moveMany(ids,v.f);return}
    if(a=='star'){const L=A(),on=!L.every(n=>n.st);for(const n of L)n.st=on;await putAll(L);pickOff();await list();say(`노트 ${L.length}개를 즐겨찾기에${on?' 넣었':'서 뺐'}습니다`,2500);return sync()}
    if(a=='dup'){let no=0;const L=A();for(const[i,n]of L.entries()){if(L.length>1)say(`복제하는 중 ${i+1}/${L.length}`,60000);try{if(n.lz)await inkOf(n);await dupNote(n)}catch{no++}}pickOff();await list();say(no?`${k-no}개를 복제했고, ${no}개는 필기를 받지 못해 복제하지 못했습니다`:`노트 ${k}개를 복제했습니다`,no?5000:2500);return sync()}
    if(a=='del'){if(k>1&&!await dlg(`<h2>노트 ${k}개를 휴지통으로 옮길까요?</h2><p>휴지통에 30일 동안 남아 있어 되살릴 수 있습니다.</p>`,'휴지통으로'))return;const L=A();for(const n of L)n.del=Date.now();await putAll(L);pickOff();await list();say(`노트 ${L.length}개를 휴지통으로 옮겼습니다`,2500);return sync()}
    if(a=='back'){const L=A();for(const n of L)await revive(n);pickOff();await list();say(`노트 ${L.length}개를 되살렸습니다`,2500);return sync()}
    if(a=='wipe'){if(!await dlg(`<h2>노트 ${k}개를 완전히 지울까요?</h2><p>지금 지우면 되살릴 수 없습니다.</p>`,'완전히 지우기'))return;const L=A();for(const n of L){await wipeNote(n);NL=NL.filter(m=>m.id!=n.id)}pickOff();await list();say(`노트 ${L.length}개를 지웠습니다`,2500)}
  }finally{pkW=false}
};
async function dupNote(n){const{src,pv,...n0}=n,c={...n0,id:uid(),t:n.t+' 사본',c:Date.now(),m:Date.now(),cnt:{},txt:{},pages:[]};for(const p of n.pages){const id=uid(),A=await DB.get('pages',p.id);if(A?.length){await DB.put('pages',id,A);c.cnt[id]=A.length}c.pages.push({...p,id})}await DB.put('notes',c.id,c);const ix=await DB.get('kv','ix-'+n.id);if(ix)await DB.put('kv','ix-'+c.id,ix)}
async function revive(n){delete n.del;if(n.gone){delete n.gone;await DB.del('notes',n.id);n.id=uid()}if(n.f)await addF(n.f);n.m=Date.now();await DB.put('notes',n.id,n)}
const moveTo=async(id,f)=>{const n=NL.find(n=>n.id==id);if(!n||(n.f||'')==f)return;n.f=f;n.m=Date.now();await DB.put('notes',n.id,n);await list();say(`‘${f?lastF(f):'내 폴더'}’ 폴더로 옮겼습니다`,2500);sync()};
async function pathTo(old,to){const mv=f=>inF(f,old)?to+f.slice(old.length):f;for(const n of NL)if(n.f&&inF(n.f,old)){n.f=mv(n.f);n.m=Date.now();await DB.put('notes',n.id,n)}await DB.put('kv','folders',FL.map(mv));opn=new Set([...opn].map(mv));keepT();if(!SYS.includes(fol))fol=mv(fol);await odRen(old,to)}
async function moveFolder(f,to){const k=(to?to+'/':'')+lastF(f);if(k==f)return;if(inF(to,f))return say('폴더를 자기 안으로는 옮길 수 없습니다',4000);if(FL.includes(k))return say('그곳에 같은 이름의 폴더가 있습니다',4000);await pathTo(f,k);opn.add(to);keepT();await list();say(`‘${lastF(f)}’ 폴더를 ‘${to?lastF(to):'내 폴더'}’ 안으로 옮겼습니다`,3000)}
async function newFolder(){const up=SYS.includes(fol)?'':fol,v=await dlg(`<h2>새 폴더</h2><label>이름<input name="t" id="fn"></label><label>만들 자리<select name="u" id="fu"><option value="">내 폴더(맨 위)</option>${fopt(up)}</select></label>`,'만들기'),t=v&&nfc(v.t.trim()).replace(/\//g,'_');if(!t)return;const f=v.u?v.u+'/'+t:t;if(FL.includes(f))return say('같은 이름의 폴더가 있습니다',4000);await addF(f);fol=f;await odFolders();sync();list()}
async function wipeNote(n,quiet){           // 완전히 지우기: 다른 노트가 쓰는 파일은 남긴다
  const use=async m=>{const s=new Set;for(const p of m.pages){if(p.pdf)s.add(p.pdf.f);if(m.cnt?.[p.id])for(const x of await DB.get('pages',p.id)||[])if(x.t=='img')s.add(x.f)}return s},fs=await use(n);for(const m of NL)if(m.id!=n.id)for(const f of await use(m))fs.delete(f);
  await DB.del('pages',n.pages.map(p=>p.id));await DB.del('files',[...fs]);await DB.del('notes',n.id);await DB.del('kv','ix-'+n.id);if(!quiet)await odWipe(n,fs);
}
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('new'in d)return newFolder();if('menu'in d)return fMenu(b);if('t'in d){opn.has(d.t)?opn.delete(d.t):opn.add(d.t);keepT();return tree()}if(fol===d.f&&d.f&&!b.previousElementSibling.hidden){opn.has(d.f)?opn.delete(d.f):opn.add(d.f);keepT()}fol=d.f;$('libm').scrollTop=0;if(!wide())side(false);list()};
$('crumb').onclick=e=>{const b=e.target.closest('button');if(b){fol=b.dataset.f;list()}};
$('chips').onkeydown=e=>{const b=e.target.closest('.tn');if(!b)return;const A=[...$('chips').querySelectorAll('.tn')],i=A.indexOf(b),k=b.dataset.f,w=b.previousElementSibling,o=opn.has(k),foc=f=>$('chips').querySelector(`.tn[data-f="${CSS.escape(f)}"]`)?.focus();
  if(e.key=='ArrowDown')A[i+1]?.focus();else if(e.key=='ArrowUp')A[i-1]?.focus();else if(e.key=='ArrowRight'&&!w.hidden){if(o)A[i+1]?.focus();else{opn.add(k);keepT();tree();foc(k)}}else if(e.key=='ArrowLeft'){if(!w.hidden&&o){opn.delete(k);keepT();tree();foc(k)}else if(k&&!SYS.includes(k))foc(upF(k))}else return;e.preventDefault()};
$('list').onclick=async e=>{if(e.target.closest('[data-od]'))return odLink();
  const fd=e.target.closest('.fd'),cd=e.target.closest('.card');if(cd&&!(e.target.closest('.more')&&!pk)&&(pk||e.ctrlKey||e.metaKey||e.shiftKey))return pk&&e.shiftKey?pickTo(cd.dataset.id):pickOn(cd.dataset.id);if(fd){fol=fd.dataset.f;$('libm').scrollTop=0;return list()}
  const o=e.target.closest('[data-o]'),m=e.target.closest('[data-m]');if(o){const n=NL.find(n=>n.id==o.dataset.o);if(n.del)return say2(n);return openNote(n)}if(m)nMenu(m,NL.find(n=>n.id==m.dataset.m))};
function nMenu(at,n){if(n.del)return say2(n);
  pop(at,`<div class="col"><button data-a="name">이름 바꾸기</button><button data-a="star">${n.st?'즐겨찾기 빼기':'즐겨찾기'}</button><button data-a="dup">복제</button><button data-a="move">폴더로 옮기기</button><button data-a="back">백업 파일로 저장</button><button data-a="del">휴지통으로</button><button data-a="pk">여러 개 선택</button></div>`,async d=>{shutPop();if(d.a=='pk')return pickOn(n.id,1);
    if(d.a=='name'){const v=await dlg(`<h2>이름 바꾸기</h2><label>이름<input name="t" id="nm" value="${esc(n.t)}"></label>`);if(!v||!v.t.trim())return;n.t=nfc(v.t.trim());n.pages=n.pages.map(p=>p.paper?.k==8?{...p,paper:{...p.paper,t:n.t}}:p)}if(d.a=='star')n.st=!n.st;if(d.a=='del')n.del=Date.now();
    if(d.a=='move'){const v=await dlg(`<h2>폴더로 옮기기</h2><label>폴더<select name="f" id="mv"><option value="">내 폴더(맨 위)</option>${fopt(n.f)}</select></label>`,'옮기기');if(!v)return;n.f=v.f}
    if((d.a=='dup'||d.a=='back')&&n.lz)try{await inkOf(n)}catch{return say('필기를 받지 못했습니다. 인터넷 연결을 확인해 주세요',5000)}
    if(d.a=='dup'){await dupNote(n);return list()}
    if(d.a=='back')return backup(n);n.m=Date.now();await DB.put('notes',n.id,n);await list();sync()});
}
/* 마우스 오른쪽 버튼은 메뉴. 꾹 누르기(손가락·펜)는 폴더면 메뉴, 노트면 여러 개 고르기(노트 메뉴는 ⋯ 단추) */
const ptAt=(x,y)=>({getBoundingClientRect:()=>({left:x,width:0,bottom:y-4})});
async function noteMenu(t,x,y,hold){const c=t.closest('.card'),f=t.closest('.tn,.fd')?.dataset.f;if(c&&(hold||pk)){pickOn(c.dataset.id,1);return true}if(c){nMenu(ptAt(x,y),NL.find(n=>n.id==c.dataset.id));return true}
  if(f!=null&&!SYS.includes(f)){if(f)fMenu(ptAt(x,y),f);return true}}
/* 끌어서 옮기기: 노트·폴더를 왼쪽 나무나 오른쪽 폴더 칸, 위치 줄에 놓는다. 마우스는 바로, 손가락·펜은 꾹 누른 채로 끈다 */
{const L=$('libw'),hit=t=>t.closest?.('.card,.fd,.tn');let h,x0=0,y0=0,held=0,s0=null,D=null,tm,sc;
const what=t=>{const c=t.closest('.card');if(c)return fol=='trash'?null:pk&&SEL.size>1&&SEL.has(c.dataset.id)?{ids:[...SEL],t:`노트 ${SEL.size}개`}:{id:c.dataset.id,t:c.querySelector('b').textContent};const f=t.closest('.fd,.tn')?.dataset.f;return f&&!SYS.includes(f)?{f,t:lastF(f)}:null};
const spot=(x,y)=>{const e=document.elementFromPoint(x,y)?.closest?.('.tn,.fd,#crumb button'),f=e?.dataset.f;if(f==null||SYS.includes(f))return null;if(D.ids?NL.every(n=>!D.ids.includes(n.id)||(n.f||'')==f):D.f!=null?inF(f,D.f)||upF(D.f)==f:(NL.find(n=>n.id==D.id)?.f||'')==f)return null;return e};
const clear=()=>L.querySelectorAll('.over').forEach(x=>x.classList.remove('over')),stop=()=>{clearTimeout(tm);clearInterval(sc);tm=0;clear();$('ghost').hidden=true;L.classList.remove('drag');D=null;s0=null};
const drag=(x,y)=>{const g=$('ghost');g.style.transform=`translate(${x+14}px,${y+10}px)`;clear();const e=spot(x,y);if(e)e.classList.add('over');const o=document.elementFromPoint(x,y)?.closest?.('.tn')?.dataset.f;if(o!==D.o){D.o=o;clearTimeout(tm);if(o!=null&&!SYS.includes(o)&&!opn.has(o)&&FL.some(f=>upF(f)==o))tm=setTimeout(()=>{opn.add(o);keepT();tree();D&&drag(x,y)},650)}D.x=x;D.y=y};
const start=()=>{D={...s0};shutPop();const g=$('ghost');g.textContent=D.t;g.hidden=false;L.classList.add('drag');sc=setInterval(()=>{for(const b of[$('chips'),$('libm')]){const r=b.getBoundingClientRect();if(D.x>r.left&&D.x<r.right){if(D.y<r.top+46)b.scrollTop-=14;else if(D.y>r.bottom-46)b.scrollTop+=14}}},30)};
L.addEventListener('contextmenu',e=>{if(!hit(e.target))return;e.preventDefault();clearTimeout(h);if(D||Date.now()-held<800)return;s0=null;noteMenu(e.target,e.clientX,e.clientY)});
L.addEventListener('pointerdown',e=>{clearTimeout(h);held=0;s0=null;if(!e.isPrimary||!hit(e.target)||e.button>0||e.target.closest('.more,.tw,.tm'))return;x0=e.clientX;y0=e.clientY;s0=what(e.target);if(e.pointerType!='mouse')h=setTimeout(()=>{held=Date.now();noteMenu(e.target,x0,y0,1);s0=s0&&what(e.target)},450)});
L.addEventListener('pointermove',e=>{if(D){e.preventDefault();return drag(e.clientX,e.clientY)}const m=Math.hypot(e.clientX-x0,e.clientY-y0);if(m>10)clearTimeout(h);if(s0&&(e.pointerType=='mouse'?e.buttons&1&&m>7:held&&m>14)){start();try{L.setPointerCapture(e.pointerId)}catch{}drag(e.clientX,e.clientY)}});
L.addEventListener('touchmove',e=>{if(held||D)e.preventDefault()},{passive:false});
for(const k of['pointerup','pointercancel'])L.addEventListener(k,e=>{clearTimeout(h);if(held)held=Date.now();if(!D)return s0=null;const d=D,t=k=='pointerup'&&spot(e.clientX,e.clientY)?.dataset.f;held=Date.now();stop();if(t!=null&&t!==false)d.ids?moveMany(d.ids,t):d.id?(pickOff(),moveTo(d.id,t)):moveFolder(d.f,t)});
addEventListener('keydown',e=>{if(e.key!='Escape')return;if(D)stop();else if(pk&&!$('dlg').open&&$('pop').hidden)pickOff()});L.addEventListener('scroll',()=>{if(!D)clearTimeout(h)},true);
addEventListener('click',e=>{if(held&&Date.now()-held<600&&L.contains(e.target)){e.preventDefault();e.stopPropagation()}held=0},true)}   // 꾹 누르거나 끌고 손을 뗄 때 노트가 열리지 않게
async function say2(n){const v=await dlg(`<h2>${esc(n.t)}</h2><p>휴지통에 있는 노트입니다. 지운 날부터 30일 뒤 사라집니다.</p><label>어떻게 할까요<select name="a" id="tr"><option value="r">되살리기</option><option value="x">지금 완전히 지우기</option></select></label>`);if(!v)return;if(v.a=='r'){await revive(n);sync()}else await wipeNote(n);list()}
const b64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
async function backup(n){const o={v:1,note:n,pages:{},files:{}},fs=new Set;for(const p of n.pages){const A=await DB.get('pages',p.id);if(A?.length)o.pages[p.id]=A;if(p.pdf)fs.add(p.pdf.f);for(const s of A||[])if(s.t=='img')fs.add(s.f)}for(const f of fs){const b=await DB.get('files',f);if(b)o.files[f]=b64(b)}await saveFile(safe(n.t)+'_백업.json',new Blob([JSON.stringify(o)],{type:'application/json'})).catch(()=>{})}
async function restore(f){try{const o=JSON.parse(await f.text()),n=o.note,mp={};if(o.v!=1||!n?.pages)throw 0;for(const k in o.files)await DB.put('files',k,un64(o.files[k]));n.id=uid();n.cnt={};n.pages=n.pages.map(p=>{const id=uid();mp[p.id]=id;return{...p,id}});for(const k in o.pages){await DB.put('pages',mp[k],o.pages[k]);n.cnt[mp[k]]=o.pages[k].length}await DB.put('notes',n.id,n);list()}catch{dlg('<h2>백업 파일을 열지 못했습니다</h2><p>이 앱에서 저장한 백업 파일인지 확인해 주세요.</p>')}}
$('openPdf').onclick=async()=>{const A=await ask1('application/pdf,.pdf',true);if(A?.length)newPdfs(A)};$('newNote').onclick=async()=>{const d=new Date,v=await sheetDlg({...S.nn,t:`노트 ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,f:FL.includes(fol)?fol:''},true);if(!v)return;
  const{t,f,all,...keepO}=v;S.nn=keepO;keepSet();v.t=nfc(t.trim())||'새 노트';const q=pageOf(v),n=mk(v.t,[]);if(N)await leave();n.f=f||'';n.paper=q.paper;n.ph=q.h;n.pages=[...(v.cover?[{id:uid(),...pageOf(v,'cover')}]:[]),{id:uid(),...q}];await DB.put('notes',n.id,n);await openNote(n);if(v.cover)go(1)};
$('libMore').onclick=()=>fMenu($('libMore'));
function fMenu(at,g=fol){const go0=()=>{fol=g};pop(at,`<div class="col"><button data-a="pk">노트 여러 개 선택</button><button data-a="rl">새로 고침</button><button data-a="re">백업 파일 불러오기</button>${SYS.includes(g)||!g?'':'<button data-a="fn">이 폴더 안에 새 폴더</button><button data-a="fm">다른 폴더로 옮기기</button><button data-a="fr">이 폴더 이름 바꾸기</button><button data-a="fd">이 폴더 없애기(노트는 남음)</button><button data-a="fx">이 폴더와 안의 노트 모두 지우기</button>'}</div>`,async d=>{shutPop();go0();if(d.a=='pk'){if(!wide())side(false);await list();return pickOn()}if(d.a=='rl')return reload1();if(d.a=='fn')return newFolder();if(d.a=='fm'){const f=g,v=await dlg(`<h2>폴더 옮기기</h2><label>‘${esc(lastF(f))}’ 폴더를 넣을 곳<select name="u" id="mu"><option value="">내 폴더(맨 위)</option>${FL.filter(x=>!inF(x,f)).sort(byN).map(x=>`<option value="${esc(x)}" ${x==upF(f)?'selected':''}>${esc(x.split('/').join(' › '))}</option>`).join('')}</select></label>`,'옮기기');return v&&moveFolder(f,v.u)}if(d.a=='re'){const f=await ask1('application/json,.json');if(f)restore(f)}if(d.a=='fr'){const v=await dlg(`<h2>폴더 이름 바꾸기</h2><label>이름<input name="t" id="fn" value="${esc(lastF(fol))}"></label>`),t=v&&nfc(v.t.trim()).replace(/\//g,'_'),to=t&&(upF(fol)?upF(fol)+'/':'')+t;if(!t||to==fol)return;if(FL.includes(to))return say('같은 이름의 폴더가 있습니다',4000);await pathTo(fol,to);return list()}
  if(d.a=='fd'||d.a=='fx'){const A=NL.filter(n=>n.f&&inF(n.f,fol)&&!n.del),up=upF(fol);if(d.a=='fx'&&!await dlg(`<h2>폴더를 지울까요?</h2><p>‘${esc(lastF(fol))}’ 폴더와 안의 노트 ${A.length}개를 지웁니다. 노트는 앱 휴지통에 30일 동안 남습니다.${LINK&&OD.key()?' 원드라이브의 폴더도 원드라이브 휴지통으로 갑니다.':''}</p>`,'지우기'))return;for(const n of NL)if(n.f&&inF(n.f,fol)){n.f=up;n.m=Date.now();if(d.a=='fx'&&!n.del)n.del=Date.now();await DB.put('notes',n.id,n)}await DB.put('kv','folders',FL.filter(f=>!inF(f,fol)));await odFolder(fol);fol=up;list()}})}
$('sort').onchange=list;let qT;$('q').oninput=()=>{clearTimeout(qT);qT=setTimeout(list,250)};
$('lib').addEventListener('dragover',e=>e.preventDefault());$('lib').addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&/pdf$/i.test(f.type||f.name))newPdf(f)});
/* 새 버전: 앱이 스스로 확인한다. 목록 화면이면 바로 바꾸고, 필기 중이면 단추만 보인다 */
async function reload1(){if(N){await leave();try{self.LASTN?localStorage.setItem('jin-open',self.LASTN):0}catch{}}location.reload()}
async function newVer(){try{const t=await(await fetch('ver.js?'+Date.now(),{cache:'no-store'})).text(),v=/VER="([^"]+)"/.exec(t)?.[1];if(!v||v==VER)return;let was;try{was=sessionStorage.getItem('jin-v')}catch{}if(!N&&was!=v&&!$('dlg').open&&$('pop').hidden&&!OD.busy){try{sessionStorage.setItem('jin-v',v)}catch{}return location.reload()}$('upd').hidden=$('upd2').hidden=false}catch{}}
$('upd').onclick=$('upd2').onclick=()=>{self.LASTN=N?.id;reload1()};addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(newVer,1500)});setInterval(()=>{if(!document.hidden)newVer()},600000);setTimeout(newVer,6000);
/* 시작 */
(async()=>{navigator.storage?.persist?.().catch(()=>{});try{{const o=await DB.get('kv','set')||{};if(o.v!=2){for(const k of['shape','hold','finger','dark','smooth','cols'])if(k in o)S[k]=o[k]}else{Object.assign(S,o);if(!o.v3){S.v3=1;const D=['볼펜','파랑 볼펜','빨강 볼펜','만년필','붓펜','연필','사인펜','캘리','점선','마커','형광펜',...Object.values(KIND)];for(const v of S.pre){v.cu=!D.includes(v.n);naming(v)}if(!S.pre.some(v=>v.o.y=='line'))S.pre.splice(1,0,{n:'직선',t:'pen',o:{y:'line',c:'#16151c',w:.6*MM,pr:true}})}if(S.tool=='tape')S.tool='pen';if(!o.v4){S.v4=1;S.fax=S.fas=false}if(!o.v5){S.v5=1;S.smooth=2}if(!o.v6)S.v6=1;if(!o.v7){S.v7=1;S.hold=500}}}clip=await DB.get('kv','clip')||null}catch{}let o;try{o=localStorage.getItem('jin-open')}catch{}const n=o&&await DB.get('notes',o).catch(()=>0);if(n&&!n.del)openNote(n);else await list();paintOd();odResume();if(OD.key())sync({pull:1})})();
$('od').onclick=$('ods').onclick=odBox;if('serviceWorker'in navigator&&location.protocol=='https:'&&!self.claude)navigator.serviceWorker.register('sw.js').catch(()=>{});
