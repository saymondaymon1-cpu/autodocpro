const version='autodocpro-app-1';
const files=['./','index.html','guide.js','hero.png','logo.svg','manifest.webmanifest','180.png','192.png','512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('autodocpro-app-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const paths=files.map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 url.search='';url.hash='';
 if(req.method!=='GET'||!paths.includes(url.href))return;
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(url.href))||fetch(req)));
});
