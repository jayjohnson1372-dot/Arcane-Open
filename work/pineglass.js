// Pineglass is drawn in the same design coordinates as its terrain survey.
// All art is local to its hole. The render uses its curves directly to
// avoid stair-stepped edges when the camera moves closer than one yard.
const pineBank=490,pineShade='#123b1d'
function pineCurve(points,closed=true){
 const n=points.length,get=j=>points[closed?(j+n)%n:clamp(j,0,n-1)]
 c.beginPath();c.moveTo(...points[0])
 for(let j=0;j<(closed?n:n-1);j++){
  const a=get(j-1),b=get(j),d=get(j+1),e=get(j+2)
  c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])
 }
 if(closed)c.closePath()
}
function pineRadial(x,y,r,colors){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function pineCut(turf,crop,bright){
 const p=map.pin
 for(let i=0;i<turf.length;i++){
  const points=turf[i]
  pineCurve(points)
  if(crop&&map.winter){brush(20,'#70a0bc71');brush(13,'#ffffff');brush(7,'#204e54')}else if(crop){brush(12,'#356a03');brush(7,'#0b4101')}
  flood(map.winter?(layoutIndex()<45?'#46aa84':'#379887'):bright?'#94d706':'#82c900')
  c.save();c.clip()
  if(!map.pineglass){
   const angle=[.74,-.78,-.76,-.8,-.68,-.76,-.76,1.05,-.69,-.5,-.73,-.65,-.73,-.65,.8,-.72,-.76,-.73][layoutIndex()]??(layoutIndex()%2?.73:-.71)
   const stripes=(theta)=>{
    c.save();c.translate(p[0],p[1]);c.rotate(theta)
    const step=layoutIndex()===7?37:layoutIndex()===9?56:45
    for(let j=-49;j<=49;j++)rect(j*step,-2200,step/2,4400,map.winter?(layoutIndex()<45?'#64c390':'#57b69f'):bright?'#b2e014':'#9ad90b')
    c.restore()
   }
   if(layoutIndex()===14&&!bright){
    c.save();c.beginPath();c.rect(0,0,900,894);c.clip();stripes(angle);c.restore()
    c.beginPath();c.rect(0,893,900,900);c.clip();stripes(-angle)
   }else if(!bright||[2,4,9,10,11,16,17].includes(layoutIndex()))stripes(bright&&layoutIndex()===9?.8:angle)
   mowTexture(points)
   c.restore();continue
  }
  c.translate(p[0],p[1]);c.rotate(.74)
  for(let i=-10;i<=11;i++){
   const x=i*41
   const ink=bright?['#9ddc07','#a2de0c','#9bd703']:['#95d904','#9ddc0b','#96d709']
   c.fillStyle=grad(x,0,x+21,0,ink)
   c.fillRect(x,-412,21,987)
  }
  c.restore()
 }
}
// Individual clumps share a light direction. Patch scale and density
// vary with the land, so long grass breaks up into short meadow turf.
const tuftBrushes=[]
function* roughGrass(w,h){
 const old=rand
 if(!tuftBrushes.length){
  rand=rng(32136)
  for(let i=0;i<22;i++)tuftBrushes.push(make(68,46,()=>{
   c.scale(2,2);c.translate(16,17)
   const style=i%4
   oval(1,0,10,2.7,'#142b0a43')
   for(let j=-4;j<=4;j++){
    const x=j*2+R(-1,1),y=R(-2,2),rise=R(3,10)*(1-abs(j)*.08),lean=R(-3,3)+j*.95
    const tip=x+lean,base=R(.82,2.2)
    c.beginPath();c.moveTo(x-base,y)
    c.quadraticCurveTo(x-1,y-rise*.55,tip,y-rise)
    c.quadraticCurveTo(x+1,y-rise*.65,x+base,y);c.closePath()
    flood(['#254a09a6','#87b323ae','#467709c7','#a1bb28a2'][style])
    if(j%2===0)ln(tip,y-rise,x,y-rise*.36,'#c4d64c99',.76)
   }
   if(i===5||i===17){
    for(let n=0;n<3;n++){
     const x=R(-7,8),y=R(-11,-4)
     oval(x,y,1.7,1.3,i===5?'#ffe78d':'#f8efda')
     oval(x-.4,y-.3,.69,.65,'#ca8632')
    }
   }
  }))
 }
 rand=rng(91631+map.seed*421)
 c.save();c.imageSmoothingEnabled=true
 for(let j=0;j<720;j++){
  if(j%48===0)yield
  const x=R(-158,w+158),y=R(-181,h+181),s=R(26,88)
  const v=sin(x*.034+y*.019)+cos(y*.042-x*.007)
  glow(x,y,s,v>0?'#b7c9361f':'#112f0e34')
  for(let k=0;k<(v>.4?16:7);k++){
   const a=x+R(-s,s),b=y+R(-s*.57,s*.57)
   const f=R(.33,.96)*(1+.21*sin(a*.03+b*.014))
   c.globalAlpha=R(.64,.98)
   const n=I(0,21)
   c.drawImage(tuftBrushes[n===5||n===17?rand()<.26?n:2:n],a-16*f,b-17*f,34*f,23*f)
  }
 }
 // A few taller tussocks catch the light at the edge of the cut.
 for(let i=0;i<620;i++){
  const a=R(0,w),b=R(0,h),k=R(.8,1.32)
  c.globalAlpha=.86
  c.drawImage(tuftBrushes[pick([1,2,3,10,14,16,19,21])],a-15*k,b-16*k,34*k,23*k)
 }
 c.restore();rand=old
}
// A different sunlit verge on each course. Split the tones across the
// banks so the grass, road and forest feel continuous at the edge of play.
function valleyLight(w,h){
 const light=['#ffe17b38','#c4edff2f','#fff19540','#bdcfff2d'][map.hollow?0:courseId(layoutIndex())]
 const shade=['#182e383b','#132d403f','#18372741','#20214c4a'][map.hollow?0:courseId(layoutIndex())]
 const old=rand;rand=rng(map.seed*439)
 c.save()
 for(let i=0;i<55;i++){
  const x=R(-120,w+100),y=R(-140,h+190)
  c.save();c.translate(x,y);c.rotate(.63+R(-.12,.12));c.scale(1,R(.15,.57))
  glow(0,0,R(51,240),i%3?light:shade);c.restore()
 }
 c.restore();rand=old
}
function* pineLawn(){
 if(map.winter)return snowLawn()
 const [w,h]=map.size,B=pineBank
 rect(-B,-B,w+2*B,h+2*B,pineShade)
 // Dappled grass extends continuously from the rough into the woods.
 c.save()
 c.fillStyle=grad(400,-B,400,h+B,['#184c1b','#629b0d','#6aa40f','#5b9708','#23511b'])
 c.fillRect(-B,-B,w+2*B,h+2*B)
 for(let i=0;i<360;i++){
  const x=R(-B,w+B),y=R(-B,h+B)
  glow(x,y,R(43,216),pick(['#b8d61825','#2c740d37','#164d153e','#afd03637']))
 }
 // A few sizes of tapered blade clusters keep the rough distinct from the cut.
 for(let j=0;j<10300;j++){
  if(j%512===0)yield
  const x=R(-245,w+245),y=R(-245,h+245),s=R(1.9,6.3)
  const shade=pick(['#35620542','#b7df303b','#5c911331','#b6e34140','#26470718'])
  poly([x-s,y-.35*s,x-.3*s,y-.16*s,x-.6*s,y-1.12*s,x+.04*s,y-.46*s,x+.68*s,y-1.18*s,x+.38*s,y-.4*s,x+1.5*s,y-.72*s,x+.2*s,y+.18*s],shade)
  if(j%3===0)ln(x+s,y+.05*s,x+1.8*s,y-.56*s,'#cfed602d',.8)
 }
 c.restore()
 yield* roughGrass(w,h)
 // Darken the understory between groups of trees, without planting extra rows.
 c.save()
 c.fillStyle=grad(-190,0,w+173,0,['#083a19b3','#04431270','#00250900','#00250900','#09491470','#083a19b5'])
 c.fillRect(-B,-B,w+2*B,h+2*B)
 c.restore()
 // Shade the edges at the surveyed treeline. Avoid a hard silhouette around
 // the entire hole by blending each section of the margin independently.
 for(const [y,l,r] of map.edges){
  for(const s of [-1,1]){
   const x=s===-1?l:r
   if(w>h)glow(y,x+s*82,240,'#00380b9d');else glow(x+s*82,y,240,'#00380b9d')
  }
 }
}
// A compacted earth walk with a broken turf edge, twin worn lanes,
// exposed stones and grass growing through the quieter stretches.
// The short paths on the woodland courses end inside the painted border.
// Preserve two small patches of ground before drawing the cart track, then
// let it disappear under the same grass texture at its two ends.
function pathMouths(pad,w,h){
 const groundLayer=c.canvas,r=153
 const kx=groundLayer.width/(w+pad*2),ky=groundLayer.height/(h+pad*2)
 const patches=[map.trackSample[0],map.trackSample.at(-1)].map(({x,y})=>{
  const sx=(x-r+pad)*kx,sy=(y-r+pad)*ky
  const sw=2*r*kx,sh=2*r*ky
  const im=make(round(sw),round(sh),()=>{
   c.drawImage(groundLayer,sx,sy,sw,sh,0,0,sw,sh)
   c.globalCompositeOperation='destination-in'
   c.fillStyle=pineRadial(sw/2,sh/2,sw*.48,['#fff','#fff','#ffffffbf','#ffffff4c','#ffffff00'])
   c.fillRect(0,0,sw,sh)
  })
  return {x,y,im}
 })
 return ()=>{
  c.save()
  for(const {im,x,y} of patches)c.drawImage(im,x-r,y-r,2*r,2*r)
  c.restore()
 }
}
function pineTrack(){
 if(map.winter)return snowTrack()
 const path=map.trackSample,r=map.roadWidth/2
 let distance=0
 const spine=path.map((p,i)=>{
  const a=path[max(0,i-1)],b=path[min(i+1,path.length-1)],d=dist(a,b)||1
  if(i)distance+=dist(path[i-1],p)
  return {...p,nx:(a.y-b.y)/d,ny:(b.x-a.x)/d,t:distance}
 })
 function at(p,u){
  return [p.x+p.nx*u,p.y+p.ny*u]
 }
 const edge=sign=>spine.map(p=>at(p,sign*(r+1.25*sin(p.t*.115+sign)+R(-1.4,1.4))))
 const rim=edge(-1).concat(edge(1).reverse())
 c.save()
 c.lineJoin='round';c.lineCap='round'
 pineCurve(rim)
 brush(16,'#422e101c');brush(9,'#25320a45');brush(5,'#3823098c');brush(2.7,'#70411a')
 flood('#a65c29');c.clip()
 // Paint the little stones and ruts together and clip once along the path.
 // Preserve the field's pixel grid so the old edge and the turf still meet.
 const m=c.getTransform(),u=rim.map(v=>v[0]*m.a+m.e),v=rim.map(v=>v[1]*m.d+m.f)
 const left=floor(min(...u))-7,top=floor(min(...v))-7
 const pathLayer=make(ceil(max(...u))-left+7,ceil(max(...v))-top+7,()=>{
 c.setTransform(m.a,0,0,m.d,m.e-left,m.f-top)
 c.lineJoin='round';c.lineCap='round'
 const bed=sign=>spine.map(p=>at(p,sign*(r-3.4+1.6*sin(p.t*.049+sign)+R(-1.6,1.6))))
 pineCurve(bed(-1).concat(bed(1).reverse()))
 brush(3.6,'#cb7830');flood('#c98849')
 // Broad patches of rust-colored soil and lighter trampled earth.
 for(let i=0;i<spine.length;i++){
  const p=spine[i]
  c.save();c.translate(p.x,p.y);c.rotate(atan2(-p.nx,p.ny))
  for(let j=0;j<4;j++)oval(R(-6,6),R(-r,r),R(5,19),R(2,9),
   pick(['#b66a2745','#ffc76764','#f2a64272','#e9993f87','#ad571934']))
  c.restore()
 }
 for(const sign of [-1,1]){
  const lane=spine.map(p=>at(p,sign*(r*.46+sin(p.t*.046)*1.2)+sin(p.t*.097)*.63))
  pineCurve(lane,false);brush(r*.85,'#965c3532');brush(r*.69,'#f9bf7268');brush(r*.43,'#ffcf804b')
  brush(r*.18,'#aa68372c');brush(1.2,'#ffdfa044')
  for(let i=0;i<lane.length-6;){
   const n=I(2,7)
   pineCurve(lane.slice(i,i+n),false)
   brush(R(1.2,2.65),pick(['#fff09e6a','#b3642a59','#fff2b15c']))
   i+=n+I(2,9)
  }
 }
 for(let i=0;i<spine.length;i++){
  const p=spine[i],angle=atan2(-p.nx,p.ny)
  c.save();c.translate(p.x,p.y);c.rotate(angle)
  // Set small, uneven flagstones into the ground in occasional groups.
  if(rand()<.085){
   const a=R(-r*.54,r*.54)
   for(let k=0;k<I(1,3);k++){
    const s=R(2.1,4.4),u=k*7+R(-2,2),v=a+R(-4,4)
    oval(u,v+1,s*1.42,s*.79,'#7a401aa3')
    poly([u-s*1.3,v,u-.7*s,v-s*.81,u+.8*s,v-s*.67,u+s*1.28,v,u+s*.54,v+s*.55,u-.6*s,v+s*.66],pick(['#fac479','#e3ac61','#fbd080']))
    ln(u-s*.6,v-s*.7,u+s*.61,v-s*.67,'#ffecad',1.1)
   }
  }
  for(let n=0;n<6;n++){
   const u=R(-7,7),v=R(-r,r),a=R(.35,1.6)
   oval(u,v,a*1.31,a*.67,pick(['#fff2aeab','#9242186a','#ac5d27af','#fee18cac']))
  }
  c.restore()
 }
 // Breaks in the ruts, hoof prints and gravel embedded in the wheel tracks.
 for(let i=2;i<spine.length;i+=2){
  const p=spine[i]
  c.save();c.translate(p.x,p.y);c.rotate(atan2(-p.nx,p.ny))
  for(let j=0;j<7;j++){
   const u=R(-8,8),v=R(-r,r),a=R(.45,1.5)
   oval(u,v,a*1.85,a*.59,pick(['#78441958','#fff1af6c','#ac62234a','#7945214a']))
  }
  if(i%8===2&&rand()>.38){
   const u=R(-3,3),v=sin(i*.24)*r*.2
   c.beginPath();c.ellipse(u,v,2.3,1.9,.14,-2.1,2.1);brush(1.18,'#80431d66')
   ln(u-1,v+2,u+1.4,v+2,'#ffda87a6',.8)
  }
  c.restore()
 }
 if(map.osu)for(const reverse of [false,true]){
  const bank=reverse?spine.slice().reverse():spine
  const mouth=bank.findIndex(({x,y})=>{const pt=map.point([x,y]);return !outside(pt.x,pt.y)})
  if(mouth<1)continue
  const a=bank[0],b=bank[mouth]
  const len=dist(a,b)
  c.save()
  c.translate(a.x,a.y);c.rotate(atan2(b.y-a.y,b.x-a.x))
  rect(-12,-r*2,len+13,r*4,grad(0,0,len,0,['#28541aff','#386220bb','#88932943','#94962300']))
  c.restore()
 }
 })
 c.setTransform(1,0,0,1,0,0)
 c.drawImage(pathLayer,left,top);pathLayer.width=1
 c.restore()
 for(const p of spine){
  if(rand()<.6){
   const [x,y]=at(p,pick([-1,1])*(r+R(-1,2)))
   if(rand()<.73){
    oval(x,y,R(1.4,3.9),1.4,'#3b471d6b')
    pineGrass(x,y,R(2.8,8.2))
   }
   else shoreStone(x,y,R(1.8,4.2),R(-.28,.3))
  }
 }
}
function pineGrass(x,y,s,winter=map?.winter){
 if(winter){oval(x,y,s*.68,s*.28,'#b6d6e7');oval(x-1,y-1,s*.60,s*.24,'#fff');return}
 const bend=R(-.43,.43)*s
 for(let j=-2;j<=2;j++){
  const h=R(.7,1.4)*s,u=x+j*s*.1
  const tip=x+bend+j*s*.49
  c.beginPath();c.moveTo(u-.16*s,y)
  c.quadraticCurveTo(u-.17*s,y-h*.72,tip,y-h+abs(j)*s*.24)
  c.quadraticCurveTo(u+.19*s,y-h*.48,u+.2*s,y)
  flood(j%2?'#608e01':'#97c509')
 }
}
function shoreProfile(pts){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 const x=min(...xs),y=min(...ys),w=max(...xs)-x,h=max(...ys)-y
 const path=smoothPath(pts.map(([x,y])=>({x,y})),true)
 const clockwise=path.reduce((sum,p,i)=>i?sum+p.y*path[i-1].x-p.x*path[i-1].y:0,0)>0?1:-1
 return {x,y,w,h,path,clockwise}
}
function edgeDetail(profile,spacing,paint){
 const {path,clockwise}=profile
 let left=0
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],d=dist(a,b)
  if(!d)continue
  left-=d;if(left>0)continue
  const nx=(b.y-a.y)*clockwise/d,ny=(a.x-b.x)*clockwise/d
  paint(a.x,a.y,nx,ny)
  left=spacing*R(.6,1.5)
 }
}
function pineSand(pts){
 const rim=shoreProfile(pts),{x,y,w,h}=rim,s=clamp(min(w,h)/68,.72,1.2)
 const inkWidth=.5*clamp(3.6*s,3,4.1)
 c.save()
 c.lineJoin='round';c.lineCap='round'
 pineCurve(pts)
 brush(inkWidth+2.5,'#1a110e41')
 flood(grad(x,y,x+w*.35,y+h,['#bb743a','#edb760','#f8d487','#ffe2a0','#f1b258']))
 c.save();c.clip()
 glow(x+.55*w,y+.65*h,max(w,h)*.6,'#fff5bdae')
 // Build a shallow bowl directly from the outline. Each inset follows
 // the concave pockets as well as the broad lobes of the sand.
 for(let i=0;i<6;i++){
  const u=R(.13,.88),v=R(.12,.9)
  glow(x+w*u,y+h*v,w*R(.15,.43),i%2?'#fff5b369':'#dc882b33')
 }
 c.save();c.translate(x+w*.5,y+h*.55);c.rotate(-.31)
 const r=hypot(w,h)*.6
 for(let row=-r;row<r;row+=R(4.2,6.2)*s){
  // The rake bows downhill across the floor, with a few broken strokes.
  const sag=s*(7+5*cos(row*.058)),tilt=s*sin(row*.037)*8
  const k=R(-.55,.1)
  for(const [shift,tint] of [[1.13*s,'#fff6c896'],[0,'#b368253c']]){
   const v=row+shift
   c.beginPath();c.moveTo(-r,v-tilt)
   c.bezierCurveTo(-.41*r,v+sag,r*k,v+sag,r,v+tilt-3*s)
   brush(s,tint)
  }
 }
 c.restore()
 // Light from upper left. The back bank falls into shadow, while
 // the near slope turns up into the light.
 for(let i=14;i>=1;i--){
  const t=i/14
  pineCurve(pts)
  brush(s*(3+27*t),grad(x+w*.25,y,x+w*.68,y+h,
    ['#78361224','#b16a2119','#cf7d1a0b','#fff9c920','#ffffe329']))
 }
 for(let i=9;i>=1;i--){
  const t=i/9
  pineCurve(pts.map(([a,b])=>[a+3.6*s*t,b+9*s*t]))
  c.rect(x+w+32,y-32,-w-64,h+64)
  c.fillStyle='#63280b1f';c.fill('evenodd')
 }
 for(let i=0;i<w*h/20;i++){
  const a=x+w*rand(),b=y+h*rand(),d=R(.3,1.08)*s
  oval(a,b,d,d*.67,pick(['#97511f59','#ce792551','#fff8bea8','#e196405d']))
  if(i%8===0)oval(a+.6,b-.72,d*.92,d*.54,'#fff6bfcd')
 }
 edgeDetail(rim,4,(u,v,nx,ny)=>{
  const t=s*R(2.1,7.2),a=u-nx*t,b=v-ny*t
  const dark=ny+.38*nx<0
  ln(a,b,a-ny*R(1,3),b+nx*R(1,3),dark?'#5527106b':'#d6822a81',s*R(.74,1.64))
  oval(a+.5*s,b-s,s*.82,s*.55,dark?'#fdb751c4':'#fffed3ef')
 })
 pineCurve(pts)
 brush(inkWidth+3.7*s,grad(x+w*.2,y,x+w*.7,y+h,['#593115','#a96125','#ffedaf','#fff9cd']))
 c.restore()
 edgeDetail(rim,9,(a,b,nx,ny)=>{
  if(rand()<.29)pineGrass(a+nx*3,b+ny*3,R(2,4.5)*s)
  else oval(a+nx*3.2,b+ny*3.2,R(.5,1.1)*s,s*.77,'#ffe09d93')
 })
 // A final unbroken ink line keeps even the smallest traps readable.
 pineCurve(pts);brush(inkWidth,'#090706')
 c.restore()
}

