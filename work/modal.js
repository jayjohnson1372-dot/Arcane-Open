let origin='',returnStack=[]
function openMenu(k){if(flight)return;clearRuler()
 if(k==='deck'){libraryTab=0;libraryLens='';libraryIndex=0}
 if(k==='tutorial'){lessonPower=.82;lessonHop=false;down=false}
 if(k==='routes'){planClub=P.club;lineOdds.clear()}returnStack.push(screen);screen=k;page=k==='atlas'?(titleOpen||map?.authored?courseOrder[0]:courseId(layoutIndex())):0;tone(420)}
function closeMenu(){if(screen==='confirmCast')pendingCast=null
 if(screen=='reward'&&P.marketTab>=0){leaveStall();return}if(['reward','end','tally','pick','practiceDone'].includes(screen))return
 if(cardDialogs.includes(screen)){screen='';revert();return}
 screen=returnStack.pop()||'';page=screen==='tutorial'?lessonBookmark:0;tipUntil=0
}
let chosenNine=null
function startingNine(){return availableNine(chosenNine)?chosenNine:courseOrder[0]}
function newRun(){
 if(flight||journey||travel||screen==='new')return
 // A ninth-hole receipt is valid even if the player quit on the tally
 // before a previous version managed to write its archive.
 const latest=loadArchive()
 if(latest.tourCleared>career.tourCleared)career=latest
 const earned=savedCuts(titleOpen?titleSave?.S:S)
 if(earned>career.tourCleared){
  career.tourCleared=earned
  if(storeData('archive',career))storeData('archive.bak',career)
 }
 chosenNine=courseOrder[0]
 pickHeroes=[0,1]
 openMenu('new')
}
function chooseNine(nine){
 if(screen!=='new'||!availableNine(nine)||nine===chosenNine)return
 chosenNine=nine;tone(505)
}
function courseKey(k){
 if(k==='enter'||k===' ')pickGolfer(false)
 else if(/^[1-4]$/.test(k))chooseNine(courseOrder[+k-1])
 else if(['arrowleft','arrowright','a','d'].includes(k)){
  const i=courseOrder.indexOf(startingNine())
  chooseNine(courseOrder[i+(k==='arrowleft'||k==='a'?-1:1)])
 }
}
function cutSeal(x,y){
 ring(x,y,13,13,'#612d13','#f7bb3a',2.4)
 ring(x,y,10,10,'#fff1a2','#184536',1.4)
 c.save();c.lineJoin='round';c.lineCap='round'
 c.beginPath();c.moveTo(x-5,y);c.lineTo(x-1,y+4);c.lineTo(x+6,y-5);brush(3.3,'#ffda55')
 c.restore()
}
function runPreview(panel){
 const id=startingNine(),m=W/2,y=panel(1140,800,'Solo campaign')
 const cy=y+174
 ledgerText(career.tourCleared?'Choose your starting course. Each new run starts with a fresh bag.':'Tie or beat the cut to unlock the next difficulty for future runs.',m,y+101,21,bookInk,'center',0,700,950)
 for(const [i,nine] of courseOrder.entries()){
  const x=m+(i-1.5)*260,open=availableNine(nine),chosen=nine===id
  const hot=open&&zone(x-124,cy-48,248,96,()=>chooseNine(nine))
  const ink=chosen?bookTeal:open?bookInk:'#754b34'
  paperTray(x-124,cy-48,248,96,hot,chosen)
  c.save();c.imageSmoothingEnabled=true
  if(!open)c.globalAlpha=.54
  c.drawImage(sealFor([4,16,18,27][nine]),x-114,cy-35,70,70)
  c.restore()
  if(i<career.tourCleared)cutSeal(x-54,cy+23)
  const cx=x+34
  ledgerText(difficulty(nine).toUpperCase(),cx,cy-26,14,ink,'center',0,800,146)
  paperHeading(courses[nine],cx,cy-3,21,151,'center',ink)
  box(cx-63,cy+13,126,25,chosen?'#104d40':open?'#67351f':'#856147',7)
  if(open){dia(cx-51,cy+25,3,'#f8bc57');dia(cx+51,cy+25,3,'#f8bc57')}
  ledgerText(open?'Cut  '+cutText(cutByCourse[nine]):'Locked',cx,cy+25,16,'#fff0bd','center',0,800,95)
 }
 rule(m-497,y+237,994)
 paperHeading('Start at   •   '+courses[id],m-499,y+267,24,385,'left')
 ledgerText('Par '+roundPar(id)+'    •    '+roundYards(id).toLocaleString('en-US')+' yd    •    '+cutTotal(id)+' strokes or fewer',m+499,y+267,18,bookTeal,'right',0,700,559)
 const focus=courseStrip(m,y+300,id,false)
 if(focus)paperHeading(focus.name+'    •    Par '+focus.par+'    •    '+holeCharacter(focus),m,y+599,21,918,'center',bookTeal)
 else ledgerText('Your score resets each round. Keep your deck, gold, equipment and relics.',m,y+599,19,bookTeal,'center',0,700,1000)
 btn(m+239,y+643,243,58,'Play modes',()=>otherModes(),false,20)
 btn(m-181,y+638,362,68,'Choose golfer',()=>pickGolfer(false),true,24,'Enter')
 const saved=titleOpen?titleSave?.S:!!S
 ledgerText(saved?'Teeing off starts a new run and replaces your current save.':'You can pause and continue your run at any time.',m,y+742,16,'#6d4129','center',0,600,956)
}
// Match each course to one of its illustrated hole seals.
function courseTabs(mid,y,active,select,list=courseOrder){
 const w=list.length>5?196:244,h=76,gap=12
 for(const [slot,id] of list.entries()){
  const x=mid+(slot-(list.length-1)/2)*(w+gap)-w/2,cx=x+w/2+27,chosen=id===active
  const hot=btn(x,y,w,h,'',()=>select(id),chosen),top=y-(hot?2:0)
  if(chosen){
   box(x+4,top+4,w-8,h-9,grad(x,top,x,top+h,['#317664','#105341','#0b332e']),6);brush(2,'#ffdb71')
   ln(x+12,top+7,x+w-12,top+7,'#7eb98e',1)
   dia(x+w/2,top+h-4,10,'#50200d');dia(x+w/2,top+h-4,7,'#ffda78')
   dia(x+w/2,top+h-4,4,'#11867b')
  }
  c.save();c.imageSmoothingEnabled=true
  c.drawImage(sealFor([4,16,18,27,36,45,54,65,74][id]),x+10,top+10,56,56)
  c.restore()
  signText(difficulty(id).toUpperCase(),cx,top+23,13,w-79,'#ffe18a',chosen?'#082927':'#481a0a')
  brassType(courses[id],cx,top+48,22,w-74)
 }
}
function guideSeal(x,y,r,art){
 c.save()
 ring(x,y+1,r,r,'#613016','#f7bb4d',2)
 ring(x,y,r-4,r-4,'#ffe8a1',grad(x,y-r,x,y+r,['#0d4140','#257169','#182938']),2)
 c.imageSmoothingEnabled=true
 if(['flag','broad','castle'].includes(art))itemArt(art,x,y,r*1.55)
 else icon(art,x,y,r*1.22)
 c.restore()
}
function modal(){
 onPaper=false
 try{drawMenu()}finally{onPaper=false}
}
function drawMenu(){
 if(screen==='tutorial'){tutorialPanel();return}
 let m=W/2,n=H/2
 function panel(w,h,title,closable=true){
 let x=m-w/2,y=n-h/2
 rect(0,0,W,H,'#171019a8');scrollPanel(x,y,w,h,title)
 if(closable)ico('close',x+w-67,y+20,closeMenu,'',44)

 return y
 }
 if(screen==='editor'){workbench();return}
 if(screen==='score'&&map?.authored){trialResult(panel,false);return}
 if(screen==='hall'){hallPanel(panel);return}
 if(screen==='circuit'){circuitPanel(panel);return}
 if(S?.format&&(screen==='end'||screen==='standings')){circuitResults(panel,screen==='end');return}
 if(screen=='golfer'){chooseGolferPanel(panel);return}
 if(screen==='newcomers'){newcomerPanel(panel);return}
 if(screen==='workshop'){workshopPanel(panel);return}
 if(screen==='sets'){setPanel(panel);return}
 if(screen==='settings'){motionMenu(panel);return}
 if(screen==='confirmCast'){confirmPanel(panel);return}
 if(screen==='review'){reviewPanel(panel);return}
 if(screen==='controller'){controllerPanel(panel);return}
 if(screen==='gallery'){galleryPanel(panel);return}
 if(screen==='nextMap'){nextMapPanel(panel);return}
 if(screen==='trials'){trialsPanel(panel);return}
 if(screen==='routes'){routePanel(panel);return}
 if(screen==='relics'){relicShelf(panel);return}
 if(screen=='terrain'){conditions(panel);return}
 if(screen=='encyclopedia'){showBook(panel);return}
 if(screen=='atlas'){wildAtlas(panel);return}
 if(screen=='practiceDone'){practiceDone(panel);return}
 if(cardDialogs.includes(screen)){cardChoice(panel);return}
 if(screen==='pick'){chooseBallOnCourse();return}
 if(screen=='menu'){
 let y=panel(584,758,'Arcane Open')
 txt((S.practice?'Practice':courseName())+'   •   '+course[0],m,y+117,19,gold)
 const canReview=!!hasReview()
 if(canReview)btn(m+7,y+156,225,62,'Shot replay',reviewShot,false,19,'Y')
 btn(m-232,y+156,canReview?225:464,62,returnStack.at(-1)=='end'?'View results':'Resume',closeMenu,true,23)
 for(let [i,k] of ['Tutorial','Scorecard','Deck & gear','Journal'].entries())btn(m-232+(i%2)*239,y+239+floor(i/2)*71,225,57,k,()=>i===3?openHall():openMenu(['tutorial','score','deck'][i]))
 if(map.authored)btn(m-232,y+387,225,56,'Restart hole',()=>tryHole(layoutIndex()),false,18)
 else btn(m-232,y+387,225,56,'Practice holes',()=>openMenu('atlas'),false,18,'P')
 btn(m+7,y+387,225,56,'Settings',()=>openMenu('settings'),false,18,'Motion, pace, sound and controller')
 if(S.practice){
 btn(m-232,y+462,464,59,practiceExitName(),leavePractice,true,20)
 if(!map.authored)btn(m-232,y+548,464,59,'Woodland card trials',visitTrials,false,20,'C')
 if(groveCard(S.trial))btn(m-232,y+620,464,59,'Restart trial',()=>startTrial(S.trial-groveFirst,heroId()),false,19)
 txt('Your round save is unchanged.',m,y+710,17,fog)
 return
 }
 rule(m-220,y+473,440)
 txt(S.format?eventName().toUpperCase():'SOLO CAMPAIGN',m,y+501,16,gold)
 btn(m-232,y+539,464,59,'New run',newRun,false,21)
 if(S.mode===0)btn(m-232,y+612,464,54,'Relics   •   '+P.relics.length,()=>openMenu('relics'),false,19)
 btn(m-232,y+688,464,45,'Title screen',showTitle,false,17)
 }else if(screen=='new'){
 runPreview(panel)
 }else if(screen=='help'){
 const y=panel(988,776,'Field Guide')
 ;[
 ['Pick a club','Q / E change clubs. [ and ] swap models. V swaps balls. B opens your bag.','Wedge in range? Tap the flag or press F to lock. +'+wedgeLockPercent+'% spread.'],
 ['Read the arc','Drag to aim. Shift-click to mark a spot. Drag the grip to set power. Space swings.','Runes show full power. The odds follow the grip and stop at first contact.'],
 ['Clear a path','Topple removes an obstacle on contact. Hop lets the ball bounce over trouble.','Hit an obstacle? Your next shot passes through it. Look for the aqua outline.'],
 ['Play cards','Use 1–8 or click a card to spend Focus. Z undoes a play. Focus resets each shot.','Hop goes '+hopYards+' yards forward and rises '+hopFeet+' ft. Each Topple ignores one obstacle.'],
 ['Build your deck','In Scramble, click a glowing ball to keep it. Exile lasts one hole.','Pick one of three cards or skip. Your full deck shuffles on every tee.'],
 ['Read the ground','Rough costs 20% distance and adds 20% spread. Sand costs 40% and adds 40%.','Water adds one stroke. Dark green is OB. Re-tee with two penalties.'],
 ['Explore','M shows the full hole. Scroll to scout. Shift-scroll pans sideways. Home returns.','Y replays the last shot. P opens practice. Walk with WASD or click a destination.']
 ].forEach(([a,b,d],i)=>{
 const v=y+107+i*92
 if(i)rect(m-441,v-18,882,1,grad(m-441,0,m+441,0,['#aa692f1c','#94461973','#aa692f1c']))
 guideSeal(m-404,v+25,28,['driver','range','ball','gem','deck','broad','flag'][i])
 paperHeading(a,m-352,v,20,760,'left',bookRed)
 ledgerText(b,m-352,v+27,18,bookInk,'left',0,500,780)
 ledgerText(d,m-352,v+50,17,fog,'left',0,500,780)
 })
 }else if(screen==='score'||screen==='tally'){
  scoreScroll(panel,screen==='tally')
 }else if(screen=='equipment'){
 bagPanel(panel)
 }else if(screen=='deck'){
 deckLibrary(panel)
 }else if(screen=='reward'){
 shop()
 }else if(screen==='standings'||screen==='end'&&onTour()){
 campaignResults(panel,screen==='end')
 }else if(screen=='end'){
 let duel=S.mode===4,vs=S.mode==3||duel,d=vs?S.players[0].score-S.players[1].score:0
 let y=panel(690,605,duel?d<0?'You win':d>0?golfers[S.heroes[1]][0]+' wins':'Match tied':S.failed?'Round complete':vs?d?'Player '+(d<0?1:2)+' wins':'A tie':'Campaign won',false)
 txt(course[0]+'   •   '+(P.holed?result(P.strokes-par):'Picked up'),m,y+122,21,gold)
 if(P.bountyResult)txt(P.bountyResult,m,y+155,17,aqua)
 txt(vs?signed(S.players[0].score)+'   /   '+signed(S.players[1].score):signed(P.score),m,y+220,62,pale,'center',1)
 txt(duel?'You   /   '+golfers[S.heroes[1]][0]:vs?'Player 1   /   Player 2':P.scores.length+' holes    •    '+('Par '+roundPar()),m,y+288,20,fog)
 btn(m-232,y+338,225,60,'Scorecard',()=>openMenu('score'))
 btn(m+7,y+338,225,60,'Local records',()=>openMenu('records'))
 btn(m-232,y+425,464,67,'New run',newRun,true,23)
 btn(m-232,y+514,464,55,'Title screen',showTitle)
 }else if(screen=='records'){
 let y=panel(760,649,'Local records')
 let rows=read('scores',[]).filter(r=>r.nine===S.nine&&r.mode==S.mode&&!r.format&&r.holes===roundOrder().length).sort((a,b)=>b.holes-a.holes||a.score-b.score).slice(0,9)
 txt(courseName()+'   •   '+modeName(S.mode)+'   •   '+roundOrder().length+' holes   •   '+'On this device',m,y+125,19,gold)
 if(!rows.length)txt('Finish a run to record a score.',m,y+302,21,fog)
 rows.forEach((r,i)=>{let u=y+180+i*48;txt(i+1,m-303,u,19,gold);txt(r.date,m-181,u,19);txt(r.holes+' holes',m-12,u,18,fog);txt(S.mode==3?'Player '+r.player:S.mode===4?(r.tied?'Tied':r.failed?'Lost':'Won'):r.cut!=null?(r.failed?'Missed cut':'Made cut'):'Finished',m+141,u,18,fog);txt(signed(r.score),m+298,u,21,gold)})
 }
}

