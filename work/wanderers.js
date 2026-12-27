const wizardSparkSheet=278
// Putter contact, roll, footwork and the tap-in all share this clock.
// Only the visual timing changes. The automatic putt count is already
// fixed by the game's lie and the radius measured from the cup rim.
function greenTempo(from,to,tap=false){
 // Green speed is presentation only. Longer putts have a quicker start
 // and take longer to roll out. A short return still gets a distinct tap.
 const length=sqrt(dist(from,to))
 return tap?clamp(.30+.162*length,.385,.71):clamp(.325+.207*length,.45,1.23)
}
function puttTarget(from,left){
 if(left===1)return pin
 // A lag putt must end on the approach side. A fixed map offset could
 // send a scored miss straight over the opening when approaching from SW.
 const dx=from.x-pin.x,dy=from.y-pin.y,d=hypot(dx,dy)
 if(!d)return pin
 const rim=holeRadius()+rimOverlap,gap=max(0,d-rim)
 // Even with an enlarged cup or Thorncup, the entire line stays outside
 // the lip. Leave room for the last tap without moving the ball backwards.
 const ahead=rim+min(gap*.68,max(left===3?2.8:1.06,gap*(left===3?.45:.21)))
 const across=(left===3?-.48:.36)*min(1,gap/1.4)
 return {x:pin.x+(dx*ahead-dy*across)/d,y:pin.y+(dy*ahead+dx*across)/d}
}
function puttSequence(from,first,two,three=false){
 const begin=.367,duration=greenTempo(from,first)
 if(!two)return {begin,duration,len:begin+duration+.59}
 const stepAt=begin+duration*.76
 const steps=clamp(.32+dist(from,first)*.055,.45,1.22)/travelRate
 const tapAt=stepAt+steps+.235
 if(three){
  const second=puttTarget(first,2)
  const secondTime=greenTempo(first,second),secondStep=tapAt+secondTime*.76
  const secondWalk=clamp(.32+dist(first,second)*.055,.45,1.22)/travelRate
  const lastAt=secondStep+secondWalk+.235,finish=greenTempo(second,pin,true)
  return {begin,duration,stepAt,steps,tapAt,second,secondTime,secondStep,secondWalk,lastAt,finish,len:lastAt+finish+.59}
 }
 const finish=greenTempo(first,pin,true)
 return {begin,duration,stepAt,steps,tapAt,finish,len:tapAt+finish+.59}
}
// Choose the side of the line before quantizing the walk direction.
// In particular, a putt just left of north must travel past the golfer's
// left boot instead of disappearing behind their head and shoulders.
function puttingRow(from,to=pin){
 return to.x<from.x?2:6
}
function puttBeat(t){
 const {from,first,matchPutt,begin,duration,tapAt,finish}=flight
 if(matchPutt)return {from,to:first,start:begin,span:duration,last:P.puttsLeft===1}
 if(flight.lastAt){
  if(t>=flight.lastAt-.194)return {from:flight.second,to:pin,start:flight.lastAt,span:finish,last:true,i:3}
  if(t>=tapAt-.194)return {from:first,to:flight.second,start:tapAt,span:flight.secondTime,last:false,i:2}
 }
 if(tapAt&&t>=tapAt-.194)return {from:first,to:pin,start:tapAt,span:finish,last:true}
 return {from,to:first,start:begin,span:duration,last:!tapAt}
}
function livePutt(who,t,height){
 const nextWalk=flight.lastAt&&t>flight.tapAt
 const {from,first,stepAt,steps,tapAt}=nextWalk?
  {from:flight.first,first:flight.second,stepAt:flight.secondStep,steps:flight.secondWalk,tapAt:flight.lastAt}:flight
 const a=puttBeat(t)
 const address=v=>{
  const row=puttingRow(v,v===from?first:!nextWalk&&flight.second?flight.second:pin)
  return {...swingOrigin(who,row,screenPos(v),height,3),row}
 }
 const gesture=(q,b)=>z=>linkStroke(who,q.row,t-b.start,0,0,z,3,clamp(yards(b.from,b.to)/6,.19,.88))
 const active=address(a.from)
 if(sharedHole())rememberFeet(S.turn,active,screenPos(a.from),active.row)
 if(tapAt&&t>=stepAt-.095&&t<stepAt+steps+.068){
  const old=address(from),end=address(first)
  const u=clamp((t-stepAt)/steps,0,1)
  const k=u*u*(3-2*u)
  const x=old.x+k*(end.x-old.x),y=old.y+k*(end.y-old.y)
  const length=dist(old,end)
  const pace=walkPace(who,length/steps,height)
  const feet=heading(end.x-old.x,end.y-old.y,old.row)
  const power=easeBetween(u,0,.17)*(1-easeBetween(u,.76,1))
  const stride=z=>{
   courseStride(who,0,0,z,feet,k*length,pace,power)
  }
  const next=u>.5
  const b=next?puttBeat(tapAt):puttBeat(nextWalk?flight.tapAt:0)
  const stance=next?end:old
  const gap=next?stepAt+steps-t:t-stepAt
  oval(x,y,height*.26,height*.062,'#151a2273')
  // One full sprite per exposure, turning on a planted foot between
  // the club and the stride. No dissolve through two sets of arms.
  c.save();c.translate(x,y)
  if(gap<-.026)gesture(stance,b)(height)
  else if(gap<.048)restPose(who,stance.row,0,0,height,0,false)
  else stride(height)
  c.restore()
  return
 }
 const {x,y}=active
 oval(x,y,height*.26,height*.062,'#151a2273')
 c.save();c.translate(x,y);gesture(active,a)(height);c.restore()
}

function wizardImpact(st,x,y,size,t){
 if(t<0||t>=.17||reduceIdle?.matches)return
 const im=assets[wizardSparkSheet],d=im.width/3
 const intensity=st.effort<.53?0:st.effort<.91?1:2
 c.save();c.imageSmoothingEnabled=true;c.globalAlpha=1-easeBetween(t,.09,.17)
 c.drawImage(im,min(2,floor(t/.045))*d,intensity*d,d,d,x-size/2,y-size/2,size,size)
 c.restore()
}