function puttingSurface(surface){
 const {x,y,w,h}=shoreProfile(surface),d=min(w,h)
 // A rounded collar, short cross-cut grass and a light-catching back lip.
 pineCurve(surface)
 brush(14,'#3a7704ae');brush(8,'#285803');brush(5,'#4a8a06')
 flood(grad(x,y,x+w*.48,y+h,['#86c50a','#b1e62a','#9ed615','#91ca0a']))
 c.save();c.clip()
 const spacing=clamp(d*.15,13,29)
 for(const sign of [-1,1]){
  c.save();c.translate(x+w/2,y+h/2);c.rotate(sign*.72)
  for(let i=-16;i<17;i++){
   rect(i*spacing*2,-h-w,spacing,2*(h+w),sign===1?'#fff98124':'#599b0a1e')
   ln(i*spacing*2,-h-w,i*spacing*2,h+w,'#fbff8d30',.8)
  }
  c.restore()
 }
 glow(x+w*.29,y+h*.33,w*.7,'#eaff4c41')
 for(let i=0;i<w*h/28;i++){
  const u=R(x,x+w),v=R(y,y+h),r=R(.42,1.36)
  ln(u,v,u+1.5*r,v-.78*r,pick(['#ebfa754f','#6699093a','#82b10650','#e7ff8544']),r*.78)
 }
 pineCurve(surface)
 brush(17,'#68a11524')
 brush(9,grad(0,y,0,y+h,['#427807a6','#6b991024','#ecff7ebf']))
 brush(2.3,grad(0,y,0,y+h,['#244908c0','#437008ae','#39650ad9']))
 c.restore()
}
// Draw the drop at Pocket Pines below the existing playing surfaces.
// Each small bench has a sunlit turf lip and fractured stone risers.
function pocketBanks(){
 const keep=rand;rand=rng(64173)
 c.save()
 for(const [x,y,w,h,depth] of [[243,784,79,71,24],[181,1596,53,43,32]]){
  const rim=Array.from({length:26},(_,j)=>{
   const a=j*TAU/26,r=R(.965,1.05)
   return [x+w*r*cos(a),y+h*r*sin(a)]
  })
  gladeShadow(x+7,y+depth,w*1.34,h*1.26,'#0c2600e5')
  poly(rim.flatMap(([u,v])=>[u,v+depth]),'#272020');brush(5,'#22200e')
  for(let j=0;j<13;j++){
   const [u,v]=rim[j],[a,b]=rim[j+1],z=R(.3,.68),m=a+(u-a)*z
   poly([a,b,u,v,u+2,v+depth-3,m,b+(v-b)*z+depth,a-2,b+depth-3],pick(['#665243','#736151','#4d4342']))
   brush(1.7,'#281e1e')
   poly([a,b,m,b+4,m-3,b+depth-6,a,b+depth-3],pick(['#a38e64','#ae8c5b','#938263']))
   ln(a,b+4,m-3,b+6,'#dec582',1.7)
   if(j%2===0)pineGrass(a,b+depth,R(5,9))
  }
  poly(rim.flat(),'#58860c');brush(4,'#20320b')
  poly(rim.flatMap(([u,v])=>[u,v-3]),'#73ac0c');brush(1.8,'#b5d84c')
  for(let j=0;j<13;j+=2){
   const [a,b]=rim[j];pineGrass(a,b+1,6)
   oval(a,b+5,3.7,2,'#294410');oval(a-1,b+3,3.4,2.5,'#72a915')
  }
 }
 c.restore();rand=keep
}
// Paint the cliffs into the cached ground pass. Both the rock and the
// smaller breaks use the same valley mask as the mountain renderer.
function ravineLayer(){
 if(!map.chasm)return
 const {pits,deck}=map.chasm,keep=rand
 rand=rng(map.seed*327)
 c.save()
 c.beginPath();valleyPath();c.clip()
 for(const p of pits)brokenSod(p)
 for(const p of pits){
  if(!p.island){ravineWall(p);continue}
  // Leave the live terrain visible through the inner ring. The pin,
  // putting surface and mowing pattern all use the usual course renderer.
  c.save()
  exceptBank(p.island.pts)
  ravineWall(p)
  c.beginPath();traceBank(p.pts);c.clip()
  ravineWall(p,true)
  c.restore()
  if(p.shape==='isle'&&!map.winter)goldleafFootbridge()
 }
 if(deck)hangingBridge(deck)
 c.restore()
 rand=keep
}

function traceBank(pts){
 c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 c.closePath()
}
function exceptBank(pts){
 c.beginPath();c.rect(-1000,-1000,5000,5000)
 traceBank(pts);c.clip('evenodd')
}
// A narrow footbridge from the layup to the collar, deliberately kept
// separate from map.chasm.deck, which defines playable cart bridges.
function goldleafFootbridge(){
 const top=[330,451],end=[308,628]
 const a=end[0]-top[0],b=end[1]-top[1],scale=.46
 const len=hypot(a,b)/scale,half=33
 c.save()
 c.translate(...top);c.rotate(-atan2(a,b));c.scale(scale,scale)
 hangingBridge({half,width:half*2,start:0,end:len,len,
  point:(y,x=0)=>[x,y],pts:[[-half,0],[half,0],[half,len],[-half,len]]})
 c.restore()
}

// Build the wall from uneven beds of slate. The far wall shows more
// exposed stone than the near one. The top edge is always the survey line.
function ravineWall(pit,island=false){
 const {x:cx,y:cy,w,h}=pit,unit=clamp(min(w,h)/380,.46,1)*(island ? .79 : 1)
 const pts=island?pit.island.pts.slice().reverse():pit.pts
 const rim=pts.flat()
 const between=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
 const face=(a,b,d,e,col)=>poly([...a,...b,...d,...e],col)
 const voidColor='#030d1d'
 c.save()
 // Keep the actual lawn, stripes and trail visible right up to the cut.
 if(!island){
  poly(rim,voidColor)
  brush(27*unit,'#0b170b13')
  brush(15*unit,'#1021102e')
  brush(8*unit,'#1b1c1261')
  brush(4*unit,'#171712')
  c.clip()
  const down=c.createRadialGradient(cx,cy+h*.095,0,cx,cy,max(w,h)*.58)
  down.addColorStop(0,'#020b19');down.addColorStop(.53,voidColor)
  down.addColorStop(1,'#0e2033');flood(down)
 }
 // The sides of a pillar face out toward the drop. Light the front
 // strata and taper them down into shadow, clear of the opposite wall.
 const depth=pit.island ? .52 : pit.shape==='switch' ? .55 : pit.shape==='crescent' ? .70 : 1
 // Each joint has a shallow shelf, a broken column and a taper in shadow.
 const joints=pts.map(([x,y],i)=>{
  const deep=R(.8,1.21)
  const dx=(cx-x)*(island ? .21 : .395*depth)*deep
  const dy=(island?h*.211:((cy-y)*.425+h*.105)*depth)*deep
  const reach=hypot(dx,dy)||1
  const point=(t,lean)=>[x+dx*t+dy/reach*lean,y+dy*t-dx/reach*lean]
  const shelf=R(.14,.39),split=R(.44,.76)
  const lean=R(-1,1)*min(12*unit,reach*.16)
  return {lip:[x,y],ledge:point(shelf,lean),cleft:point(split,lean*1.35),foot:point(1,-lean*.7),
   clay:point(min(.18,R(7,17)*unit/reach),0)}
 })
 // Set deep, continuous shadows behind the individual planes.
 for(let i=0;i<joints.length;i++){
  const a=joints[i],b=joints[(i+1)%joints.length]
  if(island&&b.lip[0]>a.lip[0])continue
  face(a.lip,b.lip,b.foot,a.foot,grad(...a.lip,...a.foot,['#1d2938','#0e1c30',voidColor]))
 }
 const sides=[]
 for(let i=0;i<joints.length;i++){
  const a=joints[i],b=joints[(i+1)%joints.length]
  const vx=b.lip[0]-a.lip[0],vy=b.lip[1]-a.lip[1],d=hypot(vx,vy)||1
  const facing=(vx*(a.foot[1]-a.lip[1])-vy*(a.foot[0]-a.lip[0]))/d
  if(facing<1)continue
  const sun=clamp((.36*vy+.54*vx)/d+.36+R(-.31,.25),0,1)
  const shade=clamp(sun*(.67+.32*cos(i*.87)),0,1)
  const slate=t=>'rgb('+slopePaint([[24,37,53],[59,74,94],[119,133,151]],clamp(t,0,1)).map(round).join(',')+')'
  const panel=[...a.lip,...b.lip,...b.ledge,...b.cleft,...b.foot,...a.foot,...a.cleft,...a.ledge]
  const edge=between(a.lip,b.lip,R(.23,.8)),elbow=between(a.ledge,b.ledge,R(.21,.75))
  const point=between(a.foot,b.foot,R(.1,.88))
  const light=slate(.24+shade*.73),dark=slate(shade*.29)
  poly(panel,grad(...a.lip,...a.foot,[light,slate(shade*.73),dark,'#0a182b',voidColor]))
  // Long chisel cuts, broken seams and a narrow sunward edge.
  if(rand()<.6){
   face(a.lip,edge,elbow,a.cleft,'#08122343')
   poly([...b.lip,...b.ledge,...elbow],shade>.49?'#cad6d735':'#18223784')
  }else{
   face(edge,b.lip,b.ledge,elbow,'#030e1d55')
   poly([...a.ledge,...elbow,...a.cleft],'#a0acb324')
  }
  poly([...a.cleft,...b.cleft,...point,...a.foot],'#020b1945')
  if(d>9*unit&&rand()<.56){
   const k=between(a.ledge,b.ledge,R(.2,.65))
   const shelf=between(b.ledge,b.cleft,R(.03,.24))
   poly([...a.ledge,...b.ledge,...shelf,...k],'#081628aa')
   ln(...a.ledge,...k,'#b4c6cf56',1.65*unit)
  }
  // A lip catches the light along a fault. Break the plane before it
  // vanishes so the columns don't all taper straight toward the center.
  if(d>10*unit&&rand()<.68){
   const low=between(a.ledge,a.cleft,R(.12,.89)),tip=between(b.ledge,b.cleft,R(.0,.66))
   const mid=between(low,tip,R(.25,.7)),step=between(mid,point,R(.047,.124))
   poly([...low,...mid,...step,...tip,...between(b.cleft,point,.3),...a.cleft],'#03111e52')
   poly([...low,...mid,...step,...tip,...between(mid,point,.11)],'#020e20a0')
   ln(...low,...mid,'#9db1c33b',1.4*unit)
   if(rand()<.6){
    const foot=between(a.cleft,point,.22)
    poly([...step,...between(mid,point,.093),...foot,...a.cleft],'#93aec215')
   }
  }
  if(d>=12*unit&&rand()<.65){
   const k=between(edge,elbow,R(.43,.78))
   poly([...edge,edge[0]+R(1.5,4)*unit,edge[1],...k,...between(elbow,point,.14)],'#071220a8')
   ln(...edge,...k,'#101524a8',.9*unit)
  }
  const t=between(a.cleft,a.foot,R(.25,.93))
  poly([...a.lip,...between(a.lip,b.lip,R(.03,.16)),...a.ledge,...between(a.cleft,b.cleft,.065),...t,...a.cleft,...a.ledge],'#020d1bad')
  ln(...a.lip,...a.ledge,'#09111cc7',unit*R(.85,2))
  sides.push({a,b,d,vx,vy})
 }
 // Soil is visible on the exposed face only. The shallow broken band
 // sits below the lip, leaving the grass above it completely untouched.
 for(const {a,b,d,vx,vy} of sides){
  if(vx<-.28*d)continue
  const l=between(a.clay,b.clay,R(.18,.72))
  const base=between(b.lip,b.clay,.36)
  const sand=pick(['#85532e','#775036','#93603a','#70462b'])
  face(a.lip,b.lip,b.clay,a.clay,sand)
  poly([...b.clay,...l,...base],'#452d24af')
  ln(...a.clay,...b.clay,'#201917',2.25*unit)
  if(d>8*unit){
   const top=between(a.lip,b.lip,.56)
   poly([...a.lip,...top,...l,...between(a.lip,a.clay,.35)],'#db985037')
   ln(...a.lip,...between(a.clay,b.clay,.15),'#422519b8',1.7*unit)
   if(rand()<.105)cliffRoots(l,unit)
   if(d>15*unit){
    for(let j=0;j<4;j++){
     const f=rand(),[x,y]=between(between(a.lip,b.lip,f),between(a.clay,b.clay,f),R(.28,.73))
     oval(x,y,R(.55,2)*unit,.78*unit,j%2?'#2f251a96':'#f4b66582')
    }
   }
  }
 }
 c.restore()
 // One broken ink line joins soil and turf. Grass tufts are limited to
 // patches of uncut ground, away from the planks and the track.
 c.beginPath()
 for(const [x,y] of pts)c.lineTo(x,y)
 c.closePath()
 if(map.winter){brush(8.1*unit,'#1c4262');brush(5.2*unit,'#f3ffff');return}
 brush(3.8*unit,'#17170f')
 for(const {a,b,d,vx,vy} of sides){
  const [x,y]=a.lip
  if(d>8*unit&&rand()<.57&&!touchesTrack(x,y,14)){
   const sample=map.point([x+vy*5/d,y-vx*5/d])
   if(baseGround(sample.x,sample.y)!==0)continue
   const w=R(4.5,11)*unit
   // Let fingers of the bank project over the soil, and break up long
   // stretches of rim with the same short grass used by the rough.
   if(d>16*unit&&vx>0){
    c.save()
    c.globalAlpha=.76
    const [mx,my]=between(a.lip,b.lip,.45)
    c.drawImage(tuftBrushes[pick([0,2,7,9,10,13])],mx-1.5*w,my-1.16*w,3*w,1.86*w)
    c.restore()
   }else if(rand()<.58){
    c.save();c.globalAlpha=.75;pineGrass(x,y,w);c.restore()
   }
  }
 }
}
function cliffRoots([x,y],unit){
 c.save()
 c.translate(x,y);c.scale(unit,unit)
 const l=R(14,31),k=R(-7,8)
 c.scale(rand()<.5?1:-1,1)
 for(const [ink,width] of [['#201715',4.2],['#95653d',1.8]]){
  c.beginPath()
  c.moveTo(0,-3);c.lineTo(-1,l*.24);c.lineTo(k,l*.46)
  c.quadraticCurveTo(k+5,l*.71,k-2,l)
  c.moveTo(-1,l*.24);c.lineTo(-7,l*.43);c.lineTo(-9,l*.74)
  brush(width,ink)
 }
 c.restore()
}


