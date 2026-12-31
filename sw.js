// Άλλαξε τον αριθμό σε κάθε νέα έκδοση
const C='deftera-4',F=['./','index.html','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png','didot-gr.woff2','didot-la.woff2','comm-gr.woff2','comm-la.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('deftera-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))))});

// Ειδοποίηση: ο server στέλνει μόνο το σήμα, το κείμενο το έχει αποθηκεύσει η εφαρμογή εδώ
self.addEventListener('push',e=>e.waitUntil((async()=>{let title='Μαγειρεύω Δευτέρα',body='Δες τι πρέπει να μπει στο ψυγείο για αύριο.';
 try{const r=await(await caches.open('menu-data')).match('reminders.json'),o=await r.json(),n=Date.now(),x=o.l.filter(x=>x.t<=n+3e5&&x.t>n-10*36e5).pop();
  if(x){title='Στο ψυγείο για αύριο';body=x.s}else if(n-o.hello<3e5)body='Οι ειδοποιήσεις λειτουργούν.'}catch(_){}
 await self.registration.showNotification(title,{body,icon:'icon-192.png',badge:'icon-192.png',tag:'thaw',lang:'el'})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow('./#menu')}))});
