const fs=require('fs'),noop=()=>{},cc=new Proxy({},{get:()=>()=>({addColorStop:noop})}),canvasStub={getContext:()=>cc,addEventListener:noop}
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
 P.spores=false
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
    let hit=landing({...stats(),goal:f,ignore:100},0,0)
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
}
