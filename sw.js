// Generated release ID and checksums are refreshed by node release.cjs.
const release='085c24e24881c085'
const checksums={"index.html":"1mV3d3HqGgJI9OLd3RekUN91Id4/y1A5kYVjB02FDUA=","plan.js":"1xHex7aFUmlG4x48H1mAI3zCzqn97Iz8I+nIv/p8Cyo=","app.js":"OVqi19bpgCe1ypv50N1tmcL8Wvd2Sh9YGz0/1F0XAa4=","sync.js":"BUwkSN91a4E56cTdf5h7PxPcCbiGLf8dM0l/KYBJGEM=","library.js":"Gaa2UJ75plW0ASA5W7pQIpgEw8Smi6xp+jsF5YeaYeE=","studio.js":"Unpz1+VfwDi4jHHIfpobptH+kq5zIKPsTunUwFpPsYY=","cloud.js":"ZudV9D2LCIXAtsX1/lgUq8FkahKPCUXt2eGYgy/A3X4=","vendor/qrcode.js":"GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=","vendor/peerjs.min.js":"dgTYwxvsTxNLDRXC2AsdCV6hivAFNU9DnxQpH817QWg=","manifest.webmanifest":"86852rlOI++UDPyVXqaYfOJw2lgHzP0pmzCZXTnlayo=","icon-192.png":"/xvSLg0FA26cp07b6Vj+BjYBLYMDHEjsWCrGJu3ThtQ=","icon-512.png":"O1URKqRhbfTDXARPODBHfTeDg+84NyjCj3rHzAYXap4="}
const cacheName='studyrescue-shell-'+release
const root=self.registration.scope
const urlFor=file=>new URL(file,root).href
async function install(){
 const cache=await caches.open(cacheName)
 try{
  const files=await Promise.all(Object.entries(checksums).map(async([name,expected])=>{
   const url=urlFor(name)
   const response=await fetch(url+'?sr='+release,{cache:'no-store',redirect:'error'})
   if(!response.ok)throw Error('Unavailable '+name)
   const bytes=name.endsWith('.png')?await response.clone().arrayBuffer():
    new TextEncoder().encode((await response.clone().text()).replaceAll('\r\n','\n'))
   const hash=await crypto.subtle.digest('SHA-256',bytes)
   if(btoa(String.fromCharCode(...new Uint8Array(hash)))!==expected)throw Error('Incomplete release '+name)
   return [url,response]
  }))
  await Promise.all(files.map(([url,response])=>cache.put(url,response)))
 }catch(error){
  await caches.delete(cacheName)
  throw error
 }
 await self.skipWaiting()
}
self.addEventListener('install',event=>event.waitUntil(install()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const name of await caches.keys()){
  if(name.startsWith('studyrescue-shell-')&&name!==cacheName)await caches.delete(name)
 }
})()))
self.addEventListener('message',event=>{
 if(event.data==='studyrescue-version')event.source?.postMessage({type:'studyrescue-version',release})
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 if(!url.href.startsWith(root))return
 const name=url.href.slice(root.length)||'index.html'
 if(!Object.hasOwn(checksums,name))return
 event.respondWith((async()=>{
  const cached=await caches.match(urlFor(name),{cacheName})
  return cached||fetch(event.request,{cache:'no-store'})
 })())
})

self.addEventListener('notificationclick',event=>{
 if(event.notification.tag!=='sr-focus')return
 event.notification.close()
 event.waitUntil((async()=>{
  const tabs=await self.clients.matchAll({type:'window'})
  const app=tabs.find(t=>t.url.startsWith(root))
  if(app)return app.focus()
  return self.clients.openWindow(root)
 })())
})
