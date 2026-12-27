// This small script runs before the game. A syntax error or incomplete file
// must still leave the user with a message and a way to reopen the game.
(()=>{
 const panel=document.getElementById('start')
 const label=document.getElementById('progress')
 const meter=document.getElementById('artwork')
 const again=document.getElementById('retry')
 const state=window.arcaneBoot={status:'reading',loaded:0,total:0}
 let watchdog
 function resetTimer(){
  clearTimeout(watchdog)
  watchdog=setTimeout(()=>fail('Opening the game took too long.'),45000)
 }
 function fail(reason){
  if(state.status==='error'||state.status==='ready')return
  state.status='error'
  if(panel.style)panel.style.display=''
  clearTimeout(watchdog)
  label.textContent=String(reason||'The game could not open.').slice(0,180)
  meter.hidden=true
  again.hidden=false
 }
 again.onclick=()=>window.location.reload()
 window.addEventListener('error',e=>fail(e.message||'The game could not start.'))
 state.fail=reason=>{
  if(state.status==='ready'){
   state.status='loading'
   document.body.appendChild(panel)
  }
  fail(reason)
 }
 state.progress=(loaded,total)=>{
  if(state.status==='error')return
  state.status='loading'
  state.loaded=loaded
  state.total=total
  meter.value=100*loaded/Math.max(1,total)
  const text=loaded===total?'Ready to play':loaded/total>.74?'Setting the tee…':loaded/total>.36?'Unrolling the maps…':'Opening the clubhouse…'
  if(label.textContent!==text)label.textContent=text
  resetTimer()
 }
 state.reveal=()=>{
  if(state.status!=='loading'||state.visible)return
  state.visible=state.loaded
  if(panel.style)panel.style.display='none'
 }
 state.ready=()=>{
  if(state.status==='error')return
  state.status='ready'
  clearTimeout(watchdog)
  panel.remove()
 }
 resetTimer()
})()
