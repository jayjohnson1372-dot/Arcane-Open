let sx=2,sy=2,ox=0,oy=0
function screenPos(p){return {x:ox+p.x*sx,y:oy+p.y*sy}}
function worldPos(x,y){return {x:(x-ox)/sx,y:(y-oy)/sy}}
function ring(x,y,w,h,stroke,fill,thick=2,dashed=false){
 c.beginPath();c.ellipse(x,y,max(1,w),max(1,h),0,0,TAU)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=thick;c.strokeStyle=stroke;if(dashed){c.setLineDash([9,7]);c.lineDashOffset=-clock*10}c.stroke();c.setLineDash([])}
}
function label(s,x,y,w=92,col=pale){
 x=clamp(x,w/2+5,W-w/2-5);y=clamp(y,89,H-231)
 ledgerFrame(x-w/2,y-18,w,36,false,false,1)
 txt(s,x,y,18,col)
}
function flag(x,y,wind=null,shadow=false,lined=false){
 c.save();c.translate(x,y)
 if(!lined){
  oval(5,1,10,2,'#31381588')
  oval(0,-.5,6,2.8,'#fcffbc');oval(0,0,5,2.35,'#20142a')
 }
 ln(0,-1,0,-42,'#281329',3.6)
 ln(-.2,-1,-.2,-42,'#fffae0',1.55)
 c.lineJoin='round'
 if(wind)drawPennant(wind,shadow)
 else{
  // Static emblem for cards and printed course maps.
  c.beginPath();c.moveTo(1,-40);c.quadraticCurveTo(7,-43,14,-38)
  c.quadraticCurveTo(20,-34,28,-35);c.quadraticCurveTo(17,-31,13,-29)
  c.quadraticCurveTo(6,-28,1,-24);c.closePath()
  brush(2.6,'#43152a');flood('#fc3931')
  poly([1,-39,8,-40,16,-36,7,-38,2,-33],'#ffad36')
  poly([2,-26,5,-33,7,-30,19,-34,13,-30,7,-29],'#b81b2d')
  tourStar(7,-34,3.6)
 }
 oval(0,-42,3,3,'#401528');oval(0,-42,2.25,2.25,'#ffad19')
 oval(-.5,-43,1,.82,'#fffdd2');c.restore()
}
// Twelve angular runes drawn from a common line grid. No dependence on an installed font.
const runes=[
 [[0,5,0,-5,4,-1,0,2]], [[-3,4,-3,-4,3,4,3,-4]],[[0,5,0,-5],[-4,0,0,-5,4,0]],
 [[-3,-4,3,0,-3,4,-3,-4]], [[0,-5,3,0,0,5,-3,0,0,-5]], [[0,5,0,-1,-4,-5],[0,-1,4,-5]],
 [[-3,-5,3,5],[-3,5,3,-5]], [[-3,5,-3,-4,3,0,-3,1,3,5]], [[-3,-4,3,-4,-2,4,3,4]],
 [[0,-5,0,5],[-4,-3,4,2]], [[-3,-5,0,0,-3,5],[3,-5,0,0,3,5]], [[0,4,-3,-2,3,-2,0,4],[0,4,0,-5]]
]
// The inner seal marks half the forecast radius. Its line of glyphs sits
// inside that boundary, leaving the actual landing point clear.
const sealGlyphs=[
 [[-4,3,0,-4,4,3],[-2,0,2,0],[0,1,0,5]],
 [[0,-5,-3,-1,3,1,0,5],[3,-4,-3,4]],
 [[-4,-4,-4,0,0,3,4,0,4,-4],[0,5,0,-3]],
 [[-4,0,0,-4,4,0,0,4,-4,0],[0,-5,0,5]],
 [[-4,4,0,-4,4,4],[-2,-4,2,-4],[0,1,0,5]],
 [[-4,-2,0,-5,4,-2,0,1,-4,-2],[0,1,0,5],[-3,3,3,3]]
]
// A radial falloff traces only the glowing edge. Blurring a complete
// canvas layer for each circle stalls the course on integrated graphics.
function sightGlow(r,blur,ink,rgb){
 const band=min(r,blur*1.5),p=c.createRadialGradient(0,0,r-band,0,0,r+band)
 const opacity=min(.55,.798*ink/blur)
 for(const [x,y] of [[0,0],[.15,.11],[.25,.325],[.34,.63],[.5,1],[.66,.63],[.75,.325],[.85,.11],[1,0]])
  p.addColorStop(x,'rgba('+rgb+','+opacity*y+')')
 c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=2*band;c.strokeStyle=p;c.stroke()
}
function innerSight(x,y,r,effort,turn=reduceIdle?.matches?0:clock*.091){
 const weight=clamp(tightWeight(effort)/.78,0,1),tiny=r<23
 c.save();c.translate(x,y)
 const w=min(.26*r,clamp(.158*r,6.5,13.5)),mid=r-w*.5
 ring(0,0,r,r,null,'rgba(4,37,86,'+(.10+.44*weight)+')')
 ring(0,0,mid,mid,'#092c55d9',null,w)
 if(!tiny)sightGlow(r,3+weight*6,1.45+weight*.75,'70,223,255')
 ring(0,0,r,r,'#aaf8ff',null,tiny?.9:1.45+weight*.75)
 ring(0,0,r-w,r-w,'#68dcfd',null,tiny?.72:1.12)
 c.rotate(PI/4-turn)
 const n=tiny?8:r<48?12:r<98?16:24
 c.lineCap='round';c.lineJoin='round'
 for(let i=0;i<n;i++){
  c.save();c.rotate(TAU*i/n);c.translate(0,-mid)
  if(i%(n/4)===0){
   const k=tiny?1.5:w*.63
   dia(0,0,k*1.13,'#0d2346');dia(0,0,k*.92,'#ffdf87')
   dia(0,0,k*.61,'#3c92cf');dia(0,0,k*.3,'#f0ffff')
  }else if(tiny)dia(0,0,max(1,w*.38),'#adffff')
  else{
   const k=w*.069
   c.scale(k,k)
   for(const mark of sealGlyphs[i%sealGlyphs.length]){
    c.beginPath()
    for(let j=0;j<mark.length;j+=2)c.lineTo(mark[j],mark[j+1])
    brush(max(1.56,1.14/k),i%2?'#b1edff':'#f0ffff')
   }
  }
  c.restore()
 }
 c.restore()
}
// A little faceted four-point star also marks the championship pennant.
// Split the points into light and shade instead of using a font character.
function tourStar(x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 c.lineJoin='round'
 poly([0,-1,.26,-.26,1,0,.26,.26,0,1,-.26,.26,-1,0,-.26,-.26],'#ffdb76')
 brush(.28,'#492010')
 for(let k=0;k<4;k++){
  poly([0,-1,.26,-.26,0,0],k<2?'#ffe999':'#ffe082')
  poly([0,-1,-.26,-.26,0,0],k<2?'#fffcd6':'#bf681e')
  c.rotate(PI/2)
 }
 dia(0,0,.27,'#fffce0')
 c.restore()
}
// Reuse one interpolation stencil for each full-power sample set. Each
// pixel is a blend of nearby first contacts only. Colour the real footprint
// rather than filling the entire wedge when a bunker just nicks the edge.
const stainStencils=new WeakMap()
let hazardWash,lastWash,washInk,washRaster,inkWeights
// One 5×5 tile per colour, strength and hatch. Rebuilding thousands of
// individual paths during a drag costs more than the landing samples.
function mixEnamel(){
 const rgba=new Uint8ClampedArray(hazardPigments.length*65*2*25*4)
 function rgb(s){return [1,3,5].map(k=>parseInt(s.slice(k,k+2),16))}
 for(let h=1;h<hazardPigments.length;h++){
  const base=rgb(hazardPigments[h].wash),light=rgb(hazardPigments[h].light)
  for(let n=1;n<=64;n++)for(let stamp=0;stamp<2;stamp++){
   const f=n/64
   for(let v=0;v<5;v++)for(let u=0;u<5;u++){
    const x=abs(u-2),y=abs(v-2)
    const edge=h===3?clamp(2.4-x,0,1)*clamp(1.2-y,0,1):clamp((h===2?2.5:2)-x-y,0,1)
    const cut=stamp&&n>=20?edge*.72*f:0,under=(h===3?.58:.49)*f*(1-cut)
    const j=(((h*65+n)*2+stamp)*25+5*v+u)*4
    for(let k=0;k<3;k++)rgba[j+k]=(base[k]*under+light[k]*cut)/(under+cut)
    rgba[j+3]=(under+cut)*255
   }
  }
 }
 return new Uint32Array(rgba.buffer)
}
function stainStencil(samples,side){
 const stored=stainStencils.get(samples)
 if(stored)return stored
 const mid=(side-1)*.5,d=samples.length===dragSamples.length?3.55:1.85
 const cells=new Float32Array(side*side),points=[],index=[],weight=[]
 for(let i=0;i<samples.length;i++){
  const x=mid*(1+samples[i][0]),y=mid*(1+samples[i][1])
  for(let v=max(0,ceil(y-d));v<=min(side-1,y+d);v++)
   for(let u=max(0,ceil(x-d));u<=min(side-1,x+d);u++){
    const r=1-((x-u)**2+(y-v)**2)/(d*d)
    if(r<=0)continue
    const p=v*side+u
    cells[p]+=r*r;index.push(p);points.push(i);weight.push(r*r)
   }
 }
 const result={index:Uint16Array.from(index),points:Uint16Array.from(points),
  weight:Float32Array.from(weight,(w,i)=>w/cells[index[i]])}
 stainStencils.set(samples,result)
 return result
}
function shadeFirstContact(data,r){
 if(!data.stains||r<8||!data.dial.some(Boolean))return
 if(lastWash!==data){
  const side=41,count=side*side,samples=forecastSamples(data,data.n===dragSamples.length)
  const {points,index,weight}=stainStencil(samples,side)
  const amount=inkWeights??=new Float32Array(count*hazardPigments.length)
  amount.fill(0)
  for(let j=0;j<points.length;j++){
   const h=data.stains[points[j]]
   if(h)amount[count*h+index[j]]+=weight[j]
  }
  const length=side*5
  hazardWash=make(length,length,()=>{
   washInk??=mixEnamel()
   washRaster??=c.createImageData(length,length)
   const pixels=new Uint32Array(washRaster.data.buffer,washRaster.data.byteOffset,length*length)
   pixels.fill(0)
   for(let p=0;p<count;p++){
    let h=0,f=.075
    for(let j=1;j<hazardPigments.length;j++)if(amount[count*j+p]>f){h=j;f=amount[count*j+p]}
    if(!h)continue
    const u=p%side,v=floor(p/side)
    let j=((h*65+round(min(1,f)*64))*2+Number(!((u+v)%2)))*25
    for(let i=(v*length+u)*5,end=i+5*length;i<end;i+=length){
     pixels[i]=washInk[j++];pixels[i+1]=washInk[j++];pixels[i+2]=washInk[j++]
     pixels[i+3]=washInk[j++];pixels[i+4]=washInk[j++]
    }
   }
   c.putImageData(washRaster,0,0)
  },hazardWash)
  lastWash=data
 }
 c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip()
 c.imageSmoothingEnabled=true
 c.drawImage(hazardWash,2.5,2.5,200,200,-r,-r,2*r,2*r)
 c.restore()
}
function sightBorder(r,within,size){
 c.beginPath();c.arc(0,0,r,0,TAU);c.arc(0,0,within,0,TAU,true);c.fillStyle='#14304cce';c.fill()
 sightGlow(r,8,2.3,'0,255,255')
 ring(0,0,r,r,'#affeef',null,2.3)
 sightGlow(within,8,1.4,'0,255,255')
 ring(0,0,within,within,'#83ffff',null,1.4)
 ring(0,0,within-3,within-3,'#e4fffcaa',null,1)
 let n=r<40?12:r<72?20:28
 for(let i=0;i<n;i++){
 c.save();c.rotate(i*TAU/n);c.translate(0,-r+8*size);c.scale(size,size)
 if(i%(n/4)==0){dia(0,0,6,'#ffcc68');dia(0,0,3,'#fff9cc')}
 else{c.strokeStyle=i%3?'#b1fffc':'#fff6ba';c.lineWidth=1.48;c.lineCap='round'
 for(let pen of runes[i%12]){c.beginPath();for(let j=0;j<pen.length;j+=2)c.lineTo(pen[j],pen[j+1]);c.stroke()}}
 c.restore()
 }
}
// Only the most recent set of runes is held. Paint at the actual
// radius while the camera moves. Once settled, spin two independent
// layers and keep the sampled landing information and gold points live.
let sightLayers=null,lastSightRadius=0
function sightLayer(radius,paint,reuse){
 const half=ceil(radius+15)
 return make(4*half,4*half,()=>{
  c.translate(2*half,2*half);c.scale(2,2);paint()
 },reuse)
}
function spinSight(layer,turn){
 const h=layer.width/4
 c.save();c.rotate(turn);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
 c.drawImage(layer,-h,-h,h*2,h*2)
 c.restore()
}
function spellRing(g,r,data,effort){
 c.save();c.translate(g.x,g.y);c.scale(1,Y)
 if(r<.01){
  // Perfect Spread still needs a visible target at either zoom level.
  ring(0,0,7,7,'#112441','#9eece8',2);dia(0,0,4,'#fffce5')
  c.restore();return
 }
 const size=clamp(r/82,.45,1.13),within=r
 ring(0,0,r,r,'#1a385e91','#14536e38',4)
 shadeFirstContact(data,r)
 if(r<10){
  innerSight(0,0,r*.5,effort)
  ring(0,0,r,r,'#e3ffff',null,2);c.restore();return
 }
 const tick=reduceIdle?.matches?0:clock
 r+=16*size
 if(r<315&&r===lastSightRadius&&(r!==sightLayers?.r||sightLayers.effort!==effort)){
  sightLayers={r,effort,
   inner:sightLayer(within*.5,()=>innerSight(0,0,within*.5,effort,0),sightLayers?.inner),
   outer:sightLayer(r,()=>sightBorder(r,within,size),sightLayers?.outer)}
 }
 lastSightRadius=r
 if(sightLayers?.r===r&&sightLayers.effort===effort){
  spinSight(sightLayers.inner,-tick*.091);spinSight(sightLayers.outer,tick*.079)
 }else{
  innerSight(0,0,within*.5,effort)
  c.save();c.rotate(tick*.079);sightBorder(r,within,size);c.restore()
 }
 dangerSectors(data.dial,r)
 for(let i=0;i<4;i++){
 c.rotate(PI/2);c.save();c.translate(0,-r);c.scale(size,size)
 poly([-9,1,0,-12,9,1,0,12],'#432949');poly([-7,0,0,-10,7,0,0,10],'#ffde7c')
 dia(0,0,5,'#15bfdc');dia(0,-1,2,'#fffde3');c.restore()
 }
 if(!reduceIdle.matches)for(let j=0;j<6;j++){let t=(tick*.3+j*2.4),d=r+6+5*sin(t*5);star(cos(t)*d,sin(t)*d,1.5+sin(j+tick*4),'#defbff')}
 c.restore()
}
function cameraStep(dt){
 const view=(flight?.view||flight?.split)&&shotCamera(clock-flight.start)
 if(view){
  reframe=null;cam=impactKick(view,flight,clock-flight.start)
  sx=sy=cam.z;ox=W/2-cam.x*sx;oy=H/2-cam.y*sy
  return
 }
 if(!cardView(dt))cam=focusCourse(dt)
 sx=sy=cam.z;ox=W/2-cam.x*sx;oy=H/2-cam.y*sy
}
// Source bounds and contact points on the two hand-painted sheets.
// The plumes expand in place. Using uniform cells would move their bases.
const impactCels=[
 [[42,241,126,119,84,354],[273,110,236,251,332,354],[526,0,353,361,607,354],[879,44,325,315,954,354],[1225,124,262,231,1259,354],[1567,225,131,128,1560,354]],
 [[62,541,108,93,95,625],[288,460,193,168,337,621],[559,393,263,229,607,616],[894,419,249,197,934,614],[1241,460,188,150,1237,614],[1574,513,114,100,1545,614]],
 [[75,800,75,51,99,844],[329,750,112,96,351,838],[596,710,159,125,622,830],[935,727,142,105,942,832],[1273,757,95,71,1264,832],[1589,786,66,47,1554,832]],
 [[65,324,92,92,108,402],[231,210,243,214,355,401],[497,42,371,396,681,395],[878,167,279,263,1017,398],[1216,231,231,192,1324,400],[1539,294,158,122,1619,399]],
 [[48,721,123,81,89,785],[234,646,241,156,279,785],[487,583,384,223,543,783],[871,601,286,196,917,780],[1186,625,263,164,1235,768],[1600,661,127,90,1544,769]]
]
const impactLength=[.55,.48,.42,.64,.38]
function impactArt(id,x,y,size,age,dir){
 const t=age/impactLength[id]
 if(t<0||t>=1)return
 const sequence=impactCels[id],phase=t*6
 const k=min(5,floor(phase)),blend=easeBetween(phase-k,.57,1)
 const scale=size/360
 c.save();c.translate(x,y);c.imageSmoothingEnabled=true
 if(id===4){
  // The skip fans forward along the outgoing leg of the water bounce.
  const sign=dir.x<0?-1:1
  c.scale(sign,1);c.rotate(.79*atan2(dir.y,abs(dir.x))+.11)
 }else if(id<3){
  c.scale(dir.x<0?-1:1,1)
  c.rotate(-.16+dir.y*.26)
 }
 // Backlight the blades against the deep green of the rough.
 if(id===1||id===2){
  c.shadowColor=id===1?'#d9ff8c':'#fff7aa'
  c.shadowBlur=clamp(size*.021,1.7,4.2)
 }
 c.scale(scale,scale)
 function cel(index,opacity){
  if(opacity<=0||index>=6)return
  const [u,v,w,h,cx,cy]=sequence[index]
  c.save();c.globalAlpha*=opacity
  c.drawImage(assets[id<3?218:219],u,v,w,h,u-cx,v-cy,w,h)
  c.restore()
 }
 cel(k,1-blend);cel(k+1,blend)
 c.restore()
}
function swingSpray(st,x,y,height,t){
 const id=st.l==='Sand'?0:st.l==='Rough'?1:st.l==='Fairway'||st.l==='Fringe'?2:-1
 if(id<0)return
 impactArt(id,x,y,height*[1.12,1.44,1.65][id],t,st.a)
}
function waterImpacts(options,st){
 const events=[]
 for(const shot of options){
  if(!shot.waterContact)continue
  let time=0
  shot.arcs.forEach((arc,i)=>{
   time+=legDuration(arc,st)
   if(!arc.water)return
   const id=shot.arcs[i+1]?.phase==='hop'?4:3
   events.push({id,time,p:shot.points[i],dir:arrivalHeading(st),length:impactLength[id]})
  })
 }
 return events
}
// Only live shots need a fall. The scoring result keeps its exact entry point.
function chasmFall(o,st){
 if(!map.chasm||o.label!=='Beyond'||outside(o.final.x,o.final.y))return null
 const p=o.final,pit=pitAt(p.x,p.y)
 if(!pit)return null
 const arc=o.arcs.at(-1),q=pointOnArc(arc,max(0,arc.end-.045))
 const bearing=atan2(p.y-q.y,p.x-q.x)
 const time=flightDuration(o,st),roll=arc.phase==='roll'
 const reduced=!!reduceIdle?.matches
 // Find an unobstructed inward tangent near a lip. On a central miss keep
 // the approach direction. Never show the ball falling through a plank.
 const room=clamp((pit.bottom-pit.top)*.27,1.4,6)
 let score=-Infinity,dx=0,dy=0
 for(let j=0;j<20;j++){
  const a=bearing+TAU*j/20,x=cos(a),y=sin(a)
  let d=0
  for(let k=1;k<=12;k++){
   const t=room*k/12
   if(pitAt(p.x+x*t,p.y+y*t)!==pit)break
   d=t
  }
  const merit=d*(1+.32*cos(a-bearing)-.16*y)
  if(merit>score){score=merit;dx=x*d;dy=y*d}
 }
 return {pit,p,dx,dy,time,roll,rollTime:arc.seconds||0,seconds:reduced?.25:.88,reduced,depth:clamp((pit.bottom-pit.top)*.47,3.4,34)}
}
function drawChasmFall(fall,age,id){
 const {pit,p,dx,dy,seconds,depth,reduced,roll}=fall
 if(age<0||age>=seconds)return
 const u=age/seconds,origin=screenPos(p),z=clamp(sx,2,10)
 const entry=roll?turfRadius(fall.rollTime):flightRadius(0)
 const size=entry*(1-.78*easeBetween(u,.20,1))
 if(!fall.sounded){
  fall.sounded=true
  if(!flight.fallSound){
   flight.fallSound=true
   if(roll)tone(210,.09,0,'triangle',.036,87)
   tone(610,.54,.013,'sine',.036,95)
   tone(129,.24,.58,'triangle',.042,41)
   tone(86,.18,.74,'sine',.025,48)
  }
 }
 const position=t=>{
  const forward=reduced?0:1-(1-t)**3
  // An airborne ball is already descending. A ball leaving the deck
  // starts with horizontal speed alone. Both accelerate into the dark.
  const drop=roll?t*t:t*(.24+.76*t)
  return {x:origin.x+dx*sx*forward,y:origin.y+dy*sy*forward+(reduced?0:depth*z*drop)}
 }
 const b=position(u)
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(!reduced&&roll&&u<.42){
  // Soil and a few chips break free only where the ball leaves solid ground.
  for(let j=0;j<8;j++){
   const t=u/.42,s=(j%3+1)*.7*(1-t)
   const x=origin.x+sin(j*9)*t*14,y=origin.y-(5+j*3)*t+40*t*t
   c.save();c.translate(x,y);c.rotate(j+t*6)
   poly([-s,0,0,-s,s,-s*.3,s*.6,s],j%2?'#c7a478':'#83756c');brush(.75,'#302420');c.restore()
  }
 }
 if(u>.09){
  // Occlude the descent behind the near wall and the bridge rails.
  function ring(shape){
   for(let i=0;i<shape.wall.length;i++){
    const v=screenPos(shape.wall[i])
    if(!i)c.moveTo(v.x,v.y);else c.lineTo(v.x,v.y)
   }
   c.closePath()
  }
  c.beginPath();ring(pit)
  for(const shelf of pit.banks||[])ring(shelf)
  if(pit.island)ring(pit.island)
  c.clip('evenodd')
  if(map.chasm.deck){
   c.beginPath();c.rect(-1,-1,W+2,H+2);ring(map.chasm.deck);c.clip('evenodd')
  }
 }
 const fade=1-easeBetween(u,reduced?0:.63,1)
 if(!reduced){
  // Leave a short, tapering streak along the same accelerating path.
  c.lineCap='round'
  for(let j=0;j<9;j++){
   const t=max(0,u-.132*j/9),a=position(t),b=position(max(0,t-.015))
   c.globalAlpha=fade*.66*(1-j/9)*easeBetween(u,0,.14)
   ln(a.x,a.y,b.x,b.y,'#ecf1fa',max(.3,size*.86*(1-j/9)))
  }
 }
 c.globalAlpha=fade
 c.translate(b.x,b.y);c.rotate(reduced?0:age*12)
 c.drawImage(pixelTile('orb'+id,36,36),-size,-size,2*size,2*size)
 c.restore()
}


