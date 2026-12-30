function setupDesk(block){
 studyMode('')
 $('desk').open=false
 $('lessonUrl').value=''
 if($('player').querySelector('iframe'))stopTracking()
 $('player').replaceChildren()
 shelf.bindNote($('notes'),$('noteStatus'),block.name)
 $('saveLesson').textContent='Bookmark link'
 $('saveLesson').onclick=()=>{
  if(shelf.bookmark(block.name,$('lessonUrl').value,''))$('saveLesson').textContent='Saved to library ✓'
 }
 $('lessonUrl').setCustomValidity('')
 $('lessonUrl').oninput=()=>{
  $('lessonUrl').setCustomValidity('')
  $('saveLesson').textContent='Bookmark link'
 }
 $('watch').onclick=()=>{
  const box=$('player')
  const id=lessonId($('lessonUrl').value.trim())
  if(id){$('lessonUrl').setCustomValidity('');studyMode('split');showLesson(box,id)}
  else {
   $('lessonUrl').setCustomValidity('Paste a youtube.com/watch, Shorts or youtu.be video link.')
   $('lessonUrl').reportValidity()
  }
 }
}

function weeklyBars(parent,r){
 const week=r.days.slice(-7),peak=Math.max(1,...week.map(d=>d.minutes))
 const detail=add(parent,'small','Select a day to see the study breakdown.')
 detail.setAttribute('role','status')
 const plot=add(parent,'div','')
 plot.className='weekPlot'
 for(const d of week){
  const item=action(plot,'',()=>{
   for(const col of plot.children)col.setAttribute('aria-pressed',String(col===item))
   const logs=state.log.filter(x=>x.day===d.date)
   detail.textContent=d.date+' · '+(logs.map(x=>x.name+' '+durationText(x.minutes)).join(' · ')||'No sessions logged')
  })
  item.setAttribute('aria-label',d.date+', '+d.minutes+' minutes')
  add(item,'span',String(d.minutes))
  add(item,'i','').style.height=3+54*d.minutes/peak+'px'
  add(item,'span',new Date(d.date+'T12:00').toLocaleDateString(undefined,{weekday:'short'}))
 }
 if(r.current===undefined)return
 const difference=r.current-r.previous
 add(parent,'small',week.filter(d=>d.minutes).length+(week.filter(d=>d.minutes).length===1?' active day · ':' active days · ')+(difference?durationText(Math.abs(difference))+(difference>0?' more':' less'):'Same time')+' compared with the prior week')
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
 if(!b||b.closest('dialog')||b.closest('#videoPanel,#utilities,.fly,#personal,#insights,#timerDock')||b.id==='heroSplit'||['openSplit','openHub','videoSearch','pill','watchDemo','inlineSearch','wikiSearch','closeLearning','externalGoogle','hideResources','commands','library','timeline','simulate','statsTab','analytics','syncButton','print','switchScene','collapse','awardsTab','homeTab'].includes(b.id))return
 e.preventDefault();e.stopImmediatePropagation();$('pill').click()
},true)
document.addEventListener('dragstart',e=>{if(!$('pill').hidden)e.preventDefault()},true)
function studyMode(mode){
 const dialog=$('session')
 dialog.dataset.view=mode
 $('splitMode').setAttribute('aria-pressed',String(mode==='split'))
 $('zenMode').setAttribute('aria-pressed',String(mode==='zen'))
 $('splitMode').textContent=mode==='split'?'Exit split':'Split study'
 $('zenMode').textContent=mode==='zen'?'Exit Zen':'Zen mode'
 if(mode==='split'){
  if(typeof tracking!=='undefined'&&$('ytViewer').querySelector('iframe')){stopTracking();$('ytViewer').replaceChildren()}
  $('desk').open=true
  const pick=$('chooseFilm')
  pick.replaceChildren()
  add(pick,'strong','Choose a lesson')
  const select=add(pick,'select','')
  select.setAttribute('aria-label','Saved and featured lessons')
  add(select,'option','Saved & featured lessons').value=''
  const choices=new Map()
  for(const item of [...readLessons(),...starterLessons]){
   if(choices.has(item.id))continue
   choices.set(item.id,item)
   add(select,'option',(item.seconds?'Resume · ':item.saved?'Saved · ':'')+item.title).value=item.id
  }
  select.onchange=()=>{
   const v=choices.get(select.value)
   if(v){$('lessonUrl').value='https://youtu.be/'+v.id;showLesson($('player'),v.id,v.title,v.channel)}
  }
  add(pick,'small','Or paste a YouTube link below your notes. Pause the timer separately for breaks.')
 }
 dialog.scrollTop=0
}
function unloadFilm(){
 if($('player').querySelector('iframe'))stopTracking()
 $('player').replaceChildren()
}
$('splitMode').onclick=()=>{
 if($('session').dataset.view==='split'){unloadFilm();studyMode('')}
 else studyMode('split')
}
$('zenMode').onclick=()=>{
 unloadFilm()
 studyMode($('session').dataset.view==='zen'?'':'zen')
}
$('openSplit').onclick=()=>{
 const active=$('splitVideo')
 if(active)active.click()
 else studyVideo()
}
function studyVideo(v){
 if(!state.timer){
  const next=schedule(state,today()).days[0]
  if(next?.day!==today())return $('focusTab').click()
  startSession(next.blocks[0],today())
 }else $('pill').click()
 if(!$('session').open)return
 studyMode('split')
 if(!v)return
 $('lessonUrl').value='https://youtu.be/'+v.id
 showLesson($('player'),v.id,v.title,v.channel)
}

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
 const box=openPanel('Search my studies')
 add(box,'small','Search your topics, notes and history on this device. Web searches are optional.')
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
 const actions={library:'Study library · notes and bookmarks',timeline:'Study history',simulate:'What if?',edit:'Edit study plan',focusTab:'Focus timer',statsTab:'Study analytics',weekly:'Weekly report',streakView:'Streak calendar',syncButton:'Sync devices',prefsTab:'Settings & themes',tour:'Quick tour',help:'How to use',monthTab:'Study calendar',emergency:'Emergency rescue',revision:'Revision'}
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
   action(web,'YouTube',()=>{
    $('panel').close()
    $('resourceQuery').value=text
    $('googleSearch').requestSubmit($('videoSearch'))
    $('videoPanel').scrollIntoView({block:'start'})
   })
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

