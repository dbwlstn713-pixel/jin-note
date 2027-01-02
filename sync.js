"use strict";
/* 원드라이브 동기화: 앱 → 원드라이브. 필기가 든 PDF(보기용)와 필기 원본(다른 기기에서 이어 쓰기용)을 올린다 */
const OD={r:null,st:'off',busy:false,again:false,err:'',tok:null,
  key(){try{return localStorage.getItem('jin-od')}catch{return null}},
  async rec(){if(!this.r)this.r=await DB.get('kv','od')||{notes:{},files:{},fold:{},q:[],mode:'all'};return this.r},
  keep(){return DB.put('kv','od',this.r)},
  set(s,e=''){this.st=s;this.err=e;paintOd()}
};
const DATA='필기 원본(지우지 마세요)',GR=()=>self.GRAPH||'https://graph.microsoft.com/v1.0',nap=ms=>new Promise(r=>setTimeout(r,ms));
class OdErr extends Error{constructor(s,m){super(m||String(s));this.s=s}}
async function odToken(force){
  if(!force&&OD.tok&&OD.tok.exp>Date.now()+120000)return OD.tok.token;const k=OD.key();if(!k)throw new OdErr('link');
  const r=await fetch(LINK+'/token',{headers:{authorization:'Bearer '+k}}),j=await r.json().catch(()=>({}));if(!r.ok)throw new OdErr(j.error=='later'?'later':j.error=='login'?'login':'link');OD.tok=j;return j.token;
}
async function G(path,o={},n=0){
  const r=await fetch(path[0]=='/'?GR()+path:path,{...o,headers:{...(o.headers||{}),authorization:'Bearer '+await odToken()}});
  if(r.status==401&&!n){await odToken(true);return G(path,o,1)}if((r.status==429||r.status>=500)&&n<4){await nap(Math.min(30000,(+r.headers.get('retry-after')||2**n)*1000));return G(path,o,n+1)}
  if(!r.ok)throw new OdErr(r.status,(await r.json().catch(()=>({})))?.error?.code);return r.status==204?null:r.json();
}
const J=b=>({headers:{'content-type':'application/json'},body:JSON.stringify(b)}),eu=encodeURIComponent,item=i=>'/me/drive/items/'+i;
async function folder(parent,name){try{return(await G(parent+'/children',{method:'POST',...J({name,folder:{},'@microsoft.graph.conflictBehavior':'fail'})})).id}catch(e){if(e.s!=409)throw e;return(await G(`${parent}:/${eu(name)}`)).id}}
const ROOT='/me/drive/special/approot';
/* 노트를 여는 동안에는 백업을 하지 않는다: 돌던 것도 여기서 멈추고, 폴더 화면으로 나오면 이어서 한다 */
const held=()=>{if(N)throw new OdErr('hold')};
/* 올리기: id가 있으면 그 파일을 바꾸고, 없으면 새로 만든다(같은 이름이 있으면 번호를 붙임) */
async function put1(blob,{id,dir,name,et,over,now}){
  if(!now)held();
  const base=id?item(id):`${item(dir)}:/${eu(name)}:`,cb='@microsoft.graph.conflictBehavior';
  if(blob.size<=4*1048576)return G(base+'/content'+(id?'':`?${cb}=${over?'replace':'rename'}`),{method:'PUT',body:blob,headers:{'content-type':blob.type||'application/octet-stream',...(et?{'if-match':et}:{})}});
  const s=await G(base+'/createUploadSession',{method:'POST',headers:{'content-type':'application/json',...(et?{'if-match':et}:{})},body:JSON.stringify({item:id?{}:{[cb]:over?'replace':'rename'}})}),C=16*327680;
  for(let a=0;a<blob.size;){if(!now)held();const z=Math.min(blob.size,a+C);let r,n=0;for(;;){try{r=await fetch(s.uploadUrl,{method:'PUT',headers:{'content-range':`bytes ${a}-${z-1}/${blob.size}`},body:blob.slice(a,z)})}catch(e){if(++n>4)throw e;await nap(1000*2**n);continue}if(r.status<500&&r.status!=429)break;if(++n>4)break;await nap(1000*2**n)}if(!r.ok)throw new OdErr(r.status);if(r.status!=202)return r.json();a=z}
}
async function down(id){const m=await G((id[0]=='/'?id:item(id))+'?select=id,eTag,@microsoft.graph.downloadUrl'),r=await fetch(m['@microsoft.graph.downloadUrl']);if(!r.ok)throw new OdErr(r.status);return{b:await r.arrayBuffer(),et:m.eTag}}
/* 파일 하나: 이 기기에 없으면 원드라이브에서 받는다 */
const farOf=new Map();                        // 받고 있는 파일(한 번만 받는다)
async function farMeta(f){const r=await OD.rec();if(!r.data)await base(r);const s='?select=id,size,@microsoft.graph.downloadUrl';try{return await G((r.files[f]?item(r.files[f]):`${item(r.data)}:/f-${f}`)+s)}catch(e){if(e.s!=404)throw e;if(!r.files[f])return null;delete r.files[f];return farMeta(f)}}
/* 전체 받기: 4MB씩. 보고 있는 쪽의 조각을 받는 동안은 비켜 준다 */
let eager=0;function farGet(f,m,soft){if(!farOf.has(f))farOf.set(f,(async()=>{m=m||await farMeta(f);if(!m)return null;const C=4194304,A=[];for(let x=0;x<m.size;x+=C){while(soft&&(eager||cur||Date.now()-(OD.w||0)<4000))await nap(120);const y=Math.min(m.size,x+C);for(let n=0;;n++)try{const q=await fetch(m['@microsoft.graph.downloadUrl'],m.size>C?{headers:{range:`bytes=${x}-${y-1}`}}:{});if(q.status==200&&m.size>C){A.length=0;A.push(await q.blob());x=m.size;break}if(!q.ok)throw new OdErr(q.status);const b=await q.blob();if(b.size!=y-x)throw Error('size');A.push(b);break}catch(e){if(n>4)throw e;await nap(800*2**n);if(e.s)m=await farMeta(f)}}const b=new Blob(A),r=await OD.rec();await DB.put('files',f,b);r.files[f]=m.id;OD.keep();return b})().finally(()=>farOf.delete(f)));return farOf.get(f)}
async function fileOf(f){const b=await DB.get('files',f);if(b||!LINK||!OD.key())return b;say('원드라이브에서 받는 중…',600000);try{return(await farGet(f))?.arrayBuffer()}catch(e){if(e.s==404)return null;throw e}finally{$('msg').hidden=true}}
/* 교재를 조각으로 읽는 길: 이 기기에 있으면 거기서, 없으면 원드라이브에서 필요한 데만. 전체는 조금 뒤에 받아 둔다(인터넷 없이도 열리게) */
async function fileSrc(f){
  const b=await DB.raw('files',f),loc=b=>({size:b.size??b.byteLength,...((b.size??b.byteLength)<4e7?{all:async()=>b instanceof Blob?b.arrayBuffer():b}:{}),read:async(x,y)=>b instanceof Blob?b.slice(x,y).arrayBuffer():b.slice(x,y)});if(b){if(!(b instanceof Blob)&&b.byteLength>1e6)DB.put('files',f,b).catch(()=>{});return loc(b)}if(!LINK||!OD.key())return null;
  const r0=await OD.rec();if(!r0.data)await base(r0);let got=null;const hp=down(`${item(r0.data)}:/h-${f}`).catch(()=>null);let m=await farMeta(f);if(!m)return null;if(m.size<(self.FEW||6e6)){const x=await farGet(f,m);return{size:x.size,all:()=>x.arrayBuffer()}}
  const H=await hp,have=[];if(H){const z=new DataView(H.b).getUint32(0,true);let o=4+z;for(const[x,y]of JSON.parse(new TextDecoder().decode(new Uint8Array(H.b,4,z)))){have.push([x,y,H.b.slice(o,o+y-x)]);o+=y-x}}
  setTimeout(()=>farGet(f,m,true).then(x=>got=x).catch(()=>{}),self.ODFAST?50:4000);
  return{size:m.size,read:async(x,y)=>{const hit=()=>{const k=have.find(([a,b])=>a<=x&&b>=y);return k&&k[2].slice(x-k[0],y-k[0])};let k=hit();if(k)return k;if(got)return got.slice(x,y).arrayBuffer();
    eager++;try{const e=Math.min(m.size,Math.max(y,x+393216)),q=await fetch(m['@microsoft.graph.downloadUrl'],{headers:{range:`bytes=${x}-${e-1}`}});if(q.status==200){const a=await q.arrayBuffer();return a.slice(x,y)}if(q.status!=206){m=await farMeta(f);throw new OdErr(q.status)}const a=await q.arrayBuffer();have.unshift([x,x+a.byteLength,a]);if(have.length>90)have.splice(60,1);return a.slice(0,y-x)}finally{eager--}}};
}
/* 옮겨 온 노트(lz)는 목록만 먼저 받고, 필기(p-번호)는 처음 열 때 받는다 */
/* q-번호: 쪽마다 따로 누른 필기 묶음 [머리 길이 4][{쪽:[자리,길이]}][내용]. 보고 있는 쪽을 먼저 받아 보여 주고, 나머지는 뒤에서 한꺼번에 저장한다 */
const inking=new Map;async function inkOf(n,show){
  if(!n.lz)return;const id=n.id;if(inking.has(id)){await inking.get(id).catch(()=>{});if(!(await DB.get('notes',id))?.lz){delete n.lz;return}}
  const q=inkOf1(n,show);inking.set(id,q);try{return await q}finally{if(inking.get(id)==q)inking.delete(id)}}
