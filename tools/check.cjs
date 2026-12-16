const fs=require('fs'),noop=()=>{},cc=new Proxy({},{get:(t,k)=>t[k]??(()=>({addColorStop:noop}))}),canvasStub={getContext:()=>cc,addEventListener:noop}
const document={getElementById:()=>canvasStub,createElement:()=>canvasStub},window={addEventListener:noop},localStorage={setItem:noop,getItem:noop},assets=[]
const js=fs.readFileSync(require('path').join(__dirname,'../arcane.js'),'utf8')
const src=js.split('(()=>{').slice(1).join('(()=>{').split('const assets=window.arcaneArt')[0]
eval(src+'\n('+runTests.toString()+')()')
function runTests(){
const assert13=require('node:assert/strict')
const eq=(a,b,n='')=>assert13.ok(Math.abs(a-b)<1e-6,n+' expected '+b+' got '+a)
for(let h of [0,1,2]){
 newGame(0,0,true,-1,[h,0])
 eq(heroId(),h);eq(stats().range,h===1?252:210)
 eq(stats().spread,.13*(h===0?.8:1))
 for(let i=0;i<12;i++){
  beginTurn()
  eq(P.hand.length,h===2?6:5)
 }
 P.items=[5];beginTurn();eq(P.hand.length,h===2?7:6)
 P.items=[];beginTurn()
 P.hand=[{id:17},{id:18}]
 let s=stats();play(0);play(0);eq(stats().range,s.range*1.1);eq(stats().spread,s.spread*.9)
 revert();revert();eq(stats().range,s.range)
 for(let k of [0,1,2]){
  P.club=k;P.spores=false;let normal=stats()
  P.spores=true
  let bad=stats();eq(bad.range,normal.range*.7);eq(bad.radius,normal.radius*1.30);eq(bad.spread,normal.spread*1.3)
 }
 P.spores=false;S.wind.mph=0
 for(let dy of [25,-25]){
  P.ball={x:pin.x,y:pin.y+dy}
  P.strokes=1;P.broken=trees.map((_,j)=>j);beginTurn()
  for(let k of [0,1,2]){
   changeClub(k);resetAim()
   let st=stats();eq(st.travel,25);eq(dist(st.goal,pin),0)
   assert13(landing(st,0,0).holed)
   toggleApproach();assert13(!stats().short);eq(stats().travel,stats().range)
   toggleApproach();assert13(stats().short)
   aim({x:pin.x+7,y:pin.y});eq(stats().goal.x,pin.x+7)
   aim({x:pin.x+24,y:pin.y});eq(stats().travel,stats().range)
  }
 }
 P.ball={...tee};resetAim();P.club=0;P.spores=true;launchShot();assert13(!P.spores);assert13(flight.st.range<200)
}
console.log("All golfer hand sizes, club stats, poison, approach and full carry checks passed")
newGame(3,0,true,-1,[1,2]);eq(stats().range,252);P.strokes=par;endHole(true);nextHole();eq(P.hand.length,6);eq(heroId(),2)
newGame(2,0,true,-1,[1,2]);eq(stats().range,252);P.spores=true;launchShot();finishFlight();eq(P.hand.length,6);eq(heroId(),2);assert13(P.spores);launchShot();assert13(!P.spores)
let caps13=0,golems13=0
for(let wild of [false,true]){
 for(let hole=0;hole<9;hole++){
  newGame(0,0,wild,hole)
  if(hole==3)eq(P.deck.filter(c=>c.hollow).length,5)
  for(let f of features){
   if(f.type=='spore'){
    caps13++;eq(f.r,7)
    const line=y=>({route:[{x:f.x-20,y:f.y+y,d:0},{x:f.x+20,y:f.y+y,d:40}],length:40})
    for(let dy of [0,6.999,7,7.00001,8]){
     let a=line(dy),b=sporeEntry(a,a.route[0],a.route[1])
     assert13.equal(!!b,dy<=7)
     if(b)eq(dist(along(a,b.d),f),7)
    }
    let hit=landing({...stats(),goal:f,ignore:100},0,0,0,0,0)
    assert13(!hit.penalty)
    let walk=planWalk(P.ball,hit.q)
    assert13.equal(sporeEntry(walk,P.ball,hit.q).cap,f)
    assert13.equal(sporeRisk(P.ball,hit.q),f)
   }
   if(f.type=='golem'){
    golems13++;assert13.equal(lie(f),'Fairway');assert13.equal(lie(f.exit),'Fairway')
    let s={...stats(),goal:f,ignore:100}
    let o=landing(s,0,0)
    assert13.equal(o.event,f);assert13(!o.penalty);assert13.deepEqual(o.q,f.exit)
    assert13(dist(o.q,pin)<dist(f,pin)-100)
    let walk=planWalk(P.ball,o.q)
    for(let q of walk.route)assert13(!wetGround(q.x,q.y))
    assert13(dist(walk.route.at(-1),o.q)<10)
    settle(o);eq(P.strokes,1);assert13.deepEqual(P.ball,f.exit)
   }
  }
 }
}
eq(golems13,4);eq(caps13,10)
console.log('All',golems13,'throws and',caps13,'mushrooms checked, including exact radius and walking route')
newGame();P.strokes=par;endHole(true)
eq(contracts.length,25);let drawn=new Set()
for(let i=0;i<512;i++){
 let ids=dealBets();eq(new Set(ids).size,3);assert13(ids.some(i=>contracts[i][2]<=15));ids.forEach(i=>drawn.add(i))
}
eq(drawn.size,25)
const yes=[{hazards:0},{blockedCount:0},{autoPuts:1},{d:0},{d:-1},{played:5},{first:1},{clubs:7},{drives:0},{longest:250},{sand:0,rough:0},{sand:1,d:1},{played:0},{maxCast:3},{finishFocus:0},{hasPrecision:true},{short:1,d:0},{teeLie:'Fairway'},{last:2},{near:2},{d:-2},{d:1},{clubs:4},{played:2,d:0},{autoPuts:0}]
const no=[{hazards:1},{blockedCount:1},{autoPuts:2},{d:1},{d:0},{played:4},{first:0},{clubs:5},{drives:1},{longest:249.9},{sand:0,rough:1},{sand:1,d:2},{played:1},{maxCast:2},{finishFocus:1},{hasPrecision:false},{short:1,d:1},{teeLie:'Sand'},{last:0},{near:2.01},{d:-1},{d:0},{clubs:3},{played:3,d:0},{autoPuts:1}]
for(let i=0;i<25;i++){
 let [name,,stake,pay]=contracts[i];assert13(pay>stake)
 for(let mode of [0,1,2]){
  let test=mode?yes[i]:no[i]
  Object.assign(P,{gold:200,contract:null,holed:mode<2},test)
  P.roundStats={...emptyStats(),...test}
  P.sale.bounties=[i]
  acceptWager(i,0);acceptWager(i,0);eq(P.gold,200-stake)
  let old=clone({S,screen:'reward',undo,choices});restoreRun(old)
  completeContract(test.d??0);completeContract(test.d??0)
  eq(P.gold,200-stake+(mode===1?pay:0),name)
 }
}
console.log('25 wagers reached in rotation. All stakes, wins, misses, pickups and saves passed.')

const ck=require('node:assert/strict')
const near14=(a,b,n='')=>ck(Math.abs(a-b)<1e-6,n+' expected '+b+' got '+a)
let buckets=[0,0,0,0],speeds=new Set()
for(let i=0;i<10000;i++){
 let a=[(i+.5)/1e4,(i%100)/100,(i%16)/16]
 let {mph,bearing}=drawWind(4,()=>a.shift())
 ck(mph>=0&&mph<=20&&Number.isInteger(mph))
 speeds.add(mph);buckets[mph<=4?0:mph<=8?1:mph<=12?2:3]++
}
ck.deepEqual(buckets,[5000,3000,1500,500]);ck.equal(speeds.size,21)
console.log('Wind bands',buckets)
newGame(3);let first14=clone(S.wind);P.strokes=4;endHole(true);nextHole();ck.deepEqual(S.wind,first14)
P.strokes=5;endHole(true);nextHole();ck.equal(S.wind.hole,1)
newGame(1);let days14=[]
for(let k=0;k<9;k++){S.hole=k;startHole();days14.push(clone(S.wind));for(let j=0;j<5;j++)nextRand()}
newGame(1)
for(let k=0;k<9;k++){
 S.hole=k;startHole();ck.deepEqual(S.wind,days14[k])
 P.strokes=2;beginTurn();ck.deepEqual(S.wind,days14[k])
 let d=clone({S,screen:'',undo:[],choices:[]});restoreRun(d);ck.deepEqual(S.wind,days14[k])
}
console.log('Same wind through strokes, local versus, reload and daily')
newGame()
const tee14={...P.ball}
let t14=terrain
for(let h of [0,1,2])for(let k of [0,1,2]){
 S.heroes[0]=h;P.club=k;terrain=new Uint8Array(TW*TH).fill(1)
 let s=stats()
 for(let [lieCode,carry,spread] of [[3,1,1],[1,1,1],[0,.8,1.2],[8,.6,1.4]]){
  terrain.fill(lieCode);let v=stats()
  near14(v.range,s.range*carry,'carry');near14(v.radius,s.radius*spread,'pattern');near14(v.spread,s.spread*spread,'rate')
  P.spores=true
  near14(stats().range,v.range*.7);near14(stats().radius,v.radius*1.3)
  P.spores=false;P.fx.clean=true
  near14(stats().range,s.range);near14(stats().radius,s.radius)
  P.fx.clean=false
 }
}
console.log('All terrain multipliers and exemptions passed for every golfer and club type')
S.wind={hole:0,mph:20,bearing:0};P.club=0;P.ball={x:500,y:580};P.aim={x:500,y:300}
terrain.fill(1);trees=[];features=[]
let st14=stats();near14(st14.drift.x,20);near14(st14.drift.y,0)
let curved14=landing(st14,0,0,0,0,0)
near14(curved14.q.x,520);near14(boardPos(curved14,airtime(st14)/2,st14).x,505)
trees=[{x:505,y:475,r:2,height:99,kind:'tree',pic:'broad'}]
let crash14=landing(st14,0,0,0,0,1)
ck.equal(crash14.block,0);near14(crash14.rollYards,0)
near14(boardPos(crash14,shotDuration(crash14,st14),st14).y,crash14.q.y)
trees=[];S.wind.mph=0;st14=stats()
let r14=landing(st14,0,0,0,0,1)
near14(r14.rollYards,8)
near14(boardPos(r14,airtime(st14)+r14.rollTime*.5,st14).y,364)
near14(boardPos(r14,shotDuration(r14,st14),st14).y,362)
near14(landing(st14,0,0,0,0,0).rollYards,0)
near14(landing(st14,0,0,0,0,.53).rollYards,4.24)
trees=[{x:500,y:364,r:2,height:5,kind:'log',pic:'mosslog'}]
let blocked14=landing(st14,0,0,0,0,1);ck.equal(blocked14.block,0);near14(blocked14.rollYards,4)
trees=[];features=[{type:'burrow',x:500,y:364,r:2}]
ck.equal(landing(st14,0,0,0,0,1).event.type,'burrow')
features=[];terrain[367*TW+300]=5
let wet14=landing(st14,0,0,0,0,1);ck.equal(wet14.penalty,1);ck.equal(wet14.label,'Water')
terrain.fill(2);P.ball.x=pin.x;let cup14=landing({...st14,goal:{x:pin.x,y:pin.y+4}},0,0,0,0,1)
ck(cup14.holed);near14(cup14.rollYards,4)
terrain=t14
console.log('Curved flight, midair collision, roll path, water, solid obstacles, burrow, and cup passed')

const ckBook=require('node:assert/strict')
const validStops={addColorStop(t,col){ckBook(typeof col=='string'&&!!col.trim(),'Bad course gradient color')}}
const restoreGrad=c.createLinearGradient
c.createLinearGradient=()=>validStops
// The test canvas has no real bitmap. Skip artwork while verifying all badge colors.
const paintArt=itemArt
itemArt=()=>{}
for(let wild of [true,false])for(let hole=0;hole<9;hole++){newGame(0,0,wild,hole);sealFor(hole)}
itemArt=paintArt
c.createLinearGradient=restoreGrad
journal={};bookNews=[]
newGame(0,0,true,0)
let f14=groundRune
let force14={...stats(),goal:f14,radius:1,ignore:99}
predict(force14)
ckBook.equal(seenCount(),0,'preview may not unlock an entry')
settle(landing(force14,0,0,0,0,0));ckBook(journal.rune);ckBook.equal(P.focus,2)
let one14={...journal.rune}
discover('rune');ckBook.deepEqual(one14,journal.rune)
newGame(0,0,true,2)
let o14=landing({...stats(),goal:stoneGolem,ignore:99},0,0,0,0,0)
ckBook(!journal.golem)
settle(o14);ckBook.equal(journal.golem.course,'Elder Pass')
newGame(0,0,true,3)
ckBook(journal.cave)
let e14=features.find(f=>f.type==='spore')
settle(landing({...stats(),goal:e14,ignore:99},0,0,0,0,0))
ckBook(P.spores&&journal.spore)
openBook();ckBook.equal(screen,'encyclopedia');ckBook(seenPage(bookPage));bookKey('arrowleft');ckBook(seenPage(bookPage))
bookKey('escape');ckBook.equal(bookPage,-1);bookKey('escape');ckBook.equal(screen,'')
const list14=new Set(['sand','water'])
for(let wild of [true,false])for(let hole=0;hole<9;hole++){
 newGame(0,0,wild,hole)
 for(let e of features)list14.add(e.type)
 for(let a of trees)list14.add(a.pic)
}
ckBook.deepEqual(new Set(specimens.map(e=>e[0])),list14)
for(let row of specimens)ckBook(tiles[row[2]]||row[2]==='bunker')
console.log('All 18 hole badges, 28 Encyclopedia entries, interaction gating and navigation passed')
}
