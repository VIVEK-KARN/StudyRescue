// Generated release ID and checksums are refreshed by node release.cjs.
const release='7b6a1d72c160e342'
const checksums={"index.html":"03DH7wW3JSpGoLpYWIxGRgKxvShn3t0y9LINEwEeEW4=","plan.js":"Uhoy3bAIPOFiGXkiBJ64e6rSN/P3osDVdCY8VEXVT3M=","app.js":"zV97SdHVUu4w1Nvzir7WCC+W5mJVLvhEwUZSpakIcb8=","sync.js":"BUwkSN91a4E56cTdf5h7PxPcCbiGLf8dM0l/KYBJGEM=","library.js":"YUCBtXXTQkGkxHqpVztEoZ8hvD69IFn/fiq2UHjHEKs=","studio.js":"riBC5gVjS4qCAKcmB5vx17avekQZlnuQPNNoh4JEk6w=","cloud.js":"ZudV9D2LCIXAtsX1/lgUq8FkahKPCUXt2eGYgy/A3X4=","vendor/qrcode.js":"GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=","vendor/peerjs.min.js":"dgTYwxvsTxNLDRXC2AsdCV6hivAFNU9DnxQpH817QWg=","manifest.webmanifest":"86852rlOI++UDPyVXqaYfOJw2lgHzP0pmzCZXTnlayo=","icon-192.png":"/xvSLg0FA26cp07b6Vj+BjYBLYMDHEjsWCrGJu3ThtQ=","icon-512.png":"O1URKqRhbfTDXARPODBHfTeDg+84NyjCj3rHzAYXap4="}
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
