// The unmodified cup and one-putt boundary are .85 and 5 yd from the
// pin. Keep the distance from the lip constant as Bullseye enlarges the cup.
const cupRadius=.85,basePuttRadius=5
function holeRadius(){return cupRadius*2**(P?.fx?.bullseye||0)}
// Catch a glancing overlap with the rim as well as a centre hit. This
// allowance belongs to the ball, not the camera or the Bullseye multiplier.
const rimOverlap=.16
function inCup(p){
 const dx=p.x-pin.x,dy=p.y-pin.y,r=holeRadius()+rimOverlap+1e-7
 return dx*dx+dy*dy<=r*r
}
// A larger mouth may cover cells outside the green. Only real ground
// contact counts. A boundary hit, water or an obstruction takes precedence.
function cupLie(p,surface){
 return surface!=='Beyond'&&surface!=='Water'&&inCup(p)?'Green':surface
}
// Earliest ground contact in yards along a unit vector. Aerial legs only
// check the actual touchdown point, never the shadow of a flying ball.
function cupEntry(x,y,dx,dy){
 const a=pin.x-x,b=pin.y-y,r=holeRadius()+rimOverlap
 if(a*a+b*b<=r*r+1e-10)return 0
 const along=dx*a+dy*b,cross=dx*b-dy*a,disc=r*r-cross*cross
 return along<=0||disc< -1e-10?Infinity:max(0,along-sqrt(max(0,disc)))
}
function onePutt(club=currentClub(),hex=curseStats(club?.kind)){
 // Thorncup suppresses even gear and spell bonuses. Direct cup hits still use holeRadius().
 if(hex.noRing)return 0
 const base=(basePuttRadius+(orb().fx.circle||0)+(P.fx?.circle||0))*(currentSkill().putt||1)
 return max(0,(base+(holeRadius()-cupRadius))*(orb().fx.putt||1)*(club?.fx.putt||1))
}
const bloodBoundary=10
function puttsAt(point,st){
 const d=yards(point,pin)
 if(d<=(st.puttRadius??onePutt()))return 1
 return st.blood&&d>bloodBoundary?3:2
}
const wedgeLockPercent=15,hopYards=25,hopFeet=12,hopApex=hopFeet/3
// Runout on a putting surface, in yards. Shorter clubs land more steeply.
const clubRun=[11.5,6.5,2.8]
function onePuttLabel(){const r=onePutt();return r?Number(r.toFixed(2))+' yd':'off'}
function statisticsAt(k,club=currentClub(k),target=P.aim,lock=P.approach,effort=P.effort??1,skill=currentSkill(),pointAim=false){
 const hex=curseStats(k)
 const actualLie=lie(P.ball),l=hex.sand?'Sand':actualLie
 const f=P.fx,a=orb().fx,b=traits(club,l,lock&&k===2?pin:target)
 const set=harmony(P,P.selected[k]===club.id?null:club)
 const recovery=l==='Sand'||l==='Rough'
 const ember=set.flame>=2?.03*min(3,f.cast||0)+(set.flame>=3&&f.power>0?.05:0):0
 const synergyTight=(set.grove>=2&&l==='Rough'?.12:0)+(set.steel>=2?.06:0)+
   (set.rime>=3&&map.winter?.08:0)+(set.storm>=3&&S.sky?.kind==='storm'?.08:0)
 const sand=!skill.cleanLie&&l=='Sand'&&!has(6)&&!f.clean&&!f.sand&&a.sand!==1&&!b.sand
 const rough=!skill.clearRough&&!skill.cleanLie&&l=='Rough'&&!has(1)&&!f.clean&&!f.rough&&a.rough!==1&&!b.rough
 const liePenalty=sand?.40*(1-(a.sand||0)):rough?.20*(1-(a.rough||0)):0
 const boost=(a.power||0)+(teeShot()?a.tee||0:0)+(a.byClub?.[k]||0)+(l==='Rough'?a.roughPower||0:0)
 // Percentages are signed portions of the equipped club's printed stats.
 // Total each column once. In particular, Distance never scales the ring.
 const spell=(P.distance||0)+f.power
 const carryPenalty=(l==='Sand'&&b.sandCarry)||(l==='Rough'&&b.roughCarry)?0:liePenalty
 const distanceChange=spell+boost+ember+(set.steel>=3&&recovery?.1:0)+((skill.distance??1)-1)+(b.gear?clubPower(b):0)
    -carryPenalty-(P.spores?.30:0)-hex.distance
 const spreadChange=circuitPressure()*.018+(skill.spread??1)-1-synergyTight+liePenalty+(P.spores?.30:0)
    +f.extraSpread-f.reduce+hex.spread-(P.tight||0)-(a.tight||0)-(teeShot()?a.teeTight||0:0)
    -(has(0)?.18:0)+(b.gear?clubSpreadChange(b):0)
    +(k===2?(skill.wedgeSpread??1)-1-(a.wedgeTight||0):0)-(l==='Sand'?a.sandTight||0:0)
 // Flat yards come last. Effort and pin lock select a shot inside that range.
 // Carry exemptions and half-penalty balls cover the local part too.
 // A magical sand lie on grass is not a physical deep bunker.
 const soil=carryPenalty?soilPenalty(actualLie,rough,sand)*carryPenalty/(sand?.4:.2):0
 const slope=courseCarry(P.ball,target,club)
 const flat=club.carry+club.carry*(distanceChange-soil)-f.trim+(f.extraCarry||0)
 let range=max(1,flat+club.carry*slope)
 // Locking shortens the carry. Use the same spread as the unlocked shot
 // before applying the surcharge, even when the pin is only a few yards away.
 const d=dist(P.ball,target),toPin=dist(P.ball,pin)
 const pinSlope=k===2?courseCarry(P.ball,pin,club):slope
 const canCheck=k===2&&toPin>0&&max(1,flat+club.carry*pinSlope)>=toPin-.000001
 const locked=canCheck&&lock
 if(locked)range=max(1,flat+club.carry*pinSlope)
 // A club's widest miss stays possible at every power. The bar changes
 // the carry, the height and the probability of a miss within that radius.
 effort=hex.full?1:clamp(effort,minEffort,1)
 // The pointer sets the bearing only. Short shots use the power bar
 // or lock a reachable green with the wedge.
 const aimAt=locked?pin:target,len=locked?toPin:d
 const carry=locked?toPin:range
 const travel=carry*effort
 const dir=len>.0001?{x:(aimAt.x-P.ball.x)/len,y:(aimAt.y-P.ball.y)/len}:{x:1,y:0}
 const base={x:P.ball.x+dir.x*travel,y:P.ball.y+dir.y*travel}
 // On the map +y is down. The golfer's right is 90 degrees clockwise.
 const peak=(club.apex*(f.low?.52:1)+f.loft)*sqrt(pointAim?travel/range:effort)
 const hops=max(0,f.hops+golferHop(skill,k)*(1+(f.princeDoubles||0))+(a.hop||0)+(b.hop||0))
 const roll=hops?0:(b.roll??1)*(set.rime>=3?.65:set.rime>=2?.82:1)*min(clubRun[k]*(f.low?1.3:1)*effort,travel*.14)
 const veil=a.windless?0:(b.wind??1)*(set.storm>=3?.55:set.storm>=2?.8:1)
 const site=airOverCourse(dir,travel,peak,club,!veil)
 site.slope=locked?pinSlope:slope;site.soil=soil
 site.turn*=veil
 const windMph=S.wind.mph+hex.wind,localMph=S.wind.mph*site.wind+hex.wind
 const drift=veil*strongAir(localMph,peak)*windYards(localMph,pointAim?travel:travel-roll,peak)
 const bend={x:-dir.y*f.curve,y:dir.x*f.curve,wx:cos(S.wind.angle)*drift,wy:sin(S.wind.angle)*drift}
 if(b.head){
  const along=bend.wx*dir.x+bend.wy*dir.y
  if(along<0){
   bend.wx-=along*dir.x;bend.wy-=along*dir.y
   site.windScale=drift?hypot(bend.wx,bend.wy)/drift:1
   site.angle=atan2(bend.wy,bend.wx)
  }
 }
 const goal={...base}
 if(pointAim){
  // Aim upwind to bring first contact back to the selected bearing. Roll
  // starts there and travels along the outgoing tangent, just like Hop.
  // Aim assist corrects the natural wind. Nightwing's additional gust
  // remains visible in the landing ring, on the same bearing as the flag.
  const ambient=S.wind.mph*site.wind
  const fraction=hex.wind?ambient*strongAir(ambient,peak)/(localMph*strongAir(localMph,peak)):1
  base.x-=bend.x+bend.wx*fraction
  base.y-=bend.y+bend.wy*fraction
  goal.x+=bend.wx*(1-fraction)
  goal.y+=bend.wy*(1-fraction)
  const out=arrivalHeading({a:dir,travel,bend,pointAim})
  goal.x+=out.x*roll
  goal.y+=out.y*roll
 }else{
  goal.x+=bend.x+bend.wx
  goal.y+=bend.y+bend.wy
 }
 // The fey stream is a cross-course wind. It bends the launch and the
 // landing together. Both assisted and unassisted play use this offset.
 if(site.turn){
  const x=-linksGround.dy*site.turn,y=linksGround.dx*site.turn
  bend.wx+=x;bend.wy+=y;goal.x+=x;goal.y+=y
  if(pointAim&&roll){
   const incoming=arrivalHeading({a:dir,travel,bend,pointAim})
   goal.x=base.x+bend.x+bend.wx+incoming.x*roll
   goal.y=base.y+bend.y+bend.wy+incoming.y*roll
  }
 }
 const ringChange=spreadChange+site.widen+(locked?wedgeLockPercent/100:0)
 const radius=ringChange<=-1+1e-10?0:club.spread+club.spread*ringChange
 const spread=radius/club.carry
 const skips=(has(2)?3:0)+(a.hops||0)+(b.hops||0)
 let ignore=f.ignore+(skill.topple||0)+(a.topple||0)+(k===1?a.ironIgnore||0:0)+(teeShot()?a.teeIgnore||0:0)+(b.ignore||0)+(b.per2?floor((f.cast||0)/2):0)
 let echo=f.echo+(teeShot()?a.teeEcho||0:0)+(b.echo||0)
 const greenEcho=b.greenEcho
 if(hex.far)echo++
 const heat=spell+boost>=.4-1e-8?2:spell>0||boost>0?1:0
 return {site,localMph,veil,carryLoss:carryPenalty+soil,treePass:(b.tree||set.grove>=3),recoil:set.steel>=2?.70:1,windMph,slide:hex.slide,farthest:hex.far,blood:hex.blood,fettered:hex.full,tax:hex.tax,greenEcho,puttRadius:onePutt(club,hex),pointAim,effort,drift,roll,pass:P.pass??-1,liePenalty,waterHop:0,bend,skips,safe:f.safe,sand,rough,canCheck,short:locked,mirror:false,range,spread,travel,goal,base,radius,a:dir,hops,club:k,peak,ignore,echo,l:actualLie,heat,ballId:orb().id}
}
function aimedShot(k,effort=P.effort??1,lock=P.approach){
 return statisticsAt(k,currentClub(k),P.aim,lock,effort,currentSkill(),!isRival())
}
function stats(){return aimedShot(P.club)}
const minEffort=0
// Before contact the player sees only the club's full-power reference.
// Physics, replay and the power grip still read the chosen effort from stats().
function sight(){
 return isRival()?stats():aimedShot(P.club,1)
}
const skipTime=.47*Math.sqrt(hopApex/3),puttTime=1.3
function airtime(st){return .67+min(2.05,st.travel*.0068)}
// Horizontal distance follows the ground track, including curves and the actual
// spread sample. A collision cuts playback short but never shortens the arc
// used for clearance.
function ballHeight(apex,x,D){
 if(D<=0||x<=0||x>=D)return 0
 const f=x/D
 return 4*apex*f*(1-f)
}
// Hops and water skips leave on the tangent of the planned shot.
function arrivalHeading(st){
 // A compensated carry already includes one displacement in its endpoint.
 const factor=st.pointAim?1:2
 const x=st.a.x*st.travel+factor*(st.bend.x+(st.bend.wx||0))
 const y=st.a.y*st.travel+factor*(st.bend.y+(st.bend.wy||0))
 const m=hypot(x,y)
 return m?{x:x/m,y:y/m}:st.a
}
const straight={x:0,y:0}
function flightArc(from,to,apex,bend=straight,raised=false){
 const spin=hypot(bend.x,bend.y),drift=hypot(bend.wx||0,bend.wy||0)
 // Bound each chord's error by 1/48 yd. Align the turn boundaries
 // with samples so the straight opening and finish stay exact.
 const steps=sqrt(20*spin+12*drift)
 const n=spin?10*ceil(steps/10):max(1,ceil(steps))
 let track=[{x:from.x,y:from.y,s:0}],D=0
 for(let j=1;j<=n;j++){
  const p=j===n?to:airPoint(from,to,j/n,bend)
  D+=dist(track[j-1],p)
  track.push({x:p.x,y:p.y,s:D})
 }
 const arc={apex,track,D,n,pad:spin*.35+drift*.25,end:1}
 if(raised&&map.terraces&&D>0&&apex>0){
  const a=launchLevel(from),b=launchLevel(to)
  if(a||b)arc.levels=[a,b]
 }
 return arc
}
// Both the live ball and the collision solver use the same cumulative yards.
function pointOnArc(arc,t){
 const k=clamp(t,0,1)*arc.n,i=min(arc.n-1,floor(k)),u=k-i
 const a=arc.track[i],b=arc.track[i+1]
 const s=a.s+u*(b.s-a.s)
 let height=ballHeight(arc.apex,s,arc.D)
 // The drawn pads already sit on top of the banks. Ease the projected
 // height to zero as the ball leaves or rejoins their upper surface.
 if(arc.dropHeight)height+=arc.dropHeight*(1-s/arc.D)
 if(arc.levels){
  const [h,g]=arc.levels
  height+=(h+(g-h)*s/arc.D)*easeBetween(min(s,arc.D-s),0,19)
 }
 return {x:a.x+u*(b.x-a.x),y:a.y+u*(b.y-a.y),height}
}
// Find the first overlap of a horizontal chord with a vertical band.
// Besides hitting the side, the ball can rise through the underside of
// the branches or descend onto the top between consecutive samples.
function bandEntry(arc,first,last,base,top){
 // On a terrace the parabola rides a sloped line between the two
 // elevations. Intersect its rising and falling branches in absolute yards.
 if(arc.levels||arc.dropHeight){
  const [a,b]=arc.levels||[arc.dropHeight,0],A=4*arc.apex,B=A+b-a,u=first/arc.D
  const h=a+u*(B-A*u)
  if(h>=base&&h<=top)return first
  const y=h<base?base:top,det=B*B-4*A*(y-a)
  if(det<0)return Infinity
  const s=arc.D*(B+(h<base?-1:1)*sqrt(det))/(2*A)
  return s>=first&&s<=last?s:Infinity
 }
 const {D,apex}=arc,h=ballHeight(apex,first,D)
 if(h>=base&&h<=top)return first
 if(h<base){
  if(first>=D/2||apex<base)return Infinity
  const up=D*(1-sqrt(max(0,1-base/apex)))/2
  return up<=last?up:Infinity
 }
 if(ballHeight(apex,last,D)>top)return Infinity
 return D*(1+sqrt(max(0,1-top/apex)))/2
}
function arcContact(arc,ob){
 const {track,D,n,pad}=arc,from=track[0],to=track[n],r=ob.r+pad
 if(!D||ob.x<min(from.x,to.x)-r||ob.x>max(from.x,to.x)+r||
    ob.y<min(from.y,to.y)-r||ob.y>max(from.y,to.y)+r)return Infinity
 // A ball already below a canopy can play away from its roots. Follow
 // the actual path, so a later curve back into the tree still counts.
 let leaving=dist(from,ob)<=ob.r+.001
 for(let i=0;i<n;i++){
  const a=track[i],b=track[i+1],dx=b.x-a.x,dy=b.y-a.y,x=ob.x-a.x,y=ob.y-a.y
  const dd=dx*dx+dy*dy,dot=x*dx+y*dy
  if(!dd)continue
  if(leaving&&dot<=0)continue
  leaving=false
  const offset=dot*dot-dd*(x*x+y*y)
  if(offset+dd*ob.r*ob.r<0)continue
  const span=b.s-a.s
  let hit=Infinity
  for(const section of ob.layers||[ob]){
   const disc=offset+dd*section.r*section.r
   if(disc<0||ob.layers&&disc<=1e-9*dd)continue
   const root=sqrt(disc),entry=max(0,(dot-root)/dd),exit=min(1,(dot+root)/dd)
   if(entry>exit)continue
   const first=a.s+entry*span,last=a.s+exit*span
   if(first>=hit)continue
   hit=min(hit,bandEntry(arc,first,last,section.base??0,section.top??ob.height))
  }
  if(hit<Infinity)return (i+clamp((hit-a.s)/span,0,1))/n
 }
 return Infinity
}
// A chord can leave the playable area and come back before it lands.
// Inside a slice both forest edges and the ball path are straight, so
// the first change of sign gives the exact crossing without pixel steps.
function boundaryTime(arc){
 const {track,n}=arc,{across,lo,hi,start,step,n:last}=map.bounds
 let a=map.survey(track[0]),u=((across?a.x:a.y)-start)/step,v=across?a.y:a.x
 if(u<0||u>last)return 0
 let i=min(floor(u),last-1),f=u-i
 let left=v-(lo[i]+(lo[i+1]-lo[i])*f),right=hi[i]+(hi[i+1]-hi[i])*f-v
 if(min(left,right)<-1e-7)return 0
 for(let k=1;k<=n;k++){
  const b=map.survey(track[k]),x=((across?b.x:b.y)-start)/step,y=across?b.y:b.x
  const sign=x>u?1:-1
  let t=0,j=sign>0?floor(u)+1:ceil(u)-1
  for(;;j+=sign){
   const end=sign>0?j>=x:j<=x
   if(j<0&&x<0||j>last&&x>last)return (k-1+t)/n
   const next=end?1:(j-u)/(x-u)
   const p=end?y:v+(y-v)*next
   let l,r
   if(end){
    i=min(floor(x),last-1);f=x-i
    l=p-lo[i]-(lo[i+1]-lo[i])*f
    r=hi[i]+(hi[i+1]-hi[i])*f-p
   }else{l=p-lo[j];r=hi[j]-p}
   if(l<0||r<0){
    const fraction=l<0?left/(left-l):right/(right-r)
    return (k-1+t+clamp(fraction,0,1)*(next-t))/n
   }
   left=l;right=r
   if(end)break
   t=next
  }
  u=x;v=y
 }
 return Infinity
}
// Bound every possible path in this spread by a capsule around the
// unperturbed line. Forecasts and rival plans reuse its candidate list.
function nearbyTrees(st){
 const a=P.ball,b=st.goal,dx=b.x-a.x,dy=b.y-a.y,dd=dx*dx+dy*dy||1
 const reach=st.radius+(st.slide||0)+.35*hypot(st.bend.x,st.bend.y)+.25*hypot(st.bend.wx||0,st.bend.wy||0)+1.18*(st.roll||0)/runDragLimit()+
  hopYards*((st.hops||0)+(st.skips||0)+(st.waterHop||0))
 const indices=[]
 for(let i=0;i<trees.length;i++){
  const ob=trees[i],x=ob.x-a.x,y=ob.y-a.y,r=ob.r+reach
  const t=clamp((x*dx+y*dy)/dd,0,1)
  if(ob.segments||(x-t*dx)**2+(y-t*dy)**2<=r*r)indices.push(i)
 }
 return indices
}
// Carry ends here, before the ball can roll, Hop, skip or be knocked back.
// Aim and playback share the same tangent and short-shot roll limit.
function rollDistance(st,end){return min(st.roll||0,dist(P.ball,end)*.18)}
function touchdown(st,end=st.goal,dir=arrivalHeading(st),roll=rollDistance(st,end)){
 return {x:end.x-dir.x*roll,y:end.y-dir.y*roll}
}
// Each yard of turf takes energy out of the ball. Budget is v²/(2a)
// in green yards. Integrating it in space makes a change of surface
// continuous in speed, and independent of animation speed or frame rate.
// Green speeds run 25% farther. Extend the collision sweep without
// increasing impact energy, so other surfaces retain their original drag.
const greenDrag=.8
const turfDrag=[2.85,1.08,greenDrag,1.08,1.56,Infinity,Infinity,2.85,Infinity,Infinity,1]
function rollingStop(arc,record=false){
 const start=arc.track[0],end=arc.track.at(-1),length=arc.D
 if(length<1e-8)return 0
 const x=(end.x-start.x)/length,y=(end.y-start.y)/length
 const limit=min(length,cupEntry(start.x,start.y,x,y)),wet=wetTurf()
 // Truncate the motion at a stop, but sample the same turf as the solver.
 // A last partial step can straddle the edge of the rough.
 const stop=min(limit,length*arc.end)
 let s=0,energy=arc.runBudget??length,time=0
 if(record)arc.motion=[]
 while(s<stop-1e-8&&energy>1e-8){
  const probe=min(.48,limit-s),step=min(probe,stop-s)
  const drag=surfaceGrip(start.x+x*(s+probe),start.y+y*(s+probe),wet)
  const d=Number.isFinite(drag)?min(step,energy/drag):step
  const remaining=max(0,energy-d*drag)
  if(record){
   const v=sqrt(energy),v1=sqrt(remaining)
   // Presentation time only. Drag, the cup sweep and the stop remain in yards.
   const dt=.385*d/(v+v1)
   arc.motion.push({time,dt,s,d,curve:(v-v1)/(v+v1)})
   time+=dt
  }
  s+=d;energy=remaining
 }
 if(record)arc.seconds=time
 else if(energy>1e-8&&s>=length-1e-8)arc.extraRun=true
 return min(arc.end,s/length)
}
function rollPosition(arc,t){
 if(arc.slide){
  const u=clamp(t/arc.seconds,0,1)
  return pointOnArc(arc,arc.end*(u+u*u*(1-u)))
 }
 if(!arc.motion)rollingStop(arc,true)
 for(const part of arc.motion){
  if(t>part.time+part.dt)continue
  const f=clamp((t-part.time)/part.dt,0,1)
  return pointOnArc(arc,(part.s+part.d*f*(1+part.curve*(1-f)))/arc.D)
 }
 return pointOnArc(arc,arc.end)
}
// The player's forecast ends at first contact. Nothing in this call can
// roll, bounce, consume shot RNG, choose a ball or trigger a burrow.
function firstLanding(st,u=0,v=0,indices=null,dir=arrivalHeading(st)){
 return landing(st,u,v,indices,dir,null,true)
}
// A 25-yard ice trail on the compass, independent of the original heading.
// A continuous bearing selects a mean tangent between NW and NE. Symmetric
// bends keep every segment inside that arc, including both limiting rays.
function iceGlide(p,length,bearing,bow){
 const n=16,angle=(bearing-.5)*PI/2,bend=(2*bow-1)*min(PI*.127,PI/4-abs(angle))
 const step=length/n,track=[{x:p.x,y:p.y,s:0}]
 let x=p.x,y=p.y,end=1
 for(let j=0;j<n;j++){
  const a=angle+bend*(2*j/(n-1)-1),dx=sin(a),dy=-cos(a)
  if(end===1){
   const lip=cupEntry(x,y,dx,dy)
   if(lip<=step)end=(j+lip/step)/n
   // Short probes catch bunkers and water. Check the exact lip on bridges.
   if(map.chasm){
    const hit=lipEntry({end:1,track:[{x,y},{x:x+step*dx,y:y+step*dy}]})
    if(hit<=1)end=min(end,(j+hit)/n)
   }
   for(let t=1;t<=5&&(j+t/5)/n<=end;t++){
    const tile=ground(x+step*dx*t/5,y+step*dy*t/5)
    if(tile===5||tile===6||tile===8||tile===9){end=(j+t/5)/n;break}
   }
  }
  x+=step*dx;y+=step*dy
  track.push({x,y,s:step*(j+1)})
 }
 return {slide:true,phase:'roll',apex:0,n,track,D:length,pad:4,end,skipDistance:0}
}
function landing(st,u,v,indices=null,dir=arrivalHeading(st),glide=null,firstOnly=false){
 const end={x:st.goal.x+u*st.radius,y:st.goal.y+v*st.radius}
 const roll=rollDistance(st,end)
 let start=P.ball,point=touchdown(st,end,dir,roll)
 let points=[],arcs=[],ignored=st.ignore,spent=[],hops=st.hops,skips=st.skips||0,label,block=-1
 let rebound=null,recoil=null,bounce=0,run=null
 let treePass=st.treePass,princeHop=false,phase='flight',frac=1,skipped=false,waterContact=false
 for(;;){
 let hits=[],skip=phase!=='flight',peak=phase==='roll'?0:phase==='rebound'?recoil.apex:skip?hopApex:st.peak
 const sliding=phase==='ice'
 if(sliding)phase='roll'
 let arc=sliding?iceGlide(start,st.slide,glide?.[0]??.5,glide?.[1]??.5):flightArc(start,point,peak,skip?straight:st.bend,!skip)
 arc.phase=phase
 if(phase==='rebound'){
  arc.dropHeight=recoil.height
  arc.duration=.16+sqrt(recoil.height)*.068+arc.D*.014
 }
 if(sliding){
  const stop=pointOnArc(arc,arc.end)
  point={x:stop.x,y:stop.y}
 }else if(phase==='roll'){
  arc.runBudget=run.d
  arc.end=rollingStop(arc)
  // A fast green or a frozen patch can leave energy at the former endpoint.
  // Preserve exact hazard sweeps elsewhere, including narrow chasm lips.
  if(arc.extraRun){
   const dragLimit=runDragLimit()
   point={x:start.x+run.x*run.d/dragLimit,y:start.y+run.y*run.d/dragLimit}
   arc=flightArc(start,point,0,straight,false)
   arc.phase=phase;arc.runBudget=run.d
   arc.end=rollingStop(arc)
  }
  const stop=pointOnArc(arc,arc.end)
  point={x:stop.x,y:stop.y}
 }
 arcs.push(arc)
 const edge=min(boundaryTime(arc),map.chasm&&!sliding&&phase==='roll'?lipEntry(arc):Infinity),obExit=edge<=arc.end
 if(obExit){
  arc.end=edge
  const q=pointOnArc(arc,edge)
  point={x:q.x,y:q.y}
 }
 const count=indices&&!rebound?indices.length:trees.length
 for(let j=0;j<count;j++){
 const i=indices&&!rebound?indices[j]:j
 // A recovery pass is free on every leg of this stroke. It never
 // consumes a Topple, which can still bypass another obstacle.
 if(i===st.pass||i===rebound?.index||P.broken.includes(i)||spent.includes(i))continue
 let ob=trees[i],t=Infinity
 if(ob.segments){
 for(let q of ob.segments)t=min(t,arcContact(arc,q))
 }else t=arcContact(arc,ob)
 if(t<=arc.end)hits.push([t,i])
 }
 hits.sort((a,b)=>a[0]-b[0])
 for(let [k,i] of hits){
 if(treePass&&trees[i].kind==='tree'){treePass=false;spent.push(i);continue}
 if(ignored>0){ignored--;spent.push(i);continue}
 if(!skip)frac=k
 arc.end=k
 const hit=pointOnArc(arc,k)
 point={x:hit.x,y:hit.y}
 arc.hit=i
 block=i;label=trees[i].label||{stone:'Rock',tree:'Tree',log:'Log'}[trees[i].kind]
 break
 }
 if(phase==='roll'&&!sliding)bounce=bounceProfile(arc)
 points.push(point)
 if(block>=0){
  if(!rebound&&!firstOnly){
   const hit=pointOnArc(arc,arc.end)
   recoil=reboundFrom(trees[block],arc,arc.end,hit,st)
   if(recoil){
    rebound={index:block,label,leg:arcs.length-1,hit}
    start=point;point={x:recoil.x,y:recoil.y};block=-1;phase='rebound'
    continue
   }
  }
  break
 }
 if(obExit){label='Beyond';break}
 label=cupLie(point,lie(point))
 if(label==='Water'){waterContact=true;arc.water=true}
 if(label==='Beyond'||(label==='Green'&&inCup(point)))break
 if(firstOnly||phase==='rebound'&&label!=='Water')break
 if(phase==='flight'&&roll>0&&!['Water','Sand'].includes(label)){
  start=point;run=slopeRun(start,dir,roll)
  point=linksGround?.hills?{x:start.x+run.x*run.d,y:start.y+run.y*run.d}:end
  phase='roll';continue
 }
 // Ordinary Hops work on both land and water.
 if(hops>0){hops--;if(label==='Water')princeHop=true}
 else if(label==='Water'&&skips>0)skips--
 else if(st.slide&&!sliding&&phase!=='rebound'&&label!=='Sand'&&label!=='Water'){
  phase='ice';start=point;continue
 }else break
 skipped=true;phase='hop';start=point
 point={x:start.x+dir.x*hopYards,y:start.y+dir.y*hopYards}
 }
 let gate=null
 if(!firstOnly&&map.gates?.length&&block<0&&!rebound&&['Fairway','Rough','Fringe'].includes(label)){
  gate=gateTravel(st,point,points,arcs)
  if(gate){point=gate.to;label=cupLie(point,lie(point))}
 }
 let waterSave=!firstOnly&&!!st.safe&&label=='Water',penalty=label==='Beyond'?2:Number(!waterSave&&label==='Water'),q=label==='Beyond'?{...tee}:(penalty||waterSave)?{...P.ball}:point,putts=0,holed=false
 if(!penalty&&block<0&&label=='Green'){
 if(inCup(point)){holed=true;q={...pin};label='In the cup'}
 else putts=puttsAt(point,st)
 }
 // Ordinary deflections still grant the familiar next-shot free pass.
 // A deflection onto the green or into water resolves on its real lie.
 if(rebound){
  rebound.distance=dist(rebound.hit,points[rebound.leg+1])
  rebound.lie=label
  if(block<0&&!penalty&&!waterSave&&!holed&&!putts){
   block=rebound.index;label=rebound.label
  }
 }
 const result={gate,arcs,rebound,bounce,princeHop,waterSave,waterContact,bypassed:spent,skipped,q,points,penalty,putts,holed,label,block,broken:[],final:point,frac}
 return firstOnly?result:gopherLie(result)
}
function legDuration(arc,st){
 if(arc.phase==='gate')return .74
 if(arc.phase==='rebound')return arc.duration*arc.end
 if(arc.phase==='flight')return max(.1,airtime(st)*arc.end)
 if(arc.phase==='roll'){
  if(arc.slide)return arc.seconds=.17+.67*sqrt(arc.end)
  // Only live shots need the timing profile. Forecasts share the stop.
  if(!arc.motion)rollingStop(arc,true)
  return arc.seconds
 }
 return skipTime*arc.end
}
function shotCenter(st,o){
 // The separate collision cue shows a tree or OB crossing. Keeping
 // that cue independent prevents the sight snapping onto the obstacle.
 return o.arcs[0].end===1?o.points[0]:touchdown(st)
}
// Isotropic 2D normal, conditioned on a miss of at most one ring radius.
// F(r) = (1-exp(-k*r*r))/(1-exp(-k)). Solving F(.5)=.45 gives the
// falloff below (per-axis sigma = .5061717941 of the displayed radius).
// Invert the CDF instead of clamping misses or consuming extra seed draws.
const spreadFalloff=1.9515250151659653
const spreadMass=-Math.expm1(-spreadFalloff)
// The softest swing still draws 22% of its distribution from the wide
// curve. Invert the mixture so paired forecasts match the actual sampler.
const softFalloff=spreadFalloff*4,softMass=-Math.expm1(-softFalloff)
function tightWeight(effort){return .78*clamp((1-effort)/(1-minEffort),0,1)}
function spreadMassAtSquared(t,tight){
 return (1-tight)*(-Math.expm1(-spreadFalloff*t)/spreadMass)+tight*(-Math.expm1(-softFalloff*t)/softMass)
}
function spreadRadiusAt(p,effort=1){
 if(effort===1||p===0||p===1)return min(1,sqrt(-Math.log1p(-p*spreadMass)/spreadFalloff))
 const tight=tightWeight(effort)
 let lo=0,hi=1
 for(let i=0;i<28;i++){
  const t=(lo+hi)*.5
  const mass=spreadMassAtSquared(t,tight)
  if(mass<p)lo=t
  else hi=t
 }
 return sqrt((lo+hi)*.5)
}
function sampleOffset(st){
 const a=nextRand()*TAU,r=spreadRadiusAt(nextRand(),st?.effort)
 return [r*cos(a),r*sin(a)]
}
function calcLanding(st){
 const [x,y]=sampleOffset(st)
 // Draw the ice path only for a real swing. Restoring the tee keeps it.
 return landing(st,x,y,null,arrivalHeading(st),st.slide?[nextRand(),nextRand()]:null)
}
// Opposite pairs keep these estimates centered. Equal-probability bands
// at full power give exactly 45% of the samples to the inner half at all three sizes.
function spreadSamples(n,effort=1){
 const points=[]
 for(let i=0;i<n/2;i++){
  const angle=i*PI*.618033988749895,r=spreadRadiusAt((2*i+1)/n,effort)
  const x=r*cos(angle),y=r*sin(angle)
  points.push([x,y],[-x,-y])
 }
 return points
}
const planningSamples=spreadSamples(40),dragSamples=spreadSamples(240),oddsSamples=spreadSamples(1440)
let oddsKey='',forecast=null,fullOdds=false
const powerFans=new Map()
function forecastSamples(st,quick){
 const full=quick?dragSamples:oddsSamples
 if(st.effort===1)return full
 let cached=powerFans.get(full.length)
 if(!cached||cached.effort!==st.effort){
  cached={effort:st.effort,points:spreadSamples(full.length,st.effort)}
  powerFans.set(full.length,cached)
 }
 return cached.points
}
function category(o){return o.gopher?'Gopher':o.putts?o.putts+' putt'+(o.putts==1?'':'s'):o.label=='Beyond'?'Out of bounds':o.label}
function readLanding(o){
 if(o.gopher)return 'Gopher'
 if(o.label==='Beyond')return 'OB'
 if(o.block>=0)return 'Obstacle'
 if(o.holed)return 'Hole out'
 if(o.putts===1)return '1 putt'
 if(o.putts===2)return '2 putts'
 if(o.putts===3)return '3 putts'
 return ({Water:'Water',Sand:'Bunker',Rough:'Rough',Fringe:'Fringe'})[o.label]||'Fairway'
}
const colors={'3 putts':'#ff8b9e',Gopher:'#efa455',OB:'#ff8589','Hole out':'#ffd45a',Obstacle:'#ffac75',Water:'#71cfff',Fairway:'#aade75','1 putt':'#97ffe2','2 putts':'#c0d973',Rough:'#85ba76',Bunker:'#ffe297',Fringe:'#b4d771'}
// Keep the reference forecast cached throughout a power drag. Only a
// changing direction needs a fresh, smaller sample during a drag.
function predict(st,cache,quick=down&&powerPointer===null){
 let key=[skyKind(),st.travel,st.pointAim,st.effort,st.pass,st.roll,st.recoil,st.safe,st.waterHop,st.peak,quick,st.club,layoutIndex(),pin.x,pin.y,P.ball.x,P.ball.y,st.goal.x,st.goal.y,st.radius,st.hops,st.skips,st.ignore,st.treePass,st.puttRadius,st.blood,st.bend.x,st.bend.y,st.bend.wx,st.bend.wy,st.a.x,st.a.y,holeRadius(),onePutt(),P.broken].join(',')
 if(key===oddsKey&&forecast)return forecast
 // Reuse the result already seen while hovering a card or going back
 // to a club. Keep live and preview ownership separate for Undo.
 if(cache?.has(key))return cache.get(key)
 if(!cache&&!quick&&previewOdds.has(key)){
  oddsKey=key;return forecast=previewOdds.get(key)
 }
 const indices=nearbyTrees(st)
 const samples=forecastSamples(st,quick),n=samples.length,bins={},targets=[],hits=new Uint16Array(trees.length)
 const risks=riskDial(),sectors=risks.count.length,stains=new Uint8Array(n)
 const dir=arrivalHeading(st),fixed=st.radius===0?firstLanding(st,0,0,indices,dir):null
 let gates=0,penalties=0,green=0,near=0,water=0,bypassed=0,bounced=0
 for(let i=0;i<n;i++){
 const [u,v]=samples[i]
 let o=fixed||firstLanding(st,u,v,indices,dir),name=readLanding(o)
 bins[name]=(bins[name]||0)+1
 if(o.rebound&&o.rebound.index!==o.block)hits[o.rebound.index]++
 if(o.block>=0||o.rebound){if(o.block>=0)hits[o.block]++;targets.push([u,v])}
 if(o.gate)gates++
 if(o.penalty)penalties++
 if(o.waterContact)water++
 if(o.bypassed?.length)bypassed++
 if(o.rebound)bounced++
 if(o.holed||o.putts>0)green++
 if(o.holed||o.putts===1)near++
 // The same first contact drives the ring, danger sectors and terrain list.
 const k=(round(atan2(v,u)*sectors/TAU)+sectors)%sectors
 risks.count[k]++
 const pigment=hazardCode(name)
 risks.parts[pigment][k]++
 stains[i]=pigment
 }
 let rows=Object.entries(bins).map(([s,k])=>[s,k/n*100]).sort((a,b)=>b[1]-a[1])
 let remain=100-rows.reduce((a,b)=>a+floor(b[1]),0)
 let order=rows.slice().sort((a,b)=>b[1]%1-a[1]%1)
 for(let row of order)row.push(floor(row[1])+Number(remain-->0))
 const data={gates:gates/n,rows,hits,targets,n,water:water/n,bypassed:bypassed/n,bounced:bounced/n,effort:st.effort,stains,dial:readRiskDial(risks),penalty:penalties/n,green:green/n,near:near/n}
 const bank=cache||(!quick?previewOdds:null)
 if(bank){
  if(bank.size>=24)bank.delete(bank.keys().next().value)
  bank.set(key,data)
 }
 if(cache)return data
 oddsKey=key
 return forecast=data
}
function landingLabel(name){
 if(name==='Hole out')return 'Cup'
 if(name.endsWith('putt')||name.endsWith('putts'))return name[0]+'-putt zone'
 return name
}
function percentText([name,raw,percent]){
 return landingLabel(name)+' '+(percent===0?'<1':percent===100&&raw<100?'>99':percent)+'%'
}
const outcomeInks={'3 putts':'#9a1739',Gopher:'#9c5621','2 putts':'#70821d',OB:'#be4038','Hole out':'#d38913',Obstacle:'#c05922',Water:'#1376af',Fairway:'#46812b','1 putt':'#067d74',Rough:'#43654a',Bunker:'#c28324',Fringe:'#678138'}
// Keep the forecast and rounding intact. Surface the leading outcomes
// and reserve room for a stroke risk even if it falls below the cutoff.
function shortOdds(data){
 // Pooled stroke risks replace their component lines so the same hazard
 // cannot be counted twice. Include very small penalty chances as <1%.
 const penalties=data.rows.filter(([s])=>s==='OB'||s==='Water')
 let rows=data.rows
 const pool=penalties.length>1&&data.rows.filter((r,i)=>!i||r[1]>=5||penalties.includes(r)).length>3
 if(pool){
  const sum=penalties.reduce((q,r)=>q+r[2],0),raw=penalties.reduce((q,r)=>q+r[1],0)
  rows=[...data.rows.filter(r=>!penalties.includes(r)),['Hazard',raw,sum]].sort((a,b)=>b[1]-a[1])
 }
 const critical=r=>['Water','OB','Hazard'].includes(r[0])
 const list=rows.filter((r,i)=>!i||r[1]>=5||critical(r)).slice(0,3)
 const risk=rows.find(critical)
 if(risk&&!list.some(critical)){
  if(list.length===3)list.pop()
  list.push(risk)
 }
 return list
}
// The course, route and mini-map always use sight(). The list alone
// reads the selected power. Never overwrite a full-strength preview
// while dragging the rail, or leak a new landing position to the map.
const selectedForecasts=new Map()
function powerReading(st,quick=false){
 if(st.effort===1)return predict(st,undefined,quick)
 return predict(st,selectedForecasts,quick)
}
function hazardInk(label){
 return hazardPigments[hazardCode(label)]?.ink||(label==='Hazard'?'#9d1833':null)
}
let oddsInkChange=null
function trackOdds(data){
 if(oddsInkChange?.data===data&&oddsInkChange.shot===P.fx)return
 const old=oddsInkChange?.shot===P.fx?oddsInkChange.data:null
 const shades={}
 for(const [key,p] of data.rows){
  const delta=p-(old?.rows.find(r=>r[0]===key)?.[1]||0)
  if(old&&abs(delta)>=3){
   const loss=hazardCode(key)||key==='Rough'||key==='3 putts'
   shades[key]=(delta>0)!==!!loss?'#247550':'#af4119'
  }
 }
 oddsInkChange={shot:P.fx,at:clock,shades,data}
}
function oddsAccent(name,x,y,w,h){
 const ink=oddsInkChange?.shades[name],t=clock-oddsInkChange?.at
 if(!ink||t<0||t>.56||reduceIdle.matches||down||padDirty)return
 c.save();c.globalAlpha*=.18*(1-easeBetween(t,0,.56))
 rect(x,y-h/2,w,h,grad(x,y,x+w,y,[ink+'00',ink]));c.restore()
}
function switchOdds(){fullOdds=!fullOdds}
function oddsPanel(adjusting=false){
 const st=stats(),x=W-249,y=adjusting?113:scorePanelEnd,w=232
 if(!st.travel){
  ledgerFrame(x,y,w,66,false,true)
  ledgerText('Raise the grip',x+116,y+23,18,rustInk,'center',1)
  ledgerText('Set power to see odds',x+116,y+44,15,fernInk)
  return
 }
 const data=powerReading(st,!!(down||padDirty||keyAim&&clock-keyAim.at<.14))
 trackOdds(data)
 const center=firstLanding(st)
 const cue=finishCue(st,center,data)
 // A warning goes beside the odds instead of following the mouse over
 // the course. Only first-contact zones appear on the expanded sheet.
 const warning=center.block>=0||center.penalty||center.waterSave||center.gopher||center.gate
 const detail=center.block>=0?'Blocked':cue.detail
 // Use the same aged-paper backing at rest and in the stripped-down
 // aiming view. The meter never moves when the forecast adds a row.
 const stamp=fullOdds&&data.gates>0
 const rows=fullOdds?data.rows:shortOdds(data)
 const count=rows.length+Number(stamp)
 const maxHeight=powerRect().y-11-y
 const footer=fullOdds&&maxHeight>=82+16*count?31:0
 const compact=maxHeight-footer<55+count*16
 const step=min(fullOdds?28:25,floor((maxHeight-footer-(compact?49:55))/max(1,count)))
 const h=(compact?49:55)+count*step+footer
 ledgerFrame(x,y,w,h,false,true)
 if(footer){
  const v=y+h-38
  insetRule(x+14,v,w-28,false)
  const text=warning?cue.name+'  ·  '+detail:st.effort===1?'First contact only':'First contact at this power'
  ledgerText(text,x+w/2,v+14,15,cue.tone==='red'?'#902414':warning?rustInk:fernInk,'center',0,800,w-32)
 }
 const hot=!adjusting&&hit(x,y,w,37)
 if(hot)rect(x+10,y+8,w-20,26,'#a9601917')
 ledgerText(st.effort===1?'Landing odds':'At this power',x+18,y+20,18,hot?fernInk:rustInk,'left',1,800,w-56)
 if(!adjusting){
  ledgerText(fullOdds?'−':'+',x+w-22,y+20,18,oakInk)
  zone(x,y,w,39,switchOdds,fullOdds?'Show key landing odds':'All odds at the chosen power, before bounces and roll')
  castReceipt(y+h+9)
 }
 insetRule(x+13,y+35,w-26,false)
 if(!fullOdds){
  for(const [i,[name,p,q]] of rows.entries()){
   const v=y+38+step*(i+.5)
   const risk=hazardInk(name)
   oddsAccent(name,x+9,v,w-18,step-1)
   ledgerText(name==='OB'?'Out of bounds':landingLabel(name),x+18,v,16,risk||oakInk,'left',0,risk&&p>=10?800:600,134)
   ledgerText((!q?'<1':q===100&&p<100?'>99':q)+'%',x+w-18,v,17,risk||fernInk,'right',0,800,58)
  }
  return
 }
 if(stamp){
  const b=y+(compact?36:38)+step*(data.rows.length+.5)
  wayIcon(6,x+22,b,step*.86)
  ledgerText('Gate chance',x+39,b,min(step-2,15),bookTeal,'left',0,700,125)
  ledgerText(oddsNumber(data.gates),x+w-15,b,min(step-1,16),fernInk,'right')
 }
 for(const [i,[s,p,q]] of data.rows.entries()){
  const col=hazardInk(s)||outcomeInks[s]||rustInk,b=y+(compact?36:38)+step*(i+.5),a=x+122
  oddsAccent(s,x+9,b,w-18,step-1)
  const size=min(15,step-1)
  dia(x+20,b,6,'#603718');dia(x+20,b,4.8,colors[s]||cream);dia(x+20,b,2.9,col)
  ledgerText(landingLabel(s),x+32,b,size,hazardInk(s)||oakInk,'left',0,700,85)
  box(a,b-3,44,8,'#fff4b5',2)
  box(a,b-4,44,8,'#88583152',2)
  box(a,b-4,max(2,44*p/100),8,col,2)
  if(p>9)ln(a+2,b-2,a+44*p/100-2,b-2,'#ffffff54',1)
  ledgerText((q===0?'<1':q===100&&p<100?'>99':q)+'%',x+w-15,b,size+1,hazardInk(s)||fernInk,'right',0,700,44)
 }
}
