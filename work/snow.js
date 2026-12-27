// Artwork is sliced in the renderer. None of these draws require reading
// back image pixels, including when launched from a local WebKit page.
const snowArt=[[78,6,362,489],[572,8,371,484],[1038,5,476,484],[52,630,412,339],[538,533,458,473],[1143,505,259,514]]
const clearingArt=[[52,93,418,359],[579,10,360,493],[1092,23,399,478],[24,522,471,499],[539,567,459,402],[1052,590,474,373]]
const sceneStamps=new Map()
function sceneArt(sheet,i,tint=''){
 const key=sheet+':'+i+tint
 if(sceneStamps.has(key))return sceneStamps.get(key)
 const [x,y,w,h]=(sheet===322?snowArt:clearingArt)[i]
 const im=make(w,h,()=>{
  if(assets[sheet])c.drawImage(assets[sheet],x,y,w,h,0,0,w,h)
  if(tint){c.globalCompositeOperation='source-atop';rect(0,0,w,h,tint)}
 })
 sceneStamps.set(key,im)
 return im
}
function sceneObject(sheet,i,x,y,width,flip=1,tint=''){
 const art=sceneArt(sheet,i,tint),height=width*art.height/art.width
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.translate(x,y);c.scale(flip,1);c.drawImage(art,-width*.5,-height,width,height);c.restore()
}
function winterTree({x,y,kind,w,v,species,shade},groundPass,scene){
 const fir=kind==='f',rock=kind==='s',i=rock?3:fir?Number(species===8||v%3===1):2
 const art=sceneArt(322,i,['','#2c699120','#173f6943'][shade])
 const width=rock?.78:fir?.976:1.04,height=width*art.height/art.width
 const left=-width*(i===1?.48:.5),top=-height*.962
 const base=y+rootOffset(kind,w)
 c.save();c.translate(x,base);c.scale(w,w)
 if(!scene?.crowns){
  c.save();c.translate(.09,-.004);c.scale(.64,.178)
  c.fillStyle=pineRadial(0,0,1,['#172354a0','#35548668','#568bc600'])
  c.fillRect(-1,-1,2,2);c.restore()
 }
 const vv=groundPass?sprayIndex(groundPass.x,groundPass.y):sprayIndex(x,base)
 if(!rock&&!scene?.crowns){
  castCanopy(art,left,top,width,height)
  woodlandFloor(0,0,1,vv,true,shade)
 }
 if(scene?.floor){c.restore();return}
 if(!rock&&groundPass){
  const d=groundPass.w
  livingGrove.push({...groundPass,species:i,art,shade,fir,width:width*d,height:height*d,left:left*d,top:top*d})
 }else{
  c.imageSmoothingEnabled=true;drawCrown(art,left,top,width,height,abs(c.getTransform().a)*width,fir,rock?null:scene,x,base,false,shade)
  if(!rock)anchorGrass(vv,1,true,shade)
 }
 c.restore()
}
function snowLawn(){
 const [w,h]=map.size,p=pineBank,blue=layoutIndex()>=45
 const saved=rand;rand=rng(9001+map.seed)
 c.save()
 rect(-p,-p,w+2*p,h+2*p,grad(0,0,w*.64,h,blue?
 ['#97b3da','#c7d9fa','#d8eaff','#adc9f1','#c0cfee']:['#a6cde4','#def4ff','#eaf9ff','#d5efff','#badbef']))
 // Broad scalloped powder banks. Let a few warm bands of sunlight show
 // through the trees, leaving enough mid-tone behind a ball in flight.
 for(let j=0;j<410;j++){
  const x=R(-p,w+p),y=R(-p,h+p),r=R(46,220)
  c.save();c.translate(x,y);c.rotate(R(-.5,.12));c.scale(1,R(.25,.67))
  glow(0,0,r,j%4===1?'#4f78bb40':j%4===0?'#fffbe766':'#ffffff60')
  if(j%3===1){
   c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.12,-r*.32,r*.73,0)
   c.quadraticCurveTo(-r*.2,-r*.2,-r,0);flood('#6799c428')
   c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.11,-r*.35,r*.73,0)
   c.quadraticCurveTo(-r*.22,-r*.64,-r,0);flood('#ffffff76')
  }
  c.restore()
 }
 for(let j=0;j<5100;j++){
  const x=R(-p,w+p),y=R(-p,h+p),r=R(.56,2.3)
  oval(x,y,r*1.6,r*.56,j%3?'#567caa2d':'#ffffff9c')
  if(j%13===0){surfGlint(x,y-1,r*5,'#ffffffb9');if(j%4===0)dia(x,y-1,2.4,'#ffffffee')}
 }
 // Small, paired hare tracks wind into the clearing.
 for(let j=0;j<4;j++){
  const x=R(0,w),y=R(0,h)
  for(let k=0;k<9;k++)for(const sign of [-1,1]){
   const a=x+22*k,b=y+sin(k*.49)*19+6*sign
   oval(a,b,5,2.25,'#ffffffbb');oval(a-1,b-1,4.5,2.25,'#6484a967')
   oval(a+7,b-2*sign,1.9,1.4,'#6484a95c')
  }
 }
 c.restore();rand=saved
}
function snowTrack(){
 const path=map.trackSample,w=map.roadWidth
 c.save();c.lineCap='round';c.lineJoin='round'
 for(const [d,width,col] of [[0,w+10,'#3a68912b'],[0,w+4,'#fffdf8'],[0,w,'#7693b5'],[0,w-4,'#b5c7d7'],[0,w-9,'#d6d9d2'],[0,w-16,'#dfdcd3'],[-.21,4,'#a6a5a3'],[.21,4,'#a6a5a3'],[-.19,2,'#fffce8'],[.23,2,'#fffce8']]){
  c.beginPath()
  for(let i=0;i<path.length;i++){
   const a=path[max(0,i-1)],b=path[min(i+1,path.length-1)],r=w*d/(dist(a,b)||1)
   const x=path[i].x+(a.y-b.y)*r,y=path[i].y+(b.x-a.x)*r
   if(i)c.lineTo(x,y);else c.moveTo(x,y)
  }
  brush(max(1,width),col)
 }
 let next=0
 for(const {x,y} of path){
  if(y<next)continue
  next=y+271
  const side=x<map.size[0]/2?-1:1,a=x+side*(w*.5+7)
  oval(a+3,y+2,9,3,'#5376a179')
  ln(a,y,a,y-19,'#462b27',9);ln(a-1,y-1,a-1,y-18,'#be5e27',5)
  ln(a,y-13,a,y-10,'#f5c658',6);oval(a,y-19,6,3.5,'#fff')
 }
 c.restore()
}
function lakeIce(){
 for(const lake of map.lakes){
  const profile=shoreProfile(lake)
  c.save();pineCurve(lake)
  brush(15,'#6b9ec67a');brush(11,'#fff');brush(6,'#1a5779')
  c.clip()
  edgeDetail(profile,23,(a,b,nx,ny)=>{
   c.save();c.translate(a,b);c.rotate(atan2(ny,nx))
   const d=R(3,13)
   poly([2,-18,-d*.62,-11,-d,-4,-d*.79,10,1,19],'#63c3deaa')
   poly([2,-15,-d*.55,-11,-d*.87,-6,-d*.67,8,1,15],'#ebfcffef')
   if(rand()<.45)poly([-d-4,3,-d-10,9,-d-5,11],'#abf6ff')
   c.restore()
  });c.restore()
 }
}
function snowLodge({x,y,w,site}){
 const i=site==='lodge'?4:5
 c.save()
 const d=w*(i===4?.94:.56),foot=y+w*.47
 glow(x,y,w,'#fff3d286');oval(x+6,foot-w*.06,w*.55,w*.11,'#2d467880')
 sceneObject(322,i,x,foot,d)
 const pos=map.point([x,y]),im=sceneArt(322,i)
 sunlitSites.push({im,x:pos.x,y:pos.y+w*.47*map.scale,w:d*map.scale,h:d*map.scale*im.height/im.width,flip:1})
 glow(x,foot-d*.53,w*.27,'#ffbd4348')
 if(i===4)sceneObject(322,3,x+w*.42,foot+6,w*.29)
 c.restore()
}
function flurries(){
 if(reduceIdle?.matches||screen||overview)return
 const wind=S.wind||{},v=(wind.mph||0)*5.4,angle=wind.angle||0,t=courseTime
 const wrap=(x,w)=>((x%w)+w)%w
 c.save()
 const count=clamp(round(W*H/11300),58,210)*detailAmount()
 for(let j=1;j<=count;j++){
  const z=.58+.19*(j%5),a=j*2.39
  const x=wrap(j*274.19+cos(angle)*v*t*z+sin(a+t*.92)*19,W+26)-13
  const y=wrap(j*582.73+(34+sin(angle)*v)*t*z+cos(a+t*.7)*9,H+24)-12
  c.globalAlpha=(flight?.45:.86)*(.6+.35*sin(t+a))
  oval(x,y,1.6*z,1.8*z,'#fff')
  if(j%13===0){ln(x-3,y,x+3,y,'#fff',.92);ln(x,y-3,x,y+3,'#fff',.92)}
 }
 c.restore()
}

