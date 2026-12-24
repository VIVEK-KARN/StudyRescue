// Library changes and browser membership share the owner's existing Firestore document.
// Keep them separate from planner revisions so typing cannot reset a running timer.
function safeLink(value){
 try{
  const url=new URL(value)
  if(url.protocol==='https:'&&!url.username&&!url.password&&url.href.length<=2048)return url.href
 }catch{}
 return ''
}
function mergeShelf(previous,request){
 const {device,registered,remove,entries}=request
 let devices=previous?.devices||[],items=previous?.items||[]
 if(registered&&!devices.some(d=>d.id===device.id))return {removed:true}
 if(!registered&&!devices.some(d=>d.id===device.id))devices=[...devices,device]
 if(remove)devices=devices.filter(d=>d.id!==remove)
 if(request.rename)devices=devices.map(d=>d.id===device.id?{...d,name:request.rename}:d)
 for(const entry of entries){
  const prior=items.find(i=>i.id===entry.id)
  if(prior?.rev===entry.rev)continue
  // Independent save and position revisions. A delayed offline edit must not
  // roll back a newer edit from another browser, including a removal.
  if(entry.kind==='video'&&prior&&prior.rev!==entry.base&&prior.at>entry.at)continue
  // Preserve both versions of a note if two offline browsers edited it.
  if(entry.kind==='note'&&prior&&prior.rev!==entry.base&&prior.text!==entry.text){
   const copyId='copy:'+prior.rev
   if(!items.some(i=>i.id===copyId))items=[...items,{...prior,id:copyId,kind:'copy'}]
  }
  items=items.filter(i=>i.id!==entry.id)
  if(!entry.deleted)items.push(entry)
 }
 const cutoff=Date.now()-28*86400000
 return {devices,items:items.filter(i=>i.kind!=='video'||i.at>cutoff)}
}
if(typeof module!=='undefined')module.exports={safeLink,mergeShelf,findStudy}
else window.shelf=createShelf()

