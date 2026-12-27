// Record only the swing and the chosen landing. An unchosen Scramble,
// a forecast or an automatic putt never starts another manual stroke.
// All counters live in the saved lie, so Mulligan rewinds the whole wager.
function emptyStats(){
 return {clubs:0,first:-1,last:-1,drives:0,longest:0,maxCast:0,maxRange:0,
   sand:0,rough:0,teeLie:'',short:0,hasPrecision:false,shots:0,finishFocus:0,near:null,
   water:0,ob:0,teeProgress:0,cleanHits:0,cleanLongest:0,ironLongest:0,
   repeated:false,doubleDrive:false,green:false,direct:false,inRing:false,greenFrom:'',greenYards:null}
}
// Normalize tiny rotation errors at exact yardage cutoffs, e.g. 49.99999999999997.
const wagerYards=(a,b)=>round(dist(a,b)*1e7)/1e7
function trackSwing(st){
 const a=P.roundStats
 if(!a.shots)a.first=st.club
 if(a.last===0&&st.club===0)a.doubleDrive=true
 if(a.clubs&(1<<st.club))a.repeated=true
 a.shots++
 a.last=st.club;a.clubs|=1<<st.club
 a.fromLie=st.l||lie(P.ball);a.fromYards=wagerYards(P.ball,pin)
 if(!st.club)a.drives++
 a.maxCast=max(a.maxCast,P.fx.cast||0)
 a.maxRange=max(a.maxRange,st.travel)
 if(st.short)a.short++
 if(st.travel>=100&&st.radius<=10)a.hasPrecision=true
 a.finishFocus=P.focus
}
function trackLie(o,a=P.roundStats){
 const green=!!(o.holed||o.putts)
 // Follow contacts in the chosen path, including a skip on water. Merely
 // flying over a hazard is fine. A drop or a re-tee is not shot distance.
 const entered=type=>o.label===type||(!(P.contract<0)&&(a.fromLie===type||o.points?.some(p=>lie(p)===type)))
 if(entered('Sand'))a.sand++
 if(entered('Rough'))a.rough++
 if(o.label==='Water'||o.waterContact)a.water++
 if(o.label==='Beyond')a.ob++
 const dry=!o.penalty&&!o.waterSave&&o.label!=='Water'&&o.label!=='Beyond'
 const remaining=dist(o.q,pin)
 if(!P.shotsTaken){
  a.teeLie=o.label
  a.teeProgress=dry?clamp(1-remaining/map.distance+1e-10,0,1):0
 }
 if(!dry)return
 const length=wagerYards(P.ball,o.q)
 a.near=min(a.near??Infinity,remaining)
 a.longest=max(a.longest,length)
 if(a.last===1)a.ironLongest=max(a.ironLongest,length)
 if(o.label==='Fairway'||green){
  a.cleanHits++
  a.cleanLongest=max(a.cleanLongest,length)
 }
 if(green){
  a.green=true;a.greenFrom=a.fromLie;a.greenYards=a.fromYards
  a.direct=!!o.holed
  // The engine already used this swing's equipment and magic when
  // deciding putts. Do not recalculate after a ball has been spent.
  a.inRing=a.direct||o.putts===1
 }
}


