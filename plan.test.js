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
