// Passive guidance. It never holds an input, modifies a save, pauses a
// swing or touches the spread stream. A cue is scoped to one shot or visit.
const firstLessons={
 aim:['Find your line','Click the course or map to aim.','Drag to fine-tune the angle.'],
 clubs:['Choose a club','Driver for range, iron for control,','wedge for the approach.'],
 cards:['Play a card','Hover or hold to preview. Click', 'or drag up to play a card.'],
 focus:['Focus','The number on each card is its cost.','Focus refreshes with each shot.'],
 power:['Judge the carry','Pull the grip down for less power.','The ring stays at full power.'],
 odds:['Landing odds','The odds follow the brass grip.','Roll, Hop and slides come later.'],
 wind:['Read the wind','The arrow shows the direction of drift.','A higher shot drifts farther.'],
 risk:['Watch the landing','Water adds one stroke, out of bounds two.','Aim for a wider patch of dry ground.'],
 putt:['Automatic putts','The game finishes on the green.','Land in the inner ring for one putt.'],
 glade:['Between holes','The marshal pays you at his desk.','Cross the bridge when you’re ready.'],
 equipment:['Inspect your gear','Choose an item to compare it.','Press B to check your golf bag.'],
 upgrades:['The Illuminator','Only the selected copy changes. At rank IV, choose one of two permanent paths.'],
 sets:['Equipment sets','Wear matching gear for bonuses. Check both thresholds before switching the active ball.'],
 camp:['At the fire','Win the next hole against your visitor for a relic. A tie earns gold. You can decline.']
}
function readLessons(){
 const a=read('lessons',null)
 if(Array.isArray(a))return new Set(a.filter(k=>Object.hasOwn(firstLessons,k)))
 // Quiet onboarding on a machine with an established campaign.
 return new Set(read('scores',[])?.length||career.counts.holes>=3?['aim','clubs','cards','focus','power','odds','wind','risk','putt','glade']:[])
}
let learned=readLessons(),lessonCue=null,lessonScene='',lessonAt=0
function recordLesson(k){
 learned.add(k);storeData('lessons',[...learned])
}
function resetLessons(){
 learned.clear();storeData('lessons',[])
 lessonCue=null;lessonScene='';savePrefs('assistance',true);page=0
}
function dismissCue(off=false){
 if(lessonCue)recordLesson(lessonCue.key)
 lessonCue=null
 if(off)savePrefs('assistance',false)
}
function lessonContext(){
 if(!S||!P||!preferences.assistance||quickPlay()||titleOpen||journey||isRival()||travel||passage||highlight||map?.authored||S.trial)return ''
 if(flight?.putting)return 'putt'
 if(flight)return ''
 if(screen==='sets')return 'sets'
 if(screen==='workshop')return 'upgrades'
 if(screen==='reward'){
  if(P.marketTab<0&&!bazaar?.crossing)return 'glade'
  if(P.marketTab===1&&shelf<0)return 'equipment'
  if(P.marketTab===4&&campGuest()&&!S.challenge)return 'camp'
 }
 if(!screen&&!scouting&&!overview)return 'lie'
 return ''
}
function chooseLesson(key){
 if(key!=='lie')return key&&!learned.has(key)?key:null
 const next=['aim','cards']
 if(P.focus<P.base)next.unshift('focus')
 if(S.wind?.mph>=13)next.push('wind')
 if(map.lakes?.length||map.streams?.length||map.ravine)next.push('risk')
 next.push('clubs','focus','power','odds','wind','risk')
 return next.find(k=>!learned.has(k))
}
function lessonTarget(k){
 switch(k){
 case 'aim':return [14,112,238,151,272,135]
 case 'clubs':return [21,H-181,224,43,267,handTop()-156]
 case 'wind':return [W-252,134,238,76,W-566,123]
 case 'risk':case 'odds':return [W-252,229,238,47,W-566,224]
 case 'focus':return [W-252,H-157,238,66,W-566,handTop()-151]
 case 'power':{
  const r=powerRect()
  return [r.x-3,r.y-3,r.w+6,r.h+6,W-566,handTop()-151]
 }
 case 'cards':{
  const a=handLayout()
  return [a.places[0]?.x??270,handTop()+6,a.w,1.37*a.w,267,handTop()-145]
 }
 case 'putt':return [W/2-184,H-118,368,82,43,H-176]
 case 'glade':{
  const b=gladeView()
  return [b.x+b.r*87,b.y+b.r*124,b.r*286,b.r*192,33,H-225]
 }
 case 'equipment':return [W/2-525,H/2-426,152,55,W/2-653,H/2-318]
 case 'upgrades':return [W/2-615,H/2-255,388,85]
 case 'sets':return [W/2-551,H/2-287,1100,100]
 case 'camp':return [W/2-13,H/2+174,436,75]
 }
}
function dismissLabel(x,y,w,label,act){
 const hover=zone(x,y-14,w,28,act)
 box(x,y-13,w,26,hover?'#ffe4a4':'#f4e8b21c',5)
 fieldText(label,x+w*.5,y,14,w-7,hover?bookInk:'#ffdfa2')
}
function coachCue(){
 if(!preferences.assistance||learned.size===Object.keys(firstLessons).length&&!lessonCue)return
 const key=lessonContext(),scene=key?key+'/'+layoutIndex()+'/'+P.strokes:''
 if(scene!==lessonScene){
  lessonScene=scene;lessonAt=clock;lessonCue=null
  if(key){const id=chooseLesson(key);if(id)lessonCue={key:id,age:0,last:clock}}
 }
 const info=lessonCue
 if(!info)return
 const dt=clamp(clock-info.last,0,.1);info.last=clock
 if(clock-lessonAt<(key==='putt'?.05:key==='lie'?1.2:.65)||down||tipUntil>clock||handCheck||
    measuring||rangeDrag||rangePointer||focusedAim()||showHint||journalRun.issue&&journalRun.until>clock||
    key==='glade'&&bazaar?.goal)return
 const k=info.key,a=firstLessons[k],strip=a.length===2
 const [tx,ty,tw,th,left,top]=lessonTarget(k)
 const w=strip?min(W-150,1160):294,h=strip?39:121
 const x=strip?(W-w)/2:left,y=strip?H-43:top
 if(!hit(x,y,w,h))info.age+=dt
 else if(key==='lie'&&my<handTop()-30)zone(x,y,w,h,()=>dismissCue())
 if(info.age>1.1&&!learned.has(k))recordLesson(k)
 if(info.age>9){lessonCue=null;return}
 // Give the striker and projected flight line priority over drawings.
 if(key==='lie'){
  const p=screenPos(P.ball)
  if(p.x>x-46&&p.x<x+w+46&&p.y>y-18&&p.y<y+h+126)return
 }
 c.save()
 const bright=reduceIdle.matches?.86:.83+.17*sin(clock*4)
 c.globalAlpha=reduceIdle.matches?1:min(1,info.age*6+.08,(9-info.age)*4)
 c.beginPath();c.roundRect(tx,ty,tw,th,9);brush(5,'#29202f98');brush(2.5,'#ffe389')
 const side=tx+tw/2<W/2?1:-1
 const u=tx+(side>0?tw:0)+side*(reduceIdle.matches?7:bright*10),v=ty+min(th/2,57)
 poly([u,v,u+side*12,v-9,u+side*12,v+9],'#ffed8b');brush(1.7,'#542809')
 if(key==='lie'||key==='putt')ledgerFrame(x,y,w,h,false,false,1)
 else enamel(x,y,w,h,'tide')
 if(strip){
  fieldText(a[0],x+18,y+19,16,151,gold,'left')
  fieldText(a[1],x+184,y+19,16,w-348,cream,'left')
 }else{
  fieldText(a[0],x+15,y+20,18,w-27,gold,'left')
  fieldText(a[1],x+15,y+48,15,w-29,cream,'left',600)
  fieldText(a[2],x+15,y+68,15,w-29,cream,'left',600)
 }
 if(!flight){
  const v=y+h-20
  dismissLabel(x+w-146,v,55,'Skip',()=>dismissCue())
  dismissLabel(x+w-85,v,74,'Tips off',()=>dismissCue(true))
 }
 c.restore()
}