async function inkOf1(n,show){
  if(!LINK||!OD.key())throw new OdErr('link');const r=await OD.rec();if(!r.data)await base(r);let m;
  try{m=await G(`${item(r.data)}:/q-${n.id}?select=id,size,@microsoft.graph.downloadUrl`)}catch(e){if(e.s!=404)throw e}
  if(!m)await bgRun('unpack',{buf:(await down(`${item(r.data)}:/p-${n.id}`)).b});
  else{const u=m['@microsoft.graph.downloadUrl'],rng=async(a,b)=>{const q=await fetch(u,{headers:{range:`bytes=${a}-${b-1}`}});if(!q.ok)throw new OdErr(q.status);const d=new Uint8Array(await q.arrayBuffer());return q.status==200?d.subarray(a,b):d};
    const all=show&&m.size>4e5?fetch(u).then(q=>{if(!q.ok)throw new OdErr(q.status);return q.arrayBuffer()}).then(b=>new Uint8Array(b)):null;all?.catch(()=>{});
    let h=await rng(0,Math.min(m.size,262144));const z=4+new DataView(h.buffer,h.byteOffset).getUint32(0,true);if(z>h.length)h=await rng(0,z);const ix=JSON.parse(new TextDecoder().decode(h.subarray(4,z)));
    if(show){n.ink=async d=>{const e=ix[d];if(!e)return[];const a=z+e[0],b=a+e[1];return ungz(b<=h.length?h.slice(a,b):n.inkAll?n.inkAll.slice(a,b):await rng(a,b))};show()}
    const B=m.size<=h.length?h:await(all||rng(0,m.size));n.inkAll=B;await DB.puts('pages',Object.entries(ix).map(([k,[a,l]])=>[k,B.slice(z+a,z+a+l)]));delete n.ink;delete n.inkAll}
  delete n.lz;await DB.patch('notes',n.id,m=>{delete m.lz})}
