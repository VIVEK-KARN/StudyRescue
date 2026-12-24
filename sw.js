const cacheName='studyrescue-shell-v16'
const files=['./','./index.html','./plan.js','./app.js','./sync.js','./library.js','./studio.js','./cloud.js','./vendor/qrcode.js','./vendor/peerjs.min.js','./manifest.webmanifest','./icon-192.png','./icon-512.png']
const urls=files.map(file=>new URL(file,self.registration.scope).href)
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys()){
   if(name.startsWith('studyrescue-shell-')&&name!==cacheName)await caches.delete(name)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 if(!urls.includes(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const response=await fetch(event.request)
   if(response.ok&&!response.redirected)await cache.put(url.href,response.clone())
   return response
  }catch{
   return await cache.match(url.href)||Response.error()
  }
 })())
})
