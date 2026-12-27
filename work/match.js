// Match presentation and checked-in scores. Scores are saved relative to par.
let scoreTime=0,rivalReady=0
function showTally(){
 screen='tally';returnStack=[];scoreTime=clock;parts=[];undo=[];tipUntil=0
 P.offer=scoreOffer()
 chord([523,659,784]);checkpoint()
}
function scoreProgress(x,y,order){
 const n=order.length,through=P.scores.length,gap=297/max(1,n-1)
 paperHeading(through+' of '+n+' holes',x,y-21,21,300,'center',bookRed)
 const left=x-148.5,v=y+17
 ln(left,v,left+297,v,'#b4783d',3)
 if(through>1)ln(left,v,left+(through-1)*gap,v,'#146659',3)
 for(let i=0;i<n;i++){
  const u=left+gap*i,s=n>9?7.4:11.8,done=P.scores[i]!=null
  dia(u,v,s+1,done?'#124438':'#8f5120')
  dia(u,v,s-1,done?'#ffcd64':'#fff5c4')
  dia(u,v,s-3,done?'#167561':'#e4b473')
  if(done){
   c.save();c.translate(u,v);c.scale(s/12,s/12)
   c.beginPath();c.moveTo(-4,0);c.lineTo(-1,3.1);c.lineTo(4,-3);brush(2,'#fff9cf')
   c.restore()
  }
 }
}
function verdictSprigs(x,y){
 for(const side of [-1,1]){
  c.save();c.translate(x+side*255,y+8);c.scale(side,1)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(38,9,65,-12);brush(2,'#9a5524')
  for(let i=0;i<5;i++){
   const t=i/4,u=9+i*12,v=t*9-17*t*t
   for(const dir of [-1,1]){
    c.save();c.translate(u,v);c.rotate(.16-.72*t+dir*.65)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(5,-7,16,0);c.quadraticCurveTo(7,6,0,0)
    c.fillStyle=dir===1?'#b57121':'#db9b37';c.fill();brush(.9,'#95521e');c.restore()
   }
  }
  c.restore()
 }
}
function scoreScroll(panel,settled){
 const m=W/2,two=S.players.length===2,duel=vsRival(),wager=campaignDuel()
 const y=panel(settled?1056:1120,settled?854:744,settled?'Hole '+holeLabel()+'   •   '+map.name:'Scorecard',!settled)
 const order=roundOrder(),through=Math.min(...S.players.map(p=>p.scores.length))
 const sums=S.players.map(p=>p.scores.slice(0,through).reduce((a,b)=>a+b,0))
 const lead=wager?S.players[1].strokes-S.players[0].strokes:two?sums[1]-sums[0]:0
 const labels=two?[duel?'You':'Player 1',duel?golfers[S.heroes[1]][0]:'Player 2']:[golfers[S.heroes[0]][0]]
 const colors=[bookTeal,bookRed],elapsed=settled?clock-scoreTime:10
 const complete=through===order.length,tour=onTour()||challengeCut()
 const decision=tour&&complete
 const passes=decision&&madeCut()
 const cutResult=challengeCut()?(passes?S.format==='endless'?'Survived':'Tier cleared':'Missed the cut'):!passes?'Missed the cut':advancing()?'Made the cut':'Final cut made'
 const verdict=decision?cutResult:wager?challengeResult():!two?(settled?(P.holed?result(P.scores.at(-1)):'Stroke limit'):'Round total'):
  through===0?'Level':!lead?(complete?'Match tied':'All square'):
  (lead>0?labels[0]:labels[1])+(duel&&lead>0?complete?' win':' lead':complete?' wins':' leads')+' by '+abs(lead)
 const rowY=y+(settled?135:281),left=m-462,unit=612/order.length,first=left+193,edge=first+unit*order.length
 const strokeTotal=p=>p.scores.reduce((a,d,i)=>d==null?a:a+d+holes[order[i]].par,0)
 txt(courseName()+(S.legacyHighlands?'':'    •    '+difficulty(S.nine))+'    •    Par '+roundPar()+'    •    '+(S.format?eventName()+'  ·  '+eventCaption():tour?cutLabel(S.nine,postedCut(S.nine)):modeName(S.mode))+(wager?'    •    Campfire duel':''),m,y+(settled?99:117),18,bookTeal)
 if(!settled){
 for(let i=0;i<S.players.length;i++){
  const p=S.players[i],x=two?m+(i?1:-1)*298:m-281
  const who=S.heroes[i]
  ring(x-103,y+199,54,54,'#511b21','#f8a02f',4)
  ring(x-103,y+199,49,49,'#fff59b',i?'#f6bc71':'#155463',3)
  displayGolfer(who,x-103,y+250,113)
  paperHeading(two&&(!duel||i===0)?labels[i]+'  •  '+golfers[who][0]:labels[i],x-29,y+181,24,222,'left',colors[i])
  const total=wager?p.strokes:strokeTotal(p)
  txt(total+' stroke'+(total===1?'':'s')+(wager?' this hole':'   ('+signed(p.score)+')'),x-29,y+220,21,bookInk,'left')
 }
 const cx=two?m:m+165
 if(two)signText('VS',cx,y+198,37,63,'#ffe974','#5d2235',true)
 else scoreProgress(cx,y+199,order)
 }
 const h=settled?(two?37:46):two?54:62
 const rows=['Hole','Par',...labels],bottom=rowY+rows.length*h
 box(left-5,rowY-5,934,bottom-rowY+10,'#723528',10)
 box(left-2,rowY-2,928,bottom-rowY+4,'#ffdb78',8)
 rect(left,rowY,924,bottom-rowY,'#fff1c8')
 rect(left,rowY,924,h,'#532438')
 rect(left,rowY+h,924,h,'#ebc786')
 rect(first+S.hole*unit,rowY,unit,h,'#a42f25')
 rect(first+S.hole*unit,rowY+h,unit,bottom-rowY-h,'#ffb82566')
 rect(edge,rowY+h,left+924-edge,bottom-rowY-h,'#ad61201c')
 for(let i=0;i<=order.length;i++)rect(first+unit*i,rowY,2,bottom-rowY,'#a8613577')
 rows.forEach((label,r)=>{
  const center=rowY+(r+.5)*h,col=r===0?'#ffeaa0':r===1?bookInk:colors[r-2],p=S.players[r-2]
  if(r)rect(left,rowY+h*r,924,2,'#a8613577')
  paperHeading(label,left+17,center+1,settled?18:21,159,'left',col)
  order.forEach((id,j)=>{
   const x=first+unit*(j+.5),d=p?.scores[j],fresh=settled&&S.hole===j&&d!=null
   const val=r===0?holeLabel(id):r===1?holes[id].par:d==null?'·':holes[id].par+d
   if(fresh&&elapsed<.19+(r-2)*.25)return
   c.save();c.translate(x,center);if(order.length>9)c.scale(.72,.72)
   if(fresh)c.scale(1,clamp((elapsed-.19-(r-2)*.25)*6,0,1))
   const r0=settled?(two?16:19):20
   if(d<0)ring(0,1,r0,r0,col,'#ffffff33',2.3)
   if(d>0){c.strokeStyle=col;c.lineWidth=2;c.strokeRect(2-r0,3-r0,2*r0-4,2*r0-4)}
   txt(val,0,0,settled?19:r>=2?25:20,col,'center',1)
   c.restore()
  })
  txt(r===0?'Total':r===1?roundPar():strokeTotal(p),(edge+left+924)/2,center,settled?19:r>=2?26:20,col,'center',1)
 })
 if(settled&&elapsed<.86){
  const line=two&&elapsed>.42?1:0,t=clamp((elapsed-.15-line*.25)/.24,0,1)
  c.save();c.globalAlpha=clamp(min(elapsed*7,(.86-elapsed)*6),0,1)
  c.translate(first+unit*(S.hole+.5)+t*20-9,rowY+(2.5+line)*h+7*sin(3*PI*t))
  c.rotate(.33+sin(t*TAU)*.08)
  poly([0,1,1,-36,10,-62,26,-79,29,-53,25,-42,18,-39,23,-37,13,-25,5,-21],'#441732')
  poly([4,-29,5,-42,14,-63,24,-73,25,-55,20,-45,13,-43,18,-38,9,-30],'#4392a1')
  poly([4,-27,6,-46,14,-63,24,-73,14,-55],'#8fe7dc')
  poly([-1,1,1,-22,7,-25,4,-11],'#793718')
  poly([2,-5,2,-21,6,-23],'#ffd662')
  c.restore()
 }
 if(settled){
  scoreDraft(m,y,verdict,decision&&!passes||lead<0,elapsed,strokeTotal(P))
  return
 }
 const row=bottom+47
 verdictSprigs(m,row)
 paperHeading(verdict,m,row,30,wager?393:476,'center',(decision?!passes:lead<0)?bookRed:bookTeal)
 ledgerText('Hole rewards   •   '+payouts.map(([name,value])=>name+'  '+value).join('   •   '),m,y+584,17,bookInk)
 const standings=(tour||S.format)&&!returnStack.includes('end')
 const replay=!!hasReview()
 let x=m-(338+244*(Number(!!standings)+Number(replay)))/2
 if(standings){btn(x,y+620,232,62,'Standings',()=>openMenu('standings'),false,19);x+=244}
 if(replay){btn(x,y+620,232,62,'Shot replay',reviewShot,false,19,'Y');x+=244}
 btn(x,y+620,338,62,'Back',closeMenu,true,22)
}
// The optional pick lives directly under the inked score. Both the card
// face and the button select one print, then immediately close this tally.
// A bare numeral on the print matches its play key. The star and its
// name live on the existing wooden control and never cover card rules.
let rewardRise=new WeakMap()
function draftKey(x,y,w,id,choose,hot){
 const over=zone(x,y,w,51,choose)
 const tier=treeTier(id),tone=({common:'#6a3522',uncommon:'#3a4859',rare:'#163b80',legendary:'#a45414'})[tier]
 const bright=hot||over
 ledgerFrame(x,y,w,51,bright,false,bright?2:1)
 const v=y+26-(over?1:0)
 brassType('Add card',x+55,v,18,82,'#fff5cf')
 c.save();c.translate(x+105,v);c.lineJoin='round'
 poly([-1,0,10,-15,113,-15,120,-7,120,8,113,15,10,15],grad(0,-15,0,15,[tone,'#1b1925',tone]))
 brush(1.3,bright?'#ffe3a0':'#b17942')
 tierStar(15,0,tier,15)
 brassType(starNames[tier],72,0,15.2,79,'#fff4d0')
 c.restore()
 return over
}
function scoreDraft(m,y,verdict,bad,elapsed,total){
 const won=P.holed?result(P.strokes-par):'Stroke limit'
 const context=campaignDuel()?challengeResult():S.format?eventCaption():advancing()?courses[followingNine()]+' next':
  onTour()&&isLastHole()?total+' strokes   /   Cut '+cutTotal(S.nine,postedCut(S.nine)):
  P.scores.length+' of '+runLength()+' holes   •   '+signed(P.score)
 paperHeading(won,m-287,y+314,26,300,'center',P.strokes>par?bookRed:bookTeal)
 const caption=verdict===won||campaignDuel()&&!isLastHole()?context:verdict+'    •    '+context
 ledgerText(caption,m,y+314,19,bad?bookRed:bookInk,'center',0,800,384)
 icon('coin',m+234,y+314,30)
 ledgerText('Marshal  ·  '+marshalTotal()+' gold',m+258,y+314,19,bookTeal,'left',0,800,209)
 const notes=[P.bountyResult,P.gearBonus?'Bonuses credited  +'+P.gearBonus+' gold':''].filter(Boolean)
 if(notes.length)ledgerText(notes.join('    •    '),m,y+346,17,bookTeal,'center',0,800,900)
 else rule(m-471,y+344,942)
 for(const [j,id] of P.offer.ids.entries()){
  const choose=()=>advanceFromCard(id)
  const cx=m+273*(j-1),wide=236,h=330,l=cx-wide/2,top=y+371
  const active=zone(l,top-5,wide,h+6,choose)
  const below=draftKey(l,y+714,wide,id,choose,active)
  const hot=active||below
  let lifts=rewardRise.get(P.offer)
  if(!lifts)rewardRise.set(P.offer,lifts=[])
  const prior=lifts[j]||0
  lifts[j]=reduceIdle?.matches?+hot:prior+(+hot-prior)*ease
  const f=reduceIdle?.matches?1:clamp((elapsed-j*.045)/.31,0,1)
  const bump=(1-f)**3
  c.save()
  const ty=top-7*lifts[j]+10*bump
  if(bump>.001){
   c.translate(cx,ty+h*.5);c.rotate((j-1)*bump*.085)
   c.scale(1-.06*bump,1-.06*bump);c.translate(-cx,-ty-h*.5)
  }
  if(active||below){
   box(l-4,ty-4,wide+8,h+8,'#0f735c',15)
   brush(2.8,'#ffe483')
  }
  if(mythic(id)){
   c.save();c.shadowColor='#ef8729';c.shadowBlur=reduceIdle.matches?12:16+8*sin(5*elapsed)
   box(l-3,ty-3,wide+6,h+6,'#ffd64a',13);c.restore()
  }
  cardDraw({id},l,ty,wide,h,active||below)
  insetKey(l+wide-17,ty+h-17,String(j+1),true,27)
  c.restore()
 }
 btn(m-94,y+782,188,45,'Skip',()=>advanceFromCard(),false,18,padUsing?'B':'S')
}
// Two balls, one course. Only the active golfer owns the controls and
// pending shot. An entry on the scorecard retires that golfer for this hole.
function sharedHole(){return vsRival()&&S.pairHole===S.hole}
function finishedHole(i){return S.players[i].scores.length>S.hole}
function startPartner(){
 S.pairHole=S.hole;S.firstShot=null
 S.turn=1;P=S.players[1]
 setupLie();dealShot()
 S.turn=0;P=S.players[0]
}
function resetPairView(){
 resetHandMotion();buttons=[];choices=[];undo=[];parts=[];playedCards=[]
 speedUp=false;overview=false;scouting=false;tipUntil=0;screen=''
 down=false;powerPointer=null;grip=null
}
// Record stance offsets in screen space, since both characters have a
// readable minimum size even on long holes.
const lastFeet=new WeakMap()
function rememberFeet(i,p,ball,row){
 lastFeet.set(S.players[i],{x:p.x-ball.x,y:p.y-ball.y,row})
}
// A waiting golfer owns a position on the ground, independent of the
// camera and the opponent's lie. Keep it through saves and putt handoffs.
function holdPosition(player,from){
 if(player.waitAt)return
 const offset=lastFeet.get(player)
 const point=offset?{x:from.x+offset.x/sx,y:from.y+offset.y/sy}:{...from}
 player.waitAt={...(wetGround(point.x,point.y)?from:point),row:offset?.row??0}
}
// A pair consists of one stroke apiece, including putts. A penalty is
// part of the stroke that caused it. Save the first origin with the round
// so a reload, Echo selection or card undo cannot change the next order.
function nextPairLeader(first,secondFrom){
 const a=first.i,b=1-a
 if(finishedHole(a))return b
 if(finishedHole(b))return a
 // Mean distance to BOTH previous lies. On the tee this reduces to
 // distance from the tee. A tie goes to the golfer who waited first.
 const distance=i=>{
  const q=S.players[i].ball
  return (yards(first.from,q)+yards(secondFrom,q))/2
 }
 return distance(a)<=distance(b)+1e-7?a:b
}
function takeLead(i){
 S.turn=i;P=S.players[i];P.waitAt=null
 resetPairView()
 if(P.needsHand)dealShot()
}
function restingPose(i){
 const g=S.players[i],h=S.heroes[i],row=bearing(g.ball,pin)
 const side=g.ball.x<P.ball.x?-1:1
 for(const sign of [side,-side]){
  const v={x:g.ball.x+sign*5.3,y:g.ball.y+1.6}
  if(!wetGround(v.x,v.y)&&!outside(v.x,v.y)&&dist(v,P.ball)>5)
   return {...v,row:bearing(v,P.ball)}
 }
 return {...g.ball,row}
}
function passTurn(from){
 const previous=S.turn,other=1-previous,first=S.firstShot
 const last=P.turnNote
 holdPosition(P,from)
 if(!first&&!finishedHole(other)){
  S.firstShot={i:previous,from:{...from}}
  const waiting=P
  takeLead(other)
  // Both golfers can start from the very same tee. Leave a little
  // swinging room there without following the first ball downfield.
  if(!finishedHole(previous)&&dist(from,P.ball)<.25){
   const row=P.puttsLeft?puttingRow(P.ball,puttTarget(P.ball,P.puttsLeft)):strokeRow(stats())
   const b=screenPos(P.ball),d=oppositeStance(row,S.heroes[previous],b)
   waiting.waitAt={...worldPos(b.x+d.x,b.y+d.y),row:d.row}
  }
  checkpoint()
  arriveAtBall()
  return
 }
 S.firstShot=null
 const origins=[]
 origins[previous]=from
 if(first)origins[first.i]=first.from
 const starts=S.players.map(g=>g.waitAt)
 takeLead(first?nextPairLeader(first,from):previous)
 const waiting=1-S.turn
 if(!finishedHole(waiting)){
  const g=S.players[waiting]
  g.waitAt=dist(origins[waiting],g.ball)<.01?starts[waiting]:restingPose(waiting)
 }
 // Commit the results before the visual transition. A reload during
 // travel resumes at the correct ball without replaying either shot.
 checkpoint()
 if(!assets.length){arriveAtBall();return}
 const moves=[]
 for(const [i,g] of S.players.entries()){
  if(finishedHole(i))continue
  const h=S.heroes[i]
  const start=starts[i]||origins[i]
  const end=g.waitAt||addressFeet(g.ball,h,P.puttsLeft?puttTarget(g.ball,P.puttsLeft):strikeTarget(stats(),g.ball),!!P.puttsLeft)
  moves.push(courseMove(i,h,g,origins[i],g.ball,start,end))
 }
 if(moves.every(m=>m.kind==='still')){arriveAtBall();return}
 startTravel('pair',moves,{last})
}

