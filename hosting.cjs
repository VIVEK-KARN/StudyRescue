// Stage only public application files. Do not expose repo metadata or local settings.
const fs=require('node:fs'), path=require('node:path')
const {build,read}=require('./release.cjs')
for(const [file,content] of Object.entries(build())){
 if(read(file)!==content)throw Error('Refresh the release first with node release.cjs')
}
const files=Object.keys(JSON.parse(read('sw.js').match(/^const checksums=(.+)$/m)[1]))
files.push('sw.js','feedback.html','docs/study-sites.html','docs/study-sites.txt','docs/StudyRescue-Demo.mp4','vendor/peerjs-LICENSE.txt','vendor/qrcode-LICENSE.txt')
const dest='hosting-dist'
const allowed=new Set([...files,'docs','vendor'])
if(fs.existsSync(dest)){
 for(const f of fs.readdirSync(dest,{recursive:true})){
  if(!allowed.has(f.replaceAll('\\','/'))||fs.lstatSync(path.join(dest,f)).isSymbolicLink())throw Error('Unexpected staging file '+f)
 }
}
for(const file of files){
 const target=path.join(dest,file)
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(target,file.endsWith('.mp4')?fs.readFileSync(file):read(file))
}
console.log('Staged',files.length,'public files')
