const {test}=require('node:test')
const assert=require('node:assert/strict')
const {build,read}=require('./release.cjs')
test('offline files match the published release',()=>{
 for(const [name,content] of Object.entries(build()))assert.ok(read(name)===content,'Run node release.cjs before publishing '+name)
})
