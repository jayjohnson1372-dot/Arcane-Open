// Wind belongs to the hole. A separate deterministic stream leaves the
// card order and the random samples used to hit the ball untouched.
const windBands=[[.40,0,6],[.70,7,11],[.90,12,15],[1,16,20]]
function windSpeed(roll,pick){
 const [,low,high]=windBands.find(([limit])=>roll<limit)||windBands[3]
 return low+min(high-low,floor(pick*(high-low+1)))
}
function windFor(seed,index){
 let x=seed^Math.imul(index+57,0x9e3779b9)
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 const random=rng(x^(x>>>16))
 const mph=windSpeed(random(),random())
 return {index,mph,angle:TAU*random()}
}
function loadWind(index){
 S.weatherSeed??=S.seed>>>0
 if(S.wind?.index!==index||!Number.isFinite(S.wind.angle)||!Number.isInteger(S.wind.mph)){
  S.wind=circuitWeather(S,index)
 }
}
function windBearing(wind){
 return ['E','SE','S','SW','W','NW','N','NE'][(round(wind.angle*8/TAU)%8+8)%8]
}
// A high, long carry spends more time in the wind. Only airborne
// distance counts. The terminal velocity sets the heading of a bounce.
function windYards(mph,carry,peak){
 if(!mph||carry<=0||peak<=0)return 0
 return .84*mph*(carry/215)**.92*sqrt(peak/37)
}
function windLabel(wind){
 return wind.mph?'Wind toward '+windBearing(wind)+'   •   '+wind.mph+' mph':'Calm   •   0 mph'
}
function shotWind(){
 const w=S?.wind
 return w&&heldHex(nightwing)?{...w,mph:w.mph+20}:w
}
function windDial(rival=false,flyover=false,joined=false){
 const active=!travel&&(flight?.st||(!rival&&linksGround&&stats()))
 const wind=localAir(active,shotWind())
 if(!wind)return
 const w=flyover||rival?199:232,x=W-w-17,y=flyover?16:rival?104:137,h=joined?71:rival?63:73
 c.save()
 if(!joined)ledgerFrame(x,y,w,h,false,true)
 const tone=wind.mph>=16?'#a9311b':wind.mph>=12?'#98440d':'#00585d'
 const center=x+(joined?44:38)
 c.save();c.translate(center,y+31.5)
 ring(0,1,27.3,27.3,'#38201c','#9c4f1c',2)
 ring(0,0,25.9,25.9,'#ffdc76','#113546',2.1)
 ring(0,0,19,19,'#518080','#155460',1.2)
 for(let n=0;n<16;n++){
  const a=n*TAU/16,r=n%4?21:18.4
  ln(r*cos(a),r*sin(a),23*cos(a),23*sin(a),n%4?'#b6e3d5':'#ffdc78',n%4?1.05:2.25)
 }
 if(wind.mph){
  c.rotate(wind.angle)
  c.lineJoin='round'
  poly([-17,-6,-11,0,-17,6,6,2,6,-2],'#ff9a4b');brush(1,'#122438')
  poly([19,0,-4,-10,-1,0,-4,10],'#183340');brush(2,'#091a24')
  poly([19,0,-4,-10,-1,0,-4,10],'#fff9c9')
  poly([19,0,-1,0,-4,10],'#63e6e0')
  ring(-2,0,3.5,3.5,'#672d17','#ffcb59',1.1)
 }else{
  ring(0,0,5,5,'#fff5b1','#eea037',2)
 }
 c.restore()
 const mid=joined?x+126:x+128,note=active&&courseRibbon(active)
 ledgerText(wind.mph?'Wind to '+windBearing(wind):'Calm',mid,y+(note?15:19),15,rustInk,'center',1,700,109)
 ledgerText(wind.mph+' mph',mid,y+(note?35:42),22,tone,'center',1,700,105)
 if(note)ledgerText(note,x+70+(w-81)/2,y+55,13,fernInk,'center',0,800,w-82)
 if(joined)skyEmblem(x+201,y+27,skyKind())
 c.restore()
 if(!flyover&&!rival&&!flight&&!screen)zone(x,y,w,h,()=>openMenu('terrain'),[windLabel(wind),exposureText(active),groundNote()].filter(Boolean).join('   •   '))
}
// Integrate a broad gust and a shorter ripple. The derivative stays
// positive so the leaves cannot reverse direction when a gust subsides.
// This is presentation time only. Ball flight uses the displayed wind.
function breezeTime(t){return t+.172*sin(1.51*t)+.037*sin(3.37*t+.8)}
function breezePressure(t){return 1+.26*cos(1.51*t)+.125*cos(3.37*t+.8)}
function pennantShape(wind,time){
 const u=wind.mph/20,a=u?wind.angle:0
 const dx=cos(a),dy=sin(a),side=dx<0?-1:1
 const push=u?breezePressure(time):0,clockwise=atan2(dy,abs(dx))
 const reach=(16.8+16.3*sqrt(u))*(1-.118*dy*dy)*(.95+.065*push)
 const cycle=breezeTime(time)*TAU*(.49+1.32*u)
 const edge=[],hem=[],shine=[],shade=[],seam=[]
 for(let j=0;j<=32;j++){
  const t=j/32,phase=TAU*t*(.9+u*.33)-cycle
  const fold=(sin(phase)+.26*sin(phase*2-.47)+.16*sin(phase*.63+1.4))*
    t**1.22*(1.35+2.39*u)*push
  const along=reach*t*(1-.026*push*sin(phase+.6))
  // The pole holds the first edge. Twist the free fabric toward the
  // actual compass heading while keeping the near face in view.
  const bow=side*(.92+6.6*dy*dy*sin(PI*t))
  const x=bow+(u?dx*along-dy*fold:9*t+4*sin(PI*t))
  const y=-33+(u?dy*along+dx*fold+(1-u)*t*(5.8-3*t):20*t*t)
  const turn=clockwise*easeBetween(t,0,.57)
  const width=(7.4+.71*push*sin(phase+.34)*t)*(1-t**1.42)
  const v=-side*sin(turn)*width,w=cos(turn)*width
  const lit=.70-.115*push*sin(phase),dark=.44+.20*push*cos(phase+.44)
  edge.push(x-v,y-w);hem.push(x+v,y+w)
  shine.push(x-v*lit,y-w*lit);shade.push(x+v*dark,y+w*dark)
  seam.push(x-v*.88,y-w*.88)
 }
 return {edge,hem,shine,shade,seam}
}
function drawPennant(wind,shadow){
 const time=wind.mph&&!reduceIdle?.matches?courseTime:0
 const {edge,hem,shine,shade,seam}=pennantShape(wind,time)
 const band=(a,b)=>{
  c.beginPath()
  for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
  for(let i=b.length-2;i>=0;i-=2)c.lineTo(b[i],b[i+1])
  c.closePath()
 }
 if(shadow){
  c.save()
  ln(1,0,30,9,'#2e540a5e',1.6)
  c.translate(23.5,7);c.scale(.91,.56);c.translate(0,33)
  band(edge,hem);flood('#27460555')
  c.restore()
 }
 band(edge,hem);brush(2.75,'#40132a');flood('#ff392e')
 band(edge,shine);flood('#ffad42')
 band(shade,hem);flood('#ab122d')
 band(edge,seam);flood('#ffeaaa')
 // Stitch the Open emblem to the cloth so it travels with the folds.
 c.save()
 band(edge,hem);c.clip()
 const k=16,m=4
 ln(edge[m],edge[m+1],hem[m],hem[m+1],'#ffd56c',1.14)
 const x=(edge[k]+hem[k])/2,y=(edge[k+1]+hem[k+1])/2
 const side=min(3.8,.62*abs(x),.25*hypot(edge[k]-hem[k],edge[k+1]-hem[k+1]))
 if(side>1.25){
  c.translate(x,y);c.rotate(atan2(edge[k]-hem[k],hem[k+1]-edge[k+1]))
  tourStar(0,0,side)
 }
 c.restore()
}
// Three sizes of windborne leaves. Their stems trail the flow and
// a turn exposes the paler underside without changing the path.
function windLeaf(i,phase,k){
 if(map?.winter){
  // A swirl of powder in the lee of each gust.
  c.save();c.scale(k,k);c.rotate(phase*.8)
  for(let j=0;j<3;j++){
   ln(-4,0,4,0,'#effbff',1.5)
   c.rotate(PI/3)
  }
  oval(-7,4,1.4,1.4,'#d6f7ff')
  oval(6,-4,1.2,1.2,'#fff')
  c.restore();return
 }
 const tilt=sin(phase*1.29),light=tilt>=0,oak=i%3===0
 c.save();c.rotate(.49*sin(phase)+.21*cos(phase*1.7))
 c.scale(k,k*(.19+.81*abs(tilt)))
 c.lineJoin='round'
 const body=i%5===0?(light?'#f99d36':'#ffd378'):i%2?(light?'#badb3a':'#ecf889'):(light?'#ffd04e':'#fff2a1')
 ln(-9,1,-2,0,'#4e491cb8',1.45)
 c.beginPath();c.moveTo(-5.9,.7)
 if(oak){
  c.quadraticCurveTo(-7,-4,-4.5,-4);c.lineTo(-2.7,-3.5)
  c.quadraticCurveTo(-2.8,-6.2,.6,-5.4);c.lineTo(2,-3.6)
  c.quadraticCurveTo(3.9,-5.1,7.6,-1.3)
  c.quadraticCurveTo(6,1.6,3.5,1.7);c.quadraticCurveTo(4,5.7,-.7,3)
  c.quadraticCurveTo(-4,5,-5.9,.7)
 }else{
  c.bezierCurveTo(-6,-2,-2,-5.6,7.3,-1.45)
  c.quadraticCurveTo(1.9,5.75,-5.9,.7)
 }
 c.closePath();flood(body);brush(.96,'#3c401acb')
 c.beginPath();c.moveTo(-5.4,.8);c.quadraticCurveTo(-1,-1,6.7,-1.25)
 c.quadraticCurveTo(1,4.6,-5.4,.8);flood('#85521d63')
 ln(-4.7,.4,3.3,-1,'#fffcc0e5',1.03)
 c.restore()
}
// Reconstruct the wake from earlier points on the same path so it curls
// and straightens behind each leaf instead of sliding as a rigid streak.
function windParticles(){
 const wind=shotWind()
 if(!wind?.mph||reduceIdle?.matches||screen||journey?.mode==='gopher')return
 const u=wind.mph/20,dx=cos(wind.angle),dy=sin(wind.angle)
 const t=courseTime,travel=breezeTime(t),push=breezePressure(t)
 const count=clamp(round((11+u*23)*W*H/(1440*900)),8,51)*detailAmount()
 const repeat=(v,size)=>((v%size)+size)%size-148
 const muted=overview?.53:flight?.58:.82
 const flagAt=screenPos(pin)
 c.save();c.lineCap='round';c.lineJoin='round'
 for(let i=0;i<count;i++){
  const seed=(i+1)*2.39996+(wind.index||0)*.37
  const depth=.72+.19*(i%3)+.13*sin(seed*3)
  const speed=(34+218*u)*depth,phase=seed+travel*(1.6+u*1.24)
  const sway=depth*(6+u*5),wave=a=>sway*(sin(a)+.24*cos(2*a+.51))
  const v=wave(phase)
  const x=repeat((.151+i*.618034)*(W+296)+dx*speed*travel-dy*v,W+296)
  const y=repeat((.739+i*.414214)*(H+296)+dy*speed*travel+dx*v,H+296)
  if(x< -135||x>W+135||y< -135||y>H+135)continue
  const avoid=easeBetween(hypot(x-flagAt.x,y-flagAt.y),24,107)
  const fade=(.56+.38*sin(seed*2.8+travel*.97))*(.65+.35*push)
  c.save();c.translate(x,y);c.rotate(wind.angle)
  const lee=linksGround?.lee?leeAt((x-ox)/sx,(y-oy)/sy,dx,dy):0
  c.globalAlpha=clamp(muted*avoid*fade*(1-.74*lee),0,1)
  if(i%4!==2){
   const length=(32+u*78)*depth*(.63+.37*push)
   const near=i%4===1,curve=j=>wave(phase-j*(1.5+.37*u))-v
   const tint=c.createLinearGradient(-length,0,0,0)
   tint.addColorStop(0,'#e2fff400');tint.addColorStop(.47,'#dcfff7a0')
   tint.addColorStop(.83,'#ffffeae2');tint.addColorStop(1,near?'#fffff991':'#fffde600')
   // Taper both ends of the brush stroke. The second thread catches up
   // with the main gust just before its free end.
   for(let copy=0;copy<(u>.32&&i%3===0?2:1);copy++){
    c.beginPath()
    for(let j=0;j<=24;j++){
     const f=j<=12?j/12:(24-j)/12
     const width=(j<=12?1:-1)*(.8+.55*u)*sin(PI*f)**.74*depth
     c.lineTo(-length*(copy?.15+f*.64:f),curve(copy?.15+f*.64:f)+(copy?5.4+width*.49:width))
    }
    c.closePath();flood(tint)
   }
   // A short, uncoiling eddy in strong gusts, with a fine inner tip.
   if(!near&&i%5===0&&u>.38){
    const curl=.5+.5*sin(.8*t+seed)
    c.save();c.translate(-length*.44,curve(.44));c.scale(1,(i%2?-1:1))
    c.globalAlpha*=curl
    c.beginPath();c.moveTo(18,1);c.bezierCurveTo(2,3,-7,12,-21,9)
    c.bezierCurveTo(-36,6,-28,-10,-19,-5);c.bezierCurveTo(-12,-2,-17,6,-21,2)
    brush(1.45,'#f2ffdfcd');c.restore()
   }
  }
  if(i%4===1||i%4===2){
   c.globalAlpha=min(1,muted*avoid*(.41+.58*fade))
   windLeaf(i,phase*1.47,depth)
   if(i%7===1){
    c.translate(-15-3*cos(phase),11+6*sin(phase*.74))
    windLeaf(i+3,phase+1.1,depth*.62)
   }
  }
  c.restore()
 }
 c.restore()
}

