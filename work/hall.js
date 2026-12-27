// The journal only reads posted play. Its tabs never inspect a shuffled
// pile, simulate a shot, attach equipment, or use the match RNG.
const hallTabs=['Career','Rounds','Golfers','Courses','Cards','Equipment','Glade','Honors','Secrets']
const hall={tab:0,slot:0,filter:0,pages:1,flip:null}
const badgeBook=[
 ['fair',9,'In play','Hit a fairway from a par 4 or 5 tee.'],
 ['bird',10,'Birdie','Finish a hole one under par.'],
 ['eagle',10,'Eagle','Finish two under par or better.'],
 ['ace',11,'Ace','Hole a tee shot.'],
 ['chip',11,'Touch of gold','Hole a wedge from at least 40 yd.'],
 ['drive',10,'Sunfire','Drive 300 yd without a penalty.'],
 ['sand',9,'Beachcomber','Recover from sand for par or better.'],
 ['gate',4,'Through the veil','Pass through an open gate.'],
 ['pair',13,'In harmony','Finish a hole with a set bonus.'],
 ['page',12,'Apprentice','Upgrade one card.'],
 ['ink',12,'Master scribe','Reach rank IV with any card.'],
 ['cut',2,'Aurora','Finish a full round at par or better.'],
 ['cup',5,'Royal','Take first in the tournament.'],
 ['step',3,'First ascent','Clear an Ascension tier.'],
 ['calendar',0,'On the board','Post a daily or weekly score.'],
 ['shade',4,'A step ahead','Beat a ghost round.'],
 ['merchant',8,'Passing through','Visit the pro shop during an inscription sale.']
]
function openHall(tab=0){
 hallPick(tab)
 openMenu('hall')
}
function hallPick(tab){
 hall.tab=(tab+hallTabs.length)%hallTabs.length
 hall.slot=hall.filter=0;hall.flip=null
}
function hallKey(k){
 if(k==='escape'||k==='j')return closeMenu()
 if(k==='q'||k==='e'||k==='tab')return hallPick(hall.tab+(k==='q'?-1:1))
 if(/^[1-9]$/.test(k))return hallPick(+k-1)
 if(hall.flip&&['arrowright','arrowdown','arrowleft','arrowup'].includes(k))hall.flip(k==='arrowright'||k==='arrowdown'?1:-1)
}
const hallNum=n=>Number(n||0).toLocaleString('en-US')
const hallAvg=(a,b)=>b?(a/b).toFixed(2):'—'
const hallPct=(a,b)=>b?round(100*(a||0)/b)+'%':'—'
const hallBest=b=>b?.best==null?'—':signed(b.best)
function hallLabel(t,x,y,w,align='center',col=bookInk,size=17){
 ledgerText(t,x,y,size,col,align,0,700,w)
}
function hallMeter(x,y,w,n,cap){
 const v=clamp((n||0)/cap,0,1)
 box(x,y,w,10,'#784a29',4);box(x+1,y+1,w-2,8,'#e0b672',3)
 if(v)box(x+1,y+1,max(4,(w-2)*v),8,v===1?'#147765':'#307399',3)
}
function hallMetric(x,y,w,t,value){
 box(x,y,w,61,'#b6692920',6)
 hallLabel(t,x+14,y+31,w*.62,'left')
 paperHeading(String(value),x+w-15,y+31,22,w*.34-13,'right',bookTeal)
}
function hallPages(x,y,w,n,step=1,label=''){
 hall.slot=clamp(hall.slot,0,max(0,n-1))
 const i=floor(hall.slot/step),pages=max(1,ceil(n/step))
 hall.flip=dir=>{hall.slot=step*((i+dir+pages)%pages)}
 if(pages>1){
  ico('left',x,y-22,()=>hall.flip(-1),'Previous',43)
  ico('right',x+w-43,y-22,()=>hall.flip(1),'Next',43)
 }
 hallLabel(label||((i+1)+'  /  '+pages),x+w*.5,y,w-102,'center',bookTeal,19)
}
function hallList(entries,x,y,w,h=42){
 for(const [j,[name,val]] of entries.entries()){
  const v=y+j*h
  if(j)ln(x,v,x+w,v,'#81392145',1.2)
  hallLabel(name,x+5,v+h*.5,w*.67,'left')
  hallLabel(String(val),x+w-5,v+h*.5,w*.28,'right',bookTeal,18)
 }
}
function gearCode(a){return (a.kind==null?'b':'c')+a.id}
function namedGear(key){return key[0]==='b'?ballInfo(+key.slice(1)):clubBook[+key.slice(1)]}
function favourite(table,getName){
 const top=Object.entries(table).sort((a,b)=>b[1]-a[1]).find(([id,v])=>v&&getName(id))
 return top?getName(top[0])+'   ·   '+hallNum(top[1]):'—'
}
function profilePage(x,y){
 const b=career.counts
 const heads=[[8,'Rounds',b.rounds],[9,'Holes',b.holes],[11,'Best round',hallBest(b)],[5,'Average vs par',hallAvg(b.roundScore,b.rounds)]]
 for(const [j,[id,t,v]] of heads.entries()){
  const u=x+j*274
  enamel(u,y,263,117,['tide','slate','amber','plum'][j],true)
  medal(id,u+51,y+57,83)
  fieldText(t,u+170,y+36,17,140,'#ffe0a2')
  signText(String(v??0),u+170,y+78,31,133)
 }
 const stats=[
  [['Strokes per hole',hallAvg(b.strokes,b.holes)],['Longest drive',(b.drive||0)+' yd'],['Longest chip-in',(b.chip||0)+' yd'],
   ['Fairways hit',(b.fairways||0)+'  ·  '+hallPct(b.fairways,b.drivingHoles)],['Greens in regulation',(b.regulation||0)+'  ·  '+hallPct(b.regulation,b.holes)],
   ['Putts',hallNum(b.putts)],['Putts per hole',hallAvg(b.putts,b.holes)],['One-putts',hallNum(b.onePutts)]],
  [['Pars',hallNum(b.pars)],['Birdies',hallNum(b.birdies)],['Eagles',hallNum(b.eagles)],['Albatrosses or better',hallNum(b.albatrosses)],['Holes in one',hallNum(b.aces)],
   ['Water hazards',hallNum(b.water)],['Bunker recoveries',hallNum(b.recoveries)],['Tree impacts',hallNum(b.trees)]],
  [['Cards played',hallNum(b.casts)],['Upgrades',hallNum(b.upgrades)],['Gold earned',hallNum(b.earned)],['Gold spent',hallNum(b.spent)],
   ['Campfire wins',hallNum(b.wins)],['Golfers met',Object.keys(career.guests).length+' / 5'],['Ascension tier',career.rank+' / 6'],
   ['Endless record',hallNum(career.modes.endless?.longest)+' holes']]
 ]
 for(const [i,col] of stats.entries()){
  hallList(col,x+5+i*370,y+134,331,43)
  if(i)ln(x+i*370-15,y+144,x+i*370-15,y+464,'#ad632456',1.6)
 }
 for(const [i,[t,value]] of [
  ['Most played',favourite(career.cards,id=>playablePrint(+id)&&spells[id]?.[0])],
  ['Most used club',favourite(career.gear,id=>id[0]==='c'&&namedGear(id)?.name)],
  ['Most used ball',favourite(career.gear,id=>id[0]==='b'&&namedGear(id)?.name)]
 ].entries()){
  const u=x+366*i+178
  box(u-177,y+499,350,70,'#ae602223',6)
  hallLabel(t,u,y+519,328,'center',bookRed,15)
  paperHeading(value,u,y+546,20,312,'center',bookTeal)
 }
 hallLabel('Posted holes since Build 79   ·   Practice is separate.',x,y+631,506,'left',bookTeal,16)
 if(!titleOpen)btn(x+533,y+604,245,53,'Local records',()=>openMenu('records'),false,18)
 btn(x+790,y+604,291,53,'Encyclopedia   '+seenCount()+' / '+specimens.length,openBook,false,18)
}
function recordPage(x,y){
 const a=career.rounds
 if(!a.length){
  medal(8,x+544,y+156,178,true)
  paperHeading('Your first scorecard goes here',x+543,y+309,30,790,'center',bookTeal)
  hallLabel('Finish a round to see every hole and record a ghost.',x+544,y+372,911)
  hallLabel('This book keeps the last 60 rounds on this device.',x+544,y+429,911,'center',bookTeal)
  return
 }
 hallPages(x+19,y+630,452,a.length,7)
 const first=floor(hall.slot/7)*7
 for(const [i,b] of a.slice(first,first+7).entries()){
  const k=first+i,t=y+i*82,active=hall.slot===k
  const hot=zone(x,t,472,74,()=>{hall.slot=k})
  if(active)enamel(x,t,472,74,'tide')
  else paperTray(x,t,472,74,hot,false)
  const col=active?'#fff8df':bookInk
  c.drawImage(sealFor(firstHole(b.nine)),x+10,t+8,58,58)
  paperHeading(b.course,x+80,t+25,20,273,'left',col)
  hallLabel(b.date+'   ·   '+golfers[b.hero][0],x+80,t+50,279,'left',col,15)
  paperHeading(signed(b.score),x+445,t+36,27,79,'right',active?'#ffde78':bookRed)
 }
 const r=a[hall.slot],cx=x+800
 const order=roundOrder(r.nine)
 if(r.scores.length===18)order.push(...roundOrder(3))
 const pars=order.map(i=>holes[i].par)
 enamel(cx-262,y,522,119,'slate')
 medal(eventKeys.includes(r.mode)?circuits[r.mode][1]:14,cx-207,y+60,89)
 signText(r.course,cx+37,y+34,23,362)
 fieldText((circuits[r.mode]?.[0]||'Campaign')+'  ·  '+r.date,cx+37,y+65,17,368,'#edd991')
 fieldText(golfers[r.hero][0]+'   ·   '+r.scores.length+' holes',cx+37,y+90,16,367)
 const span=r.scores.length>11?49:69
 const h=r.scores.length>11?9:r.scores.length>9?6:5
 for(const [i,d] of r.scores.entries()){
  const top=y+161+i%h*span,u=cx+(floor(i/h)-.5)*250
  const bg=d<0?'#037b6729':d>0?'#c83c2622':'#f9e7a833'
  box(u-117,top-18,230,span-6,bg,5)
  hallLabel('Hole '+(i+1),u-105,top-18+(span-6)/2,65,'left')
  hallLabel('Par '+pars[i],u-27,top-18+(span-6)/2,62,'left',bookTeal,15)
  paperHeading(String(d+pars[i]),u+91,top-18+(span-6)/2,22,50,'right',d>0?bookRed:bookTeal)
 }
 const parSum=pars.reduce((v,k)=>v+k,0)
 paperHeading((parSum+r.score)+' strokes    ·    '+signed(r.score),cx,y+629,24,496,'center',bookTeal)
}
function profileRows(b){
 return [['Holes',hallNum(b.holes)],['Rounds',hallNum(b.rounds)],['Best round',hallBest(b)],['Average vs par',hallAvg(b.roundScore,b.rounds)],
  ['Fairways',hallPct(b.fairways,b.drivingHoles)],['Greens in regulation',hallPct(b.regulation,b.holes)],['Birdies',hallNum(b.birdies)],['Eagles',hallNum(b.eagles)],
  ['Longest drive',(b.drive||0)+' yd'],['Cards played',hallNum(b.casts)]]
}
function peoplePage(x,y){
 const h=hall.slot,n=golfers[h],b=career.byHero[h]||{},reward=hasDye(h)
 for(let i=0;i<8;i++){
  const u=x+i*136,hot=zone(u,y,127,121,()=>hall.slot=i,golfers[i][0])
  if(i===h)enamel(u,y,127,121,'tide',true)
  else paperTray(u,y,127,121,hot,false)
  displayGolfer(i,u+63,y+111,104)
 }
 const top=y+147
 enamel(x,top,349,423,'slate')
 glow(x+174,top+203,184,golfers[h][3]+'51')
 displayGolfer(h,x+175,top+312,279,true)
 signText(n[0],x+175,top+350,26,313)
 fieldText(n[1],x+175,top+388,17,299,'#ffdd98')
 hallList(profileRows(b),x+384,top,297,42)
 const dx=x+731
 paperHeading('Mastery',dx+167,top+27,26,280,'center',bookRed)
 medal(7,dx+167,top+107,102,!reward)
 for(const [j,[t,v,goal]] of [['Post holes',b.holes,9],['Reach in regulation',b.regulation,3]].entries()){
  hallLabel(t,dx+8,top+187+j*66,224,'left')
  hallLabel(min(goal,v||0)+' / '+goal,dx+323,top+187+j*66,85,'right',bookTeal)
  hallMeter(dx+8,top+205+j*66,315,v,goal)
 }
 paperHeading(dyeNames[h],dx+168,top+323,23,307,'center',bookTeal)
 if(reward)btn(dx+22,top+355,293,55,suited(h)?'Wear original colors':'Wear '+dyeNames[h],()=>suitUp(h),true,18)
 else hallLabel('Finish both to unlock these colors.',dx+168,top+387,329)
 hallPages(x+16,y+628,324,8)
 hallLabel(n[2],x+731,y+628,668,'center',bookTeal,18)
}
function placePage(x,y){
 for(const [j,n] of allRounds.entries()){
  const v=y+j*65,active=hall.slot===j,won=!!career.badges['course'+n]
  const hot=zone(x,v,320,59,()=>{hall.slot=j;hall.filter=0})
  if(active)enamel(x,v,320,59,'tide')
  else if(hot)paperTray(x,v,320,59,true,false)
  c.drawImage(sealFor(firstHole(n)),x+6,v+4,52,52)
  paperHeading(courses[n],x+68,v+30,20,193,'left',active?'#fff8df':bookInk)
  if(won)medal(5,x+289,v+29,45)
 }
 const n=allRounds[hall.slot],a=roundOrder(n),col=x+356
 hall.filter=clamp(hall.filter,0,a.length-1)
 const im=assets[landscapeId(a[hall.filter])],hole=holes[a[hall.filter]]
 enamel(col,y,343,542,'slate',true)
 const s=min(324/im.width,445/im.height)
 c.save();c.imageSmoothingEnabled=true;c.drawImage(im,col+171.5-im.width*s/2,y+228-im.height*s/2,s*im.width,s*im.height)
 eveningCourse(col+171.5-im.width*s/2,y+228-im.height*s/2,s*im.width,s*im.height,true)
 const [du,dv]=atlasMarks[a[hall.filter]]
 mapPennant(col+171.5+im.height*s*du/1000,y+228+im.height*s*(dv/1000-.5),20)
 c.restore()
 const go=dir=>{hall.filter=(hall.filter+dir+a.length)%a.length}
 ico('left',col+13,y+466,()=>go(-1),'Previous hole',42)
 ico('right',col+285,y+466,()=>go(1),'Next hole',42)
 fieldText(hole.name,col+171,y+479,18,213)
 fieldText('Hole '+(hall.filter+1)+'    ·    Par '+hole.par,col+171,y+509,16,215,'#ffdf97')
 const b=career.byCourse[n]||{}
 paperHeading(courses[n],x+905,y+29,26,320,'center',bookTeal)
 hallLabel(a.length+' holes   ·   Par '+roundPar(n),x+905,y+65,342)
 hallList(profileRows(b),x+741,y+95,336,44)
 hallPages(x+22,y+629,269,9)
 hallLabel(career.badges['course'+n]?'Course trophy earned':'Finish a round at par or better to earn this course trophy.',x+720,y+629,670,'center',bookTeal,18)
}
function slotTabs(x,y,labels){
 fieldTabs(labels,hall.filter,x,y,1085,45,i=>{hall.filter=i;hall.slot=0})
}
function printCollection(x,y){
 slotTabs(x,y,['All prints','Common','Uncommon','Rare','Legendary','Mastered'])
 const all=cardPool.concat(myths.filter(uncovered))
 const picks=all.filter(id=>!hall.filter||(hall.filter===5?career.master[id]>=3:treeTier(id)===['','common','uncommon','rare','legendary'][hall.filter]))
 if(!picks.length){
  medal(hall.filter===5?15:14,x+542,y+225,179,true)
  paperHeading(hall.filter===5?'Master a card':'Seek the hidden prints',x+542,y+392,30,826,'center',bookTeal)
  hallLabel(hall.filter===5?'Play the same print on three different holes you finish under par.':'The Secrets page holds clues to the three legendary cards.',x+542,y+448,997)
  return
 }
 const k=12
 hallPages(x+166,y+631,386,picks.length,k)
 const first=floor(hall.slot/k)*k
 for(const [i,id] of picks.slice(first,first+k).entries()){
  const a=first+i,u=x+i%6*121,v=y+86+floor(i/6)*233,active=hall.slot===a
  const hot=zone(u,v,112,211,()=>hall.slot=a)
  if(active||hot)enamel(u-5,v-6,122,215,active?'tide':'amber')
  c.drawImage(cardFace({id},spells[id][1],1),u,v,112,157)
  const ink=active||hot?'#fff5c4':bookTeal
  hallLabel((career.cards[id]||0)+' plays',u+56,v+177,97,'center',ink,15)
  hallMeter(u+14,v+191,84,career.master[id],3)
 }
 const id=picks[hall.slot],u=x+913,count=career.master[id]||0
 c.drawImage(cardFace({id},spells[id][1],1),u-138,y+67,276,386)
 const tier=treeTier(id)
 hallLabel(tier[0].toUpperCase()+tier.slice(1)+'   ·   '+(career.cards[id]||0)+' plays',u,y+480,339,'center',bookTeal,18)
 const prize=masteryArt[id]!=null?'Alternate art':'Foil trim'
 paperHeading(count>=3?prize+' unlocked':'Mastery   '+count+' / 3',u,y+519,24,330,'center',bookRed)
 hallLabel(count>=3?count+' holes under par':'Cast on three holes under par.',u,y+553,338)
 const total=all.filter(id=>career.master[id]>=3).length
 if(total)btn(u-150,y+601,300,53,regalia.foil?'Use original prints':'Show mastery art',()=>{
  regalia.foil=!regalia.foil;saveDyes()
 },false,18)
 else hallLabel('Master cards to earn new art.',u,y+632,339,'center',bookTeal,16)
 hallLabel(picks.length+' prints   ·   '+total+' mastered across your collection',x+360,y+563,695,'center',bookInk,16)
}
function bagCollection(x,y){
 slotTabs(x,y,[...clubs,'Golf balls','Sets'])
 if(hall.filter===4){
  for(const [i,b] of crests.entries()){
   const top=y+73+i*93
   paperTray(x,top,1085,85,false,false)
   itemArt(clubBook[b.clubs[0]].pic,x+46,top+41,76)
   paperHeading(b.name,x+92,top+29,21,219,'left',bookRed)
   const gear=b.clubs.map(k=>'c'+k).concat(b.balls.map(k=>'b'+k))
   const count=gear.filter(k=>career.gear[k]!=null).length
   hallLabel(count+' / '+gear.length+' collected',x+92,top+57,202,'left',bookTeal,15)
   hallLabel('Pair',x+350,top+28,52,'left',bookRed,16)
   hallLabel('Full',x+350,top+56,52,'left',bookRed,16)
   hallLabel(b.pair,x+410,top+28,463,'left',bookInk,16)
   hallLabel(b.full,x+410,top+56,463,'left',bookInk,16)
   paperHeading(String(career.sets[b.key]||0),x+980,top+29,22,119,'center',bookTeal)
   hallLabel('holes active',x+980,top+56,134,'center',bookTeal,16)
  }
  hallLabel('Equip two matching pieces for the pair bonus or three for the full set.',x+541,y+650,969)
  return
 }
 const group=hall.filter===3?ballBook.slice(1):shopRacks[hall.filter]
 const count=group.filter(a=>career.gear[gearCode(a)]!=null).length
 hallPages(x+130,y+631,428,group.length,12)
 const first=floor(hall.slot/12)*12
 for(const [i,a] of group.slice(first,first+12).entries()){
  const u=x+i%4*177,top=y+73+floor(i/4)*173,active=first+i===hall.slot
  const hot=zone(u,top,166,163,()=>hall.slot=first+i,crestName(a))
  if(active)enamel(u,top,166,163,'tide')
  else paperTray(u,top,166,163,hot,false)
  itemArt(a.pic,u+83,top+55,98)
  paperHeading(a.name,u+83,top+117,17,146,'center',active?'#fff6d9':bookInk)
  const v=career.gear[gearCode(a)]
  hallLabel(v==null?'Undiscovered':v===0?'Collected':v+' shots',u+83,top+142,150,'center',active?'#ffdc8b':v==null?'#714125':bookTeal,15)
 }
 const a=group[hall.slot],u=x+908
 enamel(u-163,y+73,326,297,'slate',true)
 glow(u,y+170,123,rColor[a.tier]+'70')
 itemArt(a.pic,u,y+180,191)
 signText(a.name,u,y+289,23,292)
 fieldText(rarities[a.tier]+'   ·   '+crestName(a),u,y+332,17,294,rColor[a.tier])
 if(a.kind!=null){
  const v=clubBaseline(a)
  paperHeading(spreadYards(v.reach)+' yd    ·    ±'+spreadYards(v.radius)+' yd',u,y+405,22,313,'center',bookTeal)
 }else paperHeading('Three hits',u,y+405,23,314,'center',bookTeal)
 const lines=ballTextLines(a.note||clubTrait(a)||'Standard equipment',310,17)
 lines.forEach((line,i)=>hallLabel(line,u,y+454+23*i,329))
 hallMeter(u-143,y+566,286,count,group.length)
 hallLabel(count+' / '+group.length+' collected',u,y+611,306,'center',bookTeal,20)
}
function guestPage(x,y){
 slotTabs(x,y,['Campfire guests','Glade visits','Shot discoveries'])
 if(hall.filter===0){
  for(const [j,id] of campRivals.entries()){
   const v=y+68+j*106,a=career.guests[id],won=!!career.relics[id]
   paperTray(x,v,1084,97,false,false)
   displayGolfer(id,x+67,v+88,84)
   paperHeading(golfers[id][0],x+132,v+33,20,235,'left',bookRed)
   hallLabel(a?(a.win||0)+' won   ·   '+(a.tie||0)+' tied   ·   '+(a.loss||0)+' lost':'Yet to meet',x+132,v+65,258,'left')
   c.save();if(!won)c.globalAlpha=.4;relicIcon(id,x+448,v+48,69);c.restore()
   paperHeading(relicName(id),x+510,v+33,21,236,'left',bookTeal)
   hallLabel(golfers[id][1],x+510,v+65,374,'left')
   hallLabel(won?'Collected':'Win at the fire',x+1055,v+48,168,'right',won?bookTeal:bookRed,16)
  }
  hallLabel('Trophies last across runs. A relic gives its bonus for the run in which you win it.',x+544,y+632,988)
 }else if(hall.filter===1){
  const names=['Course marshal','Pro shop','Tavern cart','Fountain','Campfire','Ancient tree']
  const text=['Collect your earnings and review your score.','Compare gear and upgrade cards.','Back yourself with a wager.','Pay ' + wishPrice + ' gold to remove a card.','Meet another golfer and play for a relic.','Pay once to reveal a magical offer.']
  for(const [i,name] of names.entries()){
   const u=x+i%3*363,v=y+71+floor(i/3)*268
   enamel(u,v,350,249,['slate','tide','amber','plum','ember','tide'][i])
   if(i===0)medal(9,u+175,v+68,109)
   else if(i===5)c.drawImage(sealFor(18),u+124,v+15,102,102)
   else wayIcon([0,8,9,2,11][i],u+175,v+69,112)
   signText(name,u+175,v+143,22,300)
   fieldText(text[i],u+175,v+183,16,315)
   fieldText((career.visits[i]||0)+' visits',u+175,v+217,17,298,'#8cf4df')
  }
  hallLabel('You’ve met '+Object.keys(career.guests).length+' of 5 guests. '+(career.badges.merchant?'You found the inscription sale.':'Watch for sales at the pro shop.'),x+540,y+632,1040)
 }else{
  for(const [j,[title,desc,coins]] of laurels.entries()){
   const v=y+64+floor(j/2)*94,u=x+j%2*549,b=career.discoveries[j]||0
   paperTray(u,v,534,88,false,false)
   medal([11,8,15,13,10,9,6,3,1,12,14,0][j],u+43,v+44,67,!b)
   paperHeading(title,u+85,v+21,18,316,'left',b?bookTeal:bookRed)
   hallLabel('×'+b,u+507,v+21,98,'right',bookTeal)
   const l=ballTextLines(desc,414,15)
   l.forEach((s,k)=>hallLabel(s,u+85,v+47+k*18,433,'left',bookInk,15))
  }
  hallLabel('Shot feats award up to 9 extra gold per hole.',x+540,y+646,998)
 }
}
function awardPage(x,y){
 hallPages(x+358,y+628,358,badgeBook.length,9)
 const first=floor(hall.slot/9)*9
 for(const [j,[key,m,t,d]] of badgeBook.slice(first,first+9).entries()){
  const u=x+367*(j%3),v=y+195*floor(j/3),won=career.badges[key]
  if(won)enamel(u,v,350,182,['tide','slate','amber'][j%3],true)
  else paperTray(u,v,350,182,false,false)
  medal(m,u+57,v+58,88,!won)
  const col=won?'#fff5d6':bookInk
  paperHeading(t,u+110,v+45,21,226,'left',col)
  hallLabel(won||'Unclaimed',u+110,v+75,220,'left',won?'#ffdc8b':bookRed,15)
  const lines=ballTextLines(d,303,16)
  lines.forEach((s,k)=>hallLabel(s,u+175,v+121+21*k,304,'center',col,16))
 }
 const count=badgeBook.filter(a=>career.badges[a[0]]).length
 hallLabel(count+' / '+badgeBook.length+' earned',x+8,y+627,285,'left',bookTeal,18)
 hallLabel('Course trophies live in Courses.',x+1081,y+627,342,'right',bookTeal,16)
}
function secretPage(x,y){
 for(const [j,id] of myths.entries()){
  const u=x+366*j,known=uncovered(id),feat=laurels[lostMerits[j]][0]
  enamel(u,y,350,465,['amber','tide','plum'][j],known)
  if(known)c.drawImage(cardFace({id},spells[id][1],1),u+58,y+23,234,328)
  else{
   c.save();c.translate(u+175,y+187);dealBack(234,328);c.restore()
   medal(14,u+175,y+187,96,true)
  }
  signText(known?spells[id][0]:feat,u+175,y+387,24,309)
  fieldText(known?'Discovered with '+feat:'Finish a hole with this feat.',u+175,y+425,16,313,'#fce293')
 }
 paperHeading('Swing trails',x+2,y+512,24,238,'left',bookTeal)
 hallLabel('Earn a trail in Honors. Your choice is purely visual.',x+1076,y+512,728,'right')
 for(const [j,[label,colour,key]] of ribbons.entries()){
  const a=x+273*j,ok=!key||career.badges[key],active=regalia.trail===j&&!!ok
  if(ok)btn(a,y+558,258,60,label,()=>{regalia.trail=j;saveDyes()},active,19)
  else{paperTray(a,y+558,258,60,false,false);hallLabel(label+'   ·   Locked',a+129,y+588,219,'center',bookInk,17)}
  if(colour&&ok){ln(a+39,y+608,a+219,y+608,colour,2.5);star(a+219,y+608,4,colour)}
 }
 hallLabel('Each hidden card can appear once per run in your three scorecard choices.',x+544,y+650,992,'center',bookTeal,16)
}
function hallPanel(panel){
 const y=panel(1200,834,'Journal'),x=W/2-543
 fieldTabs(hallTabs,hall.tab,x,y+94,1085,45,hallPick)
 hall.flip=null
 c.save();c.imageSmoothingEnabled=true
 ;[profilePage,recordPage,peoplePage,placePage,printCollection,bagCollection,guestPage,awardPage,secretPage][hall.tab](x,y+151)
 c.restore()
}
