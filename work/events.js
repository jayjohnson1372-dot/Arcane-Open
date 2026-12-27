// Short access walks use the dry ground grid. The middle of each journey
// follows the same surveyed path and bridge centers as the artwork.
let nav=null,navKey='',speedUp=false
const cell=4,cols=TW/cell,rows=TH/cell,nodes=cols*rows
function tileN(x,y){return clamp(round(x/cell),0,cols-1)+cols*clamp(round(y/cell),0,rows-1)}
function foot(i){return {x:i%cols*cell,y:floor(i/cols)*cell}}
// Rasterize the trunk, stone or wall at each sprite's feet. Keep a little
// clearance for the golfer, and allow a ball to rest closer than a walk node.
function walkObstacles(){
 let shapes=[]
 for(let [i,a] of trees.entries())if(!a.landscape&&!P.broken.includes(i))for(let b of a.segments||[a])shapes.push({x:b.x,y:b.y,r:(b.artR??b.r)+2})
 for(let [pic,u,s,w] of map.props){
  const {x,y}=map.point([u,s])
  shapes.push({x,y:y-w*.08,r:w*.25})
 }
 return shapes.concat(routeDecor)
}
function markWalkMask(objects){
 let blocked=new Uint8Array(nodes)
 for(let ob of objects){
 let a=max(0,floor((ob.x-ob.r)/cell)),b=min(cols-1,ceil((ob.x+ob.r)/cell))
 for(let y=max(0,floor((ob.y-ob.r)/cell));y<=min(rows-1,ceil((ob.y+ob.r)/cell));y++){
 for(let x=a;x<=b;x++){
 if((cell*x-ob.x)**2+(cell*y-ob.y)**2<=ob.r**2)blocked[x+cols*y]=1
 }}
 }
 return blocked
}
function wetGround(x,y){
 let n=ground(x,y)
 return n==5||n==6||inChasm(x,y)
}
function dryFoot(v,avoid){
 return !wetGround(v.x,v.y)&&!avoid.some(ob=>(v.x-ob.x)**2+(v.y-ob.y)**2<ob.r**2)
}
// Stand next to the ball, switching sides if a rock or bank blocks the stance.
function stancePoint(q,dir,avoid=walkObstacles()){
 let h=dir==3?1:-1,v=dir==0?1.4:dir==2?-1.8:.35
 for(let sign of [h,-h]){
  let p={x:q.x+sign*6,y:q.y+v}
  if(dryFoot(p,avoid))return p
 }
 for(let r of [6.5,9,12])for(let a of [1,-1,2,-2,3,-3,0,4]){
  let p={x:q.x+h*r*cos(a*PI/4),y:q.y+r*sin(a*PI/4)}
  if(dryFoot(p,avoid))return p
 }
 return q
}
// Keep a comfortable screen pace, even on the short holes with smaller
// yard-to-art scales. The same distance clock drives feet and camera.
function travelZoom(){return clamp(40/map.roadRadius,5,9)}
const travelRate=.85,walkScale=11.3,walkRamp=.23/travelRate
function walkSeconds(path,h){
 if(path.crossing)return 1.8
 const seconds=max(.9,.48+path.length/max(8,min(16,84/travelZoom())))/travelRate
 // Leave room for easing so the middle of a long path never outruns the boots.
 return max(seconds,walkRamp+path.length*walkScale/cruisingSpeed(h,walkHeight(99,h)))
}
function trail(origin,near=false){
 const key=[near,layoutIndex(),P.broken,origin.x,origin.y].join('|')
 if(navKey==key)return nav
 const parent=new Int32Array(nodes).fill(-2)
 const pathCost=new Float32Array(nodes),d=new Float64Array(nodes).fill(Infinity)
 const visited=new Uint8Array(nodes),queue=[],where=new Int32Array(nodes).fill(-1)
 const avoid=walkObstacles(),blocked=markWalkMask(avoid)
 let first=tileN(origin.x,origin.y),nearest=Infinity
 for(let i=0;i<nodes;i++){
 let p=foot(i),n=ground(p.x,p.y)
 if(outside(p.x,p.y)||n==5||n==6||inChasm(p.x,p.y))continue
 if(blocked[i])continue
 const edge=wildRoad[cellAt(p.x,p.y)],path=n===10||edge<=.25
 const shoulder=clamp(1+edge/map.roadRadius,0,1)
 let cost=near?1:path?.14+.43*shoulder**2:n===8||n===9?1.85:1
 if(!near&&!path&&(wetGround(p.x+cell,p.y)||wetGround(p.x-cell,p.y)||wetGround(p.x,p.y+cell)||wetGround(p.x,p.y-cell)))cost*=1.5
 if(blocked[i+1]||blocked[i-1]||blocked[i-cols]||blocked[i+cols])cost*=1.25
 pathCost[i]=cost
 let m=(origin.x-p.x)**2+(origin.y-p.y)**2
 if(m<nearest){nearest=m;first=i}
 }
 function swapAt(a,b){
 let q=queue[a];queue[a]=queue[b];queue[b]=q;where[q]=b;where[queue[a]]=a
 }
 function push(i){
 let a=where[i]
 if(a<0){where[i]=a=queue.length;queue.push(i)}
 while(a>0){let b=(a-1)>>1;if(d[queue[b]]<=d[i])break;swapAt(a,b);a=b}
 }
 function pop(){
 let i=queue[0],last=queue.pop()
 where[i]=-1
 if(!queue.length)return i
 queue[0]=last;where[last]=0
 let a=0
 while(true){
 let b=a*2+1
 if(b>=queue.length)break
 if(b+1<queue.length&&d[queue[b+1]]<d[queue[b]])b++
 if(d[queue[b]]>=d[queue[a]])break
 swapAt(a,b);a=b
 }
 return i
 }
 parent[first]=-1;d[first]=0;push(first)
 const dirs=[-cols,cols,-1,1,-cols+1,-cols-1,cols+1,cols-1]
 while(queue.length){
 let i=pop();visited[i]=1
 for(let step of dirs){
 let j=i+step
 if(!pathCost[j]||visited[j]||abs(j%cols-i%cols)>1)continue
 let diagonal=abs(step)!=1&&abs(step)!=cols
 if(diagonal){
 let side=j%cols-i%cols
 if(!pathCost[i+side]||!pathCost[j-side])continue
 }
 let midX=((j%cols)+(i%cols))*cell*.5,midY=(floor(i/cols)+floor(j/cols))*cell*.5
 const vx=(j%cols-i%cols)*.5,vy=(floor(j/cols)-floor(i/cols))*.5
 if(wetGround(midX,midY)||wetGround(midX-vx,midY-vy)||wetGround(midX+vx,midY+vy)||
    wetGround(midX-2*vx,midY-2*vy)||wetGround(midX+2*vx,midY+2*vy)||
    wetGround(midX-3*vx,midY-3*vy)||wetGround(midX+3*vx,midY+3*vy))continue
 let alt=d[i]+(pathCost[i]+pathCost[j])*(diagonal?.70710678:.5)
 if(alt>=d[j])continue
 d[j]=alt;parent[j]=i;push(j)
 }
 }
 navKey=key;return nav={parent,first,avoid}
}
function walkNode(t,q){
 let at=tileN(q.x,q.y)
 if(t.parent[at]>=-1)return at
 let best=t.first,d=1e9
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
 let k=at+i+j*cols
 if(t.parent[k]>=-1){let v=dist(q,foot(k));if(v<d){best=k;d=v}}
 }
 return best
}
// Only the committed resting spot can release spores. Crossing a cap,
// including while walking toward another lie, is harmless.
function sporeAt(q){
 return features.find(e=>e.type==='spore'&&dist(q,e)<=e.r)
}
function accessWalk(t,q){
 let j=walkNode(t,q),points=[]
 while(j!==t.first&&j>=0){points.push(foot(j));j=t.parent[j]}
 points.push(foot(t.first))
 return points.reverse()
}
function planWalk(p,q,group=false){
 // No forced detour for a short shot or for a golfer already beside the green.
 const near=dist(p,q)<=60||dist(p,pin)<=60
 const avoid=walkObstacles()
 const from=group&&dryFoot(p,avoid)?p:stancePoint(p,face(P.aim.x-p.x,P.aim.y-p.y),avoid)
 const to=lie(q)=='Green'||group&&dryFoot(q,avoid)?q:stancePoint(q,face(pin.x-q.x,pin.y-q.y),avoid)
 // Use the existing cut between dry stances for an isolated landing.
 // A grid search must never connect opposite banks through a thin gap.
 if(islandAt(p.x,p.y)!==islandAt(q.x,q.y)){
  return {route:[{...from,d:0},{...to,d:1}],length:1,crossing:true}
 }
 // The bridge deck is continuous dry ground, including at both banks.
 if(near){
  const d=dist(from,to),steps=ceil(d)
  let clear=true
  for(let i=0;i<=steps;i++){
   const a=i/(steps||1)
   if(!dryFoot({x:from.x+(to.x-from.x)*a,y:from.y+(to.y-from.y)*a},avoid)){clear=false;break}
  }
  if(clear)return {route:[{...from,d:0},{...to,d}],length:d}
 }
 const t=trail(from,near)
 let points=accessWalk(t,to)
 // Keep the final step on the near side of a stone or tree if the shot struck it.
 const safe=v=>dryFoot(v,t.avoid)
 // Center the through walk on the same curve used for the dirt tracks.
 // Leave the last few steps to the ball and any short direct walk alone.
 if(!near)for(let i=2;i<points.length-2;i++){
  const v=points[i]
  if(wildRoad[cellAt(v.x,v.y)]>0)continue
  let best=map.roadRadius**2,center=v
  for(const a of map.roads[0]){
   const d=(a.x-v.x)**2+(a.y-v.y)**2
   if(d<best){best=d;center=a}
  }
  if(center!==v&&safe(center)&&!outside(center.x,center.y))points[i]=center
 }
 // Join the first and last few yards to the planted pose without cutting a corner.
 function joinPose(atStart,pose){
  if(!safe(pose))return
  for(let k=min(points.length-2,2);k>=0;k--){
   let a=points[atStart?k:points.length-1-k],d=dist(pose,a)
   if(d>16)continue
   let ok=true
   for(let i=1;i<d;i++){
    if(!safe({x:a.x+(pose.x-a.x)*i/d,y:a.y+(pose.y-a.y)*i/d})){ok=false;break}
   }
   if(!ok)continue
   let join=[pose]
   if(d>9)join.push({x:(pose.x+a.x)*.5,y:(pose.y+a.y)*.5})
   if(atStart)points.splice(0,k,...join)
   else points.splice(points.length-k,k,...join.reverse())
   return
  }
 }
 joinPose(true,from);joinPose(false,to)
 // River Coil has no crossing between banks. Keep both feet on dry
 // ground and cut between stances if the walk grid cannot reach the lie.
 if(dist(points.at(-1),to)>12){
  return {route:[{...from,d:0},{...to,d:1}],length:1,crossing:true}
 }
 let route=[],length=0
 function add(v){
 if(route.length){let d=dist(route.at(-1),v);if(d<.16)return;length+=d}
 route.push({x:v.x,y:v.y,d:length})
 }
 // Round only safe corners. Keep the original waypoint along water edges.
 for(let i=0;i<points.length;i++){
 let v=points[i],prev=points[i-1],next=points[i+1]
 if(!prev||!next){add(v);continue}
 let a={x:v.x*.78+prev.x*.22,y:v.y*.78+prev.y*.22},b={x:v.x*.78+next.x*.22,y:v.y*.78+next.y*.22}
 if(safe(a)&&safe(b)&&safe({x:(a.x+b.x)/2,y:(a.y+b.y)/2})){add(a);add(b)}
 else add(v)
 }
 return {route,length}
}
function along(plan,d){
 let pts=plan.route
 if(plan.crossing)return d<.5?pts[0]:pts[1]
 for(let i=1;i<pts.length;i++)if(d<=pts[i].d||i==pts.length-1){
 let a=pts[i-1],b=pts[i],k=clamp((d-a.d)/(b.d-a.d||1),0,1)
 return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}
 }
 return pts[0]
}
// Travel is classified by the distance between lies, before adjusting
// for club reach or routing a walk around a pond.
const walkLimit=35
function addressFeet(ball,h,target,putting=false){
 const row=putting?puttingRow(ball,target):addressRow(target,ball)
 const pos=swingOrigin(h,row,screenPos(ball),heightOnCourse(h),putting?3:P.club)
 return {...worldPos(pos.x,pos.y),row}
}
function courseMove(i,h,body,from,to,start,end){
 const distance=yards(from,to)
 const kind=distance<.01?'still':distance<=walkLimit?'walk':'teleport'
 const path=kind==='walk'?planWalk(start,end,true):null
 const len=path?walkSeconds(path,h):kind==='still'?0:2.08
 return {i,h,body,kind,distance,start,end:kind==='still'?start:end,path,len}
}
function movePosition(m,time){
 const t=clamp(time/(m.len||1),0,1)
 if(m.kind!=='walk'){
  const arriving=m.kind==='teleport'&&t>.5
  const p=arriving?m.end:m.start
  return {...p,row:p.row??bearing(m.start,m.end),step:-1,opacity:1,t}
 }
 // Ease the first and last steps. Each character has an independent
 // stride and can be standing at their ball while the other arrives.
 const ramp=min(.26,walkRamp/m.len),q=min(t,1-t)
 const progress=(q<ramp?q*q/(2*ramp):q-ramp*.5)/(1-ramp)
 const d=(t<.5?progress:1-progress)*m.path.length
 const here=along(m.path,d),a=along(m.path,max(0,d-4)),b=along(m.path,d+5)
 // Distances are in scene pixels at the tracking camera's resting
 // scale. A zoom during a walk never advances the character's feet.
 const z=walkScale
 const height=walkHeight(99,m.h)
 const pace=walkPace(m.h,m.path.length*z/(m.len*(1-ramp)),height)
 // Keep the stride fixed even on short routes. The standing transition
 // absorbs the last partial step without stretching every preceding step.
 const step=t>=.97||m.path.crossing?-1:d*z
 return {...here,t,row:t>=.97?m.end.row:bearing(a,b),step,pace,
         opacity:m.path.crossing?clamp((abs(t-.5)-.14)*4.8,0,1):1}
}
function startScene(mode,len,props){
 journey={mode,len,t:0,...props};tipUntil=0;buttons=[]
}
function startTravel(mode,moves,props){
 startScene(mode,max(...moves.map(m=>m.len)),{moves,...props})
 if(moves.some(m=>m.kind==='teleport')){
  tone(392,.38,0,'sine',.045,784)
  tone(587,.44,.22,'sine',.037,1175)
 }
 followTravel(journey)
}
// Frame the moving golfers together. The long pan happens while the
// spell is between its two circles, never along an imaginary footpath.
function followTravel(j){
 if(stayAtLanding(j))return
 const spots=j.moves.map(m=>{
  const p=movePosition(m,j.t)
  if(m.kind!=='teleport')return p
  const f=j.atLie?1:easeBetween(p.t,.305,.592)
  return {x:m.start.x+(m.end.x-m.start.x)*f,y:m.start.y+(m.end.y-m.start.y)*f}
 })
 const xs=spots.map(p=>p.x),ys=spots.map(p=>p.y)
 const z=min(11.3,(W-190)/(max(...xs)-min(...xs)+1),(H-340)/(max(...ys)-min(...ys)+1))
 camGoal={x:(min(...xs)+max(...xs))/2,y:(min(...ys)+max(...ys))/2+37/z,z}
}
function beginResult(o){
 if(o.holed){reactToShot(o,true,()=>commitStroke(o));return}
 const p=P.ball,q=o.q,cap=!o.penalty&&sporeAt(q)
 if(sharedHole()){
  P.spores=!!cap
  commitStroke(o);return
 }
 if(assets.length&&dist(p,q)>.2){
  const h=o.golfer??heroId()
  const start=addressFeet(p,h,strikeTarget(stats(),p))
  const row=o.putts?puttingRow(q,puttTarget(q,o.putts)):addressRow(pin,q)
  const offset=swingOrigin(h,row,{x:0,y:0},walkHeight(99,h),o.putts?3:P.club)
  const end={x:q.x+offset.x/11.3,y:q.y+offset.y/11.3,row}
  const m=courseMove(S.turn,h,P,p,q,start,end)
  // If the tracking view has already arrived at the lie, play the arrival
  // half of the portal there. Never whip back across the course for a cutaway.
  const a=screenPos(p),b=screenPos(q)
  const tracked=m.kind==='teleport'&&!overview&&!o.penalty&&!reduceIdle?.matches&&
   hypot(b.x-W/2,b.y-H/2)<H*.31&&(hasReview()&&preferences.follow||hypot(a.x-b.x,a.y-b.y)>H*.45)
  if(tracked){
   startScene(m.kind,m.len,{moves:[m],o,cap,puff:-1,atLie:true,landingView:{...cam},width:W,height:H,t:m.len*.52})
   followTravel(journey)
  }else startTravel(m.kind,[m],{o,cap,puff:-1})
  return
 }
 P.spores=!!cap
 commitStroke(o)
}
function advanceScene(dt){
 const j=journey
 if(!j)return
 j.t+=dt*(speedUp?5:quickPlay()?(j.mode==='reaction'?2.25:1.7):1)
 if(j.mode==='gopher'){stepBurrow(j);return}
 if(j.mode==='reaction'){
  if(j.returnCamera&&!staticCamera()&&!isRival())
   camGoal=blendView(j.returnCamera,returnFrame(j.result),easeBetween(j.t,.015,.69))
  if(j.t>=j.len){journey=null;speedUp=false;j.done()}
  return
 }
 followTravel(j)
 for(const m of j.moves){
  if(m.kind==='teleport'&&!j.chimed&&j.t>=m.len*.63){
   j.chimed=true;tone(1175,.36,0,'sine',.034,784);tone(1568,.45,.08,'sine',.026)
  }
  if(m.kind!=='walk')continue
  const pose=movePosition(m,j.t),{step,pace}=pose
  const foot=max(0,floor(walkBeat(m.h,step,pace)*2))
  if(foot&&foot!==m.foot){leaveTrack(m,pose,foot);tone(96,.055,0,'triangle',.03,46)}
  m.foot=foot
 }
 if(j.t<j.len)return
 if(j.cap&&j.puff<0){
  discover('spore');j.puff=j.t;tone(175,.41,0,'sine',.05,580)
 }
 if(j.puff>=0&&j.t<j.puff+1.34)return
 journey=null;speedUp=false
 if(j.mode==='pair'){arriveAtBall();return}
 P.spores=!!j.cap;commitStroke(j.o)
}
function sceneCaption(){
 if(journey?.mode==='reaction')return journey.win?'In the cup':'In the water'
 return journey?.puff>=0?'Poisoned   −30% carry   •   +30% spread next shot':''
}

