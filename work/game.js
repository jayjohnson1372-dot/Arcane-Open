// Card numbers match the supplied prints. Slot 11 is a blank swatch.
const spells=[null,
 ['Step on It',1,'+10% distance','',0],
 ['Punch Shot',1,'−10% spread','',1],
 ['Best Ball',1,'+1 Scramble','',2],
 ['Caddies Read',1,'Draw 1','−5% spread',3],
 ['Lock In',1,'Draw 3','Put 1 on deck',3],
 ['Break Through',1,'+1 Topple','',0],
 ['Bounce Shot',1,'+1 Hop','',4],
 ['Grip and Rip',2,'+30% distance','+5% spread',0],
 ['Road Soda',0,'+1 Focus','Exile',4],
 ['Butter Hands',3,'−50% spread','',1],null,
 ['Fireball',3,'+70% distance','+20% spread',0],
 ['Dilly Dally',1,'Gain 15 gold','Exile',3],
 ['Hop-Scotch',1,'Double Hop','',4],
 ['Distance Control',1,'Shorten carry','by up to 20 yd',1],
 ['Hopper',2,'+2 Hop','Draw 2',3],
 ['Skipper',2,'+2 Hop','−10% spread',1],
 ['Encantation',3,'Cards in hand','cost 1 less',2],
 ['Practice Swing',1,'Permanently Exile a card in your discard.','Exile.',3],
 ['Fade',1,'Curve 25 yd','to the right',4],
 ['Draw',1,'Curve 25 yd','to the left',4],
 ['Stinger',1,'Lower flight','+20% distance',0],
 ['Dispel',1,'Draw 1','',3],
 ['Trail Blazer',1,'Ignore rough','',1],
 ['Warm up Routine',2,'+30% Distance and','-30% Spread after this shot.',0],
 ['Illusionist',2,'+3 Scramble','',2],
 ['Foot Wedge',1,'Move the ball','10 yd sideways',4],
 ['Clean and Place',2,'Draw 2','Ignore rough',3],
 ['Mulligan',2,'Replay last shot','Keep this hand',2],
 ['Loft',1,'+12 yd apex','−5% distance',0],
 ['Backspin',1,'+2 yd to the','one-putt radius',1],
 ['Lay Up',1,'−25% distance','−20% spread',4],
 ['Sand Save',1,'Ignore sand','In sand, +1 Focus',3],
 ['Rain Check',0,'Bank up to 2 Focus','for next shot • Exile',2],
 ['Reclaim',1,'Return 1 discard','to hand • Exile',3],
 ['Flag Hunter',2,'+4 yd to the','one-putt radius',1],
 ['Trail Mix',0,'Cure poison','Draw 1 • Exile',4],
 ['Fresh Start',1,'Discard your hand','Draw one more • Exile',3],
 ['Lifeline',2,'Keep ball in water','No penalty stroke',4],
 ['Run Out',1,'+8 yd carry','Draw 1',0],
 ['Follow Through',1,'+8% per prior play','Maximum +24%',0],
 null,null,null, // Reserve the three removed IDs so every later print keeps its number.
 ['Dialed In',2,'+20% distance','−30% spread',0],
 ['Recall',1,'Discard any number','Draw that many',3],
 ['Gimme',1,'+1 Bullseye','',1],
 ['Hole Hunter',2,'+2 Bullseye','−10% spread',1],
 ...grovePrints,...witchPrints
]
// Keep existing saves and print IDs intact. All new draws on the scorecard,
// rival decks and practice trials use the active pool below.
// Keep retired numbers reserved so existing collections never shift.
const retiredThisEdition=new Set([15,22,23,27,61,92])
const retiredCards=new Set([...retiredThisEdition,20,21,30,31,33,34,36,37,38,39,40,41,45,46,47,48,57,65,67,73,74,75,76,77,78,79,80,81,82,83,87,89,93,94,96,98,100,102,107,108,111,116,118,122,126])
const cardPool=spells.flatMap((s,i)=>s&&!isHex(i)&&!retiredCards.has(i)&&!mythic(i)?[i]:[])
const playablePrint=id=>mythic(id)||cardPool.includes(id)
const starter=[1,1,1,1,2,2,2,3,4,5,6,7,8,9,10]
const cardDialogs=['lock','forget','recall','exchange']
const gear=[['Dewdrop','Reduce spread by 18%.'],['Cloud Boots','Rough has no effect.'],['Pearl Shell','Skip over water up to 3 times.'],['Goldfinch','Gain 24 gold after each hole.'],['Rune Ring','Your first spell costs 1 less each stroke.'],['Glass Lens','Draw an extra card each stroke.'],['Sandglass','Ignore sand penalties.'],['Bright Star','Gain 1 Focus each stroke.']]
const clubs=['Driver','Iron','Wedge']
// Only the save reader can resume a legacy match.
const modeName=id=>id===0?'Campaign':id===3?'Local versus':'Saved match'
let scouting=false,S,P,undo=[],screen='',flight=null,choices=[],clock=0,tip='',tipUntil=0,audioOn=read('sound',true),ac,handStart=0,sub='',page=0,parts=[],shopPage=0,prevScreen='',cam={x:360,y:225,z:1},camGoal={x:360,y:225,z:1},overview=false
// A round, its records and discoveries refer to one specific layout order.
function storageKey(k){
 if(k==='encyclopedia')return 'arcane.starter9.'+k
 return ['scores','run'].includes(k)?'arcane.powerTest.'+k:'swg6'+k
}
function read(k,d){
 if(k==='run')return lastRun(d)
 try{
  const current=localStorage.getItem(storageKey(k))
  const fallback=k==='sound'?localStorage.getItem('swg5'+k):null
  return JSON.parse(current??fallback)??d
 }catch{return d}
}
function storeData(k,v){
 if(k==='run')return saveSnapshot(v)
 try{localStorage.setItem(storageKey(k),JSON.stringify(v));return true}catch{return false}
}
function checkpoint(){if(!flight&&!journey&&!S.practice&&storeData('run',{S,undo,courseTime,screen:[screen,...returnStack].find(t=>['tally','reward','end','pick',...cardDialogs].includes(t))||'',choices}))commitArchive()}
function clone(a){return JSON.parse(JSON.stringify(a))}
function tone(freq,len=.13,delay=0,type='sine',vol=.06,end=freq,channel='ui'){
 if(!audioOn||!ac)return
 let a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 a.type=type;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(g);g.connect(audioRoute(channel));a.start(t);a.stop(t+len+.02)
}
function chord(seq){seq.forEach((n,i)=>tone(n,.36,i*.09,'triangle',.08))}
function toast(s,t=2.4){tip=s;tipUntil=clock+t}
function nextRand(){S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0;return S.seed/4294967296}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=floor(nextRand()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
function player(){return {relics:[],victories:{},score:0,scores:[],deck:starter.map(id=>({id})),gold:75,items:[],clubKit:[],balls:[],ballType:0,contract:null}}
function newGame(_mode=0,_guide=0,_wild=true,practice=-1,heroes=[0,1],plan=null){
 // Only the campaign picker can request an earned starting course.
 const mode=0,nine=!plan?.key&&availableNine(plan?.startNine)?plan.startNine:courseOrder[0]
 bookNews=[];newsUntil=0
 titleOpen=false;parkedRound=practice<0?null:parkedRound
 let date=new Date().toISOString().slice(0,10)
 S={version:56,nine:practice>=0?courseId(practice):nine,heroes:readyHeroes(heroes,mode),mode,practice:practice>=0,seed:Math.random()*4294967296>>>0,date,hole:practice>=0?practice-firstHole(courseId(practice)):0,turn:0,players:[player()],deckStyle}
 S.players[0].deck=houseDeck(S.heroes[0],deckStyle)
 if(plan?.key&&circuits[plan.key]&&!S.practice)startCircuit(plan,S.players[0])
 if(!S.practice){runIdentity();S.tour=[];planCampGuests()}
 startHole()
}
function startHole(){
 witchPass=cupFlash=null
 highlight=null;shotRecord=null;reframe=null
 speedUp=false;keyPulse=null;moveKeys.clear()
 origin='';returnStack=[];
 if(campaignDuel())startChallenge()
 if(vsRival())S.turn=0
 P=S.players[S.turn];loadCourse()
 
 overview=false;flight=null;choices=[];tipUntil=0;parts=[]
 setupLie()
 if(vsRival())startPartner()
 beginTurn();cam={...camGoal};startTee()
}
function setupLie(){
 P.waitAt=null;P.roundStats=emptyStats();P.purseAtTee=P.gold
 P.setGold=0;P.puttsLeft=0;P.needsHand=false;P.turnNote='';P.holed=false
 P.paid=false;P.bonusPaid=false;P.gain=0;P.gearBonus=0;P.goldvein=0;P.clubGold=0;P.finishBonus=0;P.puttBall=null;P.before=null
 bagFor(P);P.replaceBall=false;P.loss='';scouting=false;P.hazards=0;P.riverCount=0;P.played=0;P.bountyResult=''
 P.spores=false;P.offer=null;P.sale=null;P.treeOffer=null;P.marketTab=-1;P.blockedCount=0
 Object.assign(P,{ball:{...tee},strokes:0,hand:[],spent:[],discard:[],exile:[],distance:0,tight:0,pass:-1,retee:false,broken:[],autoPuts:0,purchased:false})
 P.shotsTaken=0;P.lastLie=null;P.warm=0;P.banked=0
 // Every tee, including the very first one, deals from one fresh
 // permutation of the entire owned deck.
 bindPrints(P)
 P.draw=arrangeTee(seedCurses(shuffle(clone(P.deck))))
}
function has(i){return P.items.includes(i)}
function draw(n){let i=0;while(n-->0){
 if(!recycleHand())break
 takeCard(P.draw.shift(),i++)
}}
function teeShot(){return !P.strokes||!!P.retee}
function beginTurn(){
 clearRuler()
 playedCards=[]
 screen='';undo=[];resetHandMotion()
 dealShot();handStart=clock;resetRival();checkpoint()
}
function dealShot(){
 P.effort=1;P.needsHand=false;P.aimMark=null
 clearCardFocus()
 tossHand(P.hand)
 if(!P.strokes)beginShuffle()
 for(let ex of P.exile)ex.used=false;P.discard.push(...P.hand,...P.spent);for(let a of P.discard)delete a.discount;P.hand=[];P.spent=[]
 const teeSkill=teeShot()?currentSkill():{}
 draw(5+Number(has(5)))
 P.bonusCards=P.equipmentFocus=0
 P.luck=(((S.weatherSeed||0)+Math.imul(0x9e3779b1,P.shotsTaken+1)+Math.imul(S.hole+9*(S.tour?.length||0),0x662bca1))>>>0)/4294967296*.4
 P.focus=3+(teeSkill.teeFocus||0)+Number(has(7))+P.banked;P.banked=0;P.base=P.focus
 P.fx={power:P.warm,reduce:P.warm,echo:0,hops:0,ignore:0,curve:0,loft:0,trim:0,extraSpread:0,cast:0};P.warm=0
 delete P.plan;autoClub()
 if(assets.length&&!isRival()&&harmony().counts.some(v=>v>=2))setPulse()
 if(assets.length&&!isRival()&&(P.focus>3||P.bonusCards||P.items.length||P.fx.power))
  powerPulse={fx:P.fx,at:clock}
}
function autoClub(){
 P.pointAim=false;P.approach=false;P.aim={...defaultTarget()};let d=dist(P.ball,map.sound?P.aim:pin)
 // Prefer a club that can reach the pin, then the shortest excess carry.
 let k=0,err=1e9
 for(let i=0;i<3;i++){
  let r=statisticsAt(i).range,v=r>=d?(r-d)*.2:abs(d-r)+12
  if(v<err){k=i;err=v}
 }
 // Respect the chosen model in each slot between shots.
 // Choose the closest carry on both short holes, including the Dwarf's bonus.
 if(map.par===3&&dist(P.ball,tee)<1)
  k=abs(statisticsAt(1).range-d)<abs(statisticsAt(0).range-d)?1:0
 P.club=k
 if(!P.fx.cast)refreshEquipment()
 resetAim(defaultTarget())
 if(isRival()&&map.sound&&defaultTarget()!==pin){
  P.effort=soundLinePower(k,defaultTarget());P.full=P.effort>=1;updateView()
  if(!landing(stats(),0,0).penalty)return
 }
 openLine()
}
// When the initial line runs directly into a trunk or penalty, offer
// a playable direction with the same club. Never redirect a player's aim or
// a shot at the green. Use fixed samples so previewing consumes no game RNG.
function openLine(){
 const start=stats(),d=dist(P.ball,pin)
 if(start.canCheck)return
 const blocked=o=>o.penalty||o.block>=0
 // Start the player's aim from the same first-contact samples as the ring.
 const probe=isRival()?landing:firstLanding
 const initial=nearbyTrees(start),centerShot=probe(start,0,0,initial)
 const atTee=dist(P.ball,tee)<1
 if(atTee&&centerShot.label==='Green')return
 if(!blocked(centerShot)&&(!atTee||['Fairway','Green'].includes(centerShot.label))){
  if(!atTee||!planningSamples.some(([x,y])=>probe(start,x,y,initial).penalty))return
 }
 const a=atan2(start.a.y,start.a.x)
 let best=null,bestScore=Infinity
 for(let deg=2;deg<=(centerShot.block>=0?82:36);deg+=2)for(let sign of [-1,1]){
  const r=a+sign*deg*PI/180,dir={x:cos(r),y:sin(r)}
  const goal={x:P.ball.x+dir.x*start.range,y:P.ball.y+dir.y*start.range}
  const shot=statisticsAt(P.club,currentClub(),goal,false,1,currentSkill(),start.pointAim),indices=nearbyTrees(shot),center=probe(shot,0,0,indices)
  if(blocked(center)||dist(center.q,P.aim)>=dist(P.ball,P.aim))continue
  let risk=0
  for(const [u,v] of planningSamples){
   const o=probe(shot,u,v,indices)
   risk+=o.penalty?24:o.block>=0?14:0
  }
  const score=deg+risk*4/planningSamples.length+(center.label==='Rough'?34:center.label==='Sand'?40:center.label==='Fringe'?23:0)
  if(score<bestScore){bestScore=score;best={x:P.ball.x+d*dir.x,y:P.ball.y+d*dir.y}}
 }
 if(best){
  if(!blocked(centerShot)&&centerShot.label==='Fairway'&&bestScore>=24)return
  P.aim=best;P.full=false;updateView()
 }
}
function resetAim(target=pin,pointAim=false,lock=false){
 if(lock||!pointAim||target!==P.aim)P.aimMark=null
 P.effort=1;P.pointAim=pointAim;P.aim={...target};P.full=!pointAim
 P.approach=P.club===2&&lock&&stats().canCheck
 scouting=false;updateView()
}
function inIntermission(){return returnStack.includes('reward')||returnStack.includes('tally')}
function changeClub(i){
 const next=(i+3)%3,town=inIntermission()
 if(!allowClub(currentClub(next)))return false
 P.club=next;if(town){tone(360,.12);checkpoint();return true}
 refreshEquipment()
 // Changing the club changes its range, never the player's grip.
 P.approach=false;scouting=false;updateView();easeCourseView(.32);tone(360,.12);checkpoint()}
function costAt(card,fx,extraDiscount,b,hand=P.hand){
 const price=spells[card.id][1]
 if(price>=9||isHex(card.id))return price
 const free=!fx.cast&&firstSpell()
 const bonus=(free?b.first||0:0)+(price>=2&&!fx.usedBig?b.firstBig||0:0)
 const usual=bellTurn()&&free?0:max(0,price-(card.discount||0)-extraDiscount-Number(has(4)&&free)-bonus-(free?orb().fx.discount||0:0))
 return usual+Number(heldHex(hush,hand))
}
function cost(card){return costAt(card,P.fx,0,castGear())}
// A mulligan rewinds the lie and on-course consequences, not the new hand or purchases.
const lieKeys=['ball','strokes','pass','retee','broken','shotsTaken','hazards','blockedCount','riverCount','roundStats','setGold','goldvein','clubGold','spores']
function snapshotLie(){return clone(Object.fromEntries(lieKeys.map(k=>[k,P[k]])))}
function footLie(sign){
 let a=stats().a,q={x:P.ball.x-sign*a.y*10,y:P.ball.y+sign*a.x*10}
 if(['Water','Beyond','Green'].includes(lie(q))||trees.some(t=>dist(t,q)<(t.layers?.[0].r??t.r)))return null
 return q
}
function forgetDiscard(card){
 if(!card||isHex(card.id))return false
 const i=P.discard.indexOf(card)
 if(i<0)return false
 P.discard.splice(i,1)
 const j=P.deck.findIndex(q=>card.serial?q.serial===card.serial:q.id===card.id)
 if(j>=0)P.deck.splice(j,1)
 return true
}
function exileCard(card){
 P.exile.push(card)
 if(castGear().exile)P.focus++
}
function castBlocker(card,v=cost(card)){
 const id=card.id
 if(!spells[id]||retiredCards.has(id))return 'This card has been retired.'
 if(isHex(id)&&!heldHex(id))return 'This curse has faded.'
 if(P.focus<v&&isHex(id))return 'Discarding this curse costs '+v+' Focus. You can still swing.'
 if(P.focus<v)return 'You need '+v+' Focus for '+spells[id][0]+'.'
 if((id===14||groveFx(id)?.double)&&!hopReady())return 'Add Hop first, then double it.'
 if((id===19||id===35||groveFx(id)?.recall)&&!P.discard.some(ordinaryCard))return 'No eligible discards yet.'
 if(id===29&&!P.lastLie)return 'Play a shot before taking a mulligan.'
 if(groveFx(id)?.foot&&!footLie(1)&&!footLie(-1))return 'Neither side has a playable lie.'
 return ''
}
// Use the same resolution for a cast and a card inspection. In a preview
// P and the shuffle cursor are private. Never reveal future card identities.
function resolveCast(i,v,trial=null){
 const card=P.hand[i],id=card.id,f=P.fx
 if(isHex(id))return releaseCurse(i,v)
 // Test a printed condition once, before any rebate, gear or double cast.
 const woodland=groveCard(id)?woodlandEffect(id,v):null
 const take=trial?n=>{
  while(n-->0){
   if(!recycleHand(trial))break
   const next=P.draw.shift()
   P.hand.push(isHex(next.id)?{...next,unknown:true}:next);trial.drawn++
  }
 }:draw
 const choose=trial?k=>trial.choice=k:k=>screen=k
 const notify=trial?()=>{}:toast
 P.focus-=v;P.hand.splice(i,1)
 if(!trial){
  f.faces=[...castHistory(),id]
 }
 const equipment=castGear(),twice=equipment.twice&&!f.cast
 // Keep only the resolved print details that a spell ID cannot describe.
 // Conditional cards must remember their trigger before hand and Focus
 // change. Index by cast, so identical prints and interleaved curses work.
 if(!trial&&(twice||card.charm||card.level>1||groveSpecs[id-groveFirst]?.word)){
  const stamps=f.stamps??={}
  stamps[f.faces.length-1]={id,level:card.level,branch:card.branch,charm:card.charm,twice:!!twice,
   active:!!woodland&&woodland!==groveFx(id)}
 }
 P.played++;f.cast++
 const big=spells[id][1]>=2
 if(big)f.usedBig=true
 delete card.discount
 if([9,13,19,34,35,37,38].includes(id)||groveFx(id)?.exile)exileCard({...card,used:true})
 else P.spent.push(card)
 if(big&&equipment.bigDraw)take(1)
 for(let pass=0;pass<(twice?2:1);pass++){switch(id){
 case 1:f.power+=.10;break
 case 2:f.reduce+=.10;break
 case 3:f.echo++;break
 case 4:take(1);f.reduce+=.05;break
 case 5:take(3);if(P.hand.some(ordinaryCard))choose('lock');break
 case 6:f.ignore++;break
 case 7:f.hops++;break
 case 8:f.power+=.3;f.extraSpread+=.05;break
 case 9:P.focus++;break
 case 10:f.reduce+=.5;break
 case 12:f.power+=.7;f.extraSpread+=.2;break
 case 13:P.gold+=15;notify('+'+(15+(gilding(card)?.gold||0))+' gold');break
 case 14:doubleHop();break
 case 16:f.hops+=2;take(2);break
 case 17:f.hops+=2;f.reduce+=.1;break
 case 18:for(let a of P.hand)if(ordinaryCard(a))a.discount=(a.discount||0)+1;break
 case 19:choose('forget');break
 case 20:f.curve+=25;break
 case 21:f.curve-=25;break
 case 24:f.rough=true;break
 case 25:P.warm+=.30;break
 case 26:f.echo+=3;break
 case 28:take(2);f.rough=true;break
 case 29:if(trial)choose('replay');Object.assign(P,{pass:-1,retee:false},clone(P.lastLie));P.lastLie=null;P.replaceBall=false;P.loss='';autoClub();break
 case 30:f.loft+=12;f.power-=.05;break
 case 31:f.circle=(f.circle||0)+2;break
 case 32:f.power-=.25;f.reduce+=.20;break
 case 33:if(lie(P.ball)=='Sand')P.focus++;f.sand=true;break
 case 34:f.bank=true;break
 case 35:choose('recall');break
 case 36:f.circle=(f.circle||0)+4;break
 case 37:P.spores=false;take(1);break
 case 38:{let n=P.hand.length;for(let a of P.hand)delete a.discount;P.discard.push(...P.hand);P.hand=[];if(!trial)resetHandMotion();take(n+1);break}
 case 39:f.safe=true;break
 case 40:f.extraCarry=(f.extraCarry||0)+8;take(1);break
 case 41:f.power+=min(3,f.cast-1)*.08;break
 case 45:f.power+=.2;f.reduce+=.30;break
 case 46:if(P.hand.some(ordinaryCard)){P.exchange=[];choose('exchange')}break
 case 47:f.bullseye=(f.bullseye||0)+1;break
 case 48:f.bullseye=(f.bullseye||0)+2;f.reduce+=.10;break
 default:if(woodland)castGroveCard(id,take,choose,notify,woodland)
  }
  applyInk(card,take)
  applyCharm(card,take)
 }
}
function play(i){
 const card=P.hand[i]
 if(!card)return
 const v=cost(card),reason=castBlocker(card,v)
 if(reason)return toast(reason)
 clearCardFocus()
 const before=isRival()?null:cardValues()
 const word=activeWord(card,v)
 startCast(card,i,v,word);undo.push(clone(S))
 resolveCast(i,v)
 fireCast(card,before)
 markCast(before,card.id,false,word)
 page=0;updateView();easeCourseView(.31)
 if(isHex(card.id))breakChime()
 else {cueBell('spell');chord([540,810,1080])}
 checkpoint()
}
// Positions identify duplicate copies independently and survive a mid-choice save.
function toggleExchange(i){
 if(screen!=='exchange'||!P.hand[i]||!ordinaryCard(P.hand[i]))return
 const at=P.exchange.indexOf(i)
 if(at<0)P.exchange.push(i)
 else P.exchange.splice(at,1)
 tone(at<0?640:420,.075);checkpoint()
}
function changeExchangeAll(){
 if(screen!=='exchange')return
 const eligible=P.hand.flatMap((a,i)=>ordinaryCard(a)?[i]:[])
 P.exchange=P.exchange.length===eligible.length?[]:eligible
 tone(580,.085);checkpoint()
}
function confirmExchange(){
 if(screen!=='exchange')return
 const keep=[],out=[]
 P.hand.forEach((q,i)=>(ordinaryCard(q)&&P.exchange.includes(i)?out:keep).push(q))
 P.hand=keep
 delete P.exchange
 for(const card of out)delete card.discount
 // Draw available alternatives first. Only recycle the exchanged cards
 // if there are too few other cards to complete the exchange.
 const available=min(out.length,P.draw.length+P.discard.length)
 draw(available)
 P.discard.push(...out)
 draw(out.length-available)
 finishChoice()
 if(out.length)chord([450,675,900])
}
function revert(){
 if(!undo.length)return
 const before=cardValues(),id=rackHistory().at(-1)
 playedCards=[]
 let old=P
 S=undo.pop();P=S.players[S.turn]
 if(dist(old.ball,P.ball)<.001)for(let k of ['selected','club','aim','pointAim','full','approach','effort'])P[k]=old[k]
 resetHandMotion();markCast(before,id,true)
 tone(360);updateView();easeCourseView(.27);checkpoint()
}
// Only the rival score panel can move aside to use the foot of the view.
let rivalWing=false
function updateView(){
 if(projectingCast)return
 // A cast, exchange, undo or restored hand can shorten the wedge. Once
 // the cup is out of reach, only a new player action may engage it again.
 if(P?.approach&&!flight&&!isRival()&&(P.club!==2||!stats().canCheck)){
  P.approach=false;cupFlash=null
 }
 rivalWing=false
 if(screen==='pick'&&choices.length&&!isRival()){camGoal=frameChoices(choices);return}
 if(overview){
  // A driver can carry beyond the edge of a short hole. Include the
  // full-power sight in the camera bounds without changing the survey
  // used by the minimap, the flight or the drag's frozen camera.
  const b=playingFrame(),top=44,bottom=H-108
  const st=sight(),g=touchdown(st),r=st.radius
  const x0=min(b.left,g.x-r),x1=max(b.right,g.x+r)
  const y0=min(b.top,g.y-r),y1=max(b.bottom,g.y+r)
  const z=min((bottom-top)/(y1-y0),(W-580)/(x1-x0))
  camGoal={x:(x0+x1)/2,y:(y0+y1)/2+(H-top-bottom)/2/z,z}
  return
 }
 if(scouting)return
 if(flight?.putting){
  const a=flight.from
  const z=min(18.8,(W-206)/(abs(pin.x-a.x)+8),(H-260)/(abs(pin.y-a.y)+12))
  camGoal={x:(a.x+pin.x)/2,y:(a.y+pin.y)/2+42/z,z};return
 }
 // Frame the lie and the entire projected flight in the space between the
 // HUD and the hand. Spare room above the landing ring keeps the pin visible.
 const st=flight?.st||sight(),p=P.ball,r=st.radius
 const g=touchdown(st),b=st.goal
 // Keep the aim ring and the projected impact area in view together.
 let left=min(p.x-8,min(b.x,g.x)-r),right=max(p.x+8,max(b.x,g.x)+r)
 let topY=min(p.y-9,min(b.y,g.y)-r),bottomY=max(p.y+3,max(b.y,g.y)+r)
 if(min(dist(g,pin),dist(b,pin))<r+48){
  left=min(left,pin.x-17);right=max(right,pin.x+17)
  topY=min(topY,pin.y-max(12,map.scale*61));bottomY=max(bottomY,pin.y+15)
 }
 const arc=flightArc(p,g,st.peak,st.bend,true)
 for(let i=1;i<=24;i++){
  const u=pointOnArc(arc,i/24)
  left=min(left,u.x);right=max(right,u.x)
  topY=min(topY,u.y-u.height);bottomY=max(bottomY,u.y)
 }
 if(flight?.opts){
  for(const shot of flight.opts)for(const {x,y} of shot.points){
   left=min(left,x-r);right=max(right,x+r);topY=min(topY,y-r);bottomY=max(bottomY,y+r)
  }
 }
 // Keep the arc between the map on the left and Focus on the right.
 const rival=isRival(),span=right-left,rise=bottomY-topY
 // Reserve the outside enamel, cardinal points and a narrow air gap.
 // A large spread or reduced carry can otherwise clip the north point.
 const leftEdge=rival?43:291,rightEdge=rival?43:291
 // Leave a steady clearance for the golfer and the effect strip, even
 // before the first card is cast or while the hand is sliding together.
 // Drawing more cards changes their size, never the aiming camera.
 const bottom=(rival?H-188:handTop(normalPrintWidth())-68)-(bottomY>p.y+3?23:0)
 const fit=top=>min(15.6,(bottom-top)/rise,(W-leftEdge-rightEdge)/span)
 const offset=z=>rival?0:max(0,leftEdge-W/2+span*z/2)
 const mid=(left+right)/2,probe=fit(39)
 const center=W/2+offset(probe)+(g.x-mid)*probe
 const past=max((S.practice?465:310)-(center-r*probe),center+r*probe-(W-303))
 let top=rival?98:39+106*clamp(past/96,0,1)
 // On a return chip the ball can be the highest object in the shot.
 // The head and crest need a screen-space margin above it, even at full zoom.
 if(!rival){
  for(let pass=0;pass<3;pass++){
   const height=walkHeight(fieldFigure(fit(top)))
   top=max(top,ceil(height+17-(p.y-topY)*fit(top)))
  }
 }
 const z=fit(top)
 // A rival has no visible hand. Their score panel can move to the left
 // to show more of the drive when the lie is near the bottom edge.
 if(rival&&p.y>g.y&&bottomY<=p.y+3.1){
  const side=(g.x-p.x)/max(1,p.y-g.y)
  const slot=W/2+(side>1.4?-360:side>1.1?-225:side>.46?-67:side<-.83?234:91)
  let close=min(15.6,(slot-43)/(p.x-left),(W-slot-rightEdge)/(right-p.x),(H-147)/rise)
  if(slot+(left-p.x)*close<519)close=min(close,(H-172)/rise)
  if(slot+(right-p.x)*close>W-292)close=min(close,(H-199)/rise)
  if(slot>=605&&close>1.018*z){
   rivalWing=true
   camGoal={x:p.x-(slot-W/2)/close,y:bottomY-(H/2-49)/close,z:close}
   return
  }
 }
 camGoal={x:mid-offset(z)/z,y:(topY+bottomY)/2+(H-top-bottom)/2/z,z}
}
function scrollHole(delta,dx=0){
 if(screen||flight||journey||!(delta||dx))return
 // Scouting translates the current camera. It never takes over the aim.
 if(!scouting){overview=false;scouting=true;camGoal={...cam}}
 const {z,x,y}=camGoal,b=map.atlas
 const pan=(at,by,lo,hi)=>clamp(at+by/z,min(at,lo),max(at,hi))
 camGoal={x:pan(x,dx,b.x,b.x+b.w),y:pan(y,delta,b.y,b.y+b.h),z}
}
function returnView(){scouting=false;overview=false;updateView();easeCourseView(.38,false,true)}
function aim(p){
 if(dist(p,P.ball)<.001)return
 P.aim={x:p.x,y:p.y}
 P.pointAim=true
 // Direction and power are independent. Only the explicit wedge
 // action can trade additional spread for a lock on the cup.
 P.approach=false;P.aimMark=null
 P.full=false
}
function swing(){
 if(screen||flight||journey||witchActive())return
 if(scouting||overview){returnView();clearRuler();return}
 clearRuler()
 launchShot()
}
function extraGreenBall(st,o){
 return !!(st.greenEcho&&(o.holed||o.putts>0&&(st.greenEcho===1||o.putts===1)))
}
function launchShot(){
 let st=stats()
 if(!st.travel){toast('Raise power to swing.');return}
 P.before=snapshotLie();P.banked=P.fx.bank?min(2,P.focus):0
 trackSwing(st)
 let opts=st.mirror?mirrorShot(st):[calcLanding(st)]
 const more=extraGreenBall(st,opts[0])
 for(let i=0;i<st.echo+Number(!!more);i++)opts.push(calcLanding(st))
 for(const o of opts)o.golfer=heroId()
 const impacts=waterImpacts(opts,st)
 const falls=map.chasm?opts.map(o=>chasmFall(o,st)):[]
 const length=max(...opts.map(o=>flightDuration(o,st)),...impacts.map(a=>a.time+a.length-.18),
  ...falls.map(f=>f?f.time+f.seconds:0))
 flight={start:clock,opts,st,len:length+(opts.some(o=>o.holed)?.32:0),impacts,falls,hit:false}
 updateView();if(assets.length)filmShot()
 P.spores=false;P.loss='';P.replaceBall=false
 tipUntil=0;undo=[];tone(190,.25,0,'triangle',.08,75)
}
function flightDuration(o,st){return o.arcs.reduce((t,a)=>t+legDuration(a,st),0)}
function finishFlight(){
 if(flight?.matchPutt){finishMatchPutt();return}
 ballMarks(flight)
 if(!S.trial&&!isRival())for(const o of flight.opts)o.report=describeResult(o,flight.st)
 const far=flight.st.farthest
 let opts=flight.opts;flight=null
 // Only the resulting lies belong to a saved Echo or scramble choice.
 for(const o of opts){keepTrace(o);delete o.arcs}
 resolveBatch(opts,far)
}
function resolveBatch(opts,far=heldHex(mirrorbane)){
 if(far&&opts.length>1){
  const selected=farthestLie(opts)
  if(!isRival()&&assets.length)toast('Mirrorbane  •  Farthest ball kept',2.4)
  return settle(selected)
 }
 if(opts.length===1)return settle(opts[0])
 const holed=opts.find(o=>o.holed)
 if(holed)return settle(holed)
 // Only a ball that finished on the green has an automatic putt count.
 if(isRival()&&opts.every(o=>o.putts>0)){
  const best=opts.reduce((a,b)=>{
   if(a.putts!==b.putts)return a.putts<b.putts?a:b
   return yards(b.q,pin)<yards(a.q,pin)?b:a
  })
  return settle(best)
 }
 choices=opts;screen='pick';buttons=[];scouting=overview=false;updateView();checkpoint()
}
function settle(o){
 pickRecorded(o)
 choices=[];screen=''
 if(gophersEnabled&&o.gopher&&assets.length){gopherVisit(o);return}
 if(o.label==='Water')reactToShot(o,false,()=>beginResult(o))
 else beginResult(o)
}
function commitStroke(o){
 const from=P.ball
 honourResult(o)
 P.lastLie=P.before;P.before=null
 P.clubGold=(P.clubGold||0)+shotGold(o)
 if(!S.trial)recordLie(o)
 swingHistory(o);trackLie(o);P.shotsTaken=(P.shotsTaken||0)+1
 P.ball=o.q;P.strokes+=1+o.penalty;P.broken.push(...o.broken)
 if(o.penalty)P.hazards++
 const wealth=harmony().coin
 if(wealth>=2)P.setGold=max(P.setGold||0,wealth>=3?9:5)
 // Spending here counts a swing once even with Scramble, Hop or a penalty.
 useBallHit()
 // Only the chosen ball counts. Previews, other Echo balls and club
 // changes neither grant nor spend the next shot's pass.
 P.retee=o.label==='Beyond'
 P.pass=o.block??-1
 if(o.block>=0)P.blockedCount++
 if(sharedHole()){
  P.puttsLeft=P.autoPuts=o.putts||0
  if(o.holed||!o.putts&&P.strokes>=par+5){
   if(!o.holed)P.strokes=par+5
   endHole(o.holed,from);return
  }
  P.needsHand=!P.puttsLeft
  P.turnNote=P.retee?'Out of bounds  •  +2 strokes  •  Re-tee':o.penalty?'Water  •  +1 stroke':o.waterSave?'Lifeline  •  Ball saved':''
  tone(o.penalty?140:410,.12)
  passTurn(from)
  return
 }
 if(o.putts){let puts=o.putts;P.strokes+=puts;P.autoPuts=puts
 if(typeof assets=='undefined'||!assets.length){endHole(true);return}
 const first=puttTarget(P.ball,puts)
 flight={putting:true,golfer:o.golfer,start:clock,from:P.ball,first,...puttSequence(P.ball,first,puts>=2,puts===3),chimed:false}
 tipUntil=0;overview=false;updateView();easeCourseView(.32);tone(524,.16);return}
 if(o.holed||P.strokes>=par+5){if(!o.holed)P.strokes=par+5;endHole(o.holed);return}
 if(o.penalty){toast(P.retee?'Out of bounds  •  +2 penalty strokes  •  Back to the tee':'Water  •  +1 penalty stroke',3);tone(140,.32,0,'triangle',.14,44)}
 else tone(410,.11)
 for(let e of P.exile)e.used=false
 overview=false;beginTurn();easeCourseView(.49,true);queueHighlight()
 if(P.loss)toast(P.loss+(o.penalty?(P.retee?'   •   OB +2':'   •   Water +1'):''),3.1)
 if(o.waterSave)toast('Lifeline   •   Ball saved. Replay from the same lie.')
 else if(o.block>=0)toast(o.label+' hit  •  Your next shot can pass through it.',2.8)
}
function fmt(n){return n<10?n.toFixed(1):String(round(n))}
function spreadYards(n){return String(round(n*10)/10)}
function signed(n){return n>0?'+'+n:n==0?'E':String(n).replace('-','−')}
function strokeCount(n){return n+(n===1?' stroke':' strokes')}
function result(d){return d< -3?'Condor':(['Albatross','Eagle','Birdie','Par','Bogey','Double bogey','Triple bogey'][d+3]||signed(d))}
const payouts=[['Albatross or better',75],['Eagle',50],['Birdie',25],['Par',15],['Bogey or worse',5]]
const payoutTier=d=>clamp(3+d,0,payouts.length-1)
function baseGold(d){return payouts[payoutTier(d)][1]}
function endHole(holed,from=P.ball){
 let d=P.strokes-par
 if(holed&&!P.autoPuts)parts.push({type:'win',start:clock,col:gold,x:W/2,y:H/2});P.score+=d;P.scores.push(d);P.holed=holed
 P.gain=baseGold(holed?d:5)
 P.gearBonus=(P.roundStats?.featGold||0)+(holed?P.setGold||0:0)+(has(3)?24:0)+(P.goldvein||0)+(P.clubGold||0)+(holed?(P.finishBonus||0):0)
 P.paid=false;creditHoleBonus(P);completeContract(d);endCurses()
 if(S.practice){
  if(map.authored&&trialBook)trialBook.marks[S.hole]={n:P.strokes,par,holed:P.holed}
  payMarshal();screen='practiceDone';undo=[];queueHighlight(true);chord([440,554,660,880]);return}
 if(sharedHole()){
  holdPosition(P,from)
  if(holed)P.ball={...pin}
  if(!finishedHole(1-S.turn)){passTurn(from);return}
  S.turn=0;P=S.players[0];S.firstShot=null
  resetPairView()
  if(campaignDuel())settleChallenge()
 }
 postField();postResult();undo=[];showTally();queueHighlight(true)
}
// One offer per posted score. Use a private stream so looking at a card,
// opening the map or resuming the tally cannot change the shop or wind.
function scoreOffer(saved=[]){
 const ids=[...new Set(saved.filter(playablePrint))].slice(0,3)
 const random=rng(S.seed^Math.imul(layoutIndex()+1,0x6c078965))
 const pool=cardPool.filter(id=>!ids.includes(id))
 while(ids.length<3)ids.push(pool.splice(floor(random()*pool.length),1)[0])
 // Offer a merit print once per run. Never reroll a posted choice, or
 // take an RNG draw from the next hole, even when reloading the tally.
 if(!saved.length&&P.holed&&!S.practice&&!S.trial&&!isRival()){
  const eligible=myths.find((id,j)=>P.roundStats?.feats?.[lostMerits[j]]&&!P.legendOffers?.includes(id))
  if(eligible){
   (P.legendOffers??=[]).push(eligible)
   ids[2]=eligible
  }
 }
 return {ids,done:false,pick:null}
}
function advanceFromCard(id=null){
 if(screen!=='tally'||!P.offer||P.offer.done)return
 if(id!=null){
  if(!playablePrint(id)||!P.offer.ids.includes(id))return
  P.deck.push(newPrint(P,id));receivePrint(P.deck.at(-1))
  P.offer.pick=id
  if(mythic(id))archivePending=true
 }
 P.offer.done=true
 // Previously saved Glade visits may already have a purse, wagers and a
 // recorded nine. Preserve all of them when moving the old choice here.
 if(P.sale){
  screen='reward';returnStack=[];stockForStop();arriveMarket();checkpoint();return
 }
 if(campaignDuel())finishChallenge()
 if(isLastHole()&&(S.mode!==3||S.turn)){
  const tour=onTour(),player=S.players[0]
  const failed=S.mode===4?player.score>=S.players[1].score:tour?!madeCut():S.mode<2&&player.score>0
  S.failed=failed
  if(tour)S.tour.push({nine:S.nine,score:player.score,cut:cutByCourse[S.nine],scores:player.scores.slice()})
  if(S.format)endFixture()
  else saveScore()
  if(!advancing()){
   payMarshal();screen='end'
   chord(S.failed?[380,302,225]:[440,554,660,880,1108]);checkpoint();return
  }
 }
 screen='reward';shopPage=0;undo=[]
 openStock()
 chord(advancing()?[523,659,784,1047,1319]:[523,659,784,1047]);checkpoint()
}
function nextHole(){
 if(screen!=='reward'||finalStop()&&S.mode!==3)return
 if(!P.sale||!P.offer?.done||treePending())return
 if(!P.paid){goStand(stands[0]);return}
 const next=nextTee()
 if(S.mode===3)S.turn=1-S.turn
 if(next.nine!==S.nine){
  // Preserve the golfer and inventory. Only scoring and the guest rotation
  // start afresh. A wager or duel booked at the turn applies to hole one.
  const previous=campGuest()
  if(S.format){S.through=(S.through||0)+P.scores.length;stepBoard()}
  S.nine=next.nine
  P.score=0;P.scores=[]
  S.campOrder=[];planCampGuests(previous)
 }
 S.hole=next.hole
 startHole()
}
function saveScore(){
 let rows=read('scores',[])
 for(let [i,p] of S.players.entries())if(S.mode!==4||!i)rows.push({nine:S.nine,rival:S.mode===4?S.heroes[1]:null,mode:S.mode,date:S.date,score:p.score,holes:p.scores.length,cut:onTour()?cutByCourse[S.nine]:null,failed:S.failed,tied:S.mode===4&&p.score===S.players[1].score,player:i+1})
 storeData('scores',rows.slice(-200))
}
// These original tree lists preserve the identity of a passed or broken
// obstacle when a saved game crosses multiple course revisions.
const olderPlantings={"2":{"pre38":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63],"pre42":[0,1,2,3,-1,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,-1,43,-1,44,-1,45,46,-1,47,-1,48,49,50,51,52,53,54,55,56,57],"treeMap":[0,1,2,3,4,5,6,7,8,9,10,11,-1,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,-1,35,36,37,38,39,40,41,42,-1,43,44,45,46,47,48,49,-1,50,51,52,53,54,55,-1,56,57,-1,58,59,60,61,-1,62,63],"pre44":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,-1,-1,16,17,18,19,20,21,-1,-1,22,23,24,25,26,-1,27,28,29,30,-1,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51]},"15":{"pre38":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],"pre42":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],"treeMap":[0,1,-1,2,-1,3,4,-1,-1,-1,5,6,7,-1,8,-1,9,-1,-1,-1,10,-1,11,-1,12,-1,13,14,15,16,-1,17,-1,18,-1,-1,-1,-1,19,-1,20,21,22,23,-1],"pre44":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,-1,21,22,23]},"21":{"pre38":[0,1,2,3,4,5,6,7,-1,8,-1,-1,-1,-1,-1,-1,-1,-1,9,-1,10,-1,-1,-1,11,-1,-1,-1,-1,-1,-1,12,-1,-1,-1,-1,-1,13,-1,-1,14,15,16,17,18,19],"pre42":[0,1,2,3,4,5,6,7,8,-1,-1,-1,9,10,11,12,13,14,15,16],"treeMap":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,-1,38,39,40,41,42,43,44,45],"pre44":[-1,-1,-1,-1,0,-1,-1,-1,-1,-1,-1,5,-1,-1,8,9,10]},"23":{"pre38":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22],"pre42":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,-1,17,18,-1,19,-1],"treeMap":[0,1,2,3,4,5,6,7,8,9,10,11,-1,12,13,14,15,16,17,18,19,20,21,22],"pre44":[-1,-1,-1,-1,-1,5,-1,-1,9,-1,-1,-1,-1,-1,-1,-1,-1,12,14,-1]}}
function restoreRun(data){
 witchPass=cupFlash=null
 cleanLegacyPiles(data)
 highlight=null
 bookNews=[];newsUntil=0
 shotRecord=null;titleOpen=false;S=data.S;P=S.players[S.turn];screen=data.screen;overview=false;flight=null;scouting=false;speedUp=false;returnStack=[];moveKeys.clear();tipUntil=0;parts=[];choices=data.choices||[];undo=data.undo||[]
 // Discard retired conditions on both resume and card undo.
 for(const state of [S,...undo]){
  // Retired daily and scramble saves resume as a solo round. Keep scores,
  // ownership and played cards. A paid campfire stake becomes free on load.
  if(state.mode===1||state.mode===2){
   if(state.mode===2&&state.side)state.heroes[0]=state.heroes[1]
   state.mode=0
  }
  delete state.side;delete state.pending;delete state.relay
  if(state.challenge?.stake!=null){
   if(!state.challenge.result)state.players[0].gold+=state.challenge.stake
   delete state.challenge.stake
  }
  for(const g of state.players){
   bagFor(g)
   if(g.equipmentFocus==null){g.equipmentFocus=(!g.strokes||g.retee)?ballInfo(g.balls[g.slot]).fx.teeFocus||0:0;g.bonusCards=0}
   // A mulligan can move the lie, but must never refill the ball bag.
   for(const snap of [g.before,g.lastLie])if(snap){delete snap.balls;delete snap.slot;delete snap.ballType}
   delete g.guide;g.relics??=[];g.victories??={}}
  state.heroes=readyHeroes(state.heroes,state.mode,campaignDuel(state))
  if((state.version||0)<38){
   if(state.nine===2&&!state.practice)state.legacyHighlands=true
   if(state.nine===2&&state.practice&&state.hole>=9){state.nine=3;state.hole-=9}
   delete state.wind
  }
  if(state.mode===0&&!state.practice&&!state.legacyHighlands&&data.screen!=='end')state.tour??=[]
  delete state.climate
  if(state.version<37){
   if(state.mode===0&&state.campOrder){
    // Preserve the visitor already on screen and introduce the Knight in the next rotation.
    state.campOrder=state.campOrder.slice(0,state.hole+Number(data.screen==='reward'))
   }
   const g=state.players[1]
   if(g?.fx&&state.heroes[1]===4&&(!g.strokes||g.retee))g.fx.ignore=max(0,g.fx.ignore-1)
  }
  for(const {fx} of state.players){
   if(!fx)continue
   // Migrate only active effects. Completed shots retain their saved lies.
   if(fx.stop)fx.circle=(fx.circle||0)+2
   if(fx.run)fx.extraCarry=(fx.extraCarry||0)+8
   delete fx.stop;delete fx.run
  }
 }
 // A Glade save needs the score and terrain, not a full render of the last hole.
 loadCourse(screen!=='reward');courseTime=data.courseTime||0
 // In-flight recovery passes in earlier saves refer to the old tree list.
 const prior=olderPlantings[layoutIndex()]||map
 const remap=i=>prior.treeMap[i]??-1
 const indices=list=>list.map(remap).filter(i=>i>=0)
 if((S.version||0)<33)for(const o of choices){
  o.block=remap(o.block);o.broken=indices(o.broken||[]);o.bypassed=indices(o.bypassed||[])
 }
 for(const state of [S,...undo])if((state.version||0)<33){
  for(const g of state.players)for(const v of [g,g.lastLie,g.before])if(v){
   v.pass=remap(v.pass);v.broken=indices(v.broken||[])
  }
  state.version=33
 }
 // A new split on The Gauntlet removes tree 4. Pre-47 saves already
 // use the full conversion from the original planting to today's trees.
 // Match old trees by their exact ground position when the banks change.
 const pre55={"9":[-1,-1,-1,-1,0,1,2,3],"20":[0,1,2,3,4,5,6,7,8,9,10,11,-1,12,-1,-1,13,14,15,16],"22":[-1,0,1,2,3,4,5,6,7,8,9,10,11,13,-1,14,15,16,17,18,19,20,21],"26":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17,18,19,20,21,22,23,24,25,26,27,28],"30":[0,1,2,3,4,5,6,7,8,-1,-1,-1,-1,9,10,11],"31":[-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21],"32":[0,1,2,3,4,5,-1,-1,-1,6,-1,-1,7,8,9,10,11,12,13,14,15,16]}[layoutIndex()]
 const pre54={"22":[0,1,2,3,4,5,6,7,8,9,10,11,12,-1,13,-1,-1,14,15,16,-1,17,18,19,20,21,22],"26":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,-1,16,17,-1,18,19,20,21,22,23,24,25,26,27],"30":[0,1,2,3,4,6,7,-1,8,9,10,11,-1,-1,-1,-1,13,-1,-1,-1,15],"31":[0,1,2,3,4,5,6,7,8,9,10,-1,11,12,-1,13,14,-1,15,16,17,18,19,20,21,22]}[layoutIndex()]
 const pre52=layoutIndex()===27?[0,1,2,3,-1,4,5]:null
 for(const [version,ids] of [[38,prior.pre38],[42,prior.pre42],[44,prior.pre44],[47,map.pre47],[52,pre52],[54,pre54],[55,pre55]]){
  const applies=state=>(state.version||0)<version&&(version<52||state.version>=47)
  if(!ids)continue
  const id=i=>ids[i]??-1
  const fix=o=>{
   if(!o)return
   for(const k of ['pass','block'])if(o[k]!=null)o[k]=id(o[k])
   for(const k of ['broken','bypassed'])if(o[k])o[k]=o[k].map(id).filter(v=>v>=0)
  }
  for(const state of [S,...undo])if(applies(state)){
   fix(state.firstShot)
   for(const p of state.players)for(const v of [p,p.before,p.lastLie])fix(v)
  }
  if(applies(S))for(const o of choices)fix(o)
 }
 for(const state of [S,...undo]){
  const version=state.version||0
  // Scores are stored relative to par. Keep the same stroke total for
  // both players when a round has already passed the old par-three 16th.
  if(version<41&&state.nine===1){
   for(const player of state.players)if(player.scores[6]!=null){
    player.scores[6]--;player.score--
   }
  }
  const index=layoutIndex(state)
  const resized=version<44&&(index===15||index===23)
  const newWater=version<44&&(index===21||index===23)
  const newChasm=!!map.chasm&&version<(map.ravineBridge?53:55)
  if(version<39||resized||newWater||newChasm){
   // Preserve the exact location on the artwork for each historic length.
   const original=index===23?209:version<38?192:version<41?270:290
   const ratio=resized?map.distance/original:1
   const seen=new Set()
   function align(p){
    if(!p||seen.has(p)||!Number.isFinite(p.x)||!Number.isFinite(p.y))return
    seen.add(p)
    if(resized){p.x=500+(p.x-500)*ratio;p.y=450+(p.y-450)*ratio}
    if(version<39)Object.assign(p,map.north(p))
   }
   function alignLie(o){
    if(!o)return
    for(const k of ['ball','aim','from','waitAt','final','q'])align(o[k])
    for(const p of o.points||[])align(p)
    if(o.gopher)for(const p of Object.values(o.gopher))align(p)
    // A newly flooded lie gets the nearest free drop on a dry bank.
    const key=o.ball?'ball':o.q&&!o.penalty&&!o.waterSave?'q':null
    if(key&&((map.spring||newWater)&&lie(o[key])==='Water'||newChasm&&inChasm(o[key].x,o[key].y))){
     for(let r=1;r<110;r++)for(let i=0;i<64;i++){
      const p={x:o[key].x+r*cos(i*TAU/64),y:o[key].y+r*sin(i*TAU/64)}
      if(!['Fairway','Rough','Fringe','Bridge'].includes(lie(p)))continue
      if(trees.some(t=>dist(p,t)<(t.artR||t.r)+.3))continue
      o[key]=p
      if(key==='q'){o.final=p;o.label=lie(p);o.putts=0;o.holed=false}
      return
     }
    }
   }
   alignLie(state.firstShot)
   for(const player of state.players)for(const o of [player,player.before,player.lastLie])alignLie(o)
   if(state===S)for(const option of choices){
    alignLie(option)
    if(resized&&option.putts)option.putts=puttsAt(option.q,stats())
   }
  }
  // Saved visits can predate the latest cuts. Keep each valid card in its
  // original slot and refill only retired choices without advancing shot RNG.
  for(const g of state.players){
   // cleanLegacyPiles already repaired the live deck and undo copies.
   bindPrints(g,true)
   restoreWager(g)
   restoreWood(g)
   if(retiredCards.has(g.offer?.pick)||removedHex(g.offer?.pick))g.offer.pick=null
   for(const offer of [g.treeOffer,g.sale?.marshalOffer]){
    if(!offer?.some(id=>retiredCards.has(id)||removedHex(id)))continue
    const spare=cardPool.filter(id=>!offer.includes(id))
    offer.forEach((id,j)=>{
     if(retiredCards.has(id)||removedHex(id))offer[j]=spare.splice(((state.seed>>>0)+j*17+id)%spare.length,1)[0]
    })
   }
  }
  state.version=56;state.weatherSeed=S.weatherSeed;state.wind={...S.wind};state.sky={...S.sky}
 }
 // A saved Scramble can contain a return that has not played yet.
 if(!gophersEnabled)for(const option of choices)if(option.gopher){
  option.q=option.final=option.gopher.at
  option.label=lie(option.q)
  delete option.gopher
 }
 for(let g of S.players)bagFor(g)
 runIdentity();archivePending=true;commitArchive()
 // Only recalculate an unclaimed payout when loading a previous save.
 for(const g of S.players){
  if(!g.paid&&g.scores.length>S.hole){
   g.gain=baseGold(g.holed?g.strokes-par:5)
   creditHoleBonus(g)
  }
 }
 if(S.mode===4&&S.pairHole!==S.hole){
  // In older rounds the rival had no lie until the human finished.
  if(!S.turn&&!finishedHole(1)){
   startPartner()
   for(const state of undo){state.players[1]=clone(S.players[1]);state.pairHole=S.hole;state.seed=S.seed}
  }else S.pairHole=S.hole
 }
 if(S.mode===0&&!S.practice&&(S.campVersion!==2||S.campOrder?.length!==campCount())){
  // Migrate only unseen stops. Preserve the guest already met, even if a
  // challenge has been accepted for the first hole of the next nine.
  if(S.campVersion!==2)S.campOrder=(S.campOrder||[]).slice(0,S.hole+Number(screen==='reward'))
  if(screen==='reward'&&S.challenge)S.campOrder[S.hole]=S.challenge.rival
  planCampGuests()
  for(const state of undo){state.campVersion=S.campVersion;state.campOrder=S.campOrder.slice()}
 }
 if(screen==='tally'){
  P.offer=scoreOffer(P.offer?.ids||[])
 }else if(screen==='reward'){
  restoreGladeOffer()
  if(screen==='reward'){
   if(!P.sale)openStock()
   else{stockForStop();arriveMarket()}
   if(treePending())visit(5)
  }
 }
 resetRival();scoreTime=clock;updateView();cam={...camGoal}
 if(screen==='pick'&&choices.length)return resolveBatch(choices)
 checkpoint()
 if(sharedHole()&&!screen&&P.puttsLeft)startMatchPutt()

}