function finishChoice(){
 screen='';page=0;updateView();checkpoint()
}
function exchangePanel(panel){
 const m=W/2,y=panel(1160,593,'Discard and draw'),n=P.exchange.length
 const choices=P.hand.filter(ordinaryCard),count=choices.length,pages=ceil(count/6)
 const cards=choices.slice(page*6,page*6+6)
 ledgerText('Select cards to discard. Draw one for each card you choose.',m,y+117,21,oakInk)
 const start=m-(cards.length*181-15)/2,top=y+166
 cards.forEach((card,j)=>{
  const i=P.hand.indexOf(card),x=start+j*181,selected=P.exchange.includes(i)
  const hot=zone(x,top-11,166,281,()=>toggleExchange(i))
  const v=top-(selected?10:hot?6:0)
  if(selected){
   box(x-5,v-5,176,244,'#143f42',11);brush(2,'#fff8c4')
   box(x-2,v-2,170,238,'#60ddd1',10)
  }
  cardDraw(card,x,v,166,233,hot)
  const caption=selected?'Discard':'Keep'
  if(selected){
   box(x+17,top+241,132,30,'#124949',8)
   dia(x+37,top+256,5,'#ffdb67')
   ledgerText(caption,x+90,top+256,17,'#fff5d4')
  }else ledgerText(caption,x+83,top+256,17,oakInk)
 })
 if(pages>1){
  if(page)ico('left',m-484,y+486,()=>page--,'Previous',48)
  if(page+1<pages)ico('right',m+436,y+486,()=>page++,'Next',48)
  ledgerText((page+1)+' / '+pages,m,y+458,16,rustInk)
 }
 btn(m-365,y+482,195,58,'Undo Recall',closeMenu,false,19)
 btn(m-155,y+482,222,58,n===count?'Clear selection':'Select all',changeExchangeAll,false,19)
 btn(m+82,y+482,283,58,n?'Draw '+n+(n===1?' card':' cards'):'Keep hand',confirmExchange,true,21)
}
function cardChoice(panel){
 if(screen==='exchange')return exchangePanel(panel)
 const m=W/2
 const [title,hint]={
  lock:['Lock In','Choose a card to put on top of the draw pile.'],
  forget:[spells[19][0],spells[19][2]],
  recall:['Reclaim','Return one discard to your hand.']
 }[screen]
 const y=panel(1160,550,title)
 txt(hint,m,y+128,20)
 const pile=screen==='lock'?P.hand:P.discard
 const list=pile.filter(ordinaryCard)
 const cards=list.slice(page*6,page*6+6)
 cards.forEach((card,j)=>{
  const x=m-cards.length*90+j*180+6,v=y+178
  const hot=zone(x,v,168,235,()=>{
   if(screen==='forget')forgetDiscard(card)
   else{
    pile.splice(pile.indexOf(card),1)
    delete card.discount
    if(screen==='lock')P.draw.unshift(card)
    if(screen==='recall')takeCard(card)
   }
   finishChoice()
  })
  cardDraw(card,x,v-(hot?8:0),168,235,hot)
 })
 if(page)ico('left',m-210,y+449,()=>page--,'Previous',45)
 if((page+1)*6<list.length)ico('right',m+165,y+449,()=>page++,'Next',45)
 btn(m-132,y+447,264,53,'Undo card',closeMenu,false,18)
}