// Dissolve and re-form at the two registered foot positions. The spell
// is fully dark during the camera move, so no spark crosses the fairway.
function portal(m,at,p,h){
 const arriving=at.t>.5,u=arriving?1-at.t:at.t
 if(u>=.375)return
 const still=reduceIdle?.matches
 const power=easeBetween(u,0,.135)*(1-easeBetween(u,.278,.375))
 const lift=easeBetween(u,.136,.313),alpha=1-easeBetween(u,.166,.313)
 const color=m.i?'#ffad61':'#51fff3',shine=m.i?'#fff7bc':'#e5fffe'
 const angle=still?0:at.t*TAU*1.25,r=h*(.355+.235*power)
 c.save();c.translate(p.x,p.y)
 oval(0,1,h*.248,h*.056,'#101229'+(round(92*alpha)).toString(16).padStart(2,'0'))
 if(power>.001){
  c.save();c.globalAlpha*=power
  glow(0,-h*.38,h*.85,color+'65')
  c.save();c.scale(1,.34)
  ring(0,0,r,r,color,'#16334c9c',1.6)
  c.rotate(angle)
  for(let i=0;i<6;i++){
   c.rotate(TAU/6)
   c.beginPath();c.arc(0,0,r*.80,.12,.94);brush(2.6,shine)
   dia(r,0,h*.064,i%2?shine:'#ffdf7e')
  }
  c.restore()
  c.restore()
 }
 if(alpha>.001){
  c.save();c.globalAlpha*=alpha;c.translate(0,still?0:-h*.28*lift)
  const cast=arriving||still?0:easeBetween(u,0,.118)
  if(cast){
   linkStroke(m.h,m.i?2:6,-.8+.49*cast,0,0,h,1,1)
  }else restPose(m.h,at.row,0,0,h,clock)
  c.restore()
 }
 if(power>.001&&!still){
  c.save();c.globalAlpha*=power;c.lineCap='round'
  const v=easeBetween(u,.032,.34)
  const theta=angle+v*TAU
  for(let i=0;i<2;i++){
   const a=theta+i*PI
   const y=-h*(.09+v*1.1)
   c.beginPath()
   for(let j=0;j<=24;j++){
    const f=j/24,t=a-(1-f)*2.21
    c.lineTo(cos(t)*r*.96,y+(1-f)*h*.31+sin(t)*r*.21)
   }
   brush(4,color+'83');brush(1.4,shine)
   star(cos(a)*r*.96,y+sin(a)*r*.21,h*.088,shine)
  }
  for(let i=0;i<7;i++){
   const b=(i*.331+v*.61)%1,phi=angle+i*2.38
   star(r*cos(phi)*(1+.3*b),-h*b*1.46,1+2.15*sin(PI*b),i%3?shine:gold)
  }
  glow(0,-h*(.16+v*.9),h*.46,shine+'b8')
  c.restore()
 }
 c.restore()
}
function drawTravel(j){
 const group=j.moves.map(m=>({m,at:movePosition(m,j.t)}))
 if(sharedHole())for(const [i,body] of S.players.entries()){
  if(finishedHole(i)&&body.waitAt)group.push({m:{i,body,h:S.heroes[i]},at:{...body.waitAt,step:-1,opacity:1}})
 }
 for(const {m,at} of group.sort((a,b)=>a.at.y-b.at.y)){
  const p=screenPos(at),height=heightOnCourse(m.h)
  // Resolve the club's reach in the current camera. Feet now arrive
  // in the address position even after a drop or a change in zoom.
  if(j.o&&at.t>.58&&!sharedHole()&&m.kind!=='still'){
   const target=swingOrigin(m.h,m.end.row,screenPos(j.o.q),height,j.o.putts?3:P.club)
   const blend=m.kind==='teleport'?1:easeBetween(at.t,.58,.953)
   // Only ease the difference in the club offset as zoom changes. Easing
   // the entire distance a second time made the final steps run in place.
   const end=screenPos(m.end)
   p.x+=(target.x-end.x)*blend;p.y+=(target.y-end.y)*blend
  }
  if(m.kind==='teleport'){portal(m,at,p,height);continue}
  c.save();c.globalAlpha*=at.opacity
  const amount=easeBetween(at.t,0,.12)*(1-easeBetween(at.t,.83,.97))
  linkWalker(m.h,p.x,p.y,height,at.row,at.step,at.pace,amount)
  c.restore()
 }
}