// Table number = index + 1. The third column gives profit per gold staked.
const contracts=[
 ["Untouched", "Complete the hole without entering a hazard.", 1, "I’ll take my boots off if you make it.", (d,a)=>!a.sand&&!a.water&&!a.ob],
 ["Fairway Finder", "Land your tee shot on the fairway.", 1, "First one on the short grass wins.", (d,a)=>a.teeLie==='Fairway'],
 ["Sand Shy", "Avoid all bunkers.", 1, "Keep the sand out of my ale.", (d,a)=>!a.sand],
 ["Dry Spell", "Avoid all water hazards.", 1, "Not a splash, mind you.", (d,a)=>!a.water],
 ["Bogey or Better", "Score bogey or better.", 1, "Even a bogey buys a round.", (d,a)=>d<=1],
 ["The Straight Path", "Never hit out of bounds.", 1, "Stay this side of the stakes.", (d,a)=>!a.ob],
 ["Heavy Hitter", "Hit a shot at least 175 yards.", 1, "Give it a proper wallop.", (d,a)=>a.longest>=175],
 ["Strong Start", "Cover 40% of the hole's distance on your first shot.", 1, "Get it moving on the first swing.", (d,a)=>a.teeProgress>=.4],
 ["Iron Opening", "Use an iron for your tee shot.", 1, "Leave the big stick in the bag.", (d,a)=>a.first===1],
 ["Clean Approach", "Reach the green from the fairway.", 1, "A fine lie for the final swing.", (d,a)=>a.greenFrom==='Fairway'],
 ["Short & Sweet", "Land on the green from within 50 yards.", 1, "A little tap will do.", (d,a)=>a.green&&a.greenYards<=50],
 ["Versatile Adventurer", "Use at least three different clubs before reaching the green.", 1, "Show me the whole bag.", (d,a)=>a.clubs===7],
 ["Wedge Wizard", "Reach the green using a wedge.", 1, "A wedge will see you home.", (d,a)=>a.green&&a.last===2],
 ["Lucky Bounce", "Reach the green from the rough.", 1, "Off the long grass and onto the green.", (d,a)=>a.greenFrom==='Rough'],
 ["One-Putt Wonder", "Finish with only one automatic putt.", 2, "Just the one. I can count that high.", (d,a,putts=P.autoPuts)=>putts===1],
 ["One Club Challenge", "Use only one club before reaching the green.", 2, "Pick a favorite and stick with it.", (d,a)=>[1,2,4].includes(a.clubs)],
 ["Par for the Course", "Score par or better.", 2, "The pencil is watching.", (d,a)=>d<=0],
 ["The Recovery", "Make par or better after entering the rough.", 2, "Take the scenic route.", (d,a)=>a.rough>0&&d<=0],
 ["Dwarven Cannon", "Hit a shot at least 280 yards.", 2, "I want to hear that thing sing.", (d,a)=>a.longest>=280],
 ["Close Quarters", "Land the ball in the 1-putt radius from at least 100 yards.", 2, "A hundred yards, right in the ring.", (d,a)=>a.inRing&&a.greenYards>=100],
 ["Giant's Footstep", "Hit driver twice in a row.", 2, "Once for each of the giant’s boots.", (d,a)=>a.doubleDrive],
 ["Across the Realm", "Cover 80% of the hole's distance on your first shot.", 2, "All that way in a single swing?", (d,a)=>a.teeProgress>=.8],
 ["Perfect Passage", "Score par or better without entering the rough or a hazard.", 2, "Leave those boots spotless.", (d,a)=>d<=0&&!a.rough&&!a.sand&&!a.water&&!a.ob],
 ["Fairway Streak", "Land two shots on the fairway or green.", 2, "Twice on the good grass.", (d,a)=>a.cleanHits>=2],
 ["Bunker Breakout", "Reach the green directly from a bunker.", 2, "Climb out in style.", (d,a)=>a.greenFrom==='Sand'],
 ["The Iron Will", "Score par or better without using a driver.", 2, "Give your driver the afternoon off.", (d,a)=>!a.drives&&d<=0],
 ["Silver Arrow", "Hit an iron shot at least 200 yards.", 2, "Let’s see what that iron can do.", (d,a)=>a.ironLongest>=200],
 ["Bullseye", "Land the ball in the 1-putt radius from at least 75 yards.", 2, "Aim for the little circle.", (d,a)=>a.inRing&&a.greenYards>=75],
 ["The Marksman", "Land on the green from at least 175 yards.", 2, "You can see the flag from here?", (d,a)=>a.greenYards>=175],
 ["Birdie's Bounty", "Score a birdie or better.", 3, "A birdie earns the purse.", (d,a)=>d<=-1],
 ["The Miracle Shot", "Hole out from off the green.", 3, "From out there? You’re on.", (d,a)=>a.direct&&a.greenFrom!=='Green'],
 ["Buried Treasure", "Hole out directly from a bunker.", 3, "A fistful of sand for a fistful of gold.", (d,a)=>a.direct&&a.greenFrom==='Sand'],
 ["Eagle's Fortune", "Score an eagle or better.", 3, "Two under and I’ll buy the barrel.", (d,a)=>d<=-2],
 ["Against All Odds", "Enter a bunker and still make par or better.", 3, "Sand in your shoes and par on the page.", (d,a)=>a.sand>0&&d<=0],
 ["Putter's Curse", "Hole out before automatic putting begins.", 3, "Leave your putter at the tavern.", (d,a,putts=P.autoPuts)=>a.direct&&putts===0],
 ["Titan's Strike", "Hit a shot at least 325 yards.", 3, "Beyond the old oak and then some.", (d,a)=>a.longest>=325],
 ["Arcane Artillery", "Hit a shot at least 300 yards that lands on the fairway or green.", 3, "Big swing, tidy landing.", (d,a)=>a.cleanLongest>=300],
 ["From the Heavens", "Hole out from at least 50 yards away.", 3, "From way out there, straight in.", (d,a)=>a.direct&&a.greenYards>=50],
 ["Elven Precision", "Land the ball in the 1-putt radius from at least 200 yards.", 3, "An elf could do it. Could you?", (d,a)=>a.inRing&&a.greenYards>=200],
 ["Unbreakable", "Score a birdie or better after entering the rough.", 3, "A birdie from the brambles?", (d,a)=>a.rough>0&&d<=-1],
 ["The Underdog", "Score a birdie or better without using a driver.", 3, "A birdie without the big stick.", (d,a)=>!a.drives&&d<=-1],
 ["Iron Legend", "Score birdie or better using only irons.", 3, "Nothing but iron all the way.", (d,a)=>a.clubs===2&&d<=-1],
 ["The Alchemist", "Score birdie or better using a different club for every shot before reaching the green.", 3, "A little of this, a little of that.", (d,a)=>!a.repeated&&a.shots>0&&d<=-1]
]

