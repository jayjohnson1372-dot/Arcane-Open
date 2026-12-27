// Camp rivals start with the same hand size, Focus and deck size as the player.
// Replace only duplicate starting cards. Each golfer brings two favorites
// and two picks for the course. The deal still goes through setupLie().
function campDeck(hero,index,seed){
 const course=holes[index]
 const favorites={
  3:[19,35,115,117,120,134,136],
  4:[49,54,62,63,64,66,121,132,141],
  5:[50,68,69,70,71,72,86,123,131,133,137],
  6:[52,55,56,58,59,60,85,90,125,130,140],
  7:[51,53,84,88,101,119,134,139]
 }
 const random=rng(seed^Math.imul(733+index,0x826ca75d)^Math.imul(hero,0x41c64e6d))
 const chosen=[]
 function pickFrom(set){
  const a=set.filter(id=>cardPool.includes(id)&&!chosen.includes(id))
  if(a.length)chosen.push(a[floor(random()*a.length)])
 }
 const group=favorites[hero]||[49,50,51]
 pickFrom(group);pickFrom(group)
 if(course.lakes.length||course.streams?.length)pickFrom([68,72,137])
 else if(course.par===3)pickFrom([53,115,117,120])
 else if(course.par===5)pickFrom([49,52,58,60,66,85,90,114,124,125])
 else pickFrom([54,64,84,91,95,121,138])
 // A thinning or replay line is available in the same pool as the
 // illustrated set. A double gets at least one source of Hop in the deck.
 const flex=cardPool.filter(id=>!starter.includes(id)&&!rivalEffect(id)?.gold)
 const haveHop=hero===5||chosen.some(id=>rivalEffect(id)?.hops)
 if(chosen.some(id=>rivalEffect(id)?.double)&&!haveHop)pickFrom([16,17,50,68,69,70,71,86,123,133])
 else if(haveHop&&random()<.28)pickFrom([14,16,17,19,29,35,50,68,72,86,123])
 else pickFrom(flex)
 const result=starter.slice()
 chosen.forEach((id,k)=>{result[[1,5,2,6][k]]=id})
 return result.map(id=>({id}))
}
// Cards that can occur in a normal rival deck and comparison decks.
// Trials reference their actual rule data. Search uses pile sizes, never hidden draws or RNG.
const rivalBasics={
 1:{power:.10},2:{reduce:.10},3:{echo:1},4:{draw:1,reduce:.05},5:{draw:3,lock:1},
 6:{ignore:1},7:{hops:1},8:{power:.30,extraSpread:.05},9:{focus:1,exile:1},10:{reduce:.50},
 12:{power:.70,extraSpread:.20},13:{gold:15,exile:1},14:{double:1},
 16:{hops:2,draw:2},17:{hops:2,reduce:.10},18:{discount:1},19:{thin:1,exile:1},
 24:{rough:1},
 25:{warm:.30},26:{echo:3},28:{draw:2,rough:1},29:{replay:1},
 31:{circle:2},32:{power:-.25,reduce:.20},33:{sand:1,sandFocus:1},
 34:{bank:1,exile:1},35:{recall:1,exile:1},36:{circle:4},37:{cure:1,draw:1,exile:1},
 39:{safe:1},40:{extraCarry:8,draw:1},41:{follow:1}
}
const rivalEffect=id=>retiredThisEdition.has(id)?undefined:isHex(id)?{unbind:true}:groveFx(id)||rivalBasics[id]
function rivalOrder(x,word){
 if(x.unbind)return -2
 if(word==='Lead')return -1
 if(word==='Clutch')return 7
 if(x.discount)return 0
 if(x.focus)return 1
 if(x.foot||x.cure||x.sandFocus||x.replay)return 2
 if(x.exchange||x.recall||x.draw&&!x.follow&&!x.double)return 3
 if(x.follow||x.control)return 6
 if(x.thin)return 5
 if(x.double)return 5
 return 4
}
// A heuristic is used only to choose which cards to keep or return.
// The swing itself is priced with actual landings, including the no-card case.
// A permanent removal should improve more than the current lie. Prefer a
// duplicate over the last enabler in a Hop deck, and keep upgraded copies.
function rivalTrim(){
 if(P.deck.length<=max(9,5+Number(has(5))+3)||!P.discard.length)return null
 const copies=new Map()
 let hops=0,doubles=0
 for(const a of P.deck){
  copies.set(a.id,(copies.get(a.id)||0)+1)
  const fx=rivalEffect(a.id)
  if(fx?.hops||gilding(a)?.hop)hops++
  if(fx?.double)doubles++
 }
 let best=null
 for(const card of P.discard){
  const {id}=card,x=rivalEffect(id)
  if(isHex(id)||!x||card.charm||gilding(card)||!copies.has(id))continue
  if(card.serial&&!P.deck.some(p=>p.serial===card.serial&&p.id===id))continue
  if(x.focus||x.echo||x.thin||x.replay||x.discount||x.recall||x.bullseye||mythic(id))continue
  if(x.hops&&hops<=1&&doubles&&!currentSkill().hop)continue
  // A surplus basic, a redundant terrain answer, or a one-for-one
  // paid draw are reasonable cuts. Never trim a unique high-impact shot.
  const excess=copies.get(id)-1
  let priority=0
  if(id===6&&currentSkill().topple||x.rough&&currentSkill().clearRough&&!x.draw)priority=5
  if(id===1||id===2)priority=1+min(3,excess)*1.25
  if(id===6&&!priority)priority=1.5+excess
  if(excess&&[7,24,32].includes(id))priority=1.5+excess
  if(priority&&(!best||priority>best.priority))best={card,priority}
 }
 return best
}
function rivalKeep(card){
 if(isHex(card.id))return Infinity
 const x=groveCard(card.id)?woodlandEffect(card.id,cost(card)):rivalEffect(card.id)
 if(!x)return -1
 const d=dist(P.ball,pin),lieHere=lie(P.ball),reach=statisticsAt(0).range
 const short=d<reach+12
 let weight=(x.focus||0)*4+(x.echo||0)*3.2+(x.reduce||0)*10-(x.extraSpread||0)*5
 if(x.double)weight+=hopReady()||P.hand.some(q=>rivalEffect(q.id)?.hops)?short?.3:3:-2
 if(x.hops&&P.hand.some(q=>rivalEffect(q.id)?.double)&&d>65)weight+=1.4
 if(x.thin&&rivalTrim())weight+=1
 if(x.replay&&P.lastLie)weight+=rivalReplayValue()*4
 if(x.discount)weight+=min(4,P.hand.filter(a=>a!==card&&cost(a)>0).length)
 if(x.gold)weight+=.05*x.gold
 if(gilding(card)||card.charm)weight+=.8
 if(x.rough&&lieHere==='Rough'||x.sand&&lieHere==='Sand'||x.cure&&P.spores)weight+=6
 if(x.draw)weight+=min(2,x.draw)*1.2
 if(x.ignore)weight+=.75
 if(short)weight+=(x.circle||0)*1.4+(x.bullseye||0)*2.6
 else weight+=(x.power||0)*12+(x.hops||0)*1.35+(x.warm||0)*10
 return weight-(cost(card)>P.focus?1.7:0)
}
function rivalDiscard(hand){
 let index=0,best=Infinity
 for(const [i,card] of hand.entries()){
  const w=rivalKeep(card)
  if(w<best){best=w;index=i}
 }
 return index
}
function rivalRecall(){
 let index=-1,best=-Infinity
 P.discard.forEach((a,i)=>{
  if(isHex(a.id))return
  // A recovered card loses any temporary discount. Prefer something
  // that can still be paid for this shot, given the remaining Focus.
  const clean={...a};delete clean.discount
  const value=rivalKeep(clean)-(cost(clean)>P.focus?6:0)
  if(value>best){best=value;index=i}
 })
 return index
}
// Price a replay against the lost stroke(s) and the two actual lies.
// A re-tee after a water ball is valuable. An ordinary long drive isn't.
function rivalReplayValue(){
 if(!P.lastLie)return 0
 const value=q=>expectedFinish({q,penalty:0,block:-1})+.0011*dist(q,pin)
 return P.strokes-P.lastLie.strokes+value(P.ball)-value(P.lastLie.ball)
}
// A zero-power swing is a cancelled shot, never a legal plan.
const minPlanEffort=.01
function rivalOptions(limit=160){
 const bonus=hopBonus(),gear=castGear()
 const trim=P.hand.some(a=>a.id===19)?rivalTrim():null
 const cards=P.hand.map(card=>({card,price:cost(card),x:rivalEffect(card.id),word:groveSpecs[card.id-groveFirst]?.word})).filter(a=>a.x&&!a.x.replay)
 const stock=P.draw.length+P.discard.length
 cards.sort((a,b)=>rivalOrder(a.x,a.word)-rivalOrder(b.x,b.word)||a.price-b.price)
 // Search alternate starting plays if a Lead bonus competes with a
 // draw or discount, and either finishing order for two Clutch cards.
 const opener=!P.fx.cast&&cards.some(a=>a.word==='Lead')
 const finishers=cards.filter(a=>a.word==='Clutch').length
 const options=new Map()
 const seeds={fx:P.fx,ball:P.ball,focus:P.focus,hand:P.hand,spores:P.spores,warm:P.warm,ids:[],slots:[],draws:0,discount:0,side:0,thin:0,coins:0,trim:0}
 function consider(first,state){
  const {fx:f,focus,ball}=state
  const next=min(2,focus)*Number(!!f.bank)
  state.future=state.warm*.56+next*.057
  // A draw can open another line but never guarantees a particular card.
  state.flex=min(3,state.draws,stock)*(.002+.020*min(2,focus))
  // Small tie breakers for longer-term gains. A likely penalty or an
  // extra putt costs many times more than a few coins or a removal.
  state.flex+=min(24,state.coins)*.0007+state.thin*.006
  const mark=[hexMask(state.hand),f.power,f.hops,f.princeDoubles||0,f.ignore,f.echo,f.circle,f.bullseye,f.curve,
   f.safe,f.low,f.extraCarry,f.trim,!!f.rough,!!f.sand,state.spores,state.side,
   state.future,state.flex].join('/')
  const old=options.get(mark),error=1-f.reduce+f.extraSpread
  if(!old||old.error>error+1e-7||abs(old.error-error)<1e-7&&state.ids.length<old.ids.length){
   state.error=error;options.set(mark,state)
  }
  if(options.size>=limit)return
  const seen=new Set()
  for(let j=first;j<cards.length&&options.size<limit;j++){
   const {card,word}=cards[j],id=card.id
   if(!state.hand.includes(card))continue
   const paid=costAt(card,f,state.discount,gear,state.hand)
   const x=word?woodlandEffect(id,paid,focus,f.cast,ball):cards[j].x
   const key=(card.level||card.charm?printId(card):id)+':'+paid
   if(paid>focus||seen.has(key)||x.double&&!f.hops&&!bonus)continue
   if(x.thin&&(!trim||state.thin||state.draws>P.draw.length))continue
   seen.add(key)
   if(x.unbind){
    // A ward competes with every other use of this Focus, but preserves
    // Lead and the first-cast rebate. Plan the real landing both ways.
    consider(j+1,{...state,hand:state.hand.filter(a=>a!==card),
     focus:focus-paid,ids:state.ids.concat(id),slots:state.slots.concat(state.hand.indexOf(card))})
    continue
   }
   if(x.recall&&rivalRecall()<0)continue
   const fx={...f,cast:f.cast+1}
   const big=spells[id][1]>=2
   if(big)fx.usedBig=true
   const passes=gear.twice&&!f.cast?2:1
   const projected={fx,warm:state.warm,gold:state.coins}
   let extra=0
   const addDraw=n=>{extra+=n}
   for(let n=0;n<passes;n++){
    woodlandShot(fx,x,bonus)
    if(card.level)applyInk(card,addDraw,projected)
    if(card.charm)applyCharm(card,addDraw,projected)
   }
   if(x.low)fx.low=true
   if(x.extraCarry)fx.extraCarry=(fx.extraCarry||0)+x.extraCarry
   const hand=state.hand.filter(q=>q!==card)
   let draws=state.draws+extra+passes*(x.draw||0)+Number(!!(big&&gear.bigDraw))
   if(x.recall)draws+=2
   if(x.exchange)draws+=min(3,hand.filter(q=>rivalKeep(q)<1.2).length)
   const view={fx,hand,ball,focus:focus-paid+passes*(x.focus||0)+Number(!!(gear.exile&&x.exile))+Number(!!x.sandFocus&&lie(ball)==='Sand'),
    spores:state.spores&&!x.cure,warm:projected.warm+passes*(x.warm||0),ids:state.ids.concat(id),
    slots:state.slots.concat(state.hand.indexOf(card)),coins:projected.gold+passes*(x.gold||0),
    thin:x.thin?trim.priority:state.thin,trim:state.trim,
    draws,discount:state.discount+(x.discount||0),side:state.side}
   const following=(opener&&!f.cast||x.focus&&hand.some(a=>isHex(a.id)))?0:word==='Clutch'&&finishers>1?cards.length-finishers:j+1
   if(x.control){
    // Shortening the range is distinct from lowering the swing effort.
    // Search the useful part of the slider including the exact pin gap.
    const d=dist(ball,pin),range=statisticsAt(2).range
    const gap=round(range-(d-fx.hops*hopYards)/minPlanEffort)
    for(const amount of new Set([5,10,15,20,clamp(gap,1,20)]))
     consider(following,{...view,trim:amount,fx:{...fx,trim:fx.trim+amount}})
   }else if(x.foot){
    for(const sign of [-1,1]){
     const q=footLie(sign)
     if(q)consider(following,{...view,side:sign,ball:q,spores:!!sporeAt(q)})
    }
   }else consider(following,view)
  }
 }
 consider(0,seeds)
 return [...options.values()]
}
// Use the normal payment, exile, redraw and card-choice code. Finish each
// choice before the next search so the rival cannot leave a player prompt.
function rivalPlay(id,side=0,slot=-1,trim=0){
 const i=slot>=0?slot:P.hand.findIndex(c=>c.id===id&&cost(c)<=P.focus)
 if(P.hand[i]?.id!==id)return false
 const cut=id===19?rivalTrim():null
 if(id===19&&!cut)return false
 if(i<0)return false
 const before=P.played
 play(i)
 if(isHex(id))return !heldHex(id)
 if(P.played===before)return false
 if(screen==='control'){
  P.fx.trim+=clamp(round(trim),0,20);finishChoice()
 }else if(screen==='forget'){
  forgetDiscard(cut.card);finishChoice()
 }else if(screen==='lock'){
  const card=P.hand.splice(rivalDiscard(P.hand),1)[0]
  delete card.discount;P.draw.unshift(card);finishChoice()
 }else if(screen==='exchange'){
  P.hand.forEach((a,j)=>{if(rivalKeep(a)<1.2)toggleExchange(j)})
  confirmExchange()
 }else if(screen==='recall'){
  const j=rivalRecall()
  if(j>=0){const a=P.discard.splice(j,1)[0];delete a.discount;takeCard(a)}
  finishChoice()
 }else if(screen==='foot'){
  const spot=footLie(side||1)||footLie(-(side||1))
  if(spot){P.ball=spot;P.spores=!!sporeAt(spot);P.approach=false}
  finishChoice()
 }
 return true
}

