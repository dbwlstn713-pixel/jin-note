"use strict";
/* 함수 프리셋: [묶음, 이름, 식, 정의역, {점근선 v:[x] h:[y]}]  한 칸은 페이지 30(약 6mm) */
const E_=Math.exp,LN=Math.log,Sq=Math.sqrt,Pi=Math.PI;
const FN=[
 ['이차함수','아래로 볼록',x=>x*x*.8-2,[-2.6,2.6]],['이차함수','위로 볼록',x=>2-x*x*.8,[-2.6,2.6]],
 ['유리함수','k > 0',x=>1.6/x,[[-4,-.42],[.42,4]],{v:[0],h:[0]}],['유리함수','k < 0',x=>-1.6/x,[[-4,-.42],[.42,4]],{v:[0],h:[0]}],
 ['무리함수','y = √x',x=>1.5*Sq(x),[0,4]],['무리함수','y = −√x',x=>-1.5*Sq(x),[0,4]],['무리함수','y = √−x',x=>1.5*Sq(-x),[-4,0]],['무리함수','y = −√−x',x=>-1.5*Sq(-x),[-4,0]],
 ['지수함수','밑 > 1',x=>2**x,[-4,1.95],{h:[0]}],['지수함수','0 < 밑 < 1',x=>2**-x,[-1.95,4],{h:[0]}],
 ['로그함수','밑 > 1',x=>LN(x)/LN(2),[.07,4],{v:[0]}],['로그함수','0 < 밑 < 1',x=>-LN(x)/LN(2),[.07,4],{v:[0]}],
 ['삼각함수','사인',x=>1.6*Math.sin(x*Pi/2),[0,4]],['삼각함수','코사인',x=>1.6*Math.cos(x*Pi/2),[0,4]],['삼각함수','탄젠트',x=>.7*Math.tan(x*Pi/2.6),[-1.12,1.12],{v:[-1.3,1.3]}],
 ['삼차함수','극값 2개, 증가로 시작',x=>.55*(x**3-4*x),[-2.55,2.55]],['삼차함수','변곡점에서 수평, 증가',x=>.4*x**3,[-2.1,2.1]],['삼차함수','극값 없이 증가',x=>.22*x**3+.7*x,[-2.1,2.1]],
 ['삼차함수','극값 2개, 감소로 시작',x=>-.55*(x**3-4*x),[-2.55,2.55]],['삼차함수','변곡점에서 수평, 감소',x=>-.4*x**3,[-2.1,2.1]],['삼차함수','극값 없이 감소',x=>-.22*x**3-.7*x,[-2.1,2.1]],
 ['사차함수','W 모양, 대칭',x=>.3*x**4-1.9*x*x+1,[-2.75,2.75]],['사차함수','W 모양, 비대칭',x=>.3*x**4-.28*x**3-1.5*x*x+.6*x,[-2.45,2.95]],['사차함수','극솟값 하나 + 수평 변곡점',x=>.34*(x**4-8/3*x**3),[-1.45,3.15]],['사차함수','극솟값 하나',x=>.16*x**4+.3*x*x-2,[-2.2,2.2]],
 ['사차함수','M 모양, 대칭',x=>-.3*x**4+1.9*x*x-1,[-2.75,2.75]],['사차함수','M 모양, 비대칭',x=>-.3*x**4+.28*x**3+1.5*x*x-.6*x,[-2.45,2.95]],['사차함수','극댓값 하나 + 수평 변곡점',x=>-.34*(x**4-8/3*x**3),[-1.45,3.15]],['사차함수','극댓값 하나',x=>2-.16*x**4-.3*x*x,[-2.2,2.2]]];
