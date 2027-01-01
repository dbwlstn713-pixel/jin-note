"use strict";
/* 무거운 일: 백업할 필기 묶기, 보기용 PDF 만들기. 화면이 멈추지 않게 일꾼(Worker)에서 하고, 안 되는 기기에서는 화면 쪽에서 한다 */
const gz=async b=>self.CompressionStream?new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob():b;
const ungz=async b=>{const u=b instanceof Uint8Array?b:new Uint8Array(b);return u[0]==0x1f&&u[1]==0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(b))};
const BG={
  async pack({note,od}){                     // 필기 원본 한 덩어리. 크면 눌러 담는다
    const pages={},fs=new Set;for(const p of note.pages){if(p.pdf)fs.add(p.pdf.f);const A=await DB.get('pages',p.id);if(A?.length){pages[p.id]=A;for(const s of A)if(s.t=='img')fs.add(s.f)}}
    const b=new Blob([JSON.stringify({v:1,note,pages,od,ix:await DB.get('kv','ix-'+note.id)})],{type:'application/json'});return{b:b.size>3e5?await gz(b):b,fs:[...fs]};
  },
  async pdf({pages}){const L0=[];for(const p of pages)L0.push({p,items:await DB.get('pages',p.id)||[]});await loadImgs(L0.map(x=>x.items)).catch(()=>{});return new Blob([await makePdf(L0,env)],{type:'application/pdf'})},
  /* 큰 교재를 처음 여는 데 드는 조각만 모은 묶음(h-번호): [머리 길이 4바이트][구간 목록][내용] */
  async head({f}){
    let b=await DB.raw('files',f);if(!b)return null;if(!(b instanceof Blob))b=new Blob([b]);const S=new Set;let sum=0;const src={size:b.size,read:async(x,y)=>{for(let a=x;a<y;a+=65536)if(!S.has(a)){S.add(a);sum+=65536}return b.slice(x,y).arrayBuffer()}},d=await PDF.open(src);
    const go=async n=>{if(n<=d.numPages&&sum<5e6)(await PDF.draw(d,{pdf:{n}},400)).width=0};for(const n of[1,2,3])await go(n);await go(d.numPages>>1);d.destroy();
    const R=[];for(const a of[...S].sort((x,y)=>x-y)){const e=Math.min(a+65536,b.size),l=R.at(-1);l&&l[1]==a?l[1]=e:R.push([a,e])}const h=new TextEncoder().encode(JSON.stringify(R));return new Blob([new Uint32Array([h.length]),h,...R.map(([x,y])=>b.slice(x,y))]);
  },
  async unpack({buf}){const o=await ungz(buf);await DB.puts('pages',Object.entries(o));return 1}
};
if(self.importScripts){
  self.document={fonts:self.fonts,createElement(){const c=new OffscreenCanvas(1,1);c.toBlob=(f,type,quality)=>c.convertToBlob({type,quality}).then(f);return c}};self.window=self;self.V={s:1,x:0,y:0};self.dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);self.esc=String;
  importScripts('shape.js','ink.js','sheet.js','store.js','pdf.js');
  self.fileOf=f=>DB.get('files',f);self.fileSrc=async f=>{const b=await fileOf(f);return b&&{size:b.byteLength,all:async()=>b}};const im=new Map;self.env={img:f=>im.get(f)};self.loadImgs=L=>Promise.all([...new Set(L.flat().filter(s=>s.t=='img').map(s=>s.f))].map(async f=>{if(!im.get(f))im.set(f,await createImageBitmap(new Blob([await fileOf(f)])))}));
  onmessage=async e=>{try{postMessage({ok:await BG[e.data.job](e.data.arg)})}catch(x){postMessage({err:String(x.message||x)})}};
}else {self.BGK=new Set;self.bgStop=()=>{for(const f of BGK)f()};self.bgRun=async(job,arg,stop)=>{   // stop: 노트를 열면 멈춰도 되는 일(백업)
  if(!self.NOBG&&self.Worker&&self.OffscreenCanvas)try{return await new Promise((ok,no)=>{const w=new Worker('bgwork.js'),kill=()=>{end();no(Object.assign(Error('hold'),{s:'hold'}))},end=()=>{BGK.delete(kill);w.terminate()};if(stop)BGK.add(kill);w.onmessage=e=>{end();e.data.err?no(Error(e.data.err)):ok(e.data.ok)};w.onerror=e=>{end();no(Error(e.message||'worker'))};w.postMessage({job,arg})})}catch(e){if(e.s=='hold')throw e;console.warn('bg',job,e.message)}
  return BG[job](arg);
}};
