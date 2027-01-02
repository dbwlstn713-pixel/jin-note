"use strict";
/* 손으로 그린 점들을 도형·함수 곡선으로 알아본다. V.s는 화면 배율 */
/* 도형 알아보기 */

const off=(p,a,b)=>{const l=dist(a,b);return l?Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/l:dist(p,a)};
function rdp(p,e){
  let m=0,j=0;const a=p[0],b=p[p.length-1];for(let i=1;i<p.length-1;i++){const d=off(p[i],a,b);if(d>m){m=d;j=i}}
  return m>e?rdp(p.slice(0,j+1),e).slice(0,-1).concat(rdp(p.slice(j),e)):[a,b];
}
function even(p,n){                        // 같은 간격의 점 n개
  let len=0;for(let i=1;i<p.length;i++)len+=dist(p[i-1],p[i]);
  const o=[p[0].slice(0,2)],g=len/(n-1);let acc=0;
  for(let i=1;i<p.length;i++){let a=p[i-1],d=dist(a,p[i]);while(d&&acc+d>=g&&o.length<n){const t=(g-acc)/d;a=[a[0]+(p[i][0]-a[0])*t,a[1]+(p[i][1]-a[1])*t];o.push(a);d=dist(a,p[i]);acc=0}acc+=d}
  while(o.length<n)o.push(p[p.length-1].slice(0,2));return [o,len];
}
const SNAP=[0,30,45,60,90,120,135,150,180];
function level(a,b,t=2.6){                 // 직선이 0·30·45·60·90도에 가까우면 그 각도에 딱 멈춘다
  const x=b[0]-a[0],y=b[1]-a[1];if(!x&&!y)return b;let d=Math.atan2(-y,x)*57.29578;const g=d<0?d+180:d,s=SNAP.find(v=>Math.abs(v-g)<(v%90?t:3.4));if(s==null)return b;
  const r=s/57.29578,u=[Math.cos(r),-Math.sin(r)],l=x*u[0]+y*u[1];return[s==90?a[0]:a[0]+u[0]*l,s%180?a[1]+u[1]*l:a[1]];
}
const incl=(a,b)=>{let d=Math.atan2(a[1]-b[1],b[0]-a[0])*57.29578;d=(d+360)%180;const s=SNAP.find(v=>Math.abs(v-d)<.02);return s==null?null:s%180};
function levelAx(a,b){                       // 거의 수평·수직이면 맞춘다
  const dx=b[0]-a[0],dy=b[1]-a[1];if(Math.abs(dy)<Math.abs(dx)*.06)return[b[0],a[1]];if(Math.abs(dx)<Math.abs(dy)*.06)return[a[0],b[1]];return b;
}
/* 작은 도형은 손떨림이 모양에 견주어 크므로 그만큼 너그럽게 본다: 대각선이 화면에서 20px 이하면 1, 70px부터 0 */
const ROUND=.74;                             // 이보다 둥글면 원으로 본다
const tiny=D=>Math.max(0,Math.min(1,(70-D*V.s)/50));
function ellipse(p,r,ease=0){
  const c=Math.cos(r),s=Math.sin(r),q=p.map(a=>[a[0]*c+a[1]*s,-a[0]*s+a[1]*c]),X=q.map(a=>a[0]),Y=q.map(a=>a[1]);
  const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),mx=(x0+x1)/2,my=(y0+y1)/2;let rx=(x1-x0)/2,ry=(y1-y0)/2;
  const err=q.reduce((t,a)=>t+Math.abs(Math.hypot((a[0]-mx)/rx,(a[1]-my)/ry)-1),0)/q.length;
  if(Math.min(rx,ry)>(ROUND-.06*ease)*Math.max(rx,ry))rx=ry=(rx+ry)/2;   // 짧은 쪽이 긴 쪽의 74%보다 길면 원
  return{err,k:{k:'ell',x:mx*c-my*s,y:mx*s+my*c,rx,ry,r}};
}
const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
function hull(p){
  const q=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=l=>{const h=[];for(const a of l){while(h.length>1&&cross(h[h.length-2],h[h.length-1],a)<=0)h.pop();h.push(a)}h.pop();return h};
  return half(q).concat(half(q.reverse()));
}
function biggest(h,n){                     // 둘레 점 가운데 넓이가 가장 큰 삼각형·사각형
  const N=h.length;let best=0,o=null;if(N<n)return null;
  if(n==3){for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)for(let c=b+1;c<N;c++){const v=cross(h[a],h[b],h[c]);if(v>best){best=v;o=[h[a],h[b],h[c]]}}return o}
  for(let a=0;a<N;a++)for(let c=a+2;c<N;c++){
    let u=0,v=0,x=-1,y=-1;for(let b=a+1;b<c;b++){const t=cross(h[a],h[b],h[c]);if(t>u){u=t;x=b}}for(let d=c+1;d<N+a;d++){const t=cross(h[a],h[c],h[d%N]);if(t>v){v=t;y=d%N}}
    if(x>=0&&y>=0&&u+v>best){best=u+v;o=[h[a],h[x],h[c],h[y]]}
  }
  return o;
}
const near=(q,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((q[0]-a[0])*x+(q[1]-a[1])*y)/l)):0;return Math.hypot(q[0]-a[0]-x*t,q[1]-a[1]-y*t)};
const miss=(p,c)=>p.reduce((t,q)=>{let m=1e9;for(let i=0;i<c.length;i++)m=Math.min(m,near(q,c[i],c[(i+1)%c.length]));return t+m},0)/p.length;
function refit(p,c){                       // 변마다 가까운 점들로 직선을 다시 맞추고, 만나는 곳을 꼭짓점으로
  const n=c.length,G=c.map(()=>[]);
  for(const q of p){let m=1e9,b=0;for(let i=0;i<n;i++){const d=near(q,c[i],c[(i+1)%n]);if(d<m){m=d;b=i}}const A=c[b],Z=c[(b+1)%n],l=dist(A,Z),t=((q[0]-A[0])*(Z[0]-A[0])+(q[1]-A[1])*(Z[1]-A[1]))/l/l;if(t>.14&&t<.86)G[b].push(q)}
  const Ls=G.map((g,i)=>{
    const A=c[i],Z=c[(i+1)%n];if(g.length<4)return[A,[Z[0]-A[0],Z[1]-A[1]]];
    const mx=g.reduce((t,q)=>t+q[0],0)/g.length,my=g.reduce((t,q)=>t+q[1],0)/g.length;let a=0,b=0,d=0;for(const q of g){const x=q[0]-mx,y=q[1]-my;a+=x*x;b+=y*y;d+=x*y}
    const r=Math.atan2(2*d,a-b)/2;return[[mx,my],[Math.cos(r),Math.sin(r)]];
  });
  return c.map((q,i)=>{const[A,u]=Ls[(i+n-1)%n],[Z,v]=Ls[i],d=u[0]*v[1]-u[1]*v[0];if(Math.abs(d)<.15*Math.hypot(...u)*Math.hypot(...v))return q;const t=((Z[0]-A[0])*v[1]-(Z[1]-A[1])*v[0])/d,o=[A[0]+u[0]*t,A[1]+u[1]*t];return dist(o,q)<.3*Math.max(dist(c[0],c[2]),dist(c[1],c[n-1]))?o:q});
}
const flat=c=>{const l=c.map((q,i)=>dist(q,c[(i+1)%4])),t=l.reduce((a,b)=>a+b);return l.some(v=>v<.09*t)||c.some((q,i)=>{const u=c[(i+3)%4],v=c[(i+1)%4];return((u[0]-q[0])*(v[0]-q[0])+(u[1]-q[1])*(v[1]-q[1]))/dist(u,q)/dist(v,q)<-.87})};   // 거의 펴진 모서리가 있으면 사각형이 아니다
function skew(c,ease=0){                            // 마주 보는 변이 거의 나란하면 평행사변형, 네 변까지 비슷하면 마름모로 반듯하게
  const E=c.map((q,i)=>[c[(i+1)%4][0]-q[0],c[(i+1)%4][1]-q[1]]),gap=i=>{const a=E[i],b=E[i+2];return Math.abs(Math.atan2(a[0]*b[1]-a[1]*b[0],-a[0]*b[0]-a[1]*b[1]))*57.2958};
  if(gap(0)>14+10*ease||gap(1)>14+10*ease)return null;
  const m=[0,1].map(j=>(c[0][j]+c[1][j]+c[2][j]+c[3][j])/4),flatten=v=>{const l=Math.hypot(...v);return Math.abs(v[1])<Math.abs(v[0])*.09?[Math.sign(v[0])*l,0]:Math.abs(v[0])<Math.abs(v[1])*.09?[0,Math.sign(v[1])*l]:v};
  const a0=[0,1].map(j=>(E[0][j]-E[2][j])/2),b0=[0,1].map(j=>(E[1][j]-E[3][j])/2);let a=flatten(a0),b=flatten(b0);const lev=a!=a0||b!=b0,l=Math.hypot(...a),n=Math.hypot(...b),w=(l+n)/2;
  const a1=a.map(v=>v*w/l),b1=b.map(v=>v*w/n),d=Math.atan2(a1[1]+b1[1],a1[0]+b1[0]),t=Math.round(d/Math.PI*2)*Math.PI/2-d,up=!lev&&Math.abs(t)<.14;   // 대각선이 거의 가로·세로면 세워 그린 마름모
  if(Math.abs(l-n)<(up?.18+.12*ease:.035)*w){const C=up?Math.cos(t):1,Z=up?Math.sin(t):0,f=v=>[v[0]*C-v[1]*Z,v[0]*Z+v[1]*C];a=f(a1);b=f(b1)}
  return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[m[0]+(a[0]*x+b[0]*y)/2,m[1]+(a[1]*x+b[1]*y)/2]);
}
function tidy(p,c,ease=0){                        // 직사각형·정사각형·평행사변형·마름모로 다듬기, 밑변 수평
  if(c.length==4){
    const E=c.map((q,i)=>Math.atan2(c[(i+1)%4][1]-q[1],c[(i+1)%4][0]-q[0])*57.2958),turn=E.map((e,i)=>{let d=Math.abs(E[(i+1)%4]-e)%360;return d>180?360-d:d});
    const lean=Math.max(...E.map(e=>Math.abs(e-90*Math.round(e/90))));   // 기울여 그린 것은 마름모·평행사변형일 수 있어 엄하게
    if(turn.every(t=>Math.abs(t-90)<(lean<24?19+9*ease:13+3*ease))){
      let r=0,w=0;c.forEach((q,i)=>{const l=dist(q,c[(i+1)%4]),e=E[i]-90*Math.round(E[i]/90);r+=e*l;w+=l});r/=w;if(Math.abs(r)<9)r=0;r/=57.2958;
      const C=Math.cos(r),Z=Math.sin(r),t=c.map(a=>[a[0]*C+a[1]*Z,-a[0]*Z+a[1]*C]),X=t.map(a=>a[0]).sort((a,b)=>a-b),Y=t.map(a=>a[1]).sort((a,b)=>a-b);
      let x0=(X[0]+X[1])/2,x1=(X[2]+X[3])/2,y0=(Y[0]+Y[1])/2,y1=(Y[2]+Y[3])/2;const u=x1-x0,v=y1-y0,m=(u+v)/2;if(Math.abs(u-v)<(.13+.09*ease)*m){const a=(x0+x1)/2,b=(y0+y1)/2;x0=a-m/2;x1=a+m/2;y0=b-m/2;y1=b+m/2}
      return[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(a=>[a[0]*C-a[1]*Z,a[0]*Z+a[1]*C]);
    }
    const s=skew(c,ease);if(s)return s;
  }
  const o=c.map(q=>[...q]);o.forEach((q,i)=>{const z=o[(i+1)%o.length],dx=Math.abs(z[0]-q[0]),dy=Math.abs(z[1]-q[1]);if(dy<dx*.09)q[1]=z[1]=(q[1]+z[1])/2;else if(dx<dy*.09)q[0]=z[0]=(q[0]+z[0])/2});return o;
}
function guess(raw){
  let e=raw.length-1;const last=raw[e],X0=raw.map(q=>q[0]),Y0=raw.map(q=>q[1]),D0=Math.hypot(Math.max(...X0)-Math.min(...X0),Math.max(...Y0)-Math.min(...Y0)),g0=dist(raw[0],last),r0=g0<.35*D0?Math.min(6/V.s,.14*D0):Math.min(11/V.s,.12*g0);while(e>2&&dist(raw[e-1],last)<r0)e--;raw=raw.slice(0,e+1);   // 멈춰서 떨린 끝을 뺀다
  if(raw.length<3)return null;
  let[p,len]=even(raw,72);p=p.map((q,i)=>i&&i<71?[(p[i-1][0]+2*q[0]+p[i+1][0])/4,(p[i-1][1]+2*q[1]+p[i+1][1])/4]:q);
  const a=p[0],b=p[71],X=p.map(q=>q[0]),Y=p.map(q=>q[1]),w=Math.max(...X)-Math.min(...X),h=Math.max(...Y)-Math.min(...Y),D=Math.hypot(w,h);
  if(D*V.s<10)return null;
  const ease=tiny(D),gap=dist(a,b);
  // 직선을 가장 먼저: 양 끝의 떨림과 작은 꺾임을 뺀 뒤, 휜 정도가 길이의 12%보다 작으면 모두 직선.
  // 짧은 선은 펜을 멈춘 동안의 떨림이 모양을 망치므로 화면에서 6px까지 빼고, 휜 것도 4.5px까지 봐준다
  {const z=dist(raw[0],last),r1=Math.max(r0,Math.min(6/V.s,.3*z));let n=raw.length-1,m=0;while(n>2&&dist(raw[n-1],last)<r1)n--;while(m<n-2&&dist(raw[m+1],raw[0])<Math.min(2.5/V.s,.1*z))m++;
    let t=even([raw[0],...raw.slice(m+1,n+1)],72)[0];for(let k=0;k<7;k++)t=t.map((q,i)=>i&&i<71?[(t[i-1][0]+2*q[0]+t[i+1][0])/4,(t[i-1][1]+2*q[1]+t[i+1][1])/4]:q);
    const g=dist(t[0],t[71]),u=t[5],v=t[66],c=dist(u,v),few=Math.min(4.5/V.s,.25*c);let l=0;for(let i=6;i<67;i++)l+=dist(t[i-1],t[i]);
    const e=t.slice(5,67).map(q=>((v[0]-u[0])*(u[1]-q[1])-(u[0]-q[0])*(v[1]-u[1]))/(c||1)),hi=Math.max(0,...e),lo=Math.min(0,...e);
    if(c>.88*l&&hi-lo<Math.max(.125*c,few)&&g>.8*c&&Math.max(...t.map(q=>off(q,t[0],t[71])))<Math.max(.15*g,few))return{k:'line',p:[a,level(a,b,2)]}}
  const rms=f=>Math.sqrt(p.reduce((t,q)=>t+f(q)**2,0)/72),x0=Math.min(...X),x1=Math.max(...X),o=[];
  let back=0;for(let i=1;i<72;i++)back+=Math.max(0,(X[i-1]-X[i])*Math.sign(b[0]-a[0]));
  let t=p;for(let n=0;n<14;n++)t=t.map((q,i)=>i&&i<71?[(t[i-1][0]+2*q[0]+t[i+1][0])/4,(t[i-1][1]+2*q[1]+t[i+1][1])/4]:q);
  if(x1-x0>.1*D&&back<.06*(x1-x0)){
    const m=(x0+x1)/2,g=(x1-x0)/2,want=turns(t.map(q=>q[1]),.022*D),add=(z,B)=>{
      const f=poly(p,B,m,g);if(!f)return;const P=Array.from({length:121},(_,i)=>{const x=x0+(x1-x0)*i/120;return[x,f(x)]}),yy=P.map(q=>q[1]);
      if(turns(yy,.022*D)!=want)return;if(turns(yy,.004*D)>want)z*=1.6;
      const r=rms(q=>(f(q[0])-q[1])/Math.hypot(1,(f(q[0]+g*.01)-f(q[0]-g*.01))/(g*.02)));o.push([r*z,r,{k:'curve',p:P}]);
    },U=u=>u,S2=u=>u*u,S3=u=>u*u*u,S4=u=>u*u*u*u;
    add(1,[U,S2]);add(1.3,[U,S2,S3]);add(1.6,[U,S2,S3,S4]);
    if(!want)for(const k of[1,1.5,2,2.7,3.5,4.5,6])for(const d of[1,-1]){add(1.15,[u=>Math.exp(k*d*u)]);add(1.15,[u=>Math.log(1+d*u+3*Math.exp(-k))])}
    if(want>1)for(let k=want*1.2;k<want*2.2;k+=.12)add(1.35,[u=>Math.sin(k*u),u=>Math.cos(k*u)]);
    o.sort((a,b)=>a[0]-b[0]);
  }
  // 시작과 끝이 엇갈려 지나갔으면 만나는 곳에서 자른다
  let i0=0,i1=71,m=gap;for(let i=0;i<14;i++)for(let j=52;j<72;j++){const d=dist(p[i],p[j])+.004*D*(i+71-j);if(d<m){m=d;i0=i;i1=j}}
  if(m<(.3+.1*ease)*D&&!(m>.1*D&&o[0]&&o[0][1]<.024*D)){
    const q=even(p.slice(i0,i1+1),72)[0],H=hull(q),E0=ellipse(q,0,ease),mx=q.reduce((t,v)=>t+v[0],0)/72,my=q.reduce((t,v)=>t+v[1],0)/72;
    let sxx=0,syy=0,sxy=0;for(const v of q){const x=v[0]-mx,y=v[1]-my;sxx+=x*x;syy+=y*y;sxy+=x*y}
    const E1=ellipse(q,Math.atan2(2*sxy,sxx-syy)/2,ease),ring=k=>{const o=[];for(let i=0;i<48;i++){const t=i*Math.PI/24,x=k.rx*Math.cos(t),y=k.ry*Math.sin(t);o.push([k.x+x*Math.cos(k.r)-y*Math.sin(k.r),k.y+x*Math.sin(k.r)+y*Math.cos(k.r)])}return o};
    const m0=miss(q,ring(E0.k)),m1=miss(q,ring(E1.k)),ell=m1<m0*.8?[m1,E1.k]:[m0,E0.k],c=[[ell[0],ell[1]]];
    for(const n of[3,4]){let g=biggest(H,n);if(!g)continue;g=refit(q,g);if(n==4&&flat(g))continue;const f=miss(q,g);c.push([f*(n==4?1.45:1),{k:'poly',z:1,p:tidy(q,g,ease)}])}
    c.sort((a,b)=>a[0]-b[0]);if(c[0][0]<(.06+.05*ease)*D)return c[0][1];
    const s=rdp(q.slice(0,-1),.07*D);return s.length<8?{k:'poly',z:1,p:s}:null;
  }
  const c=rdp(p,.06*D),bent=rms(q=>{let m=1e9;for(let i=1;i<c.length;i++)m=Math.min(m,near(q,c[i-1],c[i]));return m});
  const ok=o[0]&&o[0][1]<.024*D?o[0]:null;
  if(c.length>2&&c.length<5&&sharp(c,p)&&bent<.02*D&&(!ok||bent<ok[1]*1.15))return{k:'poly',p:c.map((q,i)=>i?levelAx(c[i-1],q):q)};
  if(ok)return ok[2];
  return{k:'curve',p:t};
}
const bend=(a,b)=>{const d=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]);return Math.abs(d)};
const sharp=(c,p)=>c.slice(1,-1).every((q,n)=>{   // 방향이 모서리 둘레 짧은 곳에서 거의 다 바뀌어야 꺾은 것
  const i=p.indexOf(q),v=(a,b)=>[p[b][0]-p[a][0],p[b][1]-p[a][1]],t=bend([q[0]-c[n][0],q[1]-c[n][1]],[c[n+2][0]-q[0],c[n+2][1]-q[1]]);
  return i>7&&i<64&&t>.6&&bend(v(Math.max(0,i-9),i-3),v(i+3,Math.min(71,i+9)))>.72*t;
});
function turns(y,e){                       // 올라가다 내려가는 곳의 수(e보다 작은 흔들림은 세지 않음)
  let hi=y[0],lo=y[0],d=0,n=0;for(const v of y){if(d>=0){if(v>hi)hi=v;else if(hi-v>e){if(d)n++;d=-1;lo=v}}if(d<=0){if(v<lo)lo=v;else if(v-lo>e){if(d)n++;d=1;hi=v}}}return n;
}
function poly(p,F,m,g){                     // 최소제곱: y = 상수 + Σ kᵢ·Fᵢ(u), u는 −1~1
  const n=F.length,A=Array.from({length:n+1},()=>Array(n+2).fill(0));
  for(const q of p){const u=(q[0]-m)/g,w=[1,...F.map(f=>f(u))];for(let i=0;i<=n;i++){for(let j=0;j<=n;j++)A[i][j]+=w[i]*w[j];A[i][n+1]+=w[i]*q[1]}}
  for(let i=0;i<=n;i++){let r=i;for(let j=i+1;j<=n;j++)if(Math.abs(A[j][i])>Math.abs(A[r][i]))r=j;[A[i],A[r]]=[A[r],A[i]];if(Math.abs(A[i][i])<1e-9)return null;for(let j=0;j<=n;j++)if(j!=i){const f=A[j][i]/A[i][i];for(let l=i;l<=n+1;l++)A[j][l]-=f*A[i][l]}}
  const k=A.map((r,i)=>r[n+1]/r[i]);return x=>{const u=(x-m)/g;return F.reduce((t,f,i)=>t+k[i+1]*f(u),k[0])};
}
function centre(k){if(k.k=='ell')return[k.x,k.y];const X=k.p.map(q=>q[0]),Y=k.p.map(q=>q[1]);return[(Math.min(...X)+Math.max(...X))/2,(Math.min(...Y)+Math.max(...Y))/2]}
function stretch(k,from,to){                  // 멈춘 뒤 끌기
  if(k.k=='line')return{...k,p:[k.p[0],level(k.p[0],to)]};
  const c=centre(k),u=[from[0]-c[0],from[1]-c[1]],v=[to[0]-c[0],to[1]-c[1]],z=Math.hypot(...v)/(Math.hypot(...u)||1);
  let r=Math.atan2(v[1],v[0])-Math.atan2(u[1],u[0]);r=Math.atan2(Math.sin(r),Math.cos(r));if(Math.abs(r)<.1||k.k=='curve'||k.k=='ell'&&k.rx==k.ry)r=0;
  const C=Math.cos(r)*z,Z=Math.sin(r)*z;
  return k.k=='ell'?{...k,rx:k.rx*z,ry:k.ry*z,r:k.r+r}:{...k,p:k.p.map(q=>{const x=q[0]-c[0],y=q[1]-c[1];return[c[0]+x*C-y*Z,c[1]+x*Z+y*C]})};
}


