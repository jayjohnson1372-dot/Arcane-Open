// Presentation state belongs to a single stroke. The solver, saved round and
// forecast never see these poses, contact clocks or cosmetic particles.
function blendView(a,b,f){
 const z=a.z+(b.z-a.z)*f,t=b.z*f/z
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z}
}
function shotTimeline(o,st){
 let time=0
 const legs=o.arcs.map((arc,i)=>{
  const start=time
  time+=legDuration(arc,st)
  const p=o.points[i],land=arc.water?'Water':i===o.arcs.length-1?o.label:lie(p)
  return {arc,start,time,p,land}
 })
 return {o,legs,duration:time}
}
// A shot can roll on the ground and then slide on a second leg.
function currentLeg(take,t){
 return take.legs.find(l=>t<=l.time)||take.legs.at(-1)
}
// Save the resolved ink on the shot. Replays cannot read the player's
// next hand or an equipment change made after the stroke.
function trailInk(st,fx=P.fx){
 const id=st.hops?'hop':st.ignore||st.treePass?'topple':st.echo?'scramble':st.skips||st.safe?'ward':
   st.heat?'ember':fx.reduce>0||fx.low?'focus':fx.cast?'arcane':'plain'
 const palette={
  hop:['#47e6da','#edfff2'],topple:['#a7ef62','#fff4aa'],scramble:['#ca8bff','#fff0ff'],
  ward:['#509efe','#bffbff'],ember:['#ff7427','#fff7b5'],focus:['#64b8ff','#e4ffff'],
  arcane:['#d093ff','#fff9ff'],plain:['#ffdc75','#fffce4']
 }
 const [tint,head]=palette[id]
 const energy=st.heat===2||fx.cast>=3?2:id!=='plain'?1:0
 return {id,tint,head,energy}
}
function strokeDrama(f){
 const st=f.st,opts=f.takes
 const heavy=st.effort>=.91&&((st.club===0&&st.travel>=277)||st.heat===2&&st.travel>=180)
 // No tip-offs during aiming. Only a live, already sampled finish
 // within reach of the lip may draw the clock down.
 const take=opts.length===1?opts[0]:null
 const o=take?.o
 const close=o&&(o.holed||o.putts===1&&dist(o.final,pin)<=2.9)
 const special=close&&(o.holed||st.travel>=126||o.skipped||o.rebound||o.gate)
 const linger=special&&take.duration>.52?take.duration:0
 return {heavy,linger,ace:!!(o?.holed&&!P.strokes)}
}
function closeTempo(f,at){
 const d=f.drama
 if(!d?.linger||reduceIdle.matches||quickPlay()||isRival())return 1
 const s=at-contactTime-d.linger
 if(s<-.42||s>.12)return 1
 return 1-(d.ace?.52:.37)*easeBetween(s,-.42,-.17)*(1-easeBetween(s,-.035,.12))
}
function impactKick(v,f,t){
 const u=(t-contactTime)/.155
 if(!v||!f?.drama?.heavy||u<=0||u>=1||staticCamera()||quickPlay()||isRival())return v
 const a=(1-u)**2*sin(u*PI*3)*2.45/v.z
 return {x:v.x-a*f.st.a.x,y:v.y-a*f.st.a.y,z:v.z}
}
function filmShot(){
 const f=flight
 if(!f?.st||!f.opts?.length)return
 f.st.trail=trailInk(f.st)
 f.takes=f.opts.map(o=>shotTimeline(o,f.st))
 f.drama=strokeDrama(f)
 f.touches=new Map()
 for(const take of f.takes){
  for(const hit of brushContacts(take.o,take.legs,f.st)){
   const ob=trees[hit.index]
   if(!ob)continue
   if(!f.touches.has(ob))f.touches.set(ob,[])
   f.touches.get(ob).push(hit)
  }
 }
 recordShot(f)
 if(f.takes.length>1&&!isRival()&&!staticCamera()){
  f.split={from:{...cam},end:frameChoices(f.opts),duration:max(...f.takes.map(t=>t.duration)),width:W,height:H}
 }
 if(staticCamera()||isRival()||overview||f.takes.length>1)return
 const take=f.takes[0],carry=take.legs[0].time,from={...cam}
 const distance=dist(P.ball,ballLie(take.o))
 // Keep a chip close to the original address view. A longer carry has
 // space for a modest push in, followed by a continuous tracking move.
 const track=easeBetween(carry,.26,.90)
 const amount=easeBetween(distance,9,110)*track
 const drive=min(1.65,1.22+.40*amount)
 const z=min(15.6,max(from.z,min(8.35,from.z*drive)))
 const address=blendView(from,{x:P.ball.x,y:P.ball.y-H*.14/z,z},.54*amount)
 const approach=take.o.putts||take.o.holed
 const endZoom=min(15.6,max(z,min(approach?14:10.1,from.z*(approach?2.35:2.04))))
 const landing=ballLie(take.o)
 const pair=approach?min(.5,W*.22/(endZoom*max(1,dist(pin,landing)))):0
 const end={x:landing.x+(pin.x-landing.x)*pair,y:landing.y+(pin.y-landing.y)*pair+15/endZoom,z:endZoom}
 if(f.falls?.[0])end.y+=min(f.falls[0].depth*.28,100/endZoom)
 const strikes=take.legs.filter(v=>v.arc.hit!=null).map(v=>({time:v.time,p:pointOnArc(v.arc,v.arc.end)}))
 f.view={from,address,end,track,carry,strikes,width:W,height:H}
}
function shotCamera(t){
 const f=flight,v=f?.view
 if(f?.split&&f.split.width===W&&f.split.height===H){
  const {from,end,duration}=f.split
  const u=t-contactTime
  return blendView(from,end,easeBetween(u,duration*.49,duration+.13))
 }
 if(!v||reduceIdle?.matches||W!==v.width||H!==v.height)return null
 const {from,address,track,carry,end}=v
 const {o,duration}=f.takes[0]
 // The camera follows the ground track. It leads the shot slightly but
 // doesn't jump with individual bounces or tilt with the ball's shadow.
 const u=t-contactTime
 if(u<0)return blendView(from,address,easeBetween(t,.02,contactTime))
 const stop=min(duration,carry+.42)
 const lead=min(.16,.083*carry)
 // Smooth the camera track through the apex and first bounce. The ball
 // and its shadow still use the exact positions from the solver.
 const sample=d=>boardPos(o,clamp(u+lead+d,0,duration),f.st)
 const a=sample(0),before=sample(-.078),after=sample(.078)
 const center=k=>.5*a[k]+.25*(before[k]+after[k])
 // Keep the airborne ball and ground shadow in the same composition.
 const z=min(address.z+(end.z-address.z)*easeBetween(u,.04,max(.25,stop)),H*.56/max(1,center('height')))
 const point={x:center('x'),y:center('y')-max(0,center('height'))*.46+H*(.10-.24*(1-easeBetween(u,0,carry)))/z,z}
 const push=easeBetween(u,0,clamp(carry*.28,.27,.56))
 let view=blendView(address,point,push)
 // On Hop chains, wait for the last leg before settling on the lie.
 const rest=max(.36,carry,min(duration-.08,stop+.30))
 const finish=o.arcs.at(-1).phase==='hop'||o.gate||o.rebound?duration:rest
 view=blendView(view,end,easeBetween(u,max(.06,finish*.68),max(.38,finish+.06)))
 for(const hit of v.strikes||[]){
  const q=u-hit.time
  if(q<=-.38||q>=.38)continue
  const factor=easeBetween(q,-.38,0)*(1-easeBetween(q,.045,.38))
  const focus={x:hit.p.x,y:hit.p.y-hit.p.height*.52,z:min(z*1.12,H*.56/max(1,hit.p.height))}
  view=blendView(view,focus,factor*.53)
 }
 return track===1?view:blendView(address,view,track)
}
// Draw two tapered ribbons on the solved path. The shadow edge stays
// legible over sand and snow. Each ball gets its own trail, never a
// connector between positions across a bounce, skip or change of camera.
function ballWake(o,t,st,age,echo){
 if(reduceIdle.matches||t<=0||age<0)return
 const len=min(t,echo?.22:.31),steps=18
 const at=u=>{
  const b=boardPos(o,u,st)
  return {x:ox+b.x*sx,y:oy+(b.y-b.height)*sy}
 }
 const p=at(t-len),q=at(t),travel=dist(p,q)
 if(travel<2.1)return
 const tail=len*min(1,(echo?89:144)/travel)
 const trail=st.trail
 const shade=echo?'#65fff5':trail?.tint||(st.heat?'#ff9a42':'#ffdc75')
 const light=echo?'#ecffff':trail?.head||'#fffce4'
 const glowLevel=echo?0:(trail?.energy||0)
 const strength=clamp(travel/23,.25,1)*clamp(age/.068,0,1)
 c.save();c.lineCap='round';c.lineJoin='round'
 const path=[at(t-tail)]
 for(let j=1;j<=steps;j++)path.push(at(t-tail*(1-j/steps)))
 // Construct the body with perpendiculars at each sample. This also
 // preserves the edge through the short, tightly curved hop trajectories.
 const ribbon=(width,colors)=>{
  const pts=[],opposite=[]
  for(let i=0;i<=steps;i++){
   const a=path[max(0,i-1)],b=path[min(steps,i+1)],v=path[i]
   const k=width*Math.pow(i/steps,.76)/max(.01,dist(a,b))
   const dx=k*(b.y-a.y),dy=k*(a.x-b.x)
   pts.push(v.x+dx,v.y+dy);opposite.unshift(v.x-dx,v.y-dy)
  }
  poly(pts.concat(opposite),grad(path[0].x,path[0].y,q.x,q.y,colors))
 }
 c.globalAlpha=strength
 ribbon(4.7+glowLevel*.84,['#12263c00','#1022348c','#0d193bcf'])
 ribbon(3.16+glowLevel*.83,[shade+'00',shade+'c6',light])
 ribbon(1.18+glowLevel*.12,[light+'00',light+'82','#ffffff'])
 if(glowLevel&&travel>28&&detailAmount()){
  // Place tiny facets in the wake at fixed exposure intervals. No
  // particles are left in screen space as the camera pans.
  for(let i=0;i<=glowLevel;i++){
   const cycle=(floor(t*30)+i*7)%20/20
   const k=clamp(floor(15-cycle*13),1,16),a=path[k-1],b=path[k+1],at=path[k]
   const gap=(i%2?1:-1)*(5.5+cycle*5)/max(.2,dist(a,b))
   const x=at.x+(b.y-a.y)*gap,y=at.y-(b.x-a.x)*gap
   const r=(glowLevel===2?3.5:2.55)*sin(PI*cycle)
   c.globalAlpha=strength*.9;dia(x,y,r,shade);dia(x,y,.54*r,light)
  }
 }
 if(travel>22&&st.club!==2){
  const a=path[4],b=path[9]
  c.globalAlpha*=.55
  ln(a.x+3,a.y-3,b.x+4,b.y-3,light,.9)
 }
 c.restore()
}
// Recover impact times once per real shot, not per frame or forecast.
// A recovery pass and a Topple can occur on different legs of one shot.
function brushContacts(o,legs,st){
 const hits=[]
 const waiting=new Set(o.bypassed||[])
 if(st?.pass>=0)waiting.add(st.pass)
 for(const leg of legs){
  const index=leg.arc.hit
  if(index!=null)hits.push({index,p:pointOnArc(leg.arc,leg.arc.end),time:leg.time,pass:false})
 }
 for(const leg of legs){
  if(!waiting.size)break
  const a=leg.arc
  for(const index of waiting){
   const ob=trees[index]
   if(!ob)continue
   let u=Infinity
   for(const part of ob.segments||[ob])u=min(u,arcContact(a,part))
   if(u>a.end)continue
   const p=pointOnArc(a,u)
   let d=(leg.time-leg.start)*u/(a.end||1)
   if(a.phase==='roll'){
    // The roll decelerates and changes speed with the surface.
    let l=0,h=leg.time-leg.start
    for(let i=0;i<12;i++){
     const m=(l+h)*.5
     if(dist(rollPosition(a,m),a.track[0])<u*a.D)l=m
     else h=m
    }
    d=(l+h)*.5
   }
   hits.push({index,p,time:leg.start+d,pass:true})
   waiting.delete(index)
  }
 }
 return hits.sort((a,b)=>a.time-b.time)
}
function materialOf(ob){
 return ob.kind==='stone'||ob.kind==='tower'?'stone':ob.kind==='log'?'log':'leaf'
}
function branchKick(ob){
 if(!flight?.touches?.size||reduceIdle.matches||materialOf(ob)!=='leaf')return 0
 const list=flight.touches.get(ob)
 if(!list)return 0
 let force=0
 for(const hit of list){
  const dt=clock-flight.start-contactTime-hit.time
  if(dt<0||dt>.56)continue
  force+=(hit.pass?.027:.054)*sin(dt*27)*Math.exp(-6*dt)*(ob.x>=hit.p.x?1:-1)
 }
 return clamp(force,-.045,.045)
}
function drawBrushHits(t){
 if(!flight?.touches?.size)return
 for(const [ob,hits] of flight.touches){
  const material=materialOf(ob),hard=material==='stone',leaf=material==='leaf'
  for(const hit of hits){
   const dt=t-hit.time
   if(dt<0||dt>=.62)continue
   const {x,y}=screenPos(hit.p),z=clamp(sx/6,.79,1.55)
   const col=hit.pass?'#71fff2':hard?'#fff2bc':'#ffd76e'
   c.save();c.translate(x,y-hit.p.height*sy);c.scale(z,z)
   if(reduceIdle.matches){
    ring(0,0,9,9,col,null,2);c.restore();continue
   }
   const k=dt/.62
   c.globalAlpha=1-easeBetween(k,.18,.57)
   const r=6+22*easeBetween(k,0,.45)
   if(hit.pass){
    c.save();c.scale(1,.64);c.rotate(k*2.9)
    for(let j=0;j<4;j++){
     c.rotate(PI/2)
     c.beginPath();c.arc(0,0,r,.16,1.25);brush(4.7,'#0b3f438f');brush(2.4,col)
     dia(r,0,4.1,col);dia(r,0,2,'white')
    }
    c.restore()
   }else{
    star(0,0,14*(1-easeBetween(k,0,.44)),col)
    for(let j=0;j<7;j++){
     c.rotate(TAU/7)
     poly([r*.74,-1.8,r*(j%2?1.51:1.13),0,r*.74,1.8],j%2?'#fff8d7':col)
    }
   }
   for(let n=0;n<(hit.pass?7:11);n++){
    const a=n*2.4+hit.index,v=k*(1+.17*sin(n*3))
    if(v>1)continue
    const r=(15+19*(.5+.5*cos(n*3.29)))*(1-(1-v)**2)
    const dx=cos(a)*r+(leaf?sin(v*8+n)*3:0),dy=sin(a)*r*.6-4*v*(1-v)*(8+n%4*4)+22*v*v
    c.save();c.translate(dx,dy);c.rotate(a+v*5)
    c.globalAlpha=.94*(1-v*v)
    if(leaf){
     const width=3.6+n%3
     poly([-width,0,-1,-2.4,width,0,0,2.5],map.winter?'#f3fbff':n%2?'#b9e344':'#ffdf70')
     brush(.9,'#364029');ln(-width,0,width*.62,0,'#4c791d',.89)
    }else if(hard){
     poly([-3,-1,0,-2,3,.4,1,2,-2,1],'#9da3b0');brush(1,'#302636')
     ln(-2,-1,0,-2,'#fff6cb',1)
    }else poly([-5,-1,1,-1.2,5,1,0,.8],'#e8b36d')
    c.restore()
   }
   c.restore()
  }
 }
}
// A short spray displaces sand toward the cup side of the incoming shot.
// Compact snow clumps catch cool light, fine sand settles in a warm fan.
function lieSpray(arc,age,sand){
 if(age>.53)return
 const a=pointOnArc(arc,max(0,arc.end-.05)),b=pointOnArc(arc,arc.end)
 const turn=atan2(b.y-a.y,b.x-a.x),u=age/.53
 c.save()
 for(let n=0;n<5;n++){
  const v=clamp(u*1.35-n*.035,0,1),phi=turn+sin(n*4.9)*1.04,r=(7+n*3)*(1-(1-v)**2)
  c.globalAlpha=.49*sin(PI*v)*(1-v)
  oval(cos(phi)*r,sin(phi)*r*.75-10*v,(5+n)*(1+v),(3+n*.7)*(1+v),sand?'#fff1bf':'#f2fbff')
 }
 c.restore()
}
function landingMarks(t){
 drawBrushHits(t)
 if(reduceIdle?.matches)return
 for(const take of flight.takes||[]){
  for(const [i,leg] of take.legs.entries()){
   const {arc,p,land,time}=leg,age=t-time
   if(age<0||age>=.72||land==='Beyond'||land==='In the cup')continue
   const a=screenPos(p)
   if(arc.phase==='roll'&&land!=='Water'&&land!=='Sand')continue
   const water=land==='Water',sand=land==='Sand',rough=land==='Rough',wood=arc.hit!=null
   const z=clamp(sx/5,.74,1.7)*(arc.phase==='hop'?.73:1)
   if(wood)continue
   if(!water&&arc.phase!=='roll'){
    turfContact(a.x,a.y,age,z,land==='Green'?'#e1ffce':sand?'#ffe4aa':'#ffefad',i?.61:.86)
   }
   c.save();c.translate(a.x,a.y);c.scale(z,z)
   if(water){
    if(age<.4&&detailAmount())for(let j=0;j<(arc.phase==='hop'?4:7);j++){
     const u=age/(.31+.04*(j%3))
     if(u>=1)continue
     const dx=(j%2?-1:1)*(9+3*j)*u,dy=-u*(1-u)*(38+14*(j%4))
     c.globalAlpha=.97*(1-u*u)
     oval(dx,dy,1.4,2.1,j%2?'#f6ffff':'#86f0ff')
    }
    for(const delay of [0,.115,.22]){
     const u=(age-delay)/(.715-delay)
     if(u<=0||u>=1)continue
     const r=3+(1-(1-u)**2)*(36-delay*62)
     c.globalAlpha=(1-u)*.87
     ring(0,0,r,r*.44,'#83ecff',null,1.5)
     c.beginPath();c.ellipse(0,0,r+2,r*.44+1,0,.32,2.23);brush(1.1,'#eeffff')
    }
   }else if(age<.46){
    const t=age/.46
    const amount=clamp(detailAmount(),0,1)
    if(amount&& (sand||map.winter&&rough))lieSpray(arc,age,sand)
    const snow=map.winter&&rough,ice=frozenHere(p.x,p.y)
    const mud=!sand&&!snow&&linksGround?.id===7&&byWater(p.x,p.y)
    const colors=sand?['#fff3ca','#d59c5b','#f7d998']:mud?['#ac7849','#573422','#dbad65']:
     ice?['#f4ffff','#80f0ff','#99b6ff']:snow?['#f9ffff','#c8e4ff','#8ebae7']:
     rough?['#b6d670','#835124','#d6e779']:['#c9f678','#63911e','#eaf689']
    const count=round(amount*(sand?14:mud?10:rough?9:ice?4:6))
    const size=sand?1.36:mud?1.08:rough?1:ice?.8:.65
    const entry=arc.phase==='roll'?p:pointOnArc(arc,max(0,arc.end-.04))
    const length=max(1,dist(p,entry)),ahead=8*(1-t)*t*size
    for(let n=0;n<count;n++){
     const a=n*2.399+time*12,v=t*(1+.18*sin(n*3))
     if(v>1)continue
     const r=(8+15*(.5+.5*cos(n*4.23)))*size
     const x=cos(a)*r*v+ahead*(p.x-entry.x)/length
     const y=sin(a)*r*.62*v+ahead*(p.y-entry.y)/length-4*v*(1-v)*(5+n%6*2)*size
     c.save();c.translate(x,y);c.rotate(a+v*4)
     c.globalAlpha=.85*(1-v*v);const s=(1.55+n%3*.46)*size
     if(ice)star(0,0,1.5*s,colors[n%3])
     else if(mud)oval(0,0,s,.78*s,colors[n%3])
     else poly([-s,0,0,-s*.6,s,.5,0,.8*s],colors[n%3])
     c.restore()
    }
   }
   c.restore()
  }
 }
}
// A small running score on the shot, with no forecast or inactive controls.
// Display measured progress only. The final surface appears after contact.
function shotMeter(x,y,w,t){
 const f=flight,st=f.st,takes=f.takes
 if(!takes)return
 const group=takes.length>1
 const {o,duration,legs}=takes[0],hit=t>=duration
 const current=boardPos(o,max(0,t),st),d=dist(P.ball,current)
 const leg=legs.find(l=>l.time>=t)||legs.at(-1)
 const stage=group?'Scramble':t<0?clubs[st.club]:hit?(f.falls?.[0]?'Chasm':o.label==='Beyond'?'Out of bounds':o.label):
 leg.arc.phase==='gate'?'Gate crossing':leg.arc.phase==='rebound'?'Rebound':leg.arc.phase==='hop'?'Hop':leg.arc.phase==='roll'?leg.arc.slide||frozenHere(current.x,current.y)?'Sliding':'Roll':'In flight'
 const text=group?takes.length+' balls':t<0?'Shot '+(P.strokes+1):fmt(d)+' yd'
 ledgerFrame(x,y,w,67,false,false,1)
 brassType(stage,x+17,y+26,19,105,hit&&o.penalty&&!group?'#ffb77b':'#ffdf91','left')
 brassType(text,x+w-17,y+26,22,88,cream,'right')
 const span=w-38
 const elapsed=clamp(t/(max(...takes.map(k=>k.duration))||1),0,1)
 ln(x+19,y+47,x+w-19,y+47,'#321c13',7)
 ln(x+19,y+47,x+w-19,y+47,'#ad8045',2)
 ln(x+19,y+47,x+19+span*elapsed,y+47,'#9ae7cd',3)
 for(const p of group?[]:legs.slice(0,-1)){
  const u=x+19+span*p.time/(duration||1)
  dia(u,y+47,3.5,'#ffe7aa')
 }
 const px=x+19+elapsed*span
 dia(px,y+47,6,'#472217');dia(px,y+47,4.8,'#ffeaa8');dia(px,y+47,2.4,'#f5a934')
}
function flightMap(x,y,w,h){
 const bounds=map.bounds,centre=(bounds.left+bounds.right)/2,mid=(bounds.top+bounds.bottom)/2
 const l=min((w-18)/(bounds.right-bounds.left),(h-18)/(bounds.bottom-bounds.top))
 drawSmallMap(x,y,w,h,l,centre,mid)
 const age=clock-flight.start-contactTime
 for(const [idx,take] of flight.takes.entries()){
  const d=min(take.duration,max(0,age))
  c.beginPath()
  for(let j=0;j<=28;j++){
   const p=boardPos(take.o,d*j/28,flight.st)
   c.lineTo(p.x,p.y)
  }
  brush(2.4/l,'#143443d9');brush(1.28/l,idx?'#8afdff':'#ffe88d')
  const q=boardPos(take.o,d,flight.st)
  oval(q.x,q.y,5.4/l,5.4/l,'#151728')
  oval(q.x,q.y,3.9/l,3.9/l,idx?'#78fff4':'#fffad8')
 }
 c.translate(pin.x,pin.y);c.scale(.43/l,.43/l);flag(0,0,shotWind())
 c.restore()
}
function flightHud(){
 const t=clock-flight.start,u=t-contactTime,still=reduceIdle?.matches
 const inSwing=!preferences.closeup?0:still?Number(u<.58):1-easeBetween(u,.46,.67)
 // Only the stroke and its progress remain on screen. A minimap
 // returns after contact when the tracking camera leaves the tee.
 const showMap=(flight.view||flight.split)&&!still
 const inMap=showMap?easeBetween(u,.64,.88):0
 const x=17,y=16,w=186,h=232
 c.save()
 if(!still)c.translate((1-easeBetween(t,0,.18))*261,0)
 shotMeter(W-249,16,232,u)
 c.restore()
 if(inSwing>0){
  c.save();c.translate(x-(1-inSwing)*383,y)
  const grow=still?1:.80+.2*easeBetween(t,0,.182)
  c.scale(grow,grow)
  swingCloseup(0,0,344,324,flight.st)
  c.restore()
 }
 if(inMap>0){
  c.save();c.translate(-(1-inMap)*(w+30),0)
  flightMap(x,y,w,h)
  c.restore()
 }
 impactWarning()
 // Input is locked until the ball comes to rest.
 buttons=[];hover='';hoverCard=-1;showHint='';keywordHint=null
}

