const $=id=>document.getElementById(id)
function today(){
 const d=new Date()
 return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const key='studyrescue1'
let state={topics:parse("Cloud fundamentals | 60\nIdentity and access | 75\nNetworking | 90\nStorage | 60\nPractice exam | 90\nReview missed questions | 45"),daily:45,weekend:120,off:[],exam:offset(today(),7),log:[],demo:true}
const examples=[
 [],
 ['Linear equations','Geometry','Probability','Statistics','Practice paper','Review mistakes'],
 ['Arrays','Linked lists','Trees','Graphs','Mock exam','Review mistakes'],
 ['Quantitative aptitude','Reasoning','Comprehension','Data interpretation','Timed practice','Error review'],
 state.topics.map(t=>t.name),
 ['Core vocabulary','Listening practice','Grammar','Reading','Conversation practice','Vocabulary review']
]
const sampleText=i=>examples[i].map((name,j)=>name+' | '+stateSample[j]).join('\n')
const stateSample=state.topics.map(t=>t.minutes)
state.topics=parse(sampleText(3))
let customDraft=''
$('sample').onchange=()=>{
 const i=$('sample').selectedIndex
 $('raw').value=i?sampleText(i):customDraft
 if(!i)$('raw').focus()
}
function syncExample(){
 const text=$('raw').value
 const match=examples.findIndex((_,i)=>i>0&&sampleText(i)===text)


 if(match<0)customDraft=text
 $('sample').selectedIndex=Math.max(0,match)
}
$('raw').oninput=syncExample
function warn(){$('storage').textContent='Storage unavailable · print to keep a copy'}
try{state=JSON.parse(localStorage.getItem(key))||state}catch{warn()}
let blocked=[]
function showDates(){
 const dates=$('dates')
 dates.replaceChildren()
 for(const day of blocked){
  const button=add(dates,'button',day+' ×')
  button.type='button'
  button.onclick=()=>{blocked=blocked.filter(d=>d!==day);showDates()}
 }
}
$('add').onclick=()=>{
 const day=$('away').value
 if(!day||day<today()||day>=$('exam').value){
  $('error').textContent='Choose a date from today up to the day before your target date.'
  return
 }
 blocked=[...new Set([...blocked,day])].sort()
 $('away').value=''
 $('error').textContent=''
 showDates()
}
function fill(){
 $('planName').value=state.name||''
 customDraft=''
 blocked=[...(state.off||[])]
 showDates()
 $('weekend').value=state.weekend??state.daily
 $('raw').value=state.topics.map(t=>t.name+' | '+t.minutes).join('\n')
 syncExample()
 $('exam').value=state.exam
 $('daily').value=state.daily
}
let importingExample=false
function editPlan(){
 importingExample=false
 fill()
 $('away').value=''
 $('error').textContent=''
 $('editor').showModal()
 $('editor').scrollTop=0
}
$('edit').onclick=editPlan
$('cancel').onclick=()=>$('editor').close()
let selectedDay
function durationText(n){
 return n<60?n+' min':Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'')
}
function drawWeek(p,now){
 const {span,balance}=availability(state,now)
 const margin=balance()
 const todayBlocks=p.days.find(d=>d.day===now)?.blocks||[]
 $('load').textContent=durationText(todayBlocks.reduce((s,b)=>s+b.minutes,0))
 $('remaining').textContent=durationText(p.total-p.done)
 $('marginLabel').textContent=margin<0?'Time shortfall':'Spare time'
 $('margin').classList.toggle('short',margin<0)
 $('margin').textContent=p.total?durationText(Math.abs(margin)):'—'
 $('until').textContent=span+(span===1?' day':' days')
 const bars=$('bars')
 bars.replaceChildren()
 const week=Array.from({length:7},(_,i)=>{
  const day=offset(now,i)
  const blocks=p.days.find(d=>d.day===day)?.blocks||[]
  return {day,minutes:blocks.reduce((n,b)=>n+b.minutes,0)}
 })
 const peak=Math.max(1,...week.map(d=>d.minutes))
 for(const [i,d] of week.entries()){
  const col=add(bars,'button','')
  col.onclick=()=>{
   selectedDay=d.day
   for(const button of bars.children)button.setAttribute('aria-pressed',String(button===col))
   const detail=$('dayDetail')
   detail.replaceChildren()
   const label=new Date(d.day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})
   add(detail,'b',label+' · '+durationText(d.minutes))
   const totals=new Map()
   for(const b of p.days.find(day=>day.day===d.day)?.blocks||[])totals.set(b.name,(totals.get(b.name)||0)+b.minutes)
   for(const [name,n] of totals)add(detail,'p',name+' · '+durationText(n))
   if(!totals.size)add(detail,'p',d.day===state.exam?'Target day':d.day>state.exam?'After your target date':state.off?.includes(d.day)||state.skip===d.day?'Kept free':'No remaining sessions')
  }
  col.title=d.day+' · '+d.minutes+' minutes'
  col.setAttribute('aria-label',col.title)
  add(col,'b',d.minutes)
  add(col,'i','').style.height=Math.max(3,82*d.minutes/peak)+'px'
  add(col,'span',i?new Date(d.day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short'}):'Today')
 }
 bars.children[Math.max(0,week.findIndex(d=>d.day===selectedDay))].onclick()
}
function rememberDates(){
 const now=today()
 const past=Object.fromEntries(Object.entries(state.expected||{}).filter(([d])=>d<now))
 for(const d of schedule(state,now).days)past[d.day]=d.blocks.reduce((n,b)=>n+b.minutes,0)
 state.expected=past
}
function persist(completion){
 const parent=state.version
 state.version=completion||(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'))
 state.parents=parent?[parent,...(state.parents||[])].slice(0,100):[]
 rememberDates()
 $('reward').hidden=true
 try{localStorage.setItem(key,JSON.stringify(state));document.dispatchEvent(new Event('syncchange'));$('storage').textContent='Saved in this browser'}catch{warn()}
}
function save(completion){
 persist(completion)
 render()
}
$('setup').onsubmit=e=>{
 e.preventDefault()
 try{
  const topics=parse($('raw').value)
  if($('exam').value<=today() || $('exam').value.length!==10)throw Error('Choose a future target date.')
  const names=new Set(topics.map(t=>t.name))
  if(importingExample && !state.demo && state.topics.length && !confirm('Replace your saved plan and its progress with this edited example?'))return
  if(!importingExample && state.log.some(x=>!names.has(x.name))&&!confirm('Discard progress for removed or renamed topics?'))return
  state={...state,name:$('planName').value.trim(),topics,off:[...blocked],weekend:Number($("weekend").value),daily:Number($('daily').value),exam:$('exam').value,
   pins:importingExample?[]:(state.pins||[]).filter(p=>names.has(p.name)&&p.day>=today()&&p.day<$('exam').value&&!blocked.includes(p.day)),expected:importingExample?{}:state.expected,reviews:importingExample?[]:(state.reviews||[]).filter(r=>names.has(r.name)),skip:importingExample?null:state.skip,log:importingExample?[]:state.log.filter(x=>names.has(x.name)),demo:false}
  $('error').textContent=''
  fill();save()
  $("editor").close()
  if(innerWidth<751)$('output').scrollIntoView()
 }catch(err){$('error').textContent=err.message}
}
$('clear').onclick=()=>{
 if(!confirm('Clear the plan and all completed sessions?'))return
 state={version:state.version,parents:state.parents,topics:[],log:[],daily:45,weekend:120,off:[],exam:offset(today(),7)}
 fill();save();$('raw').focus()
}
$('skip').onclick=()=>{state.skip=state.skip===today()?null:today();save()}
$('undo').onclick=()=>{const removed=state.log.pop()
 if(removed?.pin){
  const pin=state.pins?.find(p=>p.id===removed.pin)
  if(pin)pin.minutes+=removed.minutes
  else (state.pins??=[]).push({id:removed.pin,name:removed.name,minutes:removed.minutes,day:removed.day})
 }
 if(removed)state.reviews=(state.reviews||[]).filter(r=>r.name!==removed.name)
 save()}
$('print').onclick=()=>window.print()
function add(parent,tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
const revealItems=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.add('reveal')
  revealItems.unobserve(entry.target)
 }
})
function render(){
 revealItems.disconnect()
 const now=today(),p=schedule(state,now)
 drawWeek(p,now)
 const dueCount=reviewQueue(state,now).filter(r=>r.due===now).length
 $('revision').textContent=dueCount?'Revision · '+dueCount+' due':'Revision'
 $('empty').hidden=!!p.total
 $('empty').textContent='Open Edit study plan to add topics or try an example.'
 const missing=p.left.reduce((s,b)=>s+b.minutes,0)
 $('caption').textContent=(state.demo?'EXAMPLE PLAN':state.name||'YOUR PLAN')+' · Target '+new Date(state.exam+'T12:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})
 $('summary').textContent=p.done+' / '+p.total+' min studied'
 $('meter').max=p.total||1
 $('meter').value=p.done
 $('hint').textContent=!p.total?'Add your syllabus to begin.':p.done===p.total?'All topics complete!':missing?missing+' min won’t fit. Adjust your hours or move essential topics up.':'Everything fits before your target date.'
 $('undo').disabled=!state.log.length
 $('skip').textContent=state.skip===now?'Restore today':'Skip rest of today'
 $('skip').disabled=!p.total||now>=state.exam||state.off?.includes(now)
  $('calendar').disabled=!p.days.length
 $('calendar').onclick=()=>{
  const field=$('alarmTime')
  const notice=$('alarmNotice')
  const update=()=>{
   const past=field.value&&new Date(p.days[0].day+'T'+field.value)<=new Date()
   notice.textContent=p.days.length+' scheduled day(s). '+(past?'Today’s time has passed. Choose a later time for an alert today.':'One event per day, with an alert at the start.')
  }
  field.oninput=update
  update()
  $('closeAlerts').onclick=()=>$('alerts').close()
  $('exportForm').onsubmit=e=>{e.preventDefault();download(field.value)}
  $('allDay').onclick=()=>download('')
  $('alerts').showModal()
  $('alerts').scrollTop=0
 }
 function download(time){
  const url=URL.createObjectURL(new Blob([calendar(p.days,new Date(),time)],{type:'text/calendar'}))
  const link=document.createElement('a')
  link.href=url
  link.download=time?'StudyRescue-reminders.ics':'StudyRescue.ics'
  link.click()
  $('alarmNotice').textContent='Next, import the downloaded file into your calendar. No reminders are active until you do.'
  setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 const first=p.days[0],active=first?.day===now,block=first?.blocks[0]
 $('next').textContent=block?.name||(!p.total?'Plan your first session':missing?'Review your schedule':'All topics complete')
 $('duration').textContent=block?block.minutes+' min'+(active?' · Today':' · '+first.day):''
 $('focus').textContent=active?'▶  Start focus':'Edit study plan'
 $('focus').onclick=active?()=>startSession(block,now):editPlan
 $('percent').textContent=(p.total?Math.round(100*p.done/p.total):0)+'% complete'
 $('topics').replaceChildren()
 const topicLog=new Map()
 for(const entry of state.log)topicLog.set(entry.name,(topicLog.get(entry.name)||0)+entry.minutes)
 for(const topic of state.topics){
  const done=topicLog.get(topic.name)||0
  const row=add($('topics'),'div','')
  add(row,'span',topic.name)
  row.className='topicLine'+(done>=topic.minutes?' complete':'')
  row.style.setProperty('--delay',Math.min(6,row.parentNode.childElementCount-1)*65+'ms')
  add(row,'small',(done>=topic.minutes?'✓ ':'')+Math.min(done,topic.minutes)+' / '+topic.minutes+' min')
  const track=add(row,'span','')
  track.className='topicTrack'
  track.setAttribute('aria-hidden','true')
  add(track,'b','').style.width=Math.min(100,100*done/topic.minutes)+'%'
  revealItems.observe(row)
 }
 const rescue=$('rescue')
 rescue.replaceChildren()
 if(missing){
  const box=add(rescue,'article','')
  add(box,'h3','Ways to catch up')
  const budget=recovery(state,now)
  if(budget){
   add(box,'p','To fit all topics, try '+budget.daily+' min per weekday and '+budget.weekend+' min per weekend day. Blocked dates stay free.')
   add(box,'button','Preview new hours').onclick=()=>{
    editPlan()
    $("daily").value=budget.daily
    $('weekend').value=budget.weekend
    $('daily').focus()
    $('error').textContent='Select Update plan to apply these hours.'
   }
  }else add(box,'p','Try a later target date or open up a day you kept free.')
  if(p.days.length){
   add(box,'p','Keep your hours and see what would move out of the plan.')
   const preview=add(box,'div','')
   for(const topic of p.left){
    add(box,'button','Prioritize '+topic.name).onclick=()=>{
     preview.replaceChildren()
     const change=prioritize(state,topic.name,now)
     if(!change){add(preview,'p','This topic already has all the time available.');return}
     add(preview,'p',topic.name+' gains '+change.gain+' min. Time taken from '+change.losses.map(t=>t.name+' ('+t.minutes+' min)').join(', ')+'.')
     add(preview,'button','Use this order').onclick=()=>{
      if($('raw').value!==state.topics.map(t=>t.name+' | '+t.minutes).join('\n')&&!confirm('Replace the topic draft with this order?'))return
      editPlan()
      $('raw').value=change.topics.map(t=>t.name+' | '+t.minutes).join('\n')
      syncExample()
      $('raw').focus()
      $('error').textContent='Select Update plan to apply this order.'
     }
    }
   }
  }
 }
 const list=$('list')
 list.replaceChildren()
 function card(title,blocks,active=false){
  const box=add(list,'article','')
  if(active)box.className='today'
  box.style.setProperty('--delay',Math.min(4,list.childElementCount-1)*65+'ms')
  revealItems.observe(box)
  add(box,'h3',title)
  for(const b of blocks){
   const row=add(box,'div','')
   row.className='row'
   row.style.setProperty('--delay',Math.min(5,box.childElementCount)*75+'ms')
   add(row,'span',b.name)
   add(row,'small',b.minutes+' min')
   if(active){
   add(row,'button','Done ✓').onclick=()=>{
    if(today()!==now)return render()
    recordMinutes(b,b.minutes,now,'Manual')
    save()
    reward(b.minutes)
   }
   const session=add(row,'button','Focus / log')
   session.className='session'
   session.onclick=()=>startSession(b,now)
   }
  }
  return box
 }
 if(missing)card('Outside your budget',p.left).className='warning'
 for(const d of p.days){
  const label=new Date(d.day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
  card((d.day===now?'Today · ':'')+label,d.blocks,d.day===now)
 }
 const byDay=new Map()
 let total=0
 for(const entry of state.log){
  total+=entry.minutes
  byDay.set(entry.day,(byDay.get(entry.day)||0)+entry.minutes)
 }
 let week=0,streak=0
 for(let i=0;i<7;i++)week+=byDay.get(offset(now,-i))||0
 let cursor=byDay.has(now)?now:offset(now,-1)
 while(byDay.has(cursor)){streak++;cursor=offset(cursor,-1)}
 $('todayTime').textContent=durationText(byDay.get(now)||0)
 $('weekTime').textContent=durationText(week)
 $('totalTime').textContent=durationText(total)
 const studied=byDay.get(now)||0
 const blocks=p.days.find(d=>d.day===now)?.blocks||[]
 const goal=studied+blocks.reduce((n,b)=>n+b.minutes,0)
 const pct=goal?Math.floor(studied*100/goal):0
 $('goalValue').textContent=pct+'%'
 $('goalRing').style.setProperty('--fill',pct+'%')
 $('briefTitle').textContent=(goal?durationText(studied)+' of '+durationText(goal)+' today':"Today’s briefing")
 const next=blocks[0]
 const plan=next?'':p.done===p.total&&p.total?'All topics complete. ':p.days[0]?'Next study day: '+p.days[0].day+'. ':''
 $('briefText').textContent=plan+(missing?durationText(missing)+' won’t fit before your target. Review your available hours.':dueCount?dueCount+' recall checks due today.':next?blocks.length+(blocks.length===1?' block left today.':' blocks left today.'):p.total&&p.done===p.total?'Take a look at your progress.':state.skip===now?'Today is skipped.':studied?'You’ve finished today’s plan.':p.days.length?'Enjoy your time off.':'Add a topic or adjust your dates.')
 const task=missing?['Review plan','emergency']:dueCount?['Review now','revision']:next?['View calendar','monthTab']:p.total?['View progress','analytics']:['Edit plan',null]
 $('briefAction').textContent=task[0]
 $('briefAction').onclick=()=>{
  if(!task[1])return editPlan()
  $(task[1]).click()

 }
 $('goalRing').onclick=()=>$('analytics').click()
 const weekStart=offset(now,-((new Date(now).getUTCDay()+6)%7))
 const weekly=Array.from({length:7},(_,i)=>byDay.get(offset(weekStart,i))||0)
 $('weekSummary').textContent=durationText(weekly.reduce((n,m)=>n+m,0))
 $('runSummary').textContent=streak+(streak===1?' day':' days')
 $('weekSpark').replaceChildren()
 $('runSpark').replaceChildren()
 weekly.forEach((minutes,i)=>{
  const bar=add($('weekSpark'),'i','')
  bar.style.height=minutes/Math.max(1,...weekly)*100+'%'
  if(minutes)bar.className='logged'
  const point=add($('runSpark'),'i','')
  if(byDay.has(offset(now,i-6)))point.className='logged'
  if(i===6)point.classList.add('current')
 })
 $('streak').textContent=streak+(streak===1?' day':' days')
 document.dispatchEvent(new Event('planupdate'))
 if(state.log.length)card('Completed · latest first',state.log.slice().reverse().map(x=>({...x,name:x.day+' · '+x.name+' · '+(x.source||'Manual')})))
}
fill()
render()
let last=today()
setInterval(()=>{if(today()!==last){last=today();render()}},30000)




let detachTimer=()=>{}
function recordMinutes(block,minutes,day,source,at=Date.now()){
 if(block.pin){
  state.pins=(state.pins||[]).map(p=>p.id===block.pin?{...p,minutes:p.minutes-minutes}:p).filter(p=>p.minutes>0)
 }
 state.log.push({name:block.name,minutes,day,source,at,pin:block.pin})
}
function startSession(block,day,restored=null){
 if(!restored&&state.timer)return $('pill').click()
 if(!restored&&today()!==day)return render()
 const dialog=$('session'),field=$('minutes'),toggle=$('toggle')
 const full=block.minutes*60000
 let remaining=restored?.remaining??full,end=restored?.end??(Date.now()+full)
 let running=restored?.running??true,finished=false,interval
 function checkpoint(){
  updateDeadline(running?end:0)
  state.timer={block,day,remaining,end,running,draft:field.value}
  armTone(state.timer)
  persist()
 }
 $('subject').textContent=block.name
 setupDesk(block)
 setupAudio()
 updateDeadline(running?end:0)
 if(!restored)prepareAlarm()
 toggle.disabled=false
 field.max=block.minutes
 field.value=restored?.draft??''
 field.placeholder='1–'+block.minutes
 detachTimer=()=>{
  finished=true
  cancelTone()
  $('pill').hidden=true
  if($('player').querySelector('iframe'))stopTracking()
  $('player').replaceChildren()
  clearInterval(interval)
  stopAudio()
  document.removeEventListener('visibilitychange',tick)
  dialog.close()
 }
 function close(){
  detachTimer()
  delete state.timer
  persist()
 }
 function log(minutes,source){
  if(finished)return
  const sounded=cancelTone(source==='Timer')
  const doneId=source==='Timer'&&state.version?'end-'+state.version:null
  detachTimer()
  delete state.timer
  recordMinutes(block,minutes,day,source,source==='Timer'?end:Date.now())
  save(doneId)
  reward(minutes)
  if(block.pomodoro&&source==='Timer')startBreak()
  if(source==='Timer')signalEnd('Focus complete · '+durationText(minutes)+' saved · '+block.name,end,sounded)
 }
 function tick(){
  if(finished)return
  if(running)remaining=Math.max(0,Math.min(full,end-Date.now()))
  $('dial').style.setProperty('--time',remaining/full*100+'%')
  $('dial').classList.toggle('paused',!running)
  const seconds=Math.ceil(remaining/1000)
  $('clock').textContent=[Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
  $('pill').textContent=(running?'◉ ':'Ⅱ ')+$('clock').textContent+' · '+block.name
  $('floatPause').textContent=toggle.textContent=running?'Pause':'Resume'
  $('limit').textContent=running?
   'Return on this browser to recover your timer. At zero, '+block.minutes+' minutes are logged automatically. Pause for breaks.':
   'Paused. Save whole minutes now or resume. Closing discards unsaved time.'
  if(!remaining)log(block.minutes,'Timer')
 }
 function pause(){
  tick()
  if(finished)return
  running=false
  stopAudio()
  const elapsed=Math.floor((full-remaining)/60000)
  field.value=elapsed||''
  checkpoint()
  tick()
 }
 toggle.onclick=()=>{
  if(running)return pause()
  prepareAlarm()
  end=Date.now()+remaining
  running=true
  tick()
  playAudio()
  field.value=''
  checkpoint()
  tick()
 }
 field.onfocus=()=>{if(running)pause()}
 field.oninput=()=>{if(running){running=false;stopAudio();tick()}checkpoint()}
 $('mini').onclick=()=>{if($('player').querySelector('iframe')){unloadFilm();studyMode('')}dialog.close();$('pill').hidden=false}
 $('pill').onclick=()=>{if(!finished){dialog.showModal();$('pill').hidden=true}}
 dialog.oncancel=e=>{e.preventDefault();close()}
 $('leave').onclick=close
 $('record').onsubmit=e=>{e.preventDefault();log(Number(field.value),'Manual')}
 dialog.showModal()
 if(!restored)checkpoint()
 else armTone(restored)
 document.addEventListener('visibilitychange',tick)
 interval=setInterval(tick,250)
 tick()
}
// Layered dusk landscape. Keep all decorative drawing local and deterministic.
let orbit=true
try{orbit=localStorage.getItem('study-scene')!=='sunrise'}catch{}
function setScene(){
 document.body.classList.toggle('orbit',orbit)
 $('switchScene').textContent=orbit?'☼  Sunrise':'✦  Orbit'
 $('switchScene').title=orbit?'Switch to the sunrise landscape':'Switch to the orbit illustration'
 drawLandscape()
}
$('switchScene').onclick=()=>{
 orbit=!orbit
 try{localStorage.setItem('study-scene',orbit?'orbit':'sunrise')}catch{}
 setScene()
}
function reward(minutes){
 const box=$('reward')
 box.replaceChildren()
 box.hidden=false
 const finished=$('meter').value===$('meter').max
 const {value,max}=$('meter')
 const mark=[75,50,25].find(n=>value*100>=max*n&&(value-minutes)*100<max*n)
 add(box,'b',finished?'✦  Plan complete':mark?'✦  '+mark+'% milestone reached':'✦  '+minutes+' min logged')
 add(box,'span','  ·  '+$('percent').textContent)
 if(!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<26;i++){
   const star=add(box,'i','')
   const a=i*2.4,d=70+(i*31)%120
   star.style.setProperty('--x',Math.cos(a)*d+'px')
   star.style.setProperty('--y',-Math.abs(Math.sin(a))*d-20+'px')
   star.style.setProperty('--tint',['#ffc864','#ff8aa5','#8866ff'][i%3])
  }
 }
 clearTimeout(reward.timeout)
 reward.timeout=setTimeout(()=>box.hidden=true,2600)
}

// Follow the outer tilted ring. Hide the far side behind the planet.
function satellite(x,y,r){
 const moon=$('satellite')
 moon.getAnimations().forEach(a=>a.cancel())
 if(!orbit||document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const frames=Array.from({length:181},(_,i)=>{
  const angle=i*Math.PI/90+.7
  const u=2.36*Math.cos(angle),v=2.36*.29*Math.sin(angle)
  const left=x+r*(u*Math.cos(.31)+v*Math.sin(.31))-7.5
  const top=y+r*(v*Math.cos(.31)-u*Math.sin(.31))-7.5
  const depth=.76+.32*Math.sin(angle)
  const size=Math.min(1,r/78)*depth
  return {transform:'translate('+left+'px,'+top+'px) scale('+size+')',
    opacity:v<0?Math.max(0,Math.min(1,(Math.hypot(u,v)-1)*9)):1}
 })
 moon.animate(frames,{duration:23000,iterations:Infinity})
}
function drawOrbit(ctx,w,h,rand){
 const mobile=innerWidth<=700
 const r=Math.min(w*.118,h*.36),x=w*(mobile?.69:.765),y=mobile?h-r*1.42:h*.49
 satellite(x,y,r)
 const tau=Math.PI*2
 function circle(x,y,r,c){
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function glow(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,'transparent')
  circle(x,y,r,g)
 }
 ctx.fillStyle='#11132e';ctx.fillRect(0,0,w,h)
 glow(x-r,y-r,5*r,'#553da0')
 glow(x+r*1.6,y+r,4*r,'#1e6c98')
 glow(x-r*.8,y+r,2.7*r,'#be6080')
 for(let i=0;i<Math.floor(w*h/420);i++){
  const a=rand()*w,b=rand()*h
  circle(a,b,.22+rand()*.85,'rgba(255,250,237,'+(.13+rand()*.76)+')')
 }
 for(const [u,v] of [[-1.48,-.83],[1.34,.65],[-2.42,.36],[.97,-1.23]]){
  const a=x+u*r,b=y+v*r
  glow(a,b,12,'#fff1c7af')
  ctx.fillStyle='#fff5d9'
  ctx.beginPath()
  for(let i=0;i<8;i++){
   const d=i%2?1.45:7
   ctx.lineTo(a+Math.cos(i*tau/8)*d,b+Math.sin(i*tau/8)*d)
  }
  ctx.fill()
 }
 ctx.save();ctx.translate(x,y);ctx.rotate(-.31);ctx.scale(r,r)
 function ring(size,ratio,front,c,width){
  ctx.beginPath();ctx.ellipse(0,0,size,size*ratio,0,front?0:Math.PI,front?Math.PI:tau)
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()
 }
 const rings=Array.from({length:102},(_,i)=>[1.18+i*.008,i>72&&i<80?'#27234b55':'rgba(255,229,196,'+(.14+rand()*.68)+')'])
 function belt(front){
  for(const [s,c] of rings)ring(s,.205,front,c,.006)
  for(const size of [2.15,2.36,3.34])ring(size,.29,front,'#efdeff66',.006)
 }
 belt(false)
 const g=ctx.createLinearGradient(0,-1,0,1)
 ;['#fff4c7','#ffc18e','#f39088','#af72ad','#7458a0','#29295e'].forEach((c,i)=>g.addColorStop(i/5,c))
 circle(0,0,1,g)
 ctx.save();ctx.clip()
 for(let i=0;i<210;i++){
  const b=rand()*2-1
  ctx.strokeStyle=rand()>.5?'#ffefd924':'#3a24571e'
  ctx.lineWidth=.002+rand()*.024
  ctx.beginPath();ctx.moveTo(-1,b);ctx.quadraticCurveTo(0,b+.18+rand()*.05,1,b);ctx.stroke()
 }
 const shade=ctx.createRadialGradient(-.62,-.68,.14,-.62,-.68,1.85)
 shade.addColorStop(0,'#fff7df44');shade.addColorStop(.52,'#14133311');shade.addColorStop(1,'#100f38da')
 circle(0,0,1,shade);ctx.restore()
 belt(true)
 for(const [a,b,d] of [[-1.84,-.45,.1],[1.79,.85,.175],[2.28,-.18,.045]]){
  const moon=ctx.createRadialGradient(a-d*.45,b-d*.64,.01,a,b,d)
  moon.addColorStop(0,'#fff2be');moon.addColorStop(.55,'#dc9abd');moon.addColorStop(1,'#473e7f')
  circle(a,b,d,moon)
 }
 ctx.restore()
 const veil=mobile?ctx.createLinearGradient(0,0,0,h):ctx.createLinearGradient(0,0,w,0)
 veil.addColorStop(0,'#10122bfa');veil.addColorStop(mobile?.5:.28,'#141534e6');veil.addColorStop(mobile?.74:.62,'#14153400')
 ctx.fillStyle=veil;ctx.fillRect(0,0,w,h)
}
function drawLandscape(){
 const canvas=$('scene'),ctx=canvas.getContext('2d')
 const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(devicePixelRatio,2)
 canvas.width=w*scale
 canvas.height=h*scale
 ctx.scale(scale,scale)
 let seed=23
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 if(orbit)return drawOrbit(ctx,w,h,rand)
 satellite()
 const narrow=w<620,x=w*.79,y=h*(narrow?.79:.42)
 function fill(gradient,colors){
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,w,h)
 }
 fill(ctx.createLinearGradient(0,0,0,y*1.4),['#162b48','#58627b','#d0977f','#ffd99a'])
 fill(ctx.createRadialGradient(x,y,0,x,y,w*.34),['#ffd998cc','#ffd69800'])
 for(let i=0;i<95;i++){
  ctx.fillStyle='rgba(255,246,208,'+rand()*.75+')'
  ctx.fillRect(rand()*w,rand()*y*.88,1.4,1.4)
 }
 const radius=Math.min(w*.052,h*.145)
 ctx.fillStyle='#ffedbe'
 ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()
 ctx.strokeStyle='#ffefbf66'
 ctx.beginPath();ctx.arc(x,y,radius*1.31,0,Math.PI*2);ctx.stroke()
 const base=narrow?h*.86:h*.62
 const height=narrow?70:h
 for(const [j,color] of ['#a68179','#796779','#4b5269','#273d55','#122b41'].entries()){
  ctx.fillStyle=color
  ctx.beginPath();ctx.moveTo(0,h)
  const points=[]
  let noise=0
  for(let i=0;i<=w;i+=2){
   noise=noise*.93+(rand()-.5)*2.6
   const u=i/w
   const v=base+height*(j*.115-.82*Math.abs(u-.79)+.052*Math.sin(26*u+2*j)+.025*Math.cos(u*59+j)+.014*Math.cos(117*u+j))+noise
   ctx.lineTo(i,v);points.push([i,v])
  }
  ctx.lineTo(w,h);ctx.fill()
  if(j>=3)for(const [a,b] of points){
   if(rand()<.48)continue
   const size=(j===4?45:18)*(.2+rand())*(narrow?.48:1)
   for(let k=0;k<4;k++){
    const top=b-size+k*size*.17,r=size*(.05+k*.025)
    ctx.beginPath();ctx.moveTo(a,top);ctx.lineTo(a-r,top+size*.55);ctx.lineTo(a+r,top+size*.55);ctx.fill()
   }
  }
 }
 fill(narrow?ctx.createLinearGradient(0,0,0,h):ctx.createLinearGradient(0,0,w,0),
  ['#112638','#112638fd','#112638ef','#112638bd','#11263800','#11263800'])
}
setScene()
new ResizeObserver(drawLandscape).observe($('scene'))


const sqlText='SQL basics | 45\nSQL joins | 60\nPractice questions | 45'
$('sqlText').textContent=sqlText
function lesson(skip=false,extra=false){
 const now=today(),daily=extra?75:60
 const demo={topics:parse(sqlText),daily,exam:offset(now,3),log:[],skip:skip?now:null}
 const plan=schedule(demo,now)
 const reserve=availability(demo,now).balance()
 const breakdown=$('breakdown')
 breakdown.replaceChildren()
 if(skip)add(breakdown,'p','Day 1 · Skipped')
 for(const d of plan.days){
  const day=1+(Date.parse(d.day)-Date.parse(now))/86400000
  const totals=new Map()
  for(const b of d.blocks)totals.set(b.name,(totals.get(b.name)||0)+b.minutes)
  add(breakdown,'p','Day '+day+' · '+[...totals].map(([name,n])=>name+' ('+n+' min)').join(' + '))
 }
 $('result').textContent=(plan.total+reserve)+' min available for '+plan.total+' min of study. '+(reserve<0?'You need '+(-reserve)+' more minutes.':reserve?reserve+' min spare.':'Everything fits.')
 $('miss').textContent=skip?'Restore today':'Skip today'
 $('miss').onclick=()=>lesson(!skip)
 $('catchUp').hidden=!skip||extra
 $('catchUp').onclick=()=>lesson(true,true)
}
$('help').onclick=()=>{
 lesson()
 $('guide').showModal()
 $('guide').scrollTop=0
}
$('dismiss').onclick=()=>$('guide').close()
$('useSQL').onclick=()=>{
 $('guide').close()
 editPlan()
 importingExample=true
 $('planName').value='SQL interview'
 $('raw').value=sqlText
 syncExample()
 $('daily').value=$('weekend').value=60
 $('exam').value=offset(today(),3)
 blocked=[]
 showDates()
 $('error').textContent='Editing a copy of the original example. Update plan replaces your saved plan. Cancel keeps it.'
}
setTimeout(()=>$('output').classList.remove('arrive'),1200)

// Presentation preferences are independent of study progress.
function dashboardControls(){
 const hero=document.querySelector('.hero')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const groups=[document.querySelector('.metrics'),document.querySelector('.columns aside')]
 const columns=document.querySelector('.columns')
 const defaults=groups.map(g=>Array.from(g.children))
 const key='study-layout-v1'
 let prefs={}
 try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const quiet=()=>reduced.matches||document.body.classList.contains('still')
 function storeLayout(message){
  prefs.order=groups.map((g,i)=>Array.from(g.children,c=>defaults[i].indexOf(c)))
  prefs.flip=columns.classList.contains('flipped')
  try{localStorage.setItem(key,JSON.stringify(prefs));$('layoutStatus').textContent=message}
  catch{$('layoutStatus').textContent='Layout changes last until you reload this page.'}
 }
 function motion(){
  document.body.classList.toggle('still',!!prefs.paused)
  $('motion').textContent=reduced.matches?'Reduced motion':prefs.paused?'Play motion':'Pause motion'
  $('motion').disabled=reduced.matches
  drawLandscape()
 }
 motion()
 reduced.addEventListener('change',motion)
 $('motion').onclick=()=>{prefs.paused=!prefs.paused;motion();storeLayout('Motion preference saved.')}
 $('dayStamp').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
 for(let i=1;i<=28;i++){
  const dot=add($('sparkles'),'i','')
  dot.style.cssText='left:'+(44+i*37%55)+'%;top:'+(5+i*31%65)+'%;--delay:-'+i*.38+'s'
 }
 function moveSky(x,y){
  hero.style.setProperty('--dx',x+'px')
  hero.style.setProperty('--dy',y+'px')
 }
 hero.onpointermove=e=>{
  if(quiet()||e.pointerType==='touch')return
  const r=hero.getBoundingClientRect()
  moveSky(((e.clientX-r.left)/r.width-.5)*-18,((e.clientY-r.top)/r.height-.5)*-10)
 }
 hero.onpointerleave=()=>moveSky(0,0)
 function stopMovement(nodes){
  for(const node of nodes)for(const a of node.getAnimations())if(a.id==='rearrange')a.cancel()
 }
 function shift(nodes,change){
  stopMovement(nodes)
  const before=nodes.map(n=>n.getBoundingClientRect())
  change()
  if(quiet())return
  nodes.forEach((node,i)=>{
   const rect=node.getBoundingClientRect()
   const dx=before[i].left-rect.left,dy=before[i].top-rect.top
   if(dx||dy)node.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{id:'rearrange',duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})
  })
 }
 function updateButtons(g){
  for(const card of g.children){
   const buttons=card.querySelectorAll('.handles button')
   buttons[0].disabled=card===g.firstElementChild
   buttons[2].disabled=card===g.lastElementChild
  }
 }
 function swap(g,card,target){
  if(!target||card===target)return
  const siblings=Array.from(g.children)
  const forward=siblings.indexOf(card)<siblings.indexOf(target)
  shift(siblings,()=>g.insertBefore(card,forward?target.nextSibling:target))
  updateButtons(g)
  card.querySelector('.grip').focus({preventScroll:true})
  storeLayout('Layout saved in this browser.')
 }
 function buildHandles(g,card){
  const title=card.querySelector('h3,small').textContent
  const bar=add(card,'nav','')
  bar.className='handles'
  const up=add(bar,'button','←'),grip=add(bar,'button','⠿'),down=add(bar,'button','→')
  if(g===groups[1]){up.textContent='↑';down.textContent='↓'}
  grip.className='grip'
  for(const [b,action] of [[up,'Move earlier'],[grip,'Drag or use arrow keys'],[down,'Move later']]){
   b.title=action+' · '+title
   b.setAttribute('aria-label',b.title)
  }
  up.onclick=()=>swap(g,card,card.previousElementSibling)
  down.onclick=()=>swap(g,card,card.nextElementSibling)
  grip.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   if(['ArrowLeft','ArrowUp'].includes(e.key))up.click()
   else down.click()
  }
  grip.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return
   const boxes=Array.from(g.children,n=>[n,n.getBoundingClientRect()])
   let target=null
   grip.setPointerCapture(e.pointerId)
   grip.onpointermove=p=>{
    const dx=p.clientX-e.clientX,dy=p.clientY-e.clientY
    card.classList.add('dragging')
    card.style.transform='translate('+dx+'px,'+dy+'px)'
    target?.classList.remove('destination')
    target=boxes.find(([n,b])=>n!==card&&p.clientX>=b.left&&p.clientX<=b.right&&p.clientY>=b.top&&p.clientY<=b.bottom)?.[0]
    target?.classList.add('destination')
   }
   grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=p=>{
    grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
    card.style.transform=''
    card.classList.remove('dragging')
    target?.classList.remove('destination')
    if(p.type==='pointerup')swap(g,card,target)
   }
  }
 }
 groups.forEach((g,i)=>{
  defaults[i].forEach(card=>buildHandles(g,card))
  const order=prefs.order?.[i]
  if(Array.isArray(order)&&order.length===defaults[i].length&&new Set(order).size===order.length&&order.every(n=>Number.isInteger(n)&&defaults[i][n]))g.append(...order.map(n=>defaults[i][n]))
  updateButtons(g)
 })
 columns.classList.toggle('flipped',!!prefs.flip)
 function editing(open){
  $('tools').hidden=!open
  $('arrange').setAttribute('aria-expanded',String(open))
  document.body.classList.toggle('editing',open)
  $('arrange').textContent=open?'Close layout tools':'Customize layout'
  if(!open)$('arrange').focus()
 }
 $('arrange').onclick=()=>editing($('tools').hidden)
 $('finish').onclick=()=>editing(false)
 $('flip').onclick=()=>{
  shift(Array.from(columns.children),()=>columns.classList.toggle('flipped'))
  storeLayout('Schedule and charts swapped.')
 }
 $('restore').onclick=()=>{
  stopMovement([...columns.children,...defaults.flat()])
  columns.classList.remove('flipped')
  groups.forEach((g,i)=>{g.append(...defaults[i]);updateButtons(g)})
  storeLayout('Original layout restored.')
 }
}
dashboardControls()