/* 조절점 */
const mixp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const SC=new WeakMap();
function belly(p){                          // 한쪽으로만 휜 곡선은 가장 많이 휜 곳, 아니면 가운데
  const n=p.length,a=p[0],b=p[n-1],l=dist(a,b)||1,e=p.map(q=>((b[0]-a[0])*(q[1]-a[1])-(q[0]-a[0])*(b[1]-a[1]))/l),hi=Math.max(...e),lo=Math.min(...e);if(Math.min(hi,-lo)>.15*Math.max(hi,-lo))return(n-1)>>1;
  return Math.max(Math.round(n*.12),Math.min(Math.round(n*.88),e.indexOf(hi>-lo?hi:lo)));
}
/* 휘는 방향이 바뀌는 곳(변곡점)의 번호들. 접선의 방향이 돌다가 되돌아오는 곳을 찾는다. 작은 흔들림은 세지 않는다 */
function flips(p){
  const n=p.length,w=Math.max(2,Math.round(n/24)),T=[];let b=0;
  for(let i=w;i<n-w;i++){let a=Math.atan2(p[i+w][1]-p[i-w][1],p[i+w][0]-p[i-w][0]);if(T.length)a=b+Math.atan2(Math.sin(a-b),Math.cos(a-b));T.push(a);b=a}
  const e=.13,o=[];let hi=0,lo=0,d=0;for(let i=1;i<T.length;i++){if(d>=0){if(T[i]>T[hi])hi=i;else if(T[hi]-T[i]>e){if(d)o.push(hi+w);d=-1;lo=i}}if(d<=0){if(T[i]<T[lo])lo=i;else if(T[i]-T[lo]>e){if(d)o.push(lo+w);d=1;hi=i}}}
  return{o,a:T[0],z:T[T.length-1]};
}
/* 조절점: 양 끝과, 휘는 곳마다 하나(봉우리·골이 있으면 그 점, 없으면 가장 불룩한 점) → {i:[번호], e:가운데가 모두 봉우리인지, pk:[봉우리인지]} */
function stops(p){
  if(SC.has(p))return SC.get(p);
  const n=p.length,X=p.map(q=>q[0]),Y=p.map(q=>q[1]),D=Math.hypot(Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y)),a=[];let back=0,hi=0,lo=0,d=0;
  for(let i=1;i<n;i++)back+=Math.max(0,(X[i-1]-X[i])*Math.sign(X[n-1]-X[0]||1));
  if(back<.04*D)for(let i=1;i<n;i++){if(d>=0){if(Y[i]>Y[hi])hi=i;else if(Y[hi]-Y[i]>.006*D){if(d)a.push(hi);d=-1;lo=i}}if(d<=0){if(Y[i]<Y[lo])lo=i;else if(Y[i]-Y[lo]>.006*D){if(d)a.push(lo);d=1;hi=i}}}
  let r=null;if(n>=24&&a.length<7){const f=flips(p),J=[0,...f.o,n-1],flat=t=>Math.abs(Math.sin(t))<.2,M=new Map(a.filter(i=>a.length==1||i>n*.05&&i<n*.95).map(i=>[i,true]));
    if(f.o.length&&f.o.length<6)for(let j=1;j<J.length;j++){const l=J[j-1],e=J[j];if(a.some(i=>i>=l&&i<=e))continue;if(a.length&&(j==1&&flat(f.a)||j==J.length-1&&flat(f.z)))continue;   // 끝이 눕는 곳은 봉우리만으로 모양이 정해진다
      const i=l+belly(p.slice(l,e+1));if([0,n-1,...M.keys()].every(v=>Math.abs(v-i)>n*.1))M.set(i,false)}
    const I=[...M.keys()].sort((x,y)=>x-y);if(I.length)r={i:[0,...I,n-1],e:I.every(i=>M.get(i)),pk:[false,...I.map(i=>M.get(i)),false]}}
  r=r||(a.length&&a.length<7?{i:[0,...a,n-1],e:true,pk:[false,...a.map(()=>true),false]}:{i:[0,belly(p),n-1],e:false,pk:[false,false,false]});SC.set(p,r);return r;
}
/* 조절점 n만 1만큼, 나머지 조절점은 0만큼 움직일 때 사이 점들의 몫. 매끈한 곡선 하나로 이어 모서리가 생기지 않는다 */
function share(T,n){
  const m=T.length;if(m==4)return t=>T.reduce((v,x,j)=>j==n?v:v*(t-x)/(T[n]-x),1);   // 세 번 꺾이지 않는 곡선은 3차식 그대로 → S자 모양이 유지된다
  const y=T.map((_,j)=>j==n?1:0),M=Array(m).fill(0),c=Array(m).fill(0),d=Array(m).fill(0);
  for(let i=1;i<m-1;i++){const h=T[i]-T[i-1],g=T[i+1]-T[i],b=2*(h+g)-h*c[i-1];c[i]=g/b;d[i]=(6*((y[i+1]-y[i])/g-(y[i]-y[i-1])/h)-h*d[i-1])/b}
  for(let i=m-2;i>0;i--)M[i]=d[i]-c[i]*M[i+1];
  return t=>{let i=0;while(i<m-2&&t>T[i+1])i++;const h=T[i+1]-T[i],a=(T[i+1]-t)/h,b=1-a;return a*y[i]+b*y[i+1]+((a**3-a)*M[i]+(b**3-b)*M[i+1])*h*h/6};
}
function knobs(k){
  if(k.k=='ell'){const C=Math.cos(k.r),Z=Math.sin(k.r);return[[k.rx,0],[0,k.ry],[-k.rx,0],[0,-k.ry]].map(([x,y])=>[k.x+x*C-y*Z,k.y+x*Z+y*C])}
  if(k.k=='line')return[k.p[0],k.p[1]];       // 직선은 양 끝만(가운데를 끌어 곡선이 되지 않게)
  if(k.k=='curve')return stops(k.p).i.map(i=>k.p[i]);return k.p;
}
/* 규격 도형: 원·정사각형·직사각형·마름모·평행사변형·사다리꼴·직각삼각형. 조절점을 끌어도 갈래는 그대로이고 크기와 가로세로 비율만 바뀐다.
   규격이 아닌 도형은 끈 점 하나만 움직인다. 한 번 끌면 갈래를 k.f에 적어 둔다(1은 규격 아님) → 끌다가 우연히 정사각형이 되어도 직사각형은 직사각형이다 */