const demoVideo=$('demoVideo')
function playDemo(){
 demoVideo.play().catch(()=>{
  if($('demoPlayer').open)$('videoHint').firstChild.textContent='Press Play or check your internet connection. '
 })
}
$('watchDemo').onclick=()=>{
 $('demoPlayer').showModal()
 playDemo()
}
$('closeDemo').onclick=()=>$('demoPlayer').close()
$('demoPlayer').onclose=()=>demoVideo.pause()
const chapters=[...document.querySelectorAll('#demoPlayer [data-time]')]
function showChapter(){
 const active=chapters.filter(b=>Number(b.dataset.time)<=demoVideo.currentTime).at(-1)
 for(const b of chapters)b.setAttribute('aria-current',String(b===active))
}
demoVideo.addEventListener('timeupdate',showChapter)
showChapter()
for(const button of chapters){
 button.onclick=()=>{demoVideo.currentTime=Number(button.dataset.time);playDemo()}
}

let resourceRequest

// Public browser configuration limited to YouTube Data API and the StudyRescue host.
const youtubeBrowserKey='AIzaSyB8DhRMwdLIGYJZrqqXl8y6fs7iiriYAuo'
function lessonId(text){
 try{
  const u=new URL(text)
  if(!['https:','http:'].includes(u.protocol))return
  const host=u.hostname.replace(/^(www|m|music)\./,'')
  const [,kind,id]=u.pathname.split('/')
  const code=host==='youtu.be'?kind:
   host==='youtube.com'&&kind==='watch'?u.searchParams.get('v'):
   (host==='youtube.com'||host==='youtube-nocookie.com')&&['shorts','embed','live'].includes(kind)?id:null
  if(code&&/^[-\w]{11}$/.test(code))return code
 }catch{}
}
const starterLessons=[
 ['WUvTyaaNkzM','The essence of calculus','Math · 3Blue1Brown'],
 ['rfscVS0vtbw','Python for beginners','Programming · freeCodeCamp.org'],
 ['vo4pMVb0R6M','Introduction to psychology','Social science · CrashCourse'],
 ['aircAruvnKk','What is a neural network?','AI · 3Blue1Brown'],
 ['7snnRaC4t5c','Why math makes us anxious','Study skills · TED-Ed'],
 ['9GorqroigqM','The Story of Stuff','Environment · The Story of Stuff Project'],
 ['fNk_zzaMoSs','Vectors and linear algebra','Math · 3Blue1Brown'],
 ['QnQe0xW_JY4','Carbon and life','Biology · CrashCourse'],
 ['8mAITcNt710','Harvard CS50','Computer science · freeCodeCamp.org'],
 ['8jPQjjsBbIc','How to stay calm under stress','Study skills · TED'],
 ['mU6anWqZJcc','HTML and CSS from scratch','Web development · freeCodeCamp.org'],
 ['HXNhEYqFo0o','Loops and recursion','Programming · Computerphile'],
 ['Z1Yd7upQsXY','What are Python variables?','Programming · CS Dojo'],
 ['pTnEG_WGd2Q','A roadmap for learning mathematics','Math · The Math Sorcerer'],
 ['27JtRAI3QO8','Build a responsive portfolio','Web development · Bedimcode'],
 ['1PnVor36_40','CSS in 20 minutes','Web development · Web Dev Simplified'],
 ['zOjov-2OZ0E','Introduction to programming','Computer science · freeCodeCamp.org']
].map(([id,title,channel])=>({id,title,channel}))
const lessonCache=new Map(),hubKey='studyrescue.lessons.v1'
let lessonPlayer,tracking,hubMode
function readLessons(){
 if(shelf.signedIn())return shelf.videoRows()
 return localLessons()
}
function localLessons(){
 try{
  const list=JSON.parse(localStorage.getItem(hubKey)||'[]')
  const active=list.filter(v=>v&&/^[-\w]{11}$/.test(v.id)&&v.at>Date.now()-28*86400000)
  if(active.length!==list.length)localStorage.setItem(hubKey,JSON.stringify(active))
  return active
 }catch{return []}
}
function updateLesson(video,change,wait=0){
 queueMicrotask(refreshRecent)
 if(shelf.signedIn())return shelf.videoEdit(video,change,wait)
 const rows=readLessons()
 const entry={...rows.find(v=>v.id===video.id),id:video.id,title:video.title,channel:video.channel,...change,at:Date.now()}
 const rest=rows.filter(v=>v.id!==entry.id)
 if(entry.saved||entry.seconds)rest.unshift(entry)
 try{localStorage.setItem(hubKey,JSON.stringify(rest));return true}
 catch{$('ytStatus').textContent='Browser storage unavailable. Changes could not be saved.';return false}
}
function saveControl(parent,v){
 const b=action(parent,'',()=>{
  const saved=!readLessons().some(x=>x.id===v.id&&x.saved)
  if(!updateLesson(v,{saved}))return
  for(const button of document.querySelectorAll('[data-save-video="'+v.id+'"]'))paint(button,saved)
  if(hubMode==='saved')filterLessons()
 })
 function paint(button,saved){
  button.setAttribute('aria-pressed',String(saved))
  button.textContent=saved?'✓ Saved · Remove':'+ Watch later'
 }
 b.className='saveVideo'
 b.dataset.saveVideo=v.id
 paint(b,readLessons().some(x=>x.id===v.id&&x.saved))
}
function stopTracking(){
 if(!tracking)return
 tracking.sample()
 clearInterval(tracking.interval)
 tracking=null
 lessonPlayer?.destroy?.()
 lessonPlayer=null
}
function trackLesson(frame,v){
 let last=readLessons().find(i=>i.id===v.id)?.seconds||0,lastSent=Date.now()
 const sample=(force=true)=>{
  if(!frame.isConnected)return
  const seconds=Math.floor(lessonPlayer?.getCurrentTime?.()),duration=lessonPlayer?.getDuration?.()
  if(last===Infinity||!duration||!Number.isFinite(seconds)||seconds<1||seconds===last){
   if(force)shelf.flush()
   return
  }
  last=seconds
  // Save locally every five seconds, publish about once a minute and on pause.
  const send=force||Date.now()-lastSent>=60000
  if(send)lastSent=Date.now()
  updateLesson(v,{seconds:seconds>=duration-1?0:seconds,duration:Math.ceil(duration)},send?0:60000)
  if(force)shelf.flush()
 }
 tracking={sample,interval:setInterval(()=>sample(false),5000)}
 const connect=()=>{
  if(!frame.isConnected||!window.YT?.Player)return
  lessonPlayer=new YT.Player(frame,{events:{
   onError:e=>{
    if(e.target===lessonPlayer)$(frame.parentNode===$('player')?'filmError':'ytStatus').textContent='YouTube could not play this lesson here. Choose another video or check your connection.'
   },
   onStateChange:e=>{
    if(e.target!==lessonPlayer)return
    if(e.data===0){last=Infinity;updateLesson(v,{seconds:0})}
    else if(e.data===1&&last===Infinity)last=-1
    else if(e.data===2)sample()
   }
  }})
 }
 if(window.YT?.Player)return connect()
 window.onYouTubeIframeAPIReady=connect
 if(!document.getElementById('lessonApi')){
  const script=document.createElement('script')
  script.id='lessonApi';script.src='https://www.youtube.com/iframe_api'
  script.onerror=()=>script.remove()
  document.head.append(script)
 }
}
window.addEventListener('pagehide',()=>tracking?.sample())
document.addEventListener('visibilitychange',()=>{if(document.hidden)tracking?.sample()})
function showLesson(box,id,title,channel='YouTube'){
 stopTracking()
 $('player').replaceChildren()
 $('ytViewer').replaceChildren()
 const previous=readLessons().find(v=>v.id===id)
 const v={id,title:title||previous?.title||'YouTube · '+id,channel}
 $('filmError').textContent=''
 const video=document.createElement('iframe')
 video.title=v.title
 video.allowFullscreen=true
 video.allow='encrypted-media; picture-in-picture; fullscreen'
 video.referrerPolicy='strict-origin-when-cross-origin'
 const params=new URLSearchParams({playsinline:1,enablejsapi:1,origin:location.origin,start:previous?.seconds||0})
 video.src='https://www.youtube-nocookie.com/embed/'+id+'?'+params
 if(box===$('ytViewer')){
  const split=action(box,'Split Study',()=>studyVideo(v))
  split.id='splitVideo'
  split.className='startSplit'
  split.setAttribute('aria-haspopup','dialog')
  box.append(video)
  saveControl(box,v)
 }else{
  box.append(video)
  const pick=$('chooseFilm').querySelector('select')
  if(pick&&[...pick.options].some(o=>o.value===id))pick.value=id
  $('session').scrollTop=0
 }
 trackLesson(video,v)
 if(box===$('ytViewer'))$('splitVideo').scrollIntoView({block:'start'})
}
for(const [id,direction] of [['previousFilm',-1],['nextFilm',1]]){
 $(id).onclick=()=>{
  const grid=$('ytResults')
  grid.scrollBy({left:direction*((grid.firstElementChild?.offsetWidth||0)+12),behavior:document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
}
function cards(videos){
 const grid=$('ytResults')
 grid.replaceChildren()
 grid.scrollLeft=0
 $('filmArrows').hidden=videos.length<2
 const history=readLessons()
 for(const v of videos){
  const row=add(grid,'article','')
  const b=action(row,'',()=>{
   grid.querySelector('[aria-current]')?.removeAttribute('aria-current')
   b.setAttribute('aria-current','true')
   $('ytStatus').textContent=v.title
   showLesson($('ytViewer'),v.id,v.title,v.channel)
  })
  const image=add(b,'img','')
  image.alt='';image.loading='lazy';image.onerror=()=>image.remove()
  image.src=v.thumb||'https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg'
  add(b,'strong',v.title)
  const t=history.find(x=>x.id===v.id)?.seconds
  add(b,'small',v.channel+(t?' · Resume '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):''))
  const length=history.find(x=>x.id===v.id)?.duration
  if(t&&length){
   const bar=add(b,'progress','')
   bar.max=length;bar.value=t;bar.setAttribute('aria-label','Lesson progress')
  }
  saveControl(row,v)
 }
}
function filterLessons(){
 const q=$('hubFilter').value.trim().toLowerCase()
 const list=hubMode==='explore'?starterLessons:readLessons().filter(v=>hubMode==='saved'?v.saved:v.seconds)
 const matches=list.filter(v=>(v.title+' '+v.channel).toLowerCase().includes(q))
 cards(matches)
 $('ytStatus').textContent=matches.length?matches.length+(matches.length===1?' lesson':' lessons')+' · Choose one to play.':q?'No matches. Try a shorter topic.':hubMode==='saved'?'Choose + Watch later on a lesson to save it here.':'Play a lesson in the Hub to resume it here.'
}
document.addEventListener('switchlibrary',()=>{
 stopTracking()
 $('player').replaceChildren()
 clearLessons()
})
document.addEventListener('videoschanged',()=>{
 if($('videoPanel').hidden)return
 if(hubMode)filterLessons()
 const current=readLessons()
 for(const b of document.querySelectorAll('[data-save-video]')){
  const saved=current.some(v=>v.id===b.dataset.saveVideo&&v.saved)
  b.setAttribute('aria-pressed',String(saved))
  b.textContent=saved?'✓ Saved · Remove':'+ Watch later'
 }
})
$('importVideos').onclick=()=>{
 if(!shelf.signedIn()||!confirm('Add this browser’s local saved videos and positions to your signed-in account? Existing cloud positions take priority.'))return
 const existing=readLessons()
 for(const v of localLessons()){
  const prior=existing.find(i=>i.id===v.id)
  if(v.saved&&!prior?.saved&&!updateLesson(v,{saved:true}))return
  if(v.seconds&&!prior?.seconds&&!updateLesson(v,{seconds:v.seconds}))return
 }
 document.dispatchEvent(new Event('videoschanged'))
 $('importVideos').hidden=true
}
function setHub(mode){
 $('importVideos').hidden=!shelf.signedIn()||shelf.hasArchive()||!localLessons().length
 $('videoInfo').textContent=shelf.signedIn()?'Pause and wait for Cloud saved before switching devices. Open Continue watching on the same Google account.':'Saved in this browser. Connect Google under Sync devices to sync saved lessons and playback.'
 hubMode=mode
 $('hubFilter').hidden=!mode
 $('hubFilter').value=''
 for(const [name,id] of Object.entries({explore:'exploreVideos',resume:'resumeVideos',saved:'savedVideos'})){
  $(id).setAttribute('aria-pressed',String(mode===name))
 }
}
function browseLessons(mode){
 resourceRequest?.abort()
 resourceRequest=null
 clearLessons()
 $('education').hidden=$('resourcePanel').hidden=true
 $('videoPanel').hidden=false
 setHub(mode)
 filterLessons()
}
$('openHub').onclick=()=>{browseLessons('explore');$('videoPanel').scrollIntoView({block:'start'})}
$('exploreVideos').onclick=()=>browseLessons('explore')
$('resumeVideos').onclick=()=>browseLessons('resume')
$('savedVideos').onclick=()=>browseLessons('saved')
$('hubFilter').oninput=filterLessons
function fallbackLessons(query,message){
 setHub('explore')
 $('hubFilter').value=query
 filterLessons()
 if(!$('ytResults').childElementCount){$('hubFilter').value='';filterLessons()}
 $('ytStatus').textContent=message+' Showing free library lessons. You can also paste a YouTube link above.'
}
function clearLessons(){
 if($('ytViewer').querySelector('iframe'))stopTracking()
 delete $('videoPanel').dataset.query
 setHub(null)
 $('videoPanel').hidden=true
 $('ytViewer').replaceChildren()
 $('ytResults').replaceChildren()
 $('filmArrows').hidden=true
}
$('closeVideos').onclick=()=>{
 resourceRequest?.abort()
 clearLessons()
 $('resourceQuery').focus()
}
function ytText(value){
 const decoder=document.createElement('textarea')
 decoder.innerHTML=String(value).replaceAll('<','&lt;')
 return decoder.value
}
async function searchLessons(query){
 const panel=$('videoPanel'),status=$('ytStatus'),grid=$('ytResults')
 if(!panel.hidden&&panel.dataset.query===query&&(grid.childElementCount||$('ytViewer').childElementCount||panel.dataset.loading)){
  panel.scrollIntoView({block:'nearest'})
  return
 }
 resourceRequest?.abort()
 clearLessons()
 $('education').hidden=$('resourcePanel').hidden=true
 panel.hidden=false
 panel.dataset.query=query
 delete panel.dataset.loading
 status.textContent=''
 const code=lessonId(query)
 if(code)return showLesson($('ytViewer'),code)
 if(/^https?:\/\//i.test(query)){
  status.textContent='Paste a YouTube video link or enter a topic.'
  return
 }
 const key=query.toLowerCase().replace(/\s+/g,' ')
 const cached=lessonCache.get(key)
 if(cached&&Date.now()-cached.time<3600000){
  cards(cached.list)
  status.textContent='Recent results · Choose a lesson to play.'
  return
 }
 status.textContent='Searching YouTube…'
 panel.dataset.loading='true'
 const request=resourceRequest=new AbortController()
 const timeout=setTimeout(()=>request.abort(),15000)
 try{
  const params=new URLSearchParams({part:'snippet',type:'video',q:query,videoEmbeddable:'true',videoSyndicated:'true',safeSearch:'strict',maxResults:6,fields:'items(id/videoId,snippet(title,channelTitle,thumbnails/medium/url))'})
  const response=await fetch('https://www.googleapis.com/youtube/v3/search?'+params,{
   headers:{'X-Goog-Api-Key':youtubeBrowserKey},signal:request.signal,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'
  })
  const data=await response.json()
  if(resourceRequest!==request||panel.hidden)return
  if(response.status===429||/quota|dailyLimit/i.test(data.error?.errors?.[0]?.reason||'')){
   fallbackLessons(query,'YouTube search limit reached.')
   return
  }
  if(!response.ok)throw Error()
  const list=[]
  for(const item of data.items||[]){
   const id=item.id?.videoId,s=item.snippet
   if(!id||!/^[-\w]{11}$/.test(id)||!s)continue
   const thumb=s.thumbnails?.medium?.url
   list.push({id,title:ytText(s.title),channel:ytText(s.channelTitle),thumb:thumb?.startsWith('https://i.ytimg.com/')?thumb:null})
  }
  if(!list.length)return fallbackLessons(query,'No embeddable results.')
  if(lessonCache.size>=30)lessonCache.delete(lessonCache.keys().next().value)
  lessonCache.set(key,{list,time:Date.now()})
  cards(list)
  status.textContent='Choose a lesson, then press Play.'
 }catch{
  if(resourceRequest===request&&!panel.hidden)fallbackLessons(query,'Search unavailable.')
 }finally{
  clearTimeout(timeout)
  if(resourceRequest===request)delete panel.dataset.loading
 }
}
$('hideResources').onclick=()=>{
 resourceRequest?.abort()
 $('resourcePanel').hidden=true
 $('resourceQuery').focus()
}
$('googleSearch').onsubmit=async event=>{
 if(event.submitter===$('externalGoogle'))return
 event.preventDefault()
 const query=$('resourceQuery').value.trim()
 if(!query)return
 if(event.submitter===$('videoSearch')||(event.submitter!==$('wikiSearch')&&lessonId(query)))return searchLessons(query)
 clearLessons()
 resourceRequest?.abort()
 if(event.submitter!==$('wikiSearch')){
  $('resourcePanel').hidden=true
  return searchLearning(query)
 }
 $('education').hidden=true
 const request=resourceRequest=new AbortController()
 const hits=$('resourceHits'),message=$('resourceMessage')
 hits.replaceChildren()
 $('resourcePanel').hidden=false
 message.textContent='Searching Wikipedia…'
 const timeout=setTimeout(()=>request.abort(),12000)
 try{
  const params=new URLSearchParams({action:'query',generator:'search',gsrsearch:query,gsrlimit:5,
   prop:'extracts',exintro:1,explaintext:1,exchars:550,exlimit:5,format:'json',formatversion:2,origin:'*'})
  const response=await fetch('https://en.wikipedia.org/w/api.php?'+params,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error()
  const data=await response.json()
  if(resourceRequest!==request||request.signal.aborted)return
  if(data.error)throw Error()
  const pages=data.query?.pages||[]
  message.textContent=pages.length?'Results for “'+query+'” · Select a title to read a summary.':'No results. Try a shorter topic or choose Google ↗.'
  for(const page of pages.sort((a,b)=>a.index-b.index)){
   const row=add(hits,'details','')
   row.open=hits.children.length===1
   add(row,'summary',page.title)
   add(row,'p',page.extract||'No summary available. Open the source to read more.')
   const link=add(row,'a','Read on Wikipedia ↗')
   link.href='https://en.wikipedia.org/wiki/'+encodeURIComponent(page.title.replaceAll(' ','_'))
   link.target='_blank';link.rel='noopener noreferrer'
  }
 }catch{
  if(resourceRequest===request)message.textContent='Wikipedia is unavailable. Check your connection and try again, or use Search my studies offline.'
 }finally{clearTimeout(timeout)}
}

// The standard, ad-supported Search Element is loaded only on a study-web query.
let googleEngine,learningSequence=0
function getLearningEngine(){
 if(googleEngine)return googleEngine
 googleEngine=new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error('Search unavailable')),14000)
  window.__gcse={parsetags:'explicit',callback:()=>{
   try{
    const api=window.google.search.cse.element
    if(!api.getElement('studySearch'))api.render({div:'learningResults',tag:'searchresults-only',gname:'studySearch',
     attributes:{autoSearchOnLoad:false,enableHistory:false,linkTarget:'_blank'}})
    const engine=api.getElement('studySearch')
    if(!engine)throw Error()
    clearTimeout(timeout)
    resolve(engine)
   }catch(error){clearTimeout(timeout);reject(error)}
  }}
  const script=document.createElement('script')
  script.src='https://cse.google.com/cse.js?cx=66356d66fd8604fca'
  script.async=true
  script.onerror=()=>{clearTimeout(timeout);script.remove();reject(Error('Google unavailable'))}
  document.head.append(script)
 })
 return googleEngine
}
$('closeLearning').onclick=()=>{
 learningSequence++
 $('education').hidden=true
 $('resourceQuery').focus()
}
async function searchLearning(query){
 const seq=++learningSequence
 const status=$('learningStatus')
 $('education').hidden=false
 status.textContent='Loading Google search…'
 try{
  const engine=await getLearningEngine()
  if(learningSequence!==seq||$('education').hidden)return
  status.textContent=''
  engine.execute(query)
 }catch{
  googleEngine=null
  if(learningSequence===seq)status.textContent='Google could not load. Check your connection or try Wikipedia.'
 }
}