function looseStone(x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
 oval(.12,.36,1.2,.68,'#10190a66')
 poly([-1,.22,-.83,-.51,-.22,-.86,.65,-.58,1,.08,.48,.68,-.42,.75],'#474448')
 brush(.24,'#211b17')
 poly([-.92,.23,-.79,-.45,-.19,-.76,.6,-.53,.31,-.12,-.43,.29],'#b7a78b')
 poly([.63,-.5,.92,.06,.45,.57,.28,-.11],'#756e61')
 ln(-.7,-.44,-.2,-.71,'#f8db9e',.115)
 c.restore()
}
// A few branching seams and stones tie each break to the surrounding turf.
function brokenSod(p){
 function available(x,y){
  if(touchesTrack(x,y,16)||valleyMargin(x,y)>-15)return false
  const q=map.point([x,y])
  return ground(q.x,q.y)===0
 }
 function fissure(x,y,angle,len,width,fork){
  let at=[x,y],dir=angle
  const side=[at],other=[at]
  for(let j=1;j<=6;j++){
   dir=angle+R(-.54,.54)
   const u=at[0]+len/6*cos(dir),v=at[1]+len/6*sin(dir)
   if(!available(u,v))break
   const t=width*(1-j/6),dx=t*sin(dir),dy=-t*cos(dir)
   side.push([u+dx,v+dy]);other.push([u-dx,v-dy])
   if(fork&&j===3)fissure(u,v,dir+(rand()<.5?-1:1)*R(.54,1.24),.46*len,width*.56,false)
   at=[u,v]
  }
  if(side.length<3)return
  const last=side.length-1
  side[last]=other[last]=at
  poly(side.concat(other.slice().reverse()).flat(),'#1e1c17')
  for(let i=1;i<side.length;i++){
   const a=side[i-1],b=side[i]
   ln(a[0],a[1]-1.2,b[0],b[1]-1.2,'#d1994a94',1.5)
   if(i<4)ln(a[0],a[1],b[0],b[1],'#704124',2.5)
  }
 }
 const ring=p.pts,small=p.w<400
 const tip=(n)=>ring.reduce((a,b)=>(a[0]-p.x)*n>(b[0]-p.x)*n?a:b)
 for(const sign of [-1,1]){
  const [x,y]=tip(sign)
  fissure(x-sign*9,y,p.angle+(sign<0?PI:0),small?R(53,98):R(77,125),small?4:6,true)
 }
 let until=0
 for(let i=0;i<ring.length;i++){
  const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length]
  until-=hypot(u-x,v-y)
  if(until>0)continue
  until=small?R(58,110):R(90,160)
  const a=atan2((y-p.y)*p.w,(x-p.x)*p.h)
  if(rand()<.31&&available(x,y))fissure(x-9*cos(a),y-9*sin(a),a+R(-.46,.46),small?R(39,70):R(50,112),small?4:6,true)
  for(let j=0;j<3;j++){
   const dx=x+cos(a)*R(9,35)+R(-24,24),dy=y+sin(a)*R(9,30)+R(-12,12)
   if(!available(dx,dy))continue
   if(j===1&&rand()<.76)pineGrass(dx,dy,R(6,11))
   else looseStone(dx,dy,R(2,small?4.75:7.2),R(-.7,.7))
  }
 }
}
// Each plank, anchor and handrail follows the road's local direction.
function hangingBridge(deck){
 const {half:a,width:w,point:pos,start,end,len}=deck
 const n=round(len/18),step=len/n,piers=max(3,round(len/119))
 const piery=i=>start+10+i*(len-20)/piers
 const path=(d,from,to,side)=>{
  c.beginPath()
  for(let i=0;i<=d;i++){
   const p=pos(from+(to-from)*i/d,side)
   if(!i)c.moveTo(...p);else c.lineTo(...p)
  }
 }
 c.save()
 c.save();c.translate(10,15)
 poly(deck.pts.flat(),'#0a0b11a0');brush(15,'#07080f4a');c.restore()
 for(const y of [start+8,end-8])for(const side of [-1,1]){
  const [x,v]=pos(y,side*a)
  for(const [u,b,r] of [[15,8,12],[5,-7,15],[21,-9,8],[3,15,9],[29,4,5]]){
   looseStone(x+side*u,v+b,r,R(-.4,.4))
  }
  pineGrass(x+side*24,v+15,12)
 }
 poly(deck.pts.flat(),'#351b13');brush(9,'#211510')
 for(const side of [-1,1]){
  path(n,start,end,side*(a-2))
  brush(15,'#27160f');brush(9,'#814317');brush(5,'#b65d26')
 }
 for(let i=0;i<n;i++){
  const top=start+i*step,bottom=top+step,edge=a+R(-1,1)
  const q=[pos(top,-edge),pos(top,edge),pos(bottom,edge),pos(bottom,-edge)]
  const [x,y]=pos(top+step/2)
  const hue=pick(['#b86628','#ae5722','#c07432','#c57936','#b45c24'])
  poly(q.flat(),grad(x-a,y,x+a,y,['#693318',hue,'#e69d4e',hue,'#643219']))
  brush(2.3,'#371a0c')
  ln(...pos(top+2,-a+2),...pos(top+2,a-2),'#ffcf76',2.1)
  ln(...pos(bottom-2,-a+2),...pos(bottom-2,a-2),'#743516',2)
  for(let m=0;m<8;m++){
   const b=R(-a+6,a-19),k=R(top+3,bottom-3),l=min(a-4,b+R(7,37))
   c.beginPath();c.moveTo(...pos(k,b))
   c.quadraticCurveTo(...pos(k+R(-3,3),(b+l)/2),...pos(k+R(-1,1),l))
   brush(R(.68,1.45),m%2?'#ffdc8a84':'#77311087')
  }
  if(i%4===2){
   const [u,v]=pos(top+.56*step,R(-a*.4,a*.45))
   oval(u,v,6,2.5,'#8b431e');oval(u-.5,v,3.8,1.3,'#e7974a')
  }
  for(const side of [-1,1]){
   const [u,v]=pos(top+.52*step,side*(a-11))
   oval(u,v,2.6,2.5,'#47200f');oval(u-.3,v-.7,1.6,1.3,'#ffda83')
  }
 }
 for(const s of [-1,1]){
  const off=s*(a-2)
  path(n,start,end,off);brush(10,'#371d11');brush(6,'#91521c')
  for(let i=1;i<=piers;i++){
   const h=piery(i-1),t=piery(i)
   const [x,y]=pos(h,off),[u,v]=pos(t,off)
   const [m,z]=pos((h+t)/2,off-s*8)
   for(const [dy,weight,color] of [[1,7,'#2c140da6'],[-8,8,'#2e1a11'],[-8,4.8,'#bc822e'],[-9.5,1.8,'#ffdb78']]){
    c.beginPath();c.moveTo(x,y+dy-8);c.quadraticCurveTo(m,z+dy+12,u,v+dy-8);brush(weight,color)
   }
  }
  for(let i=0;i<=piers;i++){
   const [x,y]=pos(piery(i),off),anchor=i===0||i===piers,r=anchor?13:9
   oval(x+4,y+6,r+3,r*.7,'#2918089e')
   rect(x-r,y-17,2*r,23,'#28130e')
   rect(x-r+2,y-16,2*r-4,19,'#7a3c1b')
   rect(x-r+3,y-15,r*.56,17,'#d17a30')
   for(let j=0;j<3;j++)ln(x-r,y-8+3*j,x+r,y-5+3*j,j===2?'#6b3012':'#e7ad54',2.3)
   for(const [size,col] of [[1.08,'#291508'],[.86,'#f7bb5d'],[.68,'#97511d'],[.51,'#de8534'],[.27,'#974219']])oval(x,y-16,size*r,size*r*.82,col)
   if(anchor){
    glow(x,y-24,36,'#ffb32369')
    poly([x-8,y-19,x-8,y-36,x,y-39,x+8,y-36,x+8,y-19,x,y-16],'#ffcf48');brush(3,'#321a11')
    rect(x-3,y-33,6,12,'#fff4a6')
    poly([x-11,y-35,x,y-46,x+11,y-35,x,y-32],'#8c4d27');brush(2.8,'#281711')
    ln(x-6,y-37,x,y-43,'#ec9e4e',2)
   }
  }
 }
 c.restore()
}


