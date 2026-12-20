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
  for(const topic of topics){
    const completed=log.filter(x=>x.name===topic.name).reduce((s,x)=>s+x.minutes,0)
    done+=Math.min(topic.minutes,completed)
    let remaining=topic.minutes-completed
    while(remaining>0){
      if(!room){
        if(day>=exam){left.push({name:topic.name,minutes:remaining});break}
        const weekday=new Date(day+'T00:00:00Z').getUTCDay()
        const budget=weekday===0||weekday===6?weekend:daily
        room=off.includes(day)||skip===day?0:Math.max(0,budget-(day===today?used:0))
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


function calendar(days,now){
 const stamp=now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyRescue//Planner//EN']
 for(const {day,blocks} of days){
  const date=day.replaceAll('-','')
  const minutes=blocks.reduce((sum,b)=>sum+b.minutes,0)
  const description=blocks.map(b=>b.name+' ('+b.minutes+' min)').join('\n')
    .replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,'\\n')
  lines.push('BEGIN:VEVENT','UID:'+date+'@studyrescue.local','DTSTAMP:'+stamp,
    'DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+offset(day,1).replaceAll('-',''),
    'TRANSP:TRANSPARENT','SUMMARY:StudyRescue - '+minutes+' min','DESCRIPTION:'+description,'END:VEVENT')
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