// Course positions phase a front of wind through the woods. The origin
// stays at the root and the collision volume is independent of the art.
function windBend(x,y,fir,wind,t){
 const dx=cos(wind.angle),dy=sin(wind.angle)
 const seed=sin(x*.12+y*.057)*2.37,local=t-(x*dx+y*dy)*.009
 const wave=.23*cos(local*1.86+seed)+.16*sin(local*3.15-seed)
 const push=max(.08,.42*breezePressure(t)+.39*breezePressure(local)+wave)
 const sway=min(1.38,(max(wind.mph,0)/20)**.74)*(fir?.039:.033)
 // A slight side response breaks up parallel runs even in a headwind.
 const cross=.146*sin(2.13*local+seed)+wave*.23
 return {x:clamp(sway*(dx*push-dy*cross),-.058,.058),y:clamp(sway*.64*(dy*push+dx*cross),-.038,.038)}
}
// A swallow alternates strokes with a long glide. Its schedule is a
// function of hole time, so it cannot draw a random number from a round.
function birdPath(t,seed,width,height){
 const slot=floor(t/32),a=(seed*19.75+slot*73.671)%997
 const local=t-slot*32-(7+5.5*(1+sin(a+1.1)))
 const span=4.75+sin(a*1.72)*.65
 if(local<0||local>span)return
 const u=local/span,dir=sin(a*.77)>0?1:-1
 const v=u*PI*1.26+a,bank=cos(v)*.22
 const stroke=local*TAU*3.8,beat=.5+.5*sin(local*4.4+a)
 const flap=easeBetween(beat,.24,.78)
 const x=(dir>0?u:1-u)*(width+132)-66
 const y=height*(.305+.075*sin(a*1.37)+.083*sin(v))+.8*flap*sin(stroke)
 const pitch=atan2(.083*height*PI*1.26*cos(v),width+132)
 return {x,y,dir,bank,pitch,stroke,flap,scale:.82+.16*cos(v)}
}
function drawSwallow(b,shadow){
 const {stroke,flap,bank}=b
 const dark=shadow?'#122218':'#111933'
 const shape=(tone,edge=1)=>{
  c.closePath();flood(shadow?dark:tone);if(edge)brush(edge,dark)
 }
 function wing(s){
  const beat=sin(stroke)*flap,knee=sin(stroke-.84)*flap
  const reach=1-.32*beat**2-.11*knee
  c.save();c.scale(1,s*(reach+bank*s))
  const u=-8-knee*5+beat*2
  c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-6,7,-9,13)
  c.quadraticCurveTo(u+1,14,u-4,23)
  c.quadraticCurveTo(3+beat*4,15,4+beat*2,7);c.lineTo(3,0)
  shape(beat*s>0?'#396789':'#243d66')
  if(!shadow){
   c.beginPath();c.moveTo(-3,3);c.quadraticCurveTo(-5,9,u,16)
   c.quadraticCurveTo(1+beat*3,10,3+beat,5);shape('#548eab',0)
   c.beginPath();c.moveTo(-2,2);c.quadraticCurveTo(1,4,3+beat*2,8)
   c.quadraticCurveTo(4+beat*2,5,3,1);shape('#e7e9bd',0)
  }
  c.restore()
 }
 wing(-1)
 poly([-5,-2,-18,-6,-12,-.2,-18,6,-5,2],dark)
 c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(-6,-5,5,-5,9,-3)
 c.lineTo(14,0);c.lineTo(9,2);c.quadraticCurveTo(4,6,-12,0);shape('#223960')
 wing(1)
 if(!shadow){
  oval(-6,.05,2.4,1.68,'#ffeec9')
  oval(7,0,3.4,3.1,'#293752');oval(9,.4,1.42,2.4,'#d67c43')
  oval(7.8,-1.55,.82,.82,'#f9f9de')
 }
}
function passingBird(){
 if(reduceIdle?.matches||screen||journey||flight||!S.wind)return
 const b=birdPath(courseTime,((S.weatherSeed??0)>>>0)%2791+S.wind.index*41,W,H)
 if(!b)return
 const q=screenPos(pin),gap=hypot(b.x-q.x,b.y-q.y)
 const st=sight(),aimAt=screenPos(touchdown(st))
 const alpha=easeBetween(gap,30,84)*(.16+.84*easeBetween(hypot(b.x-aimAt.x,b.y-aimAt.y),st.radius*sx+18,st.radius*sx+86))
 for(const shadow of [true,false]){
  c.save();c.globalAlpha=alpha*(shadow?.19:.95)
  c.translate(b.x+(shadow?17:0),b.y+(shadow?39:0))
  c.scale(b.dir*b.scale,(shadow?.62:1)*b.scale);c.rotate(b.pitch)
  c.lineJoin='round';drawSwallow(b,shadow);c.restore()
 }
}

