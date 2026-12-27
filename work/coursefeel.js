// Cosmetic state only. Camera pans blend the image-space transforms so
// zooming away from a short lie never flings the ball through the hand.
let reframe=null
function easeCourseView(seconds,afterShot=false,mapChange=false){
 reframe=null
 if(reduceIdle.matches||isRival()||overview&&!mapChange||scouting||down)return
 const dx=(cam.x-camGoal.x)*camGoal.z,dy=(cam.y-camGoal.y)*camGoal.z
 const distance=hypot(dx,dy,312*Math.log(cam.z/camGoal.z))
 if(distance<9)return
 const duration=seconds*clamp(.55+distance/840,.52,1)*(quickPlay()?.74:1)
 reframe={afterShot,from:{...cam},to:camGoal,width:W,height:H,at:clock,duration}
}
function focusCourse(dt){
 if(reframe){
  const {from,to,width,height,at,duration}=reframe
  if(camGoal===to&&W===width&&H===height&&!down&&!reduceIdle.matches){
   const t=easeBetween(clock-at,0,duration)
   if(t===1)reframe=null
   return blendView(from,to,t)
  }
  reframe=null
 }
 const k=1-Math.exp(-dt*(journey?7.5:10.5))
 const next=blendView(cam,camGoal,k)
 for(const key of ['x','y','z'])if(abs(next[key]-camGoal[key])<.0001)next[key]=camGoal[key]
 return next
}
function guideReady(){
 if(!reframe?.afterShot||reframe.to!==camGoal||down||scouting||overview)return true
 // Do not peg a landing tag to the edge before the target reaches frame.
 return clock-reframe.at>=.53*reframe.duration
}
// A tracked arrival has already shown the lie. Start the return there.
// There is no second zoom past the ball while the portal resolves.
function stayAtLanding(j){
 if(!j.atLie||!j.landingView||j.width!==W||j.height!==H)return false
 const from=j.landingView
 const z=min(14,max(from.z,min(8,from.z*1.08)))
 const end={x:j.o.q.x,y:j.o.q.y-14/z,z}
 const blend=easeBetween(j.t/j.len,.52,.92)
 camGoal=blendView(from,end,blend)
 return true
}

