const test=require('node:test')
const assert=require('node:assert/strict')
const {cloudDecision}=require('./cloud')
const a={version:'a'},b={version:'b',parents:['a']},c={version:'c',parents:['a']}
test('first connection imports over untouched example only',()=>{
 assert.equal(cloudDecision({demo:true,log:[]},a,null),'download')
 assert.equal(cloudDecision({log:[]},a,null),'conflict')
 assert.equal(cloudDecision(a,null,null),'upload')
})
test('sequential devices receive new revisions and avoid duplicate timer writes',()=>{
 assert.equal(cloudDecision(a,b,'a'),'download')
 assert.equal(cloudDecision(b,a,'a'),'upload')
 assert.equal(cloudDecision(b,b,'a'),'same')
})
test('divergent edits or cloud deletion require a choice',()=>{
 assert.equal(cloudDecision(b,c,'a'),'conflict')
 assert.equal(cloudDecision(b,null,'a'),'conflict')
})
