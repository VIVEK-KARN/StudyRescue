const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studyrescue-'))
for(const file of ['plan.js','app.js','sync.js'])fs.copyFileSync(file,path.join(dir,file))
const html=fs.readFileSync('index.html','utf8')+`
<script>
window.onerror=message=>document.title=String(message)
$('switchScene').click()
if(orbit)throw Error('sunrise')
$('switchScene').click()
if(!orbit)throw Error('orbit')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
const moving=()=>$('satellite').getAnimations().length
if(moving()!==(reducedMotion?0:1))throw Error('orbit animation')
if(!reducedMotion){
 $('motion').click()
 if(moving())throw Error('pause orbit')
 $('motion').click()
 if(!moving())throw Error('restart orbit')
}
const motion=getComputedStyle($('scene')).animationName
if(matchMedia('(prefers-reduced-motion: reduce)').matches?motion!=='none':motion!=='panorama')throw Error('motion preference')
function checkWidth(){
 if(document.documentElement.scrollWidth>innerWidth || ($('editor').open && $('editor').scrollWidth>$('editor').clientWidth))throw Error('overflow')
}
checkWidth()
if($('bars').children.length!==7)throw Error('chart')
$('calendar').click()
if(!$('alerts').open||!$('alarmNotice').textContent.includes('scheduled')||$('alerts').scrollWidth>$('alerts').clientWidth)throw Error('reminders')
$('closeAlerts').click()
$('arrange').click()
checkWidth()
const snapshot=JSON.stringify(state)
const metric=document.querySelector('.metrics')
const original=metric.firstElementChild
original.querySelector('.grip').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
if(metric.children[1]!==original)throw Error('move')
$('flip').click()
if(!document.querySelector('.flipped'))throw Error('flip')
$('restore').click()
$('finish').click()
if(metric.firstElementChild!==original||!$('tools').hidden)throw Error('reset')
if(snapshot!==JSON.stringify(state))throw Error('plan changed')
$('edit').click()
checkWidth()
$('daily').value=99
$('cancel').click()
$('edit').click()
if(!$('editor').open||+$('daily').value!==45)throw Error('cancel')
$('weekend').value=60
$('away').value=offset(today(),1)
$('add').click()
$('daily').value=60
$('setup').requestSubmit()
if(!$('hint').textContent.includes('60 min'))throw Error('budget')
if($('margin').textContent!=='1h')throw Error('shortfall')
$('bars').children[1].click()
if(!$('dayDetail').textContent.includes('Kept free'))throw Error('day')
$('bars').children[0].click()
checkWidth()
document.querySelectorAll('#rescue button')[1].click()
if(!$('rescue').textContent.includes('gains')||state.daily!==60)throw Error('priority')
document.querySelector('#rescue button').click()
if(+$('daily').value!==70||state.daily!==60)throw Error('preview')
$('setup').requestSubmit()
if($('rescue').children.length)throw Error('apply')
const realNow=Date.now
let fake=realNow()
Date.now=()=>fake
$('focus').click()
fake+=12*60000
$('toggle').click()
if(+$('minutes').value!==12)throw Error('elapsed')
fake+=20*60000
detachTimer()
state=JSON.parse(localStorage.getItem(key))
restoreTimer()
if($('toggle').textContent!=='Resume'||+$('minutes').value!==12)throw Error('lost paused timer')
$('toggle').click()
if($('clock').textContent!=='33:00')throw Error('pause counted')
detachTimer()
fake+=90*60000
state=JSON.parse(localStorage.getItem(key))
restoreTimer()
restoreTimer()
if($('session').open||state.log.length!==1||state.log[0].source!=='Timer'||$('todayTime').textContent!=='45 min'||$('streak').textContent!=='1 day')throw Error('auto log')
$('undo').click()
if($('totalTime').textContent!=='0 min')throw Error('time reset')
Date.now=realNow
$('focus').click()
if(!$('session').open||$('clock').textContent!=='45:00')throw Error('timer')
$('toggle').click()
if($('toggle').textContent!=='Resume')throw Error('pause')
$('toggle').click()
$('minutes').value=12
$('record').requestSubmit()
if($('meter').value!==12||$('session').open)throw Error('partial')
if(parseFloat(document.querySelector('.topicTrack b').style.width)!==20)throw Error('topic percentage')
$('undo').click()
document.getElementById('edit').click()
$('daily').value=$('weekend').value=60
$('setup').requestSubmit()
document.querySelector('#list button').click()
if($('meter').value!==45)throw Error('done')
if($('reward').hidden||!$('reward').textContent.includes('45 min logged'))throw Error('feedback')
if(reducedMotion&&$('reward').querySelector('i'))throw Error('reduced animation')
$('skip').click()
if(document.querySelector('#list button')||!$('hint').textContent.includes('75 min'))throw Error('skip')
$('skip').click()
$('undo').click()
if($('meter').value!==0)throw Error('undo')
$('dates').firstChild.click()
$('setup').requestSubmit()
if(state.off.length||schedule(state,today()).left.length)throw Error('restore date')
for(let i=1;i<=5;i++){
document.getElementById('edit').click()
 $('sample').selectedIndex=i
 $('sample').dispatchEvent(new Event('change'))
 if($('sample').selectedIndex!==i)throw Error('selection reset')
 $('setup').requestSubmit()
 if(state.topics.length!==6||state.topics[0].name!==examples[i][0])throw Error('sample')
 $('edit').click()
 if($('sample').selectedIndex!==i)throw Error('selection lost on reopen')
 $('raw').value+=' extra'
 $('raw').dispatchEvent(new Event('input'))
 if($('sample').selectedIndex!==0)throw Error('custom label')
 $('cancel').click()
}
checkWidth()
$('edit').click()
const choose=i=>{
 $('sample').selectedIndex=i
 $('sample').dispatchEvent(new Event('change'))
}
choose(0)
if($('sample').options[0].disabled||$('raw').value)throw Error('custom unavailable')
const draft=['SQL basics | 45','SQL joins | 60','Practice questions | 45'].join(String.fromCharCode(10))
$('raw').value=draft
$('raw').dispatchEvent(new Event('input'))
choose(2)
choose(0)
if($('raw').value!==draft)throw Error('draft lost')
$('setup').requestSubmit()
$('edit').click()
if($('sample').selectedIndex!==0||$('raw').value!==draft||schedule(state,today()).total!==150)throw Error('custom save')
$('cancel').click()
const saved=JSON.stringify(state)
$('help').click()
if(!$('guide').open||!$('result').textContent.includes('30 min spare')||$('guide').scrollWidth>$('guide').clientWidth)throw Error('guide')
$('miss').click()
if(!$('result').textContent.includes('30 more'))throw Error('skip lesson')
$('catchUp').click()
if(!$('result').textContent.includes('Everything fits'))throw Error('recover lesson')
$('useSQL').click()
if($('raw').value!==draft||$('planName').value!=='SQL interview')throw Error('import')
$('cancel').click()
if(JSON.stringify(state)!==saved)throw Error('example changed saved plan')
$('edit').click()
$('planName').value='Custom goal'
$('raw').value='Excel | 35'
$('raw').dispatchEvent(new Event('input'))
$('setup').requestSubmit()
$('edit').click()
if($('planName').value!=='Custom goal'||$('raw').value!=='Excel | 35')throw Error('custom edit')
document.title='PASS';parent.postMessage('PASS','*')
</script>`
let file=path.join(dir,'test.html')
fs.writeFileSync(file,html)
if(process.argv[3]){
 const width=parseInt(process.argv[3],10)
 file=path.join(dir,'frame.html')
 fs.writeFileSync(file,'<!doctype html><title>WAIT</title><iframe width="'+width+'" height="844" src="test.html"></iframe><script>onmessage=e=>{if(e.data==="PASS")document.title="PASS"}</script>')
}
const out=require('node:child_process').execFileSync(process.argv[2],['--headless',...(process.argv[4]==='reduce'?['--force-prefers-reduced-motion']:[]),'--window-size='+(process.argv[3]||'1366,900'),'--disable-gpu','--no-first-run','--user-data-dir='+path.join(dir,'profile'),'--dump-dom',require('url').pathToFileURL(file).href],{timeout:20000,stdio:['ignore','pipe','ignore']})
async function verify(){
 if(out.length){
  require('node:assert')(out.toString().includes('<title>PASS</title>'),out.toString().match(/<title>.*?<\/title>/)?.[0])
 }else{
  const browser=await require('playwright').chromium.launch({executablePath:process.argv[2]})
  try{
   const page=await browser.newPage({reducedMotion:process.argv[4]==='reduce'?'reduce':'no-preference'})
   page.on('pageerror',e=>console.error(e.message))
   await page.goto(require('url').pathToFileURL(file).href)
   await page.waitForFunction(()=>document.title==='PASS',null,{timeout:4000})
  }finally{await browser.close()}
 }
 console.log('PASS: budget, done, skip, undo, recovery and guide')
}
verify().catch(e=>{console.error(e);process.exitCode=1})
