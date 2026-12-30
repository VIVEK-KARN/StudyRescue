const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs')
test('device check uses the same audio scheduling as focus mode',()=>{
 const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')
 const engine=read('studio.js').split('let alarmContext')[1].split('function paintAlarm')[0]
 assert.ok(engine.includes('function armTone')&&read('feedback.html').includes(engine))
})