function boardPos(o,t,st){
 for(const arc of o.arcs){
  const time=legDuration(arc,st)
  if(t<=time){
   const f=clamp(t/(time||1),0,1)
   return arc.phase==='roll'?rollPosition(arc,t):pointOnArc(arc,arc.end*f)
  }
  t-=time
 }
 const last=o.arcs.at(-1)
 const drop=last.end<1?pointOnArc(last,last.end).height:0
 return {...o.points.at(-1),height:drop*(1-easeBetween(t,0,.22))}
}
function flightShadow(at,screen,echo){
 if(inChasm(at.x,at.y))return
 const h=clamp(max(0,at.height)/39,0,1)
 const u=sqrt(h),r=clamp(2.9+.16*sx,3.22,5.3)
 c.save();c.translate(screen.x+u*1.7,screen.y+1.18)
 // As the ball rises its umbra fades into a wide penumbra. At
 // touchdown the solid centre meets the rolling ball's contact patch.
 c.scale(1,.48)
 const reach=r*(1.55+1.38*u),g=c.createRadialGradient(0,0,.05,0,0,reach)
 g.addColorStop(0,'#0b1222b8');g.addColorStop(.38,'#12112565');g.addColorStop(1,'#0d102100')
 c.globalAlpha=(echo?.82:1)*(1-.32*u)
 oval(0,0,reach,reach,g)
 c.globalAlpha*=.81-.43*u
 oval(0,0,r*(1+.14*u),r*.90,'#141329a4')
 c.restore()
}
function flightRadius(height){
 return 3.08+2.07*sqrt(clamp(height/apexByClub[0],0,1.16))
}
function turfRadius(age=1){
 const r=clamp(2.85+.153*sx,3.1,5.53)
 return 2.8+(r-2.8)*easeBetween(age,0,.21)
}
// The solver owns forward travel. Spend a diminishing part of that
// same time in the air after first contact, with no extra distance.
function turfBounce(arc,t){
 if(arc.slide||t<=0||t>=arc.seconds||reduceIdle?.matches)return 0
 const span=firstReboundTime(arc)
 const height=clamp(sqrt((arc.runBudget||arc.D)/6.5),.55,1.18)*min(1,(span/.218)**2)*(arc.restitution??1)
 for(let loss=1;loss>.30;loss*=.57){
  const n=span*loss
  if(t<n){
   const u=t/n
   return 4*u*(1-u)*height*loss*loss
  }
  t-=n
 }
 return 0
}
function turfBall(at,id,angle,travel,hop=0,age=1){
 const p=screenPos(at),r=turfRadius(age)
 const lift=hop*clamp(sx*.67,2.5,6.4)
 c.save();c.translate(p.x,p.y)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.save();c.globalAlpha*=1-.36*hop
 oval(1.1,r*.55,r*(1+.1*hop),r*.44,'#10251472')
 c.restore()
 c.translate(0,-lift)
 oval(0,0,r+1.05,r+1.05,'#13152aed')
 const spin=travel*1.48
 c.save();c.rotate(spin*(cos(angle)<0?-1:1))
 c.drawImage(pixelTile('orb'+id,36,36),-r,-r,2*r,2*r)
 c.restore()
 // A pair of moving dimples makes even the ivory ball read as rolling.
 c.save();c.rotate(angle)
 for(let j=0;j<3;j++){
  const phase=spin+j*TAU/3
  if(cos(phase)>0)oval(.76*r*sin(phase),j%2?r*.24:-r*.19,.19*r*cos(phase),.17*r,'#39234287')
 }
 c.restore()
 oval(-r*.32,-r*.43,r*.24,r*.16,'#ffffffdc')
 c.restore()
}
function settleInCup(from,id,age,rollAge=1,silent=false){
 if(age<0)return
 const p=screenPos(pin),q=screenPos(from),r=cupSize()
 const size=turfRadius(rollAge+age)
 if(!silent&&age>.085&&!flight.chimed){
  // Rim, hollow cup and the smaller return tap. All share the sound switch.
  flight.chimed=true
  fieldSound('lid',1,.98,soundSide(pin))
 }
 if(age>.54)return
 c.save();c.translate(p.x,p.y)
 const drift=easeBetween(age,0,.126),drop=clamp((age-.072)/.155,0,1)
 const x=(q.x-p.x)*(1-drift),y=(q.y-p.y)*(1-drift)
 if(drop<1){
  c.save()
  // Mask the ball behind the near half of the lip as it falls inside.
  if(drop>0){
   c.beginPath();c.moveTo(-r,-r-size*2);c.lineTo(r,-r-size*2)
   c.ellipse(0,0,r,r*cupDepth(),0,0,PI);c.closePath();c.clip()
  }
  const b=size*(1-.38*drop)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.globalAlpha=1-.44*drop
  c.drawImage(pixelTile('orb'+id,36,36),x-b,y-b+(r+size)*drop*drop,2*b,2*b)
  c.restore()
 }
 if(age>.105&&!reduceIdle?.matches){
  const t=clamp((age-.105)/.405,0,1),v=1-(1-t)**3
  c.globalAlpha=(1-t)**1.25
  c.beginPath();c.ellipse(0,0,r*1.06,r*cupDepth()*1.04,0,0,TAU);brush(2.5,'#fff3a8')
  for(let n=0;n<8;n++){
   const a=n*TAU/8+.27,d=r+4+v*(n%2?23:14)
   star(d*cos(a),d*.65*sin(a)-sin(t*PI)*7, (n%2?4.5:3.1)*sin(PI*sqrt(t)),n%2?'#fff6bb':'#ffcc50')
  }
 }
 c.restore()
}
// Share the same instantaneous position between the ball and its readout.
// The actual score is still determined by the selected lie on the green.
function rollingPutt(t){
 const beat=puttBeat(t)
 const {from,to,start,span,last}=beat
 const f=clamp((t-start)/span,0,1),d=dist(from,to)
 const run=last?max(0,d-min(holeRadius(),d*.35)):d
 const k=run*(f+(last?.74:1)*f*(1-f))
 const at={x:from.x+(to.x-from.x)*k/(d||1),y:from.y+(to.y-from.y)*k/(d||1)}
 return {...beat,f,k,at}
}
function drawPutt(t){
 const {from,to,start,span,last,f,k,at}=rollingPutt(t)
 if(t>=start&&flight.clicked!==start){
  flight.clicked=start
  fieldSound('putter',last?.44:.56,last?1.05:.93,soundSide(from))
 }
 if(last&&f>=1){settleInCup(at,P.puttBall??orb().id,t-start-span);return}
 if(!reduceIdle.matches&&f>0&&f<1){
  const p=screenPos(at),a=screenPos(rollingPutt(t-.092).at)
  const d=dist(a,p)
  if(d>3){
   c.save()
   c.translate(a.x,a.y);c.rotate(atan2(p.y-a.y,p.x-a.x))
   c.globalAlpha*=min(1,d/13)*min(1,(1-f)*8)
   poly([0,0,d,-2.1,d,2.1],grad(0,0,d,0,['#fff8d200','#fffccaaf']))
   c.restore()
  }
 }
 turfBall(at,P.puttBall??orb().id,atan2(to.y-from.y,to.x-from.x),k)
}
function puttHud(){
 const t=clock-flight.start,{at,from,to,last,f,start,span,i:part}=rollingPutt(t)
 const n=P.autoPuts,i=flight.matchPutt?n-P.puttsLeft+1:part||(last?n:1)
 const sunken=last&&t>=start+span+.085
 // The outcome label follows the current putt, including the switch
 // from first putt to tap-in. Never give a distance to the flag.
 const strokes=flight.matchPutt?P.strokes+1:P.strokes-n+i
 const target=result(strokes-par)
 const label=sunken?target:last&&f===1?'At the lip':t<start&&i>1&&last?'Tap-in':'For '+target
 const x=W/2,y=H-113
 ledgerFrame(x-179,y,358,73,false,false,1)
 fieldText('Putt '+i+' of '+n,x-92,y+30,21,144,'#ffe2a2')
 fieldText(label,x+76,y+30,22,185,sunken?'#a0ffcd':'#fff9eb')
 ln(x-20,y+16,x-20,y+44,'#d6be836b',1.5)
 const w=310/n
 for(let j=0;j<n;j++){
  const a=x-155+w*j+3,v=j<i-1?1:j===i-1?clamp(dist(at,from)/(dist(from,to)||1),0,1):0
  box(a,y+55,w-6,4,'#070e1f',2)
  if(v>0||sunken)box(a,y+55,max(3,(w-6)*(sunken?1:v)),4,j<i-1||sunken?'#94efbc':'#ffca62',2)
 }
}
function ballSprite(p,r=3){magicBall(p,{ballId:orb().id,heat:0},'',0,r)}
let smallCourse=null,smallKey=''
// Leaves the context in course coordinates for each map overlay.
function drawSmallMap(x,y,w,h,l,centre,mid,broken=P.broken){
 frame(x,y,w,h)
 c.save();box(x+5,y+5,w-10,h-10,'#102736',9);c.clip()
 const key=[layoutIndex(),w,h,l,centre,mid,broken].join('/')
 if(key!==smallKey){
  smallCourse=make(w*2,h*2,()=>{
   c.translate(w,h);c.scale(2*l,2*l);c.translate(-centre,-mid)
   c.imageSmoothingEnabled=true
   pineView(miniField)
   paintIce()
   for(const [idx,u] of trees.entries())if(!broken.includes(idx))pineObstacle(u)
   for(const gate of map.gates||[]){
    for(const p of [gate.from,gate.to]){
     dia(p.x,p.y,4.5/l,'#3a144b');dia(p.x,p.y,3.2/l,p===gate.from?'#fff0b9':'#ffc8ff')
     dia(p.x,p.y,1.9/l,'#7244b4')
    }
   }
   c.setTransform(1,0,0,1,0,0)

  },smallCourse)
  smallKey=key
 }
 c.imageSmoothingEnabled=true
 c.drawImage(smallCourse,x,y,w,h)
 eveningCourse(x,y,w,h,true)
 c.translate(x+w/2,y+h/2);c.scale(l,l);c.translate(-centre,-mid)
 for(const p of burrows)dia(p.x,p.y,5/l,'#ff9832')
 for(const f of features){
  dia(f.x,f.y,4.8/l,ink);dia(f.x,f.y,3.5/l,'#ec78ff')
 }
}
function minimap(st){
 const x=17,y=115,w=232,bounds=playingFrame()
 const conditions=lieConditions()
 // Keep one map scale through a hover, a marker and a change of club.
 const limit=P.contract==null?H-230:slipTop()-10
 const h=min(274,limit-y-conditions.length*59)
 // A long card explanation replaces the minimap without leaving
 // a cropped target or a clickable layer under the parchment.
 const glossary=keywordHint?.hand&&fieldTerms(keywordHint.card,y+h+8)
 if(glossary){
  keywordHint=null
  if(glossary<y+h+8)return
 }
 const centre=(bounds.left+bounds.right)/2,mid=(bounds.top+bounds.bottom)/2
 const l=min((w-18)/(bounds.right-bounds.left),(h-18)/(bounds.bottom-bounds.top))
 drawSmallMap(x,y,w,h,l,centre,mid)
 const q=P.ball
 const shot=firstLanding(st)
 if(shot){
  c.save();if(handCheck?.proposal)c.globalAlpha*=.3
  for(const arc of shot.arcs){
   c.beginPath()
   for(let j=0;j<=32;j++){
    const p=pointOnArc(arc,arc.end*j/32)
    c.lineTo(p.x,p.y)
   }
   const blocked=shot.block>=0||shot.label==='Beyond'
   brush(1.4/l,blocked?'#ff9b6a':arc.phase==='flight'?'#fffef1d6':'#ffdb62')
  }
  const center=rangeMarker(st,shot)
  ring(center.x,center.y,st.radius,st.radius,'#c2ffff','#34dcff4d',1.6/l)
  const p=center
  if(st.radius*l>=3.5){
   const dial=predict(st).dial
   for(let k=0;k<dial.length;k++){
    const pigment=hazardPigments[dial[k]?.kind]
    if(!pigment)continue
    c.beginPath();c.arc(center.x,center.y,st.radius,(k-.55)*TAU/dial.length,(k+.55)*TAU/dial.length)
    brush(2.5/l,pigment.edge)
   }
  }
  dia(p.x,p.y,4/l,ink);dia(p.x,p.y,2.8/l,shot.block>=0||shot.label==='Beyond'?'#ff7651':gold)
  c.restore()
 }
 if(handCheck)ghostStroke(handCheck,l)
 if(scouting){
  const a=worldPos(256,80),b=worldPos(W-256,H-211)
  c.lineWidth=1.6/l;c.strokeStyle=cream;c.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)
 }
 c.translate(pin.x,pin.y);c.scale(1/l,1/l)
 ring(0,0,4.7,3,'#fff2c5','#1b1630',1.5)
 c.save();c.scale(.57,.57);flag(0,0,shotWind());c.restore()
 const other=otherBall()
 if(other&&dist(q,other)*l>6){
  oval((other.x-pin.x)*l,(other.y-pin.y)*l,5,5,ink)
  oval((other.x-pin.x)*l,(other.y-pin.y)*l,3.3,3.3,'#ff9473')
 }
 const hereX=(q.x-pin.x)*l,hereY=(q.y-pin.y)*l
 ring(hereX,hereY,6,6,'#ffe993','#25182e',1.5)
 oval(hereX,hereY,3.7,3.7,'#fffff4')
 c.restore()
 zone(x,y,w,h,()=>{
  scouting=false
  const p={x:centre+(mx-x-w/2)/l,y:mid+(my-y-h/2)/l}
  pointOnCourse(p,measuring||rangePointer);endRuler();updateView();settleAim();checkpoint()
 },measuring||rangePointer?'Mark this spot':'Click to aim')
 if(glossary)return
 let row=y+h+8
 for(const [title,detail] of conditions){
  ledgerFrame(x,row,w,49,false,false,1)
  brassType(title,x+w/2,row+16,16,w-26,'#ffdf93')
  fieldText(detail,x+w/2,row+34,14,w-28)
  row+=59
 }
}
function scoutAhead(st=sight()){
 if(st.effort!==1)st=sight()
 if(screen||journey||flight)return
 const target=rangeMarker(st,firstLanding(st))
 overview=false;scouting=true
 // Center the marker in the open space between the controls and hand.
 camGoal={x:target.x,y:target.y+85/cam.z,z:cam.z}
}
function scoutBearing(g){
 const x=clamp(g.x,350,W-320),y=clamp(g.y,165,H-310)
 const hot=zone(x-51,y-22,102,44,()=>scoutAhead(sight()),'Return to your aim ring')
 frame(x-50,y-21,100,42,hot,true)
 c.save();c.translate(x-27,y);c.rotate(atan2(g.y-y,g.x-x))
 poly([-9,-9,12,0,-9,9,-4,0],aqua)
 c.restore();ledgerText('Aim',x+13,y,18,oakInk,'center',1)
}
function toggleMap(){
 if(powerPointer!==null||down||cardGrip)return
 keyPulse=null;padCard=-1;scouting=false;overview=!overview;clearRuler();updateView();easeCourseView(.39,false,true)
}
function rangeMarker(st,o){
 return shotCenter(st,o)
}
function drawAim(st){
 const r=st.radius*sx,o=firstLanding(st)
 const center=rangeMarker(st,o),g=screenPos(center)
 if(!screen&&handCheck?.proposal){
  c.save();c.globalAlpha=.46
  pathGuide(o,true)
  ring(g.x,g.y,r,r,'#121828',null,4)
  ring(g.x,g.y,r,r,'#e9fffc',null,2)
  c.restore()
  ghostStroke(handCheck)
  return
 }
 pathGuide(o)
 spellRing(g,r,predict(st),st.effort)
 aimNudge(g,r,o,st)
 traceBead(o.arcs[0])
 aimMark(g)
 const off=scouting&&(g.x<252||g.x>W-252||g.y<28||g.y>H-216||
  g.y<109&&g.x<312||g.y<136&&g.x>W-291)
 if(!off&&r>.01&&dist(center,pin)>6&&dist(g,screenPos(pin))>13){
  // Mark the center of the first landing.
  const size=clamp(r*.14,5,9)
  ring(g.x,g.y,size,size,'#132c32','#11474b',2)
  ring(g.x,g.y,size-1,size-1,'#ffedbc',null,1.15)
  tourStar(g.x,g.y,size*.75)
 }
 if(off&&!screen)scoutBearing(g)
}
function lieConditions(){
 const ls=[]
 if(P.spores)ls.push(['Spores','−30% carry   +30% spread','#c5f875'])
 if(trees[P.pass])ls.push(['Free pass','Through the marked '+({stone:'rock',tower:'tower',log:'log'}[trees[P.pass].kind]||'tree'),aqua])
 specialRows(ls)
 return ls
}
function statusInfo(){
 markNotes()
 if(flight||screen)return
 for(const p of burrows){
  const b=screenPos(p)
  if(hypot(mx-b.x,my-b.y)<max(12,clamp(44/sx,9,14)*sx*.44)){
   const x=clamp(b.x,213,W-213),y=clamp(b.y-70,130,H-280)
   ledgerFrame(x-202,y-18,404,36,false,false,1)
   txt('Gopher burrow   •   Knocks nearby balls back',x,y,16,cream)
  }
 }
 for(let e of features){
 let b=screenPos(e)
 if(b.x<0||b.x>W||b.y<85||b.y>H-249)continue
 if(hypot(mx-b.x,my-b.y)<max(15,sx*12)){
 const t='Poison mushroom   •   Rest beside it for −30% carry and +30% spread'
 let w=t.length*8.7+37,u=clamp(b.x,w/2+20,W-w/2-20),v=clamp(b.y-82,115,H-300)
 ledgerFrame(u-w/2,v-17,w,36,false,false,1);txt(t,u,v,16,pale)
 }
 }
}
// Draw the true collision edge when it can affect the shot. A fallen log is
// a row of overlapping circles. Round line caps trace the same footprint.
function obstacleEdge(o,free=false){
 const stroke=free?'#8cfff4':'#ffe2a5ca',fill=free?'#40ffdf25':'#f49e281f'
 const line=clamp(1.5/sx,.55,1.5)
 if(!o.segments){
  const r=o.layers?.[0].r??o.r
  ring(o.x,o.y,r,r,stroke,fill,line,!free);return
 }
 const a=o.segments[0],b=o.segments.at(-1)
 c.save();c.translate(a.x,a.y);c.rotate(atan2(b.y-a.y,b.x-a.x))
 c.beginPath();c.arc(0,0,o.r,PI/2,PI*1.5);c.arc(dist(a,b),0,o.r,-PI/2,PI/2);c.closePath()
 c.fillStyle=fill;c.fill();if(!free)c.setLineDash([4,4]);c.lineWidth=line;c.strokeStyle=stroke;c.stroke()
 c.restore()
}
let turfBitmap,turfKey=''
function landscapeLayer(light){
 pineView(field,true)
 paintIce();fairwayLight(light)
 // Standalone plant shadows belong to the ground too. Once the camera
 // settles, only their foliage needs to be painted on each new frame.
 const floor={floor:true}
 for(let i=0;i<trees.length;i++){
  const u=trees[i]
  if(u.landscape||u.kind!=='tree'||P.broken.includes(i)||!inCourseView(u.x,u.y,u.width*1.72))continue
  pineObstacle(u,true,floor)
 }
}
function drawLandscape(light){
 if(c!==ctx||cam.x!==camGoal.x||cam.y!==camGoal.y||cam.z!==camGoal.z||
    canvas.width*canvas.height>8500000){landscapeLayer(light);return}
 prepareLandscape(light)
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(turfBitmap,0,0);c.restore()
}
function prepareLandscape(light=forestLight(null)){
 const key=[backdrop,light.key,round(light.low*8),P.broken.join(),
   canvas.width,canvas.height,W,H,sx,sy,ox,oy].join('/')
 if(key!==turfKey){
  const matrix=c.getTransform()
  turfBitmap=make(canvas.width,canvas.height,()=>{
   c.setTransform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f)
   landscapeLayer(light)
  },turfBitmap)
  turfKey=key
 }
}
// Prime the still tee at its actual camera scale while the loading cover is
// up. A flyover keeps its own live camera and never replaces this plate.
function warmTeeGround(){
 if(c!==ctx||flight||!(camGoal?.z>0)||canvas.width*canvas.height>8500000)return
 const was=[sx,sy,ox,oy]
 c.save()
 try{
  sx=sy=camGoal.z;ox=W/2-camGoal.x*sx;oy=H/2-camGoal.y*sy
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  c.translate(ox,oy);c.scale(sx,sy)
  prepareLandscape()
 }finally{
  c.restore()
  ;[sx,sy,ox,oy]=was
 }
}
function drawCourseObject(u,scene){
 const tilt=branchKick(u)
 if(!tilt)return pineObstacle(u,true,scene)
 c.save();c.translate(u.x,u.y);c.rotate(tilt);c.translate(-u.x,-u.y)
 pineObstacle(u,true,scene);c.restore()
}
function world(flyover=false){
 let st=flight?.st||sight(),b=screenPos(P.ball),t=flight?clock-flight.start:0
 let marker=journey?.mode==='reaction'?null:journey?.o?.q||P.ball
 c.save();c.translate(ox,oy);c.scale(sx,sy)
 const light=forestLight(st)
 drawLandscape(light)
 light.crowns=true
 paintTracks();animateFauna();drawWaymarks()
 paintGrove(true,light,P.broken,marker)
 gladeGlimmers()
 if(map.spring)brookCurrent()
 for(let [x,y,v] of water){
  if(y*sy+oy>H||y*sy+oy<0||x*sx+ox<0||x*sx+ox>W)continue
  const a=sin(clock*1.65+v+y)
  if(a>.38){
   c.globalAlpha=easeBetween(a,.38,1)
   surfGlint(x+sin(clock+v),y,1.9,'#d2ffffdf')
   c.globalAlpha=1
  }
 }

 if(!flyover&&!flight&&!journey&&!screen){
  const risk=handCheck?.proposal?.hits||predict(st).hits,mouse=worldPos(mx,my)
  for(let i=0;i<trees.length;i++){
   const u=trees[i],free=i===st.pass
   if(u.peak||P.broken.includes(i)||!inCourseView(u.x,u.y,max(u.width||0,u.r*4,28)))continue
   if(free||risk?.[i]>0||dist(mouse,u)<u.r*1.25)obstacleEdge(u,free)
  }
 }
 for(let e of features){
 if(!journey&&!flight&&dist(P.ball,e)<26)c.globalAlpha=.54
 drawFeature(e);c.globalAlpha=1
 }
 drawBurrows()
 c.restore()
 skyGrade();weather();windParticles();passingBird();distantFliers()
 if(journey?.mode==='gopher'){drawGopher(journey);return}
 // A target on the near edge of the green must stay visible over a tall golfer.
 if(!flyover&&!flight&&!journey&&screen!='pick'&&guideReady()){
  drawAim(st)
 }
 if(!flyover){ghostTrail();pineGuide()}
 pinePin()
 if(flight?.st){
  const dt=t-contactTime
  fieldSounds(flight,dt)
  landingMarks(dt)
  for(const event of flight.impacts||[]){
   const age=dt-event.time
   if(age<0||age>=event.length)continue
   const p=screenPos(event.p)
   impactArt(event.id,p.x,p.y,clamp(sx*18,60,113)*(event.id===4?.82:1),age,event.dir)
  }
 }
 if(journey&&!flyover)recoveryTrace(journey.result||journey.o,journey.t)
 if(sharedHole())markOtherBall()
 if(screen!=='pick')lightOnCourse(()=>golfer(b,flight?.st||st,t))
 if(!flyover)turfSigils(b,st)
 if(flight?.st&&heroId()===2)wizardImpact(flight.st,b.x,b.y,heightOnCourse(2)*.89,t-contactTime)
 else if(flight?.st)swingSpray(flight.st,b.x,b.y,heightOnCourse(heroId()),t-contactTime)
 if(flight?.putting){
 drawPutt(t)
 }else if(flight&&t>contactTime){
 let dt=t-contactTime
 for(let [i,o] of flight.opts.entries()){
 let at=boardPos(o,dt,flight.st)
 const prev=boardPos(o,max(0,dt-.02),flight.st)
 const dir=atan2(at.y-at.height-prev.y+prev.height,at.x-prev.x)
 const duration=flightDuration(o,flight.st),hit=dt>=duration
 if(o.label==='Water'&&hit)continue
 const fall=flight.falls?.[i]
 if(hit&&fall){
  drawChasmFall(fall,dt-duration,flight.st.ballId)
  continue
 }
 const take=flight.takes?.[i],leg=take&&currentLeg(take,dt)
 const last=leg?.arc||o.arcs.at(-1)
 if(o.holed&&hit){settleInCup(o.final,flight.st.ballId,dt-duration,last.seconds||0);continue}
 if(last.phase==='roll'){
  const elapsed=leg?dt-leg.start:dt-duration+legDuration(last,flight.st)
  if(elapsed>=0){
   const s=dist(at,last.track[0])
   const hop=turfBounce(last,elapsed)
   if(take)rollLight(take,dt,at,i>0,leg)
   const start=last.track[0],end=last.track.at(-1)
   turfBall(at,flight.st.ballId,last.slide&&!hit?dir:atan2(end.y-start.y,end.x-start.x),s,hop,elapsed)
   continue
  }
 }
 if(hit&&!o.penalty&&!(o.block>=0)&&!o.waterSave)ballBeacon(screenPos(at),dt-duration,easeBetween(dt-duration,0,.1),i>0)
 if(hit&&dt-duration>.26)magicBall(at,{ballId:flight.st.ballId,heat:0},'',0,2.55,i>0)
 else{
  if(!hit)ballWake(o,dt,flight.st,duration-dt,i>0)
  const shadow=screenPos(at)
  if(!hit)flightShadow(at,shadow,i>0)
  if(!hit&&(!flight.st.heat||at.height>12)){
   const high=shadow.y-at.height*sy
   oval(shadow.x,high,flightRadius(at.height)+1.32,flightRadius(at.height)+1.32,'#12203bed')
   if(!reduceIdle?.matches)glow(shadow.x,high,13,'#ffe7a066')
  }
  magicBall({...at,y:at.y-at.height},flight.st,hit?'hit':'fly',dir,flightRadius(at.height),i>0)
 }
 }
 }else if(marker&&screen!='pick'){
 if(journey){
  if(journey.o&&!journey.o.penalty&&!journey.o.waterSave&&journey.mode!=='reaction'){
   const m=journey.moves?.[0]
   if(m)ballBeacon(screenPos(marker),1,1-easeBetween(journey.t,m.len-.32,m.len))
  }
  ballSprite(marker,2.55)
 }
 else magicBall(marker,flight?.st||st,'ready',0,overview?1.9:clamp(sx*.79,2,2.7))
 }
 if(flight?.st)contactInk(flight.st,b,t-contactTime)
 rect(0,0,W,126,grad(0,0,0,126,['#07112863','#07112800']))
}
// Pause the shared clock when a tab is hidden. A Mac waking up
// mid-swing should still show impact, every bounce and the result.
// Freeze only the scenery on a paused overlay. Controls, focus states,
 // reveal animations and the score quill keep their live frame clock.