function pineGreens(){
 const pad=map.pads
 const island=map.chasm?.pits.find(p=>p.island?.cut)?.island
 if(island){
  c.save();exceptBank(island.pts)
  pineCut(map.fields,true,false);c.restore()
  pineCut([island.cut],true,false)
 }else pineCut(map.fields,true,false)
 if(!map.hollow)puttingSurface(map.green)
 for(const trap of map.traps)pineSand(trap)
 if(map.hollow){collarBank(map.green);puttingSurface(map.green)}
 for(let i=0;i<pad.length;i++){
  if(i===playingPad())continue
  const [x,y,w,h,d=0]=pad[i]
  c.save();c.translate(x,y);c.rotate(d*PI/180)
  const r=min(10,w*.14)
  const tapered=map.taper&&i===0
  if(tapered){c.rotate(-d*PI/180);c.translate(-x,-y);pineCurve(map.taper)}
  else{c.beginPath();c.roundRect(-w/2,-h/2,w,h,r)}
  brush(20,'#3b75045e');brush(11,'#416f00');brush(6,'#183901')
  flood('#93d004')
  c.save();c.clip();if(tapered)c.translate(x,y);c.rotate(.72)
  for(let j=-3;j<=4;j++)rect(j*38,-160,21,320,'#a8de0e')
  c.restore()
  if(tapered){pineCurve(map.taper);c.translate(x,y);c.rotate(d*PI/180)}
  else{c.beginPath();c.roundRect(-w/2+2,-h/2+2,w-4,h-4,r-1)}
  brush(2,'#cbf12b')
  const single=layoutIndex()===16
  const offsets=[null,[25,30,19],[29],[25,30,20],[15,14,14,26,8,5],[0,0,3,0],[2,0,1],[17,33,31,11],[37],[-83,31,26],[22,20],[16,34],[13,13,12,12,8],[2],[-2],[2],[2,2,6,4],[11]]
  const bright=['#0ac0f5','#fff','#ffe924','#ff2710'][i],deep=['#003374','#8699a6','#ed8100','#8a0000'][i]
  for(const side of single?[0]:[-1,1]){
   const u=map.pineglass?w*.275*side:side*(tapered?34:clamp(w*.192,9,22)),v=map.pineglass?(i===2?1:i===1?22:0):map.osu?(i?0:21):map.hollow?0:offsets[layoutIndex()][i]
   if(tapered)c.translate(1,0)
   if(single)c.scale(1.33,1.33)
   oval(u+3,v+5,9,5.5,'#11310082')
   oval(u,v,7.7,7.7,'#042d25')
   oval(u,v-.3,6,6,pineRadial(u-2,v-3,9,single?['#fff',bright,deep]:['#acefff','#0ac0f5','#004f9b','#003374']))
   oval(u-2,v-2.3,2.3,2,'#f5fffc')
  }
  c.restore()
 }
 if(layoutIndex()===17){
  for(const x of [246,268]){
   oval(x,1443,8,8,'#032f2a');oval(x,1443,6,6,'#008dce');oval(x-2,1441,2.5,2.4,'#fff')
  }
  oval(559,1008,12,12,'#aad44c')
 }
}
function reeds(x,y,s){
 for(let j=-2;j<=2;j++){
  const a=x+j*2.6*s,b=y+sin(j*4)*2*s,d=R(7,16)*s
  const u=a+j*R(.6,2)*s
  ln(a,b,u,b-d,'#364514',1.65*s)
  ln(a-.38,b,u-.4,b-d,'#a7b238',.78*s)
  if(j%2===0){
   ln(u,b-d,u+.6,b-d-4*s,'#583017',2.6*s)
   oval(u,b-d-4*s,.69*s,.9*s,'#e9a344')
  }
 }
}
function shoreStone(x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a)
 c.scale(r,r)
 const rock=[[-.99,.1],[-.75,-.57],[-.2,-.75],[.64,-.61],[1,.07],[.54,.63],[-.52,.7]]
 const colors=pick([['#594124','#997447','#d8b777','#ffdf96'],['#63512e','#a5885b','#d3bd8d','#ffeca3'],['#293425','#746b43','#ada66a','#e9d282']])
 pineCurve(rock);brush(.42,'#172811');flood(colors[0])
 poly([-.94,.04,-.74,-.52,-.14,-.74,.58,-.58,.91,.01,.33,.25,-.38,.48],colors[1])
 poly([-.89,-.01,-.66,-.52,-.12,-.68,.36,-.53,.18,-.11,-.39,.24],colors[2])
 poly([-.81,-.12,-.55,-.51,-.15,-.65,.18,-.55,-.31,-.38],colors[3])
 c.restore()
}
// Draw the headwaters and mouth as one channel inside the surveyed shore.
// The moving highlights follow the current from the spring to the pool.
let brookFlow=[]
function brookDetail(){
 const path=map.spring
 brookFlow=smoothPath(path.map(([x,y])=>({x,y})))
 for(const [width,ink] of [[34,'#0a8ebd74'],[25,'#116dab94'],[13,'#0a599570']]){
  pineCurve(path,false);brush(width,ink)
 }
 for(let i=1;i<brookFlow.length-20;i+=I(6,11)){
  const p=brookFlow[i],q=brookFlow[i+8],len=dist(p,q)||1
  const tx=(q.x-p.x)/len,ty=(q.y-p.y)/len
  const shift=R(-14,14)
  c.save();c.translate(p.x-ty*shift,p.y+tx*shift);c.rotate(atan2(ty,tx))
  c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(4,-1.9,20,2.7,R(21,33),0)
  brush(R(1.2,2.3),pick(['#7becebbb','#b9ffefcd','#05cdd1aa']))
  if(i%2)surfGlint(3,4,6,'#8dd7e8a3')
  c.restore()
 }
 // A pair of little rock shelves break up the flow. White foam sits
 // downstream of the stones and fades away in the spreading pool.
 for(const [x,y,a,n] of [[619,48,2.49,12],[324,223,2.07,14],[210,373,2.02,17]]){
  c.save();c.translate(x,y);c.rotate(a)
  for(const j of [-1,1]){
   const dy=j*n
   oval(-1,dy,12,7,'#062f4e81')
   shoreStone(-3,dy,6.7,-a+.34);shoreStone(-8,dy+.5*j*n,9.6,-a-.14)
   for(let k=0;k<8;k++){
    const r=R(1.6,4.7)
    oval(R(2,10),dy+R(-5,5),r,r*.65,k%3?'#8dedf4':'#d8fffc')
   }
   for(let k=0;k<8;k++)oval(R(11,35),dy+R(-8,6),R(.9,2.4),1.3,'#b2ffffcb')
  }
  c.restore()
 }
 for(const [x,y,scale] of [[96,468,.96],[247,551,.87],[109,689,1],[161,773,.78]]){
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(let j=0;j<5;j++){
   const u=cos(j*2.6)*(8+j*5),v=sin(j*2.6)*(6+j*3),r=R(6,11)
   oval(u,v+3,r+1,r*.64,'#03294896')
   c.beginPath();c.ellipse(u,v,r,r*.7,-.24,.18,TAU-.42);c.lineTo(u,v);c.closePath()
   brush(1.8,'#113c33');flood(j%2?'#76af33':'#8fc749')
   if(j<2){
    for(let k=0;k<6;k++)oval(u+cos(k*TAU/6)*3,v+sin(k*TAU/6)*2-3,2.6,2.1,'#fff4d6')
    oval(u,v-3,2.1,1.7,'#ffad20')
   }
  }
  c.restore()
 }
}
function brookCurrent(){
 if(!map.spring||!brookFlow.length||reduceIdle?.matches)return
 c.save();c.lineCap='round'
 for(let i=0;i<21;i++){
  const t=(courseTime*.106+i*.618034)%1
  const k=floor(t*(brookFlow.length-6)),a=brookFlow[k],b=brookFlow[k+5]
  const d=dist(a,b)||1,off=sin(i*145+courseTime*.83)*7
  const x=(a.y-b.y)/d*off,y=(b.x-a.x)/d*off
  const p=map.point([a.x+x,a.y+y]),q=map.point([b.x+x,b.y+y])
  c.globalAlpha=.72*sin(t*PI)
  ln(p.x,p.y,q.x,q.y,'#c5fffb',.39)
  oval(q.x,q.y,.46,.31,'#efffff')
 }
 c.restore()
}
function forestLake(pts){
 const profile=shoreProfile(pts),{x,y,w,h}=profile
 const s=clamp(min(w,h)/117,.57,1.2)
 pineCurve(pts);brush(22*s,'#22452253');brush(13*s,'#2948219c');brush(7*s,'#253923')
 flood(grad(x,y,x+w*.28,y+h,['#0e4057','#116285','#138b9d','#075881','#092f51']))
 c.save();c.clip()
 // Shallows reflect green from the bank. Offshore the same curves
 // deepen to cobalt, with bands of reflected sky and sheltering trees.
 for(let i=0;i<26;i++){
  const u=x+w*rand(),v=y+h*rand()
  glow(u,v,R(.09,.42)*min(w,h),pick(['#02bde654','#0a315d87','#1c98df68']))
 }
 for(const [r,col] of [[89,'#007fa14a'],[65,'#19b5bb46'],[43,'#25ced086'],[20,'#51e6cc8d']]){
  pineCurve(pts);brush(s*r,col)
 }
 edgeDetail(profile,13,(a,b,nx,ny)=>{
  const deep=R(9,44)*s
  for(let i=0;i<6;i++){
   const d=R(3,deep)
   const u=a-nx*d,v=b-ny*d
   oval(u,v,d*.33,1.7*s,pick(['#3afedc53','#83fbd44c','#02486c44']))
  }
 })
 // A displaced copy of the actual shoreline casts a shadow into the lake.
 for(let i=0;i<4;i++){
  pineCurve(pts.map(([u,v])=>[u+(1+i)*s,v+(2+i*2)*s]))
  brush((9+2*i)*s,'#03263d3d')
 }
 // Reflected tree shapes and broken light in the shallows.
 edgeDetail(profile,13,(a,b,nx,ny)=>{
  const reach=(ny<-.15?R(17,54):R(6,25))*s
  for(let i=0;i<9;i++){
   const d=i*reach/9,px=a-nx*d+R(-4,4),py=b-ny*d
   oval(px,py,R(.35,1)*(13-i)*s,R(1,3)*s,ny<-.15?'#032f3560':'#57cdb854')
  }
 })
 for(let i=0;i<w*h/7000;i++){
  const u=x+rand()*w,v=y+rand()*h
  for(let j=0;j<3;j++){
   c.beginPath();c.ellipse(u,v,(7+j*7)*s,(2+j*2.3)*s,-.09,j*.51,j*.51+2.65)
   brush(.96*s,j===1?'#93efeda4':'#75e8e06e')
  }
 }
 for(let row=y-10;row<y+h+10;row+=R(8,17)*s){
  if(map.spring&&row<393)continue
  for(let a=x-R(0,43);a<x+w+33;a+=R(37,94)*s){
   const v=row+R(-7,7),r=R(11,38)*s
   c.save();c.translate(a,v);c.rotate(R(-.22,.04))
   surfGlint(0,1.5,r,pick(['#01265175','#07448280','#003d8485']))
   surfGlint(-2,0,r*.87,pick(['#51d6f789','#b2fbfa96','#009adc82','#21b6f289']))
   if(rand()<.56)surfGlint(r*.69,4,r*.34,'#baffffa6')
   c.restore()
   const p=map.point([a,v])
   if(ground(p.x,p.y)===6&&rand()<.21)water.push([p.x,p.y,R(0,TAU)])
  }
 }
 if(map.spring)brookDetail()
 pineCurve(pts);brush(s*12,'#07374495');brush(4*s,'#051d31ca')
 // Clear, broken foam at the foot of the bank.
 edgeDetail(profile,22,(a,b,nx,ny)=>{
  const u=a-nx*R(5,11)*s,v=b-ny*R(5,11)*s
  if(rand()<.52)ln(u-ny*7,v+nx*7,u+ny*5,v-nx*5,'#c3ffe6b3',R(1.3,2.8)*s)
  if(!map.spring&&!map.winter&&rand()<.063){
   for(let k=0;k<4;k++){
    const lx=u-nx*11+R(-12,12),ly=v-ny*9+R(-8,8),r=R(3.6,7.8)*s
    oval(lx+2,ly+2,r*1.1,r*.72,'#003d41aa')
    c.beginPath();c.ellipse(lx,ly,r,r*.62,-.13,.26,TAU-.39);c.lineTo(lx,ly);c.closePath()
    brush(1.8*s,'#184129');flood(k%2?'#9bbf31':'#62ac43')
    if(k===0){oval(lx-1,ly-2,3*s,2.4*s,'#fff2cf');oval(lx,ly-2,1.5*s,1.5*s,'#ffad53')}
   }
  }
 })
 c.restore()
 if(map.winter)return
 edgeDetail(profile,26,(a,b,nx,ny)=>{
  const t=atan2(-nx,ny)
  if(rand()<.32){
   for(let i=-1;i<=1;i++){
    const r=R(3,8)*s*(i?.73:1)
    const u=a+nx*5*s-cos(t)*i*8,v=b+ny*5*s-sin(t)*i*8
    oval(u+2,v+3,r*1.23,r*.82,'#08220d88')
    shoreStone(u,v,r,t+R(-.5,.5))
   }
  }else if(rand()<.57){
   if(rand()<.46)reeds(a+nx*3,b+ny*3,s)
   for(let i=-1;i<=1;i++)pineGrass(a+nx*5+i*3,b+ny*5,R(5,13)*s)
  }
 })
}
// Each cell is a complete tree from one of the two supplied sheets.
// The last two coordinates place the roots relative to the crown.
const gladeTrees=[
 [215, 57,29,463,448,.512,.936],    // oak
 [215,589,16,355,463,.493,.946],   // fir
 [215,1018,42,465,422,.494,.942], // willow
 [215,37,512,504,478,.502,.932],   // twisted oak
 [215,594,510,349,476,.475,.944],  // birch
 [215,1006,525,492,453,.485,.945],// cedar
 [216,5,4,620,550,.49,.922],       // old oak
 [216,629,11,637,546,.482,.944],   // weeping willow
 [216,5,562,605,672,.488,.94],     // spruce
 [216,609,574,658,651,.482,.94],   // mossy oak
 [306,0,64,1254,1166,.493,.923] // high oak
]
const crownCache=new Map()
function crownImage(index,shade){
 const key=index+gladeTrees.length*shade
 if(crownCache.has(key))return crownCache.get(key)
 const [sheet,x,y,w,h]=gladeTrees[index],width=384,height=round(width*h/w)
 const image=make(width,height,()=>{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(assets[sheet],x,y,w,h,0,0,width,height)
  // Ambient color is applied to a whole crown, never sliced along OB.
  c.globalCompositeOperation='source-atop'
  if(shade)rect(0,0,width,height,shade===1?'#072e1c2c':'#042d1c60')
  rect(0,0,width,height,grad(0,0,0,height,['#ffce5926','#a9c93811','#15431b24','#2e5a0d4d']))
 })
 crownCache.set(key,image)
 return image
}
// Four hand-drawn varieties per row. The sheet's gutters are uneven.
const shrubCells=[
 [18,80,401,328],[436,87,443,328],[893,78,422,334],[1338,99,422,314],
 [12,476,408,361],[436,520,442,316],[895,520,419,315],[1331,514,432,327]
]
const shrubCache=new Map()
function shrubArt(index,x,y,w,shade=0){
 const key=index+8*shade
 let plant=shrubCache.get(key)
 if(!plant){
  const [sx,sy,sw,sh]=shrubCells[index],width=224,height=round(width*sh/sw)
  plant=make(width,height,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(assets[217],sx,sy,sw,sh,0,0,width,height)
   c.globalCompositeOperation='source-atop'
   rect(0,0,width,height,grad(0,0,0,height,['#ffda3007','#1e5d0d15','#03362373']))
   if(shade)rect(0,0,width,height,shade===1?'#082f213b':'#06292171')
  })
  shrubCache.set(key,plant)
 }
 const h=w*plant.height/plant.width
 c.drawImage(plant,x-w/2,y-h*.97,w,h)
}
function nearWater(p){
 const q=map.point([p.x,p.y]),r=p.w*map.scale*.78
 for(let i=0;i<8;i++){
  const a=i*PI*.25,t=ground(q.x+r*cos(a),q.y+r*sin(a))
  if(t===5||t===6)return true
 }
 return false
}
// Sprites stay upright after the landscape rotates. The ground contact
// therefore moves down the screen from the crown, even on a dogleg.
function rootOffset(kind,w){return w*(kind==='f'?.63:kind==='s'?.24:.37)}
function pineTree({kind,x,y,w,v,species,shade=0},groundPass=false,scene=null){
 if(map?.winter)return winterTree({kind,x,y,w,v,species,shade},groundPass,scene)
 const fir=kind==='f',shrub=kind==='s'
 const base=y+rootOffset(kind,w)
 const vv=groundPass?sprayIndex(groundPass.x,groundPass.y):sprayIndex(x,base)
 c.save();c.imageSmoothingEnabled=true;c.translate(x,base);c.scale(w,w)
 if(shrub){
  c.save();c.translate(.095,-.015);c.scale(.67,.195)
  c.fillStyle=pineRadial(0,0,1,['#041810aa','#0d300d70','#001f1200'])
  c.fillRect(-1,-1,2,2);c.restore()
 }
 if(shrub){
  const size=[.77,.74,.71,.8,.65,.67,.7,.73][v]
  if(groundPass)livingGrove.push({...groundPass,shade,v,shrub:true,width:size*groundPass.w})
  else shrubArt(v,0,0,size,shade)
 }
 else{
  const i=species??(fir?[1,8,1,1,8,1,8][v%7]:[0,6,4,9,5,3,0][v%7])
  const [,,,sw,sh,root,foot]=gladeTrees[i]
  const width=min(1.04,1.36*sw/sh),height=width*sh/sw
  const left=-width*root,top=-height*foot
  const leaf=crownImage(i,shade)
  if(!scene?.crowns){
   castCanopy(leaf,left,top,width,height)
   woodlandFloor(0,0,1,vv,false,shade)
  }
  if(scene?.floor){c.restore();return}
  if(groundPass){
   const d=groundPass.w
   livingGrove.push({...groundPass,species:i,art:crownImage(i,shade),shade,fir,width:width*d,height:height*d,left:left*d,top:top*d})
  }else{
   drawCrown(leaf,left,top,width,height,abs(c.getTransform().a)*width,fir,scene,x,base,false,shade)
   anchorGrass(vv,1,false,shade)
  }
 }
 c.restore()
}
// Radius, lower height and upper height as fractions of the authored
// width and height. Keep the solid interior and leave the wispy tips clear.
const pineSections=[[.074,0,.22],[.345,.22,.45],[.25,.45,.67],[.155,.67,.84],[.064,.84,1]]
const oakSections=[[.095,0,.34],[.32,.34,.46],[.385,.46,.77],[.295,.77,.92],[.15,.92,1]]
function treeObstacle(center,pic,width,height,landscape){
 const kind=pic==='ridgePine'?'f':'o'
 const outline=kind==='f'?pineSections:oakSections
 const layers=outline.map(([r,base,top])=>({r:r*width,base:base*height,top:top*height}))
 return {kind:'tree',pic,width,height,landscape,x:center.x,y:center.y+rootOffset(kind,width),
  layers,r:max(...layers.map(v=>v.r)),artR:layers[0].r}
}
function woodlandTree({x,y,w,kind}){
 const fir=kind==='f',width=w*map.scale
 return treeObstacle(map.point([x,y]),fir?'ridgePine':'broad',width,
  clamp(round(width*(fir?.95:.67)),10,fir?30:24),true)
}
function fairwayObstacle([pic,x,y,r,height]){
 const at=map.point([x,y])
 if(pic==='turret'||pic==='stone')return {pic,...at,r:r*2,artR:r,height,
  kind:pic==='turret'?'tower':'stone',label:pic==='turret'?'Stone tower':undefined}
 return treeObstacle(at,pic,r*2*2.21,height,false)
}
function pineObstacle(u,live=false,scene=null){
 if(u.stamp!=null)return designStamp(u.stamp,u.x,u.y,u.width,u.angle)
 if(u.angle){
  c.save();c.translate(u.x,u.y);c.rotate(u.angle);c.translate(-u.x,-u.y)
  pineObstacle({...u,angle:0},live,scene);c.restore();return
 }
 if(u.kind==='log'){
  c.save();c.translate(u.x,u.y)
  oval(.55,1.3,u.width*.49,2.8,'#1820178a')
  pix('mosslog',0,.17,u.width,0,.56)
  c.restore();return
 }
 if(u.soundArt){
  if(live){
   const px=u.x*sx+ox,py=u.y*sy+oy,ww=u.width*sx
   if(px+ww<0||px-ww>W||py+ww*.6<0||py-ww*2.2>H)return
  }
  drawSoundPlant(u.x,u.y,u.soundArt,true,live,scene);return
 }
 if(u.kind==='tower'){
  const w=u.r*2.38
  c.save()
  oval(u.x+w*.06,u.y+w*.34,w*.53,w*.18,'#1930107d')
  pix('turret',u.x,u.y,w,0,.57)
  if(scene?.gold){
   const im=tile('turret'),h=w*im.height/im.width
   eaveLight(im,u.x,u.y+h*.43,w,h,1,scene.gold)
  }
  c.restore()
  return
 }
 if(u.kind==='stone'){
  c.save();c.translate(u.x,u.y);c.scale(u.r,u.r)
  oval(.12,.53,1.08,.62,'#12340b86')
  poly([-1,.13,-.76,-.6,-.25,-1,.66,-.63,1,.19,.6,.84,-.44,.91],'#292235')
  poly([-.9,.07,-.65,-.52,-.25,-.87,.57,-.56,.88,.15,.53,.68,-.36,.78],'#746876')
  poly([-.9,.07,-.65,-.52,-.25,-.87,.57,-.56,.17,-.32,-.34,-.27],'#ffe2a7')
  poly([-.34,-.27,.19,-.33,.57,-.56,.91,.15,.12,.42,-.49,.29],'#b9ac98')
  poly([-.81,-.33,-.51,-.7,-.11,-.85,.26,-.59,-.05,-.49,-.21,-.24,-.44,-.34],'#91ab27')
  poly([.91,.16,.53,.68,-.21,.77,.05,.42],'#51445a')
  if(scene?.gold){
   c.globalAlpha*=.72*scene.gold
   ln(-.73,-.59,-.25,-.96,'#ffe090',.103)
   ln(-.25,-.96,.54,-.63,'#ffb838',.061)
  }
  c.restore();return
 }
 if(u.landscape)return // Drawn in depth order by paintGrove.
 if(!scene?.crowns&&layoutIndex()===7&&ground(u.x,u.y)===5){
  const w=u.r
  oval(u.x,u.y+w*.14,w*1.16,w*.5,'#a4ffef8a')
  oval(u.x,u.y+w*.12,w*1.03,w*.41,'#342b2c')
  oval(u.x,u.y,w,w*.42,'#6c892d')
  smallCover(5,u.x-w*.6,u.y+w*.38,w*.92)
 }
 const kind=u.pic==='ridgePine'?'f':'o' 
 const p={x:u.x,y:u.y-rootOffset(kind,u.width),w:u.width,kind,v:kind==='f'?4:0}
 pineTree(p,false,scene)
}
function pinePlanting(untrimmed=false){
 if(!untrimmed&&map.planting)return map.planting
 // x, center y, crown diameter. Spacing opens up toward the tee.
 const set=(kind,str)=>str.trim().split(/\s+/).map((s,v)=>{
  let [x,y,w]=s.split(',').map(Number)
  return {x,y,w,v:v%7,kind}
 })
 if(map.hollow)return hollowPines()
 const sites=groves[layoutIndex()]
 const list=map.osu?highlandGrove():sites?['f','o','s'].flatMap((kind,i)=>sites[i]?set(kind,sites[i]):[]):[
  ...set('f',`18,81,108 220,30,80 410,42,82 473,22,95 677,31,80 728,76,103 795,101,124 856,160,100
  48,302,128 98,458,77 62,655,153 206,774,108 42,1060,94 274,1327,115 190,1593,135 103,1665,120 364,1339,88 360,1525,129
  623,217,76 733,470,110 788,535,121 816,763,152 658,828,80 809,1060,119 719,1115,101 779,1397,105 810,1583,112 696,1722,92`),
  ...set('o',`117,97,177 595,41,158 777,257,171 814,588,190 721,938,172 831,1250,183
  35,185,95 71,501,150 99,849,199 121,1017,147 232,1194,157 108,1290,214 56,1484,153 241,1514,175 404,1659,213 599,1741,153`),
  ...set('s',`78,30,65 191,127,72 238,87,79 318,50,89 374,98,72 435,119,41 485,104,63 543,157,90 686,181,101 862,307,116
  8,387,96 121,222,67 110,356,72 165,569,137 240,700,98 5,640,72 259,936,108 316,1000,130 337,1072,103 362,1194,87 368,1297,80
  103,1114,137 78,1213,101 220,1413,92 53,1707,141 292,1729,144 461,1513,101 508,1621,132
  644,296,72 716,355,78 830,365,124 662,487,104 887,716,91 688,683,140 757,792,142
  632,908,97 682,1019,106 864,891,133 660,1196,122 691,1318,113 879,1462,121 689,1481,98 674,1610,108 823,1714,135`)
 ]
 list.sort((a,b)=>a.y+a.w*.37-b.y-b.w*.37)
 // Thin crowded understory first. Keep obstacle ordering and all tree
 // positions intact for existing saves. The first hole has denser plantings.
 const shrubs=list.filter(p=>p.kind==='s')
 const clearance=p=>shrubs.reduce((d,q)=>p===q?d:min(d,hypot(p.x-q.x,p.y-q.y)/(p.w+q.w)),Infinity)
 const space=new Map(shrubs.map(p=>[p,clearance(p)]))
 const kept=new Set(shrubs.sort((a,b)=>space.get(b)-space.get(a)).slice(0,round(shrubs.length*(map.pineglass?.5:.7))))
 let index=3*layoutIndex()
 return list.filter(p=>{
  if(p.kind!=='s')return true
  if(!kept.has(p))return false
  p.v=index++%8
  return true
 })
}
// Each line is a continuous watershed, in the artwork's x/y coordinates.
// Heights are visual relief only. A low saddle separates adjacent summits.
// Blue Mirror runs across the screen, so its sections run west to east.
const watersheds=[
 [['ice',[-671,-390,0],[-366,164,165],[-413,452,130],[-162,824,339],[-314,1160,125],[-240,1406,160],[-780,2040,0]],
  ['moss',[1493,150,0],[1096,804,156],[1176,1076,87],[1041,1473,202],[1112,2030,0]]],
 [['slate',[1460,214,0],[1153,786,98],[1036,1087,168],[916,1195,136],[796,1384,235],[841,1660,174],[510,2163,0]]],
 [['ice',[-488,582,0],[-422,1100,151],[-162,1370,260],[108,1578,315],[279,1861,169],[76,2321,0]],
  ['moss',[1278,252,0],[1039,638,127],[782,829,170],[936,1144,100],[1342,1423,0]]],
 [['moss',[-194,-398,0],[-322,256,145],[-72,660,212],[-179,939,168],[-407,1210,58],[-306,1607,146],[-382,1982,0]]],
 [['slate',[1468,92,0],[1107,530,227],[1126,922,111],[878,1253,201],[739,1486,249],[734,1810,132],[961,2140,0]]],
 [['ice',[1107,400,0],[946,842,130],[856,1008,145],[809,1277,301],[1062,1536,203],[918,1865,117],[1442,2268,0]]],
 [['table',[-570,198,0],[-18,675,190],[-267,964,117],[-76,1373,255],[-174,1640,124],[-385,2155,0]],
  ['slate',[1237,-61,0],[1228,364,165],[881,890,254],[854,1175,122],[1284,1574,0]]],
 [['ice',[-873,190,0],[-246,51,192],[21,113,246],[352,-122,164],[693,-211,310],[1086,-518,130],[1995,-305,0]]],
 [['slate',[1214,-412,0],[883,336,207],[914,620,214],[1154,923,102],[937,1386,224],[885,1755,195],[729,2181,0]]],
 [['ice',[-816,-310,0],[-463,153,230],[-293,568,191],[-206,878,373],[-364,1098,208],[-217,1412,112],[-661,2066,0]],
  ['table',[1430,-482,0],[953,137,223],[965,528,251],[1227,910,87],[1082,1302,172],[1091,1881,0]]],
 [['moss',[1441,185,0],[966,787,206],[1130,1024,110],[942,1257,195],[814,1548,216],[928,1940,0]]],
 [['slate',[-336,750,0],[-191,1102,95],[-89,1377,210],[121,1680,272],[323,1855,127],[145,2194,0]],
  ['ice',[1190,-387,0],[1245,241,143],[888,628,293],[1050,929,219],[1238,1221,123],[1331,1755,0]]],
 [['table',[-399,57,0],[-243,633,202],[-285,903,117],[29,1272,174],[198,1520,236],[150,1904,118],[264,2200,0]]],
 [['ice',[-394,-294,0],[-273,159,114],[-8,563,240],[-166,884,199],[-42,1116,314],[-236,1438,132],[-492,1892,0]]],
 [['slate',[-534,431,0],[-431,839,205],[-515,1171,135],[-181,1408,187],[98,1627,250],[243,1871,201],[210,2275,0]]],
 [['ice',[1248,-400,0],[1428,60,169],[1054,496,275],[1213,760,163],[1133,1034,343],[1226,1365,248],[1651,2112,0]],
  ['slate',[-798,-438,0],[-321,334,234],[-166,590,269],[-371,981,120],[-521,1333,171],[-692,1997,0]]],
 [['ice',[-219,-428,0],[-194,373,162],[-435,772,116],[-154,1053,221],[-45,1365,341],[-164,1566,195],[-492,2130,0]],
  ['ice',[1173,-378,0],[1358,242,166],[968,520,218],[901,853,315],[1236,1269,110],[1053,1825,0]]],
 [['table',[1595,-125,0],[1369,531,179],[1040,817,178],[962,1144,246],[767,1308,130],[772,1631,284],[518,2018,196],[617,2280,0]]]
]
// Distance beyond the tree line at a section of the survey.
function valleyMargin(x,y){
 const b=map.bounds,q=map.source([x,y]),t=(q[b.along]-b.start)/b.step
 const j=clamp(floor(t),0,b.n-1),f=clamp(t-j,0,1)
 const edge=max(b.lo[j]*(1-f)+b.lo[j+1]*f-q[b.side],q[b.side]-b.hi[j]*(1-f)-b.hi[j+1]*f)
 return (edge+max(0,-t,t-b.n)*b.step)/map.scale
}
function ridgeMesh([style,...ridge]){
 const across=map.bounds.across,axis=across?0:1
 const rows=[],faces=[],edge=9
 // Interpolate the crest through the high passes. Let spurs widen on
 // the sunward side and fold into gullies between successive high points.
 for(let n=0;n<ridge.length-1;n++){
  const a=ridge[max(0,n-1)],b=ridge[n],d=ridge[n+1],e=ridge[min(n+2,ridge.length-1)]
  const count=max(2,round((d[axis]-b[axis])/63))
  for(let k=0;k<count+(n===ridge.length-2);k++){
   const t=k/count
   const curve=j=>b[j]+.5*t*(d[j]-a[j]+t*(2*a[j]-5*b[j]+4*d[j]-e[j]+t*(3*(b[j]-d[j])+e[j]-a[j])))
   const center=curve(1-axis)+R(-25,25),along=b[axis]+t*(d[axis]-b[axis])
   const altitude=max(0,curve(2)),r=rows.length,row=[]
   const ridgeNoise=R(.88,1.1)
   const sides=[R(.82,1.13)+.22*sin(r*.85),R(.82,1.13)+.24*cos(r*.91)]
   for(let j=-edge;j<=edge;j++){
    const side=Number(j>0),width=(236+altitude*1.01)*sides[side]
    const q=(j+(j?R(-.31,.31):0))/edge,u=min(1,abs(q))
    const lateral=center+width*q,longitude=along+R(-17,17)+u*(31*sin(.41*r+side*2)+33)
    const x=across?longitude:lateral,y=across?lateral:longitude
    // Gently roll the stone down into the border. Inside the boundary
    // the only shading comes from the course itself.
    const margin=valleyMargin(x,y)
    const relief=easeBetween(margin,40,175)
    const rise=style==='table'?clamp(1-u*.53-easeBetween(u,.31,.56)*.55,0,1):
     style==='moss'?max(0,1-u*u)**2.4:(1-u)**1.28
    const z=max(0,altitude*rise*ridgeNoise*R(.94,1.06)*relief)
    const snowLevel=style==='ice'?228:style==='slate'?234:1e4
    const frost=z+(map.winter?79:0)-snowLevel+24*sin(x*.029+y*.009)-18*cos(y*.026)
    row.push({x,y,z,v:y-z*.28,u,margin,frost})
   }
   rows.push(row)
  }
 }
 function face(a,b,d){
  const z=(a.z+b.z+d.z)/3
  if(z<3)return
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
  const ex=d.x-a.x,ey=d.y-a.y,ez=d.z-a.z
  const xx=dy*ez-dz*ey,yy=dz*ex-dx*ez,zz=dx*ey-dy*ex
  const length=hypot(xx,yy,zz)||1
  const sun=clamp((-.66*xx-.55*yy+.52*zz)*Math.sign(zz)/length,0,1)
  const slope=1-abs(zz)/length
  faces.push({a,b,d,z,light:sun,slope,style,depth:(a.y+b.y+d.y)/3})
 }
 for(let i=1;i<rows.length;i++)for(let j=1;j<edge*2+1;j++){
  const a=rows[i-1][j-1],b=rows[i][j-1],p=rows[i][j],q=rows[i-1][j]
  if(rand()<.5){face(a,b,p);face(p,q,a)}
  else{face(a,b,q);face(b,p,q)}
 }
 return faces
}
function slopePaint(palette,light){
 const i=light<.5?0:1,t=light*2-i
 return palette[i].map((component,k)=>component+(palette[i+1][k]-component)*t)
}
function terrainFaces(){
 const state=rand;rand=rng(7592+map.seed*187)
 const faces=(map.osu?highlandRelief(map,layoutIndex()):map.hollow?[]:watersheds[layoutIndex()]).flatMap(ridgeMesh).sort((a,b)=>a.depth-b.depth)
 for(const f of faces){
  const nearRoad=[f.a,f.b,f.d].some(p=>touchesTrack(p.x,p.v,84))
  f.opacity=nearRoad?0:easeBetween(f.z,4,35)
 }
 rand=state
 return {faces}
}
// Project the original survey triangles into the upright grove's coordinate
// system. Exclude the course interior with the same even-odd clip as the
// renderer. The short span lists work without a canvas in the shot simulator.
function ridgeClearance(faces){
 const rows=new Map(),S=3
 const rotate=(x,y)=>[x*map.co-y*map.si,x*map.si+y*map.co]
 const outline=map.bounds.path.map(p=>rotate((p.x-map.box.x)/map.scale,(p.y-map.box.y)/map.scale))
 function fill(pts,rock){
  const y0=floor(min(...pts.map(p=>p[1]))/S),y1=floor(max(...pts.map(p=>p[1]))/S)
  for(let j=y0;j<=y1;j++){
   const y=S*(j+.5),xs=[]
   for(let i=0;i<pts.length;i++){
    const [x,a]=pts[i],[u,b]=pts[(i+1)%pts.length]
    if((a>y)!==(b>y))xs.push(x+(u-x)*(y-a)/(b-a))
    if(rock){
     if(abs(a-y)<=S*.5)xs.push(x)
     for(const z of [y-S*.5,y+S*.5])if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a))
    }
   }
   if(!xs.length)continue
   xs.sort((a,b)=>a-b)
   if(!rows.has(j))rows.set(j,{bounds:[],spans:[]})
   const row=rows.get(j)
   if(!rock){row.bounds=xs;continue}
   let left=xs[0],right=xs.at(-1)
   for(let k=0;k<row.bounds.length;k+=2){
    const a=row.bounds[k],b=row.bounds[k+1]
    if(a>left&&left<=right)row.spans.push([left,min(a,right)])
    left=max(left,b)
   }
   if(left<=right)row.spans.push([left,right])
  }
 }
 fill(outline,false)
 for(const {a,b,d,opacity} of faces)if(opacity>0)fill([a,b,d].map(p=>rotate(p.x,p.v)),true)
 if(map.chasm){
  // Keep the two visible banks free of sprouts and buildings.
  for(const row of rows.values())row.bounds=[]
  for(const pit of map.chasm.pits)fill(pit.pts.map(([x,y])=>rotate(x,y)),true)
  if(map.chasm.deck)fill(map.chasm.deck.pts.map(([x,y])=>rotate(x,y)),true)
 }
 for(const [i,row] of rows){
  const runs=[]
  for(const span of row.spans.sort((a,b)=>a[0]-b[0])){
   const prev=runs.at(-1)
   if(prev&&span[0]<=prev[1]+1)prev[1]=max(span[1],prev[1])
   else runs.push(span)
  }
  rows.set(i,runs)
 }
 const first=min(...rows.keys()),last=max(...rows.keys())
 function touches(x,y,l,t,r,b){
  const [u,v]=rotate(x,y),j=floor((v+t-5)/S),end=floor((v+b+5)/S)
  if(end<first||j>last)return false
  for(let i=j;i<=end;i++){
   const row=rows.get(i)
   if(row)for(const [a,d] of row)if(a<=u+r+5&&d>=u+l-5)return true
  }
  return false
 }
 function covers({x,y,w,kind,v=0,species}){
  if(kind==='site')return touches(x,y,-.61*w,-.89*w,.61*w,.51*w)
  if(kind==='s')return touches(x,y,-.41*w,-.49*w,.41*w,.28*w)
  const base=rootOffset(kind,w)
  const fir=kind==='f',id=species??(fir?[1,8,1,1,8,1,8][v%7]:[0,6,4,9,5,3,0][v%7])
  const [,,,sw,sh,root,foot]=gladeTrees[id]
  const width=min(1.04,1.36*sw/sh)*w,h=width*sh/sw
  // Include the upper limit of the 20 mph gust deformation. A broadleaf
  // beside water can use either willow stamp or the wider high oak.
  if(map.winter)return touches(x,y,-.60*w,base-w*(fir?1.40:1.12),.60*w,base+w*.072)
  const half=(!fir&&species==null?.55*w:width*max(root,1-root))+.08*w
  const top=(!fir&&species==null?max(h*foot,w*.98):h*foot)+.065*w
  return touches(x,y,-half,base-top,half,base+max(.1*w,h*(1-foot)))
 }
 return {touches,covers}
}
// Only the live landscape needs its high-resolution mesh. Reuse the same
// geometry for shot obstacles, map stamps and the animated grove.
let currentRidge
function landscapeRidge(){
 if(currentRidge?.map!==map){
  const relief=terrainFaces()
  currentRidge={map,faces:relief.faces,...ridgeClearance(relief.faces)}
 }
 return currentRidge
}
function clearMountainScenery(){
 const {covers,touches}=landscapeRidge()
 const old=[],kept=[]
 for(const entry of map.guard){
  const [pic,x,y,r]=entry,w=4.42*r/map.scale
  const hidden=pic==='stone'||pic==='turret'?touches(x,y,-w,-w,w,w):
   covers({x,y,w,kind:pic==='ridgePine'?'f':'o',v:pic==='ridgePine'?4:0})
  old.push(hidden?-1:kept.length)
  if(!hidden)kept.push(entry)
 }
 map.guard=kept
 let n=kept.length
 // Retain the original spacing reservations so no replacement appears
 // in the footprint of a deleted tree.
 map.spacing=map.planting
 map.planting=map.planting.filter(p=>{
  const remove=covers(p)||map.terraces&&p.x===177&&p.y===1156
  if(p.kind!=='s')old.push(remove?-1:n++)
  return !remove
 })
 map.pre47=old
 if(map.terraces){
  // Follow the east shoulder of the elevated landing area. Leave the
  // carry and approach open down the middle, with trouble off to the right.
  for(const [x,y,w,v] of [[343,686,86,1],[364,759,94,2],[356,844,74,3]]){
   const p={x,y,w,v,kind:'f'}
   if(!covers(p))map.planting.push(p)
  }
 }
}

