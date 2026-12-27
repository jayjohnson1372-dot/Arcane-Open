// The burrow is part of a hole, not the ball owner. The resolved lie is
// computed here for the AI, previews and real shots before any animation.
// The visible mound is much smaller than the hidden detection area.
const gophersEnabled=true
const burrowRadius=20,returnYards=35
let burrows=[]
const burrowSites={2:[214,1],5:[239,-1],7:[179,1],9:[256,1],11:[218,-1],13:[235,-1],17:[200,1],
 19:[232,1],21:[215,-1],23:[266,1],25:[211,-1],27:[258,-1],29:[224,1],33:[195,1],36:[256,1]}
function placeBurrows(index){
 if(!gophersEnabled)return []
 const site=burrowSites[index+1]
 if(!site)return []
 if(map.burrows)return map.burrows
 const [yard,side]=site,angle=atan2(pin.y-tee.y,pin.x-tee.x)
 let target=null,best=Infinity
 for(let shift=-68;shift<=68;shift+=2)for(let turn=-38;turn<=38;turn+=2){
  const d=yard+shift,a=angle+turn*PI/180
  const q={x:tee.x+cos(a)*d,y:tee.y+sin(a)*d}
  const score=abs(shift)*.8+abs(turn-3*side)*2
  if(score>=best||lie(q)!=='Fairway'||dist(q,pin)<65)continue
  if(wildRoad[cellAt(q.x,q.y)]<16||trees.some(t=>dist(t,q)<t.r+17))continue
  const good=Array.from({length:16},(_,k)=>k*TAU/16).every(theta=>{
   for(let r of [0,returnYards/2,returnYards]){
    const p={x:q.x+cos(theta)*burrowRadius-r*cos(a),y:q.y+sin(theta)*burrowRadius-r*sin(a)}
    if(!['Fairway','Fringe','Rough'].includes(lie(p)))return false
   }
   return true
  })
  if(good){best=score;target=q}
 }
 return map.burrows=target?[target]:[]
}
function gopherLie(o){
 if(!gophersEnabled||!burrows.length||o.holed||o.penalty||o.waterSave||o.putts)return o
 const at=o.final
 const hole=burrows.find(p=>dist(p,at)<=burrowRadius+1e-8)
 if(!hole)return o
 const d=dist(at,tee)
 if(!d)return o
 const f=min(returnYards,d)/d
 const q={x:at.x+(tee.x-at.x)*f,y:at.y+(tee.y-at.y)*f}
 // Never invent a penalty or a putt on an unsampled sliver of terrain.
 for(let i=1;['Water','Beyond','Green'].includes(lie(q))&&i<=returnYards;i++){
  const k=f*(1-i/returnYards)
  q.x=at.x+(tee.x-at.x)*k;q.y=at.y+(tee.y-at.y)*k
 }
 // Keep the incoming arcs intact. Only the selected ball plays the cutaway.
 return {...o,gopher:{hole,at,q},q,final:q,block:-1,label:lie(q)}
}
// The walking sheet is arranged clockwise from facing the camera.
// Origins on the pose sheet are pinned between the soles at (144,272).
const walkCels=[0,2,3,5,6,8,9,11]
const wakingFrames=[[0,.56],[1,.22],[2,.15],[3,.12],[4,.23],[3,.083],[4,.13],[5,.17]]
// All twelve club drawings are in true right profile. Mirror the complete
// pose, including the iron, only once. The travel heading is independent.
const gopherWindup=[[13,.136],[7,.085],[8,.083],[9,.09],[10,.087],[11,.185],
 [12,.061],[9,.042],[8,.035],[7,.031]]
