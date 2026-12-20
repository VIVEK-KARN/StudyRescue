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
$('sample').onchange=()=>{
 const i=$('sample').selectedIndex
 if(i)$('raw').value=sampleText(i)
 $('sample').selectedIndex=0
}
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
 blocked=[...(state.off||[])]
 showDates()
 $('weekend').value=state.weekend??state.daily
 $('raw').value=state.topics.map(t=>t.name+' | '+t.minutes).join('\n')
 $('exam').value=state.exam
 $('daily').value=state.daily
}
function editPlan(){
 fill()
 $('away').value=''
 $('error').textContent=''
 $('editor').showModal()
 $('editor').scrollTop=0
}
$('edit').onclick=editPlan
$('cancel').onclick=()=>$('editor').close()
function drawWeek(p,now){
 const bars=$('bars')
 bars.replaceChildren()
 const week=Array.from({length:7},(_,i)=>{
  const day=offset(now,i)
  const blocks=p.days.find(d=>d.day===day)?.blocks||[]
  return {day,minutes:blocks.reduce((n,b)=>n+b.minutes,0)}
 })
 const peak=Math.max(1,...week.map(d=>d.minutes))
 for(const [i,d] of week.entries()){
  const col=add(bars,'div','')
  col.title=d.day+' · '+d.minutes+' minutes'
  add(col,'b',d.minutes)
  add(col,'i','').style.height=Math.max(3,82*d.minutes/peak)+'px'
  add(col,'span',i?new Date(d.day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short'}):'Today')
 }
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));$('storage').textContent='Saved in this browser'}catch{warn()}
 render()
}
$('setup').onsubmit=e=>{
 e.preventDefault()
 try{
  const topics=parse($('raw').value)
  if($('exam').value<=today() || $('exam').value.length!==10)throw Error('Choose a future target date.')
  const names=new Set(topics.map(t=>t.name))
  if(state.log.some(x=>!names.has(x.name))&&!confirm('Discard progress for removed or renamed topics?'))return
  state={...state,topics,off:[...blocked],weekend:Number($("weekend").value),daily:Number($('daily').value),exam:$('exam').value,
   log:state.log.filter(x=>names.has(x.name)),demo:false}
  $('error').textContent=''
  fill();save()
  $("editor").close()
  if(innerWidth<751)$('output').scrollIntoView()
 }catch(err){$('error').textContent=err.message}
}
$('clear').onclick=()=>{
 if(!confirm('Clear the plan and all completed sessions?'))return
 state={topics:[],log:[],daily:45,weekend:120,off:[],exam:offset(today(),7)}
 fill();save();$('raw').focus()
}
$('skip').onclick=()=>{state.skip=state.skip===today()?null:today();save()}
$('undo').onclick=()=>{state.log.pop();save()}
$('print').onclick=()=>window.print()
function add(parent,tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
function render(){
 const now=today(),p=schedule(state,now)
 drawWeek(p,now)
 $('empty').hidden=!!p.total
 $('empty').textContent='Open Edit study plan to add topics or try an example.'
 const missing=p.left.reduce((s,b)=>s+b.minutes,0)
 $('caption').textContent=(state.demo?'EXAMPLE PLAN':'YOUR PLAN')+' · Target '+state.exam
 $('summary').textContent=p.done+' / '+p.total+' min studied'
 $('meter').max=p.total||1
 $('meter').value=p.done
 $('hint').textContent=!p.total?'Add your syllabus to begin.':p.done===p.total?'All topics complete!':missing?missing+' min won’t fit. Adjust your hours or move essential topics up.':'Everything fits before your target date.'
 $('undo').disabled=!state.log.length
 $('skip').textContent=state.skip===now?'Restore today':'Skip rest of today'
 $('skip').disabled=!p.total||now>=state.exam||state.off?.includes(now)
  $('calendar').disabled=!p.days.length
 $('calendar').onclick=()=>{
  const url=URL.createObjectURL(new Blob([calendar(p.days,new Date())],{type:'text/calendar'}))
  const link=document.createElement('a')
  link.href=url
  link.download='StudyRescue.ics'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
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
  add(box,'h3',title)
  for(const b of blocks){
   const row=add(box,'div','')
   row.className='row'
   add(row,'span',b.name)
   add(row,'small',b.minutes+' min')
   if(active)add(row,'button','Done ✓').onclick=()=>{
    if(today()!==now)return render()
    state.log.push({...b,day:now})
    save()
   }
  }
  return box
 }
 if(missing)card('Outside your budget',p.left).className='warning'
 for(const d of p.days){
  const label=new Date(d.day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
  card((d.day===now?'Today · ':'')+label,d.blocks,d.day===now)
 }
 if(state.log.length)card('Completed',state.log.map(x=>({...x,name:x.day+' · '+x.name})))
}
fill()
render()
let last=today()
setInterval(()=>{if(today()!==last){last=today();render()}},30000)



