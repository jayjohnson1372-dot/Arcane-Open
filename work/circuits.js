// Additional solo formats all enter at startHole. They use the same deck,
// stock, weather, turn logic, physical solver and scorecard as the Open.
const circuits={
 daily:['Daily draw',0,'One course and one golfer for everyone. Lowest score today wins.'],
 weekly:['Weekly cup',1,'Two courses. Keep your bag and compete on the combined score.'],
 endless:['Endless',2,'Meet each cut to continue. The wind and the cut get tougher every round.'],
 ascension:['Ascension',3,'Beat the cut to unlock a harder tier. Each win earns a permanent crest.'],
 ghost:['Ghost round',4,'Follow your last full round on the same course and try to beat it.'],
 tournament:['Tournament',5,'Three rounds against a field of seven. Lowest combined score wins.'],
 custom:['Custom run',6,'Choose your course, purse, weather, equipment, opening deck and difficulty.']
}
const eventKeys=Object.keys(circuits)
const eventName=(run=S)=>circuits[run?.format]?.[0]||modeName(run?.mode||0)
const challengeCut=(run=S)=>run?.format==='ascension'||run?.format==='endless'
const allRounds=[2,1,0,3,4,5,6,7,8]
function utcDates(time=Date.now()){
 const d=new Date(time),day=d.toISOString().slice(0,10)
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
 return {daily:day,weekly:d.toISOString().slice(0,10)}
}
function fixtureSeed(id){
 let value=0x47b19d
 for(const ch of id)value=(Math.imul(value,101)+ch.charCodeAt(0))>>>0
 return value
}
function courseDraw(seed){
 const r=rng(seed^0x8f639c25),order=allRounds.slice()
 for(let j=order.length-1;j>0;j--){
  const k=floor((j+1)*r())
  ;[order[j],order[k]]=[order[k],order[j]]
 }
 return order
}
function fixture(key,time=Date.now()){
 const dates=utcDates(time),period=dates[key]||'',label=period?key+'-'+period:''
 const seed=label?fixtureSeed('Arcane/79/'+label):Math.random()*4294967296>>>0
 const r=rng(seed^0x3e5dc76),all=courseDraw(seed)
 const rule={key,seed,period,level:1,course:all[0],hero:0,purse:75,weather:'',gear:-1,deck:0,difficulty:1,line:[all[0]]}
 if(period){rule.hero=floor(r()*8);rule.deck=floor(r()*2);rule.line=all.slice(0,key==='weekly'?2:1)}
 else if(key==='ascension')chooseTier(rule,min(6,(career.rank||0)+1))
 else if(key==='endless'){rule.course=2;rule.line=[2,...all.filter(n=>n!==2)]}
 else if(key==='tournament'){rule.line=[2,all.find(n=>n!==2&&n!==8),8];rule.course=2}
 else if(key==='ghost')rule.course=ghostCourses()[0]??null
 else if(key==='custom'){rule.course=2;rule.difficulty=preferences.difficulty}
 return rule
}
function chooseTier(rule,n){
 rule.level=n;rule.course=[2,1,0,3,7,8][n-1];rule.line=[rule.course]
 rule.purse=75-5*(n-1)
}
function ghostCourses(){
 return allRounds.filter(n=>{
  const b=career.replays?.[n]
  return b?.plays?.length===roundOrder(n).length&&b.plays.every(p=>p&&Array.isArray(p.moves))
 })
}
function openCircuit(rule){
 const plan=clone(rule)
 if(plan.key==='ghost'){
  if(!ghostCourses().includes(plan.course))return
  plan.shadow=clone(career.replays[plan.course])
  plan.weatherSeed=plan.shadow.weatherSeed
  plan.weather=plan.shadow.weather||''
 }
 if(plan.key==='ghost'||plan.key==='custom')plan.line=[plan.course]
 travelTo(firstHole(plan.course),()=>newGame(0,0,true,-1,[plan.hero,1],plan),'',0)
}
function startCircuit(plan,p){
 S.format=plan.key;S.circuit=plan;S.cycle=0;S.nine=plan.course
 S.seed=plan.seed>>>0;S.weatherSeed=(plan.weatherSeed??S.seed)>>>0
 S.weatherRule=plan.weather||''
 S.deckStyle=plan.deck
 p.gold=plan.purse
 p.deck=houseDeck(S.heroes[0],plan.deck)
 if(plan.deck===2){
  // Draft nine distinct cards into six reliable starter slots. Independent
  // stream so previewing a draft cannot change the shop or swing stream.
  const r=rng(plan.seed^6123467),pool=cardPool.filter(id=>!starter.includes(id))
  p.deck=starter.slice(0,6).concat(Array.from({length:9},()=>pool.splice(floor(r()*pool.length),1)[0])).map(id=>({id}))
 }
 if(plan.gear>=0){
  bagFor(p)
  const set=crests[plan.gear]
  for(let k=0;k<3;k++){
   const id=set.clubs.find(id=>clubBook[id]?.kind===k)
   if(id==null)continue
   if(!p.racks[k].includes(id))p.racks[k].push(id)
   p.selected[k]=id
  }
  const b=set.balls[0]
  p.balls=[b,0];p.ballHits[b]=maxBallHits;p.slot=0
 }
 if(plan.key==='tournament'){
  S.field=golfers.flatMap((g,i)=>i!==heroId()?[{id:i,total:0,scores:[]}]:[])
 }
}
function nextCircuit(run){
 const line=run.circuit.line,n=run.cycle+1
 return run.format==='endless'?line[n%line.length]:line[n]??null
}
function levelCut(run){
 if(run.format==='endless')return max(-8,4-run.cycle)
 if(run.format==='ascension')return [0,-1,-2,-3,-4,-5][run.circuit.level-1]
 return null
}
function circuitPressure(run=S){
 if(!run?.format)return 0
 if(run.format==='ascension')return run.circuit.level
 if(run.format==='endless')return min(16,run.cycle)
 if(run.format==='custom')return (run.circuit.difficulty-1)*4
 return 0
}
function circuitWeather(run,index){
 const seed=run.weatherSeed
 const w=windFor(seed,index),level=circuitPressure(run)
 if(level!==0)w.mph=clamp(w.mph+level,0,36)
 return w
}
function nextFixture(){
 S.cycle++
 S.weatherSeed=(S.circuit.seed+Math.imul(S.cycle,0x519c9371))>>>0
 delete S.wind;delete S.sky
}
function stageTotal(run=S){
 const g=run.players[0],prior=run.previousScore||0
 return prior+g.score
}
function ghostScore(run=S){
 const list=run.circuit.shadow.plays
 return list.slice(0,run.players[0].scores.length).reduce((s,v)=>s+v.d,0)
}
function memberBoard(run=S){
 const board=[{id:run.heroes[0],total:stageTotal(run),human:true,scores:run.players[0].scores},...(run.field||[])]
 return board.sort((a,b)=>a.total-b.total||Number(!!b.human)-Number(!!a.human)||a.id-b.id)
}
function fieldRank(run=S){return 1+(run.field||[]).filter(v=>v.total<stageTotal(run)).length}
function circuitSuccess(run=S){
 if(run.format==='ghost')return run.players[0].score<ghostScore(run)
 if(run.format==='tournament')return fieldRank(run)===1
 return !challengeCut(run)||run.players[0].score<=levelCut(run)
}
function endFixture(){
 const score=S.players[0].score
 S.failed=!circuitSuccess()
 S.tour.push({nine:S.nine,score,cut:levelCut(S),scores:S.players[0].scores.slice()})
 if(S.format==='endless'&&S.tour.length>24)S.tour.shift()
}
function stepBoard(){
 S.previousScore=stageTotal()
 for(const q of S.field||[])q.scores=[]
 nextFixture()
}
// Local competition record. The wire shape excludes personal identifiers,
// inventory, save keys and ghost paths. No network or account is used.
function markFixture(){
 if(!S.format)return
 const total=stageTotal(),done=isLastHole(),last=done&&!advancing()
 return {v:1,kind:S.format,key:S.circuit.period,seed:S.circuit.seed,stage:S.cycle,score:total,done,last,
  through:(S.through||0)+P.scores.length,won:done&&circuitSuccess(),rank:S.field?fieldRank():0,level:S.circuit.level}
}
function scoreFixture(a,r){
 const f=r.event
 if(!f)return
 const bucket=a.modes[f.kind]??={}
 countIn(bucket,'holes')
 if(f.kind==='endless')bucket.longest=max(bucket.longest||0,f.through)
 if(f.kind==='ascension'&&f.won){a.rank=max(a.rank,f.level);awardBadge(a,'step')}
 if(!f.last)return
 countIn(bucket,'runs')
 if(f.won)countIn(bucket,'wins')
 if(f.won&&f.kind==='tournament')awardBadge(a,'cup')
 if(f.won&&f.kind==='ghost')awardBadge(a,'shade')
 if(f.kind==='weekly'||f.kind==='daily'){
  const key=f.kind+'-'+f.key,table=a.ladders[key]??=[]
  table.push({score:f.score,who:r.hero,day:r.date,seed:f.seed,round:r.round})
  table.sort((a,b)=>a.score-b.score)
  if(table.length>12)table.length=12
  const groups=Object.keys(a.ladders).filter(k=>k.startsWith(f.kind+'-')).sort()
  while(groups.length>20)delete a.ladders[groups.shift()]
  awardBadge(a,'calendar')
 }
}
function eventCaption(){
 const result=stageTotal()
 switch(S.format){
 case 'endless':return 'Round '+(S.cycle+1)+'   ·   Cut '+cutText(levelCut(S))
 case 'tournament':return 'Place '+fieldRank()+' of 8   ·   Total '+signed(result)
 case 'ghost':return 'You '+signed(P.score)+'   ·   Ghost '+signed(ghostScore())
 case 'ascension':return 'Tier '+S.circuit.level+'   ·   Cut '+cutText(levelCut(S))
 case 'weekly':return 'Round '+(S.cycle+1)+' of 2   ·   Total '+signed(result)
 default:return P.scores.length+' of '+runLength()+' holes   ·   '+signed(P.score)
 }
}
// A light thread follows only the recorded positions for this stroke.
// No regenerated shots, simulated opponents or distance readouts.
function ghostTrail(){
 if(S.format!=='ghost'||S.turn||flight||journey||handCheck)return
 const m=S.circuit.shadow.plays[S.hole]?.moves?.[P.strokes]
 if(!m)return
 const pts=[screenPos({x:m.from[0],y:m.from[1]})]
 for(let i=0;i<m.trace.length;i+=3)pts.push(screenPos({x:m.trace[i]/5,y:m.trace[i+1]/5}))
 const end=screenPos({x:m.to[0],y:m.to[1]})
 if(pts.length===1)pts.push(end)
 c.save();c.lineWidth=2.3;c.strokeStyle='#e6c3ffe6';c.setLineDash([7,6])
 if(!reduceIdle.matches)c.lineDashOffset=-clock*11
 c.beginPath()
 pts.forEach((p,j)=>j?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y))
 c.stroke();c.setLineDash([])
 ring(end.x,end.y,10,10,'#f4d1ff','#6e3a98ad',2)
 const t=reduceIdle.matches?1:min(1,clock%3/2)
 const k=t*(pts.length-1),j=min(floor(k),pts.length-2)
 const p=pts[j],q=pts[j+1]
 oval(p.x+(q.x-p.x)*(k-j),p.y+(q.y-p.y)*(k-j),4,4,'#fae6ff')
 c.restore()
}
// Tournament scores come from playing the actual hole. Each scorer has a
// local shot sequence and an isolated player. No actors or other encounter
// systems are created. Scores are committed with the player's receipt.
function postField(){
 if(S.format!=='tournament'||S.field.every(s=>s.scores.length>S.hole))return
 const live=S,golfer=P
 try{
  for(const entry of live.field){
   if(entry.scores.length>live.hole)continue
   const seed=(live.circuit.seed^Math.imul(397+layoutIndex(),7587359)^Math.imul(entry.id+16,314213))>>>0
   const crew=player()
   P=crew
   S={...live,players:[crew],turn:0,mode:0,challenge:null,heroes:[entry.id,0],seed}
   bagFor(crew)
   Object.assign(crew,{ball:{...tee},focus:3,hand:[],strokes:0,broken:[],pass:-1,aim:pin,effort:1,club:0,approach:false})
   const limit=par+5
   while(crew.strokes<limit){
    crew.fx={power:0,reduce:0,echo:0,hops:0,ignore:0,curve:0,loft:0,trim:0,extraSpread:0,cast:0}
    const st=fieldStrategy()
    crew.club=st.club
    const o=calcLanding(st)
    crew.strokes+=1+o.penalty+(o.putts||0)
    if(o.holed||o.putts)break
    crew.ball=o.q;crew.pass=o.block;crew.retee=o.label==='Beyond'
   }
   const score=min(limit,crew.strokes)-par
   entry.scores.push(score);entry.total+=score
  }
 }finally{S=live;P=golfer}
}
function fieldStrategy(){
 const source=P.ball,remaining=dist(source,pin)
 const paths=[pin,...map.lanes.flatMap(l=>l.path.slice(0,-1).filter(a=>dist(a,pin)<remaining-22))]
 let best=Infinity,choice
 function evaluate(o){
  if(o.penalty)return remaining+68*o.penalty
  if(o.holed)return -66
  if(o.putts)return o.putts===1?-48:-16
  return dist(o.q,pin)+(o.label==='Sand'?44:o.block>=0?34:o.label==='Rough'?16:0)
 }
 for(let k=0;k<3;k++){
  const club=currentClub(k)
  P.club=k
  const s=statisticsAt(k),range=s.range
  const hop=s.hops*hopYards
  if(k&&choice&&remaining>range+hop+100&&best<remaining-range)continue
  for(const q of paths){
   const useful=max(0,dist(source,q)-hop)
   const center=atan2(q.y-source.y,q.x-source.x)
   for(const angle of (remaining<=42?[0]:[0,-.19,.19,-.39,.39])){
    for(const loss of (remaining<range||angle?[0]:[0,38])){
     const target={x:source.x+100*cos(center+angle),y:source.y+100*sin(center+angle)}
     const st=statisticsAt(k,club,target,false,clamp((min(range,useful)-loss)/range,minEffort,1),currentSkill(),true)
     const idx=nearbyTrees(st),a=landing(st,0,0,idx)
     let v=evaluate(a)*3
     for(const [x,y] of [[-.47,0],[.47,0],[0,-.47],[0,.47]])v+=evaluate(landing(st,x,y,idx))
     const cost=v/7+st.radius*.11
     if(cost<best){best=cost;choice=st}
    }
   }
  }
 }
 return choice
}