function arriveAtBall(){
 handStart=clock;resetRival();speedUp=false
 if(P.puttsLeft){startMatchPutt();return}
 updateView()
 if(!isRival()){
  if(P.loss)toast(P.loss+(P.turnNote?'   •   '+P.turnNote:''),3.2)
  else if(P.turnNote)toast(P.turnNote,2.6)
 }
 P.turnNote='';checkpoint()
}
// Retain the automatic putt count. Each putt has its own
// turn, ball motion and score, without a hole-out gesture.
function startMatchPutt(){
 const from=P.ball
 const first=puttTarget(from,P.puttsLeft)
 const begin=.41,duration=greenTempo(from,first,P.puttsLeft<P.autoPuts)
 flight={putting:true,matchPutt:true,golfer:heroId(),start:clock,from,first,begin,duration,len:begin+duration+(P.puttsLeft===1?.59:.22),chimed:false}
 updateView();easeCourseView(.32);tone(524,.16)
}
function finishMatchPutt(){
 const putt=flight
 holdPosition(P,putt.from)
 flight=null;P.strokes++;P.puttsLeft--
 if(!P.puttsLeft){
  endHole(true,putt.from)
 }else{
  P.ball={...putt.first};passTurn(putt.from)
 }
}
function oppositeStance(row,h,at){
 // The other golfer stays outside the swing and looks toward the ball.
 const side=row<4?-1:1
 const w=heightOnCourse(h)
 for(const [dx,dy] of [[.99,.12],[.86,.5],[.78,-.48],[.61,.77],[.53,-.82]]){
  const x=side*w*dx,y=w*dy,p=worldPos(at.x+x,at.y+y)
  if(!wetGround(p.x,p.y)&&!outside(p.x,p.y))return {x,y,row:heading(-x,-y)}
 }
 return {x:side*.93*w,y:0,row:side===1?2:6}
}
function drawPartner(b,st){
 const i=1-S.turn,h=S.heroes[i],q=S.players[i],height=heightOnCourse(h)
 let pos
 if(q.waitAt)pos={...screenPos(q.waitAt),row:q.waitAt.row}
 else{
  const row=flight?.matchPutt?puttingRow(flight.from,flight.first):strokeRow(st)
  const d=oppositeStance(row,h,b)
  pos={x:b.x+d.x,y:b.y+d.y,row:d.row}
 }
 rememberFeet(i,pos,q.waitAt?screenPos(q.ball):b,pos.row)
 linkWalker(h,pos.x,pos.y,height,pos.row)
}