function contractAt(id){return id<0?oldContracts[-1-id]:contracts[id]}
// The seal only reports a decided objective. Settlement, including the
// need to finish the hole, remains at the tavern's existing payout point.
// Nothing is latched here, so a Mulligan restores the signature as well.
function wagerMark(id=P.contract,a=P.roundStats,strokes=P.strokes){
 if(id==null||!contracts[id]||!a)return 0
 const n=id+1
 const qualifies=()=>contracts[id][4](strokes-par,a)
 switch(n){
  case 2:case 8:case 22:return !a.teeLie?0:qualifies()?1:-1
  case 9:return a.first<0?0:qualifies()?1:-1
  case 7:case 12:case 19:case 21:case 24:case 27:case 36:case 37:return qualifies()?1:0
  case 1:case 3:case 4:case 6:return qualifies()?0:-1
  case 16:return !a.clubs||qualifies()?0:-1
  case 23:if(a.rough||a.sand||a.ob||a.water)return -1;break
  case 26:case 41:if(a.drives)return -1;break
  case 42:if(a.clubs&5)return -1;break
  case 43:if(a.repeated)return -1;break
 }
 const limit=({5:1,17:0,18:0,23:0,26:0,30:-1,33:-2,34:0,40:-1,41:-1,42:-1,43:-1})[n]
 return limit!=null&&strokes>=par+limit?-1:0
}
// Evaluate a possible Scramble result against a scratch score sheet.
// The current swing is already in the book. Commit only the selected lie.
function ballForecast(o){
 const id=P.contract,total=P.strokes+1+(o.penalty||0)+(o.putts||0),delta=total-par
 const finish=!!(o.holed||o.putts),cap=!finish&&total>=par+5
 let mark=0
 if(id!=null&&contracts[id]&&P.roundStats){
  const sheet={...P.roundStats}
  trackLie(o,sheet)
  mark=cap?-1:finish?(contracts[id][4](delta,sheet,o.putts||0)?1:-1):wagerMark(id,sheet,total)
 }
 const lieName=o.label==='Beyond'&&map.chasm&&inChasm(ballLie(o).x,ballLie(o).y)?'Chasm':o.label==='Sand'?'Bunker':category(o)
 const charge=o.waterSave?'Saved':o.penalty?'+'+o.penalty+' stroke'+(o.penalty===1?'':'s'):''
 const detail=finish?result(delta):cap?'Stroke limit':o.label==='Beyond'?'Re-tee':o.waterSave||o.penalty?'Replay from the last lie':o.block>=0?'Pass through on the next shot':''
 return {lieName,charge,detail,mark,finish}
}
function wagerProgress(id=P.contract,a=P.roundStats){
 if(id<0)return oldProgress(-id-1,a)
 const left=limit=>P.strokes>=limit?'Over target':(limit-P.strokes)+' stroke'+(limit-P.strokes===1?'':'s')+' left'
 const clubs=[1,2,4].filter(bit=>a.clubs&bit).length
 const hit=(v,t)=>floor(v)+' / '+t+' yd best'
 const teeGoal=t=>a.teeLie?floor(a.teeProgress*100)+'% of '+t+'% goal':'Cover '+t+'% off the tee'
 const need=(v,s,w)=>v?s+'   ·   '+left(w):'Find '+s.toLowerCase()+'   ·   '+left(w)
 const ringAt=t=>'1-putt ring from '+t+'+ yd'
 const onlyIrons=a.clubs&5?'Other club used':null
 const hazard=a.sand||a.ob||a.water
 switch(id+1){
  case 1:return hazard?'Hazard entered':'Clear of hazards'
  case 2:return a.teeLie?'Off the tee   ·   '+a.teeLie:'Find the fairway'
  case 3:return a.sand?'Bunker entered':'Clear of sand'
  case 4:return a.water?'Water touched':'Clear of water'
  case 5:return 'Bogey   ·   '+left(par+1)
  case 6:return a.ob?'Out of bounds':'Still in bounds'
  case 7:return hit(a.longest,175)
  case 8:return teeGoal(40)
  case 9:return a.first<0?'Open with an iron':a.first===1?'Iron opener':'Opened with another club'
  case 10:return 'Fairway to green'
  case 11:return 'Green from 50 yd or less'
  case 12:return clubs+' / 3 clubs used'
  case 13:return 'Wedge onto green'
  case 14:return 'Rough to green'
  case 15:return 'Finish with one putt'
  case 16:return !clubs?'Choose a club':clubs===1?({1:'Driver only',2:'Iron only',4:'Wedge only'})[a.clubs]:clubs+' clubs used'
  case 17:return 'Par   ·   '+left(par)
  case 18:return need(a.rough,'Rough',par)
  case 19:return hit(a.longest,280)
  case 20:return ringAt(100)
  case 21:return a.doubleDrive?'Two in a row':a.last===0?'One more driver':'Two drivers in a row'
  case 22:return teeGoal(80)
  case 23:return hazard||a.rough?'Rough or hazard entered':'Clean   ·   '+left(par)
  case 24:return min(2,a.cleanHits)+' / 2 fairway or green'
  case 25:return 'Bunker to green'
  case 26:return a.drives?'Driver used':'Par   ·   '+left(par)
  case 27:return 'Iron   ·   '+hit(a.ironLongest,200)
  case 28:return ringAt(75)
  case 29:return 'Green from 175+ yd'
  case 30:return 'Birdie   ·   '+left(par-1)
  case 31:return 'Hole out off the green'
  case 32:return 'Bunker to cup'
  case 33:return 'Eagle   ·   '+left(par-2)
  case 34:return need(a.sand,'Sand',par)
  case 35:return 'Hole out before putting'
  case 36:return hit(a.longest,325)
  case 37:return hit(a.cleanLongest,300)
  case 38:return 'Hole out from 50+ yd'
  case 39:return ringAt(200)
  case 40:return need(a.rough,'Rough',par-1)
  case 41:return a.drives?'Driver used':'Birdie   ·   '+left(par-1)
  case 42:return onlyIrons||'Iron only   ·   '+left(par-1)
  case 43:return a.repeated?'Club repeated':clubs+' clubs used   ·   '+left(par-1)
 }
 return ''
}
const betLabels=['','Easy','Medium','Hard']
const betPools=[1,2,3].map(t=>contracts.flatMap((k,id)=>k[2]===t?[id]:[]))


