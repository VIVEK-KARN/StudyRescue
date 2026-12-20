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
document.title='PASS'
</script>`
const file=path.join(dir,'test.html')
fs.writeFileSync(file,html)
const out=require('node:child_process').execFileSync(process.argv[2],['--headless','--disable-gpu','--no-first-run','--user-data-dir='+path.join(dir,'profile'),'--dump-dom',require('url').pathToFileURL(file).href],{timeout:20000,stdio:['ignore','pipe','ignore']})
require('node:assert')(out.toString().includes('<title>PASS</title>'))
console.log('PASS: budget, done, skip, undo')