function restoreTimer(){
 const t=state.timer
 if(t)startSession(t.block,t.day,t)
}
window.addEventListener('storage',event=>{
 if(event.key!==key||!event.newValue)return
 const incoming=JSON.parse(localStorage.getItem(key)||'null')
 if(!incoming)return
 detachTimer()
 state=incoming
 if(state.timer)document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 fill()
 render()
 restoreTimer()
})


function openPanel(title){
 const box=$('panelBody')
 box.replaceChildren()
 $('panelTitle').textContent=title
 if(!$('panel').open)$('panel').showModal()
 $('panel').scrollTop=0
 return box
}
$('panelClose').onclick=()=>$('panel').close()
function insight(parent){
 const card=add(parent,'div','')
 card.className='insight'
 return card
}
$('emergency').onclick=()=>{
 const box=openPanel('Emergency rescue')
 const day=today(),priority=new Set()
 add(box,'p','Choose the topics to protect. They move to the front in syllabus order. Completed minutes stay recorded.')
 const pick=add(box,'div','')
 const output=insight(box)
 output.setAttribute('aria-live','polite')
 const apply=add(box,'button','Apply priority order')
 apply.className='primary'
 const limit=add(box,'small','This changes only the order. Work that does not fit stays visible.')
 for(const t of state.topics){
  const left=t.minutes-state.log.filter(x=>x.name===t.name).reduce((s,x)=>s+x.minutes,0)
  if(left<=0)continue
  const label=add(pick,'label','')
  label.className='choice'
  const input=add(label,'input','')
  input.type='checkbox'
  add(label,'span',t.name+' · '+durationText(left))
  input.onchange=()=>{if(input.checked)priority.add(t.name);else priority.delete(t.name);preview()}
 }
 function preview(){
  const r=rescuePlan(state,day,priority)
  output.replaceChildren()
  add(output,'h3',durationText(r.fits)+' scheduled · '+durationText(r.missing)+' outside budget')
  if(r.extra)add(output,'p','To fit everything, allow '+r.extra.daily+' min on weekdays and '+r.extra.weekend+' min on weekends.')
  else if(r.missing)add(output,'p','Open a study day or move your target date.')
  if(r.plan.left.length)add(output,'small','Deferred work · '+r.plan.left.map(b=>b.name+' ('+durationText(b.minutes)+')').join(', '))
  if(r.plan.days.length)add(output,'h3','Daily recovery schedule')
  for(const d of r.plan.days){
   const totals=new Map()
   for(const b of d.blocks)totals.set(b.name,(totals.get(b.name)||0)+b.minutes)
   add(output,'p',d.day+' · '+Array.from(totals,([n,m])=>n+' '+durationText(m)).join(', '))
  }
  apply.disabled=!priority.size
  apply.onclick=()=>{
   if(day!==today())return $('emergency').click()
   state.topics=r.topics
   $('panel').close()
   fill();save()
  }
 }
 preview()
}
$('revision').onclick=()=>{
 const box=openPanel('Revision planner'),day=today()
 const queue=reviewQueue(state,day)
 add(box,'p','Complete a topic to unlock four recall checks. On the usual schedule they fall 1, 3, 7 and 14 days after completion. Hard brings the next review closer. Easy spaces it out.')
 add(box,'small','These are optional reminders inside this app. They do not add study minutes or send notifications.')
 if(!queue.length)add(box,'h3',state.reviews?.length?'No more reviews scheduled.':'Finish a topic to see its first review here.')
 for(const item of queue){
  const card=insight(box)
  add(card,'h3',item.name+' · '+item.round+'/4')
  add(card,'small',item.due===day?'Due today · recall the key ideas, then rate your recall.':item.due?'Review on '+item.due:'No available review day before your target.')
  if(item.due!==day)continue
  const buttons=add(card,'nav','')
  for(const rating of ['Hard','Medium','Easy'])add(buttons,'button',rating).onclick=()=>{
   if(day===today()){
    state.reviews??=[]
    state.reviews.push({...item,day,rating})
    save()
   }
   $('revision').click()
  }
 }
 if(state.reviews?.length)add(box,'button','Undo last review').onclick=()=>{state.reviews.pop();save();$('revision').click()}
}
$('analytics').onclick=()=>{
 const box=openPanel('Study analytics'),r=reportFor(state,today())
 const links=add(box,'nav','')
 action(links,'Weekly report',()=>weeklyView())
 action(links,'Streak calendar',()=>streakView())
 const top=insight(box)
 add(top,'h3',durationText(r.current)+' · last 7 days')
 add(top,'small','Previous 7 days · '+durationText(r.previous)+'   /   Plan total · '+durationText(r.total)+' logged of '+durationText(r.target)+' estimated')
 weeklyBars(top,r)
 add(box,'h3','Activity · last 28 days')
 add(box,'small',r.active+(r.active===1?' active day':' active days')+' out of 28 ('+Math.round(r.active/28*100)+'%). Select a date to see minutes logged.')
 const heat=add(box,'div','')
 heat.id='heat'
 const detail=add(box,'p','')
 for(const d of r.days){
  const b=add(heat,'button',d.date.slice(-2))
  b.title=d.date+' · '+durationText(d.minutes)
  b.setAttribute('aria-label',b.title)
  b.className='l'+(d.minutes>=60?3:d.minutes>=30?2:d.minutes?1:0)
  b.onclick=()=>{
   for(const el of heat.children)el.setAttribute('aria-pressed',String(el===b))
   detail.textContent=b.title
  }
 }
 heat.lastChild.click()
 const peak=Math.max(...r.hours)
 add(box,'small',peak?'Most minutes logged by finish time · '+['00–06','06–12','12–18','18–24'][r.hours.indexOf(peak)]+' h local time. Older entries without timestamps are excluded.':'Complete a session to see your most active time of day.')
 add(box,'h3','Actual vs estimated by topic')
 for(const t of state.topics){
  const n=state.log.filter(x=>x.name===t.name).reduce((sum,x)=>sum+x.minutes,0)
  add(box,'small',t.name+' · '+durationText(n)+' / '+durationText(t.minutes))
  const bar=add(box,'progress','')
  bar.max=t.minutes;bar.value=n;bar.setAttribute('aria-label',t.name)
 }
}

