// Exercise the cloud adapter without contacting Google or handling real accounts.
const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const settle=()=>new Promise(ok=>setImmediate(ok))
test('staggered laptop and mobile sessions preserve a paused timer and flag offline divergence',async()=>{
 let stored
 const api={
  initializeApp(){},getAuth:()=>({authStateReady:async()=>{}}),getFirestore:()=>({}),
  signInWithPopup:async()=>({user:{uid:'test',email:'sample@example.invalid'}}),
  GoogleAuthProvider:class {},doc:()=>({}),signOut:async()=>{},
  onSnapshot(ref,opts,cb){cb({metadata:{}});return ()=>{}},
  runTransaction:async(db,fn)=>fn({
   get:async()=>({exists:()=>!!stored,data:()=>stored}),
   set(ref,data){stored=data}
  })
 }
 function device(state){
  const elements={},storage=new Map()
  const ctx={TextEncoder,module:{exports:{}},state,key:'plan',navigator:{onLine:true},window:new EventTarget(),document:new EventTarget(),
   $:id=>elements[id]??=new EventTarget(),confirm:()=>true,
   localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
   bridge:{refresh(){},paired:()=>false,validate:x=>x,replace:s=>ctx.state=s,summary:s=>s.version,backup:s=>ctx.backup=s},
   load:async()=>api}
  vm.runInNewContext(fs.readFileSync(require.resolve('./cloud'),'utf8')+'\nenableCloud({},load)',ctx)
  ctx.$('cloudLogin').onclick()
  return ctx
 }
 const laptop=device({version:'a',timer:{running:false,remaining:876000}})
 await settle()
 assert.match(laptop.$('cloudBadge').textContent,/Cloud saved/)
 laptop.navigator.onLine=false
 const phone=device({demo:true,log:[]})
 await settle()
 assert.equal(phone.state.timer.remaining,876000)
 phone.state={version:'b',parents:['a'],log:[{minutes:14}]}
 phone.document.dispatchEvent(new Event('syncchange'))
 await settle()
 assert.equal(JSON.parse(stored.payload).version,'b')
 laptop.state={version:'c',parents:['a']}
 laptop.document.dispatchEvent(new Event('syncchange'))
 laptop.navigator.onLine=true
 laptop.window.dispatchEvent(new Event('online'))
 await settle()
 assert.equal(laptop.$('cloudChoice').hidden,false)
 laptop.$('cloudPull').onclick()
 await settle()
 assert.equal(laptop.state.log[0].minutes,14)
})