function otherBall(){
 if(!sharedHole()||finishedHole(1-S.turn))return null
 return S.players[1-S.turn].ball
}
function markOtherBall(){
 const q=otherBall()
 if(!q||dist(q,P.ball)*sx<11)return
 const u=screenPos(q)
 oval(u.x,u.y+2,5,2,'#102415ab')
 itemArt('orb'+(S.players[1-S.turn].balls[S.players[1-S.turn].slot]||0),u.x,u.y,9)

}
function pairHud(){
 const j=journey,m=W/2,rival=golfers[S.heroes[1]][0],y=H-140
 const next=S.turn?rival:'You'
 const cue=P.puttsLeft?'Next putt':'Next shot'
 frame(m-314,y,628,105,false,true)
 for(let i=0;i<2;i++){
  const x=m+(i?1:-1)*258
  ring(x,y+52,37,37,i===S.turn?gold:'#916346',i?'#562839':'#11444f',3)
  restPose(S.heroes[i],i?1:7,x,y+82,61,clock)
 }
 ledgerText(cue+'   •   '+next,m,y+34,23,gold,'center',1)
 ledgerText('You   '+S.players[0].strokes+'     /     '+rival+'   '+S.players[1].strokes,m,y+71,18,cream)
 if(j.last)label(j.last,m,106,425,cream)
 txt(speedUp?'Hurrying ahead':'Space or click to hurry',m,H-17,15,pale)
}
// Rivals draw from a real deck. Test the same deterministic spread on
// every line, without consuming or looking ahead at the shot RNG.
function isRival(){return !titleOpen&&vsRival()&&S.turn===1}
function resetRival(){rivalReady=clock+.38}
function toggleRivalSpeed(){S.rivalSpeed=S.rivalSpeed===1?4:1;checkpoint()}
function lieValue(o){
 if(o.holed)return -133
 if(o.putts)return o.putts===1?-68:-17
 const d=dist(o.q,pin)
 return d+o.penalty*170+(o.block>=0?24:0)+(o.label==='Sand'?43:lie(o.q)==='Rough'?19:0)+(sporeAt(o.q)?28:0)
}
// Expected strokes remaining, fitted on 51,840 independent hole plays.
// Rows are character IDs. Columns are clean, rough and sand for each
// 40-yard knot. Shrinkage handles unusual lies and very long recoveries.
const rivalFinish=[
 [2.415,2.42,2.43,2.415,2.444,2.436,2.436,2.647,2.693,2.659,2.813,3.016,2.848,2.946,3.121,2.882,3.126,3.255,2.99,3.267,3.418,3.103,3.449,3.575,3.347,3.589,3.728,3.595,3.795,3.963,3.694,3.973,4.079,3.756,4.013,4.144,3.883,4.174,4.304,4.269,4.574,4.71,4.269,4.574,4.71,4.269,4.574,4.71,4.604,4.794,4.924],
 [2.264,2.285,2.378,2.264,2.334,2.378,2.408,2.605,2.661,2.617,2.795,3.001,2.775,2.897,3.114,2.844,3.064,3.265,2.993,3.311,3.418,3.157,3.574,3.589,3.384,3.735,3.743,3.639,3.892,3.964,3.756,4.006,4.079,3.806,4.013,4.144,3.963,4.174,4.304,4.423,4.574,4.71,4.423,4.574,4.71,4.423,4.574,4.71,4.604,4.794,4.924],
 [2.384,2.399,2.45,2.384,2.441,2.454,2.472,2.686,2.669,2.724,2.875,3.031,2.885,2.986,3.151,2.948,3.155,3.263,3.079,3.402,3.416,3.227,3.647,3.59,3.487,3.752,3.741,3.744,3.943,3.963,3.847,4.067,4.079,3.897,4.067,4.144,4.038,4.174,4.304,4.49,4.574,4.71,4.49,4.574,4.71,4.49,4.574,4.71,4.604,4.794,4.924],
 [2.117,2.199,2.217,2.117,2.199,2.217,2.21,2.389,2.581,2.413,2.639,2.963,2.594,2.732,3.126,2.681,2.885,3.276,2.866,3.169,3.42,3.041,3.427,3.557,3.258,3.58,3.713,3.465,3.813,3.963,3.567,4.031,4.079,3.622,4.031,4.144,3.795,4.174,4.304,4.295,4.574,4.71,4.295,4.574,4.71,4.295,4.574,4.71,4.604,4.794,4.924],
 [2.367,2.394,2.49,2.367,2.411,2.494,2.464,2.696,2.695,2.716,2.862,3.04,2.88,2.938,3.154,2.95,3.09,3.273,3.082,3.377,3.425,3.24,3.595,3.585,3.423,3.727,3.738,3.699,3.843,3.963,3.84,3.989,4.079,3.903,4.013,4.144,4.018,4.174,4.304,4.45,4.574,4.71,4.45,4.574,4.71,4.45,4.574,4.71,4.604,4.794,4.924],
 [3.141,3.092,2.762,3.141,3.092,2.762,3.141,3.092,2.762,3.141,3.092,3.024,3.142,3.254,3.138,3.273,3.523,3.273,3.415,3.538,3.418,3.508,3.653,3.585,3.54,3.748,3.73,3.82,3.875,3.953,3.926,4.028,4.079,4.077,4.028,4.144,4.346,4.174,4.304,4.598,4.574,4.71,4.598,4.574,4.71,4.598,4.574,4.71,4.604,4.794,4.924],
 [2.517,2.574,2.529,2.517,2.574,2.53,2.517,2.657,2.676,2.625,2.912,3.01,2.982,3.078,3.165,2.998,3.18,3.285,3.058,3.326,3.457,3.161,3.435,3.652,3.342,3.531,3.763,3.572,3.799,3.954,3.622,3.978,4.079,3.675,4.013,4.144,3.842,4.174,4.304,4.195,4.567,4.71,4.195,4.567,4.71,4.195,4.567,4.71,4.604,4.794,4.924],
 [2.381,2.353,2.472,2.381,2.353,2.476,2.5,2.523,2.679,2.718,2.755,3.046,2.883,2.833,3.163,2.953,2.954,3.276,3.079,3.177,3.42,3.226,3.417,3.578,3.458,3.547,3.733,3.71,3.713,3.963,3.815,3.953,4.079,3.858,4.013,4.144,3.983,4.174,4.304,4.402,4.574,4.71,4.402,4.574,4.71,4.402,4.574,4.71,4.604,4.794,4.924]
]
function expectedFinish(o){
 if(o.holed)return 0
 if(o.putts)return o.putts
 const d=dist(o.q,pin),table=rivalFinish[heroId()]
 const lieAt=lie(o.q)
 const surface=lieAt==='Sand'?2:lieAt==='Rough'&&!currentSkill().clearRough?1:0
 const u=min(16,d/40),a=min(15,floor(u)),i=a*3+surface
 const left=table[i]+(table[i+3]-table[i])*(u-a)
 return left+o.penalty+(o.block>=0?.12:0)+(sporeAt(o.q)?.18:0)
}
function stepRival(){
 if(journey||flight||travel)return
 if(screen==='pick'){
  settle(rivalBest(choices));return
 }
 if(screen||clock<rivalReady)return
 if(!P.plan){prepareRival();rivalReady=clock+1.15/S.rivalSpeed;return}
 swing()
}
function rivalHud(){
 const who=heroId(),m=W/2,name=golfers[who][0],s=stats()
 frame(30,27,475,81,false,true)
 restPose(who,0,82,102,68,clock)
 ledgerText(name,131,53,25,gold,'left',1)
 ledgerText(golfers[who][1],131,83,18,cream,'left')
 const holeName='Hole '+holeLabel()+'   •   '+map.name+'   •   Par '+par
 txt(holeName,268,126,19,pale,'center',1)
 btn(W-221,31,186,61,S.rivalSpeed===1?'Speed up   »':'Normal speed',toggleRivalSpeed,true,19)
 // Give reactions the same close-up as the player's. Both views use the
 // same shot clock, including when rival playback is sped up.
 if(journey?.mode==='reaction'){reactionBanner(journey,sceneCaption());return}
 if(flight&&!flight.putting&&clock-flight.start<contactTime+.64)swingCloseup(33,146,344,324,flight.st)
 const cue=journey?sceneCaption()||(journey.mode==='teleport'?'Casting a travel spell':'Walking to the ball'):flight?.putting?'Automatic putt':!P.plan?'Reading the fairway':P.plan.bounce?'Water skip attempt':s.short?'Pin approach':clubs[P.club]+'   •   '+fmt(s.travel+s.hops*hopYards)+' yd'
 const detail=flight?.putting?(P.puttsLeft===1?'Putting for the cup':'Putt '+(P.autoPuts-P.puttsLeft+1)+' of '+P.autoPuts):P.plan?P.plan.cards.map(id=>spells[id][0]).join('   •   ')||'No cards played':P.hand.length+' cards in hand   •   '+P.focus+' Focus'
 const wing=rivalWing&&!journey&&!flight?.putting
 const width=wing?530:794,center=wing?width/2+30:m
 frame(center-width/2,H-172,width,126,false,true)
 ledgerText('Shot '+(P.strokes+(journey?.win&&P.autoPuts?0:1))+'     •     '+cue,center,H-136,26,aqua,'center',1,700,width-44)
 ledgerText(detail,center,H-93,18,cream,'center',0,600,width-42)
 txt((campaignDuel()?'Campfire duel':'This hole')+'    •    You   '+S.players[0].strokes+'    /    '+name+'   '+P.strokes,center,H-23,17,pale)
}