let installPrompt
let offlineStatus='Open the live HTTPS website to enable offline access.'
function statusOffline(status){
 offlineStatus=status
 if($('offlineStatus'))$('offlineStatus').textContent=status
}
if('serviceWorker' in navigator&&['http:','https:'].includes(location.protocol)){
 statusOffline('Preparing offline files…')
 const workers=navigator.serviceWorker
 const revision=document.documentElement.dataset.release
 let pending=false,reloading=false,checking=false,lastCheck=0,lastInput=0
 function checkVersion(){
  workers.controller?.postMessage('studyrescue-version')
 }
 function applyUpdate(){
  if(!pending||reloading||document.hidden||!navigator.onLine)return
  const editing=document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
  if(state.timer||editing||document.querySelector('dialog[open],#ytViewer iframe')||
    document.body.dataset.cloud==='busy'||$('arrange').getAttribute('aria-expanded')==='true'||
    Date.now()-lastInput<4000)return
  reloading=true
  location.reload()
 }
 workers.addEventListener('message',event=>{
  if(event.source!==workers.controller||event.data?.type!=='studyrescue-version')return
  pending=event.data.release!==revision
  if(pending){
   statusOffline('Update downloaded. It will open automatically after your session.')
   applyUpdate()
  }
 })
 workers.addEventListener('controllerchange',checkVersion)
 for(const type of ['pointerdown','keydown','input','wheel'])document.addEventListener(type,()=>{lastInput=Date.now()},{passive:true})
 workers.register('./sw.js',{updateViaCache:'none'}).then(async registration=>{
  await workers.ready
  statusOffline('Ready offline on this browser. Updates install automatically.')
  async function check(force=false){
   if(document.hidden||checking||!navigator.onLine)return
   checkVersion()
   if(!force&&Date.now()-lastCheck<30000)return
   checking=true
   lastCheck=Date.now()
   try{await registration.update()}catch{lastCheck=0}
   finally{checking=false}
  }
  check()
  setInterval(check,5*60*1000)
  setInterval(applyUpdate,2000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
  window.addEventListener('pageshow',()=>check())
  window.addEventListener('online',()=>check(true))
  window.addEventListener('focus',()=>check())
 }).catch(()=>statusOffline('Offline setup unavailable. Retry online in a regular browser window.'))
}
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 installPrompt=e
 if($('installNow'))$('installNow').hidden=false
})
window.addEventListener('appinstalled',()=>{
 installPrompt=null
 if($('installNow'))$('installNow').hidden=true
})
$('install').onclick=()=>{
 const box=openPanel('Install StudyRescue')
 add(insight(box),'p',offlineStatus).id='offlineStatus'
 const install=add(box,'button','Install on this device')
 install.id='installNow'
 install.className='primary'
 install.hidden=!installPrompt
 install.onclick=async()=>{
  if(!installPrompt)return
  const prompt=installPrompt
  installPrompt=null
  install.hidden=true
  await prompt.prompt()
 }
 add(box,'h3','Phone or tablet')
 add(box,'p','On iPhone or iPad, open the live site in Safari and choose Share → Add to Home Screen. On Android, look for Install app or Add to Home screen in the browser menu.')
 add(box,'h3','Laptop')
 add(box,'p','In Edge or Chrome, use the install icon in the address bar or the browser menu if available.')
 add(box,'small','Open once online and check offline readiness before disconnecting. Plans and timers stay in this browser or installed app. Use Sync devices in each copy to pair two devices.')
}