function valleyPath(){
 for(const [i,v] of map.bounds.path.entries()){
  const x=(v.x-map.box.x)/map.scale,y=(v.y-map.box.y)/map.scale
  if(i)c.lineTo(x,y);else c.moveTo(x,y)
 }
 c.closePath()
}
// Paint the non-playing ridges as inked shelves. Keep the survey mesh for
// tree clearance and derive every visible outcrop from its actual height.
// Local dice never touch the planting, deck, weather or shot sequences.
function inkedShelves(relief){
 const roll=rng(0x1c01de+map.seed*599)
 const samples=new Map(),shelves=[]
 for(const face of relief.faces){
  if(face.opacity<.45)continue
  for(const p of [face.a,face.b,face.d]){
   if(p.z<30||p.margin<45)continue
   const q=samples.get(p)
   if(q){q.sun+=face.light;q.n++}
   else samples.set(p,{p,kind:face.style,sun:face.light,n:1})
  }
 }
 const values=[...samples.values()].sort((a,b)=>b.p.z-a.p.z)
 for(const {p,sun,n,kind} of values){
  const x=p.x,y=p.v,u=clamp(p.z/220,0,1)
  const margin=min(p.margin,valleyMargin(x,y))
  const size=min(margin*.78,(29+u*96)*(.69+.53*roll()))
  if(size<20||shelves.some(q=>(q.x-x)**2+(q.y-y)**2<((q.r+size)*.487)**2))continue
  if(touchesTrack(x,y,1.02*size))continue
  const w=size*(.9+.37*roll()),h=size*(.54+u*.54+.52*roll())
  const frost=p.frost>1||map.winter&&p.z>105+roll()*93
  const moss=!frost&&!map.winter&&(kind==='moss'||p.z<93||roll()<.17)
  const light=clamp(.87*sun/n+.15*u,0,1)
  const seed=roll()*1e6,choice=rng(seed+776)
  // On lower shoulders, the surrounding woods grow through the rock.
  // These distant crowns are wholly outside the play boundary.
  const timber=choice()<clamp(.94-u*1.28,.06,.84)
  const species=timber?[1,8,1,0,8,1,5][floor(choice()*7)]:null
  const canopy=min(margin*.98,(1.41+.68*choice())*size,145)
  shelves.push({x,y,r:size,w,h,kind,frost,moss,light,seed,species,canopy,
    depth:map.si*x+map.co*y+(timber?canopy*.48:h*.55)})
 }
 return shelves.sort((a,b)=>a.depth-b.depth)
}
const rockInk={
 table:['#172128','#302f32','#544844','#826954','#ab8866','#c8ac7c','#ecd8a2'],
 slate:['#151f26','#2a3139','#454851','#6e6d70','#948e84','#b7b3a0','#e1d9b8'],
 ice:['#11202a','#1e303d','#3e4d5e','#607381','#85939b','#a7b4b1','#d2d7c6'],
 moss:['#101f20','#253534','#404740','#686952','#929169','#b4b378','#dfd690']
}
function drawShelf(q){
 const {x,y,w,h,light,kind,seed,moss,frost}=q
 const dice=rng(seed),a=-34+dice()*43,b=12+27*dice(),d=-24-30*dice()
 const crest=-55-dice()*27,spur=5+21*dice(),foot=30+20*dice()
 const [dark,deep,shade,midtone,pale,rim,dawn]=rockInk[map.winter?'ice':kind]
 c.save();c.translate(x,y);c.rotate(-map.yaw+.5*dice()-.25);c.scale(w/100,h/100)
 const slope=[-94,foot,[-87,3,-64-spur*.5,3],-55-spur*.4,d+13,-46,d+8,-37,d+2,a,crest,b,crest+8,
  [b+spur,crest+13,58,-28],57+spur*.6,-26,65+spur*.5,2,80+spur*.44,17,92,foot+3,
  [75,68,50+spur,65],18,65+spur*.48,-18,62-spur*.35,-53,66,[-104,60,-94,foot]]
 tracePiece(slope)
 brush(7,dark);flood(deep)
 c.save();c.clip()
 // West-facing edge, a broken vertical plane and an undercut ledge.
 poly([-103,66,-72,-76,2,-86,b,-63,49,-21,39,5,23,-12,11,-6,18,23,1,17,-8,34,-44,41,-69,57],shade)
 poly([-99,45,-44,-105,b+6,crest+5,b+17,crest+30,a+17,-30,-13,-19,-22,-3,-47,-8,-56,13,-72,17],midtone)
 poly([-85,11,-47,-86,b+4,crest-7,b,crest+15,5,-36,-31,-28,-51,-12,-62,-8],pale)
 poly([-63,d+17,-34,d-3,a,crest-4,b+9,crest+5,b-3,crest+13,a+3,crest+10,-28,d+11],rim)
 poly([-56,d+11,-17,d-10,a,crest-10,a+14,crest+5,a+1,crest+7,-28,d+5],dawn)
 poly([b+16,crest+16,b+20,-16,42,-6,55,-9,68,22,72,39,70,7,61,-28],shade)
 poly([-74,60,-33,34,-21,38,2,24,-25,48,-27,68,-45,61],dark)
 poly([2,72,25,43,42,40,53,25,52,47,88,41,78,68],dark)
 // Splits have a dark core and an edge which catches the same warm light.
 const dx=-28+18*dice(),dy=-20+23*dice()
 poly([dx-9,dy-25,dx+3,dy,dx-8,dy+7,dx-11,dy+31,dx-13,dy+6,dx,dy],deep)
 poly([dx-22,dy-5,dx-3,dy,dx-13,dy+2],shade)
 ln(dx-13,dy+5,dx-16,dy+18,rim,1.8)
 for(let i=0;i<5;i++){
  const u=dice()*115-68,v=dice()*92-51
  poly([u,v,u+1.3,v-6,u+6,v-10,u+4,v-5],i%2?'#ecdaaa66':'#090c164d')
 }
 if(frost||moss){
  const colors=frost?['#3b5064','#769cb1','#d7e8ea','#fff8df']:['#183721','#41611c','#809032','#b4bd40']
  const v=crest+(frost?23:16)
  tracePiece([-66,v-14,-30,-94,64,-86,64,v+7,[53,v+17,38,v+15],28,v+27,
    [20,v+13,8,v+19],-2,v+14,-20,v+17,[-28,v+14,-32,v+27],-43,v+26,-64,v+39])
  brush(4,colors[0]);flood(colors[1])
  tracePiece([-70,v-18,-15,-108,33,-91,56,v+10,[46,v+8,38,v+6],29,v+13,13,v+6,2,v+9,-6,v+4,
    [-37,v+6,-44,v+21],-70,v+29]);flood(colors[2])
  poly([-73,v+16,a-14,crest-6,b+10,crest-9,b,crest+10,a,crest+7,-35,v+1],colors[3])
 }
 // Suppress contrast in the valleys. The crest gets the strongest sun.
 rect(-106,-100,214,200,'rgba(11,33,39,'+(.49-.41*light)+')')
 c.restore();c.restore()
}
let shelfShade
function* drawWatershed(relief){
 if(!relief.faces.length)return
 if(!relief.shelves)relief.shelves=inkedShelves(relief)
 if(!shelfShade)shelfShade=make(144,144,()=>glow(72,72,72,'#072329ba'))
 const saved=rand
 rand=rng(0x51d6+map.seed)
 c.save()
 try{
  c.beginPath();c.rect(-5000,-4000,12000,11000);valleyPath();c.clip('evenodd')
  c.lineJoin='round';c.lineCap='round';c.imageSmoothingEnabled=true
  for(const [i,q] of relief.shelves.entries()){
   if(i%40===0)yield
   const {x,y,w,h}=q,r=w*1.58
   c.drawImage(shelfShade,x+w*.22-r,y+h*.15-r,2*r,2*r)
  }
  for(const [i,q] of relief.shelves.entries()){
   if(i%14===0)yield
   const {x,y,w,h,seed,species,canopy}=q
   if(species!=null){
    const k=canopy/118
    c.save();c.translate(x,y);c.rotate(-map.yaw)
    c.drawImage(groveStamp(species),-79*k,-108*k,158*k,202*k);c.restore()
    continue
   }
   drawShelf(q)
   const dice=rng(789+seed)
   if(!map.winter&&dice()<.49){
    c.save();c.translate(x,y);c.rotate(-map.yaw)
    shrubArt(floor(dice()*8),(dice()>.5?1:-1)*w*.72,h*.8,clamp(w*(.48+.33*dice()),27,78),2)
    c.restore()
   }
  }
 }finally{c.restore();rand=saved}
}

