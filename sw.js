const V='sesibong-v16';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const rq=e.request;if(rq.method!=='GET')return;
  const same=new URL(rq.url).origin===location.origin;
  if(same){ // 앱 파일: 인터넷이 되면 항상 최신, 안 되면 저장본
    e.respondWith(fetch(rq,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(rq,cp))}return r}).catch(()=>caches.match(rq,{ignoreSearch:true})));
  }else if(/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(new URL(rq.url).hostname)){ // 글꼴: 저장본 우선 (시세·환율은 저장하지 않음)
    e.respondWith(caches.open(V).then(async c=>{const m=await c.match(rq);const net=fetch(rq).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(rq,r.clone());return r}).catch(()=>m);return m||net}));
  }
});