/* c를 원점으로 하는 그래프의 도형들 */
function graph(n,c,u,st,ax,as){
  const[,,f,dom,A]=FN[n],o=[],q=(x,y)=>[c[0]+x*u,c[1]-y*u],D=Array.isArray(dom[0])?dom:[dom],y=[];
  const C=D.map(([a,b])=>{const p=[];for(let i=0;i<=120;i++){let t=i/120;if(n>=4&&n<=5||n>=10&&n<=11)t=t*t;if(n>=6&&n<=7)t=1-(1-t)**2;const x=a+(b-a)*t;p.push(q(x,f(x)));y.push(f(x))}return{...st,k:{k:'curve',p}}});
  const X=4.6,top=Math.max(3.4,Math.max(...y)+.5),bot=Math.min(-3.4,Math.min(...y)-.5),thin={t:'pen',y:'ball',c:'#16151c',w:Math.max(1.4,st.w*.5)};
  if(ax){const t=(x,a,b)=>({t:'txt',f:'myeongjo',i:x!='O',s:u*.72,c:'#16151c',x,w:u*1.25,h:u*.72*1.4+16,cx:a,cy:b,r:0});o.push({...thin,ar:1,k:{k:'line',p:[q(-X,0),q(X,0)]}},{...thin,ar:1,k:{k:'line',p:[q(0,bot),q(0,top)]}},t('O',...q(-.32,-.5)),t('x',...q(X-.05,-.6)),t('y',...q(-.35,top-.15)))}
  if(as&&A){const g={...thin,y:'dash',c:'#8b8895'};for(const v of A.v||[])if(!(ax&&v==0))o.push({...g,k:{k:'line',p:[q(v,bot),q(v,top)]}});for(const h of A.h||[])if(!(ax&&h==0))o.push({...g,k:{k:'line',p:[q(-X,h),q(X,h)]}})}
  const R=[...o,...C];if(ax)return R;const b=unite(R),m=mid(b);return R.map(s=>xf(s,[1,0,0,1,c[0]-m[0],c[1]-m[1]]));   // 축이 없으면 그래프를 가운데에
}
function funcPop(b){
  const G=[...new Set(FN.map(f=>f[0]))];
  pop(b,`<div class="row"><span>좌표축 함께 넣기</span><input type="checkbox" id="fax" ${S.fax?'checked':''} aria-label="좌표축"></div><div class="row"><span>점근선 함께 넣기</span><input type="checkbox" id="fas" ${S.fas?'checked':''} aria-label="점근선"></div>${G.map(g=>`<h3>${g}</h3><div class="fns">${FN.map((f,i)=>f[0]==g?`<button data-fn="${i}" title="${f[1]}"><canvas width="160" height="140"></canvas><small>${f[1]}</small></button>`:'').join('')}</div>`).join('')}`,d=>{if(d.fn)putFunc(+d.fn)});
  const dr=()=>{for(const e of document.querySelectorAll('[data-fn]')){const c=e.firstChild,x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle='#fff';x.fillRect(0,0,160,140);graph(+e.dataset.fn,[80,70],15.5,{t:'pen',y:'ball',c:S.pen.c=='#ffffff'?'#16151c':S.pen.c,w:4},S.fax,S.fas).filter(s=>s.t!='txt').forEach(s=>draw(x,s.k.k=='line'?{...s,w:1.6}:s))}};dr();
  for(const k of['fax','fas'])$(k).onchange=e=>{S[k]=e.target.checked;keepSet();dr()};
}
function putFunc(n){
  const i=now(),c=[500,Math.max(190,Math.min(P[i].h-190,(H/2-V.y)/V.s-Y[i]))],L0=graph(n,c,30,{t:'pen',y:['dash','dot','penc','cray'].includes(S.pen.y)?S.pen.y:'ball',c:S.pen.c,w:S.pen.w},S.fax,S.fas),g=uid(),A=L0.length>1?L0.map(s=>({...s,g})):L0;
  change([[P[i].id,[...items(i),...A]]]);shutPop();pick('las');select(i,[A[A.length-1]]);render();say('끌어서 옮기고, 모서리로 크기를, 동그라미로 모양을 바꿉니다.',3500);
}
