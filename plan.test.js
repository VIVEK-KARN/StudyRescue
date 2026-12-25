const {schedule,offset,parse}=require('./plan')
const test=require('node:test'),a=require('node:assert/strict')
const today='2028-02-28'
const base={topics:parse('Math | 80\nLogic'),daily:60,exam:'2028-03-01',log:[]}
test('leap day and exam exclusion',()=>{
 const p=schedule(base,today)
 a.deepEqual(p.days.map(x=>x.day),[today,'2028-02-29'])
 a.equal(p.left[0].minutes,5)
})
test('skip today',()=>a.equal(schedule({...base,skip:today},today).days[0].day,'2028-02-29'))
test('completed minutes consume today only',()=>{
 const s={...base,log:[{day:today,name:'Math',minutes:45}]}
 a.equal(schedule(s,today).days[0].blocks[0].minutes,15)
 a.equal(schedule(s,offset(today,1)).days[0].blocks[0].minutes,35)
 a.equal(schedule(s,s.exam).days.length,0)
})
test('reject duplicate or invalid topics',()=>{
 for(const s of ['','A\nA','A|0','A|NaN']) a.throws(()=>parse(s))
})
test('conserve minutes under changing budgets',()=>{
 for(let daily=1;daily<=180;daily++){
 const p=schedule({...base,daily},today)
 const sum=xs=>xs.reduce((s,b)=>s+b.minutes,0)
 for(const d of p.days)a.ok(sum(d.blocks)<=daily)
 a.equal(sum(p.days.flatMap(d=>d.blocks))+sum(p.left)+p.done,p.total)
 }
})
test('Friday overtime, Saturday shift and Sunday recovery',()=>{
 const s={...base,exam:'2027-01-05',daily:30,weekend:90,off:['2027-01-02'],skip:'2027-01-01'}
 const p=schedule(s,'2027-01-01')
 a.deepEqual(p.days.map(d=>d.day),['2027-01-03','2027-01-04'])
 a.equal(p.left[0].minutes,5)
})
test('weekends only and no available hours',()=>{
 const s={...base,exam:'2027-01-05',daily:0,weekend:60}
 a.equal(schedule(s,'2027-01-01').days.length,2)
 a.deepEqual(schedule({...s,weekend:0},'2027-01-01').left,s.topics)
})
test('calendar escapes topic text and folds Unicode by bytes',()=>{
 const ics=require('./plan').calendar([{day:'2027-01-01',blocks:[{name:'A,B;'+ '学'.repeat(60),minutes:35}]}],new Date())
 a.ok(ics.includes('A\\,B\\;'))
 a.ok(ics.includes('DTEND;VALUE=DATE:20270102'))
 a.ok(ics.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
})
const {recovery,prioritize}=require('./plan')
test('minimum extra time rounds up and respects skipped days',()=>{
 a.deepEqual(recovery(base,today),{daily:63,weekend:63})
 a.deepEqual(recovery({...base,skip:today,weekend:0},today),{daily:125,weekend:0})
 a.equal(recovery({...base,daily:0},today),null)
 a.equal(recovery(base,base.exam),null)
})
test('preview shows the cost of prioritizing without changing the original',()=>{
 const p=prioritize(base,'Logic',today)
 a.equal(p.gain,5)
 a.deepEqual(p.losses,[{name:'Math',minutes:5}])
 a.equal(base.topics[0].name,'Math')
 a.equal(prioritize({...base,daily:0},'Logic',today),null)
})
const {availability}=require('./plan')
test('capacity matches allocated work for irregular weeks and reduced hours',()=>{
 for(let i=0;i<60;i++){
  const s={...base,exam:offset(today,i),daily:i%4*15,weekend:i%3*25,
   off:[offset(today,3),offset(today,3),offset(today,9)],skip:offset(today,i%5),
   log:[{day:today,name:'Math',minutes:35}]}
  const {balance}=availability(s,today)
  const deficit=schedule(s,today).left.reduce((n,t)=>n+t.minutes,0)
  a.equal(Math.max(0,-balance()),deficit)
  const bonus=recovery(s,today)
  if(bonus)a.equal(schedule({...s,...bonus},today).left.length,0)
 }
})
test('a full week with one skipped weekday leaves the correct reserve',()=>{
 a.equal(availability({...base,exam:offset(today,7),daily:30,weekend:90,skip:today},today).balance(),175)
})
test('calendar reminders cover only scheduled days and preserve all-day mode',()=>{
 const {calendar}=require('./plan')
 const days=schedule(base,today).days
 const timed=calendar(days,new Date(),'19:30')
 a.equal(timed.match(/BEGIN:VALARM/g).length,days.length)
 a.ok(timed.includes('DTSTART:20280228T193000'))
 a.ok(timed.includes('DURATION:PT60M'))
 a.ok(timed.includes('TRIGGER:PT0S'))
 a.ok(!calendar(days,new Date()).includes('VALARM'))
 a.throws(()=>calendar(days,new Date(),'24:99'))
})
const {rescuePlan,reviewQueue,reportFor}=require('./plan')
test('rescue preserves the backlog and moves selected topics first',()=>{
 const r=rescuePlan(base,today,new Set(['Logic']))
 a.equal(r.topics[0].name,'Logic')
 a.equal(r.plan.left[0].name,'Math')
 a.equal(r.fits+r.missing,125)
 a.equal(base.topics[0].name,'Math')
})
test('revision intervals adapt and blocked days roll forward',()=>{
 const s={...base,exam:'2028-04-01',log:[{name:'Math',day:today,minutes:80}],reviews:[]}
 for(const n of [1,3,7,14]){
  const [item]=reviewQueue(s,today)
  a.equal(item.due,offset(today,n))
  s.reviews.push({...item,day:item.due,rating:'Medium'})
 }
 a.equal(reviewQueue(s,today).length,0)
 s.reviews.splice(1)
 s.reviews[0].rating='Hard'
 a.equal(reviewQueue(s,today)[0].due,offset(today,2))
 s.off=[offset(today,2)]
 a.equal(reviewQueue(s,today)[0].due,offset(today,3))
 a.equal(reviewQueue({...s,exam:offset(today,3)},today)[0].due,null)
})
test('report excludes older days from weekly totals and ignores missing hours',()=>{
 const r=reportFor({...base,log:[0,-6,-7,-14].map(n=>({day:offset(today,n),minutes:15}))},today)
 a.equal(r.current,30);a.equal(r.previous,15);a.equal(r.active,4);a.equal(r.total,60)
 a.deepEqual(r.hours,[0,0,0,0])
})
const {moveBlock,achievements}=require('./plan')
test('calendar moves reserve capacity and preserve all minutes',()=>{
 const b=schedule(base,today).days[0].blocks[0],date=offset(today,1)
 const pins=moveBlock(base,today,b,date)
 const p=schedule({...base,pins},today)
 a.equal(p.days[1].blocks[0].pin,pins[0].id)
 a.equal(p.left[0].minutes,5)
 a.throws(()=>moveBlock({...base,pins},today,{name:'Logic',minutes:30},date))
 a.throws(()=>moveBlock({...base,off:[date]},today,b,date))
 a.throws(()=>moveBlock(base,today,b,base.exam))
})
test('best streak handles duplicate days, gaps and weekly reset',()=>{
 const log=[-8,-7,-6,0,0].map(n=>({day:offset(today,n),minutes:12}))
 const r=achievements({log},today)
 a.equal(r.best,3);a.equal(r.peak,24);a.equal(r.active,1);a.equal(r.minutes,24)
})

test('weekly report compares Monday through today across the year boundary',()=>{
 const {weeklyReview}=require('./plan')
 const s={log:['2025-12-22','2025-12-24','2025-12-28','2025-12-29','2026-01-01','2026-01-02'].map(day=>({day,minutes:15,name:'A'}))}
 const r=weeklyReview(s,'2026-01-01')
 a.equal(r.start,'2025-12-29')
 a.equal(r.minutes,30)
 a.equal(r.previous,30)
 a.equal(r.active,2)
 a.deepEqual(r.topics,[['A',30]])
 a.equal(weeklyReview(s,'2026-01-01',1).minutes,45)
})

test('end alert uses the exact deadline across midnight with one generic reminder',()=>{
 const {endReminder}=require('./plan')
 const now=Date.parse('2027-01-01T23:59:30Z')
 const file=endReminder(now+45001,now)
 a.match(file,/DTSTART:20270102T000016Z/)
 a.match(file,/DTEND:20270102T000116Z/)
 a.equal(file.match(/BEGIN:VALARM/g).length,1)
 a.match(file,/TRIGGER:PT0S/)
 a.throws(()=>endReminder(now,now))
})