const pdfName=n=>safe(n.t)+'.pdf',refs=async n=>{const P1={},fs=new Set;for(const p of n.pages){if(p.pdf)fs.add(p.pdf.f);const A=await DB.get('pages',p.id);if(A?.length){P1[p.id]=A;for(const s of A)if(s.t=='img')fs.add(s.f)}}return{P1,fs}};
async function base(r){if(!r.root)r.root=(await G(ROOT)).id;const top=item(r.root);if(!r.data)r.data=await folder(top,DATA);for(const f of(await DB.get('kv','folders')||[]).sort((a,b)=>a.split('/').length-b.split('/').length))if(!r.fold[f]){const i=f.lastIndexOf('/'),up=i<0?r.root:r.fold[f.slice(0,i)]||r.root;r.fold[f]=await folder(item(up),safe(f.slice(i+1)));await OD.keep()}}
async function pushNote(n,r,leave){
  const o=r.notes[n.id]=r.notes[n.id]||{};
  if(o.m!==n.m){                              // 필기 원본 먼저(작고 빠르다)
    const m=n.m,{view,...note}=n,{b:blob,fs}=await bgRun('pack',{note,od:{pdf:o.pdf,name:o.name,dir:o.dir}},true);OD.big=blob.size>1e6;let x;for(const f of fs)if(!r.files[f]){const b=await DB.get('files',f);if(!b)continue;x=await put1(new Blob([b]),{dir:r.data,name:'f-'+f,over:true});r.files[f]=x.id;await OD.keep();if(b.byteLength>6e6)bgRun('head',{f},true).then(h=>h&&put1(h,{dir:r.data,name:'h-'+f,over:true})).catch(()=>{})}
    try{x=await put1(blob,{id:o.js,dir:r.data,name:`n-${n.id}.json`,et:o.et,over:true})}
    catch(e){if(e.s==412){await pullNote(n.id,o.js,r,true);x=await put1(blob,{id:o.js,dir:r.data,name:`n-${n.id}.json`,over:true,now:true})}else if(e.s==404){delete o.js;delete o.et;x=await put1(blob,{dir:r.data,name:`n-${n.id}.json`,over:true})}else throw e}
    o.js=x.id;o.et=x.eTag;o.m=m;await OD.keep();
  }
  if(n.pv&&!o.pdf&&!o.pv&&o.pm!==n.m){try{const x=await G(`${item(r.root)}:/${n.pv.split('/').map(eu).join('/')}?select=id,name,parentReference`);o.pdf=x.id;o.name=x.name;o.dir=x.parentReference?.id}catch(e){if(e.s!=404)throw e}o.pv=1;await OD.keep()}
  if(n.del){if(o.pdf){await gone(o.pdf);delete o.pdf;delete o.pm;await OD.keep()}return}
  const dir=n.f&&r.fold[n.f]||r.root,nm=pdfName(n);
  if(o.pdf&&(o.name!=nm||o.dir!=dir)){try{const x=await G(item(o.pdf)+'?@microsoft.graph.conflictBehavior=rename',{method:'PATCH',...J({name:nm,parentReference:{id:dir}})});o.name=nm;o.dir=dir;await OD.keep()}catch(e){if(e.s!=404)throw e;delete o.pdf;delete o.pm}}
  if(n.lz){if(o.pm!==n.m){o.pm=n.m;await OD.keep()}return}
  if(o.pm!==n.m&&(leave||N?.id!=n.id)){
    const m=n.m;held();await loadFor(n);held();const Q=r.mode=='ink'&&n.pages.some(p=>n.cnt[p.id])?n.pages.filter(p=>n.cnt[p.id]):n.pages;
    const b=await bgRun('pdf',{pages:Q},true).catch(e=>{throw e.s?e:Error('PDF '+e.message)});let x;try{x=await put1(b,{id:o.pdf,dir,name:nm})}catch(e){if(e.s!=404||!o.pdf)throw e;x=await put1(b,{dir,name:nm})}
    const nu=o.pdf!=x.id;o.pdf=x.id;o.pm=m;o.name=nm;o.dir=dir;await OD.keep();if(nu&&o.m===n.m){delete o.m;await OD.keep();await pushNote(n,r)}   // 다른 기기도 같은 PDF에 저장하도록 번호를 알려 둔다
  }
}
const loadFor=async n=>{for(const f of new Set(n.pages.filter(p=>p.pdf).map(p=>p.pdf.f))){held();if(!await fileOf(f))throw new OdErr('file')}};
const gone=id=>G(item(id),{method:'DELETE'}).catch(e=>{if(e.s!=404)throw e});
/* 다른 기기에서 고친 노트 받기. 둘 다 고쳤으면 사본으로 남긴다 */
async function pullNote(id,js,r,copy){
  const{b,et}=await down(js),o=await ungz(b),n=o.note,k=r.notes[id]=r.notes[id]||{};
  if(!copy){const c=await DB.get('notes',id);if(N?.id==id||c&&k.m!==undefined&&c.m!==k.m)return false}   // 받는 사이에 이 기기에서 쓴 노트는 덮어쓰지 않는다
  if(copy){if(n.lz)return;let same=true;for(const p of n.pages)if(JSON.stringify(o.pages[p.id]||[])!=JSON.stringify(await DB.get('pages',p.id)||[])){same=false;break}if(same)return;const c={...n,id:uid(),t:n.t+' (다른 기기)',cnt:{},pages:[]};for(const p of n.pages){const q=uid();if(o.pages[p.id]){await DB.put('pages',q,o.pages[p.id]);c.cnt[q]=o.pages[p.id].length}c.pages.push({...p,id:q})}await DB.put('notes',c.id,c);return}
  const old=await DB.get('notes',id);if(n.lz){if(old&&!old.lz&&(old.iv||0)>=(n.iv||0))delete n.lz}else{await DB.puts('pages',n.pages.filter(p=>o.pages[p.id]).map(p=>[p.id,o.pages[p.id]]));const z=n.pages.filter(p=>!o.pages[p.id]).map(p=>p.id);if(z.length)await DB.del('pages',z)}if(old?.view)n.view=old.view;await DB.put('notes',id,n);k.js=js;k.et=et;k.m=n.m;if(o.od?.pdf){k.pdf=o.od.pdf;k.name=o.od.name;k.dir=o.od.dir;k.pm=n.m}else{delete k.pdf;delete k.pm;if(n.pv)k.pm=n.m}if(o.ix)await DB.put('kv','ix-'+id,o.ix);if(n.f)await addF(n.f);await OD.keep();return true;
}
async function pull(r){
  let u=item(r.data)+'/children?select=id,name,eTag&top=200',ch=false;const A=[];while(u){const j=await G(u);A.push(...j.value);u=j['@odata.nextLink']}
  const dead=new Set(A.filter(x=>x.name.startsWith('d-')).map(x=>x.name.slice(2)));
  const T=[];for(const x of A){held();const m=/^n-(.+)\.json$/.exec(x.name);if(!m||dead.has(m[1]))continue;const id=m[1],o=r.notes[id],n=await DB.get('notes',id);if(o?.et==x.eTag||N?.id==id)continue;
    if(n&&(!o||n.m!==o.m)){if(o){await pullNote(id,x.id,r,true);o.js=x.id;o.et=x.eTag;await OD.keep();ch=true}else{r.notes[id]={js:x.id};}}else T.push([id,x.id])}
  let z=0;const all=T.length,go=async()=>{while(T.length&&!N){const[id,js]=T.shift();await pullNote(id,js,r);ch=true;z++;if(all>3){OD.n=`${z}/${all}`;paintOd();if(z%25==0&&!N)list()}}};try{await Promise.all([1,2,3,4].map(go))}finally{OD.n=''}held();   // 처음 연결한 기기는 노트가 많으니 네 개씩 받는다
  for(const id of dead){held();                    // 다른 기기에서 완전히 지운 노트: 여기서는 휴지통으로만 보낸다
    const n=await DB.get('notes',id),o=r.notes[id];if(!n||n.gone||N?.id==id)continue;const own=o&&n.m!==o.m&&!n.del;for(const f of(await refs(n)).fs)delete r.files[f];delete r.notes[id];ch=true;
    if(own){await DB.del('notes',id);n.id=uid()}else{n.gone=1;n.del=n.del||Date.now()}await DB.put('notes',n.id,n);await OD.keep()}
  return await foldDown(r,A.find(x=>x.name=='folders.json'))||ch;
}
async function sync(o={}){
  if(!LINK||!OD.key()||o.own)return;if(N){if(OD.st!='login'&&!OD.busy)OD.set(OD.st=='ok'&&!OD.late?'ok':'todo');return}if(OD.busy){OD.again=o;return}OD.busy=true;OD.late=false;OD.set('up');
  try{const r=await OD.rec();await base(r);
    while(r.q.length){held();const q=r.q[0];if(q.ren)await G(item(q.ren),{method:'PATCH',...J({name:q.name,...('up'in q?{parentReference:{id:r.fold[q.up]||r.root}}:{})})}).catch(e=>{if(e.s!=404)throw e});else if(q.ink)await G(`${item(r.data)}:/p-${q.ink}:`,{method:'DELETE'}).catch(e=>{if(e.s!=404)throw e});else if(q.dead)await put1(new Blob(['1']),{dir:r.data,name:'d-'+q.dead,over:true});else await gone(q.id);r.q.shift();await OD.keep()}
    const ch=o.pull?await pull(r):false;let no=null;await foldUp(r);for(const n of(await DB.all('notes')).filter(n=>!n.gone).sort((a,b)=>b.m-a.m))try{held();await pushNote(n,r,o.leave)}catch(e){if(e.s=='file')continue;if(e.s||e instanceof TypeError)throw e;no=no||e}if(no)throw no;
    r.at=Date.now();await OD.keep();OD.set(OD.late?'todo':'ok');if(ch&&!N)list();   // 올리는 사이에 더 썼으면 아직 완료가 아니다
  }catch(e){
    if(e.s=='hold')OD.set('todo');else{
    if(e.s==404&&!o.re){                        // 원드라이브에서 폴더가 없어졌으면 다시 찾거나 만든다
      const r=OD.r;let lost=false;try{if(r.data)await G(item(r.data))}catch(x){lost=x.s==404}r.fold={};r.root=null;if(lost){r.data=null;r.files={};for(const k of Object.values(r.notes)){delete k.js;delete k.et;delete k.m}}for(const k of Object.values(r.notes))delete k.dir;await OD.keep();OD.busy=false;return sync({...o,re:1})}
    console.warn('sync',e);OD.set(e.s=='login'||e.s=='link'?'login':navigator.onLine===false||e instanceof TypeError||e.s=='later'?'wait':'bad',String(e.s||e.message))}}
  OD.busy=false;if(OD.again){const a=OD.again;OD.again=false;sync(a)}else if(OD.st=='wait'||OD.st=='bad'){clearTimeout(OD.t);OD.t=setTimeout(()=>sync({pull:1}),60000)}
}
/* 언제 올리나: 폴더 화면으로 나올 때(shelf). 쓰는 동안에는 이 기기에만 저장한다 */
function odSoon(){if(!LINK||!OD.key())return;OD.late=true;OD.w=Date.now();if(!['todo','login'].includes(OD.st))OD.set('todo')}
/* 지우기: 노트를 완전히 지울 때 원드라이브 것도 지울 차례에 넣는다 */
async function odWipe(n,files){if(!LINK||!OD.key())return;const r=await OD.rec(),o=r.notes[n.id];if(o){for(const i of[o.pdf,o.js])if(i)r.q.push({id:i});r.q.push({dead:n.id});if(n.src)r.q.push({ink:n.id});delete r.notes[n.id]}for(const f of files)if(r.files[f]){r.q.push({id:r.files[f]});delete r.files[f]}await OD.keep();sync()}
/* 폴더 목록도 기기끼리 맞춘다: 바꾼 기기가 folders.json을 올리고, 다른 기기는 그대로 따른다 */
async function odFolders(){if(!LINK||!OD.key())return;const r=await OD.rec();r.fd=Date.now();await OD.keep()}
async function foldUp(r){const t=r.fd;if(!t)return;const x=await put1(new Blob([JSON.stringify({v:1,F:await DB.get('kv','folders')||[],ids:r.fold})],{type:'application/json'}),{dir:r.data,name:'folders.json',over:true});r.fe=x.eTag;if(r.fd==t)delete r.fd;await OD.keep()}
async function foldDown(r,x){if(!x){if((await DB.get('kv','folders')||[]).length){r.fd=r.fd||1;await OD.keep()}return false}if(x.eTag==r.fe||r.fd)return false;const o=JSON.parse(new TextDecoder().decode((await down(x.id)).b)),F=new Set(o.F);for(const n of await DB.all('notes'))if(n.f&&!n.del){const a=n.f.split('/');a.forEach((_,i)=>F.add(a.slice(0,i+1).join('/')))}await DB.put('kv','folders',[...F]);r.fold=o.ids||{};r.fe=x.eTag;await OD.keep();return true}
async function odFolder(f){if(!LINK||!OD.key())return;const r=await OD.rec();r.fd=Date.now();if(r.fold[f]){r.q.push({id:r.fold[f]});for(const k of Object.keys(r.fold))if(k==f||k.startsWith(f+'/'))delete r.fold[k];for(const o of Object.values(r.notes))if(o.dir&&!Object.values(r.fold).includes(o.dir)&&o.dir!=r.root){delete o.pdf;delete o.pm;delete o.dir}await OD.keep()}sync()}
async function odRen(f,to){if(!LINK||!OD.key())return;const r=await OD.rec();if(r.fold[f])r.q.push({ren:r.fold[f],name:safe(to.split('/').pop()),...(f.slice(0,f.lastIndexOf('/')+1)!=to.slice(0,to.lastIndexOf('/')+1)?{up:to.slice(0,Math.max(0,to.lastIndexOf('/')))}:{})});r.fd=Date.now();for(const k of Object.keys(r.fold))if(k==f||k.startsWith(f+'/')){r.fold[to+k.slice(f.length)]=r.fold[k];delete r.fold[k]}await OD.keep();sync()}
/* 화면 */
const ODT={off:'원드라이브 연결하기',todo:'필기 저장됨 · 곧 자동백업',up:'자동백업 중…',ok:'자동백업 완료',wait:'인터넷 없음 · 연결되면 자동백업',login:'자동백업 멈춤 · 다시 연결하기',bad:'자동백업 실패 · 곧 다시 시도'},
  odText=()=>{const s=OD.key()?OD.st:'off',t=OD.r?.at;return s=='todo'&&N?'이 기기에 저장됨 · 폴더로 나가면 백업':s=='up'&&OD.n?`받는 중 ${OD.n}`:ODT[s]+(s=='ok'&&t?' · '+new Date(t).toLocaleTimeString('ko',{hour:'numeric',minute:'2-digit'}):'')};