let stillUnderlay=null,stillTag=''
function pausePlate(atShop){
 if(canvas.width*canvas.height>6500000||flight||journey||isRival())return ''
 if(atShop)return screen==='reward'&&P.marketTab>=0&&P.marketTab!==1?'room'+P.marketTab:''
 return screen&&screen!=='pick'&&screen!=='review'?screen:''
}
let lastTimestamp=0,resumeFrame=false
document.addEventListener?.('visibilitychange',()=>{resumeFrame=true})
function loadRibbon(){
 // Hold the last complete frame on quick page changes. Never flash a
 // full-screen loading illustration between two adjacent atlas pages.
 if(!loadingPack||clock-packStart<.14)return
 const total=loadingPack.length,loaded=loadingPack.filter(i=>assets[i]).length
 buttons=[];hover=''
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 rect(0,0,W,H,'#100c21');c.imageSmoothingEnabled=true
 const im=assets[39],w=min(H*2.04,W*1.165)
 c.drawImage(im,(W-w)*.5,0,w,w*im.height/im.width)
 c.imageSmoothingEnabled=false
 rect(0,H-260,W,260,grad(0,H-260,0,H,['#120e2100','#120e21f5']))
 const m=W*.5,y=H-124
 box(m-215,y-42,430,93,'#201329e8',14)
 txt(travel?'Preparing the course…':screen==='reward'?'Entering the Glade…':'Opening the folio…',m,y-7,23,'#ffedbb')
 box(m-183,y+19,366,9,'#623d39',4)
 box(m-183,y+19,max(9,366*loaded/total),9,'#ffcb56',4)
}
let frameDebt=0,displayStep=1/60
function render(now){
 if(document.hidden){resumeFrame=true;requestAnimationFrame(render);return}
 keywordHint=null
 let elapsed=lastTimestamp&&!resumeFrame?max(0,(now-lastTimestamp)/1000):0,dt=min(.06,elapsed)
 // Absorb a short display hitch over several frames instead of skipping
 // the strike or teleporting an actor. Never replay a long background gap.
 if((!screen||screen==='reward')&&!titleOpen&&!travel&&!reduceIdle.matches&&!speedUp&&!isRival()&&lastTimestamp&&elapsed>0){
  const due=elapsed+frameDebt
  displayStep+=(min(.09,elapsed)-displayStep)*.14
  elapsed=min(due,max(1/24,displayStep*1.55))
  frameDebt=clamp(due-elapsed,0,.075)
  dt=min(.06,elapsed)
 }else {frameDebt=0;displayStep=1/60}
 clock=lastTimestamp?clock+elapsed:now/1000
 lastTimestamp=now;resumeFrame=false;ease=1-Math.exp(-dt*16)
 balanceScene()
 const waiting=waitingForArt()
 // Only controller input can change the screen between the readiness
 // check and draw. Avoid checking the whole art list twice on mouse play.
 if(!waiting)pollPad(dt)
 if(waiting||(padEnabled&&waitingForArt())){
  if(travel)travel.start=clock
  loadRibbon();requestAnimationFrame(render);return
 }
 if(travel){
  if(travelFrame()){requestAnimationFrame(render);return}
  elapsed=dt=0
 }
 if(highlight&&highlightFrame()){requestAnimationFrame(render);return}
 if(witchActive()&&visitFrame(dt)){requestAnimationFrame(render);return}
 weighGrip(dt)
 if(titleOpen){renderTitle();drawSaveNotice();handPointer();requestAnimationFrame(render);return}
 if(!screen&&!travel)courseTime+=elapsed
 if(isRival()){
  if(flight)flight.start-=elapsed*(S.rivalSpeed-1)
  if(journey?.mode!=='pair')elapsed*=S.rivalSpeed
 }
 if(!screen&&journey)advanceScene(elapsed)
 if(flight&&!screen){
  const tempo=!isRival()&&quickPlay()?1.44:closeTempo(flight,clock-flight.start-elapsed*.5)
  flight.start-=elapsed*(tempo-1)
  showStrikeOnce(flight,elapsed*tempo)
 }
 if(flight?.putting){
 if(clock-flight.start>=flight.len){
  if(flight.matchPutt)finishMatchPutt()
  else{
   flight=null
   endHole(true)
  }
 }
 }else if(flight&&clock-flight.start>contactTime+max(.78,flight.len+.24))finishFlight()
 if(highlight&&highlightFrame()){requestAnimationFrame(render);return}
 if(isRival())stepRival()
 // Follow a single approach into the green. Leave the wide view intact
 // for Scramble, where the other balls can still be in play.
 if(flight?.st&&!flight.view&&flight.opts.length===1&&!staticCamera()){
  const shot=flight.opts[0]
  const fall=flight.falls?.[0]
  if(fall&&!flight.following&&clock-flight.start>contactTime+fall.time-.31){
   flight.following=true
   const z=min(14,cam.z*1.5)
   camGoal={x:fall.p.x,y:fall.p.y+43/z+fall.depth*.25,z}
  }
  if((shot.holed||shot.putts)&&!flight.following&&clock-flight.start>contactTime+legDuration(shot.arcs[0],flight.st)-.31){
   flight.following=true
   const z=min(15.6,cam.z*1.64),a=shot.q
   camGoal={x:(pin.x+a.x)*.5,y:(pin.y+a.y)*.5+55/z,z}
  }
 }
 cameraStep(dt)
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.imageSmoothingEnabled=false
 if(keyboardCard&&(screen||journey||flight||overview||!P.hand.includes(keyboardCard)))clearCardFocus()
 buttons=[];hover='';hoverCard=-1;showHint=''
 // Finish bridge travel before deciding which scene and controls to draw.
 if(screen==='reward'&&P.marketTab===5&&bazaar)finishTreeVisit()
 if(screen==='reward'&&P.marketTab<0&&bazaar)marketMotion(dt)
 if(travel){if(!waitingForArt())travelFrame();requestAnimationFrame(render);return}
 rect(0,0,W,H,'#10162b')
 let atShop=screen=='reward'||returnStack.includes('reward')
 activeHand=handCheck=null
 const adjusting=focusedAim()
 if(!screen&&!journey&&!flight&&!overview&&!isRival()&&!adjusting)prepareHand()
 const frozen=pausePlate(atShop)
 const sceneID=frozen?[frozen,canvas.width,canvas.height,layoutIndex(),S.turn,courseTime,bazaar?.since,shopSince].join('|'):''
 if(sceneID&&stillTag===sceneID){
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(stillUnderlay,0,0);c.restore()
 }else{
 if(!atShop)world();else shopScenery(dt)
 onCourseHud=!atShop
 if(journey?.mode==='gopher')gopherHud()
 else if(journey?.mode==='pair')pairHud()
 else if(isRival()){rivalHud();windDial(true)}
 else if(screen!='pick'&&!atShop){
 let old=mx;if(screen||flight||journey)mx=-1000
 if(flight?.putting){
 puttHud()
 }else if(journey){
 let s=sceneCaption()
 if(!isRival()&&recoveryRibbon(journey.result||journey.o)){}
 else if(journey.mode==='reaction')reactionBanner(journey,s)
 else if(!s)landingCaption(journey)
 else{let w=s.length*11+68;frame((W-w)/2,H-133,w,60,false,true);ledgerText(s,W/2,H-103,19,pale)}
 }else if(flight?.st&&flight.takes){
  flightHud()
 }else if(adjusting){
  aimDesk()
 }else if(overview&&!flight&&!screen){
  mapDesk()
 }else{
 top();bottom()
 if(!screen){minimap(sight());if(!flight){if(handCheck)drawCheck(handCheck);else oddsPanel();statusInfo();rulerReadout()
 }}
 }
 mx=old
 }
 onCourseHud=false
 stillTag=sceneID
 if(sceneID)stillUnderlay=make(canvas.width,canvas.height,()=>c.drawImage(canvas,0,0),stillUnderlay)
 }
 if(!adjusting){dealInk();castEffects();spellOverlays();carryPrint()}
 if(screen&&!isRival()){buttons=[];hover='';showHint='';modal()}
 if(!adjusting&&!isRival()&&!screen&&!overview&&tipUntil>clock&&!journey&&!flight&&!handCheck&&!measuring&&!rangeDrag&&!rangePointer){let w=min(W-40,tip.length*9+64),y=handTop()-52;ledgerFrame(W/2-w/2,y,w,41,false,false,1);brassType(tip,W/2,y+20,17,w-34,pale)}
 coachCue()
 if(showHint)drawPointerHint(showHint)
 if(parts.length){
  const count=ceil(100*detailAmount())
  let live=0
  for(const a of parts){
   const p=(clock-a.start)/1.85
   if(!count||p>=1)continue
   parts[live++]=a
   const scale=1-(1-p)**3,base=a.y+355*p*p-170
   c.globalAlpha=1-p
   for(let j=0;j<count;j++){
    const r=sparks[j]
    star(a.x+r.x*r.radius*scale,base+r.y*r.radius*p,4,j%3?a.col:pale)
   }
  }
  parts.length=live;c.globalAlpha=1
 }
 paintPassage()
 giftInk();orderEffect()
 drawKeywords()
 drawSaveNotice()
 handPointer()
 if(screen==='tally'||screen==='reward')preheatGlade()
 requestAnimationFrame(render)
}
function resize(){
 let a=window.innerWidth,b=window.innerHeight
 resetHandMotion()
 stillUnderlay=null;stillTag=''
 rotated=b>a*1.14;if(rotated)[a,b]=[b,a]
 let aspect=a/b
 W=round(max(1440,900*aspect));H=round(max(900,1440/aspect))
 // Keep a bounded backing surface on retina screens. The logical course,
 // pointer transform and physics are independent of raster resolution.
 let d=min(2,window.devicePixelRatio||1,sqrt([1650000,3600000,5900000][preferences.quality]/(a*b)))
 canvas.width=round(a*d);canvas.height=round(b*d);canvas.style.width=a+'px';canvas.style.height=b+'px';canvas.style.transform='translate(-50%,-50%)'+(rotated?' rotate(90deg)':'');if(P&&!journey){updateView();cam={...camGoal}}
}
function launch(){
 syncController()
 loadIllustrations()
 resize()
 showTitle()
 const entry=typeof location!=='undefined'&&/^#winter-(\d{1,2})$/.exec(location.hash||'')
 if(entry&&+entry[1]>=1&&+entry[1]<=29)chooseWinter(35+Number(entry[1]))
 requestAnimationFrame(render)
}

// Small outlined golf glove. Its index fingertip is the pointer hotspot.
function handPointer(){
 canvas.style.cursor='none'
 if(mx<0||my<0||cardGrip?.touch)return
 c.save();c.translate(round(mx),round(my));c.scale(.63,.63)
 let p=[-2,1,0,-2,5,-2,7,1,7,12,12,12,14,15,19,15,21,18,26,18,28,21,28,32,24,39,23,44,3,44,2,39,-10,26,-10,22,-7,20,-4,21,-2,24]
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()
 c.lineWidth=4;c.strokeStyle='#150f20';c.stroke();c.fillStyle=(down||cardGrip)?'#ffdb93':'#fff9dc';c.fill()
 for(let [x,y] of [[7,13],[14,16],[21,18]])rect(x,y,2,7,'#543640')
 rect(3,36,21,7,'#185675');rect(4,36,19,2,gold);dia(14,40,3,gold)
 c.restore()
}
