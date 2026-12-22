const test=require('node:test')
const assert=require('node:assert/strict')
const {safeLink,mergeShelf}=require('./library')
const device={id:'a',name:'Laptop'}
const request={device,registered:false,entries:[]}
test('links use HTTPS and exclude embedded credentials and scripts',()=>{
 assert.equal(safeLink('https://example.org'),'https://example.org/')
 for(const bad of ['javascript:alert(1)','file:///tmp','http://example.org','https://a:b@example.org'])assert.equal(safeLink(bad),'')
})
test('register, rename and disconnect a second browser before accepting its next upload',()=>{
 const first=mergeShelf(null,request)
 const second={...request,device:{id:'b',name:'Tablet'}}
 const both=mergeShelf(first,second)
 const after=mergeShelf(both,{...request,registered:true,rename:'Home computer',remove:'b'})
 assert.deepEqual(after.devices,[{id:'a',name:'Home computer'}])
 assert.ok(mergeShelf(after,{...second,registered:true,entries:[{id:'x'}]}).removed)
})
test('offline conflicts keep a copy, retries are idempotent and deleting a link keeps both notes',()=>{
 const note={id:'note:SQL',kind:'note',rev:'1',text:'Laptop'}
 const link={id:'link',kind:'link',rev:'2'}
 const a=mergeShelf(null,{...request,entries:[note,link]})
 const edit={...request,entries:[{...note,rev:'3',text:'Mobile'},{id:'link',deleted:true}]}
 const b=mergeShelf(a,edit)
 assert.deepEqual(b.items.map(i=>i.text),['Laptop','Mobile'])
 assert.deepEqual(mergeShelf(b,edit),b)
})