function createShelf(){
 const marker='sr.cloud.user'
 const read=(id,fallback)=>{try{return JSON.parse(localStorage.getItem(id))||fallback}catch{return fallback}}
 const uid=()=>{try{return localStorage.getItem(marker)||'guest'}catch{return 'guest'}}
 const uuid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 const namespace=()=>'sr.library.'+uid()
 const local=()=>read(namespace(),{items:[],pending:[]})
 const deviceKey=()=>namespace()+'.session'
 let devices=[],device,remove,rename,delay
 const label=()=>/Android|iPhone|Mobile/i.test(navigator.userAgent)?'Mobile':'Computer'
 function attach(account){
  window.googleProfile=account
  greet()
  device=read(deviceKey(),null)
  if(!device){
   device={id:uuid(),name:label(),since:Date.now()}
   localStorage.setItem(deviceKey(),JSON.stringify(device))
  }
  refresh()
 }
 function detach(){
  localStorage.removeItem(deviceKey())
  window.googleProfile=null
  devices=[];device=remove=rename=null
  clearTimeout(delay)
  greet()
  $('members').replaceChildren()
 }
 function request(){
  return {device,registered:!!device.registered,entries:local().pending,remove,rename}
 }
 function accept(data,sent){
  if(sent.remove===remove)remove=null
  if(sent.rename===rename)rename=null
  const localVideoBefore=local().items.filter(i=>i.kind==='video')
  const {pending}=local()
  const rest=pending.filter(p=>!sent.entries.some(e=>e.rev===p.rev)).map(p=>{
   const earlier=sent.entries.find(e=>e.id===p.id)
   return earlier?{...p,base:earlier.rev}:p
  })
  const items=data.items.filter(i=>!rest.some(p=>p.id===i.id)).concat(rest.filter(p=>!p.deleted))
  localStorage.setItem(namespace(),JSON.stringify({items,pending:rest}))
  device={...device,registered:true}
  localStorage.setItem(deviceKey(),JSON.stringify(device))
  if(JSON.stringify(localVideoBefore)!==JSON.stringify(items.filter(i=>i.kind==='video')))document.dispatchEvent(new Event('videoschanged'))
  devices=data.devices
  drawDevices()
  refresh()
  return rest.length>0
 }
 function syncSoon(wait){
  if(uid()==='guest')return
  clearTimeout(delay)
  document.dispatchEvent(new Event('librarypending'))
  delay=setTimeout(flush,wait)
 }
 function flush(){
  clearTimeout(delay)
  if(uid()!=='guest'&&local().pending.length)document.dispatchEvent(new Event('syncchange'))
 }
 window.addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 function put(item,wait=0){
  const data=local(),old=data.items.find(i=>i.id===item.id)
  const queued=data.pending.find(i=>i.id===item.id)
  const entry={...item,rev:uuid(),base:queued?queued.base:(item.base??old?.rev),at:Date.now()}
  const items=data.items.filter(i=>i.id!==entry.id)
  if(!entry.deleted)items.push(entry)
  const pending=data.pending.filter(i=>i.id!==entry.id)
  if(uid()!=='guest')pending.push(entry)
  if(JSON.stringify(items).length>350000){alert('Library full. Remove old links or shorten notes first.');return false}
  try{localStorage.setItem(namespace(),JSON.stringify({items,pending}))}
  catch{alert('Storage full. Copy your changes before closing.');return false}
  syncSoon(wait)
  return true
 }
 function drawDevices(){
  const box=$('members')
  box.replaceChildren()
  add(box,'h3','Connected browsers · '+devices.length)
  add(box,'small','Disconnect stops app sync on the next connection. Local copies remain. This does not revoke Google access.')
  for(const d of devices){
   const row=add(box,'div','')
   row.className='libraryRow'
   const current=d.id===device.id
   add(row,'strong',d.name+(current?' · This browser':''))
   add(row,'small','Linked '+new Date(d.since).toLocaleString())
   action(row,current?'Rename':'Disconnect',()=>{
    if(current){
     const name=prompt('Name this browser',d.name)?.trim().slice(0,36)
     if(!name)return
     rename=name
    }else{
     if(!confirm('Stop sync on '+d.name+' next time it connects?'))return
     remove=d.id
    }
    document.dispatchEvent(new Event('syncchange'))
   })
  }
 }
 function bindNote(field,status,topic){
  const id='note:'+topic
  const current=local().items.find(i=>i.id===id)
  let legacy=''
  try{legacy=localStorage.getItem('sr.notes.'+topic)||''}catch{}
  field.value=current?.text??(uid()==='guest'?legacy:'')
  status.textContent=uid()==='guest'?'Saved locally while signed out':'Notes sync after you stop typing.'
  field.dataset.revision=current?.rev||''
  field.oninput=()=>{
   if(!put({kind:'note',id,topic,text:field.value,base:field.dataset.revision},1500)){status.textContent='Unsaved changes';return}
   field.dataset.revision=local().items.find(i=>i.id===id).rev
   status.textContent=uid()==='guest'?'Saved locally':'Saved locally · waiting for cloud'
  }
  field.onblur=()=>{
   flush()
   const latest=local().items.find(i=>i.id===id)
   if(uid()!=='guest'&&field.dataset.revision!==(latest?.rev||'')){
    field.value=latest?.text||''
    field.dataset.revision=latest?.rev||''
    status.textContent='Updated from library'
   }
  }
 }
 function bookmark(topic,value,title){
  const url=safeLink(value)
  if(!url){alert('Enter an HTTPS link without a username or password.');return false}
  const old=local().items.find(i=>i.topic===topic&&i.url===url)
  return put({id:old?.id||uuid(),kind:'link',url,topic,title:title.trim().slice(0,100)||new URL(url).hostname})
 }
 function renderList(box,topic){
  box.replaceChildren()
  const list=local().items.filter(i=>i.topic===topic&&i.kind!=='note').reverse()
  if(!list.length)add(box,'small','No saved links for this topic yet.')
  for(const item of list){
   const row=add(box,'div','')
   row.className='libraryRow'
   if(item.kind==='copy'){
    add(row,'strong','Conflicting note · '+new Date(item.at).toLocaleString())
    add(row,'p',item.text).style.whiteSpace='pre-wrap'
   }else if(safeLink(item.url)){
    const a=add(row,'a',item.title+' ↗')
    a.href=safeLink(item.url);a.target='_blank';a.rel='noopener noreferrer'
    add(row,'small',new URL(a.href).hostname)
   }
   action(row,'Remove',()=>{
    if(confirm('Remove this saved item?')&&put({id:item.id,deleted:true}))renderList(box,topic)
   })
  }
 }
 function openLibrary(topic){
  const box=openPanel('Study library')
  const topics=[...new Set([...state.topics.map(t=>t.name),...local().items.filter(i=>i.kind!=='video').map(i=>i.topic)])]
  if(!topics.length)return add(box,'p','Add a topic to your study plan first.')
  if(!topics.includes(topic))topic=topics[0]
  const selector=add(add(box,'label','Topic'),'select','')
  selector.id='libraryTopic'
  for(const name of topics)add(selector,'option',name).value=name
  selector.value=topic
  selector.onchange=()=>openLibrary(selector.value)
  const note=add(add(box,'label','Notes'),'textarea','')
  note.id='libraryNote';note.rows=5;note.maxLength=12000
  const status=add(box,'small','');status.id='libraryStatus'
  bindNote(note,status,topic)
  if(uid()!=='guest'){
   const guest=read('sr.library.guest',{items:[]}).items.filter(i=>i.topic===topic)
   const text=guest.find(i=>i.kind==='note')?.text??localStorage.getItem('sr.notes.'+topic)
   if(text||guest.some(i=>i.kind==='link'))action(box,'Import local notes & links',()=>{
    if(!confirm('Add this topic’s local notes and links to your signed-in library?'))return
    if(text&&!note.value.includes(text)){
     const combined=[note.value,text].filter(Boolean).join('\n\n')
     if(combined.length>note.maxLength)return alert('Shorten the note before merging.')
     note.value=combined;note.oninput()
    }
    for(const i of guest)if(i.kind==='link')bookmark(topic,i.url,i.title)
    openLibrary(topic)
   })
  }
  add(box,'h3','Bookmarks')
  const title=add(box,'input','');title.placeholder='Link title (optional)';title.maxLength=100
  const link=add(box,'input','');link.placeholder='https://…';link.type='url'
  title.setAttribute('aria-label','Link title');link.setAttribute('aria-label','Bookmark URL')
  action(box,'Save bookmark',()=>{
   if(bookmark(topic,link.value,title.value)){title.value=link.value='';renderList(list,topic)}
  }).className='primary'
  const list=add(box,'div','');list.id='libraryList'
  renderList(list,topic)
 }
 function refresh(){
  const data=local()
  for(const [field,status,topic] of [['libraryNote','libraryStatus',$('libraryTopic')?.value],['notes','noteStatus',state.timer?.block.name]]){
   if(!topic||!$(field))continue
   const entry=data.items.find(i=>i.id==='note:'+topic)
   if(document.activeElement!==$(field)){
    $(field).value=entry?.text||''
    $(field).dataset.revision=entry?.rev||''
   }else if($(field).value===(entry?.text||'')){
    $(field).dataset.revision=entry?.rev||''
   }else{
    $(status).textContent='Updated elsewhere · leave this field to reload, or edit to keep both copies'
    continue
   }
   if(!data.pending.length)$(status).textContent=entry?'Synced · '+new Date(entry.at).toLocaleString():'Notes sync after you stop typing.'
   if(field==='libraryNote')renderList($('libraryList'),topic)
  }
 }
 $('library').onclick=()=>openLibrary()
 function videoRows(){
  const rows=new Map()
  for(const i of local().items){
   if(i.kind!=='video'||!/^[-\w]{11}$/.test(i.videoId)||i.at<=Date.now()-28*86400000)continue
   const row=rows.get(i.videoId)||{id:i.videoId,at:0}
   if(i.at>=row.at)Object.assign(row,{title:i.title,channel:i.channel,at:i.at})
   if(i.saved===true)row.saved=true
   if(Number.isSafeInteger(i.seconds)&&i.seconds>0){row.seconds=i.seconds;row.duration=i.duration}
   rows.set(row.id,row)
  }
  return [...rows.values()].filter(v=>v.saved||v.seconds).sort((a,b)=>b.at-a.at)
 }
 function videoEdit(v,change,wait){
  if(uid()==='guest')return false
  const key='saved' in change?'saved':'seconds'
  return put({kind:'video',id:'video:'+key+':'+v.id,videoId:v.id,title:v.title,channel:v.channel,[key]:change[key],...(change.duration?{duration:change.duration}:{})},wait)
 }
 return {openLibrary,videoRows,videoEdit,signedIn:()=>uid()!=='guest',items:()=>local().items.filter(i=>i.kind!=='video'),attach,detach,request,accept,bindNote,bookmark,refresh,flush,namespace}
}

function findStudy(rows,input,filter='All'){
 const normalize=value=>value.toLowerCase().normalize('NFKC')
 const query=normalize(input.trim()),words=query.split(/\s+/)
 const matches=[]
 for(const row of rows){
  if(filter!=='All'&&filter!==row.type)continue
  if(!query&&filter==='All'&&row.type!=='Action')continue
  const title=normalize(row.title),detail=normalize(row.detail||'')
  const full=title+' '+detail+' '+normalize(row.type)
  if(!words.every(word=>full.includes(word)))continue
  const rank=title===query?0:title.startsWith(query)?1:title.includes(query)?2:3
  const start=Math.max(0,detail.indexOf(words.find(w=>detail.includes(w))||'')-36)
  const snippet=(start?'…':'')+(row.detail||'').slice(start,start+130)+(detail.length>start+130?'…':'')
  matches.push({...row,rank,snippet})
 }
 return matches.sort((a,b)=>a.rank-b.rank)
}
