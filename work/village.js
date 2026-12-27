// The painted clearing, walking lanes and pointer bounds share one grid.
let bazaar=null,moveKeys=new Set()
const stands=[
 {id:0,door:[445,682],face:2,hit:[92,439,319,307]},
 {id:1,door:[457,341],face:3,hit:[58,10,391,346]},
 {id:2,door:[1083,337],face:5,hit:[1060,53,399,289]},
 {id:3,door:[761,633],face:4,hit:[647,314,245,242]},
 {id:4,door:[1064,680],face:5,hit:[1090,469,340,244]},
 {id:5,door:[620,351],face:5,hit:[539,3,451,282]}
]
const entrance=[743, 1032]
const roadPoints=[{"x":743,"y":1032},{"x":743,"y":960},{"x":743,"y":872},{"x":744,"y":797},{"x":747,"y":759},{"x":752,"y":713},{"x":756,"y":670},{"x":761,"y":633},{"x":607,"y":569},{"x":610,"y":510},{"x":586,"y":460},{"x":564,"y":418},{"x":532,"y":382},{"x":498,"y":356},{"x":457,"y":341},{"x":926,"y":570},{"x":921,"y":510},{"x":945,"y":460},{"x":971,"y":418},{"x":998,"y":390},{"x":1035,"y":360},{"x":1083,"y":337},{"x":596,"y":582},{"x":545,"y":613},{"x":499,"y":649},{"x":445,"y":682},{"x":923,"y":582},{"x":982,"y":617},{"x":1023,"y":650},{"x":1064,"y":680},{"x":761,"y":302}]
const roads=[[0,1,200],[1,2,200],[2,3,200],[3,4,200],[4,5,200],[5,6,200],[6,7,106],[7,8,106],[8,9,150],[9,10,150],[10,11,150],[11,12,150],[12,13,150],[13,14,150],[7,15,106],[15,16,150],[16,17,150],[17,18,150],[18,19,150],[19,20,150],[20,21,150],[8,22,150],[22,23,150],[23,24,150],[24,25,150],[15,26,150],[26,27,150],[27,28,150],[28,29,150],[12,30,106],[30,18,106]]
function atExit(){return bazaar.y>858&&abs(bazaar.x-768)<100}
const clearingVersion=7
function arriveMarket(coming=false){
 P.marketTab=-1;shopMessage='';moveKeys.clear();shelf=-1;trade=null;counterView=null
 const visit=P.visit?.glade===clearingVersion&&passable(P.visit.x,P.visit.y)?P.visit:null
 const start=visit||{x:744,y:797}
 bazaar={x:start.x,y:start.y,dir:visit?.dir??4,goal:null,step:-1,velocity:0,moved:0,route:[],since:clock}
 passage=null
 if(!P.paid){
  P.departing=false
  // Resume a walk that was actually headed to collect the payout. If the
  // player deliberately went somewhere else, honour their saved position.
  if(!visit||coming||visit.collecting){
   const [x,y]=stands[0].door
   if(reduceIdle.matches||quickPlay()){
    Object.assign(bazaar,{x,y,dir:stands[0].face})
    saleVisit(0);settleAtDesk()
   }else{
    if(!visit||coming)Object.assign(bazaar,{x:545,y:613,dir:1})
    beginPassage(W*.36,H*.67)
    walkToMarket(x,y,0);bazaar.intro=true
   }
  }
 }else if(P.departing)departMarket()
}
function settleAtDesk(){
 if(P.paid)return
 payMarshal()
 const b=bazaar
 b.paidAt=clock
 P.visit={x:b.x,y:b.y,dir:b.dir,glade:clearingVersion}
}
function marshalReceipt(v,b){
 const age=clock-(b.paidAt??-10),sum=marshalTotal()
 if(P.paid&&age>=3.2)return
 const x=v.x+269*v.r,y=v.y+435*v.r
 c.save()
 if(P.paid)c.globalAlpha=1-easeBetween(age,2.65,3.2)
 gladePanel(x-120,y-23,240,46,true)
 icon('coin',x-92,y,26)
 brassType(P.paid?'Marshal paid  +'+sum+'g':'Collect  '+sum+' gold',x+15,y,19,186)
 c.restore()
 if(!P.paid)zone(x-120,y-23,240,46,()=>goStand(stands[0]))
 if(!P.paid||reduceIdle.matches||!sum||age>1.25)return
 for(let i=0;i<5;i++){
  const t=(age-i*.095)/.83
  if(t<=0||t>=1)continue
  const f=t*t*(3-2*t)
  icon('coin',x+(W-202-x)*f,y+(41-y)*f-95*sin(PI*f),21+6*sin(PI*f))
 }
}
function departMarket(){
 if(screen!=='reward'||P.marketTab>=0||bazaar.crossing==='out')return
 if(treePending()){visit(5);return}
 if(!P.paid){goStand(stands[0]);return}
 moveKeys.clear();walkToMarket(...entrance)
 bazaar.crossing='out';P.departing=true;checkpoint()
}
function marketNear(b=bazaar){
 return stands.find(o=>(o.id!==4||campGuest())&&hypot(o.door[0]-b.x,o.door[1]-b.y)<(o.id===1?37:52))
}
function gladeView(){
 const r=min(W/1496,H/952),x=(W-r*1536)/2
 const room=H-r*1024,y=max(0,room*.48)
 return {r,x,y,padX:max(0,ceil(x/r)+1),padY:max(0,ceil(max(y,room-y)/r)+1)}
}
function visit(i){
 if(!stands[i]||bazaar.crossing||i===4&&!campGuest())return
 const v=gladeView(),door=stands[i].door
 if(screen==='reward'&&P.marketTab<0&&bazaar)beginPassage(v.x+door[0]*v.r,v.y+door[1]*v.r)
 bazaar.intro=false;buttons=[]
 bazaar.velocity=0;bazaar.dir=stands[i].face
 P.visit={x:bazaar.x,y:bazaar.y,dir:bazaar.dir,glade:clearingVersion}
 P.marketTab=i;bazaar.goal=null;bazaar.route=[];bazaar.step=-1;moveKeys.clear();shopMessage=''
 shelf=-1;trade=null;shopSince=clock
 saleVisit(i)
 if(i===0)settleAtDesk()
 if(i==1)enterShop()
 if(i===3)resetWish()
 if(i===5){planTree();resetTree()}
 tone(532);checkpoint()
}
function leaveStall(){
 if(P.marketTab===5&&treePending()){shopNote('Choose a card to finish your deal.');return}
 if(P.marketTab==1&&trade){trade=null;return}
 const sealed=P.marketTab===5&&woodFinish?.deal===P.sale.wood&&P.sale.wood.done
 if(P.marketTab===5)resetTree()
 const v=gladeView()
 // When a deal is signed, open the return iris on the same rune. This
 // transient cue never runs on inspection of an old receipt or a restore.
 if(sealed){
  bazaar.sealedAt=clock
  beginPassage(v.x+v.r*(oakBox.x+oakBox.w*960/1796),v.y+v.r*(oakBox.y+oakBox.h*471/876))
 }else beginPassage(v.x+bazaar.x*v.r,v.y+bazaar.y*v.r)
 buttons=[]
 bazaar.dir=(stands[P.marketTab]?.face+4)%8||0
 P.visit={x:bazaar.x,y:bazaar.y,dir:bazaar.dir,glade:clearingVersion}
 P.marketTab=-1;moveKeys.clear();counterView=null;shelf=-1;shopMessage='';checkpoint()
}
function snapRoad(x,y){
 let best
 for(let [i,j,width] of roads){
 let a=roadPoints[i],b=roadPoints[j],dx=b.x-a.x,dy=b.y-a.y
 let t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1)
 let u=a.x+dx*t,v=a.y+dy*t,d=hypot(u-x,v-y)
 if(!best||d<best.d)best={i,j,x:u,y:v,d,width}
 }
 return best
}
function passable(x,y){let a=snapRoad(x,y);return a.d<=a.width*.49}
function walkToMarket(x,y,id){
 let b=bazaar
 if(b.crossing)return
 b.intro=false
 if(P.visit?.collecting)delete P.visit.collecting
 let start=snapRoad(b.x,b.y),end=snapRoad(x,y)
 if(id==null&&end.d<end.width*.42){end.x=x;end.y=y}
 let points=[...roadPoints,start,end],from=points.length-2,to=from+1
 let edges=[...roads,[from,start.i],[from,start.j],[to,end.i],[to,end.j]]
 if(start.i==end.i&&start.j==end.j)edges.push([from,to])
 let cost=points.map(()=>Infinity),prev=[],used=[]
 cost[from]=0
 for(let k=0;k<points.length;k++){
 let n=-1
 for(let j=0;j<points.length;j++)if(!used[j]&&(n==-1||cost[j]<cost[n]))n=j
 if(n<0||n==to)break
 used[n]=true
 for(let [i,j] of edges){
 if(i!=n&&j!=n)continue
 let next=i==n?j:i,d=cost[n]+dist(points[n],points[next])
 if(d<cost[next]){cost[next]=d;prev[next]=n}
 }
 }
 b.route=[]
 for(let i=to;i!=null;i=prev[i]){
 let p=points[i]
 if(!b.route.length||dist(p,b.route.at(-1))>.05)b.route.push({x:p.x,y:p.y})
 }
 softenRoad(b)
 b.goal={x:end.x,y:end.y,id};b.remaining=b.route.reduce((n,p,i,l)=>n+dist(p,l[i+1]||b),0)
}
function moveOnRoad(b,dx,dy,travel,step){
 let length=hypot(dx,dy),x=b.x+dx*travel/length,y=b.y+dy*travel/length,a=snapRoad(x,y)
 // Slide around bends and up stairs instead of sticking on a collision box.
 let limit=a.width*.42
 if(a.d>limit){x=a.x+(x-a.x)*limit/a.d;y=a.y+(y-a.y)*limit/a.d}
 if(hypot(x-b.x,y-b.y)<.08)return false
 step(x,y);return true
}
function quickVisit(id){
 if(!stands[id]||screen!=='reward'||P.marketTab>=0||!bazaar||P.departing)return
 if(id===4&&!campGuest())return
 const o=stands[id],[x,y]=o.door
 Object.assign(bazaar,{x,y,dir:o.face,queued:null,crossing:null})
 P.visit={x,y,glade:clearingVersion};visit(id)
}
function goStand(o){
 if(bazaar.goal?.id===o.id)return quickVisit(o.id)
 if(o.id===4&&!campGuest())return
 if(hypot(bazaar.x-o.door[0],bazaar.y-o.door[1])<3){visit(o.id);return}
 walkToMarket(...o.door,o.id)
}
// Plain gold and score labels also cover a piece of the painted map.
// Test the same rectangles for keyboard hover, clicks and touch.
function gladeLabelHit(){
 if(hit(W-234,15,143,53))return true
 if(P.contract!=null)return false
 const age=clock-bazaar.since
 if(P.bountyResult&&hit(W-358,82,336,40))return true
 if(!advancing()&&age>=(quickPlay()?1.7:3.64))return false
 return hit(22,15,365,74)||(P.offer?.pick!=null&&age<3.4&&hit(22,97,365,42))
}
function marketClick(){
 if(gladeLabelHit())return
 const v=gladeView(),x=(mx-v.x)/v.r,y=(my-v.y)/v.r
 if(P.marketTab<0)walkToMarket(x,y)
}
function marketMotion(dt){
 let b=bazaar
 const speed=villageSpeed(117)
 let travel=0
 const held=(a,t)=>Number(moveKeys.has(a)||moveKeys.has(t))
 let dx=held('d','arrowright')-held('a','arrowleft'),dy=held('s','arrowdown')-held('w','arrowup')
 dx+=padWalk.x;dy+=padWalk.y
 if(!b.crossing&&(dx||dy)){b.goal=null;b.route=[];b.intro=false;if(P.visit?.collecting)delete P.visit.collecting}
 const target=b.goal?min(1,.38+max(0,b.remaining||0)/68):min(1,hypot(dx,dy))
 b.velocity=target?(b.velocity||0)+(target-(b.velocity||0))*(1-Math.exp(-dt*24)):0
 travel=dt*speed*b.velocity
 function step(tx,ty){
 let dx=tx-b.x,dy=ty-b.y,n=hypot(dx,dy)
 if(n<.01)return
 if(b.step<0)b.moved=0
 b.stillSince=null;b.x=tx;b.y=ty;b.dir=heading(dx,dy,b.dir);b.moved+=n;travel-=n;if(b.goal)b.remaining-=n;b.step=b.moved;P.visit={x:tx,y:ty,dir:b.dir,glade:clearingVersion}
 if(b.intro)P.visit.collecting=true
 }
 if(b.goal){
 while(b.route.length&&travel>.01){
 let a=b.route.at(-1),dx=a.x-b.x,dy=a.y-b.y,n=hypot(dx,dy)
 if(n<=travel){b.route.pop();step(a.x,a.y)}
 else{step(b.x+travel*dx/n,b.y+travel*dy/n);break}
 }
 if(!b.route.length){
 let g=b.goal,intro=b.intro;b.goal=null;b.step=-1;b.velocity=0;b.intro=false
 if(b.crossing==='out'){
  const next=nextTee()
  travelTo(layoutIndex(next),()=>{P.departing=false;bazaar=null;nextHole()},'',next.hole,next.hole!==S.hole);return
 }
 if(g.id!=null&&marketNear()?.id==g.id){
  b.dir=stands[g.id].face
  if(intro&&g.id===0){saleVisit(0);settleAtDesk();checkpoint()}
  else visit(g.id)
 }
 else checkpoint()
 }
 return
 }
 if((dx||dy)&&moveOnRoad(b,dx,dy,travel,step))return
 if(b.step>=0)checkpoint()
 b.step=-1
}
// Keep feet inside the painted lane even when a click cuts a corner.
// The walker still takes the full route around the fountain.
function openLane(a,b){
 const steps=ceil(dist(a,b)/11)
 for(let i=1;i<steps;i++){
  const t=i/steps,p=snapRoad(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)
  if(p.d>p.width*.34)return false
 }
 return true
}
function softenRoad(b){
 const path=b.route.slice().reverse(),stops=[{x:b.x,y:b.y}]
 for(let i=0;i<path.length;){
  const at=stops.at(-1)
  let j=path.length-1
  while(j>i&&!openLane(at,path[j]))j--
  if(dist(at,path[j])>.1)stops.push(path[j])
  i=j+1
 }
 b.route=[]
 const mix=(a,d,u)=>({x:a.x+(d.x-a.x)*u,y:a.y+(d.y-a.y)*u})
 for(let i=1;i<stops.length-1;i++){
  const l=stops[i-1],m=stops[i],r=stops[i+1]
  const from=mix(m,l,min(.34,21/dist(l,m))),to=mix(m,r,min(.34,21/dist(m,r)))
  for(let j=0;j<=4;j++){
   const u=j*.25,p=mix(mix(from,m,u),mix(m,to,u),u)
   b.route.push(passable(p.x,p.y)?p:m)
  }
 }
 if(stops.length>1)b.route.push(stops.at(-1))
 b.route.reverse()
}
function stopWalk(){
 if(!bazaar||bazaar.crossing)return
 const moving=bazaar.goal||bazaar.step>=0||bazaar.intro
 bazaar.goal=null;bazaar.route=[];bazaar.intro=false;bazaar.velocity=0;bazaar.step=-1
 if(moving){
  P.visit={x:bazaar.x,y:bazaar.y,dir:bazaar.dir,glade:clearingVersion}
  checkpoint()
 }
}
function pathLantern(x,y,chosen){
 const t=reduceIdle.matches?0:clock*4.3,a=1+.08*sin(t)
 c.save();c.translate(x,y)
 const main=chosen?'#fff5a6':'#fff0c1'
 glow(0,-4,38*a,chosen?'#ffbe3290':'#ffe07979')
 ring(0,0,21*a,8*a,'#663417',null,5)
 ring(0,0,21*a,8*a,main,null,2.5)
 c.translate(0,-18-3*sin(t))
 poly([-10,-9,0,-4,10,-9,0,4],main);brush(2,'#6b381a')
 c.restore()
}
function traceSteps(b){
 let a=b,carry=12
 const t=reduceIdle.matches?0:clock
 c.save()
 for(let i=b.route.length-1;i>=0;i--){
  const p=b.route[i],length=dist(a,p)
  for(;carry<length;carry+=19){
   const x=a.x+(p.x-a.x)*carry/length,y=a.y+(p.y-a.y)*carry/length
   const f=.5+.5*cos(t*5-dist(p,b.goal)*.038+(carry-length)*.038)
   oval(x,y+1,3.7,3.2,'#80391190')
   oval(x,y,2.8+f,2.6+f,f>.72?'#fffad6':'#fff1a7')
  }
  carry-=length;a=p
 }
 c.restore()
}
let passage=null
function beginPassage(x,y){
 passage=null
 if(!assets.length||reduceIdle.matches||travel||canvas.width*canvas.height>8500000)return
 const duration=quickPlay()?.14:.39
 const width=min(1440,canvas.width),height=round(width*canvas.height/canvas.width)
 const before=make(width,height,()=>{c.imageSmoothingEnabled=true;c.drawImage(canvas,0,0,width,height)})
 passage={before,start:clock,x:x??W/2,y:y??H/2,duration,shown:0}
}
function paintPassage(){
 if(!passage)return
 const {before,start,x,y,duration}=passage
 const t=clamp((clock-start)/duration,0,1)
 if(t>=1||reduceIdle.matches||screen!=='reward'){passage=null;return}
 const reveal=easeBetween(t,0,1),r=max(hypot(x,y),hypot(x,H-y),hypot(W-x,y),hypot(W-x,H-y))
 c.save()
 c.imageSmoothingEnabled=true
 // Input uses the radius last painted. A click in the covered region
 // skips the transition without activating an unseen purchase.
 passage.shown=r*reveal
 c.beginPath();c.rect(0,0,W,H);c.moveTo(x+r*reveal,y);c.arc(x,y,r*reveal,0,TAU)
 c.clip('evenodd')
 const k=preferences.follow?1+.29*easeBetween(t,0,.9):1
 c.drawImage(before,x*(1-k),y*(1-k),W*k,H*k)
 c.globalAlpha=.20*sin(t*PI)
 const tint=c.createRadialGradient(x,y,r*reveal,x,y,r*reveal+118)
 tint.addColorStop(0,'#ffdb75');tint.addColorStop(1,'#ffdb7500')
 rect(0,0,W,H,tint)
 c.globalAlpha=.89*sin(t*PI)
 ring(x,y,r*reveal+1,r*reveal+1,'#ffe8a3',null,3)
 c.restore()
}

