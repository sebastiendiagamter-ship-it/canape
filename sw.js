// Canapé : la page s'ouvre depuis l'appareil, puis se met à jour en arrière-plan.
const C='canape-app-1',PAGE=new URL('./',self.registration.scope).href;let enCours=null;
// toujours le réseau ; la copie n'est remplacée que par une page complète
const maj=()=>enCours??=fetch(PAGE,{cache:'no-cache'}).then(async r=>{const c=r.clone();if(r.ok&&(await c.clone().text()).includes('const VERSION='))await(await caches.open(C)).put(PAGE,c);return r}).finally(()=>{setTimeout(()=>{enCours=null},3000)});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled([maj(),c.add('figtree.woff2'),c.add('icone-180.png')])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('canape-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;const page=u.origin+u.pathname===PAGE;
 if(page&&e.request.mode==='navigate'){const m=maj();e.waitUntil(m.catch(()=>{}));e.respondWith(caches.open(C).then(c=>c.match(PAGE)).then(r=>r||m.then(x=>x.clone())));return}
 if(page){e.respondWith(maj().then(r=>r.clone()));return}
 if(/\.(woff2|png)$/.test(u.pathname))e.respondWith(caches.open(C).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))});