// A completed nine keeps its own scorecard. While playing or reviewing a
// tally, show the live card until that same nine has been recorded.
function campaignResults(panel,ending){
 const player=S.players[0],m=W/2,now=S.nine,first=S.tour[0]?.nine??now
 const title=!ending?'Standings':S.failed?'Missed the cut':S.tour.length===courseOrder.length?'Arcane Open champion':'Campaign complete'
 const y=panel(972,750,title,!ending)
 const results=S.tour.slice()
 if(results.at(-1)?.nine!==now)results.push({nine:now,scores:player.scores,score:player.score,cut:cutByCourse[now]})
 const played=results.reduce((n,r)=>n+r.scores.length,0)
 const total=results.reduce((n,r)=>n+r.score,0)
 const strokes=results.reduce((sum,r)=>sum+r.score+r.scores.reduce((n,_,j)=>n+holes[9*r.nine+j].par,0),0)
 const gap=player.score-postedCut(now)
 const summary=ending?(S.failed?courseName()+'    •    '+gap+' stroke'+(gap===1?'':'s')+' over the cut':'All '+played+' holes complete    •    '+golfers[S.heroes[0]][0]):
  'Tie or beat the cut on each nine. Your score resets on the next course.'
 ledgerText(summary,m,y+104,20,ending&&S.failed?bookRed:bookTeal,'center',0,700,790)
 const l=m-410
 box(l,y+139,820,40,'#502235',8)
 for(const [name,u] of [['COURSE',l+101],['PAR',m-52],['CUT',m+61],['SCORE',m+185],['RESULT',m+330]])
  ledgerText(name,u,y+158,15,'#ffedb0','center',1)
 for(const [j,id] of courseOrder.entries()){
  const row=results.find(a=>a.nine===id),done=row?.scores.length===9,skipped=j<courseOrder.indexOf(first)
  const entry=y+187+j*88,cy=entry+39,active=now===id,goal=row?.cut??cutByCourse[id]
  const made=done&&row.score<=goal
  const par=roundPar(id)
  paperTray(l,entry,820,78,false,active)
  c.save();c.imageSmoothingEnabled=true;c.drawImage(sealFor([4,16,18,27][id]),l+13,cy-30,60,60);c.restore()
  paperHeading(courses[id],l+87,cy-10,22,223,'left',bookInk)
  ledgerText(difficulty(id),l+87,cy+15,16,fog,'left')
  for(let u of [-102,-4,124,248])rect(m+u,cy-22,1,44,'#95512060')
  ledgerText(par,m-52,cy,22,bookInk,'center',1)
  ledgerText((par+goal)+' ('+cutText(goal)+')',m+61,cy,19,bookTeal,'center',1,700,106)
  const val=done?(par+row.score)+' ('+signed(row.score)+')':row?signed(row.score):'—'
  ledgerText(val,m+185,cy,20,done&&!made?bookRed:bookInk,'center',1,700,106)
  const status=done?made?'Made cut':'Missed cut':row?'Thru '+row.scores.length:skipped?'Skipped':ending?'—':j===courseOrder.indexOf(now)+1?'Next':'To play'
  if(done)box(m+264,cy-19,131,38,made?'#125543':'#8a2632',9)
  ledgerText(status,m+329,cy,17,done?'#fff4c5':row?bookInk:fog,'center',0,700,119)
 }
 const summaryY=y+576
 verdictSprigs(m,summaryY)
 paperHeading(played+(played===1?' hole':' holes')+'    •    '+strokeCount(strokes)+'    •    '+signed(total),m,summaryY,25,480,'center',bookTeal)
 if(ending){
  btn(m-407,y+630,178,62,'Scorecard',()=>openMenu('score'))
  btn(m-218,y+630,184,62,'Local records',()=>openMenu('records'))
  btn(m-23,y+630,224,62,'New run',newRun,true,21)
  btn(m+212,y+630,195,62,'Title screen',showTitle)
 }else btn(m-156,y+630,312,62,'Back to scorecard',closeMenu,true,21)
}