function drawFeature(e){
 let j=journey,x=e.x,y=e.y
 let age=j?.moves&&j.cap===e&&j.puff>=0?j.t-j.puff:-1
 if(age>=0&&age<1.34){
  let f=min(7,floor(age*7.3))
  c.save();c.globalAlpha=clamp((1.34-age)*3.75,0,1)
  pix('cloud'+f,x,y,31,32,.51);c.restore()
  if(age>1.07)pix('poisonCap',x,y,16,16)
 }else{
  pix('poisonCap',x,y,16,16)
 }
}

// Reactions run once per actual swing, never for the samples in the odds panel.
// Capture the golfer and heading before a scramble can change the active side.
function reactToShot(o,win,done,putt=false){
 const who=o.golfer??heroId()
 if(putt||!assets.length||(!win&&o.label!=='Water')){done();return}
 const h=heightOnCourse(who),b=screenPos(P.ball)
 const feet=swingOrigin(who,strokeRow(stats()),b,h)
 const origin=worldPos(feet.x,feet.y)
 // When the shot has carried out of view, celebrate in the ribbon.
 // Stay with the pin or splash. Leave the overview intact.
 const remote=feet.x<-h*.35||feet.x>W+h*.35||feet.y<0||feet.y>H+h*.55
 scouting=false;speedUp=false
 startScene('reaction',win?(preferences.salute?.59:1.42):1.58,{who,win,origin,standing:h,done,remote,row:strokeRow(stats()),
  result:o,returnCamera:!win&&o.final?{...cam}:null})
 camGoal={...cam}
 if(win)chord([659,830,988])
 else tone(185,.22,0,'sine',.08,79)
}
function drawReaction(j){
 const {who,t,win,remote,standing:height}=j
 const p=screenPos(j.origin)
 if(win){
  const centre=remote?screenPos(pin):p
  celebrationMotes(who,t,centre.x,centre.y+(remote?height*.46:0),height)
 }
 if(remote&&(!j.returnCamera||j.t<.36||staticCamera()))return
 oval(p.x,p.y+1,height*.28,height*.064,'#12141e6b')
 if(win&&!reduceIdle?.matches)glow(p.x,p.y-height*.55,height*.87,'#fff19262')
 linkReaction(p.x,p.y,height,win,t,who)
}

// A small portrait in the result ribbon makes the expression legible
// even when the camera has pulled back for a long drive.
function reactionBanner(j,caption){
 const m=W*.5,y=H-105,x=m-122
 ledgerFrame(m-173,y-46,346,92,false,true)
 ledgerText(voices[j.who][j.win?0:2],m+39,y-18,17,rustInk,'center',1,700,192)
 ledgerText(caption,m+39,y+13,25,oakInk,'center',1,700,192)
 c.save()
 ring(x,y,61,61,'#271711','#784620',4)
 ring(x,y,57,57,'#f0bc67',grad(x,y-58,x,y+58,j.win?['#593410','#b68527']:['#122b2f','#29635c']),2.8)
 c.clip()
 linkReaction(x,y+42,86,j.win,j.t,j.who)
 c.restore()
}
