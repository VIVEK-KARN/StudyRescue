// Public web app settings. Access is controlled by Firebase Auth and firestore.rules.
const firebaseConfig = {
 apiKey: "AIzaSyA6SgffJzM_1J1QSwcNP47rzPayZLjBx-k",
 authDomain: "studyrescue.firebaseapp.com",
 projectId: "studyrescue",
 storageBucket: "studyrescue.firebasestorage.app",
 messagingSenderId: "369806401176",
 appId: "1:369806401176:web:5fbb6b8f8ac317544efaed"
}

function cloudDecision(local,remote,base){
 if(!remote)return base?'conflict':'upload'
 if(!local.version)return local.demo&&!local.log.length?'download':'conflict'
 if(local.version===remote.version)return 'same'
 if(base===local.version||remote.parents?.includes(local.version))return 'download'
 if(base===remote.version||local.parents?.includes(remote.version))return 'upload'
 return 'conflict'
}
if(typeof module!=='undefined')module.exports={cloudDecision}
else if(firebaseConfig)enableCloud(firebaseConfig)

function enableCloud(config,load=name=>import('https://www.gstatic.com/firebasejs/11.10.0/firebase-'+name+'.js')){
 const library=window.shelf
 const marker='sr.cloud.user',status=$('cloudStatus')
 let api,auth,db,user,ref,unsubscribe,busy=false,again=false,choice,epoch=0
 $('cloud').hidden=false
 function display(message){
  if(document.body)document.body.dataset.cloud=message.startsWith('Cloud saved')?'saved':/Checking|Connecting|Saving/.test(message)?'busy':'waiting'
  if(library)$('videoCloud').textContent=user?message:''
  status.textContent=(user?user.email+' · ':'')+message
  $('cloudBadge').textContent=$('timerCloud').textContent=message
 }
 function lock(active){
  window.cloudActive=active
  $('cloudLogin').hidden=active
  $('cloudExit').hidden=!active
  $('pairHint').hidden=!active
  bridge.refresh()
  $('startPair').inert=active
  $('importPlan').disabled=active
 }
 function disconnect(){
  epoch++
  unsubscribe?.()
  user=ref=choice=null
  if(library)document.dispatchEvent(new Event('switchlibrary'))
  library?.detach()
  localStorage.removeItem(marker)
  if(library){$('panel').close();if(state.timer)setupDesk(state.timer.block)}
  $('cloudChoice').hidden=true
  if(auth)api.signOut(auth).catch(()=>{})
  lock(false)
  display('Cloud disconnected')
 }
 $('cloudExit').onclick=async()=>{
  if(!ref||!library)return disconnect()
  if(!confirm('Disconnect this browser? The study plan stays here. Unsynced library edits wait for this account to reconnect.'))return
  const current=ref,id=library.request().device.id
  if(navigator.onLine){
   try{
    await api.runTransaction(db,async tx=>{
     const snap=await tx.get(current)
     if(!snap.exists())return
     const plan=JSON.parse(snap.data().payload)
     if(!plan.shelf)return
     plan.shelf.devices=plan.shelf.devices.filter(d=>d.id!==id)
     tx.set(current,{payload:JSON.stringify(plan)})
    })
   }catch{ /* Local sign-out is still available offline. */ }
  }
  if(ref===current)disconnect()
 }
 async function connect(interactive){
  if(bridge.paired())return display('Disconnect direct pairing under Advanced options first.')
  const token=++epoch
  lock(true)
  display('Connecting…')
  try{
   if(!api){
    const [core,identity,store]=await Promise.all(['app','auth','firestore'].map(load))
    api={...identity,...store}
    const app=core.initializeApp(config)
    auth=api.getAuth(app);db=api.getFirestore(app)
   }
   await auth.authStateReady()
   if(token!==epoch)return
   const account=interactive?(await api.signInWithPopup(auth,new api.GoogleAuthProvider())).user:auth.currentUser
   if(token!==epoch)return
   if(!account||(!interactive&&account.uid!==localStorage.getItem(marker)))return disconnect()
   user=account
   if(library&&localStorage.getItem(marker)!==user.uid)document.dispatchEvent(new Event('switchlibrary'))
   localStorage.setItem(marker,user.uid)
   library?.attach(account)
   ref=api.doc(db,'plans',user.uid)
   unsubscribe=api.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
    if(token!==epoch||snap.metadata.hasPendingWrites)return
    if(snap.metadata.fromCache)return display('Waiting for cloud confirmation')
    synchronize()
   },()=>{if(token===epoch)display('Cloud unavailable · check access and reconnect')})
  }catch{
   if(token!==epoch)return
   lock(false)
   display('Cloud unavailable · reconnect when online')
  }
 }
 $('cloudLogin').onclick=()=>{
  if(bridge.paired())return display('Disconnect direct pairing under Advanced options first.')
  if(confirm('Sync this browser’s study plan, timer, history, signed-in library, saved videos, playback positions and browser label to your Google account in StudyRescue? Use only a private device.'))connect(true)
 }
 const saved=()=>display('Cloud saved · '+new Date().toLocaleTimeString())
 async function synchronize(){
  if(!ref)return
  if(!navigator.onLine)return display('Offline · changes pending')
  if(busy){again=true;return}
  const token=epoch,docRef=ref,baseKey=marker+'.'+user.uid
  busy=true
  display('Checking cloud…')
  try{
   const sent=library?.request()
   const local=JSON.parse(JSON.stringify(state))
   const base=localStorage.getItem(baseKey)
   const decision=choice
   choice=null
   $('cloudChoice').hidden=true
   const result=await api.runTransaction(db,async tx=>{
    const snap=await tx.get(docRef)
    if(token!==epoch||local.version!==state.version)throw Error()
    const remote=snap.exists()?bridge.validate(JSON.parse(snap.data().payload)):null
    const previous=remote?.shelf
    if(remote)delete remote.shelf
    const shelf=sent?mergeShelf(previous,sent):previous
    if(shelf?.removed)return {mode:'removed'}
    if(remote&&!remote.version)throw Error()
    const mode=decision&&decision.version===remote?.version&&decision.local===local.version?
     decision.mode:cloudDecision(local,remote,base)
    if(mode==='upload'){
     if(!local.version)return {mode:'initialize'}
     if(remote&&decision)bridge.backup(remote)
    }
    if(mode==='upload'||(remote&&JSON.stringify(previous)!==JSON.stringify(shelf))){
     const payload=JSON.stringify({...((mode==='upload')?local:remote),shelf})
     if(payload.length>750000||new TextEncoder().encode(payload).length>1000000)throw Error('capacity')
     tx.set(docRef,{payload})
    }
    return {mode,remote,shelf}
   })
   if(token!==epoch)return
   const {mode,remote}=result
   if(mode==='removed'){disconnect();display('Browser disconnected remotely');return}
   if(result.shelf&&sent&&library.accept(result.shelf,sent))again=true
   if(mode==='upload')localStorage.setItem(baseKey,local.version)
   if(local.version!==state.version){again=true;return}
   if(mode==='initialize'){persist();return}
   if(mode==='conflict'){
    display('Choose a copy in Sync devices')
    $('cloudChoice').hidden=false
    $('cloudCompare').textContent='This device · '+bridge.summary(local)+' / Cloud · '+(remote?bridge.summary(remote):'Empty')+'. The other plan is backed up locally.'
    $('cloudPull').hidden=!remote
    for(const [id,method] of [['cloudPull','download'],['cloudPush','upload']]){
     $(id).onclick=()=>{choice={mode:method,version:remote?.version,local:local.version};synchronize()}
    }
    return
   }
   if(mode==='download'){
    if($('editor').open){display('Finish editing to receive cloud changes');return}
    bridge.replace(remote,true)
   }
   localStorage.setItem(baseKey,mode==='download'?remote.version:local.version)
   if(!again&&navigator.onLine)saved()
  }catch(error){
   if(token===epoch&&error.message==='capacity')display('Cloud full · shorten notes or remove links')
   else if(token===epoch)display('Cloud pending · check connection, permissions or quota')
  }finally{
   busy=false
   if(again){again=false;synchronize()}
  }
 }
 document.addEventListener('librarypending',()=>display(navigator.onLine?'Saving library…':'Offline · library pending'))
 document.addEventListener('syncchange',synchronize)
 $('editor').addEventListener('close',synchronize)
 window.addEventListener('offline',()=>{if(user)display('Offline · cloud paused')})
 window.addEventListener('online',()=>{if(ref)synchronize();else if(localStorage.getItem(marker))connect(false)})
 window.addEventListener('storage',e=>{
  if(e.key===marker)location.reload()
  if(e.key===key)synchronize()
 })
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ref)synchronize()})
 try{if(localStorage.getItem(marker))connect(false)}catch{display('Browser storage required')}
}
