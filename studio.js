function setupDesk(block){
 $('desk').open=false
 $('lessonUrl').value=''
 $('player').replaceChildren()
 shelf.bindNote($('notes'),$('noteStatus'),block.name)
 $('saveLesson').textContent='Bookmark link'
 $('saveLesson').onclick=()=>{
  if(shelf.bookmark(block.name,$('lessonUrl').value,''))$('saveLesson').textContent='Saved to library ✓'
 }
 $('lessonUrl').oninput=()=>$('saveLesson').textContent='Bookmark link'
 $('watch').onclick=()=>{
  const box=$('player')
  box.replaceChildren()
  try{
   const u=new URL($('lessonUrl').value)
   const host=u.hostname.replace(/^(www|m)\./,'')
   const code=host==='youtu.be'?u.pathname.slice(1):host==='youtube.com'?u.searchParams.get('v'):null
   if(!code||!/^[-\w]{11}$/.test(code))throw Error()
   const video=add(box,'iframe','')
   video.title='YouTube lesson'
   video.allowFullscreen=true
   video.src='https://www.youtube-nocookie.com/embed/'+code
   const link=add(box,'a','Open on YouTube ↗')
   link.href='https://youtu.be/'+code;link.target='_blank';link.rel='noopener'
  }catch{box.textContent='Use a youtube.com/watch or youtu.be link.'}
 }
}

function weeklyBars(parent,r){
 const week=r.days.slice(-7),peak=Math.max(1,...week.map(d=>d.minutes))
 const plot=add(parent,'div','')
 plot.className='weekPlot'
 for(const d of week){
  const item=add(plot,'div','')
  add(item,'span',String(d.minutes))
  add(item,'i','').style.height=3+54*d.minutes/peak+'px'
  add(item,'span',new Date(d.date+'T12:00').toLocaleDateString(undefined,{weekday:'short'}))
 }
 const difference=r.current-r.previous
 add(parent,'small',week.filter(d=>d.minutes).length+' active days · '+(difference?durationText(Math.abs(difference))+(difference>0?' more':' less'):'Same time')+' compared with the prior week')
}

$('simulate').onclick=()=>{
 const box=openPanel('What if?')
 add(box,'p','Explore your time before '+state.exam+'. Your plan stays unchanged.')
 const sliders=['Weekdays','Weekends'].map((name,i)=>{
  const label=add(box,'label','')
  const text=add(label,'span','')
  const slider=add(label,'input','')
  const value=i?state.weekend??state.daily:state.daily
  slider.type='range';slider.min=0;slider.max=Math.max(240,value);slider.value=value
  slider.oninput=preview
  return {name,text,slider}
 })
 const card=insight(box)
 card.setAttribute('aria-live','polite')
 function preview(){
  const [daily,weekend]=sliders.map(({name,text,slider})=>{
   text.textContent=name+' · '+durationText(+slider.value)+' per day'
   return +slider.value
  })
  const p=schedule({...state,daily,weekend},today())
  const missing=p.left.reduce((sum,t)=>sum+t.minutes,0)
  card.replaceChildren()
  const remaining=p.total-p.done
  add(card,'h3',!remaining?'No remaining work':missing?durationText(missing)+' would not fit':'All remaining work fits')
  const bar=add(card,'progress','')
  bar.max=remaining||1;bar.value=remaining-missing
  bar.setAttribute('aria-label','Remaining minutes that fit')
  add(card,'p',durationText(remaining-missing)+' scheduled across '+p.days.length+' study days')
  for(const t of p.left)add(card,'small',t.name+' · '+durationText(t.minutes)+' left')
 }
 preview()
}
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
  e.preventDefault();$('commands').click()
 }
})
// Keep the block and its minute budget stable while the dashboard is visible.
document.addEventListener('click',e=>{
 if($('pill').hidden||!state.timer)return
 const b=e.target.closest('button')
 if(!b||b.closest('dialog')||['pill','commands','library','timeline','simulate','statsTab','analytics','syncButton','print','switchScene','collapse','awardsTab','homeTab'].includes(b.id))return
 e.preventDefault();e.stopImmediatePropagation();$('pill').click()
},true)
document.addEventListener('dragstart',e=>{if(!$('pill').hidden)e.preventDefault()},true)
function continueCard(){
 const quick=$('quick')
 $('continueCard')?.remove()
 const last=state.log.at(-1)
 if(!last||state.timer)return
 const next=schedule(state,today()).days[0]
 if(next?.day!==today())return
 const card=action(quick,'Continue · '+next.blocks[0].name+' · '+durationText(next.blocks[0].minutes),()=>$('focusTab').click())
 card.id='continueCard'
 card.style.cssText='max-width:100%;white-space:normal;overflow-wrap:anywhere'
 quick.prepend(card)
}
document.addEventListener('planupdate',continueCard)
document.addEventListener('syncchange',continueCard)
restoreTimer()
continueCard()