// Cancel the ground rotation at every
// trunk so the trees, towers and huts are upright in screen space.
function uprightTree(x,y){
 c.translate(x,y);c.rotate(-map.yaw);c.translate(-x,-y)
}
// Retain a small, depth-sorted set of foreground crowns. Keep their
// contact shadows, ground cover and the distant woods on the ground layer.
let livingGrove=[]
// Cache one smaller level per crown. The character camera usually shows
// an individual tree at less than a third of its original painted size.
const saplings=new WeakMap()
function sizedCrown(pic,pixels){
 if(pixels>pic.width*.46||pic.width<=44)return pic
 let small=saplings.get(pic)
 if(!small){
  small=make(round(pic.width/2),round(pic.height/2),()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium'
   c.drawImage(pic,0,0,c.canvas.width,c.canvas.height)
  })
  saplings.set(pic,small)
 }
 return sizedCrown(small,pixels)
}
// Sort a view of the roots. The game still references trees by survey
// index for passing, breakage, saves and scoring. Never sort that array.
let liveOrder=null
function woodlandOrder(){
 if(liveOrder?.source===livingGrove&&liveOrder.survey===trees&&liveOrder.n===trees.length)return liveOrder.rows
 const rows=livingGrove.slice()
 for(let i=0;i<trees.length;i++){
  const u=trees[i]
  if(!u.landscape)rows.push({x:u.x,y:u.y,w:max(u.width||0,u.r*4,28),surveyId:i})
 }
 rows.sort((a,b)=>a.y-b.y)
 liveOrder={source:livingGrove,survey:trees,n:trees.length,rows}
 return rows
}
function paintGrove(moving=false,scene=null,broken=P?.broken,marker=journey?.o?.q||P?.ball){
 c.save();c.imageSmoothingEnabled=true
 const plate=moving&&cutTee(sx)
 for(const p of moving?woodlandOrder():livingGrove){
  const {x,y,w}=p
  if(moving){
   const cx=x*sx+ox,cy=y*sy+oy,size=w*sx
   if(cx+size*1.24<0||cx-size>W||cy+size*.72<0||cy-size*1.9>H)continue
  }
  if(p.surveyId!=null){
   if(broken.includes(p.surveyId))continue
   const u=trees[p.surveyId],log=u.kind==='log'
   c.save()
   if(marker&&dist(marker,u)<(log?24:u.r*1.9)||dist(P.ball,u)<(log?24:1.8*u.r))c.globalAlpha*=log?.5:.44
   drawCourseObject(u,scene)
   c.restore();continue
  }
  const u=moving&&trees[p.link]
  if(u&&broken.includes(p.link))continue
  c.save();c.translate(x,y)
  if(u){
   if(dist(P.ball,u)<1.7*u.r||marker&&dist(marker,u)<1.7*u.r)c.globalAlpha*=.47
   const kick=branchKick(u)
   if(kick)c.rotate(kick)
  }
  if(plate&&abs(x-tee.x)<w+plate.w/sx){
   const dx=(x-tee.x)*sx,dy=(y-tee.y)*sx
   const clearance=max(-plate.a-dx,dx-plate.b)-(p.shrub?w*.43:w*.31)*sx
   const over=max(-plate.h*.49-dy,dy-plate.h*.49-(p.shrub?p.width*.48:p.height*.88)*sx,clearance)
   if(over<3)c.globalAlpha*=.16+.84*easeBetween(over,-10,3)
  }
  if(p.shade===2)c.globalAlpha*=.88
  if(p.shrub)shrubArt(p.v,0,0,p.width,p.shade)
  else{
   const pixels=p.width*(moving?sx*canvas.width/W:abs(c.getTransform().a))
   drawCrown(p.art,p.left,p.top,p.width,p.height,pixels,p.fir,scene,x,y,false,p.shade)
   if(pixels>39)anchorGrass(p.vv,w,!!map.winter,p.shade)
  }
  c.restore()
 }
 c.restore()
}
function* buildPineglass(){
 const old=rand
 rand=rng(112854+layoutIndex()*173)
 water=[];brookFlow=[];routeDecor.length=0;leafDrift=[];livingGrove=[];gladeLights=[];sunlitSites=[];liveOrder=null
 if(map.sound){rand=old;yield* buildSoundField();return}
 const [w,h]=map.size,pad=pineBank,k=1.3
 const relief=landscapeRidge()
 yield
 const collar=yield* expandLandscape(relief)
 yield
 const depth=p=>map.si*p.x+map.co*p.y+p.w*.42
 const sortDepth=(a,b)=>depth(a)-depth(b)
 const layer=map.planting.concat(collar).sort(sortDepth)
 // Keep the species assigned to every retained site independent of thinning.
 const survey=map.spacing.concat(collar).sort(sortDepth)
 // Use existing broadleaf sites. Never move a root or change the hazard list.
 const highOaks=new Set()
 for(const distant of [false,true]){
  const suitable=survey.filter(p=>p.kind==='o'&&!!p.distant===distant&&!nearWater(p))
  const every=distant?7:5
  for(let i=0;i<suitable.length;i+=every){
   const clump=suitable.slice(i,i+every)
   if(clump.length<3&&i>0)continue
   highOaks.add(clump[(map.seed+floor(i/every)*3)%clump.length])
  }
 }
 field=yield* courseSurface(round(k*(w+2*pad)),round(k*(h+2*pad)),function*(){
  c.scale(c.canvas.width/(w+2*pad),c.canvas.height/(h+2*pad))
  c.translate(pad,pad);c.lineJoin='round';c.lineCap='round'
  yield* pineLawn()
  yield
  if(!map.winter)valleyLight(w,h)
  const fadeTrack=map.osu||map.hollow?null:pathMouths(pad,w,h)
  if(!map.hollow)pineTrack()
  if(fadeTrack)fadeTrack()
  yield
  if(map.terraces)pocketBanks()
  if(map.authored)drawDesign()
  else{
   if(map.hollow)drawWaterways()
   pineGreens()
   if(!map.hollow)drawWaterways()
  }
  yield
  if(map.winter)lakeIce()
  ravineLayer()
  if(!map.pineglass){
   const flowers=groves[layoutIndex()]?.[3]
   if(flowers)for(const xy of flowers.split(' ')){
    const [x,y]=xy.split(',').map(Number)
    if(!touchesTrack(x,y,16)&&!relief.touches(x,y,-27,-27,27,27))meadowFlowers(x,y)
   }
  }
  yield
  // Tint the outside of the surveyed silhouette without drawing a border.
  c.save()
  c.beginPath();c.rect(-pad,-pad,w+2*pad,h+2*pad)
  valleyPath()
  // Preserve the lie boundary and let the woodland shade build gradually.
  c.fillStyle=map.winter?'#284e8133':'#0733222a';c.fill('evenodd')
  c.clip('evenodd')
  c.beginPath();valleyPath()
  for(let k=1;k<=18;k++)brush(11*k,map.winter?'#204d8105':'#0e3d1e05')
  c.restore();c.save();c.beginPath();valleyPath()
  for(let k=1;k<=13;k++)brush(10*k,map.winter?'#23467b02':'#0a301003')
  c.restore()
  yield* drawWatershed(relief)
  // Feather only the ground beyond the hole into the surrounding turf.
  c.globalCompositeOperation='destination-in'
  for(const axis of [0,1]){
   const d=axis?h:w
   const g=c.createLinearGradient(axis?0:-pad,axis?-pad:0,axis?0:w+pad,axis?h+pad:0)
   for(const [offset,a] of [[319,0],[290,.35],[250,.8],[217,1]]){
    g.addColorStop((pad-offset)/(2*pad+d),'rgba(0,0,0,'+a+')')
    g.addColorStop(1-(pad-offset)/(2*pad+d),'rgba(0,0,0,'+a+')')
   }
   c.fillStyle=g;c.fillRect(-pad,-pad,w+2*pad,h+2*pad)
  }
  // Restore normal compositing before planting. Both crowns and roots
  // occlude the turf color change and the feathered edge of the ground.
  c.globalCompositeOperation='source-over'
  yield
  // The changing shade falls across the rough and sections of the path.
  for(const {x,y,w,kind} of layer)glow(x+w*.16,y+w*.25,w*(kind==='s'?.53:.83),map.winter?'#11457a45':kind==='s'?'#12330749':'#001f0a69')
  if(!map.winter)for(const p of layer){
   if(p.kind==='site'||p.kind==='s')continue
   c.save();uprightTree(p.x,p.y)
   const base=p.y+rootOffset(p.kind,p.w)
   c.translate(p.x+p.w*.24,base+p.w*.093);c.rotate(.26);c.scale(.81,.267)
   glow(0,0,p.w,'#0626168c');c.restore()
  }
  for(const [n,p] of layer.entries()){
   if(n%12===0)yield
   const {x,y,w,kind}=p
   if(kind==='site'){
    c.save();uprightTree(x,y);paintGladeSite(p);c.restore();continue
   }
   const pos=map.point([x,y])
   pos.y+=rootOffset(kind,w*map.scale)
   if(!outside(pos.x,pos.y)&&ground(pos.x,pos.y)===0&&wildRoad[cellAt(pos.x,pos.y)]>2)
    routeDecor.push({...pos,r:w*map.scale*.13})
   const willow=kind==='o'&&!p.distant&&nearWater(p)
   const center=map.point([x,y])
   const shade=outside(center.x,center.y)?2:outside(pos.x,pos.y)?1:0
   c.save()
   uprightTree(x,y)
   if(shade===2)c.globalAlpha=.83
   pineTree({...p,shade,species:willow?(p.v%2?2:7):highOaks.has(p)?10:p.species},{...pos,w:w*map.scale})
   c.restore()
  }
 },field)
 yield
 understoryLink()
 yield
 yield* makeMiniature(()=>{
  c.imageSmoothingQuality='medium'
  // Bake the miniature once. Aiming at the full hole uses the live view.
  c.scale(c.canvas.width/(w+2*pad),c.canvas.height/(h+2*pad))
  c.translate(pad,pad);c.scale(1/map.scale,1/map.scale)
  c.translate(map.cx-map.box.x,map.cy-map.box.y);c.rotate(-map.yaw);c.translate(-500,-450)
  paintGrove()
 })
 rand=old
}
// The woodland continues in course coordinates. Near trees join the same
// depth sort as the surveyed grove. Far stands use a lower-resolution
// surface baked once per hole, with no repeating scenery or screen motion.
let distantWood=null,woodInset=null
const woodlandBrush=new Map()
function groveStamp(species){
 const key=species+(map.winter?100:0)
 let stamp=woodlandBrush.get(key)
 if(stamp)return stamp
 const fir=species===1||species===8
 stamp=make(158,202,()=>{
  c.translate(79,108)
  pineTree({kind:fir?'f':'o',x:0,y:0,w:118,v:species%7,species,shade:2})
 })
 woodlandBrush.set(key,stamp)
 return stamp
}
// A handful of scenes belong to each hole. Their signed distances run
// along the survey, negative on the low bank and positive on the high.
// These are woodland details beyond play, independent of collision objects.
const waysides=[
 ['tower',.19,'pavilion',-.71],
 ['gate',-.1,'camp',.51,'runes',-.89],
 ['temple',.13,'camp',-.48,'arch',.86],
 ['cave',-.22,'temple',.77],
 ['pavilion',-.15,'arch',.49,'shrine',-.87],
 ['arch',.21,'tower',-.8],
 ['temple',.14,'arch',-.54,'camp',.89],
 ['camp',-.17,'spire',.72],
 ['arch',-.15,'temple',.5,'pavilion',-.86],
 ['temple',-.14,'gate',.52,'camp',-.84],
 ['cave',.19,'pavilion',-.78],
 ['camp',.14,'tower',-.46,'runes',.81],
 ['shrine',-.19,'pavilion',.53,'camp',-.92],
 ['runes',-.24,'tower',.81],
 ['spire',-.15,'arch',.54,'shrine',-.89],
 ['pavilion',.15,'temple',-.66],
 ['tower',.13,'camp',-.5,'gate',.85],
 ['temple',.14,'tower',-.52,'camp',.87]
]
const watchPosts=[
 ['lookout',-.28,'stakes',.62,'marker',-.83],
 ['marker',.18,'stakes',-.54,'lookout',.78],
 ['stakes',-.14,'bivouac',.52,'marker',-.77],
 ['lookout',.32,'marker',-.63,'stakes',.85],
 ['stakes',-.23,'lookout',.48,'bivouac',-.81],
 ['marker',.18,'lookout',-.38,'stakes',.83],
 ['bivouac',-.25,'stakes',.57,'marker',-.77],
 ['lookout',.21,'marker',-.46,'stakes',.79],
 ['stakes',-.16,'bivouac',.48,'lookout',-.72]
]
function gladeSites(obstacles){
 // Keep the lookout silhouettes off the playable side of the forest.
 const [east,carry,model]=map.winterSite||[]
 const station=map.winter?Math.sign(east||1)*(map.tee[1]-carry/map.scale)/map.size[1]:0
 const defs=map.winter?[model===4?'lodge':'keep',station,model===4?'keep':'lodge',-Math.sign(station)*(abs(station)>.5?.31:.67)]:map.outpost?watchPosts[layoutIndex()-18]:waysides[layoutIndex()%18],b=map.bounds,sites=[]
 const at=(u,v)=>b.across?{x:u,y:v}:{x:v,y:u}
 const low=b.across?map.box.y:map.box.x
 const axis=map.size[Number(!b.across)]
 for(let i=0;i<defs.length;i+=2){
  const site=defs[i],signed=defs[i+1],side=Math.sign(signed)
  const w=({lodge:158,keep:161,lookout:179,stakes:138,marker:113,bivouac:161,temple:184,shrine:149,camp:144,pavilion:152,tower:152,spire:157})[site]||141
  const along=abs(signed)*axis,edges=side<0?b.lo:b.hi
  let best=Infinity,location=null
  for(let j=1;j<b.n;j++){
   const u=(b.start+j*b.step-map.box[b.along])/map.scale
   if(abs(u-along)>(map.winter?415:155))continue
   const edge=(edges[j]-low)/map.scale
   for(const extra of [0,24,52,82,115]){
    const v=edge+side*(w*.68+extra),p=at(u,v)
    const {x,y}=p
    if(touchesTrack(x,y,w*.74))continue
    if(map.winter&&landscapeRidge().covers({x,y,w,kind:'site'}))continue
    let clear=true
    for(let k=0;k<16;k++){
     const angle=k*TAU/16
     const q=map.point([x+w*.515*cos(angle),y+w*.515*sin(angle)])
     if(!outside(q.x,q.y)){clear=false;break}
    }
    if(!clear||sites.some(a=>hypot(a.x-x,a.y-y)<(w+a.w)*.84))continue
    const score=abs(u-along)*.69+extra+obstacles.reduce((s,a)=>
     s+max(0,.49*(a.w+w)-hypot(a.x-x,a.y-y))*1.5,0)
    if(score<best){
     best=score;location={x,y,w,site,kind:'site',flip:side,distant:true}
    }
   }
  }
  if(location)sites.push(location)
 }
 return sites
}
let gladeLights=[]
const woodlandArt=new Map()
function woodRelic(id){
 if(woodlandArt.has(id))return woodlandArt.get(id)
 const image=tile(id),{width,height}=image
 const stamp=make(width,height,()=>{
  c.drawImage(image,0,0)
  c.globalCompositeOperation='source-atop'
  rect(0,0,width,height,grad(0,0,0,height,['#29482e43','#14352758','#09291986']))
 })
 woodlandArt.set(id,stamp)
 return stamp
}
function paintGladeSite({site,x,y,w,flip}){
 if(map.winter)return snowLodge({site,x,y,w})
 const saved=rand
 rand=rng(7232+round(x*43+y))
 c.save();c.translate(x,y);c.scale(flip*w/200,w/200);c.globalAlpha=.85
 // Bank shadows, a bright clearing and overlapping undergrowth ground
 // each little scene against a quiet layer of forest haze.
 glow(0,20,154,'#739e2268')
 oval(6,57,94,26,'#0525149e')
 const stamp=(id,px,py,size)=>{
  const im=woodRelic(id),h=size*im.height/im.width
  if(size>82){
   const pos=map.point([x,y]),k=w*map.scale/200
   sunlitSites.push({im,x:pos.x+flip*px*k,y:pos.y+py*k,w:size*k,h:h*k,flip})
  }
  oval(px+size*.04,py-h*.102,size*.48,size*.095,'#021914a2')
  c.imageSmoothingEnabled=true;c.drawImage(im,px-size/2,py-h,size,h)
 }
 const light=(id,dx,dy,r)=>{
  const pos=map.point([x,y]);pos.x+=flip*dx*w/200*map.scale;pos.y+=dy*w/200*map.scale
  gladeLights.push({...pos,id,r:r*w/200*map.scale})
 }
 shrubArt(5,61,49,75,2);shrubArt(0,-76,50,68,2)
 if(map.outpost){
  c.globalAlpha=.96
  const stakes=(u,v,count)=>{
   for(let j=0;j<count;j++){
    const a=u+j*14,b=v-2.4*j,h=R(34,53),t=b-h
    oval(a,b,13,4,'#151c0cb2')
    poly([a-8,b,a-8,t,a-1,t-14,a+8,t,a+8,b,a,b+2],'#271711')
    poly([a-6,b-1,a-6,t,a,t-10,a+6,t,a+6,b-2],'#8b471a')
    rect(a-5,t,4,h-3,'#cd762c')
    poly([a-6,t,a,t-10,a+5,t,a+2,t+5],'#efba65')
    ln(a-5,t,a,t-10,'#ffe4a1',2)
   }
   for(const s of [9,23]){
    ln(u-10,v-s,u+14*count-4,v-s-2.4*count,'#321b13',7)
    ln(u-9,v-s-1,u+14*count-5,v-s-2.4*count-1,'#bb7336',3)
   }
  }
  if(site==='lookout'){
   stakes(-84,56,6);stamp('watch',15,70,119)
   stamp('fence',57,86,76);stamp('sign',-61,81,48)
   light('fire',12,-40,22)
  }else if(site==='bivouac'){
   stamp('fence',48,40,90);stamp('tent',-22,64,137)
   stamp('mosslog',-53,82,68);stamp('fire',45,87,49);light('fire',44,58,35)
  }else if(site==='marker'){
   stamp('fence',-28,54,112);stamp('sign',39,71,71);stamp('mosslog',-57,81,60)
  }else{
   stakes(-81,61,8);stamp('fence',51,71,84);stamp('mosslog',-8,84,71)
  }
 }else if(site==='pavilion'||site==='camp'){
  const noble=site==='pavilion'
  glow(54,72,83,'#dd9b375c')
  stamp(noble?'jr-tent':'tent',-16,59,noble?161:148)
  stamp('mosslog',-65,83,62)
  stamp('fire',53,82,55)
  light('fire',53,53,37)
 }else if(site==='temple'||site==='shrine'){
  stamp(site==='temple'?'jr-temple':'jr-guardian',-6,71,184)
  stamp('jr-pillar',86,78,42)
  if(site==='temple')stamp('jr-pillar',-91,74,35)
  for(let i=0;i<4;i++)oval(5-i*5,76+i*6,15-i,2.8,i%2?'#898260':'#645e46')
  light('rune',85,27,15)
 }else if(site==='tower'||site==='gate'){
  const watch=site==='tower'
  stamp('wall',-56,50,91)
  stamp(watch?'watch':'turret',11,70,watch?119:169)
  if(watch)light('fire',11,-32,24)
  stamp('sign',-68,83,45)
 }else{
  const pic={arch:'arch',cave:'jr-cave',runes:'lintel',spire:'tor'}[site]
  stamp(pic,-3,62,174)
  if(site==='arch'||site==='runes')light('rune',0,33,36)
  stamp(site==='spire'?'tor':'rock',70,78,67)
 }
 shrubArt(1,-86,74,49,2)
 shrubArt(0,79,87,46,2)
 shrubArt(4,-51,91,31,2)
 c.restore()
 rand=saved
}
function gladeGlimmers(){
 c.save();c.globalAlpha=.65
 for(const {x,y,r,id} of gladeLights){
  if((x+r)*sx+ox<0||(x-r)*sx+ox>W||(y+r)*sy+oy<0||(y-r*2)*sy+oy>H)continue
  const fire=id==='fire',t=reduceIdle.matches?0:courseTime*(fire?1.28:.45)
  const f=.88+.11*sin(12*t+x)+.07*cos(19*t)
  glow(x,y,r*f,fire?'#ff963b66':'#57eedb58')
  for(let j=0;j<5;j++){
   const p=(t+j*.38+x)%1,u=sin(j*12+t*2)*(.23+.13*p)
   const v=1.5*p
   star(x+r*u,y-r*v,r*(fire?.07:.105)*sin(p*PI),fire?'#ffe090':'#d8ffff')
  }
 }
 c.restore()
}

