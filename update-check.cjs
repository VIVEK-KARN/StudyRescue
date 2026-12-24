// Run against an isolated local site. No production data or network services required.
const {chromium}=require('playwright')
const http=require('node:http')
const assert=require('node:assert/strict')
const {read,build}=require('./release.cjs')
const next=build(name=>name==='studio.js'?read(name)+'\n// second release':read(name))
let version=1
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0].slice('/StudyRescue/'.length)||'index.html'
 if(!/^(vendor\/)?[\w.-]+\.(html|js|webmanifest|png)$/.test(file)){res.writeHead(404);return res.end()}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':file.endsWith('.png')?'image/png':'application/manifest+json')
 if(version===2&&file==='studio.js')return res.end('// partial upload')
 try{res.end(version>1?(next[file]??(file==='studio.js'?read(file)+'\n// second release':read(file))):read(file))}
 catch{res.writeHead(404);res.end()}
})
async function run(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port+'/StudyRescue/'
 const browser=await chromium.launch({executablePath:process.argv[2]})
 try{
  const ctx=await browser.newContext()
  const desktop=await ctx.newPage()
  const revision=p=>p.getAttribute('html','data-release')
  const check=p=>p.evaluate(()=>window.dispatchEvent(new Event('online')))
  const ready=p=>p.waitForFunction(()=>navigator.serviceWorker.controller)
  await desktop.goto(url);await ready(desktop)
  const old=await revision(desktop)
  const phone=await ctx.newPage()
  await phone.setViewportSize({width:390,height:820})
  await phone.goto(url);await ready(phone)
  await phone.click('#edit')
  await phone.fill('#planName','Keep my draft')
  version=2
  await desktop.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   const failed=new Promise(resolve=>reg.addEventListener('updatefound',()=>{
    const worker=reg.installing
    worker.addEventListener('statechange',()=>{if(worker.state==='redundant')resolve()})
   },{once:true}))
   await reg.update()
   await failed
  })
  await desktop.reload()
  assert.equal(await revision(desktop),old)
  console.log('PASS rejected partial release')
  version=3
  await desktop.waitForLoadState('load')
  await desktop.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await check(desktop)
  const changed=p=>p.waitForFunction(prev=>document.documentElement.dataset.release!==prev,old)
  await changed(desktop)
  assert.equal(await phone.inputValue('#planName'),'Keep my draft')
  assert.equal(await revision(phone),old)
  await phone.click('#cancel')
  await changed(phone)
  assert.equal(await revision(phone),await revision(desktop))
  await ctx.setOffline(true)
  await phone.reload()
  await phone.waitForSelector('#openSplit')
  assert.equal(await revision(phone),await revision(desktop))
  console.log('PASS automatic update, preserved draft, delayed phone update and offline reopening')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
