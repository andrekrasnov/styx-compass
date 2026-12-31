/* keeps the app on the phone so it opens without a signal */
const V='styx-5',FILES=['./','landing.jpg','crossing.mp4','stone.jpg','disc.jpg','light.png','hand-nailed.png','hand-shade.png','nail.png','mark-n.png','mark-e.png','mark-s.png','mark-w.png','apple-touch-icon.png','app.webmanifest'],CSS='https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V);await c.addAll(FILES);
  try{const r=await fetch(CSS);await c.put(CSS,r.clone());for(const m of (await r.text()).matchAll(/url\((https:[^)]+)\)/g))await c.add(m[1])}catch(e){}
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})()));
const late=ms=>new Promise((_,no)=>setTimeout(no,ms));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  if(q.mode==='navigate')return e.respondWith((async()=>{ // newest page when online, the kept one otherwise
    const c=await caches.open(V);
    try{const r=await Promise.race([fetch(q),late(4000)]);if(r.ok)await c.put('./',r.clone());return r}catch(x){return await c.match('./')||fetch(q)}
  })());
  e.respondWith((async()=>{
    const hit=await (await caches.open(V)).match(q.url,{ignoreVary:true});if(!hit)return fetch(q);
    const m=/bytes=(\d+)-(\d*)/.exec(q.headers.get('range')||'');if(!m)return hit;
    const b=await hit.blob(),a=+m[1],z=Math.min(m[2]?+m[2]:b.size-1,b.size-1); // iPhone reads film in pieces
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Range':`bytes ${a}-${z}/${b.size}`,'Content-Length':z-a+1,'Accept-Ranges':'bytes'}});
  })());
});