// First screen a wide variety of routes, then sample a short list with the
// same deterministic dispersion for every hand. No calls to nextRand().
const rivalClouds=new Map()
function rivalSpread(size,effort){
 const band=round(effort*80),key=size*100+band
 if(!rivalClouds.has(key))rivalClouds.set(key,spreadSamples(size,band/80))
 return rivalClouds.get(key)
}
function rivalRouteValue(row,count){
 const {st,option,indices,center}=row
 const vals=[],echo=st.echo+1,cloud=rivalSpread(count,st.effort)
 const far=st.farthest?[]:null
 let risk=0,good=0,still=0
 for(let i=0;i<count;i++){
  const offset=cloud[i]
  // Stratify the secret ice bearings without looking at the actual shot RNG.
  const ice=st.slide?[(i*7%count+.5)/count,((i+.5)*.61803398875)%1]:null
  const o=landing(st,offset[0],offset[1],indices,arrivalHeading(st),ice)
  if(far)far.push(o)
  if(o.penalty)risk++
  if(o.princeHop&&!o.penalty&&o.block<0)good++
  if(!o.holed&&!o.putts)still++
  vals.push(expectedFinish(o))
 }
 let value=0,danger=(risk/count)**echo,unfinished=(still/count)**echo
 if(far){
  // Sort on the lie's distance, not the planner's preferred score. A
  // conditional green echo adds one ball only on qualifying first shots.
  far.sort((a,b)=>dist(a.q,pin)-dist(b.q,pin))
  let cdf=0,qualify=0
  danger=unfinished=0
  for(const [i,o] of far.entries()){
   if(extraGreenBall(st,o))qualify++
   const p=(i+1)/count,q=(p-qualify/count*(1-p))*p**(echo-1),weight=q-cdf
   value+=weight*expectedFinish(o)
   if(o.penalty)danger+=weight
   if(!o.holed&&!o.putts)unfinished+=weight
   cdf=q
  }
 }else{
  vals.sort((a,b)=>a-b)
  for(let i=0;i<count;i++)value+=vals[i]*((1-i/count)**echo-(1-(i+1)/count)**echo)
 }
 // A warm-up or banked Focus matters only if there will be another shot.
 row.value=value+.16*danger+.00042*st.radius+option.ids.length*.00045
   -option.future*unfinished-option.flex
 row.danger=danger
 row.bounce=center.princeHop&&center.block<0&&danger<=.18&&good/count>=.2
 return row
}
function rivalBest(choices){
 // Apply the same measure of the next shot to an actual Scramble choice.
 // A safe recovery from the fairway can beat a shorter lie behind a rock.
 return choices.reduce((a,b)=>{
  const diff=expectedFinish(a)-expectedFinish(b)
  return abs(diff)>.001?(diff<0?a:b):(lieValue(a)<=lieValue(b)?a:b)
 })
}
function planRivalLine(quick=false){
 // Practice simulations can occupy the player's seat. Search with the
 // same first-contact convention the next live swing will actually use.
 const owner=P,skill=currentSkill(),pointAim=!isRival()
 const options=rivalOptions(quick?64:160)
 const shortlist=[]
 let dry=null,skip=null
 try{
  for(const option of options){
   // Only replace the local view. S, the live deck, the lie and displayed
   // card prices are never written by a hypothetical move.
   P=Object.create(owner)
   Object.assign(P,{fx:option.fx,hand:option.hand,focus:option.focus,ball:option.ball,spores:option.spores})
   const d=dist(P.ball,pin),ox=P.ball.x,oy=P.ball.y,heading=q=>atan2(q.y-oy,q.x-ox)
   const direct=heading(pin),lane=heading(defaultTarget())
   const routes=[],seen=new Set()
   let pinLine=false
   function consider(k,club,angle,effort=1,lock=false){
    if(effort<=0)return
    const key=[club.id,round(angle*760),round(effort*850),+lock].join()
    if(seen.has(key))return
    seen.add(key)
    const aim=lock?pin:{x:ox+cos(angle)*max(d,100),y:oy+sin(angle)*max(d,100)}
    const st=statisticsAt(k,club,aim,lock,effort,skill,pointAim)
    const indices=nearbyTrees(st),center=landing(st,0,0,indices)
    if(center.penalty||center.block>=0&&dist(center.q,P.ball)<1)return
    const inGreen=center.putts||center.holed
    let estimate
    if(inGreen){
     // A hole-out on the center ray alone is a poor measure of accuracy.
     // Use the probability mass of the two rings for the preliminary sort.
     const offset=dist(center.final,pin),tight=tightWeight(st.effort)
     const reach=r=>{
      const t=st.radius>0?clamp((r-offset*.55)/st.radius,0,1):Number(offset<=r)
      const p=spreadMassAtSquared(t*t,tight)
      return st.farthest?p**(1+st.echo):1-(1-p)**(1+st.echo)
     }
     // A direct hit saves both putts even with Thorncup in hand.
     estimate=2-reach(max(st.puttRadius,holeRadius()+rimOverlap))-reach(holeRadius()+rimOverlap)+st.radius*.004+(st.blood?1-reach(max(bloodBoundary,st.puttRadius)):0)
     pinLine=true
    }else{
     estimate=expectedFinish(center)+.002*dist(center.q,pin)+st.radius*.0025+(st.farthest?.055:-.072)*st.echo-option.future
     if(center.block>=0)estimate+=.19
    }
    routes.push({k,id:club.id,aim,effort:st.effort,lock,indices,st,center,view:P,option,estimate:estimate-option.flex})
   }
   function targetLine(k,club,q,full,hops=full.hops,run=0){
    const distance=dist(q,P.ball)
    let a=heading(q),power=clamp((distance-hops*hopYards+run)/full.range,minPlanEffort,1)
    // Solve through the actual bend and wind. The last hop travels along
    // the tangent at touchdown, which matters on the two curve cards.
    const rounds=full.bend.x||full.bend.y?4:full.drift>0||full.site.turn||linksGround?.hills||pointAim&&full.roll?2:0
    for(let j=0;j<rounds;j++){
     const aim={x:ox+cos(a)*100,y:oy+sin(a)*100}
     const s=statisticsAt(k,club,aim,false,power,skill,pointAim),out=arrivalHeading(s)
     // Solve the target backwards from the selected contact point. A
     // sloped green can pull the roll across the original heading. The
     // final ranking still sweeps every bounce, obstacle and turf change.
     const carry=touchdown(s,s.goal,out)
     const rolling=rollDistance(s,s.goal)
     const trail=rolling?slopeRun(carry,out,rolling):{...out,d:0}
     const recovery=hops*hopYards-run
     const dx=q.x-carry.x+s.a.x*s.travel-trail.x*trail.d-out.x*recovery
     const dy=q.y-carry.y+s.a.y*s.travel-trail.y*trail.d-out.y*recovery
     a=atan2(dy,dx);power=clamp(hypot(dx,dy)/s.range,minPlanEffort,1)
    }
    consider(k,club,a,power)
   }
   const teeLine=dist(tee,P.ball)<1
   for(const k of [2,1,0]){
    if(pinLine&&quick&&k<2)break
    for(const id of P.racks[k]){
     const club=clubBook[id],full=statisticsAt(k,club,pin,false,1,skill,pointAim)
     const reach=full.range+full.hops*hopYards
     if(reach<d-28&&k===2)continue
     if(full.range*minPlanEffort+full.hops*hopYards>d+40&&k!==2)continue
     if(reach>=d-20){
      targetLine(k,club,pin,full)
      if(full.slide)targetLine(k,club,{x:pin.x,y:pin.y+full.slide*.9},full)
      // A rolling ball can cross the lip anywhere along its final leg.
      // Aim the middle of the roll over the cup as well as the stopping point.
      if(!quick&&!full.hops&&full.range>d+1){
       targetLine(k,club,pin,full,0,full.roll*.5*min(1,d/full.range))
      }
      if(full.canCheck){
       consider(k,club,direct,1,true)
       // With bonus Hop, use an abbreviated pin-locked wedge to set down
       // before the cup, or hole out before his final bounce takes off.
       if(full.hops&&d<full.range*minPlanEffort+full.hops*hopYards+4){
        consider(k,club,direct,clamp(1-full.hops*hopYards/d,minPlanEffort,1),true)
        targetLine(k,club,pin,full,0)
       }
      }
     }
     if(reach>d+45||pinLine&&k<2&&reach>d+15)continue
     if(!quick||k===0||reach>=d-65){
      consider(k,club,direct)
      if(teeLine||map.sound)consider(k,club,lane)
      if(!quick||k===0)for(const route of map.lanes){
       const q=remainingLine(route)[0]
       if(q&&dist(q,P.ball)>max(35,reach*.55)&&dist(q,pin)>5){
        consider(k,club,heading(q))
        if(!quick&&dist(P.ball,q)<reach-7)targetLine(k,club,q,full)
       }
      }
      // Width, not just maximum distance, matters around bends.
      for(const n of quick?[10,24]:[5,10,16,24,35,50,68]){
       consider(k,club,direct+n*PI/180)
       consider(k,club,direct-n*PI/180)
      }
      if(full.hops&&!quick&&(map.lakes.length||map.streams?.length)){
       for(let deg=-40;deg<=40;deg+=3){
        const a=direct+deg*PI/180
        if(lie({x:ox+cos(a)*full.travel+full.bend.wx,y:oy+sin(a)*full.travel+full.bend.wy})==='Water')consider(k,club,a)
       }
      }
     }
    }
   }
   routes.sort((a,b)=>a.estimate-b.estimate)
   // Keep a candidate for each combination so the final pass can distinguish
   // a wider center line from a safer alternative landing.
   shortlist.push(...routes.slice(0,quick?1:4))
   if(!quick&&routes.some(r=>r.st.hops)){
    const wet=routes.find(r=>r.center.princeHop)
    if(wet&&!shortlist.includes(wet))shortlist.push(wet)
   }
  }
  shortlist.sort((a,b)=>a.estimate-b.estimate)
  const finalists=shortlist.slice(0,quick?7:52)
  // Keep the strongest line with and without a water hop. A shortlist
  // crowded with similar plays should not eliminate the comparison.
  function includeAlternate(pool,chosen,wet){
   const line=pool.find(r=>!!r[wet]!==!!pool[0][wet])
   if(line&&!chosen.includes(line))chosen.push(line)
  }
  if(!quick)for(const option of options){
   if(finalists.some(r=>r.option===option))continue
   const alternative=shortlist.find(r=>r.option===option)
   if(alternative)finalists.push(alternative)
  }
  const wet=shortlist.find(r=>r.center.princeHop),dryLine=shortlist.find(r=>!r.center.princeHop)
  for(const candidate of [wet,dryLine])if(candidate&&!finalists.includes(candidate))finalists.push(candidate)
  for(const row of finalists){
   P=row.view;rivalRouteValue(row,quick?8:12)
  }
  finalists.sort((a,b)=>a.value-b.value)
  const best=finalists.slice(0,quick?3:16)
  includeAlternate(finalists,best,'bounce')
  for(const row of best){
   P=row.view;rivalRouteValue(row,quick?20:64)
   if(row.bounce){
    if(!skip||row.value<skip.value)skip=row
   }else if(!dry||row.value<dry.value)dry=row
  }
 }finally{P=owner}
 const chosen=skip&&(!dry||skip.value<=dry.value+.015)?skip:dry
 if(!chosen)return {k:P.club,id:P.selected[P.club],aim:P.aim,lock:P.approach,effort:P.effort,ids:[],bounce:false}
 const {value,danger,k,id,aim,lock,effort,bounce,option}=chosen
 return {value,danger,k,id,aim,lock,effort,ids:option.ids,slots:option.slots,trim:option.trim,side:option.side,bounce,
  dryValue:dry?.value,skipValue:skip?.value}
}
function prepareRival(quick=false){
 const cards=[]
 let plan
 // A new draw, returned discard or changed lie can change the best line.
 // Stop at the first reveal. Re-plan from the new, visible hand only.
 for(let j=0;j<18;j++){
  if(j<17&&P.lastLie&&P.hand.some(a=>a.id===29&&cost(a)<=P.focus)&&rivalReplayValue()>.52){
   if(rivalPlay(29)){cards.push(29);continue}
  }
  plan=planRivalLine(quick)
  if(j===17)plan={...plan,ids:[]}
  let again=false
  for(const [n,id] of plan.ids.entries()){
   const held=P.hand[plan.slots?.[n]],length=P.hand.length
   if(!rivalPlay(id,plan.side,plan.slots?.[n],plan.trim)){again=true;break}
   cards.push(id)
   const x=rivalEffect(id)
   if(P.hand.length!==length-1||x.draw||x.foot||x.exchange||x.recall||x.discount||x.thin||gilding(held)?.draw||held.charm==='well'){
    again=true;break
   }
  }
  if(!again)break
 }
 P.club=plan.k;P.selected[plan.k]=plan.id;P.aim={...plan.aim}
 P.approach=plan.lock;P.effort=plan.effort??1;P.full=false;P.pointAim=false
 P.plan={cards,bounce:plan.bounce}
 undo=[];parts=[];updateView();checkpoint()
 return {...plan,ids:cards}
}
