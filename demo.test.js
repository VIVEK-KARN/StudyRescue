const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
test('demo, chapter labels, downloads and public links agree',()=>{
 const page=fs.readFileSync('index.html','utf8')
 const url=page.match(/id="demoVideo"[^>]*src="([^"]+)"/)[1]
 assert.ok(page.includes('href="'+url+'" download'))
 for(const file of ['README.md','EVIDENCE.md'])assert.ok(fs.readFileSync(file,'utf8').includes('https://studyrescue.web.app/'+url))
 const mp4=fs.readFileSync(url.split('?')[0])
 assert.equal(mp4.toString('ascii',4,8),'ftyp')
 const chapters=[...page.matchAll(/data-time="(\d+)">(\d+):(\d+)/g)]
 assert.equal(chapters.length,13)
 let last=-1
 for(const [,seconds,min,sec] of chapters){
  assert.equal(+seconds,60*min+Number(sec))
  assert.ok(+seconds>last&&+seconds<90)
  last=+seconds
 }
})