// Check an attainable loadout, without peeking at the shuffle, changing the
// live course or counting an unlucky spread roll as extra reach. Only count
// cards that can fit together into one hand and share its Focus budget.
function wagerReach(h,k,opening){
 const skill=currentSkill(),limit=5+Number(has(5))
 const focus=3+(opening?skill.teeFocus||0:0)+Number(has(7))
 // Lead can occupy only the first slot. Save an eligible finisher for
 // the last paid play, counting ordinary starter cards as valid setup.
 // A recovery bonus can't be assumed on a tee.
 const finisher=P.deck.some(card=>groveSpecs[card.id-groveFirst]?.word==='Clutch'&&groveSpecs[card.id-groveFirst]?.bonus.hops)
 const boost=P.deck.flatMap(card=>{
  const id=card.id,fx=rivalEffect(id)||{},ink=gilding(card),s=groveSpecs[id-groveFirst]
  const lead=s?.word==='Lead'?s.bonus.power||0:0
  const clutch=s?.word==='Clutch'?s.bonus.hops||0:0
  const power=(fx.power||0)+(ink?.range||0)/100+(treeCharms[card.charm]?.power||0)
  const hops=(fx.hops||0)+(ink?.hop||0),cost=spells[id][1],focus=fx.focus||0
  if(!lead&&!clutch&&power<=0&&!hops&&focus<=cost&&!(finisher&&[2,3,4,5,6,10].includes(id)))return []
  return [{lead,clutch,power,hops,cost,focus,order:lead?0:clutch?3:focus?1:2}]
 }).sort((a,b)=>a.order-b.order||b.focus-a.focus)
 let best=0
 for(const id of P.racks[k]){
  const club=clubBook[id],c=club.fx
  const active=!c.when||c.when==='tee'&&opening||c.when==='five'&&h.par===5
  const mod=active?c:{}
  for(const ball of P.balls){
   if(!hitsLeft(ball))continue
   const f=ballInfo(ball).fx
   const slots=limit+(f.draw||0)+(mod.draw||0)
   const budget=focus+(opening?f.teeFocus||0:0)+(mod.focus||0)
   // With a rebate or an uncertain price, keep the conservative estimate.
   const fixedCost=!has(4)&&!f.discount&&!mod.first&&!mod.firstBig&&!mod.exile&&!mod.twice
   const base=((skill.distance||1)+(f.power||0)+(f.byClub?.[k]||0)+(opening?f.tee||0:0)+(mod.gear?mod.p||0:0))*club.carry
   const hop=(golferHop(skill,k)+(mod.hop||0)+(f.hop||0))*hopYards
   // Descend through the slot counts so a particular copy can be used once.
   const table=Array.from({length:slots+1},()=>new Map())
   table[0].set(budget,base+hop)
   for(const effect of boost)for(let j=slots-1;j>=0;j--)for(const [amount,reach] of table[j]){
    if(amount<effect.cost)continue
    const after=amount-effect.cost+effect.focus
    const power=effect.power+(j===0?effect.lead:0)
    const hops=effect.hops+(fixedCost&&after===0&&effect.cost>0?effect.clutch:0)
    const gain=power*club.carry+hops*hopYards
    const next=table[j+1]
    if((next.get(after)||0)<reach+gain)next.set(after,reach+gain)
   }
   for(const row of table)for(const v of row.values())best=max(best,v)
  }
 }
 return best+1e-7
}
// The survey in r70/lanes measures a legal first landing where the direct
// distance falls on water, a tight elbow, or the edge of a landing patch.
const wagerLandings={
 'Longwater':{start:265},'Floodgate':{start:126},'Willow Ford':{fair:306},
 'Red Kite':{cannon:283},'Last Light':{bunker:170},'Needle Pond':{bunker:166},
 'Sundial':{bunker:95},'Goldleaf':{bunker:71}
}
function wagerPools(h){
 const d=h.distance,par=h.par,site=wagerLandings[h.name]||{}
 const water=h.lakes.length||h.streams.length||h.sound?.frost.sea==='water'
 const sand=h.traps.length>0,fair=h.fields.length>0
 const driver=wagerReach(h,0,true),iron=wagerReach(h,1,true),wedge=wagerReach(h,2,true)
 const reach=max(driver,iron,wedge)
 const backup=max(...P.racks[1].map(id=>clubBook[id].carry))*(currentSkill().distance||1)
 const followDriver=max(...P.racks[0].map(id=>clubBook[id].carry))*(currentSkill().distance||1)
 const strokeBudget=par-2
 const bunker=sand&&(!site.bunker||followDriver*.6+(driver-followDriver)>=site.bunker)
 const noDriver=iron+(strokeBudget-1)*backup>=d
 const can=id=>{
  switch(id+1){
   case 2:case 10:case 24:return fair
   case 3:case 34:return sand
   case 4:return !!water
   case 7:return d>=175&&reach>=175
   case 8:return reach>=max(d*.40,site.start||0)
   case 12:return P.racks.every(b=>b.length)
   case 19:return d>=280&&reach>=(site.cannon||280)
   case 20:return d>=100&&reach>=100
   case 22:return reach>=d*.8+(d>350?12:7)
   case 25:case 32:return bunker
   case 26:return iron+strokeBudget*backup>=d
   case 27:return d>=200&&iron>=200
   case 28:return d>=75&&reach>=75
   case 29:return d>=175&&reach>=175
   case 33:return reach+(strokeBudget-1)*followDriver>=d
   case 36:return d>=325&&reach>=325
   case 37:return d>=300&&reach>=(site.fair||300)&&fair
   case 38:return d>=50
   case 39:return d>=200&&reach>=200
   case 40:return par>=4
   case 41:case 42:return noDriver
   case 43:return (
    reach>=d||strokeBudget>=2&&driver+backup>=d||strokeBudget>=3&&driver+backup+clubBook[16].carry>=d)
   default:return true
  }
 }
 return betPools.map(pool=>pool.filter(can))
}
function dealBets(h=holes[layoutIndex(nextTee())],random=nextRand){
 if(!h)return []
 return wagerPools(h).map(pool=>pool[floor(random()*pool.length)])
}
function wagerBagKey(){
 return [layoutIndex(nextTee()),P.deck.map(c=>c.level||c.charm?printId(c):c.id),P.balls,P.racks.flat(),P.items,P.relics,heroId()].join('|')
}
function restoreWager(g){
 for(const shot of [g,g.before,g.lastLie])if(shot?.roundStats)shot.roundStats={...emptyStats(),...shot.roundStats}
 if(g.contract!=null&&g.contract>=0&&g.wager?.book!==2){
  if(!oldContracts[g.contract]){g.contract=g.wager=null;return}
  g.wager??=legacyBet(g.contract)
  g.contract=-1-g.contract
 }
}
function refreshBets(){
 const sale=P.sale
 if(!sale||finalStop())return
 const key=wagerBagKey()
 if(sale.wagerKey===key&&sale.wagerBook===2)return
 const index=layoutIndex(nextTee())
 const rngBet=rng((S.weatherSeed??S.seed)^Math.imul(1+index,0x7c397d7))
 const pools=wagerPools(holes[index])
 const prior=sale.wagerBook===2?sale.bounties:[]
 sale.bounties=pools.map((pool,i)=>{
  if(P.contract!=null&&contractAt(P.contract)[2]===i+1)return P.contract
  if(pool.includes(prior?.[i]))return prior[i]
  return pool[floor(rngBet()*pool.length)]
 })
 sale.stakes??=dealStakes(rngBet)
 sale.wagerBook=2;sale.wagerKey=key
}