const gopherFinish=[[6,.043],[14,.047],[15,.062],[16,.071],[17,.216],[16,.086],[15,.061],[14,.046],[13,.055]]
const clubMark={x:138,y:-9}
const denWidth=14.3
function gopherScale(size){return size/384}
function burrowCel(i,x,y,size,side){
 const unit=gopherScale(size),d=320
 c.save();c.translate(x,y);c.scale(side*unit,unit)
 c.drawImage(assets[240],(i%6)*d,floor(i/6)*d,d,d,-144,-272,d,d)
 c.restore()
}
function gopherFacing(a,b,t){
 const delta=(b-a+12)%8-4
 return (round(a+delta*t)+8)%8
}
function burrowSprite(x,y,size){
 c.save();c.translate(x,y);c.imageSmoothingEnabled=true
 // Back the hollow with deep earth, even where the source has soft alpha.
 oval(0,size*.036,size*.40,size*.158,'#21120872')
 oval(0,0,size*.399,size*.125,'#190e0b')
 c.drawImage(assets[238],-size*.5,-size*.25,size,size*.5)
 c.restore()
}
function gopherStride(x,y,size,row,cycle){
 const i=round(8*cycle)%8
 c.drawImage(assets[239],192*walkCels[i],192*row,192,192,x-size/2,y-size*162/192,size,size)
}
// Front edge of the *painted* opening in its source coordinates. Keep the
// dirt and the two grass clumps in front right down to the last toe.
function denOpening(rest){
 const k=rest/1774
 c.beginPath()
 c.moveTo(-736*k,-2200*k);c.lineTo(-736*k,32*k)
 for(const [x,y] of [[-687,85],[-595,124],[-536,122],[-481,159],[-434,184],[-365,190],[-310,185],[-275,192],[-239,184],[-196,192],[-157,188],[-74,207],[-34,211],[0,216],[49,207],[83,207],[122,190],[188,187],[234,192],[296,186],[359,193],[400,185],[459,167],[506,140],[548,123],[603,108],[688,72],[736,25],[736,-2200]])
  c.lineTo(x*k,y*k)
 c.closePath();c.clip()
}
function drawBurrows(){
 if(journey?.mode==='gopher')return
 for(const p of burrows)burrowSprite(p.x,p.y,clamp(44/sx,denWidth,denWidth+3))
}
// Approach the near bank from the side. A straight line from the far side
// would send the animal walking over empty air before he turns to dive.
function homeTrail(start,hole){
 // Tangent plus arc in the bank's local ellipse. This also handles a
 // ball exactly behind the den without a corner or a walk through it.
 const rx=9.3,ry=4.2,x=(start.x-hole.x)/rx,y=(start.y-hole.y)/ry
 const side=x<0?-1:1,r=hypot(x,y),nodes=[{...start,d:0}]
 const add=(a)=>{
  const p={x:hole.x+side*rx*sin(a),y:hole.y+ry*cos(a)}
  const prev=nodes.at(-1),ds=dist(prev,p)
  if(ds<.001)return
  prev.row=(8-heading(p.x-prev.x,p.y-prev.y))%8
  nodes.push({...p,d:prev.d+ds,row:prev.row})
 }
 if(r>=1){
  const a=max(0,atan2(abs(x),y)-Math.acos(1/r))
  const n=ceil(a*18)
  for(let i=n;i>0;i--)add(a*i/n)
 }
 add(0)
 nodes[0].row??=4
 return nodes
}
function pivotTime(a,b){
 const n=abs(a-b)
 return max(.09,min(n,8-n)*.059)
}
function onHomeTrail(nodes,d){
 let i=1
 while(i<nodes.length&&nodes[i].d<d)i++
 if(i>=nodes.length)return nodes.at(-1)
 const a=nodes[i-1],b=nodes[i],f=(d-a.d)/(b.d-a.d)
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,row:a.row}
}
function gopherVisit(o){
 const {hole,at,q}=o.gopher
 const side=q.x<at.x?-1:1
 const top=min(hole.y,at.y,q.y),bottom=max(hole.y,at.y,q.y)
 const z=min(10,(H-180)/(bottom-top+20)),size=17.7*z
 const k=gopherScale(size)/z
 const stance={x:at.x-side*clubMark.x*k,y:at.y-clubMark.y*k}
 const length=dist(hole,stance),walk=clamp(length/15,.38,1.66)
 const row=(8-heading(stance.x-hole.x,stance.y-hole.y))%8
 const strikeRow=side===1?2:6
 const home=homeTrail(stance,hole)
 const pivot=pivotTime(strikeRow,home[0].row),settle=pivotTime(home.at(-1).row,4)
 // If the stance was right at the opening, bound to the bank in one hop.
 const jump=hypot((stance.x-hole.x)/9.3,(stance.y-hole.y)/4.2)<1&&home.at(-1).d>1
 const run=clamp(home.at(-1).d/17,jump?.4:.20,1.95),back=pivot+run+settle
 const wake=frameSpan(wakingFrames),depart=wake+.175
 const swing=depart+walk,hit=swing+frameSpan(gopherWindup),turn=hit+frameSpan(gopherFinish),hide=turn+back
 startScene('gopher',hide+1.01,{o,hole,at,q,stance,length,walk,home,back,run,jump,pivot,settle,row,side,strikeRow,wake,depart,swing,hit,turn,hide,size})
 const j=journey
 j.camera={x:(min(hole.x,q.x,stance.x)+max(hole.x,q.x,stance.x))/2,y:(top+bottom)/2,z}
 j.still=reduceIdle.matches
 if(j.still)j.len=1.15
 camGoal={...j.camera}
 if(staticCamera())cam={...j.camera}
 tone(242,.13,0,'triangle',.07,475);tone(482,.13,.13,'triangle',.04,672)
}
function stepBurrow(j){
 if(j.t>=j.hit&&!j.struck){
  // Guarantee a drawn contact on ordinary ticks. A deliberate skip
  // still advances directly to the result, even on a very slow display.
  if(!speedUp&&j.t-j.hit<.061)j.t=j.hit
  j.struck=true;tone(170,.115,0,'triangle',.13,72);tone(946,.14,0,'sine',.055,480)
 }
 if(j.t<j.len)return
 journey=null;speedUp=false
 beginResult(j.o)
}
function gopherBall(j){
 const t=clamp((j.t-j.hit)/.66,0,1),u=1-(1-t)**1.22
 return {x:j.at.x+(j.q.x-j.at.x)*u,y:j.at.y+(j.q.y-j.at.y)*u,height:7*4*t*(1-t)}
}
// Earth fragments use only local scene time, never the shot's RNG.
function dirtKick(x,y,t,size,amount){
 if(reduceIdle.matches||t<=0||t>.62)return
 c.save();c.translate(x,y);c.scale(size,size)
 for(let i=0;i<amount;i++){
  const k=(t-(i%4)*.023)/(.31+i%6*.044)
  if(k<0||k>1)continue
  c.save()
  const side=i%2?1:-1
  c.translate(side*(12+k*(17+(i*47)%55)),4-4*k*(1-k)*(11+i%7*5)+k*8)
  c.rotate(side*k*5);c.globalAlpha=1-k*k
  const r=1.8+i%4
  poly([-r,-r*.45,r*.3,-r,r,r*.23,0,r],i%4?'#914e26':'#89a331');brush(1,'#462317')
  ln(-r*.6,-r*.35,0,-r*.67,'#f2b568',1.2);c.restore()
 }
 c.restore()
}
// Hold the rear view on the bank, crouch, push off, roll forward and
// kick the hind feet together. Register the airborne drawings at the tail.
// This keeps its arc continuous when the feet go from below to above it.
const diveKeys=[[18,.085],[19,.096],[20,.117],[21,.077],[22,.083],[23,.082],[24,.102],[23,.072],[25,.30]]
const tailFromSoles=[21,20,20,40,42,68,84,77]
function diveDrawing(t){
 const frame=t>=.714?25:timedDrawing(diveKeys,t)
 const spring=easeBetween(t,.218,.471)
 const drop=easeBetween(t,.471,.957)
 const tail=24-76*spring+123*drop
 return {frame,depth:tail+tailFromSoles[frame-18],inside:t>=.436,shadow:1-spring,u:0}
}
function gopherFrame(j){
 const {t,depart,swing,hit,turn,hide,row,strikeRow}=j
 if(t<j.wake){
  const rise=easeBetween(t,.135,.625)
  return {frame:timedDrawing(wakingFrames,t),depth:145-107*rise-6*sin(PI*rise),inside:true,u:0}
 }
 if(t<depart){
  const v=easeBetween(t,j.wake,depart)
  return {row:gopherFacing(0,row,v),depth:38-47*v,inside:true,u:0}
 }
 if(t>=hide)return diveDrawing(t-hide)
 if(t>=swing&&t<turn)
  return {frame:t<hit?timedDrawing(gopherWindup,t-swing):timedDrawing(gopherFinish,t-hit),row:strikeRow,u:1,foot:j.stance}
 if(t<swing){
  const v=clamp((t-depart)/j.walk,0,1)
  const u=1-(1-v)**1.58
  const foot={x:j.hole.x+(j.stance.x-j.hole.x)*u,y:j.hole.y+(j.stance.y-j.hole.y)*u}
  const hop=clamp((t-depart)/min(j.walk,.50),0,1)
  const cycle=u*j.length/6.65
  return {row:gopherFacing(row,strikeRow,easeBetween(t,swing-min(j.walk*.68,pivotTime(row,strikeRow)),swing)),foot,u,cycle,
   depth:-9*(1-hop)-21*sin(PI*hop)-2.6*abs(sin(TAU*cycle))*hop}
 }
 // Pivot before moving and turn back to face the den after both feet land.
 const elapsed=t-turn,v=clamp((elapsed-j.pivot)/j.run,0,1)
 const u=v-.068*sin(TAU*v),d=u*j.home.at(-1).d,foot=onHomeTrail(j.home,d)
 const face=v===0?gopherFacing(strikeRow,foot.row,elapsed/j.pivot):
  v===1?gopherFacing(foot.row,4,clamp((elapsed-j.pivot-j.run)/j.settle,0,1)):foot.row
 const cycle=j.jump?v:d/6.65
 const depth=j.jump?-30*sin(PI*v):-2.6*abs(sin(TAU*cycle))*(1-easeBetween(v,.8,1))
 return {row:face,foot,u:1-u,cycle,depth}
}
function drawGopher(j){
 if(j.still)j={...j,t:j.hit+.86,turn:j.hit+1.1}
 const {t,hit,hide,at,side}=j
 const p=screenPos(j.hole),b=screenPos(at),size=j.size*sx/j.camera.z
 const pose=j.still?{frame:16,u:1,foot:j.stance}:gopherFrame(j)
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 const rest=clamp(44/sx,denWidth,denWidth+3)*sx
 burrowSprite(p.x,p.y,rest)
 dirtKick(p.x,p.y,t-.26,rest/144,15)
 const foot=pose.foot?screenPos(pose.foot):p,k=size/192
 c.save();c.translate(foot.x,foot.y)
 if(pose.inside)denOpening(rest)
 else if(pose.shadow!=null){
  if(pose.shadow>0)oval(0,45*k,36*k*pose.shadow,6*k*pose.shadow,'#23160165')
 }else oval(0,1,38*k,7*k,'#23160165')
 const base=(pose.depth||0)*k
 if(pose.frame!=null)burrowCel(pose.frame,0,base,size,pose.frame>=18?1:side)
 else gopherStride(0,base,size,pose.row,pose.cycle||0)
 c.restore()
 if(!j.still)dirtKick(p.x,p.y+rest*.093,t-hide-.63,rest/155,9)
 if(!j.still&&t>=hit&&t<hit+impactLength[1]){
  impactArt(1,b.x,b.y+2,size*.54,t-hit,{x:side,y:.42})
 }
 const ball=gopherBall(j),point=screenPos(ball)
 oval(point.x,point.y+3,6,2.4,'#1f30087a')
 if(ball.height>0){
  const tail=gopherBall({...j,t:max(hit,t-.042)})
  const start=screenPos(tail)
  ln(start.x,start.y-tail.height*sy,point.x,point.y-ball.height*sy,'#ffffdcad',2.3)
 }
 ballSprite({x:ball.x,y:ball.y-ball.height},clamp(6.6*sx/j.camera.z,3,7))
 if(!reduceIdle?.matches&&t>hit&&t<hit+.16){
  const u=(t-hit)/.16
  for(let i=0;i<8;i++){
   const a=i*TAU/8+.16,r=15+29*u
   ln(b.x+cos(a)*r*.65,b.y+sin(a)*r*.65,b.x+cos(a)*r,b.y+sin(a)*r,'#ffdd80',3*(1-u))
  }
  c.globalAlpha=1-u;star(b.x,b.y,12+15*u,'#fff199')
 }
 c.restore()
}
function gopherHud(){
 const j=journey,x=W/2
 if(!j.still&&j.t<j.hit)return
 const k=j.still?1:easeBetween(j.t-j.hit,0,.17)
 c.save();c.globalAlpha=k;c.translate(0,12*(1-k))
 ledgerFrame(x-195,H-110,390,61,false,true)
 ledgerText('Gopher   •   '+round(dist(j.at,j.q))+' yd back toward the tee',x,H-80,20,rustInk,'center',1,700,356)
 c.restore()
}
