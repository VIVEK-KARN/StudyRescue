function parse(raw){
  const names=new Set()
  const topics=raw.split('\n').filter(s=>s.trim()).map(line=>{
    const [label,time,...extra]=line.split('|')
    const name=label.trim(), minutes=time===undefined?45:Number(time)
    if(!name || names.has(name) || extra.length || !Number.isInteger(minutes) || minutes<1 || minutes>10000)
      throw Error('Use unique topic names and 1–10000 whole minutes per topic.')
    names.add(name)
    return {name,minutes}
  })
  if(!topics.length) throw Error('Enter at least one topic.')
  return topics
}
function offset(day,n){
  return new Date(Date.parse(day+'T00:00:00Z')+86400000*n).toISOString().slice(0,10)
}
function schedule(state,today){
 const {topics,exam,daily,weekend=daily,off=[],log,skip,pins=[]}=state
  const days=[],left=[],total=topics.reduce((sum,t)=>sum+t.minutes,0)
  let done=0,day=today,room=0
  const used=log.filter(x=>x.day===today).reduce((s,x)=>s+x.minutes,0)
  const logged=new Map()
  for(const b of log)logged.set(b.name,(logged.get(b.name)||0)+b.minutes)
  const excluded=new Set(off)
  const reserved=new Map(),held=new Map()
  const limit=d=>excluded.has(d)||skip===d?0:Math.max(0,([0,6].includes(new Date(d).getUTCDay())?weekend:daily)-(d===today?used:0))
  for(const pin of pins){
   if(pin.day<today||pin.day>=exam)continue
   const left=(topics.find(t=>t.name===pin.name)?.minutes||0)-(logged.get(pin.name)||0)-(held.get(pin.name)||0)
   const slots=reserved.get(pin.day)||[]
   const minutes=Math.min(pin.minutes,left,limit(pin.day)-slots.reduce((n,b)=>n+b.minutes,0))
   if(minutes<=0)continue
   slots.push({name:pin.name,minutes,pin:pin.id})
   held.set(pin.name,(held.get(pin.name)||0)+minutes)
   reserved.set(pin.day,slots)
  }
  for(const topic of topics){
    const completed=logged.get(topic.name)||0
    done+=Math.min(topic.minutes,completed)
    let remaining=topic.minutes-completed-(held.get(topic.name)||0)
    while(remaining>0){
      if(!room){
        if(day>=exam||(!daily&&!weekend)){left.push({name:topic.name,minutes:remaining});break}
        room=limit(day)-(reserved.get(day)||[]).reduce((n,b)=>n+b.minutes,0)
        if(room)days.push({day,blocks:[]})
        day=offset(day,1)
        if(!room)continue
      }
      const minutes=Math.min(45,room,remaining)
      days.at(-1).blocks.push({name:topic.name,minutes})
      room-=minutes
      remaining-=minutes
    }
  }
  for(const [day,blocks] of reserved){
   const row=days.find(d=>d.day===day)
   if(row)row.blocks.unshift(...blocks)
   else days.push({day,blocks})
  }
  if(reserved.size)days.sort((a,b)=>a.day.localeCompare(b.day))
  return {days,left,total,done}
}
if(typeof module!=='undefined')module.exports={schedule,offset,parse}


function calendar(days,now,time=''){
 if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Choose a valid start time.')
 const stamp=now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyRescue//Planner//EN']
 for(const {day,blocks} of days){
  const date=day.replaceAll('-','')
  const minutes=blocks.reduce((sum,b)=>sum+b.minutes,0)
  const description=blocks.map(b=>b.name+' ('+b.minutes+' min)').join('\n')
    .replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,'\\n')
  lines.push('BEGIN:VEVENT','UID:'+date+'@studyrescue.local','DTSTAMP:'+stamp)
  if(time){
   lines.push('DTSTART:'+date+'T'+time.replace(':','')+'00','DURATION:PT'+minutes+'M')
  }else{
   lines.push('DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+offset(day,1).replaceAll('-',''))
  }
  lines.push('TRANSP:TRANSPARENT','SUMMARY:StudyRescue - '+minutes+' min','DESCRIPTION:'+description)
  if(time)lines.push('URL:https://studyrescue.web.app/','BEGIN:VALARM',
   'ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:Time to study with StudyRescue','END:VALARM')
  lines.push('END:VEVENT')
 }
 lines.push('END:VCALENDAR')
 const encoder=new TextEncoder()
 return lines.map(line=>{
  let out='',size=0
  for(const char of line){
   const bytes=encoder.encode(char).length
   if(size+bytes>75){out+='\r\n ';size=1}
   out+=char
   size+=bytes
  }
  return out
 }).join('\r\n')+'\r\n'
}
if(typeof module!=='undefined')module.exports.calendar=calendar