const preferencesKey='studyrescue-display'
let profile={}
try{profile=JSON.parse(localStorage.getItem(preferencesKey))||{}}catch{}
function remember(){
 try{localStorage.setItem(preferencesKey,JSON.stringify(profile))}catch{warn()}
}
function railSize(){
 document.body.classList.toggle('compact',!!profile.compact)
 $('collapse').title=profile.compact?'Expand navigation':'Collapse navigation'
 $('collapse').setAttribute('aria-label',$('collapse').title)
}
railSize()
$('collapse').onclick=()=>{profile.compact=!profile.compact;railSize();remember()}
for(const b of document.querySelectorAll('#rail button:not(#collapse)'))b.title=b.innerText.trim()||b.textContent.trim()
$('homeTab').onclick=()=>scrollTo(0,0)
$('statsTab').onclick=()=>$('analytics').click()


function action(parent,label,fn){
 const b=add(parent,'button',label)
 b.onclick=fn
 return b
}
function monthView(selected=today()){
 const box=openPanel('Study calendar'),now=today(),plan=schedule(state,now)
 const start=selected.slice(0,7)+'-01',dt=new Date(start)
 const dates=new Map(plan.days.map(row=>[row.day,row.blocks]))
 const count=Math.round((Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,1)-dt)/86400000)
 const stats=new Map()
 for(const item of state.log)stats.set(item.day,(stats.get(item.day)||0)+item.minutes)
 const top=add(box,'nav','')
 action(top,'‹',()=>monthView(offset(start,-1))).setAttribute('aria-label','Previous month')
 add(top,'b',dt.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}))
 action(top,'›',()=>monthView(offset(start,count))).setAttribute('aria-label','Next month')
 action(top,'Today',()=>monthView())
 add(box,'p',Math.max(0,(Date.parse(state.exam)-Date.parse(now))/86400000)+' days to target · '+state.exam)
 const grid=add(box,'div','')
 grid.id='monthGrid'
 for(const text of ['Mo','Tu','We','Th','Fr','Sa','Su'])add(grid,'small',text)
 for(let j=0;j<(dt.getUTCDay()+6)%7;j++)add(grid,'span','')
 let dragged
 function move(b,d){
  try{
   state.pins=moveBlock(state,today(),b,d)
   save();monthView(d)
   $('moveInfo').textContent='Block pinned. Other unfinished blocks have been rebalanced.'
  }catch(e){$('moveInfo').textContent=e.message}
 }
 const colors=['#7560db','#cd7437','#128476','#b54d88','#5075c0']
 function color(name){return colors[state.topics.findIndex(t=>t.name===name)%colors.length]}
 for(let i=0;i<count;i++){
  const day=offset(start,i),blocks=dates.get(day)||[],done=stats.get(day)||0
  const pastDue=day<now&&state.expected?.[day]>0
  const status=day===state.exam?'Target':pastDue?'Missed':blocks.length?'Pending':done?'Completed':''
  const b=action(grid,i+1,()=>monthView(day))
  b.setAttribute('aria-pressed',String(selected===day))
  b.setAttribute('aria-label',day+' '+status)
  b.title=b.getAttribute('aria-label')
  const dots=add(b,'span','')
  if(status==='Pending'){
   for(const name of [...new Set(blocks.map(x=>x.name))].slice(0,3))add(dots,'i','').style.background=color(name)
  }else dots.textContent={Target:'★',Completed:'✓',Missed:'!'}[status]||''
  b.ondragover=e=>{if(dragged)e.preventDefault()}
  b.ondrop=e=>{e.preventDefault();if(dragged)move(dragged,day)}
 }
 add(box,'small','● Planned topics   ✓ Complete   ! Unfinished from a saved day   ★ Target')
 const sum=stats.get(selected)||0
 add(box,'h3',selected+' · '+durationText(sum)+' logged')
 const note=add(box,'small','Drag a block to a date or select a destination below. Pinned blocks take priority over flexible work.')
 note.id='moveInfo';note.setAttribute('role','status')
 for(const item of state.log.filter(x=>x.day===selected))add(box,'p','✓ '+item.name+' · '+durationText(item.minutes))
 if(!dates.has(selected))add(box,'p',state.expected?.[selected]&&selected<now?'Unfinished work was carried forward.':'No remaining blocks on this date.')
 for(const b of dates.get(selected)||[]){
  const row=insight(box)
  row.draggable=true
  row.ondragstart=e=>{dragged=b;e.dataTransfer.setData('text/plain',b.name)}
  row.ondragend=()=>{dragged=null}
  row.style.borderLeft='4px solid '+color(b.name)
  add(row,'b',(b.pin?'Pinned · ':'')+b.name+' · '+durationText(b.minutes))
  const nav=add(row,'nav',''),field=add(nav,'input','')
  field.type='date';field.min=now;field.max=offset(state.exam,-1);field.value=selected
  field.setAttribute('aria-label','Move '+b.name+' to')
  action(nav,'Move',()=>move(b,field.value))
  if(b.pin)action(nav,'Unpin',()=>{state.pins=state.pins.filter(p=>p.id!==b.pin);save();monthView(selected)})
 }
}
$('monthTab').onclick=()=>monthView()
const systemTheme=matchMedia('(prefers-color-scheme: dark)')
function theme(){
 document.body.dataset.palette=profile.theme||''
 document.body.classList.toggle('dark',['dark','forest','violet','black','galaxy','emerald','ocean'].includes(profile.theme)||(!profile.theme&&systemTheme.matches))
}
theme()
systemTheme.addEventListener('change',theme)
function greet(){
 const hour=new Date().getHours()
 const account=profile.customIdentity?null:window.googleProfile
 const displayName=account?.displayName||profile.name
 $('avatar').textContent=profile.avatar||'✦'
 if(account?.photoURL&&/^https:\/\/([a-z0-9-]+\.)*googleusercontent\.com\//i.test(account.photoURL)){
  const photo=add($('avatar'),'img','')
  photo.alt='';photo.referrerPolicy='no-referrer'
  photo.onerror=()=>{if(photo.isConnected)$('avatar').textContent=displayName?.[0]||'✦'}
  photo.src=account.photoURL
 }
 $('greeting').textContent='Good '+(hour<12?'morning':hour<18?'afternoon':'evening')+(displayName?', '+displayName:'')
 const count=achievements(state,today())
 $('motivation').textContent=$('load').textContent+' left today · '+$('percent').textContent+' · '+(count.active>=5?'Weekly goal reached!':count.active+' of 5 active days this week')
 if(typeof homeGreeting==='function')homeGreeting()
}
greet()
document.addEventListener('planupdate',greet)
setInterval(greet,60000)
$('prefsTab').onclick=()=>{
 const box=openPanel('Settings')
 action(box,'Sync devices',()=>{$('panel').close();$('syncButton').click()})
 const label=add(box,'label','Your name (optional)')
 const input=add(label,'input','')
 input.maxLength=32;input.value=profile.name||'';input.id='userName'
 const custom=add(add(box,'label','Use my own name and avatar instead of Google'),'input','')
 custom.type='checkbox';custom.checked=!!profile.customIdentity
 custom.style.width='auto'
 add(box,'small','Your Google name and photo appear when connected. Custom settings stay on this device.')
 const pick=add(box,'nav','')
 const choices=['✦','🌙','🦉','🪐','🎓','🌻']
 let avatar=profile.avatar||choices[0]
 for(const c of choices){
  const b=action(pick,c,()=>{avatar=c;for(const child of pick.children)child.setAttribute('aria-pressed',String(child===b))})
  b.setAttribute('aria-pressed',String(c===avatar))
 }
 const select=add(add(box,'label','Appearance'),'select','')
 select.id='theme'
 for(const [value,name] of [['','Follow system'],['galaxy','Midnight Galaxy'],['emerald','Emerald'],['ocean','Ocean Blue'],['rosegold','Rose Gold'],['light','Light'],['dark','Midnight'],['forest','Emerald forest'],['violet','Midnight amethyst'],['gold','Champagne gold'],['ice','Arctic glass'],['rose','Rose quartz'],['black','OLED black']])add(select,'option',name).value=value
 select.value=profile.theme||''
 const swatches=add(box,'div','')
 swatches.className='swatches'
 for(const [value,name] of [['galaxy','Midnight Galaxy'],['emerald','Emerald'],['ocean','Ocean Blue'],['rosegold','Rose Gold']]){
  const b=action(swatches,name,()=>{select.value=value;select.onchange()})
  b.dataset.choice=value
 }
 select.onchange=()=>{for(const b of swatches.children)b.setAttribute('aria-pressed',String(b.dataset.choice===select.value))}
 select.onchange()
 action(box,'Save settings',()=>{
  Object.assign(profile,{name:input.value.trim(),avatar,theme:select.value,customIdentity:custom.checked})
  remember();theme();greet();$('panel').close()
 }).className='primary'
 add(box,'small','Preferences stay in this browser.')
 action(box,'Replay quick tour',()=>tour(0))
}
$('awardsTab').onclick=()=>{
 const box=openPanel('Achievement centre'),r=achievements(state,today())
 action(box,'Streak calendar',()=>streakView())
 add(box,'p','Best streak · '+r.best+' days   /   Personal best · '+durationText(r.peak)+' in one day')
 add(box,'small','Weekly challenges reset on Monday. This week began '+r.start+'.')
 for(const [label,n,goal] of [['First session',state.log.length,1],['Three-day streak',r.best,3],['One hour in a day',r.peak,60],['Five active days this week',r.active,5],['150 minutes this week',r.minutes,150]]){
  const card=insight(box)
  if(n>=goal)card.classList.add('won')
  add(card,'h3',(n>=goal?'🏅 ':'◇ ')+label)
  add(card,'small',n>=goal?'Unlocked':n+' of '+goal)
  const bar=add(card,'progress','')
  bar.max=goal;bar.value=Math.min(goal,n);bar.setAttribute('aria-label',label)
 }
}
if(!profile.visited&&!state.log.length&&state.demo){
 $('tour').classList.add('first')
 $('tour').textContent='Start tour'
}
function tour(step){
 profile.visited=true
 remember()
 $('tour').classList.remove('first')
 $('tour').textContent='Quick tour'
 const box=openPanel('Quick tour')
 const slides=[
 ['Start with your goal','Edit the sample plan or enter your own topics. Put priorities first and keep the exam day free.'],
 ['Shape your calendar','Choose a day in Calendar and move blocks by dragging or picking a date. Rescue plan shows what fits if you fall behind.'],
 ['Protect your focus','Choose Focus for a timed block or a 25-minute Pomodoro. Pause for breaks. The timer can recover after reopening in this browser.'],
 ['Check your progress','Analytics tracks logged minutes. Awards celebrates consistency. Finished topics unlock recall checks in Revision.']]
 const card=insight(box)
 card.classList.add('tourCard')
 const meter=add(card,'progress','')
 meter.max=4;meter.value=step+1;meter.setAttribute('aria-label','Tour progress')
 add(card,'small','STEP '+(step+1)+' OF 4')
 add(card,'h2',slides[step][0])
 add(card,'p',slides[step][1])
 const nav=add(box,'nav','')
 if(step)action(nav,'Back',()=>tour(step-1))
 if(step<3)action(nav,'Next',()=>tour(step+1)).className='primary'
 else{
  action(nav,'Try SQL demo',()=>{$('panel').close();$('help').click();$('lesson').scrollIntoView()})
  action(nav,'Set up my plan',()=>{$('panel').close();editPlan()}).className='primary'
 }
}
$('tour').onclick=()=>tour(0)

