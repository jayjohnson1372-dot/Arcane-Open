let aimPointer=null
function pointer(e){
 keyboardCard=null
 padUsing=false;padCard=-1;rangePointer=!!e.shiftKey&&!screen&&!flight&&!journey
 let a=window.innerWidth,b=window.innerHeight
 mx=W*(rotated?e.clientY/b:e.clientX/a);my=H*(rotated?1-e.clientX/a:e.clientY/b)
}
function unlock(){
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume();warmFieldSounds()}catch{}
}
canvas.addEventListener('pointermove',e=>{
 if(highlight||witchActive())return
 if(cardGrip){if(e.pointerId===cardGrip.pointer){pointer(e);movePrintGrip()}return}
 if((powerPointer!==null&&e.pointerId!==powerPointer)||(down&&(e.isPrimary===false||aimPointer!==null&&e.pointerId!==aimPointer)))return
 pointer(e)
 if(inStudio()){placeMove(e);return}
 if(down&&powerPointer!==null&&screen==='tutorial'&&page===1){sampleMeter();return}
 if(!down||isRival()||screen||flight||journey)return
 if(powerPointer!==null)pullPower()
 else if(my<(overview?H-65:handTop())){
  // Keep a drag passing over the golfer from snapping through 180°.
  const p=worldPos(mx,my)
  if(rangeDrag||dist(p,P.ball)*sx>=13)pointOnCourse(p,rangeDrag)
 }
})
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();if(cardGrip||waitingForArt())return;if(highlight){finishHighlight();return}if(passage){
  if(e.button>0||!e.isPrimary)return
  pointer(e)
  const visible=hypot(mx-passage.x,my-passage.y)<passage.shown-3
  passage=null
  if(!visible)return
 }
 if(travel){travel.skip=true;return}if(witchActive()){if(e.isPrimary&&!e.button){unlock();leaveWitch()}return}if(journey?.mode==='pair'){speedUp=true;return}if(isRival()){pointer(e);if(e.isPrimary&&!e.button&&hit(W-221,31,186,61))toggleRivalSpeed();return}if(journey){speedUp=true;return}if(flight||down||e.button>0||!e.isPrimary)return;unlock();pointer(e)
 if(!screen&&repeatPrintTap(e))return
 if(inStudio()){
  if(studio.drag)return
  if(studio.nameField){finishName();return}
  const active=buttons.slice().reverse().find(overButton)
  if(!active){placeDown(e);return}
 }
 let b=buttons.slice().reverse().find(overButton)
 if(screen==='title'&&b?.menuKey){
  titlePress={id:e.pointerId,key:b.menuKey}
  canvas.setPointerCapture(e.pointerId);return
 }
 if(b?.fn?.heldPrint&&!screen&&!journey&&!flight&&!overview){graspPrint(b.fn.heldPrint,e);return}
 if(b?.fn===pullPower||b?.fn===sampleMeter){
  resetSlider();powerPointer=e.pointerId;down=true;canvas.setPointerCapture(e.pointerId)
  b.fn();return
 }
 if(b){tone(440,.055,0,'sine',.025);buttons=[];b.fn();return}
 if(screen=='reward'&&P.marketTab<0){marketClick();return}
 if(!screen&&my<(overview?H-65:handTop())){
  if(tapCup(mx,my)){buttons=[];return}
  down=true;aimPointer=e.pointerId;camGoal={...cam};rangeDrag=measuring||rangePointer
  pointOnCourse(worldPos(mx,my),rangeDrag);canvas.setPointerCapture(e.pointerId)
 }
})
function release(e){
 if(titlePress&&titlePress.id===e.pointerId){
  const key=titlePress.key;titlePress=null
  if(screen==='title'&&e.type==='pointerup'){
   pointer(e)
   const b=buttons.find(v=>v.menuKey===key&&overButton(v))
   if(b){buttons=[];tone(440,.055,0,'sine',.025);b.fn()}
   if(e.pointerType==='touch')mx=my=-999
  }
  return
 }
 if(cardGrip){releasePrint(e);return}
 if(inStudio()){placeUp(e);return}
 if(e.isPrimary===false)return
 if(powerPointer!==null){
  if(powerPointer!==e.pointerId)return
  if(screen==='tutorial'){
   if(e.type==='pointerup'){pointer(e);sampleMeter();weighGrip(0,true)}
   down=false;resetSlider();return
  }
  if(e.type==='pointerup'&&!flight&&!journey&&!screen){pointer(e);pullPower();weighGrip(0,true)}
  if(e.type==='pointercancel'&&sliderDrag&&!screen&&!flight){
   P.approach=sliderDrag.locked;setEffort(sliderDrag.initial);updateView()
  }
  // Release a power drag without recentering or leaving the scouting view.
  down=false;resetSlider()
  if(!screen&&!flight&&!journey)checkpoint()
 }
 if(down){
  if(aimPointer!==null&&aimPointer!==e.pointerId)return
  aimPointer=null
  if(rangeDrag)endRuler()
  down=false
  // Freeze the camera during a drag, then frame the whole carry.
  if(scouting)returnView()
  else if(!screen&&!flight&&!journey){updateView();settleAim(false)}
  checkpoint()
 }
 if(e.pointerType=='touch')mx=my=-999
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
canvas.addEventListener('pointerleave',()=>{if(!cardGrip&&!down&&!padUsing&&!keyboardCard){mx=my=-999;handCheck=null;hoverCard=-1}})
canvas.addEventListener('lostpointercapture',e=>{
 if(titlePress?.id===e.pointerId)titlePress=null
 if(cardGrip?.pointer===e.pointerId)dropGrip()
 // Normal release clears ownership before the browser reports lost capture.
 // A system gesture or a window switch may skip pointerup completely.
 if(down&&(powerPointer===e.pointerId||aimPointer===e.pointerId))
  release({type:'pointercancel',pointerId:e.pointerId,pointerType:e.pointerType})
})
canvas.addEventListener('wheel',e=>{
 if(cardGrip){e.preventDefault();return}
 if(inStudio()){pointer(e);e.preventDefault();designerZoom(Math.exp(clamp(-e.deltaY*.002,-.33,.33)),true);return}
 if(highlight||down||isRival()||travel||witchActive()||screen||flight||journey||e.ctrlKey)return
 e.preventDefault()
 const unit=(e.deltaMode==1?29:e.deltaMode==2?350:1)*1.32
 let dx=e.deltaX||0,dy=e.deltaY||0
 if(e.shiftKey&&!dx){dx=dy;dy=0}
 if(rotated)[dx,dy]=[dy,-dx]
 scrollHole(clamp(dy*unit,-400,400),clamp(dx*unit,-400,400))
},{passive:false})
window.addEventListener('resize',resize)
window.addEventListener('keydown',gameKey)
function gameKey(e){
 if(cardGrip){if(e.key==='Escape')dropGrip();e.preventDefault();return}
 if(waitingForArt()&&e.key!=='Escape')return
 if(inStudio()&&!travel)return designerKey(e)
 if(e.metaKey||e.ctrlKey||e.altKey||flight&&!isRival()||powerPointer!==null||down)return
 let k=e.key.toLowerCase()
 if(highlight){e.preventDefault();if(!e.repeat&&[' ','enter','escape'].includes(k))finishHighlight();return}
 if(travel){e.preventDefault();if(!e.repeat&&[' ','enter','escape'].includes(k))travel.skip=true;return}
 if(witchActive()){e.preventDefault();if(!e.repeat&&[' ','enter','escape'].includes(k))leaveWitch();return}
 if(screen==='title'&&k==='e'&&!e.repeat){startDesigner();return}
 if(map?.authored&&!titleOpen&&!journey){
  if(k==='p'&&(!screen||screen==='menu')){returnToDraft();return}
  if(k==='c'&&!['lock','recall'].includes(screen))return
  if(screen==='practiceDone'&&(k==='enter'||k==='escape')){
   if(k==='enter'&&!isLastHole())tryHole(layoutIndex()+1);else returnToDraft();return
  }
 }
 if(screen==='hall'){e.preventDefault();if(!e.repeat||k.startsWith('arrow'))hallKey(k);return}
 if(k==='j'&&!e.repeat&&['title','menu'].includes(screen)){openHall();return}
 if(screen==='circuit'){e.preventDefault();if(!e.repeat)circuitKey(k);return}
 if(!e.repeat&&k==='k'&&(screen==='title'||screen==='menu')){openMenu('controller');return}
 if(screen==='controller'){
  if(!e.repeat){
   if(k==='escape')closeMenu()
   if(k==='k'||k===' '||k==='enter')toggleController()
  }
  e.preventDefault();return
 }
 if(screen==='trials'){
  e.preventDefault()
  if(!e.repeat||k.startsWith('arrow'))trialsKey(k)
  return
 }
 if(k==='c'&&(screen==='title'||!titleOpen&&S?.practice&&!journey&&['','practiceDone','menu'].includes(screen))){
  e.preventDefault()
  if(!e.repeat)visitTrials()
  return
 }
 if(screen==='confirmCast'){
  if(!e.repeat){
   if(k==='escape')closeMenu()
   if(k==='enter'||k===' ')acceptPlay()
  }
  e.preventDefault();return
 }
 if(screen==='nextMap'){
  e.preventDefault()
  if(!e.repeat)nextMapKey(k)
  return
 }
 if((screen==='reward'&&P.marketTab!==5||screen==='tally')&&k==='m'&&!trade){
  e.preventDefault()
  if(!e.repeat)scoutTee()
  return
 }
 if(screen==='deck'){
  if(!e.repeat||k.startsWith('arrow'))libraryKey(k)
  e.preventDefault();return
 }
 if(screen==='workshop'){if(!e.repeat||k.startsWith('arrow'))workKey(k);e.preventDefault();return}
 if(screen==='sets'){
  if(!e.repeat&&['s','escape','enter',' '].includes(k))closeMenu()
  e.preventDefault();return
 }
 if(screen==='settings'){
  if(!e.repeat&&['arrowright','arrowleft'].includes(k))settingsPage=(settingsPage+(k==='arrowright'?1:3))%4
  if(!e.repeat&&/^[1-4]$/.test(k))settingsPage=Number(k)-1
  if(!e.repeat&&['escape','enter','o'].includes(k))closeMenu()
  if(!e.repeat&&k==='k')openMenu('controller')
  e.preventDefault();return
 }
 if(k==='o'&&!e.repeat&&['title','menu'].includes(screen)){e.preventDefault();openMenu('settings');return}
 if(screen==='review'){
  e.preventDefault()
  if(!e.repeat||['arrowleft','arrowright',',','.'].includes(k))reviewKeys(k)
  return
 }
 if(k==='y'&&!e.repeat&&!journey&&!titleOpen&&['','score','menu','tally','practiceDone'].includes(screen)&&hasReview()){
  e.preventDefault();reviewShot();return
 }
 if(screen==='gallery'){
  e.preventDefault()
  if(!e.repeat||k===','||k==='.')galleryKey(k)
  return
 }
 if(k==='a'&&['title','menu','newcomers','golfer'].includes(screen)){
  if(!e.repeat&&!journey)visitGallery()
  e.preventDefault();return
 }
 if(screen==='newcomers'){
  e.preventDefault()
  if(!e.repeat&&['escape','g','enter',' '].includes(k))closeMenu()
  return
 }
 if(screen==='menu'&&k==='g'){if(!e.repeat)openMenu('newcomers');e.preventDefault();return}
 if(screen==='tutorial'){
  e.preventDefault()
  if(e.repeat)return
  if(page===1&&['-','+','='].includes(k))lessonPower=clamp(lessonPower+(k==='-'?-.1:.1),0,1)
  else if(page===2&&k==='1')lessonHop=!lessonHop
  else if(k==='escape'||k==='t')closeMenu()
  else if(k===' '||k==='enter'||k==='arrowright')lessonStep()
  else if(k==='arrowleft')lessonStep(-1)
  return
 }
 if(k==='t'&&!journey&&!isRival()&&(!screen||screen==='title'||screen==='menu')){
  if(!e.repeat)openMenu('tutorial')
  e.preventDefault();return
 }
 if(titleOpen){if(!e.repeat){unlock();titleKey(k)}e.preventDefault();return}
 if(journey?.mode==='pair'){if(k===' '||k==='enter'){e.preventDefault();speedUp=true}return}
 if(isRival()){if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)toggleRivalSpeed()}return}
 if(screen==='tally'){
  e.preventDefault()
  if(e.repeat)return
  if(/^[1-3]$/.test(k))advanceFromCard(P.offer.ids[+k-1])
  else if(k==='d')openMenu('deck')
  else if(k==='s'||k==='escape')advanceFromCard()
  else if(k==='enter'||k===' '){
   const action=buttons.slice().reverse().find(overButton)
   if(action){buttons=[];action.fn()}
  }
  return
 }
 if(journey){if(k==' '||k=='enter'){e.preventDefault();speedUp=true}return}
 if(screen=='encyclopedia'&&e.repeat&&!k.startsWith('arrow'))return
 if(screen=='encyclopedia'&&bookKey(k)){e.preventDefault();return}
 if(k=='i'&&(!screen||screen=='menu'||screen=='reward'&&P.marketTab<0)){if(!e.repeat)openBook();return}
 if(screen==='reward'&&P.marketTab===5){
  e.preventDefault()
  if(!e.repeat||k.startsWith('arrow'))treeKey(k)
  return
 }
 if(screen==='reward'&&P.marketTab===3){
  e.preventDefault()
  if(!e.repeat||k.startsWith('arrow'))wishKey(k)
  return
 }
 if(screen==='reward'&&P.marketTab===4&&(k==='enter'||k===' ')){
  e.preventDefault()
  if(!e.repeat){if(S.challenge){leaveStall();departMarket()}else placeChallenge()}
  return
 }
 if(screen=='reward'&&P.marketTab===1){
  if(e.repeat&&!k.startsWith('arrow'))return
  if(shopKey(k)){e.preventDefault();return}
 }
 if(screen=='reward'&&P.marketTab<0){
 if(bazaar?.crossing)return
 if(k==='escape'){stopWalk();return}
 if(['a','w','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){moveKeys.add(k);e.preventDefault();return}
 if(e.repeat)return
 if(['e',' ','enter'].includes(k)){e.preventDefault();let ob=marketNear();if(ob)visit(ob.id);else if(!bazaar.crossing&&atExit())departMarket();return}
 if(/^[1-6]$/.test(k)){quickVisit(+k-1);return}
 if(k=='n'){departMarket();return}
 }
 if(choosePreviewKey(e,k))return
 if(!screen&&!scouting&&['-','_','=','+'].includes(k)){
  e.preventDefault()
  keyboardAim(e)
  setEffort((P.effort??1)+('-_'.includes(k)?-1:1)*(e.shiftKey?.005:.025))
  checkpoint();return
 }
 if(e.repeat&&!k.startsWith('arrow'))return
 unlock()
 if(k=='p'&&(!screen||screen=='menu')){openMenu('atlas');return}
 if(!screen&&k==='x'){toggleRuler();e.preventDefault();return}
 if(k==='escape'){if(!screen&&measuring)return clearRuler();if(!screen&&(scouting||overview))return returnView();screen?closeMenu():openMenu('menu');return}
 if(['new','golfer'].includes(screen)){e.preventDefault();titleKey(k);return}
 if(screen==='exchange'){
  e.preventDefault()
  if(k==='enter')confirmExchange()
  else if(k==='z')closeMenu()
  else if(k==='a')changeExchangeAll()
  else if(k==='arrowleft')page=max(0,page-1)
  else if(k==='arrowright')page=min(ceil(P.hand.length/6)-1,page+1)
  else if(/^[1-6]$/.test(k))toggleExchange(page*6+Number(k)-1)
  return
 }
 if(screen==='equipment'&&bagKey(k)){e.preventDefault();return}
 if(screen==='atlas'){practiceKey(k);return}
 if(screen==='routes'&&['1','2'].includes(k)){const line=routeChoices()[+k-1];if(line)takeLine(line);return}
 if(screen){if(screen=='pick'&&choices[+k-1])settle(choices[+k-1]);return}
 if(k==' '||k=='enter'){e.preventDefault();if(!e.repeat)swing()}
 else if(k=='q'||k=='e')changeClub(P.club+(k=='e'?1:-1))
 else if(k=='z')revert()
 else if(k=='m')toggleMap()
 else if(k=='l')openMenu('routes')
 else if(k=='d')openMenu('deck')
 else if(k=='b')bagOpen()
 else if(k==='v'){e.preventDefault();swapBall(e.shiftKey?-1:1)}
 else if(k=='['||k==']')switchVariant(k==='['?-1:1)
 else if(k=='pageup'||k=='pagedown'){e.preventDefault();scrollHole(k=='pageup'?-275:275)}
 else if(k=='home'){e.preventDefault();returnView()}
 else if(k=='h'||k=='?')openMenu('help')
 else if(k=='r'){aim(pin);scouting=false;updateView();settleAim();checkpoint()}
 else if(k=='f')toggleApproach()
 else if(!overview&&+k>=1&&+k<=8)offerPlay(+k-1)
 else if(k.startsWith('arrow')){
 e.preventDefault()
 if(k=='arrowup'||k=='arrowdown'){scrollHole(k=='arrowup'?-142:142);return}
 if(scouting){scrollHole(0,k==='arrowleft'?-142:142);return}
 keyboardAim(e)
 let a=stats().a,v=atan2(a.y,a.x)+(k=='arrowright'?1:-1)*(e.shiftKey?.002:.01745)
 let d=P.pointAim?dist(P.ball,P.aim):stats().short?stats().travel:dist(P.ball,pin);P.aim={x:P.ball.x+cos(v)*d,y:P.ball.y+sin(v)*d};P.full=false;P.approach=false;scouting=false;touchAim();updateView();checkpoint()
 }
}

window.addEventListener('focus',()=>{padFocused=true;padReset()})
window.addEventListener('keyup',e=>{if(keyAim&&keyAim.code===(e.code||e.key))keyAim=null;if(e.key==='Shift')rangePointer=false;moveKeys.delete(e.key.toLowerCase())})
window.addEventListener('blur',()=>{
 if(down&&powerPointer!==null)release({type:'pointercancel',pointerId:powerPointer})
 aimPointer=null;titlePress=null;rangePointer=false
 dropGrip();if(inStudio())placeUp();clearCardFocus();mx=my=-999
 flushRun();padFocused=false;padReset();moveKeys.clear();clearRuler();resetSlider();keyAim=null;down=false
})
