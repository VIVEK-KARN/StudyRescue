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
function schedule({topics,exam,daily,weekend=daily,off=[],log,skip},today){
  const days=[],left=[],total=topics.reduce((sum,t)=>sum+t.minutes,0)
  let done=0,day=today,room=0
  const used=log.filter(x=>x.day===today).reduce((s,x)=>s+x.minutes,0)
  const logged=new Map()
  for(const b of log)logged.set(b.name,(logged.get(b.name)||0)+b.minutes)
  const excluded=new Set(off)
  for(const topic of topics){
    const completed=logged.get(topic.name)||0
    done+=Math.min(topic.minutes,completed)
    let remaining=topic.minutes-completed
    while(remaining>0){
      if(!room){
        if(day>=exam||(!daily&&!weekend)){left.push({name:topic.name,minutes:remaining});break}
        const weekday=new Date(day+'T00:00:00Z').getUTCDay()
        const budget=weekday===0||weekday===6?weekend:daily
        room=excluded.has(day)||skip===day?0:Math.max(0,budget-(day===today?used:0))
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
  if(time)lines.push('URL:https://vivek-karn.github.io/StudyRescue/','BEGIN:VALARM',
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

