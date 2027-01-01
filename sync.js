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
/* 올리기: id가 있으면 그 파일을 바꾸고, 없으면 새로 만든다(같은 이름이 있으면 번호를 붙임) */
async function put1(blob,{id,dir,name,et,over}){
  const base=id?item(id):`${item(dir)}:/${eu(name)}:`,cb='@microsoft.graph.conflictBehavior';
  if(blob.size<=4*1048576)return G(base+'/content'+(id?'':`?${cb}=${over?'replace':'rename'}`),{method:'PUT',body:blob,headers:{'content-type':blob.type||'application/octet-stream',...(et?{'if-match':et}:{})}});
  const s=await G(base+'/createUploadSession',{method:'POST',headers:{'content-type':'application/json',...(et?{'if-match':et}:{})},body:JSON.stringify({item:id?{}:{[cb]:over?'replace':'rename'}})}),C=16*327680;
  for(let a=0;a<blob.size;){const z=Math.min(blob.size,a+C);let r,n=0;for(;;){try{r=await fetch(s.uploadUrl,{method:'PUT',headers:{'content-range':`bytes ${a}-${z-1}/${blob.size}`},body:blob.slice(a,z)})}catch(e){if(++n>4)throw e;await nap(1000*2**n);continue}if(r.status<500&&r.status!=429)break;if(++n>4)break;await nap(1000*2**n)}if(!r.ok)throw new OdErr(r.status);if(r.status!=202)return r.json();a=z}
}
async function down(id){const m=await G(item(id)+'?select=id,eTag,@microsoft.graph.downloadUrl'),r=await fetch(m['@microsoft.graph.downloadUrl']);if(!r.ok)throw new OdErr(r.status);return{b:await r.arrayBuffer(),et:m.eTag}}
/* 파일 하나: 이 기기에 없으면 원드라이브에서 받는다 */
async function fileOf(f){let b=await DB.get('files',f);if(b||!LINK||!OD.key())return b;const r=await OD.rec();let id=r.files[f];if(!id){try{id=(await G(`${item(r.data)}:/f-${f}`)).id}catch{return null}}say('원드라이브에서 받는 중…',600000);try{b=(await down(id)).b;r.files[f]=id;await DB.put('files',f,b);OD.keep()}finally{$('msg').hidden=true}return b}
/* 옮겨 온 노트(lz)는 목록만 먼저 받고, 필기(p-번호)는 처음 열 때 받는다 */
async function inkOf(n){if(!n.lz)return;if(!LINK||!OD.key())throw new OdErr('link');const r=await OD.rec();await base(r);const x=await G(`${item(r.data)}:/p-${n.id}`),o=JSON.parse(new TextDecoder().decode((await down(x.id)).b));for(const k in o)await DB.put('pages',k,o[k]);delete n.lz;const m=await DB.get('notes',n.id);if(m){delete m.lz;await DB.put('notes',n.id,m)}}
const pdfName=n=>safe(n.t)+'.pdf',refs=async n=>{const P1={},fs=new Set;for(const p of n.pages){if(p.pdf)fs.add(p.pdf.f);const A=await DB.get('pages',p.id);if(A?.length){P1[p.id]=A;for(const s of A)if(s.t=='img')fs.add(s.f)}}return{P1,fs}};
async function base(r){if(!r.root)r.root=(await G(ROOT)).id;const top=item(r.root);if(!r.data)r.data=await folder(top,DATA);for(const f of(await DB.get('kv','folders')||[]).sort((a,b)=>a.split('/').length-b.split('/').length))if(!r.fold[f]){const i=f.lastIndexOf('/'),up=i<0?r.root:r.fold[f.slice(0,i)]||r.root;r.fold[f]=await folder(item(up),safe(f.slice(i+1)));await OD.keep()}}
async function pushNote(n,r,leave){
  const o=r.notes[n.id]=r.notes[n.id]||{};
  if(o.m!==n.m){                              // 필기 원본 먼저(작고 빠르다)
    const m=n.m,{P1,fs}=await refs(n);for(const f of fs)if(!r.files[f]){const b=await DB.get('files',f);if(!b)continue;const x=await put1(new Blob([b]),{dir:r.data,name:'f-'+f,over:true});r.files[f]=x.id;await OD.keep()}
    const{view,...note}=n,blob=new Blob([JSON.stringify({v:1,note,pages:P1,od:{pdf:o.pdf,name:o.name,dir:o.dir},ix:await DB.get('kv','ix-'+n.id)})],{type:'application/json'});let x;
    try{x=await put1(blob,{id:o.js,dir:r.data,name:`n-${n.id}.json`,et:o.et,over:true})}
    catch(e){if(e.s==412){await pullNote(n.id,o.js,r,true);x=await put1(blob,{id:o.js,dir:r.data,name:`n-${n.id}.json`,over:true})}else if(e.s==404){delete o.js;delete o.et;x=await put1(blob,{dir:r.data,name:`n-${n.id}.json`,over:true})}else throw e}
    o.js=x.id;o.et=x.eTag;o.m=m;await OD.keep();
  }
  if(n.pv&&!o.pdf&&!o.pv&&o.pm!==n.m){try{const x=await G(`${item(r.root)}:/${n.pv.split('/').map(eu).join('/')}?select=id,name,parentReference`);o.pdf=x.id;o.name=x.name;o.dir=x.parentReference?.id}catch(e){if(e.s!=404)throw e}o.pv=1;await OD.keep()}
  if(n.del){if(o.pdf){await gone(o.pdf);delete o.pdf;delete o.pm;await OD.keep()}return}
  const dir=n.f&&r.fold[n.f]||r.root,nm=pdfName(n);
  if(o.pdf&&(o.name!=nm||o.dir!=dir)){try{const x=await G(item(o.pdf)+'?@microsoft.graph.conflictBehavior=rename',{method:'PATCH',...J({name:nm,parentReference:{id:dir}})});o.name=nm;o.dir=dir;await OD.keep()}catch(e){if(e.s!=404)throw e;delete o.pdf;delete o.pm}}
  if(n.lz){if(o.pm!==n.m){o.pm=n.m;await OD.keep()}return}
  if(o.pm!==n.m&&(leave||N?.id!=n.id)){
    const m=n.m;await loadFor(n);const Q=r.mode=='ink'&&n.pages.some(p=>n.cnt[p.id])?n.pages.filter(p=>n.cnt[p.id]):n.pages,L0=[];for(const p of Q)L0.push({p,items:await DB.get('pages',p.id)||[]});await loadImgs(L0.map(x=>x.items)).catch(()=>{});
    const b=new Blob([await makePdf(L0,env)],{type:'application/pdf'});let x;try{x=await put1(b,{id:o.pdf,dir,name:nm})}catch(e){if(e.s!=404||!o.pdf)throw e;x=await put1(b,{dir,name:nm})}
    const nu=o.pdf!=x.id;o.pdf=x.id;o.pm=m;o.name=nm;o.dir=dir;await OD.keep();if(nu&&o.m===n.m){delete o.m;await pushNote(n,r)}   // 다른 기기도 같은 PDF에 저장하도록 번호를 알려 둔다
  }
}
const loadFor=async n=>{for(const f of new Set(n.pages.filter(p=>p.pdf).map(p=>p.pdf.f)))if(!await fileOf(f))throw new OdErr('file')};
const gone=id=>G(item(id),{method:'DELETE'}).catch(e=>{if(e.s!=404)throw e});
/* 다른 기기에서 고친 노트 받기. 둘 다 고쳤으면 사본으로 남긴다 */
async function pullNote(id,js,r,copy){
  const{b,et}=await down(js),o=JSON.parse(new TextDecoder().decode(b)),n=o.note,k=r.notes[id]=r.notes[id]||{};
  if(copy){if(n.lz)return;let same=true;for(const p of n.pages)if(JSON.stringify(o.pages[p.id]||[])!=JSON.stringify(await DB.get('pages',p.id)||[])){same=false;break}if(same)return;const c={...n,id:uid(),t:n.t+' (다른 기기)',cnt:{},pages:[]};for(const p of n.pages){const q=uid();if(o.pages[p.id]){await DB.put('pages',q,o.pages[p.id]);c.cnt[q]=o.pages[p.id].length}c.pages.push({...p,id:q})}await DB.put('notes',c.id,c);return}
  const old=await DB.get('notes',id);if(n.lz){if(old&&!old.lz&&(old.iv||0)>=(n.iv||0))delete n.lz}else for(const p of n.pages)o.pages[p.id]?await DB.put('pages',p.id,o.pages[p.id]):await DB.del('pages',p.id);if(old?.view)n.view=old.view;await DB.put('notes',id,n);k.js=js;k.et=et;k.m=n.m;if(o.od?.pdf){k.pdf=o.od.pdf;k.name=o.od.name;k.dir=o.od.dir;k.pm=n.m}else{delete k.pdf;delete k.pm;if(n.pv)k.pm=n.m}if(o.ix)await DB.put('kv','ix-'+id,o.ix);if(n.f)await addF(n.f);await OD.keep();return true;
}
async function pull(r){
  let u=item(r.data)+'/children?select=id,name,eTag&top=200',ch=false;const A=[];while(u){const j=await G(u);A.push(...j.value);u=j['@odata.nextLink']}
  const dead=new Set(A.filter(x=>x.name.startsWith('d-')).map(x=>x.name.slice(2)));
  const T=[];for(const x of A){const m=/^n-(.+)\.json$/.exec(x.name);if(!m||dead.has(m[1]))continue;const id=m[1],o=r.notes[id],n=await DB.get('notes',id);if(o?.et==x.eTag||N?.id==id)continue;
    if(n&&(!o||n.m!==o.m)){if(o){await pullNote(id,x.id,r,true);o.js=x.id;o.et=x.eTag;await OD.keep();ch=true}else{r.notes[id]={js:x.id};}}else T.push([id,x.id])}
  let z=0;const all=T.length,go=async()=>{while(T.length){const[id,js]=T.shift();if(N?.id==id)continue;await pullNote(id,js,r);ch=true;z++;if(all>3){OD.n=`${z}/${all}`;paintOd();if(z%25==0&&!N)list()}}};try{await Promise.all([1,2,3,4].map(go))}finally{OD.n=''}   // 처음 연결한 기기는 노트가 많으니 네 개씩 받는다
  for(const id of dead){                     // 다른 기기에서 완전히 지운 노트: 여기서는 휴지통으로만 보낸다
    const n=await DB.get('notes',id),o=r.notes[id];if(!n||n.gone||N?.id==id)continue;const own=o&&n.m!==o.m&&!n.del;for(const f of(await refs(n)).fs)delete r.files[f];delete r.notes[id];ch=true;
    if(own){await DB.del('notes',id);n.id=uid()}else{n.gone=1;n.del=n.del||Date.now()}await DB.put('notes',n.id,n);await OD.keep()}
  return ch;
}
async function sync(o={}){
  if(!LINK||!OD.key()||o.own)return;if(OD.busy){OD.again=o;return}OD.busy=true;OD.late=false;OD.set('up');
  try{const r=await OD.rec();await base(r);
    while(r.q.length){const q=r.q[0];if(q.ren)await G(item(q.ren),{method:'PATCH',...J({name:q.name})}).catch(e=>{if(e.s!=404)throw e});else if(q.ink)await G(`${item(r.data)}:/p-${q.ink}:`,{method:'DELETE'}).catch(e=>{if(e.s!=404)throw e});else if(q.dead)await put1(new Blob(['1']),{dir:r.data,name:'d-'+q.dead,over:true});else await gone(q.id);r.q.shift();await OD.keep()}
    const ch=o.pull?await pull(r):false;for(const n of(await DB.all('notes')).filter(n=>!n.gone).sort((a,b)=>b.m-a.m))try{await pushNote(n,r,o.leave)}catch(e){if(e.s!='file')throw e}
    r.at=Date.now();await OD.keep();OD.set(OD.late?'todo':'ok');if(ch&&!N)list();   // 올리는 사이에 더 썼으면 아직 완료가 아니다
  }catch(e){
    if(e.s==404&&!o.re){                        // 원드라이브에서 폴더가 없어졌으면 다시 찾거나 만든다
      const r=OD.r;let lost=false;try{if(r.data)await G(item(r.data))}catch(x){lost=x.s==404}r.fold={};r.root=null;if(lost){r.data=null;r.files={};for(const k of Object.values(r.notes)){delete k.js;delete k.et;delete k.m}}for(const k of Object.values(r.notes))delete k.dir;await OD.keep();OD.busy=false;return sync({...o,re:1})}
    console.warn('sync',e);OD.set(e.s=='login'||e.s=='link'?'login':navigator.onLine===false||e instanceof TypeError||e.s=='later'?'wait':'bad',String(e.s||e.message))}
  OD.busy=false;if(OD.again){const a=OD.again;OD.again=false;sync(a)}else if(OD.st=='wait'||OD.st=='bad'){clearTimeout(OD.t);OD.t=setTimeout(()=>sync({pull:1}),60000)}
}
/* 언제 올리나: 필기를 멈추고 8초(원본), 노트를 나가거나 90초 쉬면 PDF까지 */
function odSoon(){if(!LINK||!OD.key())return;OD.late=true;OD.st=='ok'&&OD.set('todo');clearTimeout(OD.a);clearTimeout(OD.b);OD.a=setTimeout(()=>sync(),self.ODFAST||8000);OD.b=setTimeout(()=>{if(!cur)sync({leave:1})},90000)}
/* 지우기: 노트를 완전히 지울 때 원드라이브 것도 지울 차례에 넣는다 */
async function odWipe(n,files){if(!LINK||!OD.key())return;const r=await OD.rec(),o=r.notes[n.id];if(o){for(const i of[o.pdf,o.js])if(i)r.q.push({id:i});r.q.push({dead:n.id});if(n.src)r.q.push({ink:n.id});delete r.notes[n.id]}for(const f of files)if(r.files[f]){r.q.push({id:r.files[f]});delete r.files[f]}await OD.keep();sync()}
async function odFolder(f){if(!LINK||!OD.key())return;const r=await OD.rec();if(r.fold[f]){r.q.push({id:r.fold[f]});for(const k of Object.keys(r.fold))if(k==f||k.startsWith(f+'/'))delete r.fold[k];for(const o of Object.values(r.notes))if(o.dir&&!Object.values(r.fold).includes(o.dir)&&o.dir!=r.root){delete o.pdf;delete o.pm;delete o.dir}await OD.keep()}sync()}
async function odRen(f,to){if(!LINK||!OD.key())return;const r=await OD.rec();if(r.fold[f])r.q.push({ren:r.fold[f],name:safe(to.split('/').pop())});for(const k of Object.keys(r.fold))if(k==f||k.startsWith(f+'/')){r.fold[to+k.slice(f.length)]=r.fold[k];delete r.fold[k]}await OD.keep();sync()}
/* 화면 */
const ODT={off:'원드라이브 연결하기',todo:'필기 저장됨 · 곧 자동백업',up:'자동백업 중…',ok:'자동백업 완료',wait:'인터넷 없음 · 연결되면 자동백업',login:'자동백업 멈춤 · 다시 연결하기',bad:'자동백업 실패 · 곧 다시 시도'},
  odText=()=>{const s=OD.key()?OD.st:'off',t=OD.r?.at;return s=='up'&&OD.n?`받는 중 ${OD.n}`:ODT[s]+(s=='ok'&&t?' · '+new Date(t).toLocaleTimeString('ko',{hour:'numeric',minute:'2-digit'}):'')};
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
