// Branch exposures are shared across trees with the same painted crown.
// Each cel contains the fixed foot, two overlapping boughs and the crest.
// Wind only selects a sprite. No camera-dependent flex of the trunk,
// shadow, grass, snow or collision outline occurs during the swing.
const crownKeys=new WeakMap(),branchCels=new Map()
let branchSerial=0,canopyBytes=0
const celBudget=20*1024*1024
function crownLight(art,level,flip,frost){
 if(!level)return art
 const w=art.width,h=art.height,k=level/8
 let id=crownKeys.get(art)
 if(id==null){id=++branchSerial;crownKeys.set(art,id)}
 const key=id+'L'+level+(flip?'r':'l')+(frost?'s':'')
 return woodCel(key,w,h,()=>{
  // A thin amber key on only the sunward contour. Knock the interior
  // back out of this mask before adding it to the graded original.
  c.drawImage(art,0,0)
  c.globalCompositeOperation='destination-out'
  c.drawImage(art,(flip?-1:1)*max(1,w*.024),h*.033)
  c.globalCompositeOperation='source-in'
  rect(0,0,w,h,grad(0,0,0,h,[frost?'#fff0a6df':'#ffd571ef','#ffb43c77','#ffb54500']))
  c.globalCompositeOperation='destination-in'
  c.globalAlpha=k;c.fillStyle='#fff';c.fillRect(0,0,w,h)
  c.globalAlpha=1;c.globalCompositeOperation='destination-over';c.drawImage(art,0,0)
  c.globalCompositeOperation='source-atop';c.globalAlpha=k
  rect(0,0,w,h,grad(flip?w:0,.12*h,flip?w*.26:w*.74,.88*h,frost?
   ['#ffbe603e','#ffdf9b12','#0f31732e']:['#ffb8375a','#ffb55319','#39225e48']))
 })
}
function woodCel(key,w,h,paint){
 let pic=branchCels.get(key)
 if(pic){branchCels.delete(key);branchCels.set(key,pic);return pic}
 const bytes=4*w*h
 while(branchCels.size&&canopyBytes+bytes>celBudget){
  const first=branchCels.keys().next().value,a=branchCels.get(first)
  branchCels.delete(first);canopyBytes-=4*a.width*a.height
 }
 pic=make(w,h,paint)
 branchCels.set(key,pic);canopyBytes+=bytes
 return pic
}
function branchSprite(art,dx,dy,fir){
 const w=art.width,h=art.height
 let id=crownKeys.get(art)
 if(id==null){id=++branchSerial;crownKeys.set(art,id)}
 const steps=w>200?240:148,ix=round(dx*steps),iy=round(dy*steps)
 if(!(ix||iy))return art
 const key=id+'/'+ix+'/'+iy+(fir?'f':'o'),pw=ceil(h*.07),ph=ceil(h*.05)
 return woodCel(key,w+2*pw,h+2*ph,()=>{
  c.translate(pw,ph);c.imageSmoothingEnabled=true
  const x=ix*h/steps,y=iy*h/steps
  // The cut lines follow overlapping, scalloped boughs. The individual
  // sprays translate at different rates without resizing the brushwork.
  const gap=fir?.735:.605
  function spray(from,to,reach){
   c.save()
   c.beginPath();c.moveTo(-pw,h*from)
   c.lineTo(w+pw,from*h);c.lineTo(w+pw,h*to)
   for(let j=4;j>=0;j--){
    const u=j*w/5,edge=h*(to+(j%2?.012:-.014))
    c.quadraticCurveTo(u+w*.1,h*(to+.074),u,edge)
   }
   c.lineTo(-pw,to*h);c.closePath();c.clip()
   c.drawImage(art,x*reach,y*reach)
   c.restore()
  }
  const foot=floor(h*(gap-.07))
  c.drawImage(art,0,foot,w,h-foot,0,foot,w,h-foot)
  spray(gap*.51,gap,.25)
  spray(gap*.155,gap*.615,.58)
  spray(-.06,gap*.253,1)
 })
}
function drawCrown(art,x,y,w,h,pixels,fir,scene,wx,wy,flip=false,shade=0){
 const src=sizedCrown(art,pixels)
 if(!scene){c.drawImage(src,x,y,w,h);return}
 const light=scene.key-(shade===2?2:shade===1?1:0)
 const lit=light>0?crownLight(src,light,flip,map.winter):src
 let frame=lit
 if(scene.wind&&pixels>15){
  const d=windBend(wx,wy,fir,scene.wind,scene.time)
  frame=branchSprite(lit,flip?-d.x:d.x,d.y,fir)
 }
 const padX=w*(frame.width-src.width)/src.width*.5,padY=h*(frame.height-src.height)/src.height*.5
 c.drawImage(frame,x-padX,y-padY,w+padX*2,h+padY*2)
}
function forestLight(st){
 const level=preferences.environment??2,air=localAir(st,shotWind())
 const soft=skyKind()==='storm'?.39:['drizzle','rain','mist','cloud','snow'].includes(skyKind())?.7:1
 const sun=sunlight(),gold=level?sun.gold*soft:0
 return {gold,key:round(gold*8),low:level?sun.low*soft:0,time:floor(courseTime*26)/26,
  wind:level&&!reduceIdle.matches&&air?.mph>0?air:null}
}


