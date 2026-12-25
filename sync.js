// Pair only on request. The signaling service receives a derived ID, never the code.
;(()=>{
 const pairKey='sr.pair.1',backupKey='sr.previous.1',dialog=$('devices')
 const enc=new TextEncoder(),dec=new TextDecoder()
 const read=id=>{try{return JSON.parse(localStorage.getItem(id))}catch{return null}}
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 const normalize=s=>s.toLowerCase().replace(/[-\s]/g,'')
 const validCode=s=>/^[a-f0-9]{32}$/.test(s)
 let pair=read(pairKey),peer,channel,cipher,remote,retry,epoch=0,queue=Promise.resolve()
 
 function status(message,label='Sync devices'){
  $('deviceStatus').textContent=message

  $('syncButton').textContent='⇄ '+label
  $('timerSync').textContent=label
 }
 function readCloudMarker(){
  try{return localStorage.getItem('sr.cloud.user')}catch{return null}
 }
 function refresh(){
  $('guestChoice').hidden=!!pair||!!window.cloudActive||!!readCloudMarker()
  $('startPair').hidden=!!pair||!!window.cloudActive
  $('linkedPair').hidden=!pair
  $('showCode').hidden=!pair?.host
  $('pairIssue').hidden=!remote
  $('restorePlan').disabled=!read(backupKey)
  if(!pair||!pair.host||channel?.open)$('invite').hidden=true
 }
 function open(){
  refresh()
  $('advancedSync').open=!!(pair||remote||$('joinCode').value)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 $('syncButton').onclick=$('timerSync').onclick=open
 $('guestButton').onclick=$('syncClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{$('invite').hidden=true}
 function library(name){
  if(window[name])return Promise.resolve()
  return new Promise((ok,fail)=>{
   const script=document.createElement('script')
   script.src=name==='Peer'?'vendor/peerjs.min.js':'vendor/qrcode.js'
   script.onload=ok;script.onerror=fail
   document.head.append(script)
  })
 }
 async function invite(){
  if(!pair?.host)return
  $('invite').hidden=false
  $('inviteCode').value=pair.code.match(/.{4}/g).join('-')
  $('inviteQR').replaceChildren()
  if(location.protocol!=='https:')return
  try{
   await library('qrcode')
   if(!pair?.host)return
   const qr=qrcode(0,'M')
   qr.addData(location.origin+location.pathname+'#link='+pair.code)
   qr.make()
   $('inviteQR').innerHTML=qr.createImgTag(5,20,'Private pairing QR')
  }catch{ /* Text pairing remains available. */ }
 }
 $('showCode').onclick=invite
 $('hideCode').onclick=()=>{$('invite').hidden=true}
 $('copyCode').onclick=async()=>{
  try{await navigator.clipboard.writeText($('inviteCode').value);$('copyCode').textContent='Copied'}
  catch{$('inviteCode').select()}
 }
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))
 const minutes=n=>Number.isInteger(n)&&n>0&&n<=10000
 function validate(s){
  const item=t=>t&&typeof t.name==='string'&&t.name.length&&minutes(t.minutes)
  const list=(arr,f)=>Array.isArray(arr)&&arr.length<20000&&arr.every(f)
  if(!s||!date(s.exam)||!list(s.topics,item)||!list(s.log,t=>item(t)&&date(t.day))||
   ![s.daily,s.weekend??s.daily].every(n=>Number.isInteger(n)&&n>=0&&n<=1440)||
   !list(s.off||[],date)||!list(s.pins||[],t=>item(t)&&date(t.day))||
   !list(s.reviews||[],r=>date(r.day)&&date(r.finished))||
   !list(s.parents||[],id=>typeof id==='string')||
   (s.timer&&(!item(s.timer.block)||!date(s.timer.day)||!Number.isFinite(s.timer.end)||!Number.isFinite(s.timer.remaining)))||
   s.topics.reduce((n,t)=>n+t.minutes,0)>1000000)throw Error('Invalid study data')
  return s
 }
 function summary(s){
  return (s.name||s.topics[0]?.name||'Empty plan')+' · '+s.topics.length+' topics · '+durationText(s.log.reduce((sum,b)=>sum+b.minutes,0))+' logged'+(s.timer?' · '+(s.timer.running?'running':'paused'):'')
 }
 function replace(s,backup){
  validate(s)
  if(backup)localStorage.setItem(backupKey,JSON.stringify(state))
  localStorage.setItem(key,JSON.stringify(s))
  const visible=dialog.open
  if(visible)dialog.close()
  detachTimer()
  document.querySelectorAll('dialog[open]').forEach(d=>d.close())
  state=s
  fill();render();restoreTimer()
  if(visible)open()
 }
 function resolve(useOther){
  if(!remote)return
  const other=remote
  const chosen={...(useOther?other:state),version:random(),
   parents:[state.version,other.version,...(state.parents||[]),...(other.parents||[])].filter(Boolean).slice(0,100)}
  try{
   remote=null
   if(!useOther)localStorage.setItem(backupKey,JSON.stringify(other))
   pair.confirmed=true
   replace(chosen,useOther)
   refresh()
   send()
  }catch{remote=other;refresh();status('Unable to save. Free browser storage and retry.')}
 }
 $('takeRemote').onclick=()=>resolve(true)
 $('keepLocal').onclick=()=>resolve(false)
 function receive(s){
  validate(s)
  if(!s.version||typeof s.version!=='string')throw Error()
  if(s.version===state.version){remote=null;refresh();return ack()}
  if(state.parents?.includes(s.version))return send()
  if(s.parents?.includes(state.version)&&!$('editor').open){
   remote=null
   replace(s,false)
   refresh()
   return ack()
  }
  remote=s
  $('localSummary').textContent='This device · '+summary(state)
  $('remoteSummary').textContent='Other device · '+summary(s)
  status('Select which plan to keep.','Choose plan')
  refresh()
  if(!pair.host||pair.confirmed)open()
 }
 function ack(){
  if(state.version){
   pair.confirmed=true
   localStorage.setItem(pairKey,JSON.stringify(pair))
   status('Synced · '+new Date().toLocaleTimeString()+' · Keep both open while editing.','Synced')
   transmit({ack:state.version})
  }
 }
 function transmit(payload){
  const link=channel,k=cipher
  if(!link?.open)return
  const bytes=enc.encode(JSON.stringify(payload))
  queue=queue.then(async()=>{
   if(link!==channel||!link.open)return
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,bytes)
   if(link===channel&&link.open)link.send(new Uint8Array([...iv,...new Uint8Array(data)]).buffer)
  }).catch(()=>status('Transfer failed. Reconnect to retry.','Retry sync'))
 }
 function send(){
  if(!pair||remote)return
  if(!channel?.open){status('Saved here. Open both devices to sync.','Waiting');return}
  if(!pair.host&&!pair.confirmed)return
  status('Sending changes…','Syncing')
  transmit({plan:state})
 }
 document.addEventListener('syncchange',send)
 function attach(link){
  if(channel&&channel!==link){link.close();return}
  channel=link
  let inbox=Promise.resolve()
  link.on('open',()=>{
   if(channel!==link)return
   refresh()
   status('Connected. Checking plans…','Connecting')
   if(pair.host)send()
  })
  link.on('data',packet=>{
   inbox=inbox.then(async()=>{
    if(link!==channel)return
    const bytes=new Uint8Array(packet)
    const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},cipher,bytes.slice(12))
    if(link!==channel)return
    const payload=JSON.parse(dec.decode(decoded))
    if(payload.plan)receive(payload.plan)
    else if(payload.ack===state.version){
     pair.confirmed=true
     localStorage.setItem(pairKey,JSON.stringify(pair))
     status('Synced · '+new Date().toLocaleTimeString(),'Synced')
    }
   }).catch(()=>{if(channel===link)status('Unable to read the transfer. Reconnect or use a backup.','Retry sync')})
  })
  link.on('close',()=>{if(channel===link)lost()})
  link.on('error',()=>{if(channel===link)lost()})
 }
 function stop(){
  epoch++
  clearTimeout(retry)
  const old=peer
  peer=channel=cipher=null
  old?.destroy()
 }
 function lost(){
  stop()
  if(!pair)return
  status('Waiting for the other device. Keep both pages open and online.','Waiting')
  retry=setTimeout(()=>{if(!document.hidden)connect()},12000)
 }
 async function connect(){
  stop()
  if(!pair)return
  const token=epoch
  status('Connecting…','Connecting')
  try{
   if(!crypto.subtle||!validCode(pair.code))throw Error()
   const secret=enc.encode(pair.code)
   const digest=await crypto.subtle.digest('SHA-256',secret)
   const id='sr-'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
   const k=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt','decrypt'])
   await library('Peer')
   if(token!==epoch)return
   cipher=k
   peer=new Peer(pair.host?id:'sr-mobile-'+random(),{secure:true})
   peer.on('open',()=>{
    if(token!==epoch)return
    if(pair.host)status('Ready. Scan the QR or enter the private code on your second device.','Waiting')
    else attach(peer.connect(id,{reliable:true}))
   })
   peer.on('connection',link=>{if(token===epoch&&pair.host)attach(link);else link.close()})
   peer.on('error',()=>{if(token===epoch)lost()})
   peer.on('disconnected',()=>{if(token===epoch&&!channel?.open)lost()})
   retry=setTimeout(()=>{if(token===epoch&&!channel?.open&&(!pair.host||channel))lost()},20000)
  }catch{if(token===epoch)status('Connection unavailable. Use HTTPS and check your internet or save a backup.','Retry sync')}
 }
 function begin(host,code){
  if(window.cloudActive)return status('Disconnect cloud sync first.')
  if(!validCode(code)){status('Enter all 32 characters of the private code.');return}
  try{
   if(!state.version)persist()
   pair={host,code}
   localStorage.setItem(pairKey,JSON.stringify(pair))
   $('joinCode').value=''
   refresh()
   if(host)invite()
   connect()
  }catch{pair=null;status('Pairing requires browser storage.')}
 }
 $('hostPair').onclick=()=>begin(true,random())
 $('joinPair').onclick=()=>begin(false,normalize($('joinCode').value))
 $('retryPeer').onclick=connect
 function unlink(){
  stop();pair=remote=null
  localStorage.removeItem(pairKey)
  $('inviteCode').value=''
  $('inviteQR').replaceChildren()
  $('copyCode').textContent='Copy code'
  status('Not paired. Your local plan is unchanged.')
  refresh()
 }
 $('unlink').onclick=unlink
 window.addEventListener('online',()=>{if(pair&&!channel?.open)connect()})
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&pair&&!channel?.open&&!peer?.open)connect()
 })
 $('exportPlan').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
  a.download='StudyRescue-'+today()+'.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function importPlan(s){
  if(window.cloudActive)return alert('Disconnect cloud sync before restoring a backup.')
  validate(s)
  if(!confirm('Replace your plan with '+summary(s)+'? This disconnects sync and keeps one previous copy.'))return
  unlink()
  replace({...s,version:random(),parents:[]},true)
  status('Plan restored locally. Pair again when ready.')
 }
 $('restorePlan').onclick=()=>importPlan(read(backupKey))
 $('importPlan').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{if(file.size>3000000)throw Error();importPlan(JSON.parse(await file.text()))}
  catch{status('Unable to import. Choose a valid StudyRescue backup under 3 MB.')}
  e.target.value=''
 }
 const fragment=location.hash.slice(6)
 if(location.hash.startsWith('#link=')&&validCode(fragment)){
  history.replaceState(null,'',location.pathname+location.search)
  if(!pair)$('joinCode').value=fragment
  open()
 }
 window.bridge={validate,summary,replace,paired:()=>!!pair,backup:s=>localStorage.setItem(backupKey,JSON.stringify(s)),refresh}
 if(pair)connect()
})()