// Only existing receipts can access these 25 retired terms. Negative ids
// cannot collide with a new wager or appear in a new quote.
const oldContracts=[
 ['Dry Boots','Avoid water and out-of-bounds penalties.',1,'Keep it dry? I doubt it.',()=>!P.hazards],
 ['True Line','Avoid trees, logs and rocks.',1,'Bet you clip a tree.',()=>!P.blockedCount],
 ['The Inner Ring','Chip in or earn a one-putt finish.',2,'One putt or better. Deal?',()=>P.autoPuts<=1],
 ['Par or Better','Finish at par or under.',2,'The pencil is watching.',d=>d<=0],
 ['High Stakes','Finish at least one stroke under par.',3,'Show me a birdie.',d=>d<0],
 ['Scholar','Play at least five cards.',2,'Five spells. Let’s see it.',()=>P.played>=5],
 ['Old Irons','Take your first swing with an iron.',1,'Drivers are too loud.',(d,a)=>a.first===1],
 ['All Three','Swing a driver, an iron and a wedge.',2,'You paid for the whole bag.',(d,a)=>a.clubs===7],
 ['No Driver','Complete the hole without a driver.',2,'Leave the big stick here.',(d,a)=>a.drives===0],
 ['Tall Order','Land a shot at least 250 yd away.',2,'Past my cousin’s farm, please.',(d,a)=>a.longest>=250],
 ['Clean Socks','Finish without landing in sand or rough.',3,'Those socks were white once.',(d,a)=>!a.sand&&!a.rough],
 ['Dune Digger','Land in a bunker and finish at bogey or better.',3,'Bring me a bucket of sand.',(d,a)=>a.sand>0&&d<=1],
 ['No Magic','Finish without playing a card.',2,'Sleeves up. Both of them.',()=>P.played===0],
 ['Triple Cast','Play three or more cards on a single swing.',1,'I can count to three. Usually.',(d,a)=>a.maxCast>=3],
 ['Last Drop','Spend all your Focus on the final swing.',1,'Empty glass, empty mind.',(d,a)=>a.finishFocus===0],
 ['Steady Hand','Hit a 100+ yd shot with at most ±10 yd spread.',1,'Hold still. The room is moving.',(d,a)=>a.hasPrecision],
 ['Soft Touch','Use a shortened approach and make par or better.',2,'Easy now. It’s a tiny flag.',(d,a)=>a.short>0&&d<=0],
 ['Opening Act','Land your tee shot on the fairway or green.',1,'Give the crowd a good start.',(d,a)=>['Fairway','Green','In the cup'].includes(a.teeLie)],
 ['Wedge Work','Play your last swing with a wedge.',1,'Short clubs for short folk.',(d,a)=>a.last===2],
 ['Bullseye','Stop within 2 yd of the pin before putting.',3,'Close enough to smell the cup.',(d,a)=>(a.near??Infinity)<=2],
 ['The Eagle','Score an eagle or better.',3,'Two under. I’ll buy the barrel.',d=>d<=-2],
 ['Barely Legal','Finish exactly one stroke over par.',2,'I like a little suspense.',d=>d===1],
 ['One Club','Use only one club type for the entire hole.',2,'The rest are just luggage.',(d,a)=>[1,2,4].includes(a.clubs)],
 ['Quiet Round','Make par or better using at most two cards.',3,'Two spells. Save your breath.',d=>d<=0&&P.played<=2],
 ['No Putter','Hole out directly, without an automatic putt.',3,'I want to hear the cup sing.',()=>P.autoPuts===0]
]
// Keep this line factual while a shot can still be undone. The contract
// predicate remains the only thing that decides the payout at the cup.
function oldProgress(id,a){
 const left=limit=>P.strokes>=limit?'Over target':(limit-P.strokes)+' stroke'+(limit-P.strokes===1?'':'s')+' left'
 const clubs=[1,2,4].filter(bit=>a.clubs&bit).length
 switch(id){
  case 0:return P.hazards?'Penalty taken':'No penalties'
  case 1:return P.blockedCount?'Hit an obstacle':'No obstacle hits'
  case 2:return 'Chip in or one-putt'
  case 3:return 'Par   ·   '+left(par)
  case 4:return 'Birdie   ·   '+left(par-1)
  case 5:return P.played+' / 5 cards played'
  case 6:return a.first<0?'Open with an iron':a.first===1?'Iron opener':'Opened with another club'
  case 7:return clubs+' / 3 clubs used'
  case 8:return a.drives?'Driver used':'Avoid the driver'
  case 9:return floor(a.longest)+' / 250 yd best'
  case 10:return a.sand||a.rough?'Sand or rough hit':'Avoid sand and rough'
  case 11:return (a.sand?'Sand hit':'Find sand')+'   ·   '+left(par+1)
  case 12:return P.played?'Card played':'Play no cards'
  case 13:return max(a.maxCast,P.fx.cast||0)+' / 3 in one swing'
  case 14:return P.focus+' Focus remaining'
  case 15:return a.hasPrecision?'Precision hit':'100+ yd at ±10 yd or less'
  case 16:return (a.short?'Lock used':'Use wedge lock')+'   ·   '+left(par)
  case 17:return a.teeLie?'Tee shot   ·   '+a.teeLie:'Hit fairway or green'
  case 18:return 'Finish with the wedge'
  case 19:return a.near<=2&&a.near!=null?'Within 2 yd':Number.isFinite(a.near)?'Closest   ·   '+(ceil(a.near*10)/10)+' yd':'Stop within 2 yd'
  case 20:return 'Eagle   ·   '+left(par-2)
  case 21:return 'Exactly '+(par+1)+'   ·   '+P.strokes+' taken'
  case 22:return clubs===1?['Driver only','Iron only','Wedge only'][a.first]:clubs===0?'Pick one club':clubs+' clubs used'
  case 23:return P.played+' / 2 cards   ·   '+left(par)
  case 24:return 'Hole out before putting'
 }
 return ''
}
// A bet accepted before the update keeps the exact terms displayed at purchase.
function legacyBet(id){
 const [stake,total]=[[15, 45], [20, 65], [25, 80], [25, 85], [30, 120], [15, 50], [8, 19], [20, 60], [25, 95], [22, 74], [20, 84], [25, 105], [28, 96], [12, 31], [14, 42], [12, 39], [20, 72], [10, 28], [15, 48], [32, 145], [40, 205], [18, 70], [25, 100], [29, 115], [45, 320]][id]
 return {stake,total,legacy:true}
}

