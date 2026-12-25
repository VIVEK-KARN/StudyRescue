// Two separate Edge profiles, mocked Google and Firestore transport. No live credentials.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
let stored
async function run(){
 const browser=await chromium.launch({executablePath:process.argv[2]})
 try{
 async function device(width,guest=false){
  const p=await browser.newPage({viewport:{width,height:800},hasTouch:width<600,isMobile:width<600,serviceWorkers:'block'})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>console.error(e))
  p.on('dialog',d=>d.accept())
  await p.exposeFunction('readDoc',()=>stored||null)
  await p.exposeFunction('writeDoc',s=>{stored=s})
  await p.route('**/*',route=>{
   const u=new URL(route.request().url())
   if(u.pathname==='/iframe_api')return route.fulfill({contentType:'text/javascript',body:`
    window.YT={Player:class{
     constructor(frame,opt){window.pauseLesson=seconds=>{this.seconds=seconds;opt.events.onStateChange({data:2,target:this})}}
     getCurrentTime(){return this.seconds||0}
     getDuration(){return 1200}
    }}
    window.onYouTubeIframeAPIReady()`})
   if(u.hostname==='www.youtube-nocookie.com')return route.fulfill({contentType:'text/html',body:'Test player'})
   if(u.hostname==='www.gstatic.com'){
    return route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:`
     export const initializeApp=()=>({}),getAuth=()=>({authStateReady:async()=>{}}),getFirestore=()=>({}),doc=()=>({})
     export const GoogleAuthProvider=class {},signOut=async()=>{},signInWithPopup=async()=>({user:{uid:'sample',displayName:'Sam',photoURL:'https://lh3.googleusercontent.com/sample'}})
     export function onSnapshot(ref,opts,cb){cb({metadata:{}});return ()=>{}}
     export async function runTransaction(db,fn){
      if(window.failOnce){window.failOnce=false;throw Error('interrupted')}
      const doc=await window.readDoc()
      let write
      const result=await fn({get:async()=>({exists:()=>!!doc,data:()=>doc}),set:(ref,data)=>write=data})
      if(write)await window.writeDoc(write)
      return result
     }
    `})
   }
   if(u.hostname==='lh3.googleusercontent.com')return route.fulfill({path:'icon-192.png'})
   if(!/^\/(index\.html|[a-z]+\.js|manifest\.webmanifest|icon-192\.png)$/.test(u.pathname))return route.abort()
   return route.fulfill({path:u.pathname.slice(1)})
  })
  await p.goto('https://study.example/index.html')
  if(guest)return p
  await p.click('#syncButton');await p.click('#cloudLogin')
  await saved(p)
  assert.ok(!await p.isVisible('#guestButton'))
  assert.ok(await p.isVisible('#cloudExit'))
  assert.match(await p.textContent('#greeting'),/Sam/)
  assert.equal(await p.locator('#avatar img').count(),1)
  await p.click('#syncClose')
  return p
 }
 const saved=p=>p.waitForFunction(()=>document.getElementById('cloudBadge').textContent.includes('Cloud saved'))
 const poll=p=>p.evaluate(()=>window.dispatchEvent(new Event('online')))
 const a=await device(1366)
 await a.click('#library')
 await a.fill('#libraryNote','Review SQL')
 await a.fill('[aria-label="Bookmark URL"]','https://example.org/sql')
 await a.getByText('Save bookmark',{exact:true}).click()
 await saved(a)
 await a.click('#panelClose')
 await a.click('#openHub')
 await a.fill('#hubFilter','calculus')
 await a.click('#ytResults .saveVideo')
 await saved(a)
 await a.click('#ytResults article button:first-child')
 await a.waitForFunction(()=>window.pauseLesson!==undefined)
 await a.evaluate(()=>window.pauseLesson(137))
 await saved(a)
 await a.click('#savedVideos')
 await saved(a)
 if(process.env.HUB_SHOTS)await a.locator('#videoPanel').screenshot({animations:'disabled',path:'../demo-shots/hublaptop.png'})
 await a.click('#closeVideos')
 const b=await device(390)
 await b.click('#openHub')
 await b.click('#savedVideos')
 assert.equal(await b.locator('#ytResults article').count(),1)
 await b.click('#resumeVideos')
 assert.match(await b.innerText('#ytResults'),/Resume 2:17/)
 if(process.env.HUB_SHOTS)await b.locator('#videoPanel').screenshot({animations:'disabled',path:'../demo-shots/hubphone.png'})
 await b.click('#ytResults article button:first-child')
 assert.match(await b.getAttribute('#ytViewer iframe','src'),/start=137/)
 await b.waitForFunction(()=>window.pauseLesson!==undefined)
 await b.evaluate(()=>window.pauseLesson(182))
 await saved(b)
 await b.click('#closeVideos')
 await poll(a);await saved(a)
 await a.click('#openHub');await a.click('#resumeVideos')
 assert.match(await a.innerText('#ytResults'),/Resume 3:02/)
 await a.click('#closeVideos')
 console.log('PASS laptop to phone video save and resume at 2:17, return at 3:02')
 await b.click('#library')
 assert.equal(await b.inputValue('#libraryNote'),'Review SQL')
 assert.equal(await b.getAttribute('#libraryList a','href'),'https://example.org/sql')
 await b.context().setOffline(true)
 await b.fill('#libraryNote','Review SQL again')
 assert.match(await b.textContent('#cloudBadge'),/Offline/)
 await b.context().setOffline(false)
 await saved(b)
 await b.click('#panelClose')
 await poll(a);await saved(a)
 await a.click('#library')
 assert.equal(await a.inputValue('#libraryNote'),'Review SQL again')
 await a.click('#panelClose');await a.click('#syncButton')
 assert.equal(await a.locator('#members .libraryRow').count(),2)
 await a.locator('#members').getByText('Disconnect',{exact:true}).click()
 await saved(a)
 await poll(b)
 await b.waitForFunction(()=>document.getElementById('cloudBadge').textContent.includes('disconnected remotely'))
 assert.equal(await b.locator('#avatar img').count(),0)
 console.log('PASS profile, notes in both directions, bookmark, two browsers and remote disconnect')
 const normal=stored
 for(const width of [390,820,1366]){
  stored=undefined
  const p=await device(width,true)
  await p.click('#library')
  await p.fill('#libraryNote','Guest note')
  await p.fill('[aria-label="Bookmark URL"]','https://example.org/guest')
  await p.getByText('Save bookmark',{exact:true}).click()
  await p.click('#panelClose')
  await p.evaluate(()=>{
   recordMinutes(state.topics[0],7,today(),'Manual')
   save()
   updateLesson({id:'abcdefghijk',title:'Guest lesson',channel:'Lessons'},{saved:true,seconds:137,duration:600})
   localStorage.setItem('sr.notes.Legacy','Old revision')
  })
  await p.click('#syncButton')
  if(width===820)await p.evaluate(()=>window.failOnce=true)
  await p.click('#cloudLogin')
  if(width===820){
   await p.waitForSelector('#retrySave')
   assert.equal(stored,undefined)
   assert.ok(await p.evaluate(()=>JSON.parse(localStorage['sr.library.sample.guestBackup']).pending))
   await p.click('#retrySave')
  }
  await saved(p)
  const check=()=>{
   const doc=JSON.parse(stored.payload)
   assert.equal(doc.log.length,1)
   assert.equal(doc.log[0].minutes,7)
   assert.equal(doc.shelf.items.length,5)
   assert.ok(doc.shelf.items.some(i=>i.text==='Guest note'))
   assert.ok(doc.shelf.items.some(i=>i.text==='Old revision'))
   assert.ok(doc.shelf.items.some(i=>i.url==='https://example.org/guest'))
   assert.ok(doc.shelf.items.some(i=>i.saved))
   assert.ok(doc.shelf.items.some(i=>i.seconds===137))
  }
  check()
  assert.match(await p.textContent('#migrationStatus'),/complete/)
  await p.click('#advancedSync > summary')
  assert.ok(await p.isVisible('#guestArchive'))
  await p.click('#cloudExit')
  await p.waitForSelector('#cloudLogin')
  await p.click('#cloudLogin')
  await saved(p)
  check()
  await p.close()
  console.log('PASS guest migration and repeat login',width)
 }
 stored=normal
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
