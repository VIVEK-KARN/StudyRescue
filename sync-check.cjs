const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),http=require('node:http')
const files={'library.js':'text/javascript','studio.js':'text/javascript','cloud.js':'text/javascript','sync.js':'text/javascript','vendor/qrcode.js':'text/javascript','vendor/peerjs.min.js':'text/javascript','index.html':'text/html','plan.js':'text/javascript','app.js':'text/javascript','sw.js':'text/javascript','manifest.webmanifest':'application/manifest+json','icon-192.png':'image/png','icon-512.png':'image/png'}
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0].slice('/StudyRescue/'.length)||'index.html'
 if(!Object.hasOwn(files,file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',files[file])
 res.end(fs.readFileSync(file))
})
async function run(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url=process.argv[3]||'http://127.0.0.1:'+server.address().port+'/StudyRescue/'
 const browser=await chromium.launch({executablePath:process.argv[2],headless:true})
 try{
  const a=await browser.newPage({viewport:{width:1366,height:900}})
  const b=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  for(const p of [a,b]){
   p.setDefaultTimeout(18000)
   p.on('pageerror',e=>console.error(e.message))
   p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,90))})
   await p.goto(url)
  }
  try{
   await a.click('#focus')
   await a.click('#timerSync');await a.click('#advancedSync > summary')
   await a.click('#hostPair')
   await a.waitForFunction(()=>document.querySelector('#deviceStatus').textContent.startsWith('Ready'))
   const code=await a.inputValue('#inviteCode')
   await b.tap('#syncButton');await b.tap('#advancedSync > summary')
   await b.fill('#joinCode',code)
   await b.tap('#joinPair')
   await b.tap('#takeRemote')
   const synced=async p=>p.waitForFunction(()=>document.querySelector('#deviceStatus').textContent.startsWith('Synced'))
   await synced(a);await synced(b)
   console.log('PASS initial link')
   for(const p of [a,b])await p.click('#syncClose')
   assert.ok(await b.isVisible('#session'))
   const snapshot=p=>p.evaluate(()=>JSON.parse(localStorage.studyrescue1))
   assert.equal((await snapshot(a)).timer.end,(await snapshot(b)).timer.end)
   await b.tap('#toggle')
   await a.waitForFunction(()=>document.querySelector('#toggle').textContent==='Resume')
   console.log('PASS shared deadline and pause')
   await b.fill('#minutes','17')
   await b.tap('#record .primary')
   await a.waitForFunction(()=>document.querySelector('#todayTime').textContent==='17 min')
   assert.equal((await snapshot(a)).log.length,1)
   await a.click('#undo')
   await b.waitForFunction(()=>document.querySelector('#todayTime').textContent==='0 min')
   console.log('PASS phone-to-laptop log and laptop-to-phone undo')
   await synced(a)
   await b.goto('about:blank')
   await a.click('#focus')
   await a.click('#toggle')
   await b.goto(url)
   await synced(b)
   assert.equal((await snapshot(b)).timer.running,false)
   console.log('PASS reconnect receives paused timer')
   await b.goto('about:blank')
   await a.fill('#minutes','11')
   await a.click('#record .primary')
   await b.addInitScript(()=>{
    const data=JSON.parse(localStorage.studyrescue1)
    data.version='synthetic-offline-version'
    data.name='Separate offline edit'
    localStorage.studyrescue1=JSON.stringify(data)
   })
   await b.goto(url)
   await b.waitForSelector('#takeRemote')
   assert.ok((await b.textContent('#localSummary')).includes('Separate offline edit'))
   await b.tap('#takeRemote')
   await synced(b)
   assert.equal((await snapshot(b)).log[0].minutes,11)
   assert.equal(await b.evaluate(()=>JSON.parse(localStorage['sr.previous.1']).name),'Separate offline edit')
   console.log('PASS conflicting edits require a choice and preserve previous copy')
   await b.tap('#unlink')
   assert.equal(await b.evaluate(()=>localStorage.getItem('sr.pair.1')),null)
  }finally{
   for(const p of [a,b])console.log(await p.textContent('#deviceStatus'))
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
