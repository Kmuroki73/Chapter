const CACHE="chapter-v9-shell-v6";
const SHELL=["/","/index.html","/assets/chapter.css","/assets/chapter-v9.css?v=ritual-stories-notes-1","/src/app.js","/src/v9.js","/src/data.js","/src/db.js","/src/runtime.js","/src/catalogue.js","/manifest.webmanifest","/config.js","/chapter-icon.svg?v=10029b13","/book-placeholder.svg"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==location.origin)return;
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
    if(response.ok && (url.pathname.startsWith("/assets/")||url.pathname.startsWith("/src/")||url.pathname==="/")){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
    return response;
  }).catch(()=>cached||caches.match("/index.html"))));
});