// Count whole weeks arithmetically, then subtract unavailable dates once.
function availability(state,now){
 const span=Math.max(0,(Date.parse(state.exam)-Date.parse(now))/86400000)
 const counts=[5*Math.floor(span/7),2*Math.floor(span/7)]
 const weekend=d=>Number([0,6].includes(new Date(d).getUTCDay()))
 for(let i=0;i<span%7;i++)counts[weekend(offset(now,i))]++
 const excluded=new Set([...(state.off||[]),state.skip])
 for(const day of excluded)if(day>=now&&day<state.exam)counts[weekend(day)]--
 const used=state.log.reduce((sum,b)=>sum+(b.day===now?b.minutes:0),0)
 const logged=new Map()
 for(const b of state.log)logged.set(b.name,(logged.get(b.name)||0)+b.minutes)
 const needed=state.topics.reduce((n,t)=>n+Math.max(0,t.minutes-(logged.get(t.name)||0)),0)
 function balance({daily,weekend:rest=daily}=state){
  const spent=span&&!excluded.has(now)?Math.min(used,weekend(now)?rest:daily):0
  return daily*counts[0]+rest*counts[1]-spent-needed
 }
 return {span,balance}
}
if(typeof module!=='undefined')module.exports.availability=availability

// Search for the smallest uniform increase on already active days.
function recovery(state,now){
 const original={daily:state.daily,weekend:state.weekend??state.daily}
 function raised(extra){
  const grow=n=>n?Math.min(1440,n+extra):0
  return {daily:grow(original.daily),weekend:grow(original.weekend)}
 }
 const {balance}=availability(state,now)
 const fits=n=>balance(raised(n))>=0
 if(fits(0)||!fits(1440))return null
 let lo=1,hi=1440
 while(lo<hi){
  const mid=Math.floor((lo+hi)/2)
  if(fits(mid))hi=mid
  else lo=mid+1
 }
 return raised(lo)
}
function prioritize(state,name,now){
 const topics=state.topics.slice()
 const i=topics.findIndex(t=>t.name===name)
 if(i<=0)return null
 topics.unshift(...topics.splice(i,1))
 const before=new Map(schedule(state,now).left.map(t=>[t.name,t.minutes]))
 const after=schedule({...state,topics},now).left
 const gain=(before.get(name)||0)-(after.find(t=>t.name===name)?.minutes||0)
 if(gain<=0)return null
 const losses=after.map(t=>({...t,minutes:t.minutes-(before.get(t.name)||0)})).filter(t=>t.minutes>0)
 return {topics,gain,losses}
}
if(typeof module!=='undefined')Object.assign(module.exports,{recovery,prioritize})


// Preserve completed work while testing a different priority order.
function rescuePlan(s,day,priority){
 const topics=[...s.topics].sort((a,b)=>Number(priority.has(b.name))-Number(priority.has(a.name)))
 const plan=schedule({...s,topics},day)
 const missing=plan.left.reduce((n,t)=>n+t.minutes,0)
 return {topics,plan,missing,fits:plan.total-plan.done-missing,extra:recovery(s,day)}
}
function reviewQueue(s,day){
 const rows=[]
 for(const t of s.topics){
  let total=0,finished
  for(const item of s.log){
   if(item.name!==t.name)continue
   total+=item.minutes
   if(total>=t.minutes){finished=item.day;break}
  }
  if(!finished)continue
  const past=(s.reviews||[]).filter(r=>r.name===t.name&&r.finished===finished)
  const last=past.at(-1)
  if(past.length>=4)continue
  const factor=last?.rating==='Hard'?0.5:last?.rating==='Easy'?1.5:1
  const gap=Math.max(1,Math.round([1,2,4,7][past.length]*factor))
  const target=offset(last?.day||finished,gap)
  let due=target<day?day:target
  const blocked=new Set([...(s.off||[]),s.skip])
  if(!s.daily&&!s.weekend)due=s.exam
  while(due<s.exam){
   const weekends=[0,6].includes(new Date(due).getUTCDay())
   if(!blocked.has(due)&&(weekends?(s.weekend??s.daily):s.daily))break
   due=offset(due,1)
  }
  rows.push({name:t.name,finished,due:due<s.exam?due:null,round:past.length+1})
 }
 return rows.sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))
}
function reportFor(s,day){
 const byDay=new Map(),hours=[0,0,0,0]
 for(const item of s.log){
  byDay.set(item.day,(byDay.get(item.day)||0)+item.minutes)
  if(item.at)hours[Math.floor(new Date(item.at).getHours()/6)]+=item.minutes
 }
 const days=Array.from({length:28},(_,i)=>{
  const date=offset(day,i-27)
  return {date,minutes:byDay.get(date)||0}
 })
 const sum=rows=>rows.reduce((n,r)=>n+r.minutes,0)
 return {days,hours,current:sum(days.slice(-7)),previous:sum(days.slice(-14,-7)),
  active:days.filter(d=>d.minutes).length,total:sum(s.log),target:s.topics.reduce((v,t)=>v+t.minutes,0)}
}
if(typeof module!=='undefined')Object.assign(module.exports,{rescuePlan,reviewQueue,reportFor})

