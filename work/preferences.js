// Preferences stay local to the display. Challenge rules are copied only at
// tee-off, so changing a default never edits an active or ranked round.
const systemMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
const prefDefaults={motion:'System',pace:'Standard',follow:true,closeup:true,confirm:false,intro:true,
 replays:true,salute:true,particles:1,environment:2,quality:1,assistance:true,difficulty:1,...volumeDefaults}
const prefValues={motion:['System','Full','Reduced'],pace:['Standard','Quick'],environment:[0,1,2],
 particles:[0,.5,1],quality:[0,1,2],difficulty:[0,1,2]}
let preferences,settingsPage=0
function loadPreferences(){
 const raw=read('presentation',{})||{}
 preferences={...prefDefaults}
 for(const [name,base] of Object.entries(prefDefaults)){
  const value=raw[name],options=prefValues[name]
  if(options?options.includes(value):typeof base==='boolean'?typeof value==='boolean':
    Number.isInteger(value)&&value>=0&&value<=100)preferences[name]=value
 }
}
loadPreferences()
let explicitPlayback=false
const reduceIdle={
 get matches(){return !explicitPlayback&&(preferences.motion==='System'?!!systemMotion?.matches:preferences.motion==='Reduced')}
}
function savePrefs(key,value){
 preferences[key]=value
 storeData('presentation',preferences)
 if(key==='quality')resize()
 if(key==='assistance'){lessonCue=null;lessonScene=''}
 if(mixNames.includes(key))balanceScene(true)
}
function quickPlay(){return preferences.pace==='Quick'}
function staticCamera(){return reduceIdle.matches||!preferences.follow}
function resetPrefs(){
 preferences={...prefDefaults};storeData('presentation',preferences)
 audioOn=true;storeData('sound',true)
 resize();balanceScene(true)
}
let displayNotice='',displayUntil=0
function displayMode(){
 const native=window.webkit?.messageHandlers?.arcaneWindow
 const info=()=>{displayNotice='Press Control + Command + F in the Mac app.';displayUntil=clock+5}
 try{
  if(native){native.postMessage('fullscreen');return}
  if(window.webkit?.messageHandlers?.arcanePad){info();return}
  if(document.fullscreenElement)document.exitFullscreen().catch(info)
  else if(document.documentElement?.requestFullscreen)document.documentElement.requestFullscreen().catch(info)
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
  else if(document.documentElement?.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
  else info()
 }catch{info()}
}
function prefControl(k,value){
 if(k==='sound'){
  audioOn=value;storeData('sound',audioOn);balanceScene(true)
 }else savePrefs(k,value)
 if(mixNames.includes(k)&&audioOn){
  if(k==='effects')fieldSound('putter',1)
  if(k==='ambient'&&orchestra)callBird(orchestra)
  if(k==='ui')tone(660,.15)
  if(k==='music'&&orchestra)orchestra.themeAfter=-1
 }else if(audioOn)tone(526,.067)
}
function motionMenu(panel){
 const y=panel(1056,806,'Settings'),m=W/2,x=m-462
 const tabNames=['Play','Camera','Graphics','Sound']
 const p=settingsPage
 for(let i=0;i<4;i++)btn(x+i*234,y+91,222,51,tabNames[i],()=>{settingsPage=i},p===i,20,'Page '+(i+1))
 const rows=[[
  ['Pace','pace','Quick speeds up swings and walks and skips cutscenes.'],
  ['Confirm cards','confirm','Review the cast a second time before spending Focus.'],
  ['First-time tips','assistance','Show each lesson once. The full tutorial stays available.'],
  ['Custom difficulty','difficulty','The starting challenge for your next custom round.',['Relaxed','Standard','Demanding']],
  ['Sound','sound','Mute or enable all four sound channels.']
 ],[
  ['Follow the ball','follow','Track the shot, then ease in to the landing.'],
  ['Swing close-up','closeup','See the club at contact in a side view.'],
  ['Hole flyover','intro','See the routes, weather and tee yardage.'],
  ['Instant replay','replays','Watch exceptional shots again in slow motion.'],
  ['Score reactions','salute','A brief celebration or reaction after each hole.']
 ],[
  ['Motion','motion',reduceIdle.matches?'Still poses and steady camera.':'System follows the device motion setting.'],
  ['Resolution','quality','Adjust the pixel limit for large or high-density displays.',['Light','Balanced','Sharp']],
  ['Scenery','environment','Control wildlife, cloud shadows and distant details.',['Simple','Normal','Rich']],
  ['Particles','particles','Adjust magic and weather effects.',['Off','Low','Full']],
  ['Full screen','display',displayUntil>clock?displayNotice:'Toggle full screen in the app or your browser.']
 ],[
  ['Sound','sound','Master switch. Channel levels are saved separately.'],
  ['Music','music',orchestra?.noSong?'This device could not decode the soundtrack.':'Fairway Light   ·   Harp, flute and strings'],
  ['Effects','effects','Club strikes, water, card casts and rewards.'],
  ['Ambience','ambient','Birds, wind, rain, water and campfires.'],
  ['Interface','ui','Menu cues and button sounds.']
 ]][p]
 const still=reduceIdle.matches,fast=quickPlay()
 for(const [i,[label,key,hint,names]] of rows.entries()){
  const v=y+199+i*89
  if(i)insetRule(x,v-31,924,false)
  const locked=still&&['particles','follow','salute','replays'].includes(key)||
   fast&&['intro','salute','replays'].includes(key)
  const note=locked?(still&&key!=='intro'?'Reduced motion overrides this choice.':'Quick pace skips this animation.'):hint
  ledgerText(label,x,v,23,bookInk,'left',0,800,448)
  ledgerText(note,x,v+27,16,bookTeal,'left',0,700,472)
  const left=m+26
  if(key==='display'){btn(left,v-15,433,57,'Toggle full screen',displayMode,false,19);continue}
  if(mixNames.includes(key)){
   const w=306,a=preferences[key]
   const step=d=>prefControl(key,clamp(a+d,0,100))
   btn(left,v-13,48,54,'−',()=>step(-5),false,26)
   btn(left+385,v-13,48,54,'+',()=>step(5),false,26)
   const u=left+63
   box(u,v+19,w,12,'#623119',5);if(a)box(u+2,v+21,(w-4)*a/100,8,grad(u,v,u+w,v,['#337c68','#134f4c']),3)
   const knob=u+w*a/100
   dia(knob,v+25,11,'#62381b');dia(knob,v+25,8,gold)
   fieldText(a+'%',u+w*.5,v-4,18,111,bookInk)
   zone(u-7,v+5,w+14,41,()=>prefControl(key,clamp(round(100*(mx-u)/w),0,100)))
   continue
  }
  const choices=prefValues[key]||[true,false],span=440/choices.length
  for(const [j,value] of choices.entries()){
   const on=(key==='sound'?audioOn:preferences[key])===value
   const s=names?.[j]??(typeof value==='boolean'?(value?'On':'Off'):value)
   btn(left+j*span,v-14,span-8,54,s,()=>prefControl(key,value),on,18)
   if(on){dia(left+(j+.5)*span-4,v+34,6,'#5a3119');dia(left+(j+.5)*span-4,v+34,4,'#ffe96c')}
  }
 }
 insetRule(x,y+633,924,false)
 ledgerText(p===1?'Click, press Space or use A to skip a scene.':p===3?'The music takes a short break between plays.':p===0?'Automatic putting   •   Set round rules when starting a custom challenge.':'Graphics settings do not alter wind, terrain or shot results.',m,y+664,17,bookInk,'center',0,700,893)
 btn(x,y+704,255,57,'Controller',()=>openMenu('controller'),false,20,'K')
 btn(m-129,y+704,258,57,'Reset settings',resetPrefs,false,18,'Restore sound, play, camera and graphics defaults')
 btn(m+207,y+704,255,57,'Done',closeMenu,true,21,'Esc')
}