// Preserve the camera and club settings. Heat is the real cast effect,
// the amber and turquoise glints only distinguish the balls in a scramble.
function contactInk(st,b,age){
 if(age<0||age>.31||reduceIdle.matches)return
 const u=age/.31,force=(.45+.55*st.effort)*[1,.84,.65][st.club]
 const fire=st.heat,accent=fire?'#ffb136':'#ffe68d',chief=fire?'#ff8025':'#f8ffff'
 const r=(1-(1-u)**3)*(29+18*force)
 c.save();c.translate(b.x,b.y)
 c.globalCompositeOperation='screen'
 c.globalAlpha=(1-u)**2
 glow(0,0,18+force*27,fire?'#ff6223ae':'#fff6acea')
 c.save();c.scale(1,.42)
 for(let j=0;j<3;j++){
  const a=j*TAU/3-.2+u*.54
  c.beginPath();c.arc(0,0,r,a,a+1.7*(1-u));brush((2.5+force*1.7)*(1-u)+.2,accent)
 }
 c.restore()
 const theta=atan2(st.a.y-.48,st.a.x)
 c.rotate(theta)
 const fade=1-easeBetween(u,.20,.86)
 c.globalAlpha=fade
 for(let i=0;i<11;i++){
  c.save()
  const a=(i*.618034%1)*TAU
  c.rotate(a)
  const v=1-(1-u)**(1.7+(i%3)*.41),outer=v*(15+((i*53)%32))*force
  const inner=outer*min(.91,.1+u*1.35)
  const w=(1.45+(i%2)*.91)*fade
  poly([inner,0,inner+3,-w,outer,0,inner+3,w],i%3?chief:accent)
  if(i%4===0)star(outer+2.3,0,3.2*fade,accent)
  c.restore()
 }
 if(u<.59){
  c.rotate(-.3)
  c.scale(1.15,.74)
  star(0,0,13*(1-u/.59),chief)
 }
 c.restore()
}
function turfContact(x,y,age,size,color,energy){
 const t=clamp(age/.49,0,1)
 if(t>=1||age<0)return
 const s=size*energy,a=(1-t)**2
 c.save();c.translate(x,y)
 c.globalAlpha*=a
 glow(0,-2,s*18,color+'90')
 c.scale(1,.53)
 const r=3+s*29*(1-(1-t)**2.4)
 for(let j=0;j<3;j++){
  const angle=j*TAU/3+.8+t*.4
  c.beginPath();c.arc(0,0,r,angle,angle+1.95)
  brush(4.3,'#20344176');brush(2.45,color)
 }
 c.restore()
}
// Follow the ball across pale sand, water and very bright fairways without
// changing the diameter of the ball. The two ticks close as it comes to rest.
function ballBeacon(p,age,a,echo=false){
 if(a<=0)return
 const trim=echo?'#6ff5ff':'#ffeb9f',still=reduceIdle.matches
 const u=still?1:easeBetween(age,0,.32),r=10.5+(1-u)*10
 c.save();c.translate(p.x,p.y);c.globalAlpha*=a
 c.scale(1,.73)
 const turn=still?0:(1-u)*.76
 for(const side of [0,PI]){
  c.beginPath();c.arc(0,0,r,side-.92+turn,side+.92+turn)
  brush(3.6,'#192328ca');brush(1.72,trim)
 }
 c.restore()
}
function rollLight(take,elapsed,at,echo,last){
 const phase=elapsed-last.start
 const p=screenPos(at)
 if(!reduceIdle.matches&&phase>0){
  const start=screenPos(rollPosition(last.arc,max(0,phase-.175)))
  const d=dist(start,p)
  if(d>1){
   c.save();c.translate(start.x,start.y)
   c.rotate(atan2(p.y-start.y,p.x-start.x))
   const col=last.arc.slide?'#82eaff':echo?'#83f6ff':'#ffe486'
   c.globalAlpha*=clamp(d/9,0,1)
   poly([0,0,d,-3.2,d,3.2],grad(0,0,d,0,['#13101d00','#160f289b']))
   poly([0,0,d,-2.12,d,2.12],grad(0,0,d,0,[col+'00',col+'e0','#fffddd']))
   c.restore()
  }
 }
 if(!take.o.holed){
  const age=elapsed-take.duration
  const alpha=easeBetween(age,-.22,.062)
  if(alpha>0)ballBeacon(p,age+.16,alpha,echo)
 }
}
function landingCaption(j){
 const o=j.o
 if(!o||j.mode==='pair'||j.mode==='reaction'||j.puff>=0||o.penalty||o.holed||o.waterSave||o.block>=0||o.gopher)return
 const move=j.moves?.[0]
 if(!move)return
 if(finishBanner(j,o))return
 const passed=j.t-(j.atLie?move.len*.52:0)
 const visible=reduceIdle.matches?1:easeBetween(passed,0,.145)*(1-easeBetween(j.t,j.len-.19,j.len))
 if(visible<=0)return
 const shotYards=fmt(yards(P.ball,o.q))+' yd'
 const finish=o.putts?'  ·  '+o.putts+' putt'+(o.putts===1?'':'s'):' shot'
 const tint=o.putts?'tide':o.label==='Sand'?'amber':'slate'
 // The readout occupies the empty part of the screen during the walk,
 // and clears before the next hand lands. Nothing is drawn over the golfer.
 const w=394,x=(W-w)/2,y=H-120+11*(1-visible)
 c.save();c.globalAlpha*=visible
 ledgerFrame(x,y,w,64,false,false,1)
 const col=enamelTones[tint][3]
 compassRose(x+32,y+32,17,'#ffdf8d')
 fieldText(o.label,x+117,y+32,24,127,'#fff2cc')
 ln(x+190,y+12,x+190,y+51,'#ffe19970',1.4)
 fieldText(shotYards+finish,x+287,y+32,18,181,col)
 c.restore()
}