function moveBlock(s,now,block,date){
 if(!date||date<now||date>=s.exam)throw Error('Pick a date from today up to the day before your target.')
 if(s.skip===date||s.off?.includes(date))throw Error('This day is blocked.')
 const pins=(s.pins||[]).filter(p=>!block.pin||p.id!==block.pin)
 const id=block.pin||String(Date.now())+'-'+pins.length
 pins.push({id,day:date,name:block.name,minutes:block.minutes})
 const candidate=schedule({...s,pins},now)
 if(candidate.days.find(d=>d.day===date)?.blocks.find(b=>b.pin===id)?.minutes!==block.minutes)
  throw Error('Not enough free minutes after completed and pinned blocks. Try another day.')
 return pins
}
function achievements(s,now){
 const days=new Map()
 for(const b of s.log)days.set(b.day,(days.get(b.day)||0)+b.minutes)
 let run=0,best=0,last='',peak=0
 for(const d of [...days.keys()].sort()){
  run=last&&offset(last,1)===d?run+1:1
  last=d;best=Math.max(best,run);peak=Math.max(peak,days.get(d))
 }
 const start=offset(now,-((new Date(now).getUTCDay()+6)%7))
 const week=[...days.keys()].filter(d=>d>=start&&d<=now)
 return {best,peak,start,active:week.length,minutes:week.reduce((v,d)=>v+days.get(d),0)}
}
if(typeof module!=='undefined')Object.assign(module.exports,{moveBlock,achievements})

function weeklyReview(s,now,weeksAgo=0){
 const monday=achievements(s,now).start
 const start=offset(monday,-7*weeksAgo)
 const end=weeksAgo?offset(start,6):now
 const days=Array.from({length:7},(_,i)=>({date:offset(start,i),minutes:0}))
 const topics=new Map()
 let minutes=0,previous=0,sessions=0
 const from=offset(start,-7),to=offset(end,-7)
 for(const row of s.log){
  if(row.day>=from&&row.day<=to)previous+=row.minutes
  if(row.day<start||row.day>end)continue
  sessions++
  minutes+=row.minutes
  topics.set(row.name,(topics.get(row.name)||0)+row.minutes)
  days.find(d=>d.date===row.day).minutes+=row.minutes
 }
 return {start,end,days,minutes,previous,sessions,active:days.filter(d=>d.minutes).length,
  topics:[...topics].sort((a,b)=>b[1]-a[1])}
}
if(typeof module!=='undefined')module.exports.weeklyReview=weeklyReview

function endReminder(end,now){
 const utc=t=>new Date(Math.ceil(t/1000)*1000).toISOString().replace(/[-:]/g,'').replace('.000','')
 if(!Number.isFinite(end)||end<=now)throw Error('Start or resume a focus timer first.')
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyRescue//Timer//EN',
  'BEGIN:VEVENT','UID:focus-'+end+'@studyrescue.web.app','DTSTAMP:'+utc(now),
  'DTSTART:'+utc(end),'DTEND:'+utc(end+60000),'SUMMARY:StudyRescue focus complete',
  'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S',
  'DESCRIPTION:Your focus session has ended','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
if(typeof module!=='undefined')module.exports.endReminder=endReminder