$('timeline').onclick=()=>{
 const box=openPanel('Study history')
 const search=add(box,'input','')
 search.placeholder='Find a topic…'
 search.setAttribute('aria-label','Find a topic')
 const total=add(box,'p','')
 const rows=add(box,'div','')
 rows.id='historyList'
 function draw(){
  const events=state.log.slice().reverse().filter(e=>e.name.toLowerCase().includes(search.value.trim().toLowerCase()))
   .sort((a,b)=>b.day.localeCompare(a.day)||(b.at||0)-(a.at||0))
  total.textContent=events.length?events.length+' sessions · '+durationText(events.reduce((n,e)=>n+e.minutes,0)):'No matching sessions. Completed sessions appear here.'
  rows.replaceChildren()
  let day
  for(const entry of events){
   if(day!==entry.day){
    day=entry.day
    add(rows,'h3',day===today()?'Today':new Date(day+'T12:00').toLocaleDateString(undefined,{dateStyle:'medium'}))
   }
   const row=add(rows,'div','');row.className='libraryRow'
   add(row,'strong',entry.name+' · '+durationText(entry.minutes))
   const stamp=entry.at?new Date(entry.at).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+' · ':''
   add(row,'small',stamp+(entry.source||'Study session'))
  }
 }
 search.oninput=draw
 draw()
}

$('commands').onclick=()=>{
 const box=openPanel('Search StudyRescue')
 const query=add(box,'input','')
 query.type='search';query.placeholder='Search topics, notes, links or actions'
 query.setAttribute('aria-label','Search StudyRescue')
 const filter=add(box,'select','')
 filter.setAttribute('aria-label','Search category')
 for(const name of ['All','Topic','Note','Bookmark','Session','Action'])add(filter,'option',name)
 const summary=add(box,'small','')
 summary.setAttribute('role','status')
 const web=add(box,'div','')
 web.id='webSearch'
 const hits=add(box,'div','');hits.id='searchHits'
 const rows=[]
 const actions={library:'Study library · notes and bookmarks',timeline:'Study history',simulate:'What if?',edit:'Edit study plan',focusTab:'Focus timer',statsTab:'Weekly report',syncButton:'Sync devices',prefsTab:'Settings & themes',tour:'Quick tour',help:'How to use',monthTab:'Study calendar',emergency:'Emergency rescue',revision:'Revision'}
 for(const [id,title] of Object.entries(actions))rows.push({type:'Action',title,open:()=>{$('panel').close();$(id).click()}})
 const next=new Map()
 for(const day of schedule(state,today()).days)for(const b of day.blocks)if(!next.has(b.name))next.set(b.name,day.day)
 const studied=new Map()
 for(const e of state.log)studied.set(e.name,(studied.get(e.name)||0)+e.minutes)
 for(const t of state.topics){
  const remaining=Math.max(0,t.minutes-(studied.get(t.name)||0))
  const when=next.has(t.name)?'Next · '+next.get(t.name):remaining?'Unscheduled':'Completed'
  rows.push({type:'Topic',title:t.name,detail:when+' · '+durationText(remaining)+' left · Open library',open:()=>shelf.openLibrary(t.name)})
 }
 for(const item of shelf.items()){
  if(item.kind==='link'&&safeLink(item.url))rows.push({type:'Bookmark',title:item.title,detail:item.topic+' · '+item.url,url:safeLink(item.url)})
  else if(item.text)rows.push({type:'Note',title:item.topic,detail:item.text,open:()=>shelf.openLibrary(item.topic)})
 }
 for(const e of state.log.slice().reverse()){
  rows.push({type:'Session',title:e.name,detail:e.day+' · '+durationText(e.minutes)+' · '+(e.source||'Study session'),open:()=>{
   $('timeline').click()
   const field=$('panelBody').querySelector('input')
   field.value=e.name;field.oninput()
  }})
 }
 function draw(limit=15){
  const text=query.value.trim()
  const results=findStudy(rows,text,filter.value)
  hits.replaceChildren();web.replaceChildren();web.hidden=!text
  summary.textContent=(!text&&filter.value==='All'?'Quick actions':results.length+' local results')+' · Only external search buttons send your query online.'
  function external(parent,label,url){
   const a=add(parent,'a',label)
   a.href=url;a.target='_blank';a.rel='noopener noreferrer'
   return a
  }
  if(text){
   external(web,'Google ↗','https://www.google.com/search?q='+encodeURIComponent(text))
   external(web,'YouTube ↗','https://www.youtube.com/results?search_query='+encodeURIComponent(text))
  }
  for(const row of results.slice(0,limit)){
   const b=row.url?external(hits,'',row.url):action(hits,'',row.open)
   add(b,'small',row.type+(row.url?' ↗':''))
   add(b,'strong',row.title)
   if(row.snippet)add(b,'small',row.snippet)
  }
  if(!results.length)add(hits,'p','No match here. Try fewer words or another category.')
  if(results.length>limit)action(hits,'Show more results',()=>draw(limit+15))
 }
 query.oninput=filter.onchange=()=>draw()
 query.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault()
   const first=hits.querySelector('button,a')
   if(first?.tagName==='BUTTON')first.click()
   else first?.focus()
  }
  if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('button,a')?.focus()}
 }
 draw();query.focus()
}
