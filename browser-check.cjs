const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),http=require('node:http')
const files={'index.html':'text/html','plan.js':'text/javascript','app.js':'text/javascript','sw.js':'text/javascript','manifest.webmanifest':'application/manifest+json','icon-192.png':'image/png','icon-512.png':'image/png'}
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
 for(const width of [1366,390,320]){
  const context=await browser.newContext({viewport:{width,height:width>500?880:780},hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'})
  const page=await context.newPage()
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  const click=id=>width<500?page.tap('#'+id):page.click('#'+id)
  async function fits(){
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth)),'overflow '+width)
  }
  await fits()
  const capture=async name=>{
   if(process.env.PREVIEWS && width!==320)await page.waitForTimeout(400).then(()=>page.screenshot({path:'docs/'+name+'-'+width+'.png'}))
  }
  await capture('dashboard')
  if(width>980){
   await click('collapse');await fits();await click('collapse')
  }
  await click('tour')
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'Next',exact:true}).click()
  await fits();await click('panelClose')
  await click('prefsTab')
  await page.fill('#userName','Alex')
  await page.selectOption('#theme','dark')
  await page.getByText('Save settings',{exact:true}).click()
  await page.reload()
  assert.match(await page.textContent('#greeting'),/Alex/)
  await capture('night')
  await click('monthTab')
  await fits();await capture('month')
  const tomorrow=await page.evaluate(()=>offset(today(),1))
  if(width>980&&tomorrow.slice(-2)!=='01'){
   await page.locator('#panel [draggable]').first().dragTo(page.locator('#monthGrid button[aria-label^="'+tomorrow+'"]'))
  }else{
   await page.locator('#panel input[type=date]').first().fill(tomorrow)
   await page.getByText('Move',{exact:true}).first().click()
  }
  assert.match(await page.textContent('#panelBody'),/Pinned/)
  await page.getByText('Unpin',{exact:true}).click()
  await click('panelClose')
  await click('awardsTab');await fits();await click('panelClose')
  await click('focusTab')
  await page.getByText('Pomodoro',{exact:false}).first().click()
  assert.equal(await page.textContent('#clock'),'25:00')
  await click('expand')
  await fits()
  for(const kind of ['rain','keys','ocean'])await page.selectOption('#sound',kind)
  assert.equal(await page.textContent('#soundStatus'),'')
  await click('toggle')
  await click('toggle')
  await click('expand')
  await page.evaluate(()=>{
   const data=JSON.parse(localStorage.studyrescue1)
   data.timer.end=Date.now()-10000
   localStorage.studyrescue1=JSON.stringify(data)
  })
  await page.reload()
  assert.equal(await page.textContent('#panelTitle'),'Take a break')
  await click('panelClose')
  assert.equal(await page.textContent('#todayTime'),'25 min')
  await click('undo')
  await click('prefsTab')
  await page.selectOption('#theme','light')
  await page.getByText('Save settings',{exact:true}).click()
  await click('install')
  await page.waitForFunction(()=>document.querySelector('#offlineStatus').textContent.includes('Ready offline'))
  await fits();await click('panelClose')
  await click('focus')
  await page.reload()
  assert.ok(await page.isVisible('#session'))
  await click('toggle')
  await page.reload()
  assert.equal(await page.textContent('#toggle'),'Resume')
  await click('toggle')
  await page.evaluate(()=>{
   const data=JSON.parse(localStorage.studyrescue1)
   data.timer.end=Date.now()-10000
   localStorage.studyrescue1=JSON.stringify(data)
  })
  await page.reload()
  await page.reload()
  assert.equal(await page.textContent('#todayTime'),'45 min')
  await click('analytics')
  await capture('analytics')
  await fits()
  assert.equal(await page.locator('#heat button').count(),28)
  await click('panelClose')
  await click('emergency')
  await fits()
  await page.locator('#panel input').last().check()
  await capture('rescue')
  await page.locator('#panel .primary').click()
  assert.equal(await page.textContent('#next'),'Error review')
  await page.evaluate(()=>{
   const data=JSON.parse(localStorage.studyrescue1)
   data.log.push({name:'Error review',day:'2020-01-01',minutes:45})
   localStorage.studyrescue1=JSON.stringify(data)
  })
  await page.reload()
  await click('revision')
  await fits()
  await page.getByRole('button',{name:'Hard',exact:true}).click()
  assert.ok((await page.textContent('#panel')).includes('2/4'))
  await click('panelClose')
  await context.setOffline(true)
  await page.goto(url)
  assert.ok(await page.isVisible('#analytics'))
  await click('revision')
  assert.ok((await page.textContent('#panel')).includes('2/4'))
  assert.deepEqual(errors,[])
  console.log('PASS',width,'reload, pause, expiry, analytics, rescue, revision, offline')
  await context.close()
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
