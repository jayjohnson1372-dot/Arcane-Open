// Response to a solid surface. Reflect the incoming tangent in the local
// normal, losing more normal speed to branches than to a stone face.
// Never consult a random stream. Rebounds have a second true collision
// sweep, including the boundary, water and other obstacles.
function reboundFrom(ob,arc,t,p,st){
 const hard=materialOf(ob)==='stone'
 const a=pointOnArc(arc,max(0,t-.018)),len=dist(a,p)
 if(!(len>.00001)||ob.segments||!['stone','tree','tower','log'].includes(ob.kind))return null
 const x=(p.x-a.x)/len,y=(p.y-a.y)/len,r=dist(p,ob)
 let nx=r?(p.x-ob.x)/r:-x,ny=r?(p.y-ob.y)/r:-y
 let dot=x*nx+y*ny
 // A collision from above can occur on the far side of a canopy.
 if(dot>=-.03){nx=-x;ny=-y;dot=-1}
 // A high catch in foliage absorbs more energy than a trunk. A
 // glancing brush keeps more of the tangential velocity than a head-on hit.
 const leaf=!hard&&ob.kind==='tree'&&p.height>max(2,(ob.height||9)*.36)
 const normal=hard?.82:leaf?.32:.52,tangent=hard?.90:leaf?.51:.62
 const dx=x*tangent-nx*dot*(tangent+normal),dy=y*tangent-ny*dot*(tangent+normal)
 const velocity=arc.phase==='roll'?.22*sqrt(max(.02,1-t)):arc.phase==='hop'?.38:clamp((st.travel+18)/202,.22,1)
 const d=(hard?(linksGround?.id===2&&linksGround.tier===2?16:14):9)*velocity*(st.recoil??1)
 const tip={x:p.x+dx*d,y:p.y+dy*d}
 return {x:tip.x,y:tip.y,height:max(0,p.height),apex:clamp(d*(hard?.14:.086),.18,2.1)}
}
function frozenHere(x,y){
 const a=iceLane
 if(!a||abs(x-a.x)>a.w||abs(y-a.y)>a.h)return false
 return ((x-a.x)/a.w)**2+((y-a.y)/a.h)**2<=1
}
let iceLane=null
const slideDrag=.43
function prepareIce(){
 iceLane=null
 if(!map.winter||map.custom)return
 // Place a small, completely visible patch of glaze within the authored
 // short grass. It never replaces a lake, hidden rough, bunker or fringe.
 const d=dist(tee,pin)
 const dx=(pin.x-tee.x)/d,dy=(pin.y-tee.y)/d
 for(const f of [.58,.4,.67,.32,.75]){
  for(let u=0;u<13;u++){
   const off=(u%2?1:-1)*ceil(u/2)*10
   const x=tee.x+d*f*dx+dy*off,y=tee.y+d*f*dy-dx*off
   if(ground(x,y)!==1||trees.some(ob=>dist(ob,{x,y})<ob.r+19))continue
   const w=11+(layoutIndex()%3)*2,h=9+(layoutIndex()%4)
   let ok=true
   for(let i=0;i<16;i++){
    const a=TAU*i/16
    if(ground(x+cos(a)*(w+2),y+sin(a)*(h+2))!==1)ok=false
   }
   if(ok){iceLane={x,y,w,h};return}
  }
 }
}
function paintIce(){
 if(!iceLane)return
 const {x,y,w,h}=iceLane
 c.save();c.translate(x,y);c.scale(w,h)
 ring(0,0,1,1,'#315274bc',grad(-.1,-1,.33,1,['#a6edffea','#5596cef2','#a0e0ffe9']),.109)
 c.clip()
 for(let i=0;i<12;i++){
  const a=(i*5%12)*.224-1.3
  poly([-1,a,1,a-.76,1,a-.66,-1,a+.13],i%3?'#cbfaff42':'#f5ffff76')
 }
 ln(-.96,.09,-.47,.18,'#235891',.036)
 ln(-.47,.18,-.21,-.17,'#235891',.036)
 ln(-.48,.15,-.2,.25,'#e5ffff',.055)
 ln(.51,.91,.43,.41,'#1c6aac',.038);ln(.42,.44,.69,.22,'#d2fcff',.05)
 ring(0,0,.94,.92,'#d5effdbb',null,.052)
 for(let i=0;i<6;i++)star(.77*cos(i*2),.64*sin(i*2),i%2?.061:.093,'#ffffff')
 c.restore()
}
function runDragLimit(){return iceLane?slideDrag:linksGround?.id===5?greenDrag*.81:greenDrag}
function surfaceGrip(x,y,wet=wetTurf()){
 const id=ground(x,y)
 if(iceLane&&id===1&&frozenHere(x,y))return slideDrag
 if((id===0||id===7)&&map.winter)return (linksGround?.id===6?4.68:4.12)*wet
 if(id===10)return 1
 return turfDrag[id]*wet*turfFactor(x,y,id)
}
// Ground contact and the two smaller bounces take part of the existing
// run budget, never extra yards. Bound the first touch by the next lie.
function bounceProfile(arc){
 const p=arc.track[0],id=ground(p.x,p.y)
 const snow=map.winter&&(id===0||id===7)
 const ratio=(snow?.085:id===0||id===7?.16:id===2?.21:id===4?.23:frozenHere(p.x,p.y)?.12:.33)/(wetTurf()*turfFactor(p.x,p.y,id))
 arc.restitution=ratio/.33
 arc.skipDistance=min(arc.D*arc.end,ratio*(arc.runBudget??arc.D))
 return arc.skipDistance
}
function firstReboundTime(arc){
 if(arc.slide||arc.phase!=='roll')return 0
 return min(arc.seconds*.53,arc.restitution!=null?bounceWindow(arc):min(.218,arc.seconds*.39))
}
function bounceWindow(arc){
 if(arc.firstTouch!=null)return arc.firstTouch
 const d=arc.skipDistance||0
 if(d<=.001||!arc.motion)return 0
 let lo=0,hi=arc.seconds
 for(let i=0;i<12;i++){
  const t=(lo+hi)*.5
  if(dist(rollPosition(arc,t),arc.track[0])<d)lo=t
  else hi=t
 }
 return arc.firstTouch=hi
}