// Audio is synthesized on-device and only begins after an explicit selection.
let audioEngine
function stopAudio(){
 if(!audioEngine)return
 clearInterval(audioEngine.pulse)
 audioEngine.ctx.close()
 audioEngine=null
}
function playAudio(){
 stopAudio()
 const kind=$('sound').value
 $('volumeRow').hidden=!kind
 $('soundStatus').textContent=''
 if(!kind||$('toggle').textContent==='Resume'&&$('dial').classList.contains('paused'))return
 try{
  const ctx=new AudioContext(),out=ctx.createGain()
  audioEngine={ctx,out}
  out.connect(ctx.destination)
  out.gain.value=Number($('volume').value)/100
  if(kind==='keys'){
   const notes=[261.63,392,493.88,329.63,440,523.25,392,293.66]
   let i=0
   const chime=()=>{
    const osc=ctx.createOscillator(),amp=ctx.createGain(),at=ctx.currentTime
    osc.frequency.value=notes[i++%notes.length]
    amp.gain.setValueAtTime(0,at)
    amp.gain.linearRampToValueAtTime(.14,at+.2)
    amp.gain.exponentialRampToValueAtTime(.0001,at+3.6)
    osc.connect(amp).connect(out);osc.start();osc.stop(at+4)
   }
   chime();audioEngine.pulse=setInterval(chime,1400)
  }else{
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   const buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buf.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.55
   filter.type='lowpass';filter.frequency.value=kind==='rain'?4700:690
   if(kind==='ocean'){
    const wave=ctx.createOscillator(),amount=ctx.createGain()
    wave.frequency.value=.13;amount.gain.value=520
    wave.connect(amount).connect(filter.frequency);wave.start()
   }
   src.buffer=buf;src.loop=true;src.connect(filter).connect(out);src.start()
  }
 }catch{stopAudio();$('soundStatus').textContent='Sound is unavailable in this browser.'}
}
function setupAudio(){
 stopAudio()
 $('session').classList.remove('expanded')
 $('expand').textContent='Full screen'
 $('expand').onclick=async()=>{
  const full=$('session').classList.toggle('expanded')
  $('expand').textContent=full?'Exit full screen':'Full screen'
  try{
   if(full)await document.documentElement.requestFullscreen()
   else if(document.fullscreenElement)await document.exitFullscreen()
  }catch{} // The full-window dialog remains usable on browsers without fullscreen support.
 }
 $('session').onclose=()=>{
  if(document.fullscreenElement&&$('session').classList.contains('expanded'))document.exitFullscreen().catch(()=>{})
  stopAudio()
 }
 $('sound').value=''
 $('volumeRow').hidden=true
 $('soundStatus').textContent=''
 $('sound').onchange=playAudio
 $('volume').oninput=()=>{if(audioEngine)audioEngine.out.gain.value=Number($('volume').value)/100}
}
$('focusTab').onclick=()=>{
 const box=openPanel('Focus studio')
 const next=schedule(state,today()).days[0]
 if(!next||next.day!==today()){
  add(box,'p','There are no more study blocks today. Adjust your availability or return on your next study day.')
  action(box,'Edit plan',()=>{$('panel').close();editPlan()})
  return
 }
 const block=next.blocks[0]
 add(box,'h3',block.name)
 add(box,'p','One small session counts. Choose a block, then try rain, ocean or soft keys.')
 action(box,'Focus · '+block.minutes+' min',()=>{$('panel').close();startSession(block,today())}).className='primary'
 const minutes=Math.min(block.minutes,25)
 action(box,'Pomodoro · '+minutes+' min + 5 min break',()=>{
  $('panel').close()
  startSession({...block,minutes,pomodoro:true},today())
 })
 add(box,'small','Work intervals stop at the end of your block. Breaks never count as study minutes.')
}
let breakInterval
function startBreak(){
 const box=openPanel('Take a break'),until=Date.now()+300000
 add(box,'p','Session saved. Stretch and look away from the screen.')
 const clock=add(box,'h2','05:00')
 const next=action(box,'Skip break',()=>{$('panel').close();$('focusTab').click()})
 clearInterval(breakInterval)
 breakInterval=setInterval(()=>{
  if(!clock.isConnected||!$('panel').open){clearInterval(breakInterval);return}
  const left=Math.max(0,Math.ceil((until-Date.now())/1000))
  clock.textContent=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')
  if(!left){clearInterval(breakInterval);signalEnd('Break complete · Ready for your next session',until);next.textContent='Choose next session'}
 },500)
}
