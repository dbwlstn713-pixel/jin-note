"use strict";
/* 획·도형·사진·글상자를 그리고, 옮기고, 지우는 계산. 좌표는 페이지 기준(너비 1000) */
const plain=s=>s.t=='hi'||s.y=='dash'||s.y=='dot'||s.y=='mark';
const TAU=Math.PI*2,isObj=t=>t.t=='img'||t.t=='txt'||t.t=='note';
function seg(c,p,i){const a=p[i-2]||p[i-1],b=p[i-1],d=p[i];c.lineWidth=(b[2]+d[2])/2;c.beginPath();c.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);c.quadraticCurveTo(b[0],b[1],(b[0]+d[0])/2,(b[1]+d[1])/2);c.stroke()}
function ends(c,p){const a=p[p.length-2]||p[0],b=p[p.length-1];c.lineWidth=b[2];c.beginPath();c.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);c.lineTo(b[0]+.01,b[1]);c.stroke()}
function pathOf(c,p){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.quadraticCurveTo(p[i-1][0],p[i-1][1],(p[i-1][0]+p[i][0])/2,(p[i-1][1]+p[i][1])/2);const e=p[p.length-1];c.lineTo(e[0]+.01,e[1])}
function outline(c,k){c.beginPath();if(k.k=='ell')c.ellipse(k.x,k.y,k.rx,k.ry,k.r,0,TAU);else{k.p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(k.z)c.closePath()}}
const alphaOf=s=>s.t=='hi'?.34:s.y=='mark'?.62:1;
const dashOf=s=>s.y=='dash'?[s.w*3.2,s.w*2.6]:s.y=='dot'?[.01,s.w*2.2]:[];
let grain;
function pencil(c,col){                     // 연필 결: 작은 무늬를 색으로 칠해 쓴다
  grain=grain||{};if(!grain[col]){const g=document.createElement('canvas');g.width=g.height=64;const x=g.getContext('2d');x.fillStyle=col;let r=7;for(let i=0;i<4096;i++){r=(r*1103515245+12345)&0x7fffffff;x.globalAlpha=(r>>8)%100<74?.5+((r>>16)%50)/100:.08;x.fillRect(i%64,i>>6,1,1)}grain[col]=g}
  const p=c.createPattern(grain[col],'repeat');p.setTransform?.(new DOMMatrix().scale(.55));return p;
}
function heads(c,s){                         // 화살표 머리
  const p=s.k.p,h=Math.max(12,s.w*4.5),one=(a,b)=>{const r=Math.atan2(b[1]-a[1],b[0]-a[0]);c.beginPath();for(const d of[-.45,.45]){c.moveTo(b[0],b[1]);c.lineTo(b[0]-h*Math.cos(r+d),b[1]-h*Math.sin(r+d))}c.stroke()},n=p.length-1;
  c.setLineDash([]);one(p[Math.max(0,n-3)],p[n]);if(s.ar==2)one(p[Math.min(n,3)],p[0]);
}
const TAPE=['#f6d28b','#f2a9b4','#a9cdf0','#b7dcae'];
function draw(c,s,env){
  c.save();c.lineCap=c.lineJoin='round';
  if(isObj(s))drawObj(c,s,env);
  else if(s.t=='tape'){
    const[a,b]=s.p,l=Math.hypot(b[0]-a[0],b[1]-a[1]);c.translate(a[0],a[1]);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
    c.globalAlpha=s.open?.22:1;c.fillStyle=s.c;c.fillRect(0,-s.w/2,l,s.w);c.fillStyle='#ffffff66';c.beginPath();c.rect(0,-s.w/2,l,s.w);c.clip();
    const g=s.w/2.4;if(s.pt==1)for(let x=-s.w;x<l;x+=g*1.6){c.beginPath();c.moveTo(x,s.w/2);c.lineTo(x+g*.7,s.w/2);c.lineTo(x+g*.7+s.w,-s.w/2);c.lineTo(x+s.w,-s.w/2);c.fill()}
    if(s.pt==2)for(let x=g/2,n=0;x<l;x+=g,n++)for(let y=-s.w/2+g/2;y<s.w/2;y+=g){c.beginPath();c.arc(x,y,g*.2,0,TAU);c.fill()}
    if(s.pt==3)for(let x=0,n=0;x<l;x+=g,n++)for(let y=-s.w/2,m=0;y<s.w/2;y+=g,m++)if((n+m)%2)c.fillRect(x,y,g,g);
  }else{
    c.strokeStyle=s.y=='penc'||s.y=='cray'?pencil(c,s.c):s.c;
    c.globalAlpha=alphaOf(s);if(s.t=='hi'){c.globalCompositeOperation='multiply';if(s.y=='flat')c.lineCap='butt'}
    if(s.k){
      if(s.fl){outline(c,s.k);c.save();c.globalAlpha=s.fa||.25;c.fillStyle=s.fl;c.fill();c.restore()}
      c.lineWidth=s.w;c.setLineDash(dashOf(s));outline(c,s.k);c.stroke();if(s.ar&&s.k.p)heads(c,s);
    }else if(plain(s)){c.lineWidth=s.w;c.setLineDash(dashOf(s));pathOf(c,s.p);c.stroke()}
    else{for(let i=1;i<s.p.length;i++)seg(c,s.p,i);ends(c,s.p)}
  }
  c.restore();
}
const FONTS={gothic:'"Apple SD Gothic Neo","Malgun Gothic",sans-serif',myeongjo:'"AppleMyungjo","Nanum Myeongjo","Batang",serif',hand:'"Nanum Pen Script","Bradley Hand",cursive'};
const fontOf=s=>`${s.i?'italic ':''}${s.b?'700':'400'} ${s.s}px ${FONTS[s.f]||FONTS.gothic}`;
function lines(c,s){                          // 글상자 줄 나눔
  c.font=fontOf(s);const o=[],W=s.w-16;
  for(const para of String(s.x||'').split('\n')){let l='';for(const ch of para){if(c.measureText(l+ch).width>W&&l){const k=l.lastIndexOf(' ');if(k>0&&ch!=' '){o.push(l.slice(0,k));l=l.slice(k+1)+ch}else{o.push(l);l=ch==' '?'':ch}}else l+=ch}o.push(l)}
  return o;
}
const meas=document.createElement('canvas').getContext('2d'),textH=s=>lines(meas,s).length*s.s*(s.ls||1.4)+16;
function drawObj(c,s,env){
  c.translate(s.cx,s.cy);c.rotate(s.r||0);if(s.fx)c.scale(-1,1);const w=s.w,h=s.h;
  if(s.t=='img'){
    const im=env&&env.img(s.f);if(!im){c.fillStyle='#e8e6ef';c.fillRect(-w/2,-h/2,w,h);return}
    const[l,t,r,b]=s.cr||[0,0,1,1];if(s.rd){c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,18):c.rect(-w/2,-h/2,w,h);c.clip()}
    c.drawImage(im,l*im.width,t*im.height,(r-l)*im.width,(b-t)*im.height,-w/2,-h/2,w,h);
  }else if(s.t=='note'){
    c.fillStyle='#0000001f';c.fillRect(-w/2+3,-h/2+5,w,h);c.fillStyle=s.c;c.fillRect(-w/2,-h/2,w,h);rules(c,s.pp||0,26,-w/2,-h/2,w,h,'#0002');
  }else{
    if(s.bg){c.fillStyle=s.bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,10):c.rect(-w/2,-h/2,w,h);c.fill()}
    c.fillStyle=s.c;c.textBaseline='alphabetic';const L=lines(c,s),g=s.s*(s.ls||1.4);
    L.forEach((l,i)=>{const m=c.measureText(l).width,x=-w/2+8+(s.al=='c'?(w-16-m)/2:s.al=='r'?w-16-m:0),y=-h/2+8+g*i+g*.5+s.s*.36,done=l.startsWith('☑');c.globalAlpha=done?.45:1;c.fillText(l,x,y);if(s.u||done)c.fillRect(x,y+(done?-s.s*.3:s.s*.14),m,Math.max(1,s.s*.055))});
  }
}
function rules(c,k,g,x,y,w,h,col){             // 0 무지 1 줄 2 모눈 3 점
  if(!k)return;c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=1;c.beginPath();
  if(k==3){for(let b=y+g;b<y+h;b+=g)for(let a=x+g;a<x+w;a+=g){c.moveTo(a+1.3,b);c.arc(a,b,1.3,0,TAU)}c.fill()}
  else{for(let b=y+g;b<y+h;b+=g){c.moveTo(x,b);c.lineTo(x+w,b)}if(k==2)for(let a=x+g;a<x+w;a+=g){c.moveTo(a,y);c.lineTo(a,y+h)}c.stroke()}c.restore();
}
/* 모양의 점들·테두리 */
function trace(s){
  if(s.t=='tape')return s.p;
  if(isObj(s)){const C=Math.cos(s.r||0),Z=Math.sin(s.r||0),q=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[s.cx+a*s.w/2*C-b*s.h/2*Z,s.cy+a*s.w/2*Z+b*s.h/2*C]);return q}
  if(!s.k)return s.p;if(s.k.k!='ell')return s.k.z?[...s.k.p,s.k.p[0]]:s.k.p;
  const k=s.k,o=[];for(let i=0;i<=48;i++){const t=i*Math.PI/24,x=k.rx*Math.cos(t),y=k.ry*Math.sin(t);o.push([k.x+x*Math.cos(k.r)-y*Math.sin(k.r),k.y+x*Math.sin(k.r)+y*Math.cos(k.r)])}return o;
}
const BB=new WeakMap();
function bbox(s){let b=BB.get(s);if(!b){b=[1e9,1e9,-1e9,-1e9];for(const q of trace(s)){if(q[0]<b[0])b[0]=q[0];if(q[1]<b[1])b[1]=q[1];if(q[0]>b[2])b[2]=q[0];if(q[1]>b[3])b[3]=q[1]}const m=isObj(s)?0:s.w/2+(s.ar?s.w*4+10:1);b=[b[0]-m,b[1]-m,b[2]+m,b[3]+m];BB.set(s,b)}return b}
const unite=L=>L.reduce((a,s)=>{const b=bbox(s);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]},[1e9,1e9,-1e9,-1e9]);
const meet=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
function inside(q,P){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>q[1]!=b[1]>q[1]&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
const over=(s,q,r)=>{if((isObj(s)||s.k&&s.k.z&&s.fl)&&inside(q,trace(s)))return true;const p=trace(s),d=r+(isObj(s)?0:s.w/2);if(p.length==1)return dist(p[0],q)<d;for(let i=1;i<p.length;i++)if(near(q,p[i-1],p[i])<d)return true;return false};
/* 옮기기: M=[a,b,c,d,e,f] (회전·같은 비율 크기·뒤집기) */
const at=(M,q)=>[M[0]*q[0]+M[2]*q[1]+M[4],M[1]*q[0]+M[3]*q[1]+M[5]];
const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
const around=(c,z,r,fx=1,fy=1)=>{const C=Math.cos(r)*z,Z=Math.sin(r)*z;return mul([1,0,0,1,c[0],c[1]],mul([C*fx,Z*fx,-Z*fy,C*fy,0,0],[1,0,0,1,-c[0],-c[1]]))};
function xf(s,M){
  const z=Math.hypot(M[0],M[1]),neg=M[0]*M[3]-M[1]*M[2]<0,turn=r=>{const v=[Math.cos(r),Math.sin(r)];return Math.atan2(M[1]*v[0]+M[3]*v[1],M[0]*v[0]+M[2]*v[1])};
  if(isObj(s)){const c=at(M,[s.cx,s.cy]),o={...s,cx:c[0],cy:c[1],w:s.w*z,h:s.h*z};if(s.t=='txt'){o.s=s.s*z;o.r=neg?s.r||0:turn(s.r||0)}else{o.r=turn(s.r||0)+(neg?Math.PI:0);if(neg)o.fx=!s.fx}if(Math.abs(Math.sin(o.r))<1e-6&&Math.cos(o.r)>0)o.r=0;return o}
  const mp=q=>{const a=at(M,q);return q.length>2?[a[0],a[1],q[2]*z]:a};
  if(!s.k)return{...s,w:s.w*z,p:s.p.map(mp)};
  const k=s.k;if(k.k=='ell'){const c=at(M,[k.x,k.y]);return{...s,w:s.w*z,k:{...k,x:c[0],y:c[1],rx:k.rx*z,ry:k.ry*z,r:turn(k.r)}}}
  return{...s,w:s.w*z,k:{...k,p:k.p.map(mp)}};
}
/* 부분 지우개: 원 안에 든 점을 빼고 남은 토막들로 나눈다 */
function cut(s,a,b,r){
  let p=s.k?trace(s).map(q=>[q[0],q[1],s.w]):s.p;const d=r+s.w*.2;
  const f=[p[0]],st=Math.max(.35,Math.min(1.5,d*.6));for(let i=1;i<p.length;i++){const u=p[i-1],v=p[i],l=dist(u,v);if(Math.min(near(u,a,b),near(v,a,b))>d+l){f.push(v);continue}const n=Math.min(400,Math.ceil(l/st));for(let j=1;j<=n;j++)f.push([u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n,(u[2]??s.w)+((v[2]??s.w)-(u[2]??s.w))*j/n])}
  const o=[];let g=[];for(const q of f){if(near(q,a,b)<d){if(g.length>1)o.push(g);g=[]}else g.push(q)}if(g.length>1)o.push(g);
  const{k,ar,fl,fa,...rest}=s;return o.map(p=>({...rest,p}));
}
/* 손떨림 보정: 앞뒤 H 길이 안의 점들에 2차 곡선을 맞춰 그 위로 옮긴다(굽은 곳이 줄어들지 않음). 모서리는 경계로 삼아 둥글게 만들지 않는다.
   A 받은 점[x,y,굵기], D 처음부터 잰 길이, k부터 끝까지 계산. 길이가 steadyLag 만큼 지난 점은 더 바뀌지 않는다 */
const steadyLag=H=>H*2.6;
function steady(A,D,k,H){
  const n=A.length,o=[];if(!H||n<4)return A.slice(k).map(q=>q.slice());
  const c=H*.8,ang=(i,c)=>{let l=i,r=i;while(l>0&&D[i]-D[l]<c)l--;while(r<n-1&&D[r]-D[i]<c)r++;if(D[i]-D[l]<c*.6||D[r]-D[i]<c*.6)return 0;const a=A[l],b=A[i],d=A[r],u=b[0]-a[0],v=b[1]-a[1],x=d[0]-b[0],y=d[1]-b[1];return Math.abs(Math.atan2(u*y-v*x,u*x+v*y))};
  let s=k;while(s>0&&D[k]-D[s]<=H+2*c)s--;const G=[];for(let i=s;i<n;i++)G.push(i&&i<n-1&&ang(i,c)>1.1&&ang(i,c/2)>.95?ang(i,c):0);
  const cut=i=>{const g=G[i-s];if(!g)return false;for(let j=i-1;j>=s&&D[i]-D[j]<=c;j--)if(G[j-s]>=g)return false;for(let j=i+1;j<n&&D[j]-D[i]<=c;j++)if(G[j-s]>g)return false;return true},C=[];for(let i=s;i<n;i++)C.push(cut(i));
  for(let i=k;i<n;i++){
    if(C[i-s]){o.push(A[i].slice());continue}const h=H*Math.max(.38,Math.min(1,1.35-.75*ang(i,H/2)));   // 작게 굽은 곳(작은 동그라미)은 약하게
    let l=i,r=i;while(l>s&&D[i]-D[l-1]<h&&!C[l-s])l--;while(r<n-1&&D[r+1]-D[i]<h&&!C[r-s])r++;
    if(r-l<3){o.push(A[i].slice());continue}
    let m0=0,m1=0,m2=0,m3=0,m4=0,x0=0,x1=0,x2=0,y0=0,y1=0,y2=0,w=0;
    for(let j=l;j<=r;j++){const t=(D[j]-D[i])/h,g=(1-t*t)**2,a=A[j],u=g*t,v=u*t;m0+=g;m1+=u;m2+=v;m3+=v*t;m4+=v*t*t;x0+=g*a[0];x1+=u*a[0];x2+=v*a[0];y0+=g*a[1];y1+=u*a[1];y2+=v*a[1];w+=g*a[2]}
    m4+=m0*.004;const a=m2*m4-m3*m3,b=m2*m3-m1*m4,d=m1*m3-m2*m2,z=m0*a+m1*b+m2*d;
    if(Math.abs(z)<1e-9){o.push(A[i].slice());continue}o.push([(a*x0+b*x1+d*x2)/z,(a*y0+b*y1+d*y2)/z,w/m0]);
  }
  return o;
}
