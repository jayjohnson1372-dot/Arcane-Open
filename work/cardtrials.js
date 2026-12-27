// Practice uses real lies on the authored course. These spots have room for
// the golfer and are checked against the collision mask before every trial.
const trialLies={
 132:[464,357],133:[530,409],138:[538,349],141:[498,411],
 61:[464,357],74:[516,328],76:[500,354],78:[507,369],
 83:[535,426],86:[530,409],87:[552,355],91:[498,411],
 92:[538,349],93:[473,256],94:[537,175],95:[508,391],
 96:[471,330],99:[357,327],117:[500,359],119:[540,358],
 120:[446,364],126:[451,315]
}
// Trial positions can change. Save data, illustrations and mechanics always use print IDs.
const trialOrder=groveSpecs.map((_,i)=>i).filter(i=>cardPool.includes(groveFirst+i))
const trialSets=groveChapters.map((name,j)=>({name,entries:trialOrder.filter(i=>floor(i/6)===j)}))
 .filter(set=>set.entries.length)
for(const [j,name] of ['Wildwood at dawn','Wildwood at dusk'].entries()){
 const first=wildwoodFirst-groveFirst+6*j
 trialSets.push({name,entries:trialOrder.filter(i=>i>=first&&i<first+6)})
}
function trialPage(){return trialSets.findIndex(set=>set.entries.includes(woodlandChoice))}
let woodlandChoice=wildwoodFirst-groveFirst,woodlandHero=0
function visitTrials(){
 if(!titleOpen&&!S?.practice)return
 if(!titleOpen){
  if(trialOrder.includes(S.trial-groveFirst))woodlandChoice=S.trial-groveFirst
  woodlandHero=heroId()
 }
 openMenu('trials')
}
function selectTrial(i){
 if(!trialOrder.includes(i))return
 woodlandChoice=i
 tone(380+woodlandChoice%6*26,.07)
}
function trialChapter(n){
 const set=trialSets[(n+trialSets.length)%trialSets.length]
 selectTrial(set.entries[0])
}
function trialOffset(n){
 return trialOrder[(trialOrder.indexOf(woodlandChoice)+n+trialOrder.length)%trialOrder.length]
}
function trialPartners(g){
 const x=g.fx
 if(g.word==='Clutch'&&g.print[1]===1)return [8,3,2,7]
 if(g.word==='Clutch'&&g.print[1]===2)return [2,1,7,6]
 if(x.double||x.hops)return [7,3,2,8]
 if(x.follow||x.discount||x.draw>=2||x.exchange||x.warm)return [9,1,2,3]
 if(x.ignore)return [1,2,3,7]
 if(x.echo||x.bullseye||x.circle)return [9,2,1,6]
 if(x.rough||x.sand||x.cure)return [2,1,3,6]
 if(x.bank||x.gold)return [1,2,6,3]
 return [8,3,2,1]
}
function prepareTrial(i){
 const id=groveFirst+i,g=groveSpecs[i],spot=trialLies[id]
 S.trial=id
 // Use the exact same weather, common draw order and shot stream on replay.
 S.seed=Math.imul(id,0x47b6137b)>>>0
 S.weatherSeed=0x9672583e;S.wind=windFor(S.weatherSeed,g.layout);S.sky=courseWeather(S.weatherSeed,g.layout,!!map.winter)
 if(spot){
  const q={x:spot[0],y:spot[1]}
  if(lie(q)===(g.start==='Poison'?'Rough':g.start)){
   P.ball=q;P.shotsTaken=P.strokes=1;P.spores=g.start==='Poison'
   P.focus=P.base=3
  }
 }
 // Deal from a clean starter deck so a practice hand never borrows or
 // shuffles a card from the parked campaign.
 const stock=clone(P.deck)
 function take(id){
  const at=stock.findIndex(card=>card.id===id)
  return at<0?{id}:stock.splice(at,1)[0]
 }
 const opening=trialPartners(g).map(take)
 if(g.fx.recall)P.discard.push(take(9),take(4),take(7))
 P.deck.push({id})
 resetHandMotion()
 P.hand=[];P.draw=shuffle(stock)
 for(const [index,card] of [{id},...opening].entries())takeCard(card,index)
 autoClub();refreshEquipment();updateView()
 cam={...camGoal};handStart=clock
}
function startTrial(i=woodlandChoice,h=woodlandHero){
 if((!titleOpen&&!S?.practice)||!trialOrder.includes(i)||!Number.isInteger(h)||h<0||h>=golfers.length||travel)return
 const {layout}=groveSpecs[i]
 if(titleOpen)parkedRound=titleSave
 woodlandChoice=i;woodlandHero=h
 travelTo(layout,()=>{
  newGame(0,0,true,layout,[h,1])
  prepareTrial(i)
 },'',layout%9,false)
}
function trialsKey(k){
 if(k==='escape'||k==='c')return closeMenu()
 if(k===' '||k==='enter')return startTrial()
 if(k==='g')woodlandHero=(woodlandHero+1)%golfers.length
 if(k==='arrowleft')selectTrial(trialOffset(-1))
 if(k==='arrowright')selectTrial(trialOffset(+1))
 if(k==='arrowup')selectTrial(trialOffset(-3))
 if(k==='arrowdown')selectTrial(trialOffset(+3))
 if(k==='pageup'||k==='[')trialChapter(trialPage()-1)
 if(k==='pagedown'||k===']')trialChapter(trialPage()+1)
 if(k==='home')selectTrial(trialOrder[0])
 if(k==='end')selectTrial(trialOrder.at(-1))
 if(/^[1-6]$/.test(k))selectTrial(trialSets[trialPage()].entries[+k-1])
}
function trialHint(card){
 if(groveSpecs[card.id-groveFirst]?.word)return woodlandNote(card)
 const fx=groveFx(card.id)
 if(fx.double)return hopReady()?'Double the current hops':'Play Bounce Shot first'
 if(fx.follow)return '+'+min(3,P.fx.cast)*8+'% distance from prior plays'
 if(fx.sand&&lie(P.ball)==='Sand'||fx.rough&&lie(P.ball)==='Rough')return 'Restore full distance and spread on this lie'
 if(fx.bank)return 'Save up to '+clamp(P.focus-cost(card),0,2)+' Focus if you swing next'
 if(fx.recall&&!P.discard.length)return 'Requires a card in the discard pile'
 return ''
}
function trialStamp(i,x,y,w,h,slot){
 const id=groveFirst+i,pic=woodlandPrint(id)
 const active=i===woodlandChoice
 const hot=zone(x,y,w,h,()=>selectTrial(i))
 const v=y-(hot&&!active?3:0)
 paperTray(x,v,w,h,hot,active)
 c.save()
 box(x+6,v+6,w-12,h-41,'#301c19',6);c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 const hh=h-45,ww=w-16,srcHeight=min(pic.height,round(pic.width*hh/ww))
 c.drawImage(pic,0,(pic.height-srcHeight)/2,pic.width,srcHeight,x+8,v+8,ww,hh)
 c.restore()
 tierStar(x+w-21,v+21,treeTier(id),14.5)
 const shade=active?'#8b251f':'#243d38'
 const a=x+13,b=v+5
 poly([a,b,a+32,b,a+32,b+36,a+16,b+29,a,b+36],shade)
 brush(1.6,'#ffd779');brassType(slot+1+'',a+16,b+14,18,23)
 paperHeading(spells[id][0],x+w/2,v+h-19,19,w-14,'center',active?bookRed:bookInk)
}
function trialComparison(g,x,y){
 const {word}=g,col=wordMarkColors[word][1]
 const prompt={Lead:'Play this card first on a shot.',Clutch:'Spend your last Focus on this card. Free plays do not count.',Rescue:'Play this card from rough or sand.'}[word]
 conditionSeal(x+13,y+12,11,word,true)
 ledgerText(prompt,x+34,y+12,17,oakInk,'left',0,600,g.fx.exile?581:685)
 if(g.fx.exile)ledgerText('Exile',x+720,y+12,16,rustInk,'right',1,700,90)
 for(const active of [false,true]){
  const m=x+(active?559:172),t=y+43,w=341
  box(m-w/2,t-13,w,39,active?'#fff8c579':'#b7732415',6)
  ln(m-w/2+9,t-13,m+w/2-9,t-13,active?col:'#bb784b',1.3)
  const label=active?'With '+word:'Base'
  ledgerText(label,m,t-1,15,active?col:rustInk,'center',1,700,315)
  ledgerText(woodlandSummary(g,active),m,t+17,17,active?col:bookInk,'center',0,700,w-12)
 }
 const m=x+365
 ln(m-10,y+51,m+7,y+51,col,2.6)
 poly([m+3,y+45,m+12,y+51,m+3,y+57],col)
}
function trialsPanel(panel){
 const m=W/2,y=panel(1258,838,'Woodland card trials')
 const id=woodlandChoice+groveFirst,chapter=trialPage()
 const {layout,print,tip,start}=groveSpecs[woodlandChoice]
 const hole=holes[layout],left=m-580,right=m-154,center=left+191
 const hero=woodlandHero,q=y+96
 const large=cardFace({id},print[1],hero)
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.shadowColor='#44201aa8';c.shadowOffsetY=7;c.shadowBlur=10
 c.drawImage(large,left,q,382,535)
 c.restore()
 if(hit(left,q,382,535))keywordHint={card:{id},x:left,y:q,w:382,h:535}
 ico('left',right,q-3,()=>trialChapter(chapter-1),'Previous set   •   [',48)
 ico('right',right+684,q-3,()=>trialChapter(chapter+1),'Next set   •   ]',48)
 paperHeading(trialSets[chapter].name,right+366,q+12,26,570,'center')
 ledgerText('Set '+(chapter+1)+' of '+trialSets.length+'     •     Card '+(trialOrder.indexOf(woodlandChoice)+1)+' of '+trialOrder.length,
  right+366,q+39,16,bookTeal,'center',0,700,550)
 const set=trialSets[chapter].entries
 for(const [i,k] of set.entries()){
  const rows=set.length<=3?1:2,cols=rows===1?set.length:3
  const width=(740/cols)-10
  trialStamp(k,right+i%cols*(width+10),q+58+floor(i/cols)*170,width,rows===1?326:160,i)
 }
 // Jump directly to a set. No need to page through all previous cards.
 for(let i=0;i<trialSets.length;i++){
  const span=730/trialSets.length,x=right+2+i*span,t=q+406
  const hot=zone(x,t,span-3,33,()=>trialChapter(i),trialSets[i].name)
  box(x,t,span-4,32,i===chapter?'#194b40':hot?'#ffc25a':'#daaa65',6)
  brush(1.3,i===chapter?'#164037':'#aa743b')
  ledgerText(i+1,x+(span-4)/2,t+16,17,i===chapter?'#ffecbc':bookInk)
 }
 if(groveSpecs[woodlandChoice].word)trialComparison(groveSpecs[woodlandChoice],right,q+454)
 else{
  const textY=q+465
  c.save();c.font='600 21px "Trebuchet MS",Arial,sans-serif'
  const lines=keyLines(tip,728);c.restore()
  for(const [j,s] of lines.entries())ledgerText(s,right+3,textY+j*25,21,bookInk,'left',0,600,725)
 }
 // The same eight golfers that can take a campaign shot can take a trial.
 const rail=382/golfers.length,head=y+704
 paperHeading(golfers[hero][0],center,y+654,21,358,'center',bookTeal)
 for(let h=0;h<golfers.length;h++){
  const x=left+(h+.5)*rail,chosen=h===hero
  const hot=zone(x-rail*.49,head-25,rail*.98,52,()=>{woodlandHero=h;tone(440+h*53,.08)},golfers[h][0]+' · '+golfers[h][1])
  const k=hot||chosen?.79:.69
  c.save();c.translate(x,head-(chosen?4:0));c.scale(k,k)
  if(chosen)ring(0,0,29.5,29.5,'#155957','#fcfaca',3.5)
  galleryMedallion(h,0,0,hot||chosen)
  c.restore()
  if(chosen)dia(x,head+25,5,'#155957')
 }
 ledgerText(golfers[hero][1],center,head+48,17,bookInk,'center',0,700,380)
 const low=y+635,x=right
 ln(x,low,x+731,low,'#b46732',1.25);dia(x+366,low,6,'#b46732')
 c.save();c.imageSmoothingEnabled=true;c.drawImage(sealFor(layout),x,low+18,69,69);c.restore()
 const spot=trialLies[id]
 const type=start==='Poison'?'Rough with spores':start
 paperHeading(hole.name,x+82,low+36,24,321,'left',bookTeal)
 ledgerText(type+'   •   Par '+hole.par,
  x+82,low+70,18,bookInk,'left',0,600,342)
 btn(x+448,low+14,283,78,'Play trial',()=>startTrial(),true,26,'Start this practice hole   •   Enter')
 ledgerText('Practice only. '+(spot?'Start on shot two. ':'')+'Your saved round stays unchanged.',
  x,low+114,17,bookTeal,'left',0,700,729)
 ledgerText('1–'+set.length+'   Choose card      •      [  ]   Change set      •      G   Switch golfer      •      Enter   Play      •      Esc   Back',
  m,y+798,16,'#673e23','center',0,600,1100)
}
function trialFinish(y,m){
 btn(m-255,y+305,245,64,'Play again',()=>startTrial(S.trial-groveFirst,heroId()))
 btn(m+10,y+305,245,64,'Next card',()=>startTrial(trialOffset(1),heroId()),true)
 btn(m-255,y+386,245,61,'Card trials',visitTrials)
 btn(m+10,y+386,245,61,practiceExitName(),leavePractice,false,16)
 txt(spells[S.trial][0]+'    •    Practice only',m,y+481,16,fog)
}