function* expandLandscape(relief=landscapeRidge()){
 const saved=rand
 rand=rng(map.seed*912761+47)
 const [w,h]=map.size,left=4190,top=2720,density=.325
 const width=w+left*2,height=h+top*2,collar=[],far=[]
 woodInset={left,top,width,height}
 const palette=map.winter?[1,1,8,1,0,8,8,1,1]:[[0,1,3,8,6,0,1,5,9],[1,8,1,5,4,8,1,0,6],[0,6,4,3,9,8,1,0,4]][layoutIndex()%3]
 const margin=(x,y)=>max(-x,x-w,-y,y-h)
 const obstacles=map.spacing.map(p=>({...p}))
 for(const [pic,x,y,r] of map.guard)obstacles.push({x,y,w:r*4.42/map.scale})
 gladeLights=[]
 const sites=gladeSites(obstacles)
 collar.push(...sites);obstacles.push(...sites)
 // Drift the planting rows and vary their density, leaving small glades.
 for(let j=-31;j*93<h+top+84;j++)for(let i=-47;i*93<w+left+84;i++){
  if(i===-47&&j%5===0)yield
  const x=i*93+R(-48,48)+sin(j*.71)*39,y=j*93+R(-44,44)+cos(i*.63)*33
  const gap=margin(x,y),zone=sin(x*.009+y*.003)+sin(y*.012-x*.003)+.6*cos(x*.019)
  if(rand()<(zone>1.65?.69:zone>1?.24:.085))continue
  const species=pick(palette),f=species===1||species===8
  const size=R(f?82:99,f?130:166)*(1+sin(x*.007+map.seed)*.073)
  if(sites.some(p=>(x-p.x)**2+(y-p.y)**2<(.445*(size+p.w))**2))continue
  if(gap<322){
   const q=map.point([x,y])
   if(!outside(q.x,q.y)||touchesTrack(x,y-size*.055,size*.84,size*.89))continue
   if(obstacles.some(p=>(p.x-x)**2+(p.y-y)**2<(.37*(p.w+size))**2))continue
   const tree={x,y,w:size,v:I(0,6),kind:f?'f':'o',species,distant:true}
   collar.push(tree);obstacles.push(tree)
  }else far.push({x,y,w:size,species})
 }
 // A few small plants and stones soften the shorter gaps at the edge.
 for(let n=0;n<115;n++){
  const x=R(-288,w+288),y=R(-268,h+268),q=map.point([x,y])
  if(!outside(q.x,q.y)||touchesTrack(x,y,58)||obstacles.some(p=>hypot(p.x-x,p.y-y)<p.w*.44))continue
  collar.push({x,y,kind:'s',v:I(0,7),w:R(48,91),distant:true})
 }
 far.sort((a,b)=>map.si*(a.x-b.x)+map.co*(a.y-b.y)+.4*(a.w-b.w))
 distantWood=yield* courseSurface(round(width*density),round(height*density),function*(){
  c.scale(c.canvas.width/width,c.canvas.height/height);c.translate(left,top)
  rect(-left,-top,width,height,map.winter?'#8daecb':'#1b501f')
  for(let j=0;j<1300;j++){
   if(j%100===0)yield
   const a=R(-left,w+left),b=R(-top,h+top)
   glow(a,b,R(75,264),map.winter?pick(['#3f6991aa','#42599077','#eefcff91']):pick(['#043118cb','#0a381ec7','#56951955','#52801893']))
  }
  c.imageSmoothingEnabled=true
  for(const [n,p] of far.entries()){
   if(n%100===0)yield
   const k=p.w/118
   if(rand()<.135){
    const v=I(0,7),x=p.x-46,y=p.y+43,w=R(34,63)
    if(!map.winter&&!relief.touches(x,y,-w,-w,w,w))shrubArt(v,x,y,w,2)
   }
   if(rand()<.05){
    const x=p.x+59,y=p.y+31,r=R(5,11)
    if(!relief.touches(x,y,-2*r,-2*r,2*r,2*r))shoreStone(x,y,r,-.2)
   }
   if(relief.touches(p.x,p.y,-79*k,-108*k,79*k,94*k))continue
   c.save();uprightTree(p.x,p.y);c.drawImage(groveStamp(p.species),p.x-79*k,p.y-108*k,158*k,202*k);c.restore()
  }
  yield
  yield* drawWatershed(relief)
  rect(-left,-top,width,height,map.winter?'#233a6840':'#203b352f')
  // Atmospheric color grows gradually with distance from this hole.
  const fog=c.createRadialGradient(w/2,h/2,490,w/2,h/2,left*.93)
  if(map.winter){fog.addColorStop(0,'#3b658900');fog.addColorStop(.55,'#52689f69');fog.addColorStop(1,'#293961ef')}else{
  fog.addColorStop(0,'#082e1300');fog.addColorStop(.36,'#072f1819')
  fog.addColorStop(.71,'#09271f86');fog.addColorStop(1,'#0c2b20f7')}
  rect(-left,-top,width,height,fog)
 },distantWood)
 rand=saved
 // Keep the original thinning, then test the entire silhouette on every
 // visible facet, including tents, watchtowers and low ground cover.
 return collar.filter(p=>!relief.covers(p)&&(p.kind==='site'||!relief.faces.some(f=>
   f.z>64&&abs(f.a.x-p.x)<67&&abs(f.a.v-p.y)<72)))
}
function deepForest(tiny){
 const {left,top,width,height}=woodInset
 const {x,y}=map.box,k=map.scale
 c.fillStyle=map.winter?'#293961':'#0c2b20';c.fillRect(-6000,-5600,13000,12000)
 c.drawImage(distantWood,x-left*k,y-top*k,width*k,height*k)
}
function pineView(im=field,groundOnly=false){
 const {x,y,w,h}=map.box,pad=map.scale*pineBank
 c.save()
 c.imageSmoothingEnabled=true
 c.translate(500,450);c.rotate(map.yaw);c.translate(-map.cx,-map.cy)
 if(map.sound){rect(-4000,-4000,9000,9000,'#11223a');if(soundHorizon)c.drawImage(soundHorizon,x-2600*map.scale,y-1600*map.scale,6640*map.scale,5120*map.scale)}
 else deepForest(im===miniField)
 if(im===miniField)rect(-4000,-4000,9000,9000,'#05242ec2')
 c.drawImage(im,x-pad,y-pad,w+2*pad,h+2*pad)
 c.restore()
 teeBank(groundOnly,im===miniField)
 if(im===field&&!groundOnly)paintGrove()
}
// Screen space keeps the lining readable even at the full-hole zoom.
// The putting guide below always uses its exact radius in course yards.
function cupSize(){
 // Enchanted cups keep their full footprint at close zoom, too.
 const base=cupRadius*sx
 return P?.fx?.bullseye?max(2.85,holeRadius()*sx):clamp(base,2.85,14.3)
}
function cupDepth(){return P?.fx?.bullseye?1:.74}
function openCup(r){
 c.save();c.scale(r,r*cupDepth())
 if(P?.fx?.bullseye){
  // Match the actual capture circle. Keep the liner fine as it grows.
  const rim=min(.13,2.6/r)
  oval(0,0,1+rim*2,1+rim*2,'#473009')
  oval(0,0,1+rim*1.4,1+rim*1.4,'#ffca45')
  oval(0,0,1+rim*.55,1+rim*.55,'#fff4be')
 }else{
 oval(.06,.24,1.26,1.12,'#37560b78')
 oval(0,0,1.22,1.19,'#3e5d16')
 oval(0,.035,1.12,1.12,'#fff4be')
 }
 oval(0,0,1,1,'#100f1d')
 c.beginPath();c.ellipse(0,0,1,1,0,0,TAU);c.clip()
 rect(-1,-1,2,2,grad(0,-1,0,.97,['#3f281e','#24151c','#0c0b17']))
 // The far wall and the inside of the white liner catch the light.
 oval(0,-.03,.91,.82,'#8b7454')
 oval(0,.09,.93,.8,'#c2ac83')
 oval(0,.45,1,.87,'#181220')
 oval(-.09,.37,.78,.54,'#090d16')
 c.restore()
}
// A short set of sparkle cels around the brass finial.
let pinGleams
function flagGleam(i){
 if(!pinGleams)pinGleams=make(6*96,2*96,()=>{
  for(const [j,r] of [3,6,11,16,18,15,12,9,7,5,3,1].entries()){
   c.save();c.translate(j%6*96+48,floor(j/6)*96+48);c.scale(2,2)
   glow(0,0,r*1.24,'#ffdf5fb8')
   star(0,0,r,'#ffc948');star(0,0,r*.7,'#ffffe3')
   if(j>3&&j<10)star(9+j*.6,2-j*.94,3.7-abs(j-6),'#fff9b2')
   c.restore()
  }
 })
 c.drawImage(pinGleams,i%6*96,floor(i/6)*96,96,96,-24,-66,48,48)
}
function pinePin(){
 const p=screenPos(pin),r=cupSize()
 if(p.x< -50||p.x>W+50||p.y< -20||p.y>H+116)return
 c.save();c.translate(p.x,p.y)
 openCup(r)
 // Clear the ball's path just before the putter makes contact.
 const lift=!flight?.putting?0:reduceIdle.matches||flight.matchPutt&&P.puttsLeft<P.autoPuts?1:
  easeBetween(clock-flight.start,0,(flight.begin??.41)*.86)
 if(lift<1){
  const z=pinScale()
  c.globalAlpha*=1-lift*lift
  c.translate(6*lift,-29*lift)
  c.scale(z,z);flag(0,0,shotWind(),lift===0,true)
  if(cupFlash&&cupFlash.owner===P&&cupFlash.ball===P.ball&&P.approach&&!flight&&!screen&&!journey&&!reduceIdle.matches){
   const i=floor((clock-cupFlash.at)*20)
   if(i>=0&&i<12)flagGleam(i)
  }
 }
 c.restore()
}
function pineGuide(){
 if(journey||flight||screen)return
 const p=screenPos(pin),r=onePutt()*sx
 if(heldHex(bloodmoon)){
  // Inner one-putt bonuses take priority. Mark the outer limit of two.
  const red=max(r,bloodBoundary*sx)
  c.save();c.translate(p.x,p.y)
  c.beginPath();c.arc(0,0,red,0,TAU);brush(4.3,'#4e1426')
  c.setLineDash([7,3]);brush(2.2,'#ff7493');c.setLineDash([])
  for(let i=0;i<4;i++){
   const a=TAU*(i+.5)/4
   dia(cos(a)*red,sin(a)*red,4.4,'#5c1232')
   dia(cos(a)*red,sin(a)*red,2.7,'#ff87a6')
  }
  c.restore()
 }
 if(!r||p.x+r<0||p.x-r>W||p.y+r<0||p.y-r>H)return
 const small=r<13
 c.save();c.translate(p.x,p.y)
 c.beginPath();c.arc(0,0,r,0,TAU);flood('#eeffb423')
 brush(small?2.45:3.1,'#134528d9')
 if(!small){
  const spacing=TAU*r/max(8,round(TAU*r/9))
  c.setLineDash([spacing*.55,spacing*.45])
  c.lineCap='round'
 }
 brush(small?1.25:1.75,'#fff9be')
 c.setLineDash([])
 if(r>19)for(let j=0;j<4;j++){
  const x=cos(TAU*j/4)*r,y=sin(TAU*j/4)*r
  dia(x,y,3.35,'#15422d');dia(x,y,2.1,'#ffde65')
 }
 c.restore()
}
