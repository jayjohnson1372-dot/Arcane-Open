const fs=require('fs'),noop=()=>{},cc=new Proxy({},{get:(t,k)=>t[k]??(()=>({addColorStop:noop}))}),canvasStub={getContext:()=>cc,addEventListener:noop}
const document={getElementById:()=>canvasStub,createElement:()=>canvasStub},window={addEventListener:noop},localStorage={setItem:noop,getItem:noop},assets=[]
const path=require('node:path')
const root=path.join(__dirname,'..')
const page=fs.readFileSync(path.join(root,'index.html'),'utf8')
const sheets=[]
for(const [,pack] of page.matchAll(/<script src="(art\/[^"]+)"><\/script>/g)){
 const data=fs.readFileSync(path.join(root,pack),'utf8').trim()
 if(!data.startsWith('window.arcaneArt.push(')||!data.endsWith(');'))throw Error(pack)
 sheets.push(...JSON.parse('['+data.slice('window.arcaneArt.push('.length,-2)+']'))
}
if(sheets.length!==211)throw Error('Sheet count')
for(const sheet of sheets)if(sheet&&(!sheet.startsWith('data:image/webp;base64,UklGR')||Buffer.from(sheet.split(',')[1],'base64').toString('ascii',8,12)!=='WEBP'))throw Error('Packaged art')
const js=fs.readFileSync(require('path').join(__dirname,'../arcane.js'),'utf8')
const src=js.split('(()=>{').slice(1).join('(()=>{').split('const assets=window.arcaneArt')[0]
eval(src+'\n;('+runTests.toString()+')()')
function runTests(){
const assert=require('node:assert/strict')
const eq=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' should equal '+y)
Math.random=()=>.341
assert.equal(holes.length,18)
assert.deepEqual(courses,['Beginner','Intermediate'])
for(let n of [0,1]){
 assert.equal(roundPar(n),36)
 assert.equal(roundYards(n),[3426,3447][n])
 for(let i=0;i<9;i++){
  const ix=n*9+i
  newGame(0,0,true,ix,[2,0])
  assert.equal(S.nine,n);assert.equal(S.hole,i)
  assert.equal(map,holes[ix]);assert.equal(layoutIndex(),ix)
  assert.equal(lie(pin),'Green')
  if([11,13,17,18].includes(ix+1)){
   assert.equal(trees[0].kind,'tree');assert.equal(lie(trees[0]),'Fairway')
   assert.equal(trees[0].height,23)
  }
 }
}
for(let a=0;a<24;a++){
 const grid=spriteRects[a]
 assert(sheets[poseSources[a]]);assert.equal(grid.length,strideCount(a)*8)
 assert(grid.every(t=>t.length===4&&t[2]>0&&t[3]>0))
}
for(const [prefix,count] of [['reader',24],['cart',32],['mates',48],['keeper',48]]){
 for(let j=0;j<count;j++)assert(tiles[prefix+j])
}
assert.equal(marshalPose(0),'reader0')
assert.equal(marshalPose(1),'reader8')
assert.equal(marshalPose(15),'reader23')
console.log('Both nines, four drive trees, character poses and NPC frame tables passed.')
for(const h of [3,4,5]){
 newGame(4,0,true,-1,[2,h],0)
 assert.equal(P.hand.length,5);assert.equal(P.focus,4)
 P.strokes=1;beginTurn();assert.equal(P.focus,3);assert.equal(P.hand.length,5)
 P.strokes=par;endHole(true)
 assert(isRival());assert.equal(heroId(),h)
 assert.equal(P.hand.length,h===3?6:5);assert.equal(stats().ignore,Number(h===4))
 assert.equal(stats().waterHop,Number(h===5))
 P.strokes=1;beginTurn();assert.equal(P.hand.length,h===3?6:5);assert.equal(stats().ignore,0)
}
newGame(0,0,true,-1,[2,1]);P.strokes=1;P.club=0;P.racks[0].push(1)
const old=stats().range,hand=clone(P.hand)
switchVariant();assert.equal(P.selected[0],1);assert(stats().range>old)
switchVariant(-1);eq(stats().range,old);assert.deepEqual(P.hand,hand)
P.strokes=par;endHole(true);assert.equal(screen,'tally')
advanceFromCard();visit(3);const coins=P.gold,deck=clone(P.deck)
askTree();assert.equal(new Set(P.treeOffer).size,3);skipLeaves()
assert.equal(P.treeOffer,null);assert.deepEqual(P.deck,deck);assert.equal(P.gold,coins-15)
askTree();takeLeaf(P.treeOffer[1]);assert.equal(P.deck.length,deck.length+1);leaveStall()
let rare=0,uncommon=0,legend=0,stars=[0,0]
const runs=24000
for(let j=0;j<runs;j++){
 P.sale={};stockForStop()
 const seed=S.seed;stockForStop();assert.equal(S.seed,seed)
 const [b,c]=P.sale.stock,bTier=b.map(id=>ballBook[id].tier),cTier=c.map(id=>clubBook[id].tier)
 assert(bTier.includes(0));assert.equal(cTier.length,1)
 assert(new Set(bTier).size===b.length)
 rare+=Number(bTier.includes(2));uncommon+=Number(bTier.includes(1))
 const count=[...bTier,...cTier].filter(x=>x===3).length
 assert(count<=1);legend+=count
 stars[0]+=Number(bTier.includes(3));stars[1]+=Number(cTier.includes(3))
}
assert(stars.every(x=>x>0))
for(const [n,expected] of [[uncommon,.5],[rare,1/3],[legend,.25]])assert(abs(n/runs-expected)<.015)
console.log('Shops',runs,'common 100%, uncommon / rare / legendary',...[uncommon,rare,legend].map(n=>(100*n/runs).toFixed(2)+'%'))
newGame(0,0,true,1,[2,1])
// A clear test strip allows exact distances and isolated obstacle heights.
terrain=new Uint8Array(TW*TH).fill(1);trees=[];P.ball={x:500,y:550};pin={x:500,y:305}
P.club=2;P.aim={...pin};P.approach=false
let st=stats(),o=landing(st,0,0)
assert.deepEqual(o.arcs.map(a=>a.phase),['flight','roll'])
eq(o.arcs.at(-1).D,2);eq(dist(o.q,st.goal),0)
// A 2D normal truncated at one radius. Distinguish the requested CDF
// from a flat 70/30 mixture or a clamped normal that piles up at the rim.
eq(spreadRadiusAt(0),0);eq(spreadRadiusAt(.7),.5);eq(spreadRadiusAt(1),1)
for(const samples of [planningSamples,dragSamples,oddsSamples]){
 const inner=samples.filter(([x,y])=>hypot(x,y)<=.5).length
 eq(inner/samples.length,.7)
}
S.seed=20261219
const initialSeed=S.seed,quadrants=[0,0,0,0]
for(let i=0;i<6;i++){
 const motion=Array.from({length:80},(_,j)=>idleMotion(i,j/10))
 assert(motion.some(f=>f.nod>.45)&&motion.some(f=>f.nod<-.35))
 assert(motion.some(f=>f.blink>.55)&&motion.some(f=>f.breath>.95))
 const a=idleMotion(i,.27),b=idleMotion(i,8.27)
 for(const k of Object.keys(a))eq(a[k],b[k])
}
const odds=predict(st)
assert.equal(initialSeed,S.seed)
assert.equal(odds.n,1440)
const shots=100000
let inner=0,core=0
for(let j=0;j<shots;j++){
 const finish=calcLanding(st).q,err=dist(finish,st.goal)/st.radius
 assert(err<1)
 if(err<.5)inner++
 if(err<.25)core++
 quadrants[Number(finish.x>st.goal.x)*2+Number(finish.y>st.goal.y)]++
}
assert(abs(inner/shots-.7)<.005)
assert(abs(core/shots-(1-Math.exp(-spreadFalloff/16))/spreadMass)<.005)
assert(quadrants.every(n=>abs(n/shots-.25)<.006))
console.log('Unobstructed finishes within half the radius',inner,'of',shots,'quadrants',quadrants)
S.seed=initialSeed
const pair=mirrorShot(st)
assert.equal(pair.length,2)
eq(pair[0].final.x+pair[1].final.x,2*st.goal.x)
eq(pair[0].final.y+pair[1].final.y,2*st.goal.y)
for(let j=0;j<64;j++){
 const a=j*TAU/64,trial=landing(st,.97*cos(a),.97*sin(a))
 eq(dist(trial.q,shotCenter(st,o)),.97*st.radius)
}
P.fx.hops=1;st=stats();o=landing(st,0,0)
const h=o.arcs.at(-1);eq(h.D,20);eq(pointOnArc(h,.5).height,3);eq(dist(o.q,st.goal),20)
trees=[{x:500,y:460,height:1.5,r:2,kind:'stone'}];assert.equal(landing(st,0,0).block,-1)
trees[0].height=4;assert.equal(landing(st,0,0).block,0)
trees[0].kind='tree';trees[0].height=23;assert.equal(landing(st,0,0).block,0)
st.ignore=1;assert.equal(landing(st,0,0).block,-1)
trees=[];P.fx.hops=0;st=stats()
terrain[cellAt(500,472)]=5
assert.equal(landing(st,0,0).penalty,1)
st.waterHop=1;o=landing(st,0,0);assert(o.princeHop&&!o.penalty);eq(dist(o.points[0],o.q),20)
terrain[cellAt(500,452)]=5;o=landing(st,0,0);assert.equal(o.penalty,1);assert.equal(o.arcs.length,2)
console.log('Roll, spread, Hop distance and apex, collision, Topple and water tests passed.')
function decision(nine,hole,ids){
 newGame(4,0,true,-1,[2,5],nine);S.hole=hole;startHole()
 P.strokes=par;endHole(true)
 P.hand=ids.map(id=>({id}));P.draw=[{id:2}]
 const plan=prepareRival(),seed=S.seed
 planRivalLine();assert.equal(S.seed,seed)
 const saved=clone({S,screen,choices,undo,courseTime})
 restoreRun(saved);assert(P.plan)
 assert.equal(P.plan.bounce,plan.bounce)
 return [plan,landing(stats(),0,0)]
}
const [skip,green]=decision(1,6,[4,3,1,7,10])
assert(skip.bounce&&skip.skipValue<skip.dryValue)
assert(green.princeHop&&green.putts&&!green.penalty)
const [dry,safe]=decision(0,0,[1,1,5,2,8])
assert(!dry.bounce&&dry.dryValue<dry.skipValue&&!safe.princeHop)
console.log('Prince Hopper skips the river on 16 and declines a worse skip on 1.')
for(let nine of [0,1])for(let mode of [0,1,2,3,4]){
 for(const rival of mode===4?[3,4,5]:[2]){
  newGame(mode,0,true,-1,[1,rival],nine)
  let cards=0,swings=0
  while(screen!=='end'&&swings<400){
   if(screen==='tally'){
    cards++
    const saved=clone({S,screen,choices,undo,courseTime})
    restoreRun(saved);assert.equal(screen,'tally')
    if(mode===4)assert.equal(S.players[0].scores.length,S.players[1].scores.length)
    advanceFromCard();continue
   }
   if(screen==='reward'){nextHole();continue}
   assert.equal(screen,'')
   if(isRival()){
    clock+=2;stepRival();clock+=2;stepRival()
   }else{
    const d=dist(P.ball,pin)
    if(d<statisticsAt(2).range){P.club=2;aim(pin)}
    swing()
   }
   assert(flight);swings++
   finishFlight()
   if(screen==='pick'){
    if(isRival())stepRival()
    else settle(choices.reduce((a,b)=>lieValue(a)<lieValue(b)?a:b))
   }
  }
  assert.equal(screen,'end');assert.equal(S.hole,8);assert.equal(cards,mode===3?18:9)
  for(let p of S.players){assert.equal(p.scores.length,9);assert.equal(p.score,p.scores.reduce((a,b)=>a+b,0))}
  if(mode===4)assert.equal(S.failed,S.players[0].score>=S.players[1].score)
  console.log(courseName(),modes[mode],mode===4?golfers[rival][0]:'',swings,'swings',cards,'scorecards')
 }
}
console.log('All tests passed.')
}