// Dashboard data stays in the existing plan and the active library.
function dashboardCard(id,label,title,detail,open){
 const card=$(id)
 card.replaceChildren()
 add(card,'small',label)
 add(card,'b',title)
 add(card,'span',detail)
 card.onclick=open
}
function refreshRecent(){
 const videos=readLessons().filter(v=>v.seconds>0).sort((a,b)=>b.at-a.at)
 const v=videos[0]
 if(!v)return dashboardCard('recent','Learning Hub','Explore lessons','Find a video',()=>$('openHub').click())
 dashboardCard('recent','Continue watching',v.title||'Video lesson','Resume at '+Math.floor(v.seconds/60)+':'+String(v.seconds%60).padStart(2,'0'),()=>{
  browseLessons('resume')
  showLesson($('ytViewer'),v.id,v.title,v.channel)
 })
}
function refreshOverview(){
 const now=today(), totals=new Map()
 for(const l of state.log)totals.set(l.name,(totals.get(l.name)||0)+l.minutes)
 const pending=state.topics.map(t=>({...t,left:t.minutes-(totals.get(t.name)||0)})).filter(t=>t.left>0)
 const next=pending.find(t=>t.left<t.minutes)||pending[0]
 dashboardCard('unfinished','Open topics',next?.name||(state.topics.length?'All complete':'Add topics'),next?durationText(next.left)+' left · '+pending.length+' open':'View your plan',()=>next?$('list').scrollIntoView({block:'start'}):$('edit').click())
 const days=Math.round((Date.parse(state.exam)-Date.parse(now))/86400000)
 dashboardCard('deadline','Target date',new Date(state.exam+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}),days>0?days+' day'+(days===1?'':'s')+' left':days===0?'Due today':'Target passed',()=>$('monthTab').click())
 $('firstSteps').hidden=!(state.demo||!state.topics.length)||introDismissed()
 refreshRecent()
 refreshNotices()
}
function introDismissed(){
 try{return localStorage.getItem(shelf.namespace()+'.welcome')==='done'}catch{return false}
}
$('skipIntro').onclick=()=>{
 $('firstSteps').hidden=true
 try{localStorage.setItem(shelf.namespace()+'.welcome','done')}catch{}
}
$('beginPlan').onclick=()=>{
 editPlan()
 if(state.demo){
  importingExample=true
  $('raw').value=$('planName').value=''
  syncExample()
 }
 $('planName').focus()
}
$('heroSplit').onclick=()=>$('openSplit').click()
function refreshNotices(){
 const now=today(),plan=schedule(state,now),list=$('noticeList')
 const key=shelf.namespace()+'.notices'
 let seen=[]
 try{seen=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(seen))seen=[]}catch{}
 const ids=[]
 list.replaceChildren()
 function notice(text,target){
  const id=now+'|'+state.exam+'|'+target+'|'+(target==='focusTab'?plan.done:target==='emergency'?missing:'')
  ids.push(id)
  const b=action(list,text,()=>$(target).click())
  b.classList.toggle('fresh',!seen.includes(id))
 }
 const missing=plan.left.reduce((n,b)=>n+b.minutes,0)
 const blocks=plan.days.find(d=>d.day===now)?.blocks||[]
 const due=reviewQueue(state,now).filter(r=>r.due<=now).length
 const missed=Object.entries(state.expected||{}).filter(([day,n])=>day<now&&day>=offset(now,-7)&&n>0).length
 const completed=state.log.filter(l=>l.day===now&&l.source==='Timer').at(-1)
 if(completed)notice('Focus complete · '+completed.name+' · '+durationText(completed.minutes)+' saved','timeline')
 if(missing)notice(durationText(missing)+' outside your study budget. Review recovery options.','emergency')
 if(missed&&plan.done<plan.total)notice('Unfinished work on '+missed+' of the last 7 days. Review your schedule.','monthTab')
 if(due)notice(due+' recall checks due. Start revision.','revision')
 if(blocks.length)notice('Today · '+blocks[0].name+' · '+durationText(blocks[0].minutes),'focusTab')
 if(plan.total&&plan.done===plan.total)notice('Plan completed! View your progress.','analytics')
 if(achievements(state,now).active>=5)notice('Weekly goal reached · 5 active days','awardsTab')
 else if(state.log.length)notice('First study session complete · View awards','awardsTab')
 if(!ids.length)add(list,'p','You’re all caught up.')
 const count=ids.filter(id=>!seen.includes(id)).length
 $('unread').hidden=$('markRead').hidden=!count
 $('unread').textContent=count
 $('bell').setAttribute('aria-label',count+' unread notifications')
 $('markRead').onclick=()=>{
  try{localStorage.setItem(key,JSON.stringify(ids))}catch{}
  $('unread').hidden=$('markRead').hidden=true
  $('bell').setAttribute('aria-label','0 unread notifications')
  for(const item of list.children)item.classList.remove('fresh')
  $('bell').focus()
 }
}
function accountDetails(){
 const user=window.googleProfile
 $('identity').textContent=user?.displayName||profile.name||'My profile'
 $('accountStatus').textContent=$('cloudStatus').textContent||$('cloudBadge').textContent||'Saved on this device'
 $('logout').hidden=$('cloudExit').hidden
}
$('profileSync').onclick=()=>$('syncButton').click()
$('appearance').onclick=()=>$('prefsTab').click()
$('logout').onclick=()=>$('cloudExit').click()
new MutationObserver(accountDetails).observe($('cloudStatus'),{childList:true})
let openTrigger
function hideFlyout(){
 if(!openTrigger)return
 $(openTrigger.getAttribute('aria-controls')).hidden=true
 openTrigger.setAttribute('aria-expanded','false')
 openTrigger=null
}
for(const trigger of $('utilities').children){
 trigger.setAttribute('aria-expanded','false')
 trigger.onclick=()=>{
  const wasOpen=trigger===openTrigger
  hideFlyout()
  if(wasOpen)return
  accountDetails()
  refreshNotices()
  openTrigger=trigger
  trigger.setAttribute('aria-expanded','true')
  const box=$(trigger.getAttribute('aria-controls'))
  box.hidden=false
  box.querySelector('button:not([hidden]):enabled')?.focus({preventScroll:true})
 }
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#utilities')&&(!e.target.closest('.fly')||e.target.closest('.fly button')&&e.target.id!=='markRead'))hideFlyout()
},true)
document.addEventListener('keydown',e=>{
 if(openTrigger&&e.key==='Escape'){openTrigger.focus();hideFlyout()}
})
document.addEventListener('focusin',e=>{if(!e.target.closest('.fly,#utilities'))hideFlyout()})
document.addEventListener('planupdate',refreshOverview)
document.addEventListener('videoschanged',refreshRecent)
document.addEventListener('switchlibrary',()=>queueMicrotask(refreshOverview))
refreshOverview()