// Low sunlight falls in broken pools on the cut grass. Bind these to the
// course, never to the camera. The same pattern follows a pan or replay.
let sunlitSites=[]
const meadowBrush=new Map(),eaveMasks=new WeakMap(),morningMeadows=new WeakMap()
function meadowCel(n,frost){
 const key=n+Number(frost)*6
 let a=meadowBrush.get(key)
 if(a)return a
 a=make(378,238,()=>{
  const sample=rng(119+n*137)
  c.translate(189,119);c.rotate(.35+n*.03);c.scale(1,.47)
  glow(0,0,159,frost?'#ffcb8637':'#ffb12656')
  for(let i=0;i<15;i++){
   const u=(sample()-.5)*222,v=(sample()-.5)*161
   c.save();c.translate(u,v);c.scale(1,.46)
   glow(0,0,26+sample()*44,i%3?'#ffe17a23':'#ffad321b')
   c.restore()
  }
  // Broken strokes from the grass tips and snow crust.
  for(let i=0;i<103;i++){
   const u=(sample()-.5)*188,v=(sample()-.5)*154
   const q=1+sample()*4.3
   ln(u,v,u+q,v-1.3*q,i%4?'#fff09259':'#fffed897',.7+sample())
  }
 })
 meadowBrush.set(key,a)
 return a
}
function meadowPools(){
 let row=morningMeadows.get(map)
 if(row)return row
 const sample=rng(98453+layoutIndex()*3049)
 const catches=(x,y)=>!inChasm(x,y)&&!outside(x,y)&&ground(x,y)<5
 row=[{...pin,w:49,n:2},{...tee,w:55,n:0}]
 for(let i=0;i<148&&row.length<20;i++){
  const p=map.point([sample()*map.size[0],sample()*map.size[1]])
  if(!catches(p.x,p.y)||row.some(q=>dist(p,q)<45))continue
  const w=57+sample()*87
  let lit=true
  for(let k=0;k<8;k++){
   const u=w*.39*cos(k*PI/4),v=w*.2*sin(k*PI/4)
   if(!catches(p.x+u,p.y+v+.36*u)){lit=false;break}
  }
  if(lit)row.push({...p,w,n:i%5})
 }
 morningMeadows.set(map,row)
 return row
}
function eaveLight(art,x,y,w,h,flip,light){
 if(light<.01)return
 let choices=eaveMasks.get(art)
 if(!choices){choices=[];eaveMasks.set(art,choices)}
 const j=+(flip<0)
 const W=min(244,art.width),H=max(1,round(art.height*W/art.width))
 const a=choices[j]??=make(W,H,()=>{
  c.imageSmoothingEnabled=true
  c.drawImage(art,0,0,W,H)
  c.globalCompositeOperation='destination-out'
  c.drawImage(art,flip*W*.035,H*.05,W,H)
  c.globalCompositeOperation='source-in'
  rect(0,0,W,H,grad(0,0,0,H,['#ffde80f1','#fd922969','#ff962000']))
  c.globalCompositeOperation='destination-over'
  c.globalAlpha=.18;c.drawImage(art,0,0,W,H)
 })
 c.save();c.translate(x,y);c.scale(flip,1);c.globalAlpha*=light
 c.drawImage(a,-w*.5,-h,w,h);c.restore()
}
function fairwayLight(scene,broken=P.broken){
 const {gold,low}=scene
 if(!(gold>.003||low>.003))return
 c.save();c.imageSmoothingEnabled=true
 if(gold>.003){
  c.globalAlpha=gold
  for(const {x,y,w,n} of meadowPools())if(inCourseView(x,y,w*.58))
   c.drawImage(meadowCel(n,!!map.winter),x-w*.53,y-w*.35,w,w*.63)
  c.globalAlpha=1
  for(const p of sunlitSites)if(inCourseView(p.x,p.y,p.w))
   eaveLight(p.im,p.x,p.y,p.w,p.h,p.flip,gold)
 }
 // Longer, softer blue shadows on the side facing away from the sun.
 c.globalAlpha=low*(map.winter?.8:.68)
 for(const p of livingGrove){
  const {x,y,w}=p
  if(!p.art||!inCourseView(x,y,w*1.2)||broken.includes(p.link)||p.shade===2)continue
  c.save();c.translate(x,y);c.transform(1,0,-.38,1.36,0,0)
  castCanopy(p.art,p.left,p.top,p.width,p.height)
  c.restore()
 }
 c.restore()
}