// Only the golfer's own adjustments wake the target. AI samples, hand
// previews and save restores do not pulse the sight or make input sounds.
let aimTouch=-10,powerTouch=-10
function touchAim(power=false){
 aimTouch=clock
 if(power)powerTouch=clock
}
function settleAim(shift=false){
 touchAim(shift)
 easeCourseView(.33)
}
function aimNudge(g,r,o,st){
 if(reduceIdle.matches||screen||overview||handCheck||isRival())return
 const age=clock-aimTouch
 const moving=down&&powerPointer===null||padDirty&&powerTouch!==clock
 if(!moving&&age>.48)return
 const t=moving?0:clamp(age/.48,0,1)
 const col=o.penalty?'#ff805e':st.short?'#ffde79':o.block>=0?'#ffb65e':'#adfff3'
 const radius=r<10?20:max(26,r*.5-3)
 const w=radius+7*(1-easeBetween(t,0,.49))
 c.save();c.translate(g.x,g.y)
 c.globalAlpha*=(1-t)**1.5
 c.lineCap='round'
 for(let j=0;j<4;j++){
  const a=TAU*(j+.5)/4+t*.34
  c.beginPath();c.arc(0,0,w,a-.19,a+.19)
  brush(5,'#112d3caa');brush(2.5,col)
  dia((w+4)*cos(a),(w+4)*sin(a),2.5,col)
 }
 c.restore()
}
function aimMark(g){
 if(!P.aimMark||screen||isRival()||flight||journey)return
 const q=screenPos(P.aimMark)
 if(q.x<248||q.x>W-248||q.y<22||q.y>(overview?H-55:handTop()-20))return
 if(dist(q,screenPos(pin))<21||dist(q,screenPos(P.ball))<25)return
 const close=dist(q,g)<23
 const r=close?21:13
 c.save();c.translate(q.x,q.y)
 for(let j=0;j<4;j++){
  c.rotate(PI/2)
  c.beginPath();c.moveTo(-5,-r+5);c.lineTo(0,-r);c.lineTo(5,-r+5)
  c.lineCap='round';c.lineJoin='round'
  brush(5,'#1f112de0');brush(2.4,'#ffb9ff')
 }
 if(!close){dia(0,0,5,'#211226');dia(0,0,3,'#ffe1fd')}
 c.restore()
}
// The physical stop can differ from the next playable lie. Do not
// announce a penalty until the player has selected a ball in Scramble.
function recoveryInfo(o){
 if(!o)return null
 if(o.waterSave)return {title:'Water',amount:'Saved',next:'Replay from the same lie',tone:'tide'}
 if(o.penalty){
  const water=o.label==='Water',p=o.final
  const pit=!water&&p&&map.chasm&&inChasm(p.x,p.y)
  return {title:water?'Water':pit?'Chasm':'Out of bounds',amount:'+'+o.penalty+' stroke'+(o.penalty===1?'':'s'),
   next:water?'Replay from the previous lie':'Return to the tee',tone:'ember'}
 }
 if(o.block>=0)return {title:o.label,amount:o.rebound?fmt(o.rebound.distance)+' yd rebound':'Blocked',next:'Pass through it on the next shot',tone:'amber'}
 return null
}
function recoveryRibbon(o){
 const info=recoveryInfo(o)
 if(!info)return false
 const {title,amount,next,tone}=info,x=W*.5-190,y=H-124
 ledgerFrame(x,y,380,81,false,false,1)
 if(journey&&o){
  const feeling=o.waterSave?'glad':o.label==='Water'?'water':o.penalty?'dismay':o.block>=0?'doubt':''
  if(feeling)portraitAnswer(journey.who??o.golfer??heroId(),x-47,y+41,70,feeling,journey.t)
 }
 const col=enamelTones[tone][3]
 brassType(title,x+21,y+24,23,177,'#fff4da','left')
 fieldText(amount,x+359,y+24,19,134,col,'right',800)
 insetRule(x+13,y+43,354)
 fieldText(next,x+190,y+61,17,350,'#ffedca')
 return true
}
function returnFrame(o){
 const a=o.final,b=o.q
 const z=min(11.3,(W-288)/(abs(a.x-b.x)+15),(H-344)/(abs(a.y-b.y)+15))
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2+33/z,z}
}
function recoveryTrace(o,t,live=false){
 if(!o?.final||!o.penalty&&!o.waterSave||isRival())return
 const a=screenPos(o.final),b=screenPos(o.q)
 const length=dist(a,b),still=reduceIdle.matches
 const k=still?1:easeBetween(t,.08,.79)
 const col=o.waterSave?'#78ffdb':'#ff925e'
 c.save()
 const r=still?15:15+6*(1-easeBetween(t,0,.24))
 ring(a.x,a.y,r,r*.58,'#301b28d9',null,5)
 ring(a.x,a.y,r,r*.58,col,null,2.2)
 for(const sign of [-1,1]){
  ln(a.x-5,a.y+4*sign,a.x+5,a.y-4*sign,'#31182a',4.3)
  ln(a.x-5,a.y+4*sign,a.x+5,a.y-4*sign,'#fff1ba',2.1)
 }
 if(live||length<39){c.restore();return}
 const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length
 if(k>.001){
  c.save()
  c.translate(a.x,a.y);c.rotate(atan2(dy,dx));c.lineCap='round'
  const end=17+(length-36)*k
  c.setLineDash([6,8])
  ln(17,0,end,0,'#241629cf',4.4)
  ln(17,0,end,0,'#ffea98',1.85)
  c.setLineDash([])
  poly([end-7,-5,end+3,0,end-7,5,end-5,0],'#ffe492');brush(1.5,'#442138')
  c.restore()
 }
 if(k>.54){
  c.globalAlpha*=easeBetween(k,.54,.98)
  ring(b.x,b.y,17,10,'#092e35',null,5)
  ring(b.x,b.y,17,10,'#a4ffe1',null,2.4)
  if(!still)glow(b.x,b.y,23,'#6fffb070')
  const side=dx>0?1:-1
  const x=clamp(b.x+side*76,68,W-68),y=clamp(b.y-26,44,H-175)
  ledgerFrame(x-51,y-17,102,34,false,false,1)
  fieldText(o.label==='Beyond'?'Re-tee':'Replay',x,y,16,81,'#bbffe9')
 }
 c.restore()
}
function impactWarning(){
 if(!flight?.takes||flight.takes.length!==1||isRival())return
 const {o,duration}=flight.takes[0]
 const age=clock-flight.start-contactTime-duration
 if(age<0||!recoveryInfo(o))return
 if(!flight.falls?.[0]||age>.36)recoveryTrace(o,age,true)
 recoveryRibbon(o)
}