// The three dwarves set their prices once per stop. Browsing, purchases and
// reloads never change a quote. Store a placed bet separately for the next hole.
function dealStakes(random=nextRand){
 return [5,15,25].map(base=>base+5*floor(random()*2))
}
function wagerStake(id){
 if(id===P.contract&&P.wager)return P.wager.stake
 return P.sale.stakes[contractAt(id)[2]-1]
}
function betTotal(id){
 return id===P.contract&&P.wager?P.wager.total:wagerStake(id)*(1+contractAt(id)[2])
}
function acceptWager(id,patron){
 if(screen!=='reward'||P.marketTab!==2||finalStop()||P.contract!=null||!P.sale||!contracts[id])return
 refreshBets()
 if(P.sale.bounties[patron]!==id||contracts[id][2]!==patron+1)return
 const stake=wagerStake(id),total=betTotal(id)
 checkout(stake,()=>{P.contract=id;P.wager={stake,total,book:2,hole:layoutIndex(nextTee())}},patrons[patron][0]+' takes your bet.')
}
// A deliberate tap on the cup, flagstick or actual waving cloth is the
// same lock as F. Dragging a bearing through it should never arm the lock.
let cupFlash=null
function pinScale(){return clamp(map.scale*1.54*sx,30/43,56/43)}
function cupTarget(x,y){
 const p=screenPos(pin),z=pinScale(),dx=(x-p.x)/z,dy=(y-p.y)/z
 if(hypot(x-p.x,y-p.y)<=max(14,cupSize()+4))return true
 if(abs(dx)<=8&&dy>=-49&&dy<=3)return true
 if(abs(dx)>69||dy>31||dy< -97)return false
 const wind=shotWind(),shape=pennantShape(wind,wind.mph&&!reduceIdle.matches?courseTime:0)
 for(let i=0;i<shape.edge.length;i+=4){
  const a=shape.edge[i],b=shape.edge[i+1],u=shape.hem[i],v=shape.hem[i+1]
  if(hypot(dx-(a+u)/2,dy-(b+v)/2)<=hypot(a-u,b-v)/2+6)return true
 }
 return false
}
function tapCup(x,y){
 if(P.club!==2||measuring||rangePointer||!cupTarget(x,y))return false
 const st=stats()
 if(!st.canCheck)return false
 if(!st.short)toggleApproach()
 return true
}
function toggleApproach(){
 if(flight||journey||screen||P.club!==2)return
 const st=stats()
 if(!st.canCheck){toast('The cup is out of wedge range.');return}
 clearRuler()
 if(st.short){cupFlash=null;resetAim(P.aim)}
 else{
  overview=false
  resetAim(pin,true,true)
  cupFlash={at:clock,owner:P,ball:P.ball}
 }
 settleAim();checkpoint();tone(485,.11)
}
