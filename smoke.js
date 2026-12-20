const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studyrescue-'))
for(const file of ['plan.js','app.js'])fs.copyFileSync(file,path.join(dir,file))
const html=fs.readFileSync('index.html','utf8')+`
<script>
$('weekend').value=60
$('away').value=offset(today(),1)
$('add').click()
$('daily').value=60
$('setup').requestSubmit()
if(!$('hint').textContent.includes('60 min'))throw Error('budget')
document.querySelectorAll('#rescue button')[1].click()
if(!$('rescue').textContent.includes('gains')||state.daily!==60)throw Error('priority')
document.querySelector('#rescue button').click()
if(+$('daily').value!==70||state.daily!==60)throw Error('preview')
$('setup').requestSubmit()
if($('rescue').children.length)throw Error('apply')
$('daily').value=$('weekend').value=60
$('setup').requestSubmit()
document.querySelector('#list button').click()
if($('meter').value!==45)throw Error('done')
$('skip').click()
if(document.querySelector('#list button')||!$('hint').textContent.includes('75 min'))throw Error('skip')
$('skip').click()
$('undo').click()
if($('meter').value!==0)throw Error('undo')
$('dates').firstChild.click()
$('setup').requestSubmit()
if(state.off.length||schedule(state,today()).left.length)throw Error('restore date')
for(let i=1;i<=5;i++){
 $('sample').selectedIndex=i
 $('sample').onchange()
 $('setup').requestSubmit()
 if(state.topics.length!==6||state.topics[0].name!==examples[i][0])throw Error('sample')
}
document.title='PASS'
</script>`
const file=path.join(dir,'test.html')
fs.writeFileSync(file,html)
const out=require('node:child_process').execFileSync(process.argv[2],['--headless','--disable-gpu','--no-first-run','--user-data-dir='+path.join(dir,'profile'),'--dump-dom',require('url').pathToFileURL(file).href],{timeout:20000,stdio:['ignore','pipe','ignore']})
require('node:assert')(out.toString().includes('<title>PASS</title>'))
console.log('PASS: budget, done, skip, undo')