function gladeShadow(x,y,w,h,color='#16290994'){
 c.save();c.translate(x,y);c.scale(w,h)
 c.fillStyle=pineRadial(0,0,1,[color,color.slice(0,7)+'63',color.slice(0,7)+'00'])
 c.fillRect(-1,-1,2,2);c.restore()
}
function woodlandShade(x,y,w,h,tint,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h)
 rect(-1,-1,2,2,pineRadial(0,0,1,[tint,tint.slice(0,7)+'00']))
 c.restore()
}
let villageFountain
function drawFountain(x,y,width,portrait=false){
 const t=reduceIdle?.matches?0:clock
 c.save();c.translate(x,y);c.scale(width/627,width/627)
 gladeShadow(0,220,354,91,portrait?'#773e185d':'#20190cba')
 if(!villageFountain)villageFountain=make(627,615,()=>{
  c.drawImage(assets[369],627,639,627,615,0,0,627,615)
  c.globalCompositeOperation='source-atop'
  rect(0,0,627,615,grad(0,0,0,615,['#ffbe3326','#af752118','#4a321938','#31251191']))
  rect(0,0,627,615,grad(0,0,627,95,['#ffbd4e15','#80561c04','#3a2a1936']))
 })
 c.drawImage(villageFountain,-313.5,-301.5)
 if(t)for(const side of [-1,1]){
  const a=side<0?-105:100
  c.lineCap='round'
  for(let j=0;j<12;j++){
   const u=(t*1.63+j*.382)%1,b=a+cos(j*4)*8
   c.globalAlpha=.84*sin(PI*u)
   ln(b,-73+u*125,b,-60+u*125,'#efffff',4)
   dot(a+sin(j*3)*u*48,62-89*u*(1-u),'#e4ffff',3.7)
  }
  const u=(t*1.14+(side+1)*.33)%1
  c.globalAlpha=sin(u*PI)*.85
  ring(a,64,18+u*44,4+u*12,'#cdffff',null,2.7)
 }
 c.restore()
}
// Paint at the original scale. Only the outer canopy continues into the
// gutters on wide screens. Doorways and road geometry stay in art space.
function fairGround(v){
 const im=assets[spriteBook.fair],{padX:p,padY:q}=v
 rect(-p,-q,1536+2*p,1024+2*q,'#183d2d')
 // The axis perpendicular to a seam must keep its original direction.
 if(p){
  c.save();c.scale(-1,1)
  c.drawImage(im,0,0,44,1024,-1,0,p+1,1024)
  c.drawImage(im,1492,0,44,1024,-1536-p,0,p+1,1024)
  c.restore()
 }
 if(q){
  c.save();c.scale(1,-1)
  c.drawImage(im,0,0,1536,42,0,-1,1536,q+1)
  c.drawImage(im,0,982,1536,42,0,-1024-q,1536,q+1)
  c.restore()
 }
 c.drawImage(im,0,0,1536,1024)
 if(p>0){
  const tint=['#071d25e6','#0c271e55','#16312a00']
  rect(-p-2,-q,p+105,1024+2*q,grad(-p,0,100,0,tint))
  rect(1433,-q,p+115,1024+2*q,grad(1536+p,0,1433,0,tint))
 }
}
// The marshal checks the score and looks back up from his ledger.
const marshalActs=[[0,.84],[1,.16],[2,.23],[3,.12],[4,.15],[3,.19],[4,.18],[2,.37],[1,.14],[0,.4],[5,1.06],[0,1.55]]
// Keep his ledger and the line of his coat fixed on the counter.
const marshalCels=[[255,471],[766,471],[1277,471],[256,989],[769,989],[1280,989]]
function hostTime(id,age){
 const b=bazaar
 b.cues??={}
 const target=stands[id]
 const [a,z,w,h]=target.hit
 const v=gladeView()
 const greet=screen==='reward'&&P.marketTab<0&&
  (b.goal?.id===id||marketNear()?.id===id||hit(v.x+a*v.r,v.y+z*v.r,w*v.r,h*v.r))
 const mark=b.cues[id]??={at:id===2?-.2:0,watch:false}
 if(greet&&!mark.watch&&age-mark.at>2.6)mark.at=age
 mark.watch=greet
 return age-mark.at
}
// The exterior shares the hour and direction of the light in the clearing.
// The full-size indoor cels are independent of these small exterior prints.
const lamplitFrames=new Map()
let lampHour=-1
function lamplit(im,key,x,y,w,h,dx,dy,dw,dh){
 const hour=clearingHour()
 if(hour!==lampHour){lamplitFrames.clear();lampHour=hour}
 let frame=lamplitFrames.get(key)
 if(!frame){
  const {night,gold}=clearingLight(),width=min(436,w),height=round(h*width/w)
  frame=make(width,height,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(im,x,y,w,h,0,0,width,height)
   c.globalCompositeOperation='source-atop'
   c.globalAlpha=.23+.71*night
   rect(0,0,width,height,grad(0,0,width*.38,height,['#4d34753e','#69355c29','#110d4966']))
   c.globalAlpha=gold
   rect(0,0,width,height,grad(width*.14,0,width*.39,height*.79,['#ffb7315b','#ff9c2311','#ffae2600']))
  })
  lamplitFrames.set(key,frame)
 }
 c.drawImage(frame,dx,dy,dw,dh)
}
function drawMarshal(x,base,w,t,attending=false){
 const im=assets[spriteBook.marshal]
 const j=reduceIdle?.matches?0:timedDrawing(marshalActs,t+(attending?.59:0))
 const [cx,baseY]=marshalCels[j],k=w/476
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(attending)c.drawImage(modelInk('marshal'+j,im,cx-240,baseY-464,480,464,'lamp').cel,x-240*k,base-464*k,480*k,464*k)
 else lamplit(im,'desk'+j,cx-240,baseY-464,480,464,x-240*k,base-464*k,480*k,464*k)
 c.restore()
}
// The original twelve beats share a ground line with twenty-four
// painted transitions. Wind up slowly, get through contact quickly,
// then let the weight settle before anyone gets back to their feet.
const tavernCels=[
 [0,.46],[18,.152],[1,.134],[2,.12],[3,.091],[24,.079],[12,.119],
 [19,.105],[30,.057],[13,.05],[4,.091],[5,.068],[31,.072],
 [25,.062],[20,.066],[26,.077],[32,.096],[14,.148],
 [15,.166],[27,.079],[33,.055],[34,.061],[16,.052],[28,.044],[21,.058],
 [35,.059],[7,.096],[6,.066],[8,.181],[22,.134],[9,.126],
 [17,.079],[29,.113],[23,.094],[10,.22],[11,.238],[0,.36]
]
const scufflePeriod=frameSpan(tavernCels)
const scuffleDrawings=(()=>{
 const offsets=[
  // Centre on the midpoint of the boots that stay planted through contact.
  // The stand and fall have a common scale; don't fit each silhouette to
  // its box, which would enlarge the shorter ducking poses.
  [0,0,2,2,6,6,-5,-5,-3,-1,0,-1],
  [0,2,4,2,-7,-6], [3,6,-2,-6,-4,-10], [3,8,7,6,-9,-7],[-6,7,1,-2,-7,-7]
 ]
 const soles=[
  [242,242,242,241,241,241,244,244,244,244,244,243],
  [315,315,315,315,324,322],[316,316,316,318,318,319],[320,320,319,320,321,321],[318,318,321,321,321,320]
 ]
 return Array.from({length:36},(_,i)=>{
  const page=i<12?0:1+floor((i-12)/6),id=[spriteBook.scuffle,496,498,502,504][page]
  const f=page?i%6:i,w=page?768:512,cols=page?2:3
  const top=page?[0,341,683][floor(f/2)]:floor(f/3)*256
  const height=page?(floor(f/2)===1?342:341):256
  const scale=page?.70:.956
  return {id,x:f%cols*w,y:top,w,h:height,offset:(w*.5+offsets[page][f])*scale,foot:soles[page][f]*scale,scale}
 })
})()
const scuffleBeats=(()=>{
 let at=0
 return tavernCels.flatMap(([i,len])=>{
  const beat={4:'left',34:'right',7:'ground'}[i],time=at
  at+=len
  return beat?[{time,beat}]:[]
 })
})()
let heardBrawl=null
function scuffleSound(t,outside){
 if(!bazaar||screen!=='reward'||P.marketTab!==(outside?-1:2)||reduceIdle.matches||passage){heardBrawl=null;return}
 const last=heardBrawl
 heardBrawl={at:t,outside,b:bazaar}
 if(!last||last.b!==bazaar||last.outside!==outside||t<=last.at||t-last.at>.17)return
 const gain=outside?.28*clamp((480-hypot(bazaar.x-1316,bazaar.y-450))/350,0,1):.25
 if(gain<=0)return
 for(const {time,beat} of scuffleBeats){
  if(floor((last.at-time)/scufflePeriod)===floor((t-time)/scufflePeriod))continue
  const side=outside?.56:-.31
  if(beat==='ground')fieldSound('land',gain*.62,.73,side)
  else{
   fieldSound('land',gain,beat==='left'?1.24:1.12,side)
   fieldSound('paper',gain*.74,1.32,side)
  }
 }
}
function tavernBrawl(x,ground,w,t,outside=false){
 const f=reduceIdle.matches?0:timedDrawing(tavernCels,t)
 const a=scuffleDrawings[f]
 scuffleSound(t,outside)
 c.save();c.translate(x,ground);c.scale(w/512,w/512)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
 for(const side of [-1,0,1])gladeShadow(side*152,side?-6:-19,112,20,'#421a0c88')
 const src=[a.x,a.y,a.w,a.h],target=[-a.offset,-a.foot,a.w*a.scale,a.h*a.scale]
 if(outside)lamplit(assets[a.id],'ale'+f,...src,...target)
 else c.drawImage(modelInk('brawl'+f,assets[a.id],...src,'brawl').cel,...target)
 c.restore()
}
function counterCrop(){
 if(!marshalCounter){
  const v=gladeView(),a=gladePlate.width/W,b=gladePlate.height/H
  const w=290*v.r*a,h=209*v.r*b
  const width=ceil(w),height=ceil(h)
  marshalCounter=make(width,height,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(gladePlate,(v.x+132*v.r)*a,(v.y+538*v.r)*b,w,h,0,0,width,height)
  })
 }
 return marshalCounter
}
function counterEdge(){
 // The marshal stays behind the counter. Use only the little crop in
 // front of him, never a full second copy of the Glade.
 const points=[[139,625],[189,602],[237,621],[250,603],[319,603],[328,620],[344,620],[378,556],[397,547],[388,586],[367,614],[410,619],[411,733],[136,733]]
 c.save();c.beginPath()
 for(const [a,b] of points)c.lineTo(a,b)
 c.closePath();c.clip()
 c.drawImage(counterCrop(),132,538,290,209)
 c.restore()
}
// A loop of glints runs along the painted fountain jets and spills into
// the basin. The crest, lip and foot are registered to art 396.
let sprayReel
function fountainReel(){
 return gladeReel(216,170,6,4,i=>{
   c.lineCap='round'
   c.translate(108,-309)
   const phase=i/24
   for(const d of [-1,1]){
    for(let k=0;k<3;k++){
     const f=(phase+.3333*k+.14*d+1)%1
     const jet=u=>[d*(6+54*u),391-7*u-183*u*(1-u)]
     c.globalAlpha=.93*sin(PI*f)
     ln(...jet(f),...jet(f+.061),'#f5ffff',3)
     const w=(f+.21)%1
     const pour=u=>[d*(23+18*(1-(1-u)**2)),378+56*u*u]
     c.globalAlpha=.84*sin(PI*w)
     ln(...pour(w),...pour(w+.078),'#f5ffff',2.6)
    }
    const p=(phase+(d+1)*.165)%1
    c.globalAlpha=sin(PI*p)*.75
    ring(d*42,446,10+16*p,3+5*p,'#efffff',null,1.8)
    for(let j=0;j<3;j++){
     const f=(phase*2+j*.36+.5*d+1)%1
     c.globalAlpha=.8*sin(PI*f)
     oval(d*(38+f*(7+6*j)),443-f*(1-f)*(47+14*j),1.7,2.7,'#edffff')
    }
    c.globalAlpha=.78*sin(PI*p)
    oval(d*(62+31*p),378+36*p-94*p*(1-p),2.4,3.5,'#edffff')
   }
 })
}
// The stream glints stay inside channels of visible water, clear of
// the bridge, reeds, boulders and foreground bushes.
const brookRuns=[
 [120,194,861],[284,355,881],[358,453,891],[449,551,880],[918,993,898],
 [999,1114,911],[1106,1192,892],[1173,1282,862],[1264,1364,855]
]
function fairWater(t){
 if(!t)return
 sprayReel??=fountainReel()
 const i=floor(t*23)%24
 c.save();c.lineCap='round'
 c.drawImage(sprayReel[i],659,309)
 for(let j=0;j<brookRuns.length*2;j++){
  const [a,b,y]=brookRuns[j%brookRuns.length],f=(t*(.32+.023*(j%4))+.382*j)%1
  const x=a+(b-a-25)*f,h=y+5*sin(6*f+1.7*j)+(j>=brookRuns.length?5:-4)
  c.globalAlpha=sin(PI*f)**2*.54
  ln(x,h,x+17,h-1.5,'#c8fffd',1.9)
  ln(x+19,h-1.5,x+23,h-2,'#fffbda',1.7)
 }
 c.restore()
}
function fairEmbers(t){
 c.save()
 const flicker=.41*sin(9.7*t)+.32*cos(5.2*t)+.26*sin(15.1*t)
 c.globalAlpha=.48+.4*clearingLight().night
 for(const [x,y,size] of [[201,228,77],[1073,172,77],[1221,554,126]]){
  c.globalCompositeOperation='screen'
  glow(x,y,size*(1+.13*flicker),'#ff9b2d54')
  glow(x,y,size*.46,'#ffcd5365')
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 for(let i=0;i<3;i++){
  const w=[18,12,9][i],h=[49,27,35][i]+(i?7:12)*sin(6*t+i*2.4)
  const x=[1220,1209,1232][i],y=596
  c.beginPath();c.moveTo(x,y)
  c.bezierCurveTo(x-w,y-2,x-w,y-h*.4,x-5+8*flicker,y-h)
  c.bezierCurveTo(x-w*.3,y-h*.46,x+w*1.4,y-h*.58,x+w*.65,y-9)
  c.quadraticCurveTo(x+6,y,x,y);c.closePath()
  c.fillStyle=grad(x,y-h,x,y,['#ff7c13','#ffda25','#fff7b5']);c.fill()
 }
 for(let i=0;i<21;i++){
  const f=(t*(.62+.21*sin(i*2))+.3819*i)%1
  c.globalAlpha=sin(PI*f)
  const x=1222+19*sin(i*47.3+f*3)+sin(i*13+f*7)*24*f,y=566-f*(89+32*cos(i*7))
  glow(x,y,10,'#ff6d1b92')
  dia(x,y,i%2?2:3,i%3?'#fff19c':'#ff9445')
 }
 c.restore()
}
let gladePlate=null,marshalCounter=null,gladeKey=''
function prepareClearing(v){
 const key=[W,H,canvas.width,canvas.height,clearingHour()].join('/')
 const w=canvas.width,h=round(w*canvas.height/canvas.width)
 if(!gladePlate||key!==gladeKey){
  gladePlate=make(w,h,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.scale(w/W,h/H);c.translate(v.x,v.y);c.scale(v.r,v.r)
   fairGround(v);rootShelf();pennantGround();wornRoads();clearingAir(v)
  },gladePlate)
  gladeKey=key;marshalCounter=null
 }
}
function gladeFloor(v){
 prepareClearing(v)
 drawGladePlate()
}
// Reuse the painted counter in front of the marshal.
function drawGladePlate(){
 c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(gladePlate,0,0)
 c.restore()
}
function gladeArt(){
 const v=gladeView(),t=reduceIdle?.matches?0:clock
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
 gladeFloor(v)
 canopyFlecks(t);gladeGrass(t)
 const age=t?max(0,t-bazaar.since):0
 const [x0,y0,sw,sh]=stands[5].hit
 const woodOver=screen==='reward'&&P.marketTab<0&&hit(v.x+x0*v.r,v.y+y0*v.r,sw*v.r,sh*v.r)
 treeArt(!P.sale.wood.done,woodOver||bazaar.goal?.id===5||marketNear()?.id===5)
 gladeBreeze(t)
 villageLife(t,age)
 drawMarshal(266,628,174,hostTime(0,age))
 counterEdge()
 if(P.marketTab!==2)tavernBrawl(1316,450,218,age,true)
 fairWater(t);fairEmbers(t)
 const guest=campGuest()
 if(guest){
  const [x,y,w,h]=stands[4].hit
  const over=P.marketTab<0&&hit(v.x+x*v.r,v.y+y*v.r,w*v.r,h*v.r)
  campSeat(guest,t,over||bazaar.goal?.id===4||marketNear()?.id===4)
 }
 // Firelit dust stays away from the near edge of the paths.
 if(t)for(let i=0;i<36;i++){
  const f=(t*(.078+.041*sin(i))+.382*i)%1,x=140+((337*i)%1250)+35*sin(4*f+i),y=210+(249*i)%552-81*f
  c.globalAlpha=sin(f*PI)*(.42+sin(2*t+i)*.23)
  pollen(x,y)
 }
 c.restore()
}