// Use the same map and terrain art as the tee during winter travel.
let winterBackdrop=null,winterBackdropKey=''
function winterArrival(index,t){
 const key=[index,W,H].join('/')
 const dusk=index>=45
 if(winterBackdropKey!==key){
  winterBackdrop=make(round(W),round(H),()=>{
   const prev=rand;rand=rng(172+index*10873)
   rect(0,0,W,H,grad(0,0,0,H,dusk?
    ['#0a1738','#3c5f9d','#ea9c9a','#977db4','#192946']:
    ['#163969','#4a91b9','#ffce99','#9ecde4','#212d4a']))
   const x=W*.33,y=H*.24
   glow(x,y,H*.38,dusk?'#bed8ff5d':'#ffe4aaa3')
   oval(x,y,H*.078,H*.078,dusk?'#fffaf0':'#fff2c6')
   for(let j=0;j<76;j++){
    const a=R(0,W),b=R(0,H*.42)
    if(hypot(a-x,b-y)>H*.085)star(a,b,R(.68,2.7),'#fffbeaab')
   }
   for(let k=0;k<2;k++){
    const foot=H*(.59+.105*k),n=ceil(W/(H*.25))
    for(let j=-1;j<=n;j++){
     const span=H*R(.21,.41),u=(j+.5*k)*W/n
     const peak=foot-H*R(.146,.34),p=u+span*R(-.27,.27)
     const ridge=k?'#31537c':dusk?'#695381':'#577daa'
     const height=foot-peak
     const wall=[u-span,foot]
     for(const side of [-1,1]){
      const reach=u+side*span-p
      for(let m=0;m<=18;m++){
       const v=side<0?1-m/18:m/18
       wall.push(p+reach*v,peak+v*height+(m>0&&m<18?R(-.046,.046)*height:0))
      }
     }
     poly(wall,ridge);brush(H*.002,k?'#163453':'#3e5979')
     c.save();c.clip()
     poly([p,peak,u+span,foot,u+.02*span,foot,p+.14*span,peak+.47*(foot-peak)],k?'#1b385b':'#455580')
     for(let m=0;m<18;m++){
      const v=m/18,w=sin(v*PI)*R(.22,.61),n=m%2?-1:1
      const a=p+(u+n*span-p)*v,b=peak+height*v
      poly([a,b-height*.05,a+w*span*n*.2,b+w*height*.2,a+w*span*n*.52,b+w*height,a+w*span*n*.04,b+w*height*.44],n<0?'#fcf0dd38':'#0d214c4f')
     }
     const ice=k?'#9cc6e0':dusk?'#efbbda':'#fff2dd'
     const at=v=>peak+v*(foot-peak)
     poly([p,peak,p+(u+span-p)*.46,at(.46),p+.18*span,at(.28),p+.11*span,at(.47),p+.03*span,at(.23),p-.22*span,at(.5),p-.18*span,at(.28),p+(u-span-p)*.54,at(.54)],ice)
     c.restore()
    }
    rect(0,foot,W,H-foot,k?'#274064':'#6381a1')
   }
   for(let j=0;j<3;j++){
    const row=H*(.63+.113*j)
    for(let a=-93;a<W+100;a+=R(55,96)){
     const b=row+sin(a*.008+j)*20
     sceneObject(322,I(0,1),a,b,R(.09,.19)*H,j%2?1:-1,j===0?'#264675a1':'#1d375f68')
    }
    c.beginPath();c.moveTo(0,row-H*.035);c.quadraticCurveTo(W*.42,row-H*.14,W,row-H*.021)
    c.lineTo(W,H);c.lineTo(0,H);c.closePath()
    flood(grad(0,row-H*.095,0,H,['#e6f6ff','#8db7df','#626ca0']))
   }
   for(const [u,v,w,i] of [[.13,.74,.31,0],[.36,.7,.23,1],[.24,.76,.37,4],[.435,.80,.21,0],[.015,.92,.54,1],[.378,.78,.11,3]]){
    oval(u*W+.03*H,v*H,w*H*.52,w*H*.07,'#314c836f')
    if(i===4&&index>=54){
     const [file,cx,cy,sw,sh]=soundAtlas[6]
     drawSoundPlant(u*W,v*H,{file,cx,cy,sw,sh,w:w*H,h:w*H*sh/sw})
    }else sceneObject(322,i,u*W,v*H,w*H)
   }
   glow(W*.24,H*.60,H*.25,'#ffb13a40')
   const mw=min(W*.345,H*.53),mh=mw*(index>=54?4/3:1.65)
   c.save();c.translate(W*.727,H*.49);c.rotate(.041)
   c.save();c.shadowColor='#0c1c3bab';c.shadowBlur=32;c.shadowOffsetY=13
   box(-mw*.5-13,-mh*.5-13,mw+26,mh+26,'#281920',13);c.restore()
   box(-mw*.5-9,-mh*.5-9,mw+18,mh+18,'#ddaf69',11);brush(2,'#fff3c4')
   box(-mw*.5-3,-mh*.5-3,mw+6,mh+6,'#15273f',8)
   c.imageSmoothingEnabled=true;c.drawImage(assets[landscapeId(index)],-mw*.5,-mh*.5,mw,mh)
   c.restore()
   sceneObject(322,0,W*.965,H*1.03,min(W*.26,H*.57))
   rect(0,0,W,H,grad(0,H*.70,0,H,['#07163100','#07163175']))
   rand=prev
  },winterBackdrop)
  winterBackdropKey=key
 }
 c.drawImage(winterBackdrop,0,0,W,H)
 if(!reduceIdle?.matches)for(let n=0;n<98;n++){
  const u=(n*.619+t*.013)%1,v=(n*.417+t*(.04+.018*(n%3)))%1
  if(u>.53&&u<.91)continue
  oval(W*u,H*v,1+n%3,1+n%3,'#ffffffb6')
 }
}

