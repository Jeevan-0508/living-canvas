const CACHE='aether-studio-v1';
const ASSETS=['./','./index.html','./style.css','./app.mjs','./core.mjs','./renderer.mjs','./storage.mjs','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/aurora.webp','./assets/eden.webp','./assets/solaris.webp'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aether-studio-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;event.respondWith(fetch(event.request).catch(()=>caches.match(event.request,{ignoreSearch:true}).then(res=>res||Response.error())))});
