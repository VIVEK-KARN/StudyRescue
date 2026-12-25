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

test('guest merge is repeatable, preserves conflicting notes, and respects later edits',()=>{
 const at=Date.now()
 const note={id:'note:A',kind:'note',topic:'A',text:'cloud',rev:'a',at}
 const link={id:'l',kind:'link',topic:'A',url:'https://example.org/',rev:'b'}
 const progress={id:'video:seconds:abc',kind:'video',videoId:'abc',seconds:42,rev:'c',at}
 const guest={id:'batch',entries:[{...note,text:'guest',rev:'d'},{...link,id:'x',rev:'e'},{...progress,seconds:7,at:at-10},
  {id:'video:saved:abc',videoId:'abc',kind:'video',saved:true,rev:'f',at}]}
 const cloud=mergeShelf(null,{...request,entries:[note,link,progress]})
 const first=mergeShelf(cloud,{...request,guest})
 assert.equal(first.items.length,5)
 assert.equal(first.items.find(i=>i.kind==='copy').text,'guest')
 assert.equal(first.items.find(i=>i.id===progress.id).seconds,42)
 assert.deepEqual(mergeShelf(first,{...request,guest}),first)
 const second=mergeShelf(first,{...request,guest:{...guest,id:'retry'}})
 assert.deepEqual(second.items,first.items)
 const removed=mergeShelf(first,{...request,entries:[{id:'l',deleted:true,rev:'del'}]})
 assert.deepEqual(mergeShelf(removed,{...request,guest}),removed)
})
test('guest import fails safely at the library limit',()=>{
 const before=mergeShelf(null,request)
 assert.throws(()=>mergeShelf(before,{...request,guest:{id:'big',entries:[{kind:'note',text:'x'.repeat(350001)}]}}),/capacity/)
 assert.deepEqual(before.items,[])
})
test('same plan combines distinct sessions once and flags ambiguous plans',()=>{
 const {guestPlan}=require('./cloud')
 const row={name:'A',at:1,minutes:10}
 const local={version:'a',topics:[{name:'A',minutes:60}],log:[row]}
 const remote={...local,version:'b',log:[row,{...row,at:2}]}
 assert.equal(guestPlan(local,remote,'c').log.length,2)
 for(const change of [{timer:{}},{daily:10},{log:[{...row,at:2,minutes:60}]},{log:[{...row,minutes:12}]}])
  assert.equal(guestPlan(local,{...remote,...change},'c'),undefined)
})