function shopScenery(dt){
 if(P.marketTab===1){if(screen!=='reward')merchantTable(false);return}
 if(!bazaar)arriveMarket()
 const v=gladeView(),b=bazaar
 c.save();c.translate(v.x,v.y);c.scale(v.r,v.r)
 gladeArt()
 if(b.goal&&!b.crossing&&!b.intro){
  traceSteps(b)
  if(b.goal.id==null)pathLantern(b.goal.x,b.goal.y,true)
 }
 c.save()
 if(b.crossing)c.globalAlpha=clamp((1018-b.y)/54,0,1)
 lightOnCourse(()=>gladeGolfer(b,117))
 c.restore()
 c.restore()
 if(P.marketTab>=0||screen!='reward')rect(0,0,W,H,'#070c1ab8')
}
function gladePanel(x,y,w,h,lit=false){
 box(x-2,y-1,w+4,h+5,'#1b100cc9',10)
 box(x,y,w,h,lit?'#ffefa2':'#d19a47',8)
 box(x+2,y+2,w-4,h-4,grad(0,y,0,y+h,lit?['#864418','#4a2311']:['#815029','#562d18','#381e14','#512a11']),7)
 rect(x+9,y+3,w-18,1,'#ffe9ac89')
 for(let j=0;j<9;j++){
  const u=x+8+((j*73)%(w*.67)),v=y+6+(j*19)%(h-11)
  ln(u,v,u+w*.24,v+.2,j%2?'#2c140a55':'#f5af561f',1)
 }
 for(const a of [x+8,x+w-8])for(const b of [y+8,y+h-8]){
  oval(a,b,2.6,2.6,'#291509');oval(a,b-1,1.8,1.8,'#e0a553')
 }
}
function standDetail(id){
 const sale=P.sale
 if(id===0)return P.paid?'Review your round':'Collect '+marshalTotal()+' gold'
 if(id===1){
  const stock=displays().flat().filter(([d,j])=>!soldOffer(d,j))
  if(!stock.length)return 'Sold out'
  const price=min(...stock.map(([d,j])=>shelfItems(d)[j].price))
  return stock.length+(stock.length===1?' item':' items')+'  ·  from '+price+'g'
 }
 if(id===2)return P.contract!=null?contractAt(P.contract)[0]:sale.bounties?.length?'Wagers from '+min(...sale.bounties.map(id=>wagerStake(id)))+'g':'No wagers available'
 if(id===5)return sale.wood.done?'Deal sealed':sale.wood.offers.length+' offers   ·   from '+min(...sale.wood.offers.map(a=>a.price))+'g'
 if(id===3)return sale.fountainUsed?'Wish granted':'Remove a card   •   '+wishPrice+'g'
 return S.challenge?'Challenge accepted':'Challenge '+golfers[campGuest()][0]
}
function marketWalk(){
 const v=gladeView(),near=marketNear(),b=bazaar
 const next=advancing()?followingNine():null,top=15
 const resultLine=next!=null?'Made the cut   •   '+courseName():(P.holed?result(P.strokes-par):'Picked up')+'   •   '+course[0]
 const age=clock-b.since
 const report=next!=null?1:1-easeBetween(age,quickPlay()?1.5:3.25,quickPlay()?1.7:3.64)
 if(report>0&&P.contract==null){
 c.save();c.globalAlpha=report
 if(!reduceIdle.matches)c.translate(0,-24*(1-report))
 gladePanel(22,top,365,74)
 brassType(resultLine,204,top+23,22,330)
 ledgerText(next!=null?courses[next]+' next   •   '+cutLabel(next):strokeCount(P.strokes)+'    •    Total '+signed(P.score),204,top+51,16,'#ffe5a4','center',0,700,332)
 if(P.offer?.pick!=null&&clock-b.since<3.4){
  gladePanel(22,top+82,365,42)
  ledgerText(spells[P.offer.pick][0]+' added to your deck',205,top+103,17,'#fff1ba','center',0,800,340)
 }
 c.restore()
 }
 marshalReceipt(v,b)
 if(P.contract!=null)wagerSlip(22,top,365,true)
 else if(P.bountyResult){
  gladePanel(W-358,top+67,336,40)
  ledgerText(P.bountyResult,W-190,top+87,16,'#ffe9ab','center',0,700,310)
 }
 gladePanel(W-234,top,143,53);icon('coin',W-202,top+26,34)
 brassType(P.gold,W-143,top+26,23,70)
 ico('deck',W-78,top,()=>openMenu('deck'),'Deck & equipment',53)
 let active=null
 // HUD first. Its hit targets can overlap the roofs in a narrow viewport.
 const hud=buttons.slice()
 const stationHit=()=>!hud.some(overButton)&&!gladeLabelHit()
 for(const o of stands){
  if(o.id===4&&!campGuest())continue
  const [u,s,w,h]=o.hit
  const go=()=>goStand(o)
  const over=zone(v.x+u*v.r,v.y+s*v.r,w*v.r,h*v.r,go,'',stationHit)
  const brawl=o.id===2&&zone(v.x+1171*v.r,v.y+342*v.r,242*v.r,124*v.r,go,'',stationHit)
  const hot=over||brawl
  if(hot)active=o
  if(hot||near===o||b.goal?.id===o.id){
   const tx=v.x+o.door[0]*v.r,ty=v.y+o.door[1]*v.r
   if(near!==o)pathLantern(tx,ty,b.goal?.id===o.id)
  }
 }
 const leaving=b.crossing==='out',bridge=atExit()
 const lit=active||(!b.intro&&stands[b.goal?.id])
 if(!leaving&&lit)answerStand(v,lit.id,b.goal?.id===lit.id)
 const focus=active||stands[b.goal?.id]||near
 const message=leaving?'Heading to the tee…':focus?((b.goal?.id===focus.id?'On the way':padUsing?'A':active?focus.id+1:'E')+'   •   '+standDetail(focus.id)):
  bridge?'E   •   Cross the bridge':padUsing?'Left stick to walk    •    A to enter    •    Y to leave':'Click to visit    •    WASD to walk    •    E to enter'
 rect(0,H-113,W,113,grad(0,H-113,0,H,['#08191500','#071b20b0']))
 const width=min(402,52+message.length*8.2)
 box(24,H-68,width,43,'#121d21c9',7)
 ledgerText(message,24+width/2,H-47,16,'#fff3c9','center',0,700,width-25)
 if(focus||bridge)zone(24,H-68,width,43,()=>focus?goStand(focus):departMarket())
 if(leaving){buttons=[];return}
 zone(v.x+684*v.r,v.y+845*v.r,168*v.r,171*v.r,departMarket,'Cross the bridge')
 btn(W-491,H-80,205,53,'Next hole map',scoutTee,false,18,'M')
 btn(W-267,H-85,242,61,!P.paid?'Visit marshal':S.mode==3?'Pass to Player '+(2-S.turn):next!=null?'To '+courses[next]:S.challenge?'Play rival':'Next hole',departMarket,true,22)
}
