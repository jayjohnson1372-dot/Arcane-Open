// Standard gamepad order. The Mac wrapper supplies the same state to local pages.
let padEnabled=read('controller',false)===true,padNative=null,padSource='',padLast=null
let padFocused=true,padUsing=false,padCard=-1,padDirty=false,padRepeat=0,padContext=''
const padWalk={x:0,y:0}
function padReset(){
 if(padDirty&&!titleOpen&&!screen&&P)checkpoint()
 padDirty=false
 if(padUsing)mx=my=-999
 padSource='';padLast=null;padUsing=false;padWalk.x=padWalk.y=0;padCard=-1
}
function toggleController(){
 padEnabled=!padEnabled;storeData('controller',padEnabled);syncController()
}
function syncController(){
 padReset();padNative=null
 try{window.webkit?.messageHandlers?.arcanePad?.postMessage(padEnabled)}catch{}
}
window.arcanePadState=(axes,buttons)=>{
 padNative=padEnabled&&axes?{axes,buttons,id:'Mac controller'}:null
}
function controllerPanel(panel){
 const y=panel(970,664,'Controller'),m=W/2
 const status=!padEnabled?'Mouse and keyboard remain available':padSource?'Connected   •   '+padSource:'Pair your controller, then press a button'
 btn(m-166,y+103,332,60,'Controller   •   '+(padEnabled?'On':'Off'),toggleController,padEnabled,24,'K')
 ledgerText(status,m,y+192,19,bookInk,'center',0,700,806)
 rule(m-410,y+221,820)
 for(const [j,rows] of [
  [['Left stick','Aim and power'],['LB / RB','Switch club'],['D-pad  ← →','Select card'],['X / Y','Pin aim / ball'],['LT / RT','Fine control / Swing']],
  [['Right stick','Move glove'],['D-pad','Move in menus'],['A / B','Select / back or undo'],['Start / View','Pause / map'],['Left stick','Walk in the Glade']]
 ].entries()){
  const x=m+(j?28:-419)
  ledgerText(j?'Menus & Glade':'On the course',x+197,y+258,23,'#653515','center',0,800,374)
  for(let i=0;i<rows.length;i++){
   const [key,label]=rows[i],t=y+310+i*45
   box(x,t-17,135,34,'#123f41',7);ledgerText(key,x+67,t,17,'#fff1bf','center',0,700,123)
   ledgerText(label,x+150,t,18,bookInk,'left',0,700,249)
  }
 }
 ledgerText('Press the right stick to lock the wedge. In the Glade, A enters a stop and Y leaves for the next hole.',m,y+545,17,bookInk)
 btn(m-134,y+578,268,54,'Back',closeMenu,false,21)
}
function padKey(key){gameKey({key,preventDefault(){}})}
function padPoint(x,y){
 keyboardCard=null;padUsing=true;mx=clamp(x,2,W-2);my=clamp(y,2,H-2);handRest=null
}
function padNavigate(dx,dy){
 const options=buttons.filter(b=>b.w>5&&b.h>5&&b.w<W*.88&&b.fn&&b.fn!==pullPower)
 const current=options.slice().reverse().find(overButton)
 // The middle offer is below the others. Step across the spread in
 // reading order so horizontal navigation can never skip a payment.
 if(treeHere()?.offers){
  const payments=options.filter(b=>b.contains)
  const i=payments.indexOf(current)
  let target
  if(dx)target=payments[i<0?(dx>0?0:payments.length-1):i+dx]
  else if(dy<0)target=options.find(b=>!b.contains)
  else if(dy>0)target=payments.find(b=>abs(b.x+b.w/2-W/2)<5)||payments[0]
  if(target)return padPoint(target.x+target.w/2,target.y+target.h/2)
  if(current)return
 }
 let best,score=Infinity
 for(const b of options){
  if(current===b)continue
  const x=b.x+b.w/2,y=b.y+b.h/2
  if(x<0||x>W||y<0||y>H)continue
  let d=hypot(x-W/2,y-H*.55)
  if(current){
   const u=x-current.x-current.w/2,v=y-current.y-current.h/2
   const advance=u*dx+v*dy,lateral=abs(u*dy-v*dx)
   if(advance<4)continue
   d=advance+lateral*2.6+lateral*lateral/advance
  }
  if(d<score){score=d;best={x,y}}
 }
 if(best)padPoint(best.x,best.y)
}
function padAccept(glade,shop){
 unlock()
 const b=buttons.slice().reverse().find(overButton)
 if(b){if(b.fn!==pullPower&&b.fn!==sampleMeter){buttons=[];b.fn()}return}
 if(glade||shop||screen==='confirmCast'||screen==='tutorial')padKey('enter')
 else if(screen)padNavigate(0,1)
}
function pollPad(dt){
 padWalk.x=padWalk.y=0
 if(!padEnabled||!padFocused)return
 let pad=padNative
 try{if(!pad&&typeof navigator!=='undefined')pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false)}catch{}
 if(!pad){if(padSource)padReset();return}
 const source=pad.id||'Gamepad',now=Array.from(pad.buttons,b=>typeof b==='object'?!!b?.pressed:Number(b)>.5)
 const prev=padLast;padLast=now
 if(!prev||source!==padSource){padSource=source;return}
 const press=i=>now[i]&&!prev[i]
 if(cardGrip||down||powerPointer!==null)return
 if(highlight){if(press(0)||press(1))finishHighlight();return}
 if(travel){if(press(0))travel.skip=true;return}
 if(witchActive()){if(press(0)||press(1))leaveWitch();return}
 if(!titleOpen&&(journey||flight||isRival())){
  if(press(0)&&!flight)padKey(' ')
  return
 }
 const glade=screen==='reward'&&P.marketTab<0,playable=!titleOpen&&!screen
 const shop=screen==='reward'&&P.marketTab===1
 const context=screen+'/'+Number(overview)+'/'+(screen==='reward'?P.marketTab:'')+'/'+page
 if(padContext!==context){
  padContext=context;padCard=-1;if(padUsing)mx=my=-999
 }
 const axis=i=>{
  const v=pad.axes[i]||0
  return Math.sign(v)*clamp((abs(v)-.18)/.82,0,1)**1.6
 }
 let x=axis(0),y=axis(1)
 const rx=axis(2),ry=axis(3)
 // Ignore a slight tilt on the secondary axis. An intentional
 // diagonal still adjusts direction and power together.
 if(playable&&!scouting){
  if(abs(x)<abs(y)*.115)x=0
  else if(abs(y)<abs(x)*.115)y=0
 }
 const walking=glade
 const px=rx||(!walking&&!playable?x:0),py=ry||(!walking&&!playable?y:0)
 if(px||py){
  padCard=-1
  padPoint((mx<0?W/2:mx)+px*dt*1060,(my<0?H/2:my)+py*dt*1060)
 }
 if(walking&&(x||y)){
  padWalk.x=x;padWalk.y=y;padUsing=true;mx=my=-999
 }
 if(playable&&!scouting&&(x||y)){
  // A held left trigger slows both axes without changing the aim or
  // power on its own. The right trigger stays edge-triggered.
  clearCardFocus()
  const adjust=dt*(now[6]?.23:1)
  if(x){
   const st=stats(),v=atan2(st.a.y,st.a.x)+x*adjust*1.45
   const d=P.pointAim?dist(P.ball,P.aim):st.short?st.travel:dist(P.ball,pin)
   P.aim={x:P.ball.x+cos(v)*d,y:P.ball.y+sin(v)*d};P.full=false;P.approach=false
  }
  if(y)setEffort((P.effort??1)-y*adjust*.61)
  if(x){touchAim();updateView()}
  padDirty=true
 }else if(padDirty){padDirty=false;if(playable)checkpoint()}
 if(inStudio()){
  const e={pointerId:null,shiftKey:now[6]}
  if(studio.drag?.id===null){
   if(press(1))placeUp({...e,type:'pointercancel'})
   else if(now[0])placeMove(e)
   else placeUp(e)
   return
  }
  if(press(0)&&studio.nameField){finishName();return}
  if(press(0)&&!buttons.some(overButton)&&!studio.nameField){placeDown(e);return}
  if(press(4)||press(5)){designerZoom(press(4)?1/1.25:1.25);return}
 }
 if(press(9)){if(playable||screen==='menu'||screen==='controller')padKey('escape');return}
 if(press(1)){if(playable&&padCard>=0){clearCardFocus();return}padCard=-1;if(glade)stopWalk();else if(screen!=='title')padKey(playable&&!scouting&&!overview&&!measuring?'z':'escape');return}
 if(press(0)){
  if(playable&&!overview&&padCard>=0&&padCard<P.hand.length){
   const i=padCard;padCard=-1;mx=my=-999;offerPlay(i)
  }else padAccept(glade,shop)
  return
 }
 if(glade&&press(3)){departMarket();return}
 if(press(8)&&(screen==='nextMap'||screen==='reward'||screen==='tally')){padKey('m');return}
 const dx=Number(!!now[15])-Number(!!now[14]),dy=Number(!!now[13])-Number(!!now[12])
 const edge=[12,13,14,15].some(press)
 if((dx||dy)&&(edge||clock>=padRepeat)){
  padRepeat=clock+(edge?.38:.15)
  if(playable&&!overview&&dx&&P.hand.length){
   const {places,w,h}=handLayout(),n=places.length
   padCard=padCard<0?(dx>0?0:n-1):(padCard+dx+n)%n
   const spot=places[padCard];padPoint(spot.x+w*.28,spot.y+h*.63)
  }else if(playable&&!overview)padKey(dy<0?'arrowup':'arrowdown')
  else padNavigate(dx,dy)
 }
 if(playable){
  for(const [i,k] of [[4,'q'],[5,'e'],[2,'r'],[11,'f'],[3,'v'],[8,'m'],[7,' ']])if(press(i)){unlock();padKey(k);return}
 }
}

