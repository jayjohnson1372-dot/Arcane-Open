// The route threads only exist during the opening survey or in the map.
// Each thread follows the authored line for this hole. It is never an aim aid.
const routeInks=['#fff2af','#8ef4f2','#ebadff']
function lineThrough(path,screen,shade,weight,spacing=[],offset=0){
 c.save();c.lineJoin='round';c.lineCap='round';c.lineDashOffset=offset
 c.beginPath()
 for(const [j,v] of path.entries()){
  const p=screen(v)
  if(j)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)
 }
 c.setLineDash(spacing);brush(weight,shade)
 c.restore()
}
function surveyFlight(tour,t){
 const colours=routeInks,m=W/2,still=tour.still
 const gain=still?.85:easeBetween(t,0,.28)*(1-easeBetween(t,tour.out+1.04,tour.duration-.05))
 if(!gain)return
 c.save();c.globalAlpha*=gain
 for(const [i,lane] of map.lanes.slice(0,3).entries()){
  const path=[tee,...lane.path],shade=colours[i]
  lineThrough(path,screenPos,'#16253277',5.3,[11,10],still?0:-18*t)
  lineThrough(path,screenPos,shade,2.2,[11,10],still?0:-18*t)
  for(const v of lane.path.slice(0,-1)){
   const p=screenPos(v)
   dia(p.x,p.y,8,'#16232c');dia(p.x,p.y,5.7,shade);dia(p.x,p.y,2,'#314153')
  }
 }
 const p=screenPos(pin)
 if(p.y>0&&p.y<H){
  const phase=still?.4:(t*1.13)%1
  c.save();c.globalAlpha*=1-phase
  ring(p.x,p.y,16+33*phase,11+22*phase,'#fff4ae',null,3.1)
  c.restore();pinePin()
 }
 const w=653,y=H-145,x=m-w/2
 ledgerFrame(x,y,w,118,false,false,1)
 const lines=map.lanes.slice(0,3)
 for(const [i,lane] of lines.entries()){
  const span=min(224,(w-36)/lines.length),q=m+(i-(lines.length-1)*.5)*span
  ln(q-span*.42,y+27,q-span*.42+28,y+27,colours[i],1.4)
  dia(q-span*.42+14,y+27,5,colours[i])
  fieldText(lane.name,q+17,y+27,19,span-52,colours[i])
 }
 insetRule(x+21,y+46,w-42)
 fieldText(map.hint||lines[0].tip,m,y+66,17,w-38,cream)
 fieldText(groundNote(),m,y+91,16,w-40,'#a4ecdc')
 c.restore()
}
// Only a committed stroke may produce a highlight. All inputs come from
// recordShot, including the sampled curve, bounced legs and choice index.
// No shot, drop, cast, wager, inventory tick or gold is resolved here.
let highlight=null
function queueHighlight(finished=false){
 if(!assets.length||!hasReview()||S.trial||isRival()||sharedHole()||reduceIdle.matches||quickPlay())return
 const r=shotRecord,take=r.takes[r.which],d=take.o.report
 if(!d||r.player!==heroId()||!r.committed||r.shown)return
 const delta=P.strokes-par,ace=finished&&P.holed&&P.strokes===1
 const heading=finished?(ace?'Hole in one':P.holed?result(delta):'Stroke limit'):d.replay
 const replay=!!(preferences.replays&&(d.replay||finished&&P.holed&&delta<=-2))
 const salute=finished&&preferences.salute
 if(!salute&&!replay)return
 const lead=take.o.rebound?max(0,take.legs[take.o.rebound.leg].time-.53):
  d.merits.includes(2)?max(0,(take.legs.find(l=>l.arc.water)?.time||0)-.45):max(0,take.duration-1.18)
 const film=replay?clamp((take.duration-lead)*1.56,.72,2.6)+.34:0
 const pause=salute?(ace||delta<=-2?1.92:delta===-1?1.59:delta===0?1.07:.94):0
 if(salute)cueBell(delta>0?'miss':'win',r.player)
 r.shown=true
 highlight={r,take,d,delta,ace,heading,finished,start:clock,lead,film,pause,
   feel:ace||delta<-2?'rare':delta<0?'joy':delta===0?'glad':delta===1?'doubt':'dismay',
   water:waterImpacts([take.o],r.st)}
 buttons=[];stillTag='';clearCardFocus();handPointer()
}
function finishHighlight(){
 if(!highlight)return
 if(screen==='tally')scoreTime=clock
 if(!screen)handStart=clock
 highlight=null;stillTag='';buttons=[]
}
function theatreField(v,shot,draw){
 // Save the live camera exactly, including the cached tile transform.
 const old=[sx,sy,ox,oy,cam]
 c.save()
 try{
  cam=v;sx=sy=v.z;ox=W/2-v.x*v.z;oy=H/2-v.y*v.z
  c.save()
  c.translate(ox,oy);c.scale(sx,sy)
  pineView(field,true);paintIce();drawWaymarks()
  const light=forestLight(shot.st)
  fairwayLight(light,shot.broken)
  paintGrove(true,light,shot.broken,null)
  for(const f of features)drawFeature(f)
  c.restore()
  skyGrade();pinePin()
  draw()
 }finally{
  ;[sx,sy,ox,oy,cam]=old
  c.restore()
 }
}
function replayCut(h,t){
 const {take,lead,film,r}=h,{o,legs,duration}=take,st=r.st
 const u=clamp(t/(film-.34),0,1)
 // Ease down to half speed around the end of the approach.
 const time=lead+(duration-lead)*u*(1.24-.24*u)+max(0,t-film+.34)
 const at=boardPos(o,time,st),p=boardPos(o,max(0,time-.024),st)
 const z=clamp(min(11.5+4.5*u,H*.64/max(1,at.height)),4.5,16)
 const view={x:at.x+.22*(at.x-p.x),y:at.y-at.height*.55-H*.042/z,z}
 theatreField(view,r,()=>{
  const a=screenPos(at)
  for(const ev of h.water){
   const age=time-ev.time
   if(age>=0&&age<ev.length){
    const b=screenPos(ev.p)
    impactArt(ev.id,b.x,b.y,115,age,ev.dir)
   }
  }
  for(const leg of legs){
   const age=time-leg.time
   if(leg.arc.hit==null||age<0||age>.43)continue
   const q=screenPos(leg.p)
   glow(q.x,q.y,83*(1-age),'#ffdc6f55')
   for(let n=0;n<12;n++)star(q.x+144*age*cos(n*3.7),q.y+116*age*sin(n*3.7),4*(1-age*2),'#ffe590')
  }
  if(o.holed&&time>=duration)settleInCup(o.final,st.ballId,time-duration,.65,true)
  else if(time<duration||!o.penalty){
   const dy=at.height*sy
   const prevY=p.y-p.height
   const leg=currentLeg(take,time),last=leg.arc,age=time-leg.start
   oval(a.x+1,a.y+1,6.5,3,'#09162064')
   if(last.phase==='roll'&&age>=0){
    const start=last.track[0],end=last.track.at(-1)
    turfBall(at,st.ballId,last.slide&&time<duration?atan2(at.y-p.y,at.x-p.x):atan2(end.y-start.y,end.x-start.x),dist(start,at),turfBounce(last,age),age)
   }else{
    if(time<duration)ballWake(o,time,st,duration-time,false)
    oval(a.x,a.y-dy,7,7,'#102233')
    magicBall({...at,y:at.y-at.height},st,'fly',atan2(at.y-at.height-prevY,at.x-p.x),5.7,false)
   }
  }
 })
 const m=W/2
 rect(0,0,W,62,'#0a141ff0');rect(0,H-84,W,84,'#0a141ff0')
 ln(0,61,W,61,'#ba8a47',2);ln(0,H-84,W,H-84,'#ba8a47',2)
 dia(38,31,7,gold)
 fieldText('SHOT REPLAY',58,32,18,207,cream,'left',800)
 fieldText(map.name,m,31,20,534,cream)
 const who=golfers[r.player][0]
 brassType(h.heading,m,H-54,27,520)
 fieldText(who,34,H-43,19,276,gold,'left')
 fieldText('Stroke '+r.stroke,W-35,H-43,19,175,cream,'right')
 rect(m-242,H-24,484,3,'#5a5950')
 rect(m-242,H-24,484*t/film,3,'#ffe698')
 if(h.pause)rect(0,0,W,H,'rgba(8,17,26,'+(.62*easeBetween(t,film-.17,film))+')')
}
// The same particles are reused across salutes. Compute the fixed parts
// of the burst once, leaving only age and easing for the animation loop.
const sparks=Array.from({length:100},(_,i)=>{
 const angle=2.39*i
 return {x:cos(angle),y:sin(angle),delay:.018*(i%9),duration:.91+.16*sin(i*343),
  gain:.75+.25*cos(i*5.8),size:3+3*sin(i*3.74)**2,radius:420+150*cos(angle*3)}
})
function scoreSky(h,t){
 const {delta,ace,r,d,feel,heading}=h,m=W*.5,b=H*.5
 const wide=ace||delta<=-2,bird=delta===-1
 const a=easeBetween(t,0,.23),u=t/h.pause,win=delta<=0
 const centre=h.take.o.putts||P.holed?pin:h.take.o.q
 theatreField({x:centre.x,y:centre.y+1,z:9.45+1.2*easeBetween(u,0,1)},r,()=>{})
 const tone=win?'#ffce66':'#7fceed'
 rect(0,0,W,H,'#091a2eb8')
 glow(m,b-35,wide?505:354,win?'#f6be4566':'#71ccfa39')
 const hgt=246+[0,81,57,32,20,0,38,34][r.player]
 const base=b+37,sz=wide?55:45
 if(win&&detailAmount()){
  const n=ceil(detailAmount()*(ace?84:wide?58:bird?28:11))
  c.save()
  for(let i=0;i<n;i++){
   const spec=sparks[i],s=(t-spec.delay)/spec.duration
   if(s<=0||s>=1)continue
   const radius=(wide?103:68)+(wide?455:221)*(1-(1-s)**2)*spec.gain
   const x=m+radius*spec.x,y=b-92+radius*spec.y*.68+s*s*79
   c.globalAlpha=.82*sin(PI*s)**.52
   if(wide){
    ln(x-47*(1-s)*spec.x,y-31*(1-s)*spec.y,x,y,i%3?'#f7ab45':'#fff4d4',2)
    glow(x,y,21,i%3?'#ffda7066':'#b4ffff88')
   }
   star(x,y,spec.size,i%2?gold:cream)
  }
  c.restore()
 }
 if(bird){
  for(let j=-3;j<=3;j++){
   const p=u*1.44-.09*abs(j)-.14
   const x=p*W,y=b-H*(.24+.095*sin(p*3.6))+j*42
   glow(x,y,60,'#68fae577')
   c.save();c.translate(x,y);c.rotate(-.20+.14*cos(p*3.6))
   drawSwallow({stroke:17*t+j,flap:.89,bank:.05})
   c.restore()
  }
 }
 if(delta===-2&&!ace){
  const x=clamp((u-.06)*1.19,0,1)*(W+246)-123,y=b-H*(.21+.14*sin(4*u))
  glow(x,y,185,'#fff38699')
  drawFauna(5,[0,1,2,3,2,1][floor(12*t)%6],x,y,204)
 }
 c.save();c.globalAlpha=a
 oval(m,base+3,104,17,'#0b132a99')
 linkReaction(m,base,hgt,win,t+.04,r.player)
 if(win&&detailAmount())celebrationMotes(r.player,t,m,base,hgt)
 const y=base+18
 ledgerFrame(m-249,y,498,129,false,false,1)
 compassRose(m-206,y+42,19,tone);compassRose(m+206,y+42,19,tone)
 brassType(heading,m,y+40,sz,353)
 insetRule(m-221,y+66,442)
 const line=(wide||bird?voices[r.player][0]:map.name)+'   ·   '+P.strokes+' stroke'+(P.strokes===1?'':'s')
 fieldText(line,m,y+93,21,444,cream)
 if(d.merits.length){
  const text=d.merits.slice(0,2).map(i=>laurels[i][0]).join('   ·   ')+(d.pay?'    +'+d.pay+' gold':'')
  fieldText(text,m,y+154,19,540,'#fff2b7')
 }
 c.restore()
}
function highlightFrame(){
 const h=highlight,t=clock-h.start
 if(t>=h.film+h.pause||titleOpen||!hasReview()||h.r!==shotRecord){finishHighlight();return false}
 c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=false
 rect(0,0,W,H,'#091a2b')
 try{
  if(t<h.film)replayCut(h,t)
  else scoreSky(h,t-h.film)
  fieldText('Skip   ›',W-36,31,17,133,cream,'right')
 }finally{c.restore()}
 handPointer()
 return true
}
