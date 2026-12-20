const $=id=>document.getElementById(id)
function today(){
 const d=new Date()
 return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const key='studyrescue1'
let state={topics:parse('Arrays & strings | 75\nLinked lists | 60\nTrees | 90\nGraph traversal | 75\nMock exam | 60'),daily:90,exam:offset(today(),4),log:[],demo:true}
function warn(){$('storage').textContent='Storage unavailable · print to keep a copy'}
try{state=JSON.parse(localStorage.getItem(key))||state}catch{warn()}
function fill(){
 $('raw').value=state.topics.map(t=>t.name+' | '+t.minutes).join('\n')
 $('exam').value=state.exam
 $('daily').value=state.daily
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));$('storage').textContent='Saved in this browser'}catch{warn()}
 render()
}
$('setup').onsubmit=e=>{
 e.preventDefault()
 try{
  const topics=parse($('raw').value)
  if($('exam').value<=today() || $('exam').value.length!==10)throw Error('Choose a future exam date.')
  const names=new Set(topics.map(t=>t.name))
  if(state.log.some(x=>!names.has(x.name))&&!confirm('Discard progress for removed or renamed topics?'))return
  state={...state,topics,daily:Number($('daily').value),exam:$('exam').value,
   log:state.log.filter(x=>names.has(x.name)),demo:false}
  $('error').textContent=''
  save()
  if(innerWidth<751)$('output').scrollIntoView()
 }catch(err){$('error').textContent=err.message}
}
$('clear').onclick=()=>{
 if(!confirm('Clear the plan and all completed sessions?'))return
 state={topics:[],log:[],daily:60,exam:offset(today(),7)}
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
 const missing=p.left.reduce((s,b)=>s+b.minutes,0)
 $('caption').textContent=(state.demo?'EXAMPLE PLAN':'YOUR PLAN')+' · Exam '+state.exam
 $('summary').textContent=p.done+' / '+p.total+' min studied'
 $('meter').max=p.total||1
 $('meter').value=p.done
 $('hint').textContent=!p.total?'Add your syllabus to begin.':p.done===p.total?'All topics complete!':missing?missing+' min won’t fit. Increase your daily time or move essential topics up.':'Everything fits before exam day.'
 $('undo').disabled=!state.log.length
 $('skip').textContent=state.skip===now?'Restore today':'Skip rest of today'
 $('skip').disabled=!p.total||now>=state.exam
 const list=$('list')
 list.replaceChildren()
 function card(title,blocks,active=false){
  const box=add(list,'article','')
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
