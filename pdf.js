"use strict";
/* 교재 PDF: 열기·그리기(pdf.js), 필기를 넣어 내보내기(pdf-lib) */
const CDN='https://cdnjs.cloudflare.com/ajax/libs/',KIT='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/',lib={};   // KIT: 한글 글꼴 글자표. 없으면 일부 교재의 한글과 ①②가 안 그려진다
const SRI={'pdf.js/3.11.174/pdf.min.js':'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e','pdf-lib/1.17.1/pdf-lib.min.js':'sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI'};
const need=(k,u)=>lib[k]=lib[k]||(self.importScripts?fetch(CDN+u,{integrity:SRI[u]}).then(r=>r.blob()).then(b=>importScripts(URL.createObjectURL(b))):new Promise((ok,no)=>{const s=document.createElement('script');s.src=CDN+u;s.crossOrigin='anonymous';s.integrity=SRI[u];s.onload=ok;s.onerror=()=>{lib[k]=null;no(new Error('인터넷 연결을 확인해 주세요'))};document.head.append(s)}));
const PDF={docs:new Map(),
  async js(){await need('js','pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.js/3.11.174/pdf.worker.min.js';this.w=this.w||new pdfjsLib.PDFWorker();return pdfjsLib},
  opt(P){return{worker:this.w,isEvalSupported:false,cMapUrl:KIT+'cmaps/',cMapPacked:true,standardFontDataUrl:KIT+'standard_fonts/',useWorkerFetch:false,...(self.importScripts?{disableFontFace:!self.fonts,ownerDocument:self.document}:{})}},
  /* 통째로 읽지 않고 보이는 페이지에 드는 조각만 읽는다. src={size, read(a,b)} */
  async open(src){const P=await this.js(),T=src.all?{}:new P.PDFDataRangeTransport(src.size,null);let no;const bad=new Promise((_,n)=>no=n);bad.catch(()=>{});T.requestDataRange=async(a,b)=>{for(let i=0;;i++)try{const d=new Uint8Array(await src.read(a,b));if(d.length!=b-a)throw Error('size');return T.onDataRange(a,d)}catch(e){if(i>3){src.dead=true;return no(Error('인터넷 연결을 확인해 주세요'))}await new Promise(r=>setTimeout(r,500*2**i))}};if(src.all)return P.getDocument({data:new Uint8Array(await src.all()),...this.opt()}).promise;return Promise.race([P.getDocument({range:T,rangeChunkSize:65536,disableAutoFetch:true,disableStream:true,...this.opt()}).promise,bad])},
  async parse(buf){const P=await this.js();return P.getDocument({data:new Uint8Array(buf.slice(0)),...this.opt()}).promise},
  doc(id){if(!this.docs.has(id)){if(this.docs.size>4){const[k,d]=this.docs.entries().next().value;this.docs.delete(k);d.then(x=>x.destroy()).catch(()=>{})}this.docs.set(id,fileSrc(id).then(s=>{if(!s)throw new Error('PDF가 이 기기에 없습니다');return this.open(s)}).catch(e=>{this.docs.delete(id);throw e}))}return this.docs.get(id)},
  async raster(p,w,keep){                        // 페이지 그림(너비 w픽셀)
    return this.draw(await this.doc(p.pdf.f),p,w,keep)},
  async draw(d,p,w,keep){
    const g=await d.getPage(p.pdf.n),rot=(g.rotate+(p.rot||0))%360,v0=g.getViewport({scale:1,rotation:rot}),v=g.getViewport({scale:w/v0.width,rotation:rot}),c=document.createElement('canvas');
    c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d',{alpha:false});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await g.render({canvasContext:x,viewport:v}).promise;if(!keep)g.cleanup();else{const L=this.kept=this.kept||[];if(!L.includes(g))L.push(g);if(L.length>8)L.shift().cleanup()}return c;
  },
  async outline(id){                         // 책갈피 → [[제목, 쪽, 깊이]]
    const d=await this.doc(id),o=[],go=async(L,n)=>{for(const e of L||[]){let t=e.dest;try{if(typeof t=='string')t=await d.getDestination(t);if(t)o.push([e.title,await d.getPageIndex(t[0])+1,n])}catch{}if(n<3)await go(e.items,n+1)}};await go(await d.getOutline(),0);return o;
  }
};
const hex=c=>{const n=parseInt(c.slice(1,7),16);return[n>>16&255,n>>8&255,n&255].map(v=>v/255)};
/* pages: [{p,items}] → PDF 바이트 */
async function makePdf(pages,env,tick){
  await need('lib','pdf-lib/1.17.1/pdf-lib.min.js');const L=PDFLib,out=await L.PDFDocument.create(),src=new Map(),imgs=new Map(),n=(...v)=>v.map(x=>L.PDFNumber.of(Math.round(x*1000)/1000));
  const op=(k,...v)=>L.PDFOperator.of(k,n(...v)),O=L.PDFOperatorNames;
  // 같은 PDF의 페이지는 한꺼번에 옮겨야 글꼴이 겹쳐 들어가지 않는다
  const got=new Map();for(const{p}of pages)if(p.pdf){if(!got.has(p.pdf.f))got.set(p.pdf.f,[]);got.get(p.pdf.f).push(p.pdf.n-1)}
  for(const[f,ix]of got){const d=await L.PDFDocument.load(await fileOf(f),{ignoreEncryption:true,updateMetadata:false}).catch(()=>null);src.set(f,!d||d.isEncrypted?null:await out.copyPages(d,ix))}   // 편집이 잠긴 PDF(null)는 화면에 보이는 그림으로 넣는다
  const im=async(key,make)=>{if(!imgs.has(key))imgs.set(key,await out.embedPng(await make()));return imgs.get(key)};
  let k=0;for(const{p,items}of pages){
    let g,M;tick?.(++k,pages.length);
    if(p.pdf&&!src.get(p.pdf.f)){
      const c=await PDF.raster(p,1700),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82)),e=await out.embedJpg(await b.arrayBuffer()),w=pmm(p)*72/25.4,h=w*c.height/c.width;c.width=0;g=out.addPage([w,h]);g.drawImage(e,{x:0,y:0,width:w,height:h});M=[w/1000,0,0,-w/1000,0,h];
    }else if(p.pdf){
      g=out.addPage(src.get(p.pdf.f).shift());const own=((g.getRotation().angle%360)+360)%360,R=(own+(p.rot||0))%360,b=g.getCropBox();if(p.rot)g.setRotation(L.degrees(R));
      const z=(R%180?b.height:b.width)/1000;M=R==0?[z,0,0,-z,b.x,b.y+b.height]:R==90?[0,z,z,0,b.x,b.y]:R==180?[-z,0,0,z,b.x+b.width,b.y]:[0,-z,-z,0,b.x+b.width,b.y+b.height];
    }else{const z=pmm(p)*72/25.4/1000;g=out.addPage([1000*z,p.h*z]);M=[z,0,0,-z,0,p.h*z]}
    const o=[op(O.PushGraphicsState),op(O.ConcatTransformationMatrix,...M),op(O.SetLineCapStyle,1),op(O.SetLineJoinStyle,1)];
    const gs=(name,ca,bm)=>{const d=out.context.obj({Type:'ExtGState',CA:ca,ca:ca,BM:bm||'Normal'});g.node.normalizedEntries();const r=g.node.newExtGState?g.node.newExtGState(name,d):null;const key=r||L.PDFName.of(name);if(!r)g.node.setExtGState(key,d);o.push(L.PDFOperator.of(O.SetGraphicsStateParams,[key]))};
    const col=c=>{const v=hex(c);o.push(op(O.StrokingColorRgb,...v),op(O.NonStrokingColorRgb,...v))};
    const quad=(a,q,b)=>o.push(op(O.AppendBezierCurve,a[0]+(q[0]-a[0])*2/3,a[1]+(q[1]-a[1])*2/3,b[0]+(q[0]-b[0])*2/3,b[1]+(q[1]-b[1])*2/3,b[0],b[1])),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const shape=s=>{const t=trace(s);t.forEach((q,i)=>o.push(op(i?O.LineTo:O.MoveTo,q[0],q[1])));if(s.k.z||s.k.k=='ell')o.push(op(O.ClosePath))};
    const put=async(c,x,y,w,h,r=0,fx)=>{const e=await im({},()=>new Promise(k=>c.toBlob(b=>b.arrayBuffer().then(k),'image/png')));const nm=g.node.newXObject('Im',e.ref),C=Math.cos(r),Z=Math.sin(r);o.push(op(O.PushGraphicsState),op(O.ConcatTransformationMatrix,C,Z,-Z,C,x,y),op(O.ConcatTransformationMatrix,fx?-w:w,0,0,-h,fx?w/2:-w/2,h/2),L.PDFOperator.of(O.DrawObject,[nm]),op(O.PopGraphicsState))};
    if(!p.pdf){const pc=p.paper||{};if(!pc.k&&pc.c&&pc.c!='#ffffff'){col(pc.c);o.push(op(O.AppendRectangle,0,0,1000,p.h),op(O.FillNonZero))}
      if(pc.k){const c=document.createElement('canvas');c.width=2000;c.height=p.h*2;const x=c.getContext('2d');x.scale(2,2);sheet(x,p);await put(c,500,p.h/2,1000,p.h)}}
    for(const s of items){
      if(s.t=='tape')continue;                // 가림 테이프는 내보내지 않는다
      o.push(op(O.PushGraphicsState));
      if(isObj(s)){const z=s.t=='img'?Math.min(3,1800/s.w):3,c=document.createElement('canvas');c.width=Math.max(1,(s.w+24)*z);c.height=Math.max(1,(s.h+24)*z);const x=c.getContext('2d');x.scale(z,z);x.translate(s.w/2+12,s.h/2+12);drawObj(x,{...s,cx:0,cy:0,r:0,fx:false},env);await put(c,s.cx,s.cy,s.w+24,s.h+24,s.r||0,s.fx)}
      else{
        if(s.t=='hi')gs('GSh',.34,'Multiply');else if(s.y=='penc'||s.y=='cray')gs('GSp',.72);else if(s.y=='mark')gs('GSm',.62);
        if(s.k&&s.fl){o.push(op(O.PushGraphicsState));gs('GSf',s.fa||.25);col(s.fl);shape(s);o.push(op(O.FillNonZero),op(O.PopGraphicsState))}
        col(s.c);const d=dashOf(s);if(d.length)o.push(L.PDFOperator.of(O.SetLineDashPattern,[out.context.obj(d),L.PDFNumber.of(0)]));if(s.y=='flat')o.push(op(O.SetLineCapStyle,0));
        if(s.k||plain(s)){
          o.push(op(O.SetLineWidth,s.w));if(s.k)shape(s);else{const q=s.p;o.push(op(O.MoveTo,q[0][0],q[0][1]));let a=q[0];for(let i=1;i<q.length;i++){const b=mid(q[i-1],q[i]);quad(a,q[i-1],b);a=b}const e=q[q.length-1];o.push(op(O.LineTo,e[0]+.01,e[1]))}o.push(op(O.StrokePath));
          if(s.ar&&s.k?.p){const q=s.k.p,m=q.length-1,h=Math.max(12,s.w*4.5),one=(a,b)=>{const r=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const e of[-.45,.45])o.push(op(O.MoveTo,b[0],b[1]),op(O.LineTo,b[0]-h*Math.cos(r+e),b[1]-h*Math.sin(r+e)))};o.push(L.PDFOperator.of(O.SetLineDashPattern,[out.context.obj([]),L.PDFNumber.of(0)]));one(q[Math.max(0,m-3)],q[m]);if(s.ar==2)one(q[Math.min(m,3)],q[0]);o.push(op(O.StrokePath))}
        }else{
          const q=s.p;let w=-1,open=false;const wid=v=>{v=Math.round(v*5)/5||.2;if(v!=w){if(open)o.push(op(O.StrokePath));open=false;w=v;o.push(op(O.SetLineWidth,v));return true}return!open};
          for(let i=1;i<q.length;i++){const a=mid(q[i-2]||q[i-1],q[i-1]),b=mid(q[i-1],q[i]);if(wid((q[i-1][2]+q[i][2])/2)){o.push(op(O.MoveTo,a[0],a[1]));open=true}quad(a,q[i-1],b)}
          const e=q[q.length-1],a=mid(q[q.length-2]||e,e);if(wid(e[2])){o.push(op(O.MoveTo,a[0],a[1]));open=true}o.push(op(O.LineTo,e[0]+.01,e[1]),op(O.StrokePath));
        }
      }
      o.push(op(O.PopGraphicsState));
    }
    o.push(op(O.PopGraphicsState));if(items.length||!p.pdf){if(p.pdf){g.node.normalize();const q=c=>out.context.register(out.context.contentStream([L.PDFOperator.of(c)]));g.node.wrapContentStreams(q(O.PushGraphicsState),q(O.PopGraphicsState))}for(let i=0;i<o.length;i+=4000)g.pushOperators(...o.slice(i,i+4000))}   // 한꺼번에 넘기면 필기가 많은 페이지에서 한도를 넘어 멈춘다
   
    if(k%10==0)await new Promise(r=>setTimeout(r));
  }
  return out.save({useObjectStreams:true});
}