function paintOd(){const b=$('od');if(!b)return;for(const e of[b,$('ods')]){e.hidden=!LINK;e.textContent=odText();e.dataset.s=OD.key()?OD.st:'off'}const m=$('odm');if(m)m.innerHTML=odEmpty()}
/* 노트가 하나도 없을 때 이유와 할 일을 크게 */
function odEmpty(){if(!LINK)return'';const k=OD.key();return !k?'<b>이 기기는 아직 원드라이브에 연결되지 않았습니다.</b><br>다른 기기에서 쓰던 노트를 보려면 한 번 연결해 주세요.<br><button class="main" data-od>원드라이브 연결하기</button>':OD.st=='login'?'<b>원드라이브 연결이 끊겼습니다.</b><br><button class="main" data-od>다시 연결하기</button>':OD.st=='ok'?'':`<b>${esc(OD.st=='up'||OD.st=='todo'?'원드라이브에서 노트를 받는 중입니다':odText())}</b><br>${OD.n||''}${OD.err?' ('+esc(OD.err)+')':''}<br>이 화면을 켜 두시면 차례로 나타납니다.`}
async function odBox(){
  if(!OD.key()||OD.st=='login')return odLink();const r=await OD.rec();
  const v=await dlg(`<h2>원드라이브</h2><p>${odText()}${OD.err?` (${esc(OD.err)})`:''}</p><p>원드라이브의 ‘앱’ 폴더 안에 저장됩니다. 앱에서 지운 노트는 원드라이브 휴지통으로 갑니다.</p><label>PDF에 넣을 페이지<select name="m" id="om"><option value="all">전체 페이지</option><option value="ink" ${r.mode=='ink'?'selected':''}>필기가 있는 페이지만</option></select></label><label>할 일<select name="a" id="oa"><option value="go">지금 모두 맞추기</option><option value="off">이 기기의 연결 끊기(파일은 남음)</option></select></label>`);if(!v)return;
  if(v.m!=r.mode){r.mode=v.m;for(const o of Object.values(r.notes))delete o.pm;await OD.keep()}if(v.a=='off'){fetch(LINK+'/unlink',{method:'POST',headers:{authorization:'Bearer '+OD.key()}}).catch(()=>{});localStorage.removeItem('jin-od');OD.tok=null;OD.set('off');return}sync({pull:1,leave:1});
}
async function odLink(){
  const old=OD.key(),k=OD.st=='login'&&old||[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join(''),d=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)))].map(x=>x.toString(16).padStart(2,'0')).join(''),c=String(parseInt(d.slice(0,8),16)%10000).padStart(4,'0');
  setTimeout(()=>{const a=$('olk');if(a){a.href=LINK+'/login?d='+d;a.onclick=()=>localStorage.setItem('jin-od-p',JSON.stringify({k,t:Date.now()}))}});
  const v=await dlg(`<h2>원드라이브 연결</h2><p>1. 아래를 눌러 마이크로소프트에 로그인합니다.</p><p><a id="olk" class="big" target="_blank" rel="noopener">로그인 창 열기</a></p><p>2. 거기에 나온 숫자가 <b class="num">${c}</b> 와 같으면 연결을 누릅니다.</p><p>3. 이 화면으로 돌아와 ‘연결 확인’을 누릅니다.</p>`,'연결 확인');if(OD.key()==k&&OD.st!='login'){return}if(!v)return;localStorage.removeItem('jin-od-p');
  localStorage.setItem('jin-od',k);OD.tok=null;say('연결을 확인하는 중…',60000);for(let i=0;i<8;i++){try{await odToken(true);$('msg').hidden=true;OD.set('todo');sync({pull:1,leave:1});return}catch(e){await nap(self.ODFAST?50:8000)}}
  if(!old)localStorage.removeItem('jin-od');$('msg').hidden=true;OD.set(old?'login':'off');dlg('<h2>아직 연결되지 않았습니다</h2><p>로그인 창에서 ‘연결’까지 눌렀는지 확인하고 다시 해 주세요.</p>');
}
/* 로그인 창에 다녀오는 사이 앱이 새로 떠도(아이패드) 이어서 연결한다. 15분까지 */
let odW=false;async function odResume(){if(odW)return;let p;try{p=JSON.parse(localStorage.getItem('jin-od-p'))}catch{}if(!p)return;if(Date.now()-p.t>9e5)return localStorage.removeItem('jin-od-p');odW=true;
  try{for(let i=0;i<12&&!document.hidden;i++){const r=await fetch(LINK+'/token',{headers:{authorization:'Bearer '+p.k}}).catch(()=>0);if(!localStorage.getItem('jin-od-p'))return;if(r&&r.ok){OD.tok=await r.json();localStorage.setItem('jin-od',p.k);localStorage.removeItem('jin-od-p');OD.set('todo');if($('olk'))$('dlg').close();say('원드라이브에 연결했습니다',4000);sync({pull:1,leave:1});return}await nap(self.ODFAST?100:8000)}}finally{odW=false}}
addEventListener('online',()=>sync({pull:1}));addEventListener('visibilitychange',()=>{if(!document.hidden){odResume();sync({pull:1})}else setTimeout(()=>sync(),50)});