function stdForm(k){
  if(k.k=='line')return null;if(k.f)return typeof k.f=='string'&&k.f!='ell'?k.f:null;if(k.k=='ell')return Math.abs(k.rx-k.ry)<1e-6?'circle':null;
  const p=k.p,n=p.length;if(k.k!='poly'||!k.z||n<3||n>4)return null;
  const l=p.map((q,i)=>dist(q,p[(i+1)%n]));if(l.some(v=>!(v>1e-6)))return null;
  const E=p.map((q,i)=>[(p[(i+1)%n][0]-q[0])/l[i],(p[(i+1)%n][1]-q[1])/l[i]]),dot=(i,j)=>E[i][0]*E[j][0]+E[i][1]*E[j][1],par=(i,j)=>dot(i,j)<0&&Math.abs(E[i][0]*E[j][1]-E[i][1]*E[j][0])<.003;
  if(n==3)return[0,1,2].some(i=>Math.abs(dot(i,(i+2)%3))<.003)?'right':null;
  const a=par(0,2),b=par(1,3),same=Math.abs(l[0]-l[1])<1e-5*(l[0]+l[1]);
  return a&&b?Math.abs(dot(0,1))<.009?same?'square':'rect':same?'rhom':'para':a||b?'trap':null;
}
function reform(k,n,q,F){                    // 규격 도형의 n번째 조절점을 q로: 맞은편은 제자리
  const LO=4,least=(v,d)=>{const m=Math.min(LO,Math.abs(d));return Math.abs(v)<m?(v||d)<0?-m:m:v};   // 납작하게 사라지지 않게
  if(F=='circle'){const r=Math.max(LO,dist(q,[k.x,k.y]));return{...k,rx:r,ry:r}}
  const p=k.p,N=p.length,dir=(a,b)=>{const l=dist(a,b);return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
  if(F=='square'||F=='rhom'){                // 대각선 방향으로만 움직인다
    const o=p[(n+2)%4],u=dir(o,p[n]),L=dist(o,p[n]),s=least((q[0]-o[0])*u[0]+(q[1]-o[1])*u[1],L);
    const lying=p.some((a,i)=>{const d=incl(a,p[(i+1)%4]);return d===0||d===90});
    if(F=='square'||lying)return{...k,p:p.map(v=>[o[0]+(v[0]-o[0])*s/L,o[1]+(v[1]-o[1])*s/L])};
    const c=mixp(o,p[n],.5),d=[o[0]+u[0]*s/2-c[0],o[1]+u[1]*s/2-c[1]];   // 세워진 마름모: 끈 대각선만 길어지고 다른 대각선은 그대로
    return{...k,p:p.map((v,i)=>i==n?[o[0]+u[0]*s,o[1]+u[1]*s]:i==(n+2)%4?v:[v[0]+d[0],v[1]+d[1]])};
  }
  let u,v;                                   // 재는 두 방향: 변의 방향이 바뀌지 않게
  if(F=='right'){const i=[0,1,2].find(i=>{const a=dir(p[i],p[(i+1)%3]),b=dir(p[i],p[(i+2)%3]);return Math.abs(a[0]*b[0]+a[1]*b[1])<.003});u=dir(p[i],p[(i+1)%3]);v=dir(p[i],p[(i+2)%3])}
  else if(F=='trap'){const x=(a,b)=>Math.abs(a[0]*b[1]-a[1]*b[0]),a=dir(p[0],p[1]),b=dir(p[1],p[2]);u=x(a,dir(p[3],p[2]))<x(b,dir(p[0],p[3]))?a:b;v=[-u[1],u[0]]}   // 더 나란한 쪽이 밑변
  else{u=dir(p[0],p[1]);v=dir(p[1],p[2])}
  const z=u[0]*v[1]-u[1]*v[0],to=a=>{const x=a[0]-p[0][0],y=a[1]-p[0][1];return[(x*v[1]-y*v[0])/z,(u[0]*y-u[1]*x)/z]},A=p.map(to),Q=to(q);
  const f=[0,1].map(j=>{const X=A.map(a=>a[j]),lo=Math.min(...X),hi=Math.max(...X),x=A[n][j],c=hi-x>x-lo?hi:lo;return[c,least(Q[j]-c,x-c)/(x-c)]});   // 먼 쪽 가장자리는 제자리
  return{...k,p:A.map(a=>{const[x,y]=a.map((t,j)=>f[j][0]+(t-f[j][0])*f[j][1]);return[p[0][0]+u[0]*x+v[0]*y,p[0][1]+u[1]*x+v[1]*y]})};
}
/* a를 지나고 방향이 (x, y)인 직선 위에서 q에 가장 가까운 점 */
const onSlope=(a,q,x,y)=>{const l=x*x+y*y||1,t=((q[0]-a[0])*x+(q[1]-a[1])*y)/l;return[a[0]+x*t,a[1]+y*t]};
/* 적어 넣은 기울기(2, -1/2, 0.5, √3, 2√3/3) → 수. 알아볼 수 없으면 null */
function slopeOf(s){
  s=String(s??'').replace(/\s/g,'').replace(/[−–—－]/g,'-').replace(/루트/g,'√').replace(/[／÷]/g,'/');const m=/^([+-]?)([^/+-]+)(?:\/([^/+-]+))?$/.exec(s);if(!m)return null;
  const one=t=>{const r=/^(\d+(?:\.\d+)?|\.\d+)?(?:√(\d+(?:\.\d+)?))?$/.exec(t);return r&&t?+(r[1]??1)*Math.sqrt(+(r[2]??1)):NaN},v=(m[1]=='-'?-1:1)*one(m[2])/(m[3]?one(m[3]):1);return Number.isFinite(v)&&Math.abs(v)<1e4?v+0:null;
}
function turnKnob(k,n,q){                   // n번째 조절점을 q로
  const F=stdForm(k);if(F)return{...reform(k,n,q,F),f:F};
  if(k.k=='ell'){const x=(q[0]-k.x)*Math.cos(k.r)+(q[1]-k.y)*Math.sin(k.r),y=-(q[0]-k.x)*Math.sin(k.r)+(q[1]-k.y)*Math.cos(k.r);return n%2?{...k,ry:Math.max(3,Math.abs(y))}:{...k,rx:Math.max(3,Math.abs(x))}}
  if(k.k=='line'){
    const o=k.p[n?0:1],e=k.f=='sl'?onSlope(o,q,k.p[1][0]-k.p[0][0],k.p[1][1]-k.p[0][1]):level(o,q);return{...k,p:n?[o,e]:[e,o]};   // 기울기를 정해 그은 선은 길이만 바뀐다
  }
  if(k.k!='curve')return{...k,f:1,p:k.p.map((v,i)=>i==n?q:v)};
  const{i:I,e}=stops(k.p),O=I.map(i=>k.p[i]);if(I.length==3&&n==1&&off(q,O[0],O[2])<9/V.s)return{k:'line',p:[O[0],O[2]]};   // 직선에 가까워지면 탁 멈춘다
  const Q=O.map((v,i)=>i==n?q:v);
  if(e){                                     // 봉우리와 골 사이는 모양 그대로 늘이고 줄인다 → 곡선이 뭉개지지 않는다
    const go=(v,a,b,c,d)=>Math.abs(b-a)<1e-3?c:c+(v-a)*(d-c)/(b-a);let j=0;
    return{...k,p:k.p.map((v,i)=>{while(j<I.length-2&&i>I[j+1])j++;const A=O[j],B=O[j+1],C=Q[j],D=Q[j+1],t=(i-I[j])/(I[j+1]-I[j]);return[Math.abs(B[0]-A[0])<1e-3?C[0]+(D[0]-C[0])*t:go(v[0],A[0],B[0],C[0],D[0]),Math.abs(B[1]-A[1])<1e-3?C[1]+(D[1]-C[1])*t:go(v[1],A[1],B[1],C[1],D[1])]})};
  }
  if(I.length>3){const N=k.p.length-1,f=share(I.map(i=>i/N),n),x=q[0]-O[n][0],y=q[1]-O[n][1];return{...k,p:k.p.map((v,i)=>{const w=f(i/N);return[v[0]+x*w,v[1]+y*w]})}}   // 여러 번 휘는 곡선
  const N=k.p.length-1,m=I[1]/N,dx=q[0]-O[n][0],dy=q[1]-O[n][1];   // 한 방향으로 휜 곡선: 가운데는 휨만, 끝은 끝만
  return{...k,p:k.p.map((v,i)=>{const t=i/N,w=n==1?1-((t-m)/(t<m?m:1-m))**2:n?t:1-t;return[v[0]+dx*w,v[1]+dy*w]})};
}