// Fit both landing rings when a long card would carry off the top edge.
// A quick mouse pass never pulls the camera. This view is cosmetic and
// does not replace camGoal or change power, aim or the ball position.
let forecastView=null
function cardView(dt){
 const plan=handCheck?.proposal
 if(!plan||screen||down||scouting||flight||journey||overview||travel||!P.hand[hoverCard]){
  forecastView=null;return false
 }
 if(forecastView?.plan!==plan||forecastView.goal!==camGoal){
  const goal=camGoal,z=goal.z
  const left=270,right=W-270,top=64,bottom=handTop()-56
  let x0=goal.x+(left-W/2)/z,x1=goal.x+(right-W/2)/z
  let y0=goal.y+(top-H/2)/z,y1=goal.y+(bottom-H/2)/z
  function include(x,y,r){
   x0=min(x0,x-r);x1=max(x1,x+r);y0=min(y0,y-r);y1=max(y1,y+r)
  }
  include(plan.land[0],plan.land[1],plan.spread+8/z)
  for(const [,points] of plan.route)for(const [u,v] of points)include(u,v,12/z)
  const zoom=min(z,(right-left)/(x1-x0),(bottom-top)/(y1-y0))
  const target={x:(x0+x1)*.5,y:(y0+y1)*.5+(H-top-bottom)*.5/zoom,z:zoom}
  forecastView={plan,goal,at:clock,target:zoom<z*.995?target:goal}
 }
 if(clock-forecastView.at<.105)return false
 reframe=null
 const to=forecastView.target
 cam=blendView(cam,to,reduceIdle.matches?1:1-Math.exp(-dt*16))
 if(abs(cam.z-to.z)+abs(cam.x-to.x)+abs(cam.y-to.y)<.0004)cam={...to}
 return true
}
