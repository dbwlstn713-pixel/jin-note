"use strict";
/* 종이 서식·표지. 페이지 paper: {k 서식, sp 간격mm, c 색, mm 종이 너비, cv 표지, t 제목} */
const PSIZE={std:['표준(아이패드 비율)',158,210],a7:['A7',74,105],a6:['A6',105,148],a5:['A5',148,210],a4:['A4',210,297],a3:['A3',297,420],letter:['레터',215.9,279.4],tab:['타블로이드',279.4,431.8]};
const PCOL=[['#ffffff','흰색'],['#fdf6df','노란 종이'],['#eef4fb','하늘'],['#f2f2f2','연회색'],['#1c1c1c','어두운 종이']];
/* 기본 서식: 번호, 이름, 기본 간격 */
const FORMS=[[0,'무지'],[3,'점',5],[2,'모눈',5],[1,'좁은 줄',7],[11,'넓은 줄',10],[4,'코넬',8],[5,'리갈(여백선)',8],[6,'2단',0],[7,'3단',0],[9,'할 일 목록',9],[10,'주간 계획',0]];
const COVERS=[['#111111','#d9261c'],['#ffffff','#111111'],['#f2f2f2','#d9261c'],['#d9261c','#ffffff'],['#2a2a2a','#cfcfcf'],['#ffffff','#d9261c'],['#8a8a8a','#ffffff'],['#111111','#ffffff']];
const pmm=p=>p.paper?.mm||p.mm||(p.h<1000?297:210);
function sheet(c,p){
  const a=p.paper||{},h=p.h,u=1000/pmm(p),dark=a.c=='#2b2940'||a.c=='#1c1c1c',ln=a.b?(dark?'#bbbbbb':'#8a8a8a'):dark?'#555555':'#cccccc',ac=dark?'#999999':'#999999';
  if(a.k==8)return cover(c,p);c.fillStyle=a.c||'#fff';c.fillRect(0,0,1000,h);const g=a.sp?a.sp*u:a.g||38;
  const L=(x,y,X,Y,w=1,col=ln)=>{c.strokeStyle=col;c.lineWidth=a.b?w+5:w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()},T=(s,x,y,z=20)=>{c.fillStyle=dark?'#cccccc':'#777777';c.font=`600 ${z}px ${FONTS.gothic}`;c.fillText(s,x,y)};c.save();if(a.b){const o=a.k,X=(y0,y1,v)=>{for(let y=y0;y<y1;y+=g)L(0,y,1000,y,2);if(v)for(let x=g;x<1000;x+=g)L(x,0,x,h,2)};if(o==1||o==11)X(g*2,h);if(o==2)X(g,h,1);if(o==3){c.fillStyle=ln;for(let y=g;y<h;y+=g)for(let x=g;x<1000;x+=g)c.fillRect(x-7,y-7,14,14)}if(o==5)X(g*2,h);if(o==4)X(h*.09+g,h*.78)}
  if(a.k==1||a.k==11)rules(c,1,g,0,g*1.5,1000,h-g*1.5,ln);else if(a.k==2||a.k==3)rules(c,a.k,g,0,0,1000,h,ln);
  else if(a.k==4){const t=h*.09,b=h*.8;rules(c,1,g,0,t,1000,b-t,ln);L(0,t,1000,t,2.5,ac);L(280,t,280,b,2.5,ac);L(0,b,1000,b,2.5,ac);T('제목',40,t*.6);T('핵심',40,t+30);T('내용',310,t+30);T('요약',40,b+34)}
  else if(a.k==5){rules(c,1,g,0,g*1.5,1000,h-g*1.5,ln);L(150,0,150,h,2,'#e29aa0');L(157,0,157,h,2,'#e29aa0')}
  else if(a.k==6||a.k==7){const n=a.k-4;for(let i=1;i<n;i++)L(1000*i/n,60,1000*i/n,h-60,1.5)}
  else if(a.k==9){T('할 일',70,90,34);L(70,112,930,112,3,ac);for(let y=112+g*1.2;y<h-60;y+=g){c.strokeStyle=ac;c.lineWidth=2;c.strokeRect(74,y-g*.58,g*.46,g*.46);L(74+g*.8,y,930,y)}}
  else if(a.k==10){const t=h*.08,r=(h-t-50)/(h>1000?4:2),n=h>1000?2:4;T('이번 주',50,t*.7,32);['월','화','수','목','금','토','일','메모'].forEach((d,i)=>{const w=920/n,x=40+i%n*w,y=t+Math.floor(i/n)*r;c.strokeStyle=ln;c.lineWidth=1.5;c.strokeRect(x,y,w,r);T(d,x+16,y+32,22)})}
  c.restore();
}
function cover(c,p){
  const a=p.paper,h=p.h,[b,f]=COVERS[a.cv||0],lite=parseInt(b.slice(3,5),16)>150;c.fillStyle=b;c.fillRect(0,0,1000,h);c.save();c.beginPath();c.rect(0,0,1000,h);c.clip();
  c.fillStyle=f;const m=h*.62;if((a.cv||0)%2){c.beginPath();c.arc(1000,h,h*.42,0,TAU);c.fill();c.globalAlpha=.35;c.beginPath();c.arc(1000,h,h*.6,0,TAU);c.fill()}
  else{c.lineWidth=46;c.strokeStyle=f;c.beginPath();for(let i=0;i<=80;i++){const u=i/40-1,y=m+h*.2*(u*u*u*2.2-u*1.5);i?c.lineTo(500+u*560,y):c.moveTo(500+u*560,y)}c.stroke();c.globalAlpha=.4;c.lineWidth=10;c.beginPath();c.moveTo(0,m);c.lineTo(1000,m);c.moveTo(500,h*.36);c.lineTo(500,h);c.stroke()}
  c.globalAlpha=1;c.fillStyle=lite?'#111':'#fff';let z=72,o;const t=String(a.t||'');do{c.font=`800 ${z}px ${FONTS.gothic}`;o=[''];for(const ch of t){if(c.measureText(o[o.length-1]+ch).width>800)o.push(ch.trim());else o[o.length-1]+=ch}z-=6}while(o.length>3&&z>34);o.slice(0,4).forEach((l,i)=>c.fillText(l,90,h*.16+i*(z+6)*1.25));c.restore();
}
const pageOf=(o,k)=>{const[,w,l]=PSIZE[o.size]||PSIZE.a4,W0=o.land?l:w,H0=o.land?w:l;return{h:Math.round(1000*H0/W0),paper:k=='cover'?{k:8,cv:o.cv,t:o.t,mm:W0}:{k:o.k,sp:o.sp,c:o.c,mm:W0}}};
/* 새 노트·종이 바꾸기 창 */
function sheetDlg(o,nu){
  o={size:'a4',land:false,c:'#ffffff',k:0,sp:5,cover:true,cv:0,...o};const top=nu?`<h2>새 노트</h2><div class="nn"><div class="pv"><canvas id="pc"></canvas><canvas id="pp"></canvas></div><div><label>이름<input id="nt" maxlength="80" value="${esc(o.t)}"></label><label>폴더<select id="nf"><option value="">폴더 없음</option>${FL.map(f=>`<option ${f==o.f?'selected':''}>${esc(f)}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" id="nc" ${o.cover?'checked':''}>표지 넣기</label></div></div><div id="cvw"><h3>표지</h3><div class="cvs">${COVERS.map((_,i)=>`<button type="button" data-cv="${i}" aria-label="표지 ${i+1}"><canvas width="120" height="160"></canvas></button>`).join('')}</div></div>`:`<h2>종이 바꾸기</h2>`;
  const p=dlg(`${top}<div class="two"><label>크기<select id="ns">${Object.entries(PSIZE).map(([k,v])=>`<option value="${k}" ${k==o.size?'selected':''}>${v[0]}</option>`).join('')}</select></label><label>방향<select id="nd"><option value="">세로</option><option value="1" ${o.land?'selected':''}>가로</option></select></label></div><h3>종이 색</h3><div class="pcs">${PCOL.map(([c,n])=>`<button type="button" data-pc="${c}" style="--c:${c}" aria-label="${n}"></button>`).join('')}</div><h3>서식</h3><div class="fms">${FORMS.map(([k,n])=>`<button type="button" data-fm="${k}"><canvas width="120" height="156"></canvas><small>${n}</small></button>`).join('')}</div><label id="spw">간격 <b id="spv"></b><input type="range" id="sp" min="3" max="15" step="0.5" aria-label="간격"></label>${nu?'':'<label class="ck"><input type="checkbox" name="all">이 노트의 빈 종이 모두에 적용</label>'}`,nu?'만들기':'바꾸기');
  const d=$('dlg');d.classList.add('wide');
  const mini=(c,pg,w)=>{if(w){c.width=w;c.height=Math.round(w*pg.h/1000)}const x=c.getContext('2d'),z=c.width/1000;x.setTransform(z,0,0,z,0,0);sheet(x,{...pg,h:Math.max(pg.h,c.height/z)})};
  const dr=()=>{
    for(const b of d.querySelectorAll('[data-fm]')){b.setAttribute('aria-pressed',+b.dataset.fm==o.k);const f=FORMS.find(f=>f[0]==+b.dataset.fm);mini(b.firstChild,{h:1300,paper:{k:f[0],sp:(f[2]||0)*(f[0]==2||f[0]==3?3.4:2.2),c:o.c,mm:210,b:1}})}
    for(const b of d.querySelectorAll('[data-pc]'))b.setAttribute('aria-pressed',b.dataset.pc==o.c);for(const b of d.querySelectorAll('[data-cv]')){b.setAttribute('aria-pressed',+b.dataset.cv==o.cv);mini(b.firstChild,{h:1333,paper:{k:8,cv:+b.dataset.cv,t:'',mm:210}})}
    const f=FORMS.find(f=>f[0]==o.k);$('spw').hidden=!f[2];$('sp').value=o.sp;$('spv').textContent=o.sp+' mm';if(nu){$('cvw').hidden=!o.cover;$('pc').hidden=!o.cover;mini($('pp'),pageOf(o),190);if(o.cover)mini($('pc'),pageOf(o,'cover'),190)}};
  d.onclick=e=>{const b=e.target.closest('[data-fm],[data-pc],[data-cv]');if(!b)return;if(b.dataset.fm){o.k=+b.dataset.fm;o.sp=FORMS.find(f=>f[0]==o.k)[2]||o.sp}if(b.dataset.pc)o.c=b.dataset.pc;if(b.dataset.cv)o.cv=+b.dataset.cv;dr()};
  $('ns').onchange=e=>{o.size=e.target.value;dr()};$('nd').onchange=e=>{o.land=!!e.target.value;dr()};$('sp').oninput=e=>{o.sp=+e.target.value;dr()};if(nu){$('nt').oninput=e=>{o.t=e.target.value;dr()};$('nc').onchange=e=>{o.cover=e.target.checked;dr()};$('nf').onchange=e=>o.f=e.target.value}dr();
  return p.then(v=>{d.classList.remove('wide');d.onclick=null;return v&&{...o,all:v.all}});
}
