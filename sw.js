/* 인터넷이 없어도 열리게: 앱 파일은 새것을 먼저 받고, 안 되면 저장해 둔 것을 쓴다 */
const C='jin-note-1',CDN=['https://cdnjs.cloudflare.com/','https://cdn.jsdelivr.net/npm/pdfjs-dist@'],far=u=>CDN.some(c=>u.startsWith(c));
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!='GET'||!(u.startsWith(self.registration.scope)||far(u)))return;
  e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(e.request,{ignoreSearch:true});if(far(u)&&h)return h;try{const r=await fetch(e.request,far(u)?{}:{cache:"no-cache"});if(r.ok)c.put(e.request,r.clone());return r}catch(x){if(h)return h;throw x}})())});
