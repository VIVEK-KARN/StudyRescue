// Generated release ID and checksums are refreshed by node release.cjs.
const release='a3055bc2e9e75d13'
const checksums={"index.html":"z324xwb4NZyuF/HiFTk6xlCSG+FK5H6VWJl9owS+3hQ=","plan.js":"Uhoy3bAIPOFiGXkiBJ64e6rSN/P3osDVdCY8VEXVT3M=","app.js":"Vx2ZFWbAbTPEmfGCUGgOnkyhofHub7hrhCnnYh7ZDOQ=","sync.js":"/dam57bO/AJoHeLDuf1DpcM+7e0+nzF4tsKLmprdI7g=","library.js":"4mER7aKLa0DFt5UHknYmKqTXr5S/WtoYCvXTVPXX2Es=","studio.js":"++UI5PuoADl7O/uMS+6Xh2ia0IEQEb1yap2oPLPv76Y=","cloud.js":"olXfeRwsHqvs3/8//O7pxm5kdQv1ERFxcDqTV0zj6S4=","vendor/qrcode.js":"GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=","vendor/peerjs.min.js":"dgTYwxvsTxNLDRXC2AsdCV6hivAFNU9DnxQpH817QWg=","manifest.webmanifest":"86852rlOI++UDPyVXqaYfOJw2lgHzP0pmzCZXTnlayo=","icon-192.png":"/xvSLg0FA26cp07b6Vj+BjYBLYMDHEjsWCrGJu3ThtQ=","icon-512.png":"O1URKqRhbfTDXARPODBHfTeDg+84NyjCj3rHzAYXap4="}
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
