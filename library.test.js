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

const {findStudy}=require('./library')
test('search ranks exact topics and matches note text and topic together',()=>{
 const note={type:'Note',title:'Database',detail:'practice SQL every day'}
 const topic={type:'Topic',title:'SQL'}
 assert.deepEqual(findStudy([note,topic],'sql').map(e=>e.type),['Topic','Note'])
 assert.equal(findStudy([note,topic],'DATABASE sql','Note').length,1)
 assert.equal(findStudy([note,topic],'practice','Topic').length,0)
})
test('search starts with actions only and brings long note matches into view',()=>{
 const rows=[{type:'Action',title:'What if?'},{type:'Note',title:'Plan',detail:'x'.repeat(600)+'recovery'}]
 assert.equal(findStudy(rows,'').length,1)
 assert.match(findStudy(rows,'recovery')[0].snippet,/recovery/)
})

test('offline progress cannot undo later playback or a Watch later removal',()=>{
 const at=Date.now()
 const progress={id:'video:seconds:abc',kind:'video',seconds:137,rev:'p1',at}
 const saved={id:'video:saved:abc',kind:'video',saved:true,rev:'s1',at}
 const first=mergeShelf(null,{...request,entries:[progress,saved]})
 const latest={...progress,seconds:182,base:'p1',rev:'p2',at:at+10}
 const current=mergeShelf(first,{...request,entries:[latest,{...saved,saved:false,rev:'s2',at:at+10}]})
 const delayed=mergeShelf(current,{...request,entries:[{...progress,rev:'old',at:at+1},saved]})
 assert.equal(delayed.items.find(i=>i.id===progress.id).seconds,182)
 assert.equal(delayed.items.find(i=>i.id===saved.id).saved,false)
 const rewind=mergeShelf(delayed,{...request,entries:[{...progress,base:'p2',rev:'p3',seconds:80,at:at+12}]})
 assert.equal(rewind.items.find(i=>i.id===progress.id).seconds,80)
})
