"use strict";
/* 도형 딱 맞추기: 끝점·꼭짓점·중심·교점(원점)·선 위에 가까우면 그 자리에 정확히 붙인다.
   밖으로 내놓는 이름은 SN 하나뿐이다(다른 파일과 이름이 겹치지 않게). 좌표는 페이지 기준, 거리는 화면 px 기준 */
const SN=(()=>{
const TP=13,TW=9,TE=8,TT=6;                  // 중요한 점, 가운데·사분점, 선 위, 지나가는 선
let A=[],KY=new Map(),hits=[];
const u=()=>1/V.s,fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),add2=(a,d)=>[a[0]+d[0],a[1]+d[1]];
const ok=k=>!!k&&(k.k=='ell'?[k.x,k.y,k.rx,k.ry,k.r].every(fin)&&k.rx>0&&k.ry>0:Array.isArray(k.p)&&k.p.length>1&&k.p.every(q=>fin(q[0])&&fin(q[1])));
const segsOf=k=>{const o=[];if(k.k=='ell')return o;for(let i=1;i<k.p.length;i++)o.push([k.p[i-1],k.p[i]]);if(k.z)o.push([k.p[k.p.length-1],k.p[0]]);return o};
const boxed=p=>p.length==4&&p.every((q,i)=>{const a=p[(i+3)%4],b=p[(i+1)%4],x=[a[0]-q[0],a[1]-q[1]],y=[b[0]-q[0],b[1]-q[1]],l=Math.hypot(...x)*Math.hypot(...y);return l>1e-6&&Math.abs(x[0]*y[0]+x[1]*y[1])/l<.009});
const evenBox=p=>p.length==4&&Math.hypot(p[0][0]+p[2][0]-p[1][0]-p[3][0],p[0][1]+p[2][1]-p[1][1]-p[3][1])<.5;
/* 도형의 중요한 점들 [x, y, 중요(1)·보조(0)] */
function keys(k){
  const o=[],a=(q,g)=>o.push([q[0],q[1],g]);
  if(k.k=='ell'){a([k.x,k.y],1);knobs(k.rx==k.ry?{...k,r:0}:k).forEach(q=>a(q,0))}
  else if(k.k=='line'){a(k.p[0],1);a(k.p[1],1);a(mixp(k.p[0],k.p[1],.5),0)}
  else if(k.k=='curve'){const s=stops(k.p);s.i.forEach((i,n)=>{if(s.e||n!=1)a(k.p[i],1)})}
  else{k.p.forEach(q=>a(q,1));segsOf(k).forEach(([b,c])=>a(mixp(b,c,.5),0));if(k.z&&evenBox(k.p))a(mixp(k.p[0],k.p[2],.5),1)}
  return o;
}
const keysOf=s=>{let v=KY.get(s);if(!v)KY.set(s,v=keys(s.k));return v};
/* 타원 위의 가장 가까운 점 */
function onEll(k,q){
  const C=Math.cos(k.r),Z=Math.sin(k.r),x=(q[0]-k.x)*C+(q[1]-k.y)*Z,y=-(q[0]-k.x)*Z+(q[1]-k.y)*C,P=t=>[k.rx*Math.cos(t),k.ry*Math.sin(t)],D=t=>{const v=P(t);return Math.hypot(v[0]-x,v[1]-y)};let t;
  if(Math.abs(k.rx-k.ry)<1e-9)t=Math.atan2(y,x);else{t=0;let m=1e9;for(let i=0;i<72;i++){const d=D(i*TAU/72);if(d<m){m=d;t=i*TAU/72}}let h=TAU/72;for(let i=0;i<34;i++){if(D(t+h)<D(t))t+=h;else if(D(t-h)<D(t))t-=h;else h/=2}}
  const v=P(t);return[k.x+v[0]*C-v[1]*Z,k.y+v[0]*Z+v[1]*C];
}
/* 도형 테두리에서 가장 가까운 점 → {p, n: 수직 방향, c: 굽은 테두리인지} */
function rim(k,q){
  if(k.k=='ell'){const p=onEll(k,q),C=Math.cos(k.r),Z=Math.sin(k.r),x=((p[0]-k.x)*C+(p[1]-k.y)*Z)/k.rx**2,y=(-(p[0]-k.x)*Z+(p[1]-k.y)*C)/k.ry**2,l=Math.hypot(x,y)||1;return{p,n:[(x*C-y*Z)/l,(x*Z+y*C)/l],c:1,d:dist(p,q)}}
  let b=null;for(const[a,z]of segsOf(k)){const x=z[0]-a[0],y=z[1]-a[1],l=x*x+y*y;if(l<1e-9)continue;const t=clamp(((q[0]-a[0])*x+(q[1]-a[1])*y)/l,0,1),p=[a[0]+x*t,a[1]+y*t],d=dist(p,q);if(!b||d<b.d)b={p,d,n:[-y/Math.sqrt(l),x/Math.sqrt(l)],c:k.k=='curve'?1:0}}
  return b;
}
/* 선분 둘의 교점, 선분과 타원의 교점 */
function segX(a,b,c,d){const x=b[0]-a[0],y=b[1]-a[1],v=d[0]-c[0],w=d[1]-c[1],m=x*w-y*v;if(Math.abs(m)<1e-6*Math.hypot(x,y)*Math.hypot(v,w)||!m)return[];const t=((c[0]-a[0])*w-(c[1]-a[1])*v)/m,s=((c[0]-a[0])*y-(c[1]-a[1])*x)/m,e=1e-6;return t<-e||t>1+e||s<-e||s>1+e?[]:[[a[0]+x*t,a[1]+y*t]]}
function segEll(a,b,k){
  const C=Math.cos(k.r),Z=Math.sin(k.r),L=q=>[((q[0]-k.x)*C+(q[1]-k.y)*Z)/k.rx,(-(q[0]-k.x)*Z+(q[1]-k.y)*C)/k.ry],p=L(a),q=L(b),x=q[0]-p[0],y=q[1]-p[1],A2=x*x+y*y,B2=p[0]*x+p[1]*y,C2=p[0]**2+p[1]**2-1,D=B2*B2-A2*C2;if(A2<1e-12||D<0)return[];
  return[-1,1].map(s=>(-B2+s*Math.sqrt(D))/A2).filter(t=>t>=-1e-6&&t<=1+1e-6).map(t=>mixp(a,b,t));
}
function ellX(a,b,q,R){                      // 타원 둘: q 가까이에서 시작해 좁혀 간다
  const F=(k,p)=>{const C=Math.cos(k.r),Z=Math.sin(k.r),x=(p[0]-k.x)*C+(p[1]-k.y)*Z,y=-(p[0]-k.x)*Z+(p[1]-k.y)*C,gx=2*x/k.rx**2,gy=2*y/k.ry**2;return[x*x/k.rx**2+y*y/k.ry**2-1,gx*C-gy*Z,gx*Z+gy*C]};let p=[q[0],q[1]];
  for(let i=0;i<20;i++){const f=F(a,p),g=F(b,p),m=f[1]*g[2]-f[2]*g[1];if(Math.abs(m)<1e-12)return[];p=[p[0]-(f[0]*g[2]-g[0]*f[2])/m,p[1]-(f[1]*g[0]-g[1]*f[0])/m];if(!fin(p[0])||!fin(p[1])||dist(p,q)>R*6)return[]}
  return Math.abs(F(a,p)[0])<1e-6&&Math.abs(F(b,p)[0])<1e-6?[p]:[];
}
const nearSegs=(k,q,R)=>segsOf(k).filter(([a,b])=>near(q,a,b)<R);
function cross2(k,l,q,R){
  if(k.k=='ell'&&l.k=='ell')return ellX(k,l,q,R);if(k.k=='ell')return cross2(l,k,q,R);
  const o=[];for(const[a,b]of nearSegs(k,q,R)){if(l.k=='ell')o.push(...segEll(a,b,l));else for(const[c,d]of nearSegs(l,q,R))o.push(...segX(a,b,c,d))}return o;
}
const close=(q,R)=>A.filter(s=>{const b=bbox(s);return q[0]>b[0]-R&&q[0]<b[2]+R&&q[1]>b[1]-R&&q[1]<b[3]+R});
/* q에 가장 알맞은 자리. o: z 거리 배율, no 붙으면 안 되는 점, pt 점만(선 위는 빼고) */
function spot(q,o={}){
  const z=(o.z??1)*u(),R=TP*z,L=close(q,R),bad=p=>o.no&&dist(p,o.no)<3*u();let b=null,m=1;
  const hit=(p,t)=>{const d=dist(p,q)/(t*z);if(d<m&&!bad(p)){m=d;b={p:[p[0],p[1]],d}}};
  for(const s of L)for(const[x,y,g]of keysOf(s))hit([x,y],g?TP:TW);
  const E=L.map(s=>({s,e:rim(s.k,q)})).filter(v=>v.e&&v.e.d<R).slice(0,14);
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)for(const p of cross2(E[i].s.k,E[j].s.k,q,R))hit(p,TP);
  if(b||o.pt)return b;for(const{e}of E){const d=e.d/(TE*z);if(d<m&&!bad(e.p)){m=d;b={p:e.p,d,rim:1,n:e.n,c:e.c}}}
  return b;
}
/* a에서 b로 가는 방향을 지킨 채, b 가까이에서 테두리와 만나는 곳 */
function along(a,b,z=1){
  const l=dist(a,b),R=TE*z*u();if(l<1e-6)return null;const e=mixp(a,b,1+R/l);let o=null,m=R;
  for(const s of close(b,R*1.5)){const X=s.k.k=='ell'?segEll(a,e,s.k):segsOf(s.k).flatMap(([c,d])=>segX(a,e,c,d));for(const p of X){const d=dist(p,b);if(d<m&&dist(p,a)>3*u()){m=d;o={p,rim:1}}}}
  return o;
}
const small=l=>clamp(l*V.s/45,.25,1);
/* a에 묶인 선의 다른 끝: 점이 먼저, 그다음은 반듯한 각도를 지킨 채 선 위로 */
function tail(a,q){
  const z=small(dist(a,q)),b=level(a,q),lv=incl(a,b)!=null,h=spot(q,{z:lv?z*.78:z,no:a});
  if(h&&!h.rim)return h;if(lv)return along(a,b,z)||{p:b,d:9};return h||{p:b,d:9};
}
function line(k){                           // 막 알아본 선
  let[a,b]=k.p.map(q=>[q[0],q[1]]);const l=dist(a,b),z=small(l),lv=incl(a,b)!=null,H=[];let ha=spot(a,{z,pt:1}),hb=spot(b,{z,pt:1});
  if(ha&&hb&&dist(ha.p,hb.p)<Math.max(4*u(),l*.5)){if(ha.d<=hb.d)hb=null;else ha=null}
  if(ha&&hb)return[{...k,p:[ha.p,hb.p]},[ha.p,hb.p]];
  if(ha||hb){const[f,g,h]=ha?[a,b,ha]:[b,a,hb],d=[h.p[0]-f[0],h.p[1]-f[1]];let e=lv?add2(g,d):g;e=level(h.p,e);const x=lv||incl(h.p,e)!=null?along(h.p,e,z):spot(e,{z,no:h.p});H.push(h.p);if(x){e=x.p;H.push(e)}return[{...k,p:ha?[h.p,e]:[e,h.p]},H]}
  // 어느 끝도 점에 닿지 않으면: 가까이 지나는 중심·교점·끝점을 정확히 지나게 나란히 옮긴다
  {const n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];let m=TT*z*u(),w=null;const go=p=>{const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/l/l,d=(p[0]-a[0])*n[0]+(p[1]-a[1])*n[1];if(t>.04&&t<.96&&Math.abs(d)<m){m=Math.abs(d);w=[p,d]}};
    for(const s of A){for(const v of keysOf(s))if(v[2])go(v)}
    const L=A.filter(s=>{const e=s.k.k=='ell'?null:segsOf(s.k);return e&&e.length<9}).slice(0,40);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)for(const[c,d]of segsOf(L[i].k))for(const[e,f]of segsOf(L[j].k))for(const p of segX(c,d,e,f))go(p);
    if(w){const d=[n[0]*w[1],n[1]*w[1]];a=add2(a,d);b=add2(b,d);H.push([w[0][0],w[0][1]])}}
  const keepDir=lv||H.length,x=keepDir?along(b,a,z):spot(a,{z}),y=keepDir?along(a,b,z):spot(b,{z});if(x){a=x.p;H.push(a)}if(y&&dist(y.p,a)>4*u()){b=y.p;H.push(b)}
  return[{...k,p:[a,b]},H];
}
/* 옮겨서 맞추기. M: 움직이는 점들 [x,y,중요], O: 움직이는 원들 [x,y,r], G: 움직이는 선분들 → {d:[dx,dy], h:[표시할 점]} */
function shift(M,O=[],G=[],z=1){
  let b=null,m=1;for(const[x,y,g]of M){const h=spot([x,y],{pt:1,z:(g?1:.7)*z});if(h&&h.d<m){m=h.d;b=[h.p[0]-x,h.p[1]-y,h.p]}}
  if(b)return{d:[b[0],b[1]],h:[b[2]],pt:1};
  const C=[],T=TE*z*u(),put=(v,n,q,c)=>{const e=v[0]*n[0]+v[1]*n[1];if(Math.abs(e)<T)C.push({e,n,q,c})};   // n 방향으로 e만큼 옮기면 맞는다
  for(const[x,y,g,r]of M)if(g)for(const s of close([x,y],T)){const e=rim(s.k,[x,y]);if(e&&e.d<T)put([e.p[0]-x,e.p[1]-y],e.n,[x,y],e.c)}
  for(const[x,y,r]of O)for(const s of A)if(s.k.k!='ell'&&s.k.k!='curve')for(const[a,e]of segsOf(s.k)){const X=e[0]-a[0],Y2=e[1]-a[1],l=Math.hypot(X,Y2);if(l<1e-6)continue;const t=((x-a[0])*X+(y-a[1])*Y2)/l/l;if(t<-.02||t>1.02)continue;const f=[a[0]+X*t,a[1]+Y2*t],d=Math.hypot(x-f[0],y-f[1]);if(d<r*.3||Math.abs(d-r)>=T)continue;const n=[(f[0]-x)/d,(f[1]-y)/d];C.push({e:d-r,n,q:[x+n[0]*r,y+n[1]*r],c:0})}   // 원이 선에 접하게
  if(G.length)for(const s of A)for(const v of keysOf(s))if(v[2])for(const[a,e]of G){const X=e[0]-a[0],Y2=e[1]-a[1],l=Math.hypot(X,Y2);if(l*V.s<24)continue;const t=((v[0]-a[0])*X+(v[1]-a[1])*Y2)/l/l;if(t<.04||t>.96)continue;const n=[-Y2/l,X/l],d=(v[0]-a[0])*n[0]+(v[1]-a[1])*n[1];if(Math.abs(d)<TT*z*u())C.push({e:d,n,q:null,at:[v[0],v[1]],c:0})}   // 움직이는 선이 점을 지나게
  if(!C.length)return null;C.sort((p,q)=>Math.abs(p.e)-Math.abs(q.e));const f=C[0];let d=[f.n[0]*f.e,f.n[1]*f.e],w=null;
  if(!f.c)w=C.find(c=>!c.c&&Math.abs(c.n[0]*f.n[1]-c.n[1]*f.n[0])>.35);
  if(w){const g=f.n[0]*w.n[1]-f.n[1]*w.n[0],v=[(f.e*w.n[1]-w.e*f.n[1])/g,(w.e*f.n[0]-f.e*w.n[0])/g];if(Math.hypot(...v)<T*2)d=v;else w=null}
  return{d,h:[f,w].filter(Boolean).map(c=>c.at||add2(c.q,d))};
}
/* 중심이 그대로인 원의 반지름: 점을 지나거나 선에 접하게 */
function radius(k){
  const c=[k.x,k.y],r=k.rx;let m=1,b=null;const T=u()*small(r*2),go=(d,p,t)=>{const e=Math.abs(d-r)/(t*T);if(e<m&&d*V.s>6){m=e;b={r:d,p}}};
  for(const s of A)for(const v of keysOf(s))go(dist(v,c),[v[0],v[1]],v[2]?TP*.8:TW*.7);
  if(!b)for(const s of A)if(s.k.k!='ell'&&s.k.k!='curve')for(const[a,e]of segsOf(s.k)){const X=e[0]-a[0],Y2=e[1]-a[1],l=X*X+Y2*Y2;if(l<1e-9)continue;const t=((c[0]-a[0])*X+(c[1]-a[1])*Y2)/l;if(t>=0&&t<=1){const f=[a[0]+X*t,a[1]+Y2*t];go(dist(f,c),f,TE)}}
  return b;
}
const isRound=k=>k.k=='ell'&&Math.abs(k.rx-k.ry)<1e-6;
const moved=(k,d)=>k.k=='ell'?{...k,x:k.x+d[0],y:k.y+d[1]}:{...k,p:k.p.map(q=>[q[0]+d[0],q[1]+d[1]])};
const sizeOf=k=>{if(k.k=='ell')return 2*Math.min(k.rx,k.ry);const X=k.p.map(q=>q[0]),Y2=k.p.map(q=>q[1]);return Math.max(Math.max(...X)-Math.min(...X),Math.max(...Y2)-Math.min(...Y2))};
function make(k){                            // 막 알아본 도형을 맞춘다 → [도형, 표시할 점들]
  if(k.k=='line')return line(k);const z=clamp(sizeOf(k)*V.s/90,.3,1);
  if(k.k=='ell'){
    const h=spot([k.x,k.y],{pt:1,z:z*1.15});if(h){k={...k,x:h.p[0],y:h.p[1]};const H=[h.p];if(isRound(k)){const r=radius(k);if(r){k={...k,rx:r.r,ry:r.r};H.push(r.p)}}return[k,H]}
    if(isRound(k)){const s=shift([[k.x,k.y,1],...keys(k).slice(1)],[[k.x,k.y,k.rx]],[],z);if(s)return[moved(k,s.d),s.h];
      const r=radius(k);if(r){const d=dist(r.p,[k.x,k.y]),t=(d-k.rx)/d;return[moved(k,[(r.p[0]-k.x)*t,(r.p[1]-k.y)*t]),[r.p]]}return[k,[]]}
    const s=shift(keys(k),[],[],z);return s?[moved(k,s.d),s.h]:[k,[]];
  }
  const s=shift(keys(k).filter(v=>v[2]),[],[],z),H=s?[...s.h]:[];if(s)k=moved(k,s.d);
  if(k.k=='curve'){for(const n of[0,knobs(k).length-1]){const q=knobs(k)[n],h=spot(q,{pt:1,z:z*.7});if(h&&dist(h.p,q)>1e-6){k=turnKnob(k,n,h.p);H.push(h.p)}}return[k,H]}
  if(!(k.z&&boxed(k.p))){const F=stdForm(k),G=[],p=k.p.map(q=>[q[0],q[1]]);p.forEach((q,i)=>{const h=spot(q,{z:z*.8});if(h&&dist(h.p,q)>1e-6&&!p.some((v,j)=>j!=i&&dist(v,h.p)<6*u())){p[i]=h.p;G.push(h.p)}});
    if(!((F=='para'||F=='rhom')&&G.length<3&&stdForm({...k,p})!=F)){k={...k,p};H.push(...G)}}   // 평행사변형·마름모는 점 한두 개에 붙이느라 모양을 깨지 않는다
  return[k,H];
}
function knob(k,n,t){                        // n번째 조절점을 t로 끌 때 → {k, t, hit}
  if(k.k=='line'&&n!=1){const f=k.p[n?0:1],h=tail(f,t);return{k:{...k,p:n?[f,h.p]:[h.p,f]},t:h.p,hit:h.d<9||h.rim}}
  const F=stdForm(k);
  if(F=='circle'){const c=[k.x,k.y],z=turnKnob(k,n,t),r=radius(z),l=dist(t,c);return r&&l?{k:{...z,rx:r.r,ry:r.r},t:mixp(c,t,r.r/l),hit:1,at:r.p}:null}
  if(F){
    const c=k.p.length==4?k.p[(n+2)%4]:null,go=p=>{const r=turnKnob(k,n,p);return dist(r.p[n],p)<.01?{k:r,t:p,hit:1}:null};
    if(F!='square'&&F!='rhom'){const h=spot(t,{no:c});return h?go(h.p):null}
    const q=turnKnob(k,n,t).p[n],h=spot(q,{pt:1,no:c}),e=h&&off(h.p,c,q)<.005?h:along(c,q);return e?go(e.p):null   // 대각선 위에서만 붙는다
  }
  if(k.k=='ell'){
    const ax=knobs(k)[n],c=[k.x,k.y],l=dist(ax,c)||1,v=[(ax[0]-c[0])/l,(ax[1]-c[1])/l],s=(t[0]-c[0])*v[0]+(t[1]-c[1])*v[1],q=[c[0]+v[0]*s,c[1]+v[1]*s],h=spot(q,{pt:1,no:c});
    if(h&&Math.abs((h.p[0]-c[0])*v[1]-(h.p[1]-c[1])*v[0])<1)return{k:turnKnob(k,n,h.p),t:h.p,hit:1};const e=along(c,q);if(e)return{k:turnKnob(k,n,e.p),t:e.p,hit:1};
    const o=n%2?k.rx:k.ry;if(Math.abs(Math.abs(s)-o)*V.s<7){const p=[c[0]+v[0]*o,c[1]+v[1]*o];return{k:{...k,rx:o,ry:o,f:'ell'},t:p}}   // 거의 원이면 원으로(타원에서 온 것은 다시 타원이 될 수 있다)
    return null}
  if(k.k=='line')return null;
  const no=k.k=='poly'?k.p[(n+1)%k.p.length]:null,h=spot(t,{no});return h?{k:turnKnob(k,n,h.p),t:h.p,hit:1}:null;
}
const on=()=>S.snap!==false;
/* 계산이 어긋나면(숫자가 아니면) 맞추기 전 모양을 그대로 쓴다 */
const safe1=(f,d)=>{hits=[];if(!on()||!A.length)return d;try{const r=f();return r??d}catch(e){console.warn('snap',e);hits=[];return d}};
const good=(k,d)=>{if(ok(k))return k;hits=[];return d};
/* guess는 떨린 끝을 잘라 내므로 펜이 멈춘 자리보다 조금 짧다. 선의 끝을 멈춘 자리까지 잇는다 */
function reach(k,q){
  if(k.k=='ell'||k.z||!fin(q[0])||!fin(q[1]))return k;const n=k.p.length-1,far=p=>dist(p,q)*V.s>18;
  if(k.k=='line')return far(k.p[1])?k:{...k,p:[k.p[0],level(k.p[0],q,2)]};
  if(k.k=='poly')return far(k.p[n])?k:{...k,p:[...k.p.slice(0,n),levelAx(k.p[n-1],q)]};
  const m=dist(k.p[0],q)<dist(k.p[n],q)?0:knobs(k).length-1,e=knobs(k)[m];if(far(e)||!A.length)return k;const h=spot(q,{pt:1,z:.8});return h?turnKnob(k,m,h.p):k;   // 곡선은 끝이 다른 점에 닿을 때만
}
return{ok,reach:(k,q)=>{try{const r=reach(k,q);return ok(r)?r:k}catch(e){return k}},
  /* 잡거나 그리기 시작할 때 한 번: i쪽의 맞출 도형을 모은다(움직이는 것은 뺀다) */
  take(i,skip){hits=[];KY=new Map();A=on()?items(i).filter(s=>s.k&&s.t=='pen'&&!skip?.has(s)&&ok(s.k)):[]},
  none(){A=[];hits=[]},
  start:q=>safe1(()=>{const h=spot(q);if(h)hits=[h.p];return h&&h.p},null),
  make:k=>safe1(()=>{const[r,h]=make(k);hits=h;return good(r,k)},k),
  end:(a,q,b)=>safe1(()=>{const h=tail(a,q);if(h.d<9||h.rim)hits=[h.p];return fin(h.p[0])&&fin(h.p[1])?h.p:b},b),
  grow:k=>safe1(()=>{if(!isRound(k))return k;const r=radius(k);if(!r)return k;hits=[r.p];return good({...k,rx:r.r,ry:r.r},k)},k),
  knob:(k,n,t)=>safe1(()=>{const r=knob(k,n,t);if(!r||!ok(r.k))return null;if(r.hit)hits=[r.at||r.t];return r},null),
  /* 고른 것들을 옮길 때: 옮긴 뒤의 도형들 → 더 옮길 거리 */
  drag:L=>safe1(()=>{const K1=L.filter(s=>s.k&&s.t=='pen'&&ok(s.k));if(!K1.length||K1.length>24)return null;const M=K1.flatMap(s=>keys(s.k)),O=K1.filter(s=>isRound(s.k)).map(s=>[s.k.x,s.k.y,s.k.rx]),G=K1.filter(s=>s.k.k=='line').flatMap(s=>segsOf(s.k));
    const E=K1.filter(s=>s.k.k=='line');for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)for(const p of segX(...E[i].k.p,...E[j].k.p))M.push([p[0],p[1],1]);   // 함께 옮기는 두 축의 교점(원점)
    const b=unite(K1),z=clamp(Math.max(b[2]-b[0],b[3]-b[1])*V.s/90,.3,1),s=shift(M,O,G,z);if(!s||!fin(s.d[0])||!fin(s.d[1]))return null;hits=s.h;return s.d},null),
  /* 맞은 자리를 빨간 동그라미로 보여 준다 */
  mark(c){if(!hits.length)return;const z=u();c.save();c.setLineDash([]);c.globalAlpha=1;c.globalCompositeOperation='source-over';for(const p of hits){c.beginPath();c.arc(p[0],p[1],9*z,0,TAU);c.lineWidth=2*z;c.strokeStyle='#d9261c';c.stroke();c.beginPath();c.arc(p[0],p[1],2.6*z,0,TAU);c.fillStyle='#d9261c';c.fill()}c.restore()}
};
})();
