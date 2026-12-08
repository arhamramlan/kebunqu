const V='kebunqu-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','style.css','app.js','data.js','manifest.json','icon.svg'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(caches.match(r,{ignoreSearch:true}).then(async m=>{
if(!m){try{const n=await fetch(r);if(n.ok&&!r.headers.has('range')&&!r.url.includes('/audio/'))(await caches.open(V)).put(r,n.clone());return n}catch(x){return caches.match('index.html')}}
const h=r.headers.get('range');if(!h)return m;
const b=await m.blob(),[s,en]=h.replace('bytes=','').split('-'),a=+s,z=en?+en+1:b.size;
return new Response(b.slice(a,z),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${z-1}/${b.size}`}})}))});