// A practice illustration can be adjusted without changing the real
// player's hand, aim, score, saved round or random sequence.
let lessonPower=.82,lessonHop=false,lessonBookmark=0
const lessons=[
 ['Find the flag',
  'Tie or beat the cut on each nine. Choose a club, click to aim and press Space to swing.',
  'Runes show a full swing. Gold marks sand. Water is blue. Putts are automatic.',
  'Driver for distance, iron for control, wedge for the flag.'],
 ['Take a little off',
  'Pull the brass grip down for a shorter shot or up for more power.',
  'The ring stays at full power. The odds follow the grip. Judge the carry yourself.',
  'Try the grip here. On the course, drag sideways off the rail for finer control.'],
 ['Spend your Focus',
  'The shield shows the cost in Focus. Hover to compare the shot before you play.',
  'Hop goes '+hopYards+' yards and rises '+hopFeet+' ft, even over water. Topple clears one obstacle.',
  'On the course, click or drag up to play. Drag back into your hand to cancel.'],
 ['Meet at the fire',
  'Take one free card or skip after each hole. Visit the tent for gear or the cart for wagers.',
  'A rival may visit the fire. Beat them for a relic, tie for 25 gold or walk away for free.',
  'Each new nine resets your score. Keep your gear, cards and gold.']
]
let lessonMeter
function sampleMeter(){setGripFromPointer(lessonMeter,true)}
function lessonStep(step=1){
 if(step>0&&page===lessons.length-1)return closeMenu()
 page=clamp(page+step,0,lessons.length-1)
 tone(465,.05)
}
function lessonIllustration(x,y){
 const width=294,height=343
 ledgerFrame(x,y,width,height,false,false,1)
 c.save()
 box(x+8,y+8,width-16,height-16,'#102c27',4);c.clip()
 c.translate(x+147,y+171);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(assets[235],340,178,340,396,-147,-171,294,343)
 rect(-147,-171,294,343,grad(0,-171,0,171,['#061b1daa','#0a2e25b5','#061722ea']))
 if(page===0){
  oval(5,-32,105,101,'#32622e')
  oval(5,-35,105,99,'#639e31')
  oval(5,-36,98,93,'#81bc37')
  flag(4,-34,{angle:-.22,mph:12})
  spellRing({x:4,y:-34},65,{targets:[]},1)
  ln(18,118,4,-34,'#aeffff',2);oval(-39,130,38,9,'#0b1219aa')
  const feet=swingOrigin(2,6,{x:18,y:120},104,0)
  linkStroke(2,6,-1,feet.x,feet.y,104,0,1)
  icon('ball',18,120,22)
 }else if(page===1){
  const power=minEffort+(1-minEffort)*lessonPower
  const ballX=-115+115*power
  oval(-54,63,79,24,'#19451e');oval(-54,59,79,23,'#588c24')
  oval(-9,59,34,15,'#a8cb36')
  ring(-6,59,24,11,'#b0feff','#70d2e544',2)
  innerSight(-6,59,10,power)
  flag(0,53)
  c.beginPath();c.moveTo(-115,56)
  c.quadraticCurveTo((ballX-115)/2,56-270*power,ballX,56)
  brush(4,'#102c31');brush(2,'#adfffa')
  oval(ballX,63,11,3.2,'#12160e66');icon('ball',ballX,51,23)
 }else if(page===2){
  const hover=zone(x+57,y+13,180,252,()=>{lessonHop=!lessonHop})
  if(hover)keywordHint={card:{id:7},x:x+57,y:y+13,w:180,h:252}
  const shift=hover?-5:0
  if(hover){c.shadowBlur=13;c.shadowColor='#ffcc55'}
  c.drawImage(cardFace({id:7},1,2),-86,-151+shift,172,237);c.shadowBlur=0
  for(let i=-1;i<=1;i++){
   c.globalAlpha=i===1&&lessonHop?.25:1
   icon('gem',i*37,108,34)
  }
  c.globalAlpha=1;brassType(lessonHop?'+1 Hop   •   Click to undo':'Click to play',0,143,17,242)
 }else{
  glow(0,54,150,'#ffb42077')
  seatedGuest(7,51,101,177)
  campFlame(-63,84,1.5)
  for(let i=0;i<5;i++)relicIcon(i+3,(i-2)*51,-122,46)
  brassType('Campfire challenge',0,137,19,246)
 }
 c.restore()
 if(page===1){
  lessonMeter=powerBounds(x+225,y+318,293)
  drawMeter(lessonMeter,lessonPower,sampleMeter)
 }
}
function tutorialPanel(){
 const m=W/2,left=m-478,y=H/2-307,slide=lessons[page],x=left+380
 rect(0,0,W,H,'#100f17b9')
 ledgerFrame(left,y,956,614,false,true)
 ledgerText('ARCANE OPEN    /    TUTORIAL     '+(page+1)+' of '+lessons.length,x,y+54,17,rustInk,'left',1)
 ledgerText(slide[0],x,y+100,38,oakInk,'left',1)
 lessonIllustration(left+46,y+58)
 let top=y+155
 c.save();c.font='600 21px "Trebuchet MS",Arial,sans-serif'
 for(const copy of slide.slice(1,3)){
  for(const line of keyLines(copy,518)){
   ledgerText(line,x,top,21,oakInk,'left',0,600,522)
   top+=28
  }
  top+=15
 }
 c.restore()
 for(const side of [-1,1]){
  const u=m+side*411
  ln(u,y+457,u-side*39,y+457,'#b17e48',1.3);dia(u,y+457,5,rustInk)
 }
 ledgerText(slide[3],m,y+457,21,fernInk,'center',1,700,714)
 if(page===lessons.length-1)btn(m-97,y+523,173,56,'Replay tips',resetLessons,false,17,'Show the tutorial and reset first-time tips')
 else for(let i=0;i<lessons.length;i++)dia(m+(i-1.5)*23,y+552,i===page?8:5,i===page?fernInk:'#b98e57')
 const prior=onCourseHud;onCourseHud=true
 btn(left+46,y+523,140,56,'Close',closeMenu,false,19)
 btn(left+201,y+523,166,56,'Field Guide',()=>{lessonBookmark=page;openMenu('help')},false,19)
 if(page)btn(left+570,y+523,135,56,'Back',()=>lessonStep(-1),false,19)
 btn(left+720,y+523,189,56,page===lessons.length-1?'Done':'Next',()=>lessonStep(),true,22)
 onCourseHud=prior
}