function reviewHeader(box,label,total,caption){
 const banner=add(box,'div','')
 banner.className='reviewBanner'
 add(banner,'span',label)
 add(banner,'b',total)
 add(banner,'div',caption)
}
const dayLabel=date=>new Date(date+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short'})
function weeklyView(back=0){
 const r=weeklyReview(state,today(),back)
 const box=openPanel('Weekly report')
 const nav=add(box,'nav','')
 action(nav,'‹ Earlier',()=>weeklyView(back+1)).disabled=!state.log.some(l=>l.day<r.start)
 action(nav,'Later ›',()=>weeklyView(back-1)).disabled=!back
 const diff=r.minutes-r.previous
 reviewHeader(box,dayLabel(r.start)+' – '+dayLabel(r.end)+' · '+r.end.slice(0,4),durationText(r.minutes),
  r.active+' active '+(r.active===1?'day':'days')+' · '+r.sessions+(r.sessions===1?' session':' sessions'))
 add(box,'p',diff?durationText(Math.abs(diff))+(diff>0?' more':' less')+' than the same days last week.':r.minutes?'You matched the same days last week.':'Log a session to start your report.')
 const chart=insight(box)
 weeklyBars(chart,r)
 if(r.topics.length){
  const best=r.days.reduce((a,b)=>b.minutes>a.minutes?b:a)
  add(box,'h3','Where your time went')
  for(const [name,min] of r.topics){
   add(box,'small',name+' · '+durationText(min))
   const meter=add(box,'progress','')
   meter.max=r.minutes;meter.value=min;meter.setAttribute('aria-label',name)
  }
  add(box,'p','Your busiest day was '+dayLabel(best.date)+' with '+durationText(best.minutes)+'. '+r.topics[0][0]+' took '+Math.round(100*r.topics[0][1]/r.minutes)+'% of your study time.')
 }
 if(!back){
  const plan=schedule(state,today()),next=plan.days[0]?.blocks[0]
  const missing=plan.left.reduce((n,t)=>n+t.minutes,0)
  const tip=insight(box)
  add(tip,'h3','Next step')
  add(tip,'p',missing?durationText(missing)+' won’t fit. Adjust your remaining days in Rescue plan.':next?'Make time for '+next.name+' on '+dayLabel(plan.days[0].day)+' · '+durationText(next.minutes)+'.':plan.total?'Check Revision for topics ready to revisit.':'Add your first topic in Edit study plan.')
 }
 action(box,'Streak calendar',()=>streakView())
}
function streakView(month=today().slice(0,7),selected=today()){
 const now=today(),first=month+'-01'
 const last=offset(month+'-28',4).slice(0,7)+'-01'
 const prev=offset(first,-1).slice(0,7)
 const box=openPanel('Streak calendar')
 const totals=new Map()
 for(const l of state.log)totals.set(l.day,(totals.get(l.day)||0)+l.minutes)
 const active=[...totals.keys()].filter(d=>d.startsWith(month)).length
 const nav=add(box,'nav','')
 action(nav,'‹ Previous',()=>streakView(prev)).disabled=!state.log.some(l=>l.day<first)
 action(nav,'Next ›',()=>streakView(last.slice(0,7))).disabled=last>now
 const best=achievements(state,now).best
 const monthName=new Date(first+'T12:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})
 reviewHeader(box,monthName,active+(active===1?' active day':' active days'),'Current streak · '+$('streak').textContent+'   /   Best · '+best+(best===1?' day':' days'))
 const grid=add(box,'div','')
 grid.id='monthHeat'
 for(const label of ['Mo','Tu','We','Th','Fr','Sa','Su'])add(grid,'span',label)
 for(let j=0;j<(new Date(first).getUTCDay()+6)%7;j++)add(grid,'span','')
 add(box,'small','Darker tiles show more minutes · 1–29 / 30–59 / 60+')
 const detail=insight(box)
 detail.setAttribute('role','status')
 function select(date){
  for(const b of grid.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.date===date))
  detail.replaceChildren()
  add(detail,'h3',dayLabel(date)+' · '+durationText(totals.get(date)||0))
  if(!totals.has(date))add(detail,'small','No sessions logged.')
  for(const l of state.log.filter(l=>l.day===date))add(detail,'small',l.name+' · '+durationText(l.minutes))
 }
 for(let date=first;date<last;date=offset(date,1)){
  const day=date,n=totals.get(day)||0
  const b=action(grid,String(Number(day.slice(-2))),()=>select(day))
  b.dataset.date=day;b.dataset.level=n>=60?3:n>=30?2:n?1:0
  b.disabled=day>now
  b.setAttribute('aria-label',day+' · '+durationText(n))
  if(day===now)b.setAttribute('aria-current','date')
 }
 select(selected.startsWith(month)?selected:[...totals.keys()].filter(d=>d.startsWith(month)).sort().pop()||first)
 action(box,'Weekly report',()=>weeklyView())
}
$('weekly').onclick=()=>weeklyView()
$('streakView').onclick=()=>streakView()

function readNote(topic,text){
 $('readTitle').textContent=topic
 $('readText').textContent=text.trim()?text:'No notes yet. Close this view to write your first note.'
 $('reader').showModal()
 $('reader').scrollTop=0
}
$('readFocus').onclick=()=>readNote($('subject').textContent,$('notes').value)
$('closeReader').onclick=()=>$('reader').close()
$('reader').onclose=()=>$('readText').textContent=''
let readingSize=19
function resizeReading(delta){
 readingSize=Math.max(16,Math.min(31,readingSize+delta))
 $('readText').style.fontSize=readingSize+'px'
 $('smaller').disabled=readingSize===16
 $('larger').disabled=readingSize===31
}
$('smaller').onclick=()=>resizeReading(-3)
$('larger').onclick=()=>resizeReading(3)
$('paper').onclick=()=>{
 const light=$('reader').classList.toggle('paper')
 $('paper').textContent=light?'Night':'Paper'
}
document.addEventListener('switchlibrary',()=>$('reader').close())
function homeGreeting(){
 const last=state.log.at(-1)
 if(!last)return
 const days=Math.round((Date.parse(today())-Date.parse(last.day))/86400000)
 const when=days===0?'today':days===1?'yesterday':dayLabel(last.day)
 $('motivation').textContent='Welcome back · '+durationText(last.minutes)+' on '+last.name+' '+when+($('streak').textContent.startsWith('0 ')?'':' · '+$('streak').textContent+' in a row')
}

homeGreeting()

// Keep one timer across the dashboard and modal surfaces, including the note reader.
function placeDock(){
 const dock=$('timerDock')
 dock.hidden=$('pill').hidden
 const host=document.querySelector('dialog[open]#reader')||document.querySelector('dialog[open]#devices')||document.querySelector('dialog[open]:not(#session)')||document.body
 if(host!==dock.parentNode)host.append(dock)
}
const dockWatch=new MutationObserver(placeDock)
for(const d of document.querySelectorAll('dialog'))dockWatch.observe(d,{attributes:true,attributeFilter:['open']})
dockWatch.observe($('pill'),{attributes:true,attributeFilter:['hidden']})
$('floatPause').onclick=()=>$('toggle').click()

placeDock()

// Completion sound is separate from optional ambient audio.
let alarmContext
function prepareAlarm(){
 if(!profile.alarm)return
 try{
  if(!alarmContext)alarmContext=new AudioContext()
  if(alarmContext.state==='suspended')alarmContext.resume().catch(()=>{})
 }catch{}
}
// Schedule on the audio clock as well as checking wall time on resume.
let scheduledTone
function cancelTone(completing=false){
 if(!scheduledTone)return false
 const {at,nodes}=scheduledTone
 scheduledTone=null
 if(completing&&alarmContext.state==='running'&&alarmContext.currentTime>=at-.025)return true
 for(const tone of nodes)tone.disconnect()
 return false
}
function armTone(timer){
 cancelTone()
 if(profile.alarm&&timer?.running&&timer.end>Date.now())ringAlarm(timer.end)
}
function ringAlarm(deadline=0){
 if(!profile.alarm)return
 prepareAlarm()
 if(!alarmContext)return
 const ctx=alarmContext
 const start=ctx.currentTime+Math.max(0,deadline-Date.now())/1000
 if(deadline)scheduledTone={at:start,nodes:[]}
 for(const delay of [0,.32,.64]){
  const tone=ctx.createOscillator(),gain=ctx.createGain(),at=start+delay
  if(deadline)scheduledTone.nodes.push(tone)
  tone.frequency.value=830
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(.16,at+.025)
  gain.gain.exponentialRampToValueAtTime(.0001,at+.26)
  tone.connect(gain).connect(ctx.destination)
  tone.start(at);tone.stop(at+.27)
 }
}
function paintAlarm(){
 $('alarmSwitch').textContent=profile.alarm?'Alarm on':'Alarm off'
 $('alarmSwitch').setAttribute('aria-pressed',String(!!profile.alarm))
 $('alarmHelp').textContent='End of focus and break. Keep this tab open and volume on. Sleeping devices may delay or silence alerts.'
}
$('alarmSwitch').onclick=()=>{
 profile.alarm=!profile.alarm
 remember();paintAlarm();prepareAlarm();armTone(state.timer)
}
$('testAlarm').onclick=()=>{
 profile.alarm=true
 remember();paintAlarm();ringAlarm();armTone(state.timer)
 $('alarmHelp').textContent=alarmContext?'Alarm enabled. If silent, check device volume and browser audio permissions.':'Audio unavailable. You’ll still see a completion message.'
}
paintAlarm()

let lastExport=0
function updateDeadline(end){
 const button=$('endCalendar')
 button.disabled=!end
 $('endTime').textContent=end?'Finishes '+new Date(end).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit',second:'2-digit'}):'Paused · resume to set an alert'
 $('exportHelp').textContent=lastExport&&lastExport!==end?'Your previous calendar alert won’t change. Remove it in Calendar and add a new one after resuming.':'Import the downloaded event and check its alert is set for the start of the event. Pausing or stopping here won’t cancel the calendar alert.'
}
$('endCalendar').onclick=()=>{
 const t=state.timer
 if(!t?.running||t.end<=Date.now())return updateDeadline(0)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([endReminder(t.end,Date.now())],{type:'text/calendar;charset=utf-8'}))
 a.download='StudyRescue-focus-end.ics'
 a.click()
 lastExport=t.end
 $('exportHelp').textContent='Open StudyRescue-focus-end.ics in Calendar, save the event and verify its alert. Update it manually if you pause or stop.'
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function refreshDeviceAlerts(){
 const enabled=profile.deviceAlert&&window.Notification?.permission==='granted'
 $('deviceAlert').setAttribute('aria-pressed',String(!!enabled))
 $('deviceAlert').textContent=enabled?'Turn off notifications':'Enable notifications'
 $('deviceHelp').textContent=enabled?'Enabled on this browser. If the browser sleeps, this alert may arrive late.':'Optional. For a locked screen, use your Clock app or the calendar event below.'
}
async function deliverAlert(title){
 const reg=await navigator.serviceWorker.getRegistration()
 if(!reg?.active||!reg.showNotification)throw Error('Unavailable')
 await reg.showNotification(title,{body:'StudyRescue',tag:'sr-focus',icon:'icon-192.png',silent:false})
}
$('deviceAlert').onclick=async()=>{
 if(profile.deviceAlert&&window.Notification?.permission==='granted'){
  profile.deviceAlert=false;remember();refreshDeviceAlerts();return
 }
 const help=$('deviceHelp')
 if(!window.Notification?.requestPermission||!navigator.serviceWorker){
  help.textContent='Browser notifications unavailable. Use Clock or Calendar instead.'
  return
 }
 try{
  if(await Notification.requestPermission()!=='granted'){
   help.textContent='Notifications are off. Check browser permissions or use Calendar.'
   return
  }
  await deliverAlert('Test alert · StudyRescue')
  profile.deviceAlert=true
  remember();refreshDeviceAlerts()
 }catch{help.textContent='Could not send a test. Check notification settings or use Calendar.'}
}
refreshDeviceAlerts()

function signalEnd(message,deadline,sounded=false){
 if(profile.deviceAlert&&window.Notification?.permission==='granted'&&Date.now()-deadline<60000)
  deliverAlert(message.startsWith('Focus')?'Focus session complete':'Break complete').catch(()=>{$('deviceHelp').textContent='Notification unavailable. Use your Clock app for a reliable alarm.'})

 if(!sounded)ringAlarm()
 const host=document.querySelector('dialog[open]#reader')||document.querySelector('dialog[open]')||document.body
 const toast=add(host,'div',message)
 toast.className='sessionNotice'
 toast.setAttribute('role','alert')
 setTimeout(()=>toast.remove(),8000)
}

restoreTimer()
