const fs=require('node:fs')
const {createHash}=require('node:crypto')
const names=['index.html','plan.js','app.js','sync.js','library.js','studio.js','cloud.js','vendor/qrcode.js','vendor/peerjs.min.js','manifest.webmanifest','icon-192.png','icon-512.png']
const read=name=>name.endsWith('.png')?fs.readFileSync(name):fs.readFileSync(name,'utf8').replaceAll('\r\n','\n')
const digest=bytes=>createHash('sha256').update(bytes).digest('base64')
function build(load=read){
 const base=load('sw.js').replace(/^const release=.*$/m,"const release='pending'").replace(/^const checksums=.*$/m,'const checksums={}')
 const page=load('index.html').replace(/data-release="[^"]+"/,'data-release="pending"').replaceAll(/\.js\?sr=[\w-]+/g,'.js?sr=pending')
 const files=Object.fromEntries(names.map(name=>[name,name==='index.html'?page:load(name)]))
 const hashes=Object.fromEntries(names.map(name=>[name,digest(files[name])]))
 const id=createHash('sha256').update(base+JSON.stringify(hashes)).digest('hex').slice(0,16)
 const html=page.replace('data-release="pending"','data-release="'+id+'"').replaceAll('.js?sr=pending','.js?sr='+id)
 hashes['index.html']=digest(html)
 return {'index.html':html,'sw.js':base.replace("release='pending'","release='"+id+"'").replace('checksums={}','checksums='+JSON.stringify(hashes))}
}
module.exports={build,read}
if(require.main===module)for(const [name,content] of Object.entries(build()))fs.writeFileSync(name,content)
