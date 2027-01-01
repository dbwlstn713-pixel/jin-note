"use strict";
/* 이 기기의 저장 공간(IndexedDB): 노트 목록, 페이지마다의 필기, PDF·사진 파일 */
const DB={
  open(){return this.p=this.p||new Promise((ok,no)=>{const r=indexedDB.open('jin-notes',1);r.onupgradeneeded=()=>{for(const s of['notes','pages','files','kv'])r.result.createObjectStore(s)};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
  async tx(s,m,f){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})},
  async get(s,k){const v=await this.tx(s,'readonly',o=>o.get(k));return s=='files'&&v instanceof Blob?v.arrayBuffer():s=='pages'&&v instanceof Uint8Array?ungz(v):v},
  raw(s,k){return this.tx(s,'readonly',o=>o.get(k))},
  puts(s,E){return this.tx(s,'readwrite',o=>{for(const[k,v]of E)o.put(v,k)})},
  patch(s,k,f){return this.tx(s,'readwrite',o=>{const r=o.get(k);r.onsuccess=()=>{if(r.result){f(r.result);o.put(r.result,k)}}})},
  put(s,k,v){if(s=='notes'&&(v.ink||v.inkAll)){const{ink,inkAll,...o}=v;v=o}if(s=='files'&&v?.byteLength>1e6)v=new Blob([v]);return this.tx(s,'readwrite',o=>o.put(v,k))},
  del(s,k){return this.tx(s,'readwrite',o=>{for(const i of[].concat(k))o.delete(i)})},
  all(s){return this.tx(s,'readonly',o=>o.getAll())}
};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),nfc=s=>s.normalize('NFC');
const safe=s=>nfc(s).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/[. ]+$/,'').slice(0,120)||'노트';
/* 파일 내보내기 */
let DL=null;if(self.claude?.use)claude.use('downloads').then(d=>DL=d).catch(()=>{});
async function saveFile(name,blob){
  name=nfc(name);if(DL)return DL.save({filename:name,data:blob});
  const f=new File([blob],name,{type:blob.type}),can=navigator.canShare?.({files:[f]});
  if(can&&matchMedia('(pointer:coarse)').matches||self.SHARE){     // 아이패드: 공유 창(카톡·원드라이브·메일)을 띄운다. 누른 직후에만 열 수 있어 단추를 한 번 더 둔다
    $('msg').hidden=true;const v=await new Promise(r=>{const d=$('dlg');d.innerHTML=`<h2>준비됐습니다</h2><p>${esc(name)}<br>${(blob.size/1048576).toFixed(1)} MB</p><div class="end" style="justify-content:stretch;flex-direction:column"><button class="main" id="sh">카톡·원드라이브로 보내기</button><button id="sv">파일로 저장</button><button id="sx">닫기</button></div>`;d.onclose=()=>r('x');$('sh').onclick=()=>{navigator.share({files:[f]}).then(()=>{d.onclose=null;d.close();r('s')}).catch(e=>{if(e.name!='AbortError'){$('sh').textContent='보내기 창을 열지 못했습니다. 파일로 저장해 주세요';}})};$('sv').onclick=()=>{d.onclose=null;d.close();r('v')};$('sx').onclick=()=>d.close();d.showModal()});
    if(v=='s')return;if(v=='x')throw new Error('cancel');
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
/* 압축 없는 zip: 안에 든 한글 이름이 윈도우에서 그대로 보인다 */
function zip(files){
  const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n}),crc=b=>{let c=-1;for(const x of b)c=T[(c^x)&255]^c>>>8;return(c^-1)>>>0};
  const e=new TextEncoder,o=[],dir=[];let at=0;const D=new Date,tm=D.getHours()<<11|D.getMinutes()<<5|D.getSeconds()>>1,dt=D.getFullYear()-1980<<9|D.getMonth()+1<<5|D.getDate();
  for(const[n,b]of files){const N=e.encode(nfc(n)),c=crc(b),h=(sig,x)=>{const v=new DataView(new ArrayBuffer(x?46:30));let i=0;const s=q=>{v.setUint16(i,q,true);i+=2},l=q=>{v.setUint32(i,q,true);i+=4};l(sig);if(x)s(20);s(20);s(0x800);s(0);s(tm);s(dt);l(c);l(b.length);l(b.length);s(N.length);s(0);if(x){s(0);s(0);s(0);l(0);l(at)}return new Uint8Array(v.buffer)};
    dir.push(h(0x02014b50,1),N);o.push(h(0x04034b50),N,b);at+=30+N.length+b.length}
  const z=dir.reduce((t,d)=>t+d.length,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,z,true);v.setUint32(16,at,true);
  return new Blob([...o,...dir,v.buffer],{type:'application/zip'});
}
