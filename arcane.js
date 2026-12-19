(()=>{
'use strict'
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),PI=Math.PI,TAU=PI*2,{sin,cos,abs,sqrt,floor,ceil,round,min,max,hypot,atan2,pow}=Math
let c=ctx,rand=Math.random
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function R(a,b){return a+rand()*(b-a)}
function I(a,b){return floor(R(a,b+1))}
function pick(a){return a[floor(rand()*a.length)]}
function clamp(v,l,h){return max(l,min(v,h))}
function make(w,h,paint,reuse=null){
 const a=reuse||document.createElement('canvas')
 if(a.width!==w)a.width=w
 if(a.height!==h)a.height=h
 let t=c
 try{
  c=a.getContext('2d')
  if(reuse){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)}
  c.save();c.imageSmoothingEnabled=false;paint();c.restore()
  return a
 }finally{c=t}
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,col,s=1){rect(x,y,s,s,col)}
function oval(x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,max(.1,w),max(.1,h),0,0,TAU)
 c.fillStyle=col;c.fill()
}
function ln(x,y,u,v,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function poly(pts,col){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function grad(x,y,u,v,colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function star(x,y,s,col){
 const v=s*.29
 poly([x,y-s*1.28,x+v,y-v,x+s,y,x+v,y+v,x,y+s*1.28,x-v,y+v,x-s,y,x-v,y-v],col)
}
const ink='#201126',cream='#fff3cb',gold='#ffd256',aqua='#85f6ff'
function icon(name,x,y,size=32){
 c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24)
 const black='#271228',white='#fffae0',honey='#ffc329'
 c.lineJoin=c.lineCap='round'
 const path=(points,col,w=2)=>{c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);brush(w,col)}
 const gem=(pts,color,stroke=black,w=1.4)=>{poly(pts,color);brush(w,stroke)}
 switch(name){
 case 'coin':
  ring(12,12,10.5,10.5,black,'#b74620',1.6);ring(12,11,9.7,9.7,'#ffdd5a','#ffa31b',1.5)
  ring(12,11,6.8,6.8,'#c66618','#ffcd24',1.4)
  poly([12,5,16,11,12,17,8,11],'#c05315');poly([12,5,12,12,8,11],'#fff2ac')
  star(6,5,3.5,white);break
 case 'gem':
  gem([12,1,22,11,12,23,2,11],'#3186ff',black,2)
  poly([2,11,12,1,21,11,12,8],'#b1ffff');poly([2,11,12,8,12,22],'#34e3ff')
  poly([12,8,15,11,12,17,8,11],'#ffffff');poly([13,20,21,11,17,11],'#142871')
  break
 case 'deck':
  gem([6,3,21,5,18,23,4,20],honey)
  gem([1,3,15,1,18,19,4,21],'#ffedab')
  poly([3,5,14,3,16,17,5,19],'#6d36ac');star(9.6,11,5,honey);break
 case 'sound':case 'mute':
  gem([1,8,6,8,13,2,13,22,6,16,1,16],white)
  poly([3,13,7,13,12,9,12,19,6,15,3,15],honey)
  if(name==='mute'){path([16,9,22,15],'#ff713b',2.8);path([22,9,16,15],'#ff713b',2.8)}
  else for(let r of [5,9]){c.beginPath();c.arc(13,12,r,-.8,.8);brush(2.1,honey)}
  break
 case 'menu':
  for(let i of [5,12,19])gem([2,i-2,22,i-2,21,i+2,1,i+2],i===12?honey:white,black,1.1)
  break
 case 'left':case 'right':
  if(name==='left'){c.translate(24,0);c.scale(-1,1)}
  gem([6,3,12,3,21,12,12,21,6,21,13,12],honey);break
 case 'ball':
  for(let j=0;j<3;j++)poly([0,13+4*j,10+j,7+4*j,12+j,10+4*j],j===1?white:honey)
  ring(15,10,8,8,black,'#ad96ca',1.4);oval(14,8,6.6,6,white)
  for(const [u,v] of [[17,9],[15,13],[20,12],[18,15]])oval(u,v,1.25,1.1,'#67456b')
  star(12,5,2.8,'#fff');break
 case 'range':
  c.beginPath();c.moveTo(2,18);c.quadraticCurveTo(11,-5,21,15);brush(2.1,white)
  path([1,21,23,21],honey);dia(21,15,3,honey);break
 case 'spread':
  for(const r of [10,6,2])ring(12,12,r,r,r===6?honey:white,null,1.8)
  break
 case 'undo':
  c.beginPath();c.arc(12,13,8,-2.29,2.5);brush(3.1,white)
  gem([2,12,4,1,13,9],honey);break
 case 'close':case 'plus':
  if(name==='close'){c.translate(12,12);c.rotate(.7854);c.translate(-12,-12)}
  for(let j of [6,3.7]){let col=j===6?black:white;path([2,12,22,12],col,j);path([12,2,12,22],col,j)}break
 case 'flag':
  c.translate(5,22);c.scale(.46,.46);flag(0,0);break
 case 'sun':oval(12,12,9,9,'#ff8c26');star(12,12,10,honey);oval(12,12,5,5,white);break
 default:{
  const id=['driver','iron','wedge','putter'].indexOf(name)
  if(id>=0){c.imageSmoothingEnabled=true;c.drawImage(tile('club'+[0,8,16,10][id]),0,0,24,24)}
 }
 }
 c.restore()
}

// One cell per yard. All terrain is rasterized from the current layout.
const Y=1,yd=1,tee={x:500,y:700},dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),yards=dist
let field,water=[],pin,course,day,boss,par,trees=[],map,terrain,backdrop=-1,features=[],courseTime=0,journey=null
const types=['Rough','Fairway','Green','Tee','Fringe','Water','Water','Rough','Sand','Sand','Bridge']
const TW=1000,TH=900
const cellAt=(x,y)=>round(y)*TW+round(x)
function ground(x,y){return x>=0&&x<TW&&y>=0&&y<TH?terrain[cellAt(x,y)]:0}
function outside(x,y){
 const b=map.box
 return x<b.x-14||x>b.x+b.w+14||y<b.y-14||y>b.y+b.h+14
}
function lie(p){return outside(p.x,p.y)?'Beyond':types[ground(p.x,p.y)]}
// Smooth the control points in two dimensions so a hole may double back,
// cross a lake, split into islands or run from right to left.
function smoothPath(points,loop=false){
 const path=[],n=points.length,at=i=>points[loop?(i+n)%n:clamp(i,0,n-1)]
 for(let i=0;i<(loop?n:n-1);i++){
  const a=at(i-1),b=at(i),d=at(i+1),e=at(i+2),steps=max(3,ceil(dist(b,d)/3))
  for(let j=0;j<steps;j++){
   const t=j/steps
   const f=k=>b[k]+.5*t*(d[k]-a[k]+t*(2*a[k]-5*b[k]+4*d[k]-e[k]+t*(3*(b[k]-d[k])+e[k]-a[k])))
   path.push({x:f('x'),y:f('y'),r:b.r==null?0:b.r+(d.r-b.r)*t})
  }
 }
 path.push(loop?path[0]:points.at(-1))
 return path
}
function contour(data,pts,value){
 const lines=[]
 for(let i=1;i<pts.length;i++){
  let a=pts[i-1],b=pts[i];if(a.y>b.y)[a,b]=[b,a]
  for(let y=max(0,ceil(a.y));y<min(TH,b.y);y++)
   (lines[y]??=[]).push(a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))
 }
 lines.forEach((row,y)=>{
  row.sort((a,b)=>a-b)
  for(let j=1;j<row.length;j+=2)data.fill(value,y*TW+max(0,ceil(row[j-1])),y*TW+min(TW,ceil(row[j])))
 })
}
// Stroke the same curves used for water, bridge decks and navigation.
function strokeGround(data,pts,offset,value){
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1
  const r=(a.r||0)+offset,w=(b.r||0)+offset,pad=max(r,w)
  const x0=max(0,floor(min(a.x,b.x)-pad)),x1=min(TW-1,ceil(max(a.x,b.x)+pad))
  for(let y=max(0,floor(min(a.y,b.y)-pad));y<=min(TH-1,ceil(max(a.y,b.y)+pad));y++){
   for(let x=x0;x<=x1;x++){
    const u=x-a.x,v=y-a.y,t=clamp((dx*u+dy*v)/len,0,1)
    const edge=hypot(u-dx*t,v-dy*t)-(r+(w-r)*t),k=y*TW+x
    if(value==null)data[k]=min(data[k],edge)
    else if(edge<=0)data[k]=value
   }
  }
 }
}
// Convert tee rectangles to the same world units as the grass and markers.
function teePad([x,y,w,h,degrees=0]){
 const p=map.point([x,y]),angle=degrees*PI/180
 const u=w*map.scale*.5,v=h*map.scale*.5,r=min(u,v)*.31
 function at(a,b){return {x:p.x+a*cos(angle)-b*sin(angle),y:p.y+a*sin(angle)+b*cos(angle)}}
 const pts=[]
 for(let j=0;j<4;j++)for(let i=0;i<=4;i++){
  const t=(j+i/4)*PI/2
  pts.push(at((j===0||j===3?1:-1)*(u-r)+r*cos(t),(j<2?1:-1)*(v-r)+r*sin(t)))
 }
 pts.push(pts[0])
 return {pts,at,u,v}
}
function buildLand(){
 const land=new Uint8Array(TW*TH),road=new Float32Array(TW*TH).fill(999)
 const closed=line=>smoothPath(line.map(map.point),true)
 const paint=(pts,inner,edge,width)=>{strokeGround(land,pts,width,edge);contour(land,pts,inner)}
 const lip=clamp(map.scale*10,1.65,3)
 for(const l of map.lakes)paint(closed(l),5,7,lip)
 for(const line of map.streams){
  const path=smoothPath(line.map(p=>({...map.point(p),r:p[2]*map.scale})))
  strokeGround(land,path,1,7);strokeGround(land,path,0,5)
 }
 for(const field of map.fields)paint(closed(field),1,4,lip)
 for(const trap of map.traps)paint(closed(trap),8,9,min(1,map.scale*4))
 paint(closed(map.green),2,4,lip)
 map.tees=map.pads.map(teePad)
 if(map.taper)map.tees[0].pts=closed(map.taper)
 for(const pad of map.tees)contour(land,pad.pts,3)
 for(const deck of map.bridges||[])contour(land,teePad(deck).pts,10)
 map.roads=map.paths.map(l=>smoothPath(l.map(map.point)))
 for(const path of map.roads)strokeGround(road,path,max(1.1,map.scale*10-.65))
 const raw=land.slice()
 for(let i=0;i<raw.length;i++)if(raw[i]===5){
  const x=i%TW,y=floor(i/TW),d=round(5+sin(x*.27)+cos(y*.33))
  if([i-d,i+d,i-d*TW,i+d*TW].every(k=>raw[k]===5||raw[k]===10))land[i]=6
 }
 map.road=road
 return land
}
function loadCourse(){
 const i=layoutIndex()
 map=holes[i];course=[map.name,map.finish.x,map.finish.y,map.par]
 day=0;boss=!!map.curseHole;par=map.par;pin={...map.finish}
 Object.assign(tee,map.start)
 trees=map.guard.map(([pic,x,y,r,height])=>({pic,...map.point([x,y]),r:r*2,artR:r,height,kind:'tree'}))
 features=[]
 // Retain the current hole and the previous grid for a return from practice.
 for(let h of holes)if(h!==map&&h!==holes[backdrop]&&h.terrain){h.terrain=null;h.road=null}
 terrain=map.terrain??=buildLand()
 wildRoad=map.road
 if(backdrop!==i){
  routeDecor.length=0
  if(assets.length)buildPineglass()
  backdrop=i
 }
 navKey='';oddsKey='';courseTime=0;journey=null
}

// Regions in the illustrated sheets, in source pixels.
const comicRegions={
 'arch':[158,322,961,286,268],
 'bankWillow':[160,1000,979,233,230],
 'boulder':[159,648,681,268,220],
 'broad':[158,636,40,278,251],
 'cascade':[158,631,948,298,291],
 'club0':[161,16,14,239,243],
 'club1':[161,263,16,244,241],
 'club10':[161,1034,266,237,244],
 'club11':[161,1285,268,242,242],
 'club12':[161,10,521,243,240],
 'club13':[161,267,521,241,240],
 'club14':[161,519,522,244,239],
 'club15':[161,774,521,242,240],
 'club16':[161,1031,522,242,236],
 'club17':[161,1284,522,244,239],
 'club18':[161,12,778,241,237],
 'club19':[161,269,777,236,239],
 'club2':[161,523,16,237,240],
 'club20':[161,521,778,238,237],
 'club21':[161,771,778,244,237],
 'club22':[161,1027,777,246,238],
 'club23':[161,1283,777,244,238],
 'club3':[161,771,15,241,242],
 'club4':[161,1031,13,237,243],
 'club5':[161,1280,13,246,244],
 'club6':[161,15,268,238,242],
 'club7':[161,269,268,237,242],
 'club8':[161,521,267,245,241],
 'club9':[161,777,267,239,242],
 'elm':[159,973,955,247,271],
 'ewe0':[159,44,978,230,235],
 'fence':[159,642,406,285,185],
 'fern':[158,948,673,291,228],
 'fig':[158,320,329,295,284],
 'fir':[158,355,9,226,297],
 'fire':[158,979,979,233,244],
 'gold':[159,646,965,266,257],
 'granite':[158,328,682,282,203],
 'great':[158,938,7,311,307],
 'hibiscus':[160,520,990,206,220],
 'jr-bamboo':[160,37,513,208,202],
 'jr-bluff':[160,512,511,232,205],
 'jr-boat':[160,532,734,185,225],
 'jr-boathouse':[160,766,741,204,219],
 'jr-cactus':[160,282,734,200,223],
 'jr-caiman':[160,51,267,162,229],
 'jr-canoe':[160,791,28,181,211],
 'jr-cave':[160,22,981,236,219],
 'jr-drift':[160,277,512,216,200],
 'jr-foam':[160,769,524,212,186],
 'jr-guardian':[160,1003,265,226,220],
 'jr-idol':[160,59,26,195,219],
 'jr-jetty':[160,538,271,180,214],
 'jr-light':[160,1047,730,141,230],
 'jr-orchid':[160,536,26,215,213],
 'jr-perch':[160,1031,26,174,217],
 'jr-pillar':[160,801,264,139,228],
 'jr-stars':[160,1016,522,208,186],
 'jr-temple':[160,289,32,221,207],
 'jr-tent':[160,280,980,220,227],
 'jr-tern':[160,32,742,234,215],
 'jr-tide':[160,272,273,226,210],
 'lintel':[159,20,358,274,241],
 'maple':[158,948,329,297,287],
 'mosslog':[158,636,686,283,180],
 'orb0':[162,14,23,242,242],
 'orb1':[162,268,22,242,241],
 'orb10':[162,1024,272,243,241],
 'orb11':[162,1277,272,246,242],
 'orb12':[162,13,520,244,243],
 'orb13':[162,267,520,244,243],
 'orb14':[162,519,520,243,243],
 'orb15':[162,771,520,243,243],
 'orb16':[162,1022,520,245,243],
 'orb17':[162,1277,520,246,243],
 'orb18':[162,13,769,246,244],
 'orb19':[162,267,769,244,243],
 'orb2':[162,520,22,241,242],
 'orb20':[162,519,769,244,243],
 'orb21':[162,770,769,244,244],
 'orb22':[162,1023,769,245,244],
 'orb23':[162,1276,769,246,244],
 'orb3':[162,773,21,241,244],
 'orb4':[162,1026,22,241,243],
 'orb5':[162,1278,21,244,244],
 'orb6':[162,13,272,245,242],
 'orb7':[162,268,272,242,241],
 'orb8':[162,520,272,242,242],
 'orb9':[162,772,272,242,241],
 'palm':[158,28,344,263,268],
 'poisonCap':[159,346,970,245,249],
 'ridgePine':[158,57,46,209,251],
 'rock':[159,31,680,256,221],
 'ruin':[159,965,54,265,247],
 'rushes':[160,762,982,214,223],
 'sakura':[158,635,329,294,286],
 'sign':[159,1005,361,198,244],
 'stakes':[159,333,379,273,208],
 'summit0':[158,10,643,298,268],
 'summit1':[159,958,650,277,263],
 'tent':[159,344,56,249,247],
 'tor':[159,335,650,279,263],
 'turret':[159,659,46,243,263],
 'wall':[159,27,83,260,206],
 'watch':[158,67,939,188,307],
}

// Aliases give the native layouts a shared atlas while keeping all terrain,
 // pin positions and obstacle footprints independent of the illustrated art.
const tiles={},tileCache={}
function loadIllustrations(){
 Object.assign(tiles,comicRegions)
 const aliases={
   trailPine:'ridgePine',smallPine:'ridgePine',cedar:'fir',bluefir:'fir',
   firgreen:'ridgePine',tall:'elm',old:'great',grove:'broad',umbrella:'fig',
   copper:'maple',blossom:'sakura',bracken:'fern',shrub:'fern',roses:'hibiscus',
   daisy:'hibiscus',moss:'rock',log:'mosslog',crag:'tor',slate:'granite',
   summit2:'summit0',summit3:'summit1',ewe1:'ewe0',ewe2:'ewe0',
   waterfall:'cascade',tower:'watch',toucan:'jr-perch',skiff:'jr-canoe',
   crystal:'tor',bridge:'jr-jetty',castle:'watch',flag:'sign'
 }
 for(const [dest,src] of Object.entries(aliases))tiles[dest]=tiles[src]
}
function tile(name){
 if(tileCache[name])return tileCache[name]
 let [id,x,y,w,h]=tiles[name]
 return tileCache[name]=make(w,h,()=>{
 c.drawImage(assets[id],x,y,w,h,0,0,w,h)
 for(const cut of poseClips[name]||[])c.clearRect(...cut)
 if(id<158)shadePose(w,h,45)
 })
}
const pixCache={}
function pixelTile(name,w,h){
 let key=name+'/'+w+'/'+h
 if(pixCache[key])return pixCache[key]
 let ob=tile(name)
 return pixCache[key]=make(w,h,()=>{
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(ob,0,0,w,h)
 })
}
function pix(pic,x,y,w,h=0,anchor=.5){
 let ob=tile(pic)
 h=h||w*ob.height/ob.width
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(ob,x-w/2,y-h*anchor,w,h)
 c.restore()
}
function face(dx,dy){return abs(dy)>abs(dx)?dy<0?0:2:dx<0?3:1}
// Cel lighting uses the original directional pose as the material map.
// Shade each unique frame once, before resampling it for the two cameras.
// Ink silhouettes and occlusion lines are measured in source texels, so
// the club tip stays at the very same pivot at every zoom.
function shadePose(w,h,cut){
 const img=c.getImageData(0,0,w,h),dst=img.data,tex=new Uint8ClampedArray(dst)
 const lut=[0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7]
 const levels=[29,62,89,121,157,194,223,245]
 const ramp=new Uint8Array(256)
 for(let j=0;j<256;j++)ramp[j]=levels[lut[j>>4]]
 const size=w*h,tone=new Uint8Array(size),d=max(1,round(h/94))
 for(let i=0,p=0;i<size;i++,p+=4){
  if(tex[p+3]<=cut){tex[p+3]=0;continue}
  tone[i]=(tex[p]*5+tex[p+1]*8+tex[p+2]*3)>>4
 }
 const step=w*d
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const p=4*i,alpha=tex[p+3]
  const l=x<d?i:i-d,r=x>=w-d?i:i+d,t=i-step,b=i+step
  if(alpha<1){
   if((x<d||!tone[l])&&(x>=w-d||!tone[r])&&!tone[t]&&!tone[b]){dst[p+3]=0;continue}
   dst[p]=36;dst[p+1]=14;dst[p+2]=33;dst[p+3]=221;continue
  }
  const v=tone[i],avg=(v*4+(tone[i-1]||v)+(tone[i+1]||v)+(tone[i-w]||v)+(tone[i+w]||v))/8
  const rim=(!tone[t]||!tone[l])&&v>72
  const dark=!tone[b]||!tone[r]||v<24||avg<70&&max(tone[l]||0,tone[t]||0,tone[r]||0,tone[b]||0)-v>65
  const key=ramp[round(avg)],shade=key<81
  const factor=shade?1.13:1.25
  if(dark){
   dst[p]=35;dst[p+1]=14;dst[p+2]=34
  }else if(rim){
   dst[p]=255;dst[p+1]=197;dst[p+2]=81
  }else{
   dst[p]=key+(tex[p]-v)*factor+(shade?4:11)
   dst[p+1]=key+(tex[p+1]-v)*factor-(shade?13:3)
   dst[p+2]=key+(tex[p+2]-v)*factor+(shade?4:-10)
  }
  dst[p+3]=min(255,(alpha-cut)*400/(255-cut))
 }
 c.putImageData(img,0,0)
}

// Equipment art is indexed by club and ball ID in the illustrated atlas.
const trailColors=[['#ff9216','#ffe26c'],['#65caff','#eaffff'],['#406dff','#cbf7ff'],['#ba41ff','#ffceff'],['#58e04e','#dcff9c'],['#9c5bff','#5bffff']]
function legendaryTrail(id,b,r,angle,fly){
 let [a,z]=trailColors[id-18],t=clock*6.5
 glow(0,0,3.35*r,a+'b0')
 // Each legendary has a different signature behind the ball, oriented along the shot.
 for(let i=0;i<19;i++){
  let f=(i+clock*12)%19/19,x=-f*r*9,d=r*(1.38-f*.87),y=d*sin(f*19+t)
  if(!fly){x=cos(t*.34+i*2.4)*r*(1.3+.45*f);y=sin(t*.34+i*2.4)*r*(1.3+.45*f)}
  c.globalAlpha=1-f*.82
  if(fly&&id==20&&i<15){let u=-i*r*.47;ln(u,cos(i*21+floor(t*2))*d,u-r*.48,cos((i+1)*21+floor(t*2))*d,z,2)}
  else if(fly&&id==23){
   oval(x,y,1.5,1.5,z);oval(x,-y,1.5,1.5,a);if(i%5==0)star(x,0,3,'#fcdeff')
  }else if(id==22){if(i%2==0)poly([x,y,x+5,y-3,x+6,y,x+1,y+2],i%4?a:z)}
  else if(id==21){if(i%4==0){dia(x,y,4,z);dia(x,y,2,'#7318be')}}
  else if(id==19){if(i%2==0)star(x,y,2+i%3,z)}
  else if(id==18){oval(x,y,r*.51*(1-f),2.6,i%2?a:z)}
  else dot(x,y,i%2?a:z,2)
 }
 c.globalAlpha=1
}
function fireAnim(heat,frame,r){
 const power=heat===2?1.6:1
 const hit=frame>=8,fly=!hit&&frame>=4
 c.save();c.scale(r,r);if(!fly)c.rotate(PI*.5)
 const wave=sin(clock*21)
 const length=power*(fly?5:hit?2.2:2.7)
 for(const [k,col] of [[1,'#4b1428'],[.89,'#f73c18'],[.70,'#ff9621'],[.45,'#fffc96']]){
  c.save();c.scale(k,k)
  c.beginPath();c.moveTo(.67,0)
  c.quadraticCurveTo(.5,-1.7,-length*.84,-1.5+.3*wave)
  c.quadraticCurveTo(-length*.52,-1.03,-length*.48,-.43)
  c.lineTo(-length-.6*wave,.2);c.lineTo(-length*.54,.38)
  c.quadraticCurveTo(-length*.51,.84,-length*.78,1.04+.32*wave)
  c.quadraticCurveTo(-1.1,1.7,.67,0);flood(col)
  c.restore()
 }
 for(let j=0;j<4;j++){
  const u=(clock*2+j*.31)%1
  dia(-.82-u*length,(1.3+.37*sin(j+clock*8))*(j%2?1:-1),.31*(1-u),j%2?'#ffdc47':'#ff6425')
 }
 c.restore()
}
function magicBall(p,st,mode='',angle=0,r=6,echo=false){
 let b=screenPos(p),id=st.ballId,fire=st.heat
 c.save();c.translate(round(b.x),round(b.y))
 if(echo)ring(0,0,r+4,r+4,aqua,null,1.8)
 c.save()
 if(mode=='fly')c.rotate(angle)
 if(id>=18)legendaryTrail(id,b,r,angle,mode=='fly')
 if(fire){
 let i=floor(clock*(fire==2?10:7))%4
 if(mode=='fly')i+=4
 if(mode=='hit')i+=8
 fireAnim(fire,i,r*1.18)
 }
 c.restore()
 {
 oval(0,0,r+1,r+1,echo?'#8ffaff':'#131d28')
 c.drawImage(pixelTile('orb'+id,36,36),-r,-r,2*r,2*r)
 }
 if(!fire&&id==0)dot(-r*.48,-r*.55,'#fff',2)
 c.restore()
}

// Each row starts with the standard club. Full carry, spread radius and apex are in yards.
// Specialty gear changes carry and dispersion. The apex belongs to the club family.
const apexByClub=[37,30,23]
const clubBook=[
 ['Oakwood',200,30,0,50],['Dwarven Forge',211,30,1,84],['Magmacore',225,36,2,113],
 ['Frostbite',189,25,1,72],['Elven Antler',195,28,2,105,{rough:1}],['Arcane',199,31,2,118,{ignore:1}],
 ['Dragonheart',232,34,3,150],['Thunderstrike',212,28,3,155,{hops:1}],
 ['Blacksmith',150,22,0,44],['Bronzehammer',128,20,0,48],['Emberblade',158,23,1,70],
 ['Glacial',145,18,1,87],['Wildroot',131,19,1,85,{rough:1}],['Soulreaper',144,20,2,99,{ignore:1}],
 ['Royal Knight',166,22,2,114],['Clockwork',131,14,3,135],
 ['Stonebreaker',80,12,0,34],['Sunstone',70,10.5,0,42],['Overgrowth',63,10,1,64,{rough:1}],
 ['Permafrost',60,8.9,1,73],['Amethyst',49,8.2,2,89,{ignore:1}],['Dragonhide',81,12,2,98,{sand:1}],
 ['Bonecarver',38,7.5,2,86,{sand:1}],['Moonlight',75,8,3,134,{hops:1}]
].map(([name,carry,spread,tier,price,fx={}],id)=>({name,carry,spread:spread*1.2,tier,price,fx,id,kind:floor(id/8),apex:apexByClub[floor(id/8)],pic:'club'+id}))
const rarities=['Common','Uncommon','Rare','Legendary'],rColor=['#e3ddcb','#89ecad','#70d8ff','#ffd069']
const ballBook=[
 ['Ivory','Standard flight.',{}],
 ['Celtic Knot','−3% spread.',{tight:.03}],
 ['Ironwood','+2% distance.',{power:.02}],
 ['Dwarven Steel','−5% distance and −5% spread.',{power:-.05,tight:.05}],
 ['Gilded Crest','Earn 4 gold for finishing a hole.',{pay:4}],
 ['Lionheart','+4% distance off the tee.',{tee:.04}],
 ['Elven Blessing','Halve rough penalties.',{rough:.5}],
 ['Silverveil','−6% spread.',{tight:.06}],
 ["Dragon's Mark",'+5% distance.',{power:.05}],
 ['Royal Sapphire','−7% spread on the tee.',{teeTight:.07}],
 ['Lunar Silver','+0.5 yd to one-putt radius.',{circle:.5}],
 ['Clockwork','−8% distance and −9% spread.',{power:-.08,tight:.09}],
 ['Amethyst Crown','+1 Focus on the tee.',{teeFocus:1}],
 ['Starweaver','−10% spread.',{tight:.10}],
 ['Bloodstone','+9% distance and +4% spread.',{power:.09,tight:-.04}],
 ['Jade Covenant','Halve sand and rough penalties.',{rough:.5,sand:.5}],
 ['Opalescence','+1 yd to one-putt radius.',{circle:1}],
 ['Ancient Relic','+1 Topple on the tee.',{teeIgnore:1}],
 ['Inferno','+10% distance and −3% spread.',{power:.10,tight:.03}],
 ["Winter's Grasp",'−6% spread and 1 water skip.',{tight:.06,hops:1}],
 ['Stormcaller','+5% distance and +1 tee Topple.',{power:.05,teeIgnore:1}],
 ['Runebound','+1 tee Focus and −5% spread.',{teeFocus:1,tight:.05}],
 ["Nature's Wrath",'Halve lie penalties. −6% spread.',{rough:.5,sand:.5,tight:.06}],
 ['Cosmic Rift','Two tee landings. +5% spread.',{teeEcho:1,tight:-.05}]
].map(([name,note,fx],id)=>({name,note,fx,id,tier:floor(id/6),price:id==0?8:[18,35,59,94][floor(id/6)],pic:'orb'+id}))
function clubTrait(item){
 const a=item.fx
 return a.rough?'Ignore rough':a.sand?'Ignore sand':a.hops?'Skip over water once':a.ignore?'Bypass 1 obstacle':''
}
function bagFor(g){
 if(!g.racks){
 const bought=g.clubKit||[],legacy=[0,7,8,10]
 g.racks=[[0],[8],[16,17]]
 g.selected=[0,8,16]
 for(let k of bought){let id=[1,11,18][k];if(id!=null){g.racks[k].push(id);g.selected[k]=id}}
 let vals=[...new Set([g.ballType||0,...(g.balls||[]),0])].map(i=>legacy[i]??0).slice(0,3)
 g.balls=vals;g.slot=0;delete g.clubKit;delete g.ballType
 }
 g.slot=clamp(g.slot||0,0,g.balls.length-1)
}
function orb(){return ballBook[P.balls[P.slot]]}
function currentClub(k=P.club){return clubBook[P.selected[k]]}
function extraFocus(){let a=orb().fx;return (a.focus||0)+(P.strokes?0:a.teeFocus||0)}
function canSwitch(){return !S.side&&(!P.strokes||P.replaceBall)&&!P.spent.length&&!P.exile.some(a=>a.used)}
function fitClub(id){
 let k=clubBook[id].kind
 if(flight||journey||!P.racks[k].includes(id))return
 P.selected[k]=id;changeClub(k)
}
function fitBall(i){
 if(i==P.slot||!canSwitch()||P.balls[i]==null)return
 let old=extraFocus();P.slot=i
 let delta=extraFocus()-old
 P.focus+=delta;P.base+=delta
 updateView();tone(660);checkpoint()
}
function lostInWater(){
 let lost=orb().name
 P.balls.splice(P.slot,1)
 let empty=!P.balls.length
 if(empty)P.balls.push(0)
 P.slot=0;P.replaceBall=true
 P.loss=lost+' lost in water. '+(empty?'The marshal issued a new Ivory.':'Choose a replacement.')
}
function bagOpen(){openMenu('equipment')}
function nextType(k){changeClub(k)}
function switchVariant(step=1){
 if(flight||journey||screen)return
 const rack=P.racks[P.club]
 if(rack.length<2)return
 fitClub(rack[(rack.indexOf(P.selected[P.club])+step+rack.length)%rack.length])
 toast(currentClub().name+'   •   '+fmt(stats().range)+' yd   •   ±'+spreadYards(stats().radius)+' yd')
}
function activeMark(x,y){dia(x,y,7,gold);dia(x,y,4,'#98511a');dot(x-1,y-1,'#fff4a2',3)}
function bagPanel(panel){
 let m=W/2,x=m-484,y=panel(1054,794,'Golf bag'),v=P.club
 let town=returnStack.includes('reward'),locked=town||!canSwitch()
 txt(town?'Set a club for each type. Choose a ball on the next tee.':P.loss||'If your wedge would go long, click the green to lock to the cup for +'+wedgeLockPercent+'% spread.',m,y+119,18,P.loss&&!town?'#ffb69c':fog)
 const width=312
 for(let i=0;i<3;i++){
 let u=x+i*328,st=statisticsAt(i)
 btn(u,y+151,width,66,'',()=>nextType(i),i==v,18)
 itemArt(currentClub(i).pic,u+34,y+184,51)
 txt(clubs[i],u+70,y+183,22,'#fffbea','left',1)
 txt((town?currentClub(i).carry:fmt(st.range))+' yd',u+width-26,y+184,18,'#fff1b7','right')
 }
 for(let i=0;i<3;i++){
 let u=x+i*328,id=P.racks[v][i],a=clubBook[id],active=id===P.selected[v],b=y+232
 if(!a){emptySlot(u,b,width,118,'Open '+clubs[v].toLowerCase()+' slot');continue}
 let hot=zone(u,b,width,118,()=>fitClub(id))
 tray(u,b,width,118,hot||active,active)
 itemArt(a.pic,u+49,b+57,81)
 txt(a.name,u+101,b+28,18,pale,'left',1)
 txt(a.carry+' yd   •   ±'+spreadYards(a.spread)+' yd',u+101,b+57,16,gold,'left')
 txt(clubTrait(a)||rarities[a.tier],u+101,b+86,15,rColor[a.tier],'left')
 if(active)activeMark(u+width-20,b+20)
 }
 txt('Golf balls     '+P.balls.length+' / 3',x,y+391,23,gold,'left',1)
 txt(town?'Water costs you the ball.':locked?'Locked until the next tee or a water loss.':'Select before playing a card. A water landing costs the ball.',x+968,y+391,16,locked?fog:aqua,'right')
 for(let i=0;i<3;i++){
 let u=x+i*328,a=ballBook[P.balls[i]],b=y+421,active=i==P.slot
 if(!a){emptySlot(u,b,width,128,'Open ball slot');continue}
 let hot=!locked&&zone(u,b,width,128,()=>fitBall(i))
 tray(u,b,width,128,hot||active,active)
 itemArt(a.pic,u+48,b+47,70)
 txt(a.name,u+96,b+34,19,pale,'left',1);txt(rarities[a.tier],u+96,b+62,15,rColor[a.tier],'left')
 txt(a.note,u+width/2,b+101,15,fog)
 if(active)activeMark(u+width-20,b+20)
 }
 rule(x,y+576,968)
 txt('Card dealer',x,y+606,20,gold,'left',1)
 txt('Visit the Weirwood in the glade to see three cards and keep one for 15 gold.',x+139,y+606,17,fog,'left')
 let st=stats()
 txt(town?'Changes apply from the next tee.':currentClub().name+'   •   '+fmt(st.travel)+' yd carry   •   ±'+spreadYards(st.radius)+' yd spread',x,y+661,19,aqua,'left')
 if(P.contract!=null){
  let wager=contracts[P.contract]
  txt(wager[0]+'   •   '+P.wager.stake+'g bet / '+betTotal(P.contract)+'g return',x,y+694,17,gold,'left',1)
  txt(wager[1],x,y+720,16,cream,'left')
 }
 else txt('Carry up to three of each club type and three balls.',x,y+704,16,fog,'left')
 btn(x+685,y+664,279,73,town?'Done':'Equip & return',closeMenu,true,21)
}
function tray(x,y,w,h,hot,active=false){
 if(onPaper)return paperTray(x,y,w,h,hot,active)
 box(x,y,w,h,active?'#ffe489':hot?'#d39c5a':'#665365',9)
 box(x+2,y+2,w-4,h-4,active?'#38334a':hot?'#28344b':'#151a30',8)
 if(active)rect(x+7,y+12,2,h-24,'#ffd06a')
}
function emptySlot(x,y,w,h,label){
 box(x,y,w,h,onPaper?'#ac773e3e':'#161b2f',8);txt(label,x+w/2,y+h/2,16,'#8891ae')
}

// Card numbers match the supplied prints. Slot 11 is a blank swatch.
const spells=[null,
 ['Step on It',1,'+10% distance','',0],
 ['Punch Shot',1,'−10% spread','',1],
 ['Best Ball',1,'+1 Scramble','',2],
 ['Caddies Read',1,'Draw 1','−5% spread',3],
 ['Lock In',1,'Draw 3','Put 1 on deck',3],
 ['Break Through',1,'+1 Topple','',0],
 ['Bounce Shot',1,'+1 Hop','',4],
 ['Grip and Rip',2,'+30% distance','+5% spread',0],
 ['Road Soda',0,'+1 Focus','Exile',4],
 ['Butter Hands',3,'−50% spread','',1],null,
 ['Fireball',3,'+70% distance','+20% spread',0],
 ['Dilly Dally',1,'Gain 15 gold','Exile',3],
 ['Hop-Scotch',1,'Double Hop','',4],
 ['Distance Control',1,'Shorten carry','by up to 20 yd',1],
 ['Hopper',2,'+2 Hop','Draw 2',3],
 ['Skipper',2,'+2 Hop','−10% spread',1],
 ['Encantation',3,'Cards in hand','cost 1 less',2],
 ['Practice Swing',1,'Remove 1 discard','for the run • Exile',3],
 ['Fade',1,'Curve 25 yd','to the right',4],
 ['Draw',1,'Curve 25 yd','to the left',4],
 ['Stinger',1,'Lower flight','+20% distance',0],
 ['Dispel',1,'Exile a curse','or draw 1',2],
 ['Trail Blazer',1,'Ignore rough','',1],
 ['Warm up Routine',2,'Next swing only','+30% carry, −30% spread',0],
 ['Illusionist',2,'+3 Scramble','',2],
 ['Foot Wedge',1,'Move the ball','10 yd sideways',4],
 ['Clean and Place',2,'Draw 2','Ignore rough',3],
 ['Mulligan',2,'Replay last shot','Keep this hand',2],
 ['Loft',1,'+12 yd apex','−5% distance',0],
 ['Backspin',1,'+2 yd to the','one-putt radius',1],
 ['Lay Up',1,'−25% distance','−20% spread',4],
 ['Sand Save',1,'Ignore sand','In sand, +1 Focus',3],
 ['Rain Check',0,'Bank up to 2 Focus','for next shot • Exile',2],
 ['Recall',1,'Return 1 discard','to hand • Exile',3],
 ['Flag Hunter',2,'+4 yd to the','one-putt radius',1],
 ['Trail Mix',0,'Cure poison','Draw 1 • Exile',4],
 ['Fresh Start',1,'Discard your hand','Draw one more • Exile',3],
 ['Lifeline',2,'Keep ball in water','No penalty stroke',4],
 ['Run Out',1,'+8 yd carry','Draw 1',0],
 ['Follow Through',1,'+8% per prior play','Maximum +24%',0],
 ['Bramble',9,'+24% spread','while held',1],['Ash',9,'−15% distance','while held',0],['Gloom',9,'+30% spread','while held',2]
]
const cardPool=spells.flatMap((s,i)=>s&&i<42?[i]:[])
const starter=[1,1,1,1,2,2,2,3,4,5,6,7,8,9,10]
const cardDialogs=['lock','control','foot','forget','recall','dispel']
const gear=[['Dewdrop','Reduce spread by 18%.'],['Cloud Boots','Rough has no effect.'],['Pearl Shell','Skip over water up to 3 times.'],['Goldfinch','Gain 24 gold after each hole.'],['Rune Ring','Your first spell costs 1 less each stroke.'],['Glass Lens','Draw an extra card each stroke.'],['Sandglass','Ignore sand penalties.'],['Bright Star','Gain 1 Focus each stroke.']]
const guides=[['Pip','Balanced clubs and three Focus.'],['Finch','Two tee drives to choose from. No water skips.'],['Mira','25% tighter spread. 12% shorter range.'],['Ash','20% more range. 22% wider spread.']]
const clubs=['Driver','Iron','Wedge'],modes=['Tournament','Daily challenge','Co-op scramble','Local versus','Rival match']
const curse=['Bramble raises spread','Ash shortens range','Gloom raises spread']
let scouting=false,handMotion=[],hoverLift=[],S,P,undo=[],screen='',flight=null,choices=[],clock=0,tip='',tipUntil=0,audioOn=read('sound',true),ac,handStart=0,activeGuide=0,sub='',page=0,parts=[],shopPage=0,prevScreen='',cam={x:360,y:225,z:1},camGoal={x:360,y:225,z:1},overview=false
// A round, its records and discoveries refer to one specific layout order.
function storageKey(k){
 if(k==='encyclopedia')return 'arcane.starter9.'+k
 return ['scores','run'].includes(k)?'arcane.nines.'+k:'swg6'+k
}
function read(k,d){
 try{
  const current=localStorage.getItem(storageKey(k))
  const fallback=k==='sound'?localStorage.getItem('swg5'+k):null
  return JSON.parse(current??fallback)??d
 }catch{return d}
}
function storeData(k,v){try{localStorage.setItem(storageKey(k),JSON.stringify(v))}catch{}}
function checkpoint(){if(!flight&&!journey&&!S.practice)storeData('run',{S,undo,courseTime,screen:[screen,...returnStack].find(t=>['tally','reward','end','pick',...cardDialogs].includes(t))||'',choices})}
function clone(a){return JSON.parse(JSON.stringify(a))}
function tone(freq,len=.13,delay=0,type='sine',vol=.06,end=freq){
 if(!audioOn||!ac)return
 let a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 a.type=type;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(g);g.connect(ac.destination);a.start(t);a.stop(t+len+.02)
}
function chord(seq){seq.forEach((n,i)=>tone(n,.36,i*.09,'triangle',.08))}
function toast(s,t=2.4){tip=s;tipUntil=clock+t}
function nextRand(){S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0;return S.seed/4294967296}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=floor(nextRand()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
function player(guide){return {guide,score:0,scores:[],deck:starter.map(id=>({id})),gold:75,items:[],clubKit:[],balls:[],ballType:0,contract:null,hex:0}}
function newGame(mode=0,guide=0,wild=true,practice=-1,heroes=[0,1],nine=0){
 bookNews=[];newsUntil=0
 titleOpen=false;parkedRound=practice<0?null:parkedRound
 let date=new Date().toISOString().slice(0,10)
 S={version:32,nine:practice>=0?floor(practice/9):nine,heroes:heroes.slice(),mode,practice:practice>=0,seed:mode==1?Number(date.replaceAll('-','')):Math.random()*4294967296>>>0,date,hole:practice>=0?practice%9:0,turn:0,players:[player(mode==1?0:guide)]}
 if(mode==3)S.players.push(player(guide))
 if(mode===4){
  S.heroes[1]=[3,4,5].includes(heroes[1])?heroes[1]:3
  S.players.push(player(0));S.rivalSpeed=1
 }
 startHole()
}
function startHole(){
 speedUp=false;keyPulse=null;moveKeys.clear()
 origin='';returnStack=[];
 P=S.players[S.turn];P.roundStats=emptyStats();loadCourse()
 bagFor(P);P.replaceBall=false;P.loss='';scouting=false;P.hazards=0;P.riverCount=0;P.played=0;P.bountyResult=''
 P.spores=false;P.sale=null;P.marketTab=-1;P.blockedCount=0
 Object.assign(P,{ball:{...tee},strokes:0,hand:[],spent:[],discard:[],exile:[],distance:0,tight:0,broken:[],autoPuts:0,purchased:false})
 P.shotsTaken=0;P.lastLie=null;P.warm=0;P.banked=0
 P.draw=clone(P.deck)
 shuffle(P.draw)
 if(!S.hole&&!S.mode){
  // A first hand introduces the four basic shot mechanics.
  P.draw=[1,2,3,6,7].flatMap(id=>{
   let i=P.draw.findIndex(a=>a.id===id)
   return i<0?[]:P.draw.splice(i,1)
  }).concat(P.draw)
 }
 if(boss)P.draw.unshift({id:42+day})
 S.side=0;S.relay=0;S.pending=[]
 overview=false;flight=null;choices=[];tipUntil=0;parts=[]
 beginTurn();cam={...camGoal};startTee()
}
function has(i){return P.items.includes(i)}
function draw(n){while(n-->0){
 if(!P.draw.length){P.draw=shuffle(P.discard);P.discard=[]}
 if(!P.draw.length)break
 P.hand.push(P.draw.shift())
}}
function beginTurn(){
 screen='';undo=[];handMotion=[];hoverLift=[];for(let ex of P.exile)ex.used=false;P.discard.push(...P.hand,...P.spent);for(let a of P.discard)delete a.discount;P.hand=[];P.spent=[]
 if(boss&&P.strokes>0&&P.strokes%2==0)P.draw.unshift({id:42+day})
 draw(5+Number(heroId()===3)+Number(has(5)))
 P.focus=3+Number(heroId()===2&&!P.strokes)+Number(has(7))+S.relay+extraFocus()+P.banked;S.relay=0;P.banked=0;P.base=P.focus
 P.fx={power:P.warm,reduce:P.warm,echo:0,hops:0,ignore:Number(heroId()===4&&!P.strokes),curve:0,loft:0,trim:0,extraSpread:0,cast:0};P.warm=0
 delete P.plan;autoClub();handStart=clock;resetRival();checkpoint()
}
function autoClub(){
 P.approach=false;P.aim={...defaultTarget()};let d=dist(P.ball,pin)
 // Prefer a club that can reach the pin, then the shortest excess carry.
 let k=0,err=1e9
 for(let i=0;i<3;i++){
  let r=statisticsAt(i).range,v=r>=d?(r-d)*.2:abs(d-r)+12
  if(v<err){k=i;err=v}
 }
 // Respect the chosen model in each slot between shots.
 // Choose the closest carry on both short holes, including the Dwarf's bonus.
 if(map.par===3&&dist(P.ball,tee)<1)
  k=abs(statisticsAt(1).range-d)<abs(statisticsAt(0).range-d)?1:0
 P.club=k
 resetAim(defaultTarget())
 openLine()
}
// When the initial line runs directly into a trunk or penalty, offer
// a playable direction with the same club. Never redirect a player's aim or
// a shot at the green. Use fixed samples so previewing consumes no game RNG.
function openLine(){
 const start=stats(),d=dist(P.ball,pin)
 if(start.canCheck)return
 const blocked=o=>o.penalty||o.block>=0
 const centerShot=landing(start,0,0)
 const atTee=dist(P.ball,tee)<1
 if(atTee&&centerShot.label==='Green')return
 if(!blocked(centerShot)&&(!atTee||['Fairway','Green'].includes(centerShot.label))){
  if(!atTee||!planningSamples.some(([x,y])=>landing(start,x,y).penalty))return
 }
 const a=atan2(start.a.y,start.a.x)
 let best=null,bestScore=Infinity
 for(let deg=2;deg<=(centerShot.block>=0?82:36);deg+=2)for(let sign of [-1,1]){
  const r=a+sign*deg*PI/180,dir={x:cos(r),y:sin(r)}
  const goal={x:P.ball.x+dir.x*start.range,y:P.ball.y+dir.y*start.range}
  const shot=statisticsAt(P.club,currentClub(),goal,false),center=landing(shot,0,0)
  if(blocked(center)||dist(center.q,P.aim)>=dist(P.ball,P.aim))continue
  let risk=0
  for(const [u,v] of planningSamples){
   const o=landing(shot,u,v)
   risk+=o.penalty?24:o.block>=0?14:0
  }
  const score=deg+risk*4/planningSamples.length+(center.label==='Rough'?34:center.label==='Sand'?40:center.label==='Fringe'?23:0)
  if(score<bestScore){bestScore=score;best={x:P.ball.x+d*dir.x,y:P.ball.y+d*dir.y}}
 }
 if(best){
  if(!blocked(centerShot)&&centerShot.label==='Fairway'&&bestScore>=24)return
  P.aim=best;P.full=false;updateView()
 }
}
function resetAim(target=pin){P.approach=false;P.aim={...target};P.full=true;scouting=false;updateView()}
function changeClub(i){P.club=(i+3)%3;overview=false;resetAim(P.aim);tone(360,.12);checkpoint()}
function cost(card){
 let price=spells[card.id][1]
 if(price>=9)return price
 let free=firstSpell()
 return (bellTurn()&&free?0:max(0,price-(card.discount||0)-Number(has(4)&&free)))
}
// A mulligan rewinds the lie and on-course consequences, not the new hand or purchases.
const lieKeys=['ball','strokes','broken','shotsTaken','hazards','blockedCount','riverCount','roundStats','balls','slot','ballType','spores']
function snapshotLie(){return clone(Object.fromEntries(lieKeys.map(k=>[k,P[k]])))}
function footLie(sign){
 let a=stats().a,q={x:P.ball.x-sign*a.y*10,y:P.ball.y+sign*a.x*10}
 if(['Water','Beyond','Green'].includes(lie(q))||trees.some(t=>dist(t,q)<t.r))return null
 return q
}
function play(i){
 let card=P.hand[i];if(!card)return
 let id=card.id,v=cost(card),f=P.fx
 if(id>=42)return toast('Play Dispel to exile a curse.')
 if(P.focus<v)return toast('You need '+v+' Focus for '+spells[id][0]+'.')
 if(id==14&&!f.hops)return toast('Add Hop first, then double it.')
 if([19,35].includes(id)&&!P.discard.some(c=>id==35||c.id<42))return toast('No eligible discards yet.')
 if(id==29&&(!P.lastLie||S.side))return toast('Play a shot before taking a mulligan.')
 if(id==27&&!footLie(1)&&!footLie(-1))return toast('Neither side has a playable lie.')
 undo.push(clone(S));P.focus-=v;P.hand.splice(i,1);handMotion.splice(i,1);hoverLift.splice(i,1)
 parts.push({type:'spell',start:clock,col:theme[spells[id][4]],x:W/2+(i-P.hand.length/2)*min(151,820/(P.hand.length+1)),y:H-154})
 P.played++;f.cast++
 delete card.discount
 if([9,13,19,34,35,37,38].includes(id))P.exile.push({...card,used:true})
 else P.spent.push(card)
 switch(id){
 case 1:f.power+=.10;break
 case 2:f.reduce+=.10;break
 case 3:f.echo++;break
 case 4:draw(1);f.reduce+=.05;break
 case 5:draw(3);if(P.hand.length)screen='lock';break
 case 6:f.ignore++;break
 case 7:f.hops++;break
 case 8:f.power+=.3;f.extraSpread+=.05;break
 case 9:P.focus++;break
 case 10:f.reduce+=.5;break
 case 12:f.power+=.7;f.extraSpread+=.2;break
 case 13:P.gold+=15;toast('+15 gold');break
 case 14:f.hops*=2;break
 case 15:screen='control';break
 case 16:f.hops+=2;draw(2);break
 case 17:f.hops+=2;f.reduce+=.1;break
 case 18:for(let a of P.hand)a.discount=(a.discount||0)+1;break
 case 19:screen='forget';break
 case 20:f.curve+=25;break
 case 21:f.curve-=25;break
 case 22:f.low=true;f.power+=.2;break
 case 23:if(P.hand.some(a=>a.id>=42))screen='dispel';else draw(1);break
 case 24:f.rough=true;break
 case 25:P.warm+=.30;break
 case 26:f.echo+=3;break
 case 27:screen='foot';break
 case 28:draw(2);f.rough=true;break
 case 29:Object.assign(P,clone(P.lastLie));P.lastLie=null;P.replaceBall=false;P.loss='';autoClub();break
 case 30:f.loft+=12;f.power-=.05;break
 case 31:f.circle=(f.circle||0)+2;break
 case 32:f.power-=.25;f.reduce+=.20;break
 case 33:if(lie(P.ball)=='Sand')P.focus++;f.sand=true;break
 case 34:f.bank=true;break
 case 35:screen='recall';break
 case 36:f.circle=(f.circle||0)+4;break
 case 37:P.spores=false;draw(1);break
 case 38:{let n=P.hand.length;for(let a of P.hand)delete a.discount;P.discard.push(...P.hand);P.hand=[];draw(n+1);break}
 case 39:f.safe=true;break
 case 40:f.extraCarry=(f.extraCarry||0)+8;draw(1);break
 case 41:f.power+=min(3,f.cast-1)*.08;break
 }
 page=0;handMotion=[];hoverLift=[];updateView()
 chord([540,810,1080]);checkpoint()
}
function revert(){
 if(!undo.length)return
 let old=P
 S=undo.pop();P=S.players[S.turn]
 if(dist(old.ball,P.ball)<.001)for(let k of ['selected','club','aim','full','approach'])P[k]=old[k]
 handMotion=[];hoverLift=[]
 tone(360);updateView();checkpoint()
}
function updateView(){
 if(overview){
  const b=map.box,top=125,bottom=H-332
  const z=min((bottom-top)/(b.h+12),(W-558)/(b.w+10))
  camGoal={x:500,y:450+(H-top-bottom)/2/z,z}
  return
 }
 if(scouting)return
 if(flight?.putting){camGoal={x:pin.x,y:pin.y+5,z:10.8};return}
 // Frame the lie and the entire projected flight in the space between the
 // HUD and the hand. Spare room above the landing ring keeps the pin visible.
 const st=flight?.st||stats(),p=P.ball,r=st.radius,g=st.goal,b=st.base
 // Keep the aim ring and the projected impact area in view together.
 let left=min(p.x-15,min(b.x,g.x)-r),right=max(p.x+15,max(b.x,g.x)+r)
 let topY=min(p.y-16,min(b.y,g.y)-r),bottomY=max(p.y+8,max(b.y,g.y)+r)
 if(min(dist(g,pin),dist(b,pin))<r+48){
  left=min(left,pin.x-24);right=max(right,pin.x+24)
  topY=min(topY,pin.y-(max(17,map.scale*76)));bottomY=max(bottomY,pin.y+23)
 }
 const arc=flightArc(p,g,st.peak,st.bend)
 for(let i=1;i<=24;i++){
  const u=pointOnArc(arc,i/24)
  left=min(left,u.x);right=max(right,u.x)
  topY=min(topY,u.y-u.height);bottomY=max(bottomY,u.y)
 }
 if(st.hops||st.waterHop||st.skips){
  const {x,y}=landing(st,0,0).final
  left=min(left,x-r);right=max(right,x+r);topY=min(topY,y-r);bottomY=max(bottomY,y+r)
 }
 const top=118,bottom=H-276
 const z=min(7.3,(bottom-top)/(bottomY-topY),(W-631)/(right-left))
 camGoal={x:(left+right)/2,y:(topY+bottomY)/2+(H-top-bottom)/2/z,z}
}
function scrollHole(delta,dx=0){
 if(screen||flight||journey||!(delta||dx))return
 if(overview){overview=false;updateView()}
 if(!scouting){scouting=true;camGoal={...camGoal,z:map.pineglass?clamp((W-581)/map.box.w,4.6,7.3):clamp((W-581)/map.box.w,2.5,6.4)}}
 const {z,x,y}=camGoal
 camGoal={x:clamp(x+dx/z,map.box.x,map.box.x+map.box.w),y:clamp(y+delta/z,map.box.y,map.box.y+map.box.h),z}
}
function returnView(){scouting=false;overview=false;updateView()}
function aim(p){
 if(abs(p.x-pin.x)<9/cam.z&&p.y<=pin.y&&p.y>pin.y-20/cam.z)p={...pin}
 if(dist(p,P.ball)<.2)return
 P.aim=dist(p,pin)<6/cam.z?{...pin}:p;P.approach=P.club===2&&stats().canCheck&&lie(P.aim)=='Green'
 if(P.approach)P.aim={...pin}
 P.full=false
}
function swing(){
 if(screen||flight||journey)return
 if(scouting){returnView();return}
 launchShot()
}
function launchShot(){
 let st=stats()
 if(!st.travel)return
 P.before=snapshotLie();P.banked=P.fx.bank?min(2,P.focus):0
 trackSwing(st)
 let opts=st.mirror?mirrorShot(st):[calcLanding(st)]
 for(let i=0;i<st.echo;i++)opts.push(calcLanding(st))
 for(const o of opts)o.golfer=heroId()
 flight={start:clock,opts,st,len:max(...opts.map(o=>flightDuration(o,st))),hit:false}
 updateView();if(S.mode!=2||S.side)P.spores=false;P.loss='';P.replaceBall=false
 tipUntil=0;undo=[];tone(190,.25,0,'triangle',.08,75)
}
function flightDuration(o,st){return o.arcs.reduce((t,a)=>t+legDuration(a,st),0)}
function finishFlight(){
 let opts=flight.opts;flight=null
 // Only the resulting lies belong to a saved Echo or scramble choice.
 for(const o of opts)delete o.arcs
 resolveBatch(opts)
}
function resolveBatch(opts){
 if(S.mode==2&&!S.side&&!opts.some(o=>o.holed)){
 S.pending=opts;S.side=1;beginTurn();toast('Player 2  •  Try for a better landing');return
 }
 choices=S.pending.concat(opts);S.pending=[];S.side=0
 let win=choices.find(o=>o.holed)
 if(win||choices.length==1)settle(win||choices[0])
 else {screen='pick';checkpoint()}
}
function settle(o){
 choices=[];screen=''
 if(o.label==='Water')reactToShot(o,false,()=>beginResult(o))
 else beginResult(o)
}
function commitStroke(o){
 P.lastLie=P.before;P.before=null
 recordLie(o);trackLie(o);P.shotsTaken=(P.shotsTaken||0)+1
 P.ball=o.q;P.strokes+=1+o.penalty;P.broken.push(...o.broken)
 if(o.penalty)P.hazards++
 if(o.penalty&&o.label=='Water')lostInWater()
 if(o.block>=0)P.blockedCount++
 if(o.putts){let puts=o.putts;P.strokes+=puts;P.autoPuts=puts
 if(typeof assets=='undefined'||!assets.length){endHole(true);return}
 let middle={x:pin.x*.79+P.ball.x*.21+1,y:pin.y*.79+P.ball.y*.21-1}
 flight={putting:true,golfer:o.golfer,start:clock,from:P.ball,first:puts==1?pin:middle,len:puttTime*(puts==1?1.06:1.76),chimed:false}
 tipUntil=0;overview=false;updateView();tone(524,.16);return}
 if(o.holed||P.strokes>=par+5){if(!o.holed)P.strokes=par+5;endHole(o.holed);return}
 if(o.penalty){toast((o.label=='Water'?'Water':'Out of bounds')+'  •  +1 penalty stroke');tone(140,.32,0,'triangle',.14,44)}
 else tone(410,.11)
 for(let e of P.exile)e.used=false
 overview=false;beginTurn()
 if(P.replaceBall){if(assets.length&&P.balls.length>1)bagOpen();else toast(P.loss+'   +1 stroke',3.3)}
 if(o.waterSave)toast('Lifeline   •   Ball saved. Replay from the same lie.')
 else if(!o.penalty&&!P.spores)toast((o.block>=0?o.label+' stopped the ball':lie(P.ball))+'  •  '+fmt(yards(P.ball,pin))+' yd to go',1.7)
}
function fmt(n){return n<10?n.toFixed(1):String(round(n))}
function spreadYards(n){return String(round(n*10)/10)}
function signed(n){return n>0?'+'+n:n==0?'E':String(n).replace('-','−')}
function result(d){return d< -3?'Condor':(['Albatross','Eagle','Birdie','Par','Bogey','Double bogey','Triple bogey'][d+3]||signed(d))}
const payouts=[['Eagle or better',50],['Birdie',25],['Par',15],['Bogey or worse',0]]
const payoutTier=d=>clamp(2+d,0,payouts.length-1)
function baseGold(d){return payouts[payoutTier(d)][1]}
function endHole(holed){
 let d=P.strokes-par
 if(holed)parts.push({type:'win',start:clock,col:gold,x:W/2,y:H/2});P.score+=d;P.scores.push(d);P.holed=holed
 P.gain=baseGold(holed?d:5)
 P.gearBonus=(has(3)?24:0)+(holed?(orb().fx.pay||0):0)
 P.paid=false;completeContract(d)
 if(S.practice){payMarshal();screen='practiceDone';undo=[];chord([440,554,660,880]);return}
 if(S.mode===4&&!S.turn){
  S.turn=1;startHole();return
 }
 if(S.mode===4){S.turn=0;P=S.players[0]}
 undo=[];showTally()
}
function advanceFromCard(){
 if(screen!=='tally')return
 const match=S.mode===4

 let failed=match?P.score>=S.players[1].score:isLastHole()&&S.mode<2&&P.score>0
 if(isLastHole()&&(S.mode!=3||S.turn)){
 payMarshal();screen='end';S.failed=failed;saveScore();chord(failed?[380,302,225]:[440,554,660,880,1108]);checkpoint();return
 }
 screen='reward';shopPage=0;undo=[]
 openStock()
 chord([523,659,784,1047]);checkpoint()
}
function nextHole(){
 payMarshal()
 if(S.mode==3)S.turn=1-S.turn
 if(!S.turn)S.hole++
 startHole()
}
function saveScore(){
 let rows=read('scores',[])
 for(let [i,p] of S.players.entries())if(S.mode!==4||!i)rows.push({nine:S.nine,rival:S.mode===4?S.heroes[1]:null,mode:S.mode,date:S.date,score:p.score,holes:p.scores.length,failed:S.failed,tied:S.mode===4&&p.score===S.players[1].score,player:i+1})
 storeData('scores',rows.slice(-200))
}
function restoreRun(data){
 bookNews=[];newsUntil=0
 titleOpen=false;S=data.S;P=S.players[S.turn];screen=data.screen;overview=false;flight=null;scouting=false;speedUp=false;returnStack=[];moveKeys.clear();tipUntil=0;parts=[];choices=data.choices||[];undo=data.undo||[]
 // Discard retired conditions on both resume and card undo.
 for(const state of [S,...undo]){
  state.version=32;delete state.wind;delete state.climate
  for(const {fx} of state.players){
   if(!fx)continue
   // Migrate only active effects. Completed shots retain their saved lies.
   if(fx.stop)fx.circle=(fx.circle||0)+2
   if(fx.run)fx.extraCarry=(fx.extraCarry||0)+8
   delete fx.stop;delete fx.run
  }
 }
 loadCourse();courseTime=data.courseTime||0
 for(let g of S.players)bagFor(g)
 // Only recalculate an unclaimed payout when loading a previous save.
 if(screen==='reward'&&!P.paid)P.gain=baseGold(P.holed?P.strokes-par:5)
 if(screen=='reward'&&!P.sale)openStock()
 if(screen=='reward'){stockForStop();arriveMarket()}
 resetRival();scoreTime=clock;updateView();cam={...camGoal};checkpoint()

}

function onePutt(){return 4+(orb().fx.circle||0)+(P.fx?.circle||0)}
const wedgeLockPercent=15,hopYards=20,hopApex=3
function statisticsAt(k,club=currentClub(k),target=P.aim,lock=P.approach){
 const l=lie(P.ball),f=P.fx,a=orb().fx,b=club.fx
 const sand=l=='Sand'&&!has(6)&&!f.clean&&!f.sand&&a.sand!==1&&!b.sand
 const rough=l=='Rough'&&!has(1)&&!f.clean&&!f.rough&&a.rough!==1&&!b.rough
 const liePenalty=sand?.40*(1-(a.sand||0)):rough?.20*(1-(a.rough||0)):0
 const boost=(a.power||0)+(P.strokes?0:a.tee||0)
 const spell=P.distance+f.power
 let power=(1+spell-P.hand.filter(c=>c.id==43).length*.15)*(1+boost)*[1,1,.88,1.2][P.guide]
 let spread=club.spread/club.carry*(1-(a.tight||0)-(P.strokes?0:a.teeTight||0))*[1,1,.75,1.22][P.guide]*(has(0)?.82:1)*(1+day*.07)
 const hero=heroId(),strength=hero===0?1.15:1
 // The Dwarf's extra reach does not inflate the club's spread.
 const normalRange=club.carry*max(.18,power)
 const range=max(1,normalRange*strength*(1-liePenalty)*(P.spores?.70:1)-f.trim+(f.extraCarry||0))
 // The pattern grows relative to a clean lie, even as the carry shrinks.
 const spreadMod=(1+liePenalty)*(hero===1?.85:1)*(P.spores?1.30:1)
 let debuff=P.hand.reduce((n,c)=>n+(c.id==42?.24:c.id==44?.30:0),0)
 spread*=max(.045,(1-f.reduce)*(1-P.tight))*(1+debuff+f.extraSpread)
 // Locking shortens the carry. Use the same spread as the unlocked shot
 // before applying the surcharge, even when the pin is only a few yards away.
 const d=dist(P.ball,target),toPin=dist(P.ball,pin)
 const canCheck=k===2&&range>toPin+.001
 const locked=canCheck&&lock
 const travel=locked?toPin:range,aimAt=locked?pin:target,len=locked?toPin:d
 const dir=len>.0001?{x:(aimAt.x-P.ball.x)/len,y:(aimAt.y-P.ball.y)/len}:{x:1,y:0}
 const base={x:P.ball.x+dir.x*travel,y:P.ball.y+dir.y*travel}
 // On the map +y is down. The golfer's right is 90 degrees clockwise.
 const bend={x:-dir.y*f.curve,y:dir.x*f.curve}
 const goal={x:base.x+bend.x,y:base.y+bend.y}
 const lockFactor=locked?1+wedgeLockPercent/100:1
 spread*=spreadMod
 const radius=max(.18,normalRange*spread)*lockFactor
 spread*=lockFactor
 const hops=f.hops,skips=P.guide==1?0:(has(2)?3:0)+(a.hops||0)+(b.hops||0)
 let ignore=f.ignore+(P.strokes?0:a.teeIgnore||0)+(b.ignore||0)
 let echo=f.echo+(P.strokes?0:a.teeEcho||0)+Number(P.guide==1&&!P.strokes&&!k)
 let active=spell>0
 let heat=(1+spell)*(1+boost)>=1.4-1e-8||power>=1.4-1e-8?2:active||boost>0||spell>0?1:0
 // Sample the final range. Reserve its last few yards for motion on grass.
 const roll=hops?0:min([9,5,2][k]*(f.low?1.3:1),travel*.14)
 return {roll,liePenalty,waterHop:hero===5?1:0,bend,skips,safe:f.safe,sand,rough,canCheck,short:locked,mirror:false,range,spread,travel,goal,base,radius,a:dir,hops,club:k,peak:club.apex*(f.low?.52:1)+f.loft,ignore,echo,l,heat,ballId:orb().id}
}
function stats(){return statisticsAt(P.club)}
const skipTime=.37,puttTime=1.3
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
 const x=st.a.x*st.travel+2*st.bend.x,y=st.a.y*st.travel+2*st.bend.y
 const m=hypot(x,y)
 return m?{x:x/m,y:y/m}:st.a
}
const straight={x:0,y:0}
function flightArc(from,to,apex,bend=straight){
 const spin=hypot(bend.x,bend.y)
 // Bound each chord's error by 1/48 yd. Align the turn boundaries
 // with samples so the straight opening and finish stay exact.
 const steps=sqrt(12*spin/.6)
 const n=spin?10*ceil(steps/10):1
 let track=[{x:from.x,y:from.y,s:0}],D=0
 for(let j=1;j<=n;j++){
  const p=j===n?to:airPoint(from,to,j/n,bend)
  D+=dist(track[j-1],p)
  track.push({x:p.x,y:p.y,s:D})
 }
 return {apex,track,D,n,pad:spin*.35,end:1}
}
// Both the live ball and the collision solver use the same cumulative yards.
function pointOnArc(arc,t){
 const k=clamp(t,0,1)*arc.n,i=min(arc.n-1,floor(k)),u=k-i
 const a=arc.track[i],b=arc.track[i+1]
 return {x:a.x+u*(b.x-a.x),y:a.y+u*(b.y-a.y),height:ballHeight(arc.apex,a.s+u*(b.s-a.s),arc.D)}
}
function arcContact(arc,ob){
 const {apex,track,D,n,pad}=arc,from=track[0],to=track[n],r=ob.r+pad
 if(!D||ob.x<min(from.x,to.x)-r||ob.x>max(from.x,to.x)+r||
    ob.y<min(from.y,to.y)-r||ob.y>max(from.y,to.y)+r)return Infinity
 // A golfer may play out of a footprint where the previous shot stopped.
 const gap=dist(from,ob)-ob.r
 if(gap<=.001)return Infinity
 for(let i=0;i<n;i++){
  const a=track[i],b=track[i+1],dx=b.x-a.x,dy=b.y-a.y,x=ob.x-a.x,y=ob.y-a.y
  const dd=dx*dx+dy*dy,dot=x*dx+y*dy,disc=dot*dot-dd*(x*x+y*y-ob.r*ob.r)
  if(!dd||disc<0)continue
  const root=sqrt(disc)
  let entry=max(0,(dot-root)/dd),exit=min(1,(dot+root)/dd)
  if(entry>exit)continue
  const span=b.s-a.s,first=a.s+entry*span,last=a.s+exit*span
  if(ballHeight(apex,first,D)<=ob.height)return (i+entry)/n
  // A concave arc clears the whole interval if both ends are above the top.
  if(ballHeight(apex,last,D)>ob.height)continue
  const crossing=D*(1+sqrt(max(0,1-ob.height/apex)))/2
  const t=(i+clamp((crossing-a.s)/span,entry,exit))/n
  return t
 }
 return Infinity
}
const cupRadius=.95
function landing(st,u,v){
 const end={x:st.goal.x+u*st.radius,y:st.goal.y+v*st.radius}
 const dir=arrivalHeading(st),roll=min(st.roll||0,dist(P.ball,end)*.18)
 let start=P.ball,point={x:end.x-dir.x*roll,y:end.y-dir.y*roll}
 let points=[],arcs=[],ignored=st.ignore,spent=[],hops=st.hops,skips=st.skips||0,label,block=-1
 let waterHop=st.waterHop||0,princeHop=false,phase='flight',frac=1,skipped=false,waterContact=false
 for(;;){
 let hits=[],skip=phase!=='flight',peak=phase==='roll'?0:skip?hopApex:st.peak
 const arc=flightArc(start,point,peak,skip?straight:st.bend)
 arc.phase=phase
 arcs.push(arc)
 // A ground segment can find a cup or a hazard before it runs out of speed.
 if(phase==='roll'){
  const len=dist(start,point),n=ceil(len/.35)
  for(let k=1;k<=n;k++){
   const at=pointOnArc(arc,k/n)
   if(dist(at,pin)<=cupRadius||['Water','Sand','Beyond'].includes(lie(at))){
    arc.end=k/n;point={x:at.x,y:at.y};break
   }
  }
 }
 for(let i=0;i<trees.length;i++){
 if(P.broken.includes(i)||spent.includes(i))continue
 let ob=trees[i],t=Infinity
 if(ob.segments){
 if(!ob.segments.some(q=>dist(q,start)<=q.r+.02))for(let q of ob.segments)t=min(t,arcContact(arc,q))
 }else t=arcContact(arc,ob)
 if(t<=arc.end)hits.push([t,i])
 }
 hits.sort((a,b)=>a[0]-b[0])
 for(let [k,i] of hits){
 if(ignored>0){ignored--;spent.push(i);continue}
 if(!skip)frac=k
 arc.end=k
 const hit=pointOnArc(arc,k)
 point={x:hit.x,y:hit.y}
 block=i;label=trees[i].label||{stone:'Rock',tree:'Tree',log:'Log'}[trees[i].kind]
 break
 }
 points.push(point)
 if(block>=0)break
 label=lie(point)
 if(label==='Water')waterContact=true
 if(dist(point,pin)<=cupRadius||label=='Beyond')break
 if(phase==='flight'&&roll>0&&!['Water','Sand'].includes(label)){
  start=point;point=end;phase='roll';continue
 }
 // A raised bounce travels twenty yards. Prince Hopper spends a single
 // water-only bounce before any extra bounces supplied by his hand.
 if(label==='Water'&&waterHop>0){waterHop--;princeHop=true}
 else if(hops>0)hops--
 else if(label==='Water'&&skips>0)skips--
 else break
 skipped=true;phase='hop';start=point
 point={x:start.x+dir.x*hopYards,y:start.y+dir.y*hopYards}
 }
 let waterSave=!!st.safe&&label=='Water',penalty=Number(!waterSave&&(label=='Water'||label=='Beyond')),q=(penalty||waterSave)?{...P.ball}:point,putts=0,holed=false
 if(!penalty&&block<0&&label=='Green'){
 if(yards(point,pin)<=cupRadius){holed=true;q={...pin};label='In the cup'}
 else putts=yards(point,pin)<=onePutt()?1:2
 }
 return {arcs,princeHop,waterSave,waterContact,bypassed:spent,skipped,q,points,penalty,putts,holed,label,block,broken:[],final:point,frac}
}
function legDuration(arc,st){
 if(arc.phase==='flight')return max(.1,airtime(st)*arc.end)
 if(arc.phase==='roll')return max(.12,min(.55,.18+arc.D*.041)*arc.end)
 return skipTime*arc.end
}
function shotCenter(st,o){return o.final}
// Isotropic 2D normal, conditioned on a miss of at most one ring radius.
// F(r) = (1-exp(-k*r*r))/(1-exp(-k)). Solving F(.5)=.70 gives the
// falloff below (per-axis sigma = .3249656552 of the displayed radius).
// Invert the CDF instead of clamping misses or consuming extra seed draws.
const spreadFalloff=4.734728455356033
const spreadMass=-Math.expm1(-spreadFalloff)
function spreadRadiusAt(p){
 return min(1,sqrt(-Math.log1p(-p*spreadMass)/spreadFalloff))
}
function sampleOffset(){
 const a=nextRand()*TAU,r=spreadRadiusAt(nextRand())
 return [r*cos(a),r*sin(a)]
}
function calcLanding(st){
 const [x,y]=sampleOffset()
 return landing(st,x,y)
}
// Opposite pairs keep these estimates centered. Equal-probability bands
// give exactly 70% of the samples to the inner half at all three sizes.
function spreadSamples(n){
 const points=[]
 for(let i=0;i<n/2;i++){
  const angle=i*PI*.618033988749895,r=spreadRadiusAt((2*i+1)/n)
  const x=r*cos(angle),y=r*sin(angle)
  points.push([x,y],[-x,-y])
 }
 return points
}
const planningSamples=spreadSamples(20),dragSamples=spreadSamples(240),oddsSamples=spreadSamples(1440)
let oddsKey='',forecast=null,collapsedOdds=false
function category(o){return o.putts?o.putts+' putt'+(o.putts==1?'':'s'):o.label=='Beyond'?'Out of bounds':o.label}
function readLanding(o){
 if(o.block>=0||o.label==='Beyond')return 'Obstacle'
 if(o.holed)return 'Hole out'
 if(o.putts===1)return '1 putt'
 if(o.putts===2)return '2 putts'
 return ({Water:'Water',Sand:'Bunker',Rough:'Rough',Fringe:'Fringe'})[o.label]||'Fairway'
}
const colors={'Hole out':'#ffd45a',Obstacle:'#ffac75',Water:'#71cfff',Fairway:'#aade75','1 putt':'#97ffe2','2 putts':'#c0d973',Rough:'#85ba76',Bunker:'#ffe297',Fringe:'#b4d771'}
function predict(st,cache){
 let key=[st.roll,st.waterHop,st.peak,down,st.club,layoutIndex(),P.ball.x,P.ball.y,st.goal.x,st.goal.y,st.radius,st.hops,st.skips,st.ignore,st.bend.x,st.bend.y,st.a.x,st.a.y,onePutt(),P.broken].join(',')
 if(key===oddsKey&&forecast)return forecast
 if(cache?.has(key))return cache.get(key)
 const samples=down?dragSamples:oddsSamples,n=samples.length,bins={},targets=[],hits=new Uint16Array(trees.length)
 for(let i=0;i<n;i++){
 const [u,v]=samples[i]
 let o=landing(st,u,v),name=readLanding(o)
 bins[name]=(bins[name]||0)+1
 if(o.block>=0){hits[o.block]++;if(i%3==0)targets.push([u,v])}
 }
 let rows=Object.entries(bins).map(([s,k])=>[s,k/n*100]).sort((a,b)=>b[1]-a[1])
 let remain=100-rows.reduce((a,b)=>a+floor(b[1]),0)
 let order=rows.slice().sort((a,b)=>b[1]%1-a[1]%1)
 for(let row of order)row.push(floor(row[1])+Number(remain-->0))
 const data={rows,hits,targets,n}
 if(cache){cache.set(key,data);return data}
 oddsKey=key
 return forecast=data
}
function percentText([name,raw,percent]){
 return name+' '+(percent===0?'<1':percent===100&&raw<100?'>99':percent)+'%'
}
function oddsPanel(){
 let st=stats(),data=predict(st),x=W-238,y=S.practice?135:95,w=212
 let h=collapsedOdds?43:60+data.rows.length*29
 frame(x,y,w,h,false,true)
 txt('Landing odds',x+17,y+24,19,gold,'left',1)
 txt(collapsedOdds?'+':'−',x+w-22,y+24,20,pale)
 zone(x,y,w,43,()=>{collapsedOdds=!collapsedOdds},'70% within half the radius before hazards, roll and skips.')
 if(collapsedOdds)return
 for(let [i,row] of data.rows.entries()){
 let [s,p,q]=row,col=colors[s]||cream,b=y+54+i*29
 dia(x+21,b,5,col);txt(s,x+35,b,16,pale,'left')
 txt((q==0?'<1':q==100&&p<100?'>99':q)+'%',x+w-16,b,17,col,'right')
 }
}

let ease=1,hoverCardLast=-1,W=1440,H=900,scale=1,rotated=false,mx=-150,my=-100,buttons=[],hover='',hoverCard=-1,down=false,showHint='',lastFrame=0
const pale='#fff5db',fog='#e2d8ec',lineGold='#d99c49',deep='#131831',rim='#835434',theme=['#ff9656','#71e59c','#ca9bff','#ffcf63','#75deff']
function txt(s,x,y,size=18,col=pale,align='center',face=0,weight=700){
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=printedColor(col)
 const display=face===1&&size>=19
 c.font=display?'italic 900 '+size+'px "Avenir Next","Trebuchet MS",Arial,sans-serif':
 weight+' '+size+'px '+(face===2?'Menlo,monospace':'"Trebuchet MS",Arial,sans-serif')
 c.fillText(s,round(x),round(y)+1)
}
// The same cut corners are used for panels, callouts and HUD controls.
function box(x,y,w,h,col,k=9){
 const r=min(k,w/3,h/3)
 poly([x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],col)
}
function frame(x,y,w,h,hot=false,trim=false){
 c.save();c.translate(round(x),round(y))
 const r=trim?13:9
 box(-2,4,w+5,h+4,'#1509259c',r+1)
 box(-3,-3,w+6,h+6,'#190d20',r+2)
 box(0,0,w,h,hot?'#ffffaf':trim?'#ffad31':'#976232',r)
 box(2,2,w-4,h-4,'#1b1129',r-1)
 box(5,5,w-10,h-10,hot?'#4c3062':'#30203e',r-3);c.clip()
 poly([0,h*.75,w*.26,h*.65,w*.12,h*.75,w,h*.45,w,h,0,h],'#221935')
 poly([0,0,w,0,w-6,7,w*.68,7,w*.64,10,15,10,0,22],'#694060')
 if(trim){
  poly([0,5,w*.46,5,w*.37,8,16,8,5,20],'#fff297')
  poly([w-8,h-26,w-5,h-31,w-5,h,w-46,h,w-33,h-8,w-16,h-8],'#c46525')
 }
 c.restore()
}
function dia(x,y,s=5,col=gold){poly([x,y-s,x+s,y,x,y+s,x-s,y],col)}
function rule(x,y,w){if(onPaper){rect(x,y,w,1.6,grad(x,y,x+w,y,['#79370e00','#904d22b0','#79370e00']));dia(x+w/2,y,4,'#a15d29');return}rect(x,y,w,1,grad(x,y,x+w,y,['#c79a5200','#c79a52cc','#c79a5200']));dia(x+w/2,y,3)}
function hit(x,y,w,h){return mx>=x&&my>=y&&mx<=x+w&&my<=y+h}
function overButton(b){
 return hit(b.x,b.y,b.w,b.h)&&(!b.contains||b.contains(mx,my))
}
function zone(x,y,w,h,fn,tip='',contains=null){
 const button={x,y,w,h,fn,tip,contains},hot=overButton(button)
 if(!flight&&!journey){buttons.push(button);if(hot){hover='pointer';showHint=tip}}
 return hot&&!flight&&!journey
}
function ico(name,x,y,fn,tip,w=54){
 let hot=zone(x,y,w,w,fn,tip)
 if(onPaper||name=='close')paintedButton(x,y,w,w,hot,false,name=='close');else frame(x,y,w,w,hot)
 icon(name,x+w/2,y+w/2,w*.57)
}
function btn(x,y,w,h,s,fn,shine=false,small=19,tip=''){
 let hot=zone(x,y,w,h,fn,tip)
 paintedButton(x,y,w,h,hot,shine)
 if(s)signText(s,x+w/2,y+h/2-(hot?1:0),small,w-(shine&&w>=146?40:21),'#fffbea',shine?'#60152a':'#1f1330',small>=19)
 return hot
}
const courseSeals=[]
function sealFor(i){
 if(courseSeals[i])return courseSeals[i]
 const emblem=map.emblem
 const light=['#419e94','#ad8841','#56d6f5','#8f83d7','#4ca5da','#56d6f5','#80c54d','#d96ee6','#0acbba','#ffa332'][i]??'#56d6f5'
 return courseSeals[i]=make(80,80,()=>{
  oval(40,40,38,38,'#6f412a');oval(40,39,37,37,'#ffc968')
  oval(40,39,34,34,'#17132b');oval(40,39,32,32,grad(0,7,0,73,['#241f39',light,'#343052']))
  c.save();c.beginPath();c.arc(40,39,32,0,TAU);c.clip()
  for(let k=0;k<10;k++)star(40+28*sin(k*2.2),39+24*cos(k*2.2),k%3?1:2,'#fffcbb')
  itemArt(emblem,40,40,emblem==='arch'?87:59)
  c.restore()
  for(let k=0;k<4;k++)dia(40+cos(k*PI/2)*36,39+sin(k*PI/2)*36,3,'#fff1bb')
 })
}
function top(){
 let x=26,y=24
 frame(x,y,324,112,false,true)
 c.drawImage(sealFor(layoutIndex()),x+12,y+15,82,82)
 txt(courseName().toUpperCase()+'   •   '+(S.hole+1)+' / 9',x+105,y+25,16,gold,'left',1)
 txt(course[0],x+105,y+56,course[0].length>=18?18:course[0].length>=14?21:25,pale,'left',1)
 txt('Par '+par+'    •    '+(P.strokes?round(yards(P.ball,pin))+' yd left':map.distance+' yd'),x+105,y+86,17,fog,'left')
 zone(x,y,324,112,()=>openMenu('score'),courseName()+'   •   Scorecard')
 x=W/2-175
 frame(x,y,350,82,false,true)
 ;['STROKE','SCORE',S.mode===4?'RIVAL':S.practice||S.mode<2?'PAR':'PLAYER'].forEach((s,i)=>{
 let u=x+65+110*i;caps(s,u,y+24,2,gold);txt([P.strokes+1,signed(P.score),S.mode===4?signed(S.players[1].score):S.practice||S.mode<2?par:(S.mode==2?S.side:S.turn)+1][i],u,y+55,28,pale,'center',1)
 if(i<2){rect(u+55,y+18,1,46,'#88684e');dia(u+55,y+41,4)}
 })
 zone(x,y,350,82,()=>openMenu('score'),courseName()+'   •   Scorecard')
 bookBadge()
 btn(W-530,30,172,60,'Routes',()=>openMenu('routes'),false,21,'Compare landing areas  •  L')
 x=W-340
 frame(x,y,111,54);icon('coin',x+29,y+26,32);txt(P.gold,x+72,y+27,21)
 ico('deck',x+125,y,()=>openMenu('deck'),'Deck & equipment  •  D')
 ico(audioOn?'sound':'mute',x+192,y,()=>{audioOn=!audioOn;storeData('sound',audioOn);if(audioOn)tone(620)},audioOn?'Mute':'Sound on')
 ico('menu',x+259,y,()=>openMenu('menu'),'Menu  •  Esc')
 if(S.practice){btn(W-239,81,213,42,'Practice   •   Holes',()=>openMenu('atlas'),false,17,'Choose a different hole   •   P')}
 if(P.contract!=null){
 let ctr=contracts[P.contract],xx=26,v=H-323
 box(xx,v,253,42,'#17203aee',8);dia(xx+17,v+21,5,gold)
 txt(ctr[0],xx+33,v+21,16,cream,'left',1);txt('+'+betTotal(P.contract)+'g',xx+235,v+21,16,gold,'right')
 zone(xx,v,253,42,()=>openMenu('equipment'),ctr[1])
 }
 
}
function bottom(){
 let s=stats(),x=26,y=H-222
 rect(0,H-320,W,320,grad(0,H-320,0,H,['#090d2300','#0c102758','#0c1027da','#0b0e24']))
 frame(x,y-7,253,207,false,true)
 clubs.forEach((name,i)=>{
  const u=x+9+i*79
  btn(u,y+5,77,39,name,()=>changeClub(i),P.club===i,15,currentClub(i).name+'   •   '+fmt(statisticsAt(i).range)+' yd')
 })
 if(P.racks[P.club].length>1&&!flight){
  for(let side of [-1,1]){
   const u=x+126+side*103
   const hot=zone(u-17,y+42,34,28,()=>switchVariant(side),'Swap '+clubs[P.club].toLowerCase()+'   •   [ or ]')
   box(u-14,y+45,28,22,hot?'#a96725':'#41254f',4)
   poly([u-4*side,y+50,u+5*side,y+56,u-4*side,y+62],gold)
  }
  txt(currentClub().name,x+126,y+56,15,gold)
 }else txt(currentClub().name+'  •  '+fmt(s.peak)+' yd apex',x+126,y+56,14,gold)
 rule(x+9,y+68,235)
 ;[[s.short?'Locked':'Range',fmt(s.travel)+' yd','range'],['Spread','±'+spreadYards(s.radius)+' yd','spread']].forEach(([label,value,ic],i)=>{
 let v=y+88+27*i;icon(ic,x+31,v,22);txt(label,x+51,v,16,fog,'left',0,500);txt(value,x+230,v,17,i?cream:gold,'right')
 })
 if(!flight&&s.canCheck){
 let hot=zone(x+9,y+72,235,31,toggleApproach,s.short?'Full carry   •   '+fmt(s.range)+' yd   •   F':'Lock to cup   •   +'+wedgeLockPercent+'% spread   •   F')
 if(hot)box(x+8,y+73,237,28,'#ffe08d26',5)
 }
 let hotBag=zone(x+13,y+134,226,53,bagOpen,'Open golf bag  •  B')
 tray(x+13,y+134,226,53,hotBag);itemArt(orb().pic,x+41,y+160,42)
 txt(orb().name,x+69,y+150,15,pale,'left',1)
 txt('Golf bag   •   B',x+69,y+171,14,aqua,'left');icon('right',x+217,y+160,26)
 if(!flight){
 let text=s.rough||s.sand?s.l+'   −'+round(s.liePenalty*100)+'% / +'+round(s.liePenalty*100)+'%':(s.l=='Tee'?'Tee box':s.l)+(P.distance>0?'  •  +'+round(P.distance*100)+'%':'')
 if(s.canCheck)btn(x,y-49,249,38,s.short?'Unlock wedge   •   +'+wedgeLockPercent+'% active':'Lock to cup   •   +'+wedgeLockPercent+'% spread',toggleApproach,false,16,'Toggle approach   •   F')
 else {
 let width=max(97,text.length*9+27)
 box(x+251-width,y-40,width,28,'#0c1f21ee',7);txt(text,x+251-width/2,y-26,15,'#bce898')
 }
 }
 x=W-275
 frame(x,y+9,248,82,false,true)
 txt('Focus',x+22,y+38,21,pale,'left',1);txt(P.focus+' / '+P.base,x+22,y+62,16,aqua,'left')
 let slots=max(3,min(5,P.focus,P.base+1),P.base);for(let i=0;i<slots;i++){let u=x+93+(i+.5)*139/slots,v=y+51;c.globalAlpha=P.focus>i?1:.2;if(P.focus>i)glow(u,v,37,'#149eff85');icon('gem',u,v,min(43,130/slots));c.globalAlpha=1}
 if(undo.length)ico('undo',x+194,y-54,revert,'Undo card  •  Z',48)
 let hot=btn(x,y+105,248,89,'',scouting?returnView:swing,true)
 if(scouting)signText('Back to ball',x+124,y+149,25,185,'#fffbea','#143049');else{let active=flight?.st||s
 if(active.heat||active.ballId>=18)magicBall(worldPos(x+52,y+148),active,'ready',0,10)
 else icon('ball',x+52,y+148,49)
 signText('SWING',x+148,y+149,34,139,'#fffbea','#4a122a',true)}
 if(hot)txt('SPACE',x+125,y+211,13,gold)
 let n=P.hand.length,w=min(179,(W-593)/(n+.085)),h=w*1.374,gap=min(10,(W-599-w*n)/(n-1||1)),arr=[]
 for(let i=0;i<n;i++){
 let d=i-(n-1)/2,a=d*.032,u=W/2-w/2+d*(w+gap),v=H-23-h+min(15,2*d*d)
 let hot=zone(u-3,v-2-(hoverCardLast==i?27:0),w+6,h+5+(hoverCardLast==i?27:0),()=>play(i))
 if(hot&&!screen)hoverCard=i
 let dest=handMotion[i]??(u+25);handMotion[i]=dest+(u-dest)*ease
 hoverLift[i]=(hoverLift[i]||0)+((hot?1:0)-(hoverLift[i]||0))*ease
 let deal=clamp(1-(clock-handStart-.037*i)/.43,0,1)
 arr.push([P.hand[i],handMotion[i],v+deal**3*210-hoverLift[i]*27,w,h,false,true,a*(1-hoverLift[i])])
 }
 arr.forEach((a,i)=>{if(i!=hoverCard)cardDraw(...a)})
 if(hoverCard>=0&&arr[hoverCard]){
 let a=arr[hoverCard],grow=hoverLift[hoverCard]||0,ww=a[3]+(249-a[3])*grow
 a[1]-=(ww-a[3])/2;a[2]-=(ww-a[3])*1.374;a[3]=ww;a[4]=ww*1.374;a[5]=true;cardDraw(...a)
 }
 hoverCardLast=hoverCard
 let buffs=[s.echo||s.mirror?'Scramble ×'+(s.echo+1+Number(s.mirror)):'',s.hops?'Hop ×'+s.hops+'  •  '+hopYards*s.hops+' yd':'',s.ignore?'Topple ×'+s.ignore:'',P.fx.curve?((P.fx.curve<0?'Draw  •  ':'Fade  •  ')+abs(P.fx.curve)+' yd '+(P.fx.curve<0?'left':'right')):'',P.fx.circle?'One putt +'+P.fx.circle+' yd':'',P.fx.extraCarry?'Carry +'+P.fx.extraCarry+' yd':'',P.fx.safe?'Lifeline':'',P.warm?'Warming up':'',P.fx.bank?'Bank Focus':''].filter(Boolean)
 if(buffs.length&&!overview&&!flight&&tipUntil<clock&&hoverCard<0){let t=buffs.join('   •   '),ww=t.length*9+48;box(W/2-ww/2,H-304,ww,37,'#151b32e6',6);txt(t,W/2,H-286,16,aqua)}
 if(!n)txt('No spells left this stroke',W/2,H-116,22)
 
}
function caps(s,x,y,k,col=pale,align='center'){
 c.save();c.textAlign=align;c.textBaseline='middle';c.fillStyle=printedColor(col)
 c.font='italic 900 '+(k*8.5)+'px "Avenir Next","Trebuchet MS",Arial,sans-serif'
 c.fillText(s.toUpperCase(),x,y+.5,max(18,s.length*6*k));c.restore()
}

// Keep the type and illustrations of the uploaded prints. Repaint only
// the portrait window, the trim and any Focus discount that is in effect.
const cardFaces=new Map()
const characterPrints=[1,2,4,5,8,10,13,15,17,19,22,23]
function cardPrint(value,x,y,size,width,color='#160e09',stroke=2){
 c.save();c.translate(x,y);c.textBaseline='middle';c.textAlign='center'
 c.fillStyle=color;c.strokeStyle=color;c.lineWidth=stroke;c.lineJoin='round'
 c.font='bold '+size+'px Georgia,"Times New Roman",serif'
 c.scale(min(1,width/max(1,c.measureText(value).width)),1)
 if(stroke)c.strokeText(value,0,0)
 c.fillText(value,0,0);c.restore()
}
function portraitWindow(img,index,cols=4,rows=3){
 const w=img.width/cols,h=img.height/rows
 c.save();c.beginPath()
 c.moveTo(60,247);c.lineTo(79,189);c.lineTo(149,242);c.lineTo(149,206)
 c.quadraticCurveTo(402,130,664,206)
 c.lineTo(643,233);c.lineTo(661,245);c.lineTo(692,241)
 c.lineTo(692,645);c.lineTo(60,645);c.closePath();c.clip()
 c.drawImage(img,index%cols*w+4,floor(index/cols)*h+4,w-8,h-8,59,157,635,491)
 c.restore()
}
function tintFrame(h){
 if(h===1)return
 const a=c.getImageData(0,0,750,1050),data=a.data
 for(let y=0;y<1050;y++)for(let x=0;x<750;x++){
  if(x>58&&x<692&&y>58&&y<644&&!(x<147&&y<225))continue
  const i=4*(x+750*y),r=data[i],g=data[i+1],b=data[i+2]
  if(g<=r*.97||g<=b||g<9)continue
  data[i]=h===0?g*1.65:g*.44
  data[i+1]=h===0?r*.49:g*.97
  data[i+2]=h===0?g*.39:g*1.81
 }
 c.putImageData(a,0,0)
}
function cardFace(card,v,h=heroId()){
 const id=card.id,key=h+'-'+id+'-'+v
 if(cardFaces.has(key))return cardFaces.get(key)
 const face=make(750,1050,()=>{
  const [n,price,a,b]=spells[id],im=assets[id<30?80+id:81]
  c.imageSmoothingEnabled=true
  c.beginPath()
  const outline=[11,49,37,11,112,11,140,23,702,23,739,58,739,988,699,1024,437,1024,412,1039,339,1039,314,1024,52,1024,11,987]
  for(let i=0;i<outline.length;i+=2)c.lineTo(outline[i],outline[i+1])
  c.closePath();c.clip();c.drawImage(im,0,0)
  const index=characterPrints.indexOf(id)
  if(id>=30){
   portraitWindow(assets[113+h],id<42?id-30:[7,10,2][id-42])
   // Unprinted parchment immediately above the old effect.
   c.drawImage(im,179,697,396,50,174,70,459,78)
   c.drawImage(im,179,697,396,50,108,741,537,109)
   cardPrint(n,403,108,67,448)
   const lines=b?[a,b]:[a]
   lines.forEach((s,j)=>cardPrint(s,375,788+(j-(lines.length-1)/2)*57,50,535,'#241002',1))
  }else{
   const alternate=[{1:0,8:1,6:2,27:3},{},{6:4,27:5}][h][id]
   if(alternate!=null)portraitWindow(assets[111],alternate,3,2)
   else if(index>=0&&h!==1)portraitWindow(assets[110+h],index)
  }
  if(v!==price||id>=30){
   c.drawImage(im,49,42,10,60,45,43,68,85)
   cardPrint(v>8?'×':String(v),79,90,89,67,'#fff2d4',1)
  }
  tintFrame(h)
 })
 if(cardFaces.size>=36)cardFaces.delete(cardFaces.keys().next().value)
 cardFaces.set(key,face)
 return face
}
function cardDraw(card,x,y,w,h,hot=false,hand=false,a=0){
 let v=hand?cost(card):spells[card.id][1],pic=cardFace(card,v)
 c.save();c.translate(round(x+w/2),round(y+h/2));c.rotate(a)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(hot){c.shadowColor='#ffea84';c.shadowBlur=18}
 else {c.shadowColor='#080915ae';c.shadowBlur=4;c.shadowOffsetY=4}
 c.drawImage(pic,-w/2,-h/2,w,h)
 if(hand&&v>P.focus&&!hot&&v<8){c.shadowBlur=0;box(5-w/2,6-h/2,w-10,h-12,'#151a3444',10)}
 c.restore()
}

let selectedNine=0,selectedRival=3,origin='',selectMode=0,returnStack=[]
function openMenu(k){if(flight)return;if(k==='routes'){planClub=P.club;lineOdds.clear()}returnStack.push(screen);screen=k;page=k==='atlas'&&!titleOpen?S.nine:0;tone(420)}
function closeMenu(){if(screen=='reward'&&P.marketTab>=0){leaveStall();return}if(['reward','end','tally','pick','practiceDone'].includes(screen))return
 if(cardDialogs.includes(screen)){screen='';revert();return}
 screen=returnStack.pop()||'';page=0;tipUntil=0
}
function chooseMode(k){returnStack.push(screen);selectMode=k;activeGuide=0;pickHeroes=[0,1];selectedNine=titleOpen?0:S.nine;screen='new';page=selectedNine}
function caddieKey(k){
 if(k==='pageup'||k==='pagedown')selectedNine=page=Number(k==='pagedown')
 else if(k==='enter'||k===' ')pickGolfer(false)
 else if(selectMode!==1&&/^[1-4]$/.test(k))activeGuide=Number(k)-1
 else if(selectMode!==1&&(k==='arrowleft'||k==='arrowright'))
  activeGuide=(activeGuide+(k==='arrowleft'?guides.length-1:1))%guides.length
}
function modal(){
 onPaper=false
 try{drawMenu()}finally{onPaper=false}
}
function drawMenu(){
 let m=W/2,n=H/2
 function panel(w,h,title,closable=true){
 let x=m-w/2,y=n-h/2
 rect(0,0,W,H,'#171019a8');scrollPanel(x,y,w,h,title)
 if(closable)ico('close',x+w-67,y+20,closeMenu,'',44)

 return y
 }
 if(screen=='modes'||screen=='golfer'){chooseGolferPanel(panel);return}
 if(screen==='opponent'){rivalPanel(panel);return}
 if(screen==='routes'){routePanel(panel);return}
 if(screen=='terrain'){conditions(panel);return}
 if(screen=='encyclopedia'){showBook(panel);return}
 if(screen=='atlas'){wildAtlas(panel);return}
 if(screen=='practiceDone'){practiceDone(panel);return}
 if(cardDialogs.includes(screen)){cardChoice(panel);return}
 if(screen=='pick'){
 let groups=ceil(choices.length/4),y=H-40-groups*81
 frame(m-549,y-54,1098,groups*81+70,false,true)
 txt('Choose a landing',m,y-25,24,gold,'center',1)
 choices.forEach((o,i)=>{
 let v=screenPos(o.final||o.points.at(-1)),x=m+((i%4)-(min(4,choices.length-floor(i/4)*4)-1)/2)*261-125,b=y+floor(i/4)*81
 let hot=btn(x,b,250,69,'',()=>settle(o))
 let color=o.penalty?'#ff9595':aqua
 txt((i+1)+'   '+category(o),x+125,b+23,18,color)
 txt(o.waterSave?'Lifeline saved the ball':o.putts?'Automatic finish':(o.penalty?'+1 stroke   •   ':'')+fmt(yards(o.q,pin))+' yd left',x+125,b+47,16)
 if(v.y>0&&v.y<y-55){ring(v.x,v.y,15,15,hot?'#fff':gold,hot?'#874c2e':deep);txt(i+1,v.x,v.y,19,hot?'#fff':gold)}
 })
 return
 }
 if(screen=='menu'){
 let y=panel(584,758,'Arcane Open')
 txt((S.practice?'Practice':courseName())+'   •   '+course[0],m,y+117,19,gold)
 btn(m-232,y+156,464,62,returnStack.at(-1)=='end'?'View results':'Resume',closeMenu,true,23)
 for(let [i,k] of ['How to play','Scorecard','Deck & gear','Local records'].entries())btn(m-232+(i%2)*239,y+239+floor(i/2)*71,225,57,k,()=>openMenu(['help','score','deck','records'][i]))
 btn(m-232,y+387,225,56,'Practice holes',()=>openMenu('atlas'),false,18,'P')
 btn(m+7,y+387,225,56,'Encyclopedia',openBook,false,18,'I')
 if(S.practice){
 btn(m-232,y+462,464,59,practiceExitName(),leavePractice,true,20)
 itemArt(map.emblem,m,y+613,113)
 txt('Your tournament save is unchanged.',m,y+710,17,fog)
 return
 }
 rule(m-220,y+473,440)
 txt('START A NEW RUN',m,y+501,16,gold)
 modes.forEach((a,i)=>btn(m-232+i%2*239,y+534+floor(i/2)*73,225,59,a,()=>chooseMode(i),false,18))
 btn(m-232,y+688,464,45,'Title screen',showTitle,false,17)
 }else if(screen=='new'){
 let y=panel(1090,788,modes[selectMode])
 txt(['Finish at even par or better to win the tournament.','A shared UTC seed. Every golfer starts with Pip and the same shuffled deck.','Two players share a deck. Choose the better ball on each shot.','Pass the device after each hole. Separate decks and shops. Lowest score wins.','Play nine holes against a rival. Win with fewer total strokes.'][selectMode],m,y+117,19,cream)
 paperHeading('COURSE',m-456,y+172,22,136)
 txt('9 holes    •    Par '+roundPar(selectedNine)+'    •    '+roundYards(selectedNine).toLocaleString('en-US')+' yd',m+456,y+171,19,bookTeal,'right')
 for(let j=0;j<2;j++)btn(m-313+j*177,y+151,167,38,courses[j],()=>selectedNine=page=j,selectedNine===j,18)
 let focus
 for(const i of roundOrder(selectedNine)){
  const x=m+(i%9-4)*103-49,v=y+200
  const hot=hit(x,v,98,156)
  if(hot)focus=holes[i]
  paperTray(x,v,98,156,hot,false)
  courseWindow(i,x+5,v+5,88,119)
  txt(numberLabel(i),x+49,v+138,17,hot?gold:pale,'center',1)
 }
 txt(focus?focus.name+'    •    Par '+focus.par+'    •    '+focus.distance+' yd':courses[selectedNine]+'    •    Holes '+(selectedNine? '10–18':'1–9')+'    •    '+holes[selectedNine*9].name+' to '+holes[selectedNine*9+8].name,m,y+383,17,cream)
 rule(m-398,y+411,796)
 txt('CHOOSE A CADDIE',m,y+440,16,gold)
 guides.forEach(([a],i)=>{if(!i||selectMode!=1)btn(m-298+i*152+(selectMode==1?226:0),y+464,140,56,a,()=>activeGuide=i,activeGuide==i)})
 txt(guides[activeGuide][1],m,y+557,19,aqua)
 txt('Starting a new run replaces your current round.',m,y+608,17,fog)
 btn(m-161,y+648,322,69,'Choose golfer',()=>pickGolfer(false),true,24)

 }else if(screen=='help'){
 let y=panel(936,752,'Field Guide')
 ;[
 ['Pick a club','Q / E change clubs. [ and ] swap models. Click or drag to aim. Space swings.','If your wedge would pass the cup, click the green to lock on. Spread rises '+wedgeLockPercent+'%.'],
 ['Read the arc','70% of shots fall within half the aim radius before hazards. Yellow shows roll.','On the green, the dashed circle means one putt. Outside it takes two.'],
 ['Shape a shot','Fade bends 25 yd right. Draw bends 25 yd left. Use either to curl around obstacles.','The ring follows the projected finish. A gold diamond marks a shaped shot.'],
 ['Play cards','Use 1–8 or click a card to spend Focus. Z undoes a play. Focus resets each shot.','Hop goes 20 yards forward at a 3-yard apex. Each Topple ignores one obstacle.'],
 ['Build your deck','Scramble adds a ball. Keep the best result. Exile lasts until the next hole.','Weirwood deals three cards for 15 gold. Take one or skip. B opens your bag.'],
 ['Read the ground','Rough costs 20% carry and adds 20% spread. Sand costs 40% and adds 40%.','Water costs the ball and a stroke. Press L for Routes and 1 or 2 to aim.'],
 ['Explore','M shows the full hole. Scroll to scout. Shift-scroll pans sideways. Home returns.','P opens practice. I opens the Encyclopedia. Walk with WASD or click a destination.']
 ].forEach(([a,b,d],i)=>{
 let v=y+112+i*86;txt(a,m-382,v,21,gold,'left',1);txt(b,m-382,v+30,18,pale,'left',0,500);txt(d,m-382,v+55,18,fog,'left',0,500)
 })
 }else if(screen==='score'||screen==='tally'){
  scoreScroll(panel,screen==='tally')
 }else if(screen=='equipment'){
 bagPanel(panel)
 }else if(screen=='deck'){
 let y=panel(1060,802,'Your deck'),deck=P.deck,pages=ceil(deck.length/12)
 txt(P.deck.length+' cards    •    Draw '+P.draw.length+'    •    Hand '+P.hand.length+'    •    Discard '+(P.discard.length+P.spent.length)+'    •    Exile '+P.exile.length+'    •    '+golfers[heroId()][0]+' with '+guides[P.guide][0],m,y+120,18,gold)
 let preview=null
 deck.slice(page*12,page*12+12).forEach((card,i)=>{
 let x=m-460+i%6*156,v=y+155+floor(i/6)*218
 if(hit(x,v,140,193))preview=[card,x,v]
 else cardDraw(card,x,v,140,193)
 })
 if(pages>1){if(page)ico('left',m-154,y+601,()=>page--,'',44);if(page<pages-1)ico('right',m+110,y+601,()=>page++,'',44);txt((page+1)+' / '+pages,m,y+623,18)}
 rule(m-425,y+665,850)
 btn(m-142,y+697,284,60,'View equipment',()=>openMenu('equipment'),true)
 if(preview)cardDraw(preview[0],preview[1]-54,preview[2]-68,248,341,true)
 }else if(screen=='reward'){
 shop()
 }else if(screen=='end'){
 let duel=S.mode===4,vs=S.mode==3||duel,d=vs?S.players[0].score-S.players[1].score:0
 let y=panel(690,605,duel?d<0?'You win':d>0?golfers[S.heroes[1]][0]+' wins':'Match tied':S.failed?'Round complete':vs?d?'Player '+(d<0?1:2)+' wins':'A tie':S.mode==2?'Round complete':'Tournament won',false)
 txt(course[0]+'   •   '+(P.holed?result(P.strokes-par):'Picked up'),m,y+122,21,gold)
 if(P.bountyResult)txt(P.bountyResult,m,y+155,17,aqua)
 txt(vs?signed(S.players[0].score)+'   /   '+signed(S.players[1].score):signed(P.score),m,y+220,62,pale,'center',1)
 txt(duel?'You   /   '+golfers[S.heroes[1]][0]:vs?'Player 1   /   Player 2':P.scores.length+' holes    •    '+(S.mode==2?'Co-op scramble':'Par '+roundPar()),m,y+288,20,fog)
 btn(m-232,y+338,225,60,'Scorecard',()=>openMenu('score'))
 btn(m+7,y+338,225,60,'Local records',()=>openMenu('records'))
 btn(m-232,y+425,464,67,'Play again',()=>chooseMode(S.mode),true,23)
 btn(m-232,y+514,464,55,'Other modes',()=>openMenu('menu'))
 }else if(screen=='records'){
 let y=panel(760,649,'Local records')
 let rows=read('scores',[]).filter(r=>r.nine===S.nine&&r.mode==S.mode&&r.holes===roundOrder().length&&(S.mode!=1||r.date==S.date)).sort((a,b)=>b.holes-a.holes||a.score-b.score).slice(0,9)
 txt(courseName()+'   •   '+modes[S.mode]+'   •   '+roundOrder().length+' holes   •   '+(S.mode==1?S.date+' UTC':'On this device'),m,y+125,19,gold)
 if(!rows.length)txt('Finish a run to record a score.',m,y+302,21,fog)
 rows.forEach((r,i)=>{let u=y+180+i*48;txt(i+1,m-303,u,19,gold);txt(r.date,m-181,u,19);txt(r.holes+' holes',m-12,u,18,fog);txt(S.mode==3?'Player '+r.player:S.mode===4?(r.tied?'Tied':r.failed?'Lost':'Won'):'Finished',m+141,u,18,fog);txt(signed(r.score),m+298,u,21,gold)})
 }
}

function finishChoice(){
 screen='';page=0;handMotion=[];hoverLift=[];updateView();checkpoint()
}
function cardChoice(panel){
 const m=W/2
 if(screen==='control'){
  const y=panel(828,408,'Distance Control')
  txt('Choose how many yards to take off this shot.',m,y+122,20)
  for(let i=0;i<=20;i++){
   const x=m-342+(i%7)*99,v=y+161+floor(i/7)*67
   btn(x,v,89,54,i+' yd',()=>{P.fx.trim+=i;finishChoice()},i===20,18)
  }
  return
 }
 if(screen==='foot'){
  const y=panel(680,353,'Foot Wedge')
  txt('Move 10 yards across your line of play.',m,y+127,20)
  for(const sign of [-1,1]){
   const p=footLie(sign),x=m+sign*145
   if(!p){txt('No safe lie',x,y+221,19,fog);continue}
   btn(x-134,y+172,268,66,sign<0?'Move left':'Move right',()=>{
    P.ball=p;P.spores=!!sporeAt(p);P.approach=false;finishChoice()
   },false,22)
   txt(lie(p)+'   •   '+fmt(dist(p,pin))+' yd to cup',x,y+268,16)
  }
  return
 }
 const [title,hint]={
  lock:['Lock In','Choose a card to put on top of the draw pile.'],
  dispel:['Dispel','Exile one curse for this hole.'],
  forget:['Practice Swing','Remove one discard from your deck for the rest of this run.'],
  recall:['Recall','Return one discard to your hand.']
 }[screen]
 const y=panel(1160,550,title)
 txt(hint,m,y+128,20)
 const pile=screen==='lock'||screen==='dispel'?P.hand:P.discard
 const list=pile.filter(q=>screen==='dispel'?q.id>=42:screen==='forget'?q.id<42:true)
 const cards=list.slice(page*6,page*6+6)
 cards.forEach((card,j)=>{
  const x=m-cards.length*90+j*180+6,v=y+178
  const hot=zone(x,v,168,235,()=>{
   pile.splice(pile.indexOf(card),1)
   delete card.discount
   if(screen==='lock')P.draw.unshift(card)
   if(screen==='recall')P.hand.push(card)
   if(screen==='dispel')P.exile.push(card)
   if(screen==='forget'){
    const index=P.deck.findIndex(q=>q.id===card.id)
    if(index>=0)P.deck.splice(index,1)
   }
   finishChoice()
  })
  cardDraw(card,x,v-(hot?8:0),168,235,hot)
 })
 if(page)ico('left',m-210,y+449,()=>page--,'Previous',45)
 if((page+1)*6<list.length)ico('right',m+165,y+449,()=>page++,'Next',45)
 btn(m-132,y+447,264,53,'Undo card',closeMenu,false,18)
}

let shopMessage='',receiptTime=0
function openStock(){
 P.visit=null;arriveMarket();shopMessage=""
 P.sale={bounties:dealBets(),stakes:dealStakes()}
 stockForStop()
}
// All random choices happen at the stop, never when a menu is drawn.
function stockForStop(){
 const sale=P.sale
 if(!sale||sale.stock)return
 // Each chance applies once to the entire shop. Reserve the one
 // legendary slot for either the ball case or the featured club.
 const legendary=nextRand()<.25
 const clubPool=clubBook.filter(c=>!P.racks[c.kind].includes(c.id))
 const starClub=legendary&&clubPool.some(c=>c.tier===3)&&nextRand()<.5
 const pickOne=items=>items[floor(nextRand()*items.length)].id
 const tiers=[0]
 if(nextRand()<.5)tiers.push(1)
 if(nextRand()<1/3)tiers.push(2)
 if(legendary&&!starClub)tiers.push(3)
 const balls=tiers.map(tier=>pickOne(ballBook.filter(a=>a.tier===tier&&!P.balls.includes(a.id))))
 const clubs=clubPool.filter(a=>starClub?a.tier===3:a.tier<3)
 sale.stock=[balls,[pickOne(clubs)]]
 sale.sold=[[],[]]
}
function soldAt(i,id){return P.sale.sold[i].includes(id)}
function markSold(i,id){if(!soldAt(i,id))P.sale.sold[i].push(id)}
function completeContract(d){
 if(P.contract==null)return
 const id=P.contract,k=contracts[id],won=P.holed&&k[4](d,P.roundStats)
 const total=betTotal(id)
 if(won)P.gold+=total
 P.bountyResult=k[0]+(won?'   •   +'+total+' gold':'   •   Wager missed')
 P.contract=null;P.wager=null
}
function shopNote(t){shopMessage=t;receiptTime=clock+2.5}
function checkout(price,fn,msg){
 if(P.gold<price){shopNote('You need '+(price-P.gold)+' more gold.');tone(155);return}
 P.gold-=price;fn();shopNote(msg);chord([645,810,965]);checkpoint()
}
function itemArt(pic,x,y,size){
 if(['driver','iron','wedge','ball','deck','flag'].includes(pic)){icon(pic,x,y,size*.84);return}
 let im=tile(pic),s=size/max(im.width,im.height)
 let w=round(im.width*s),h=round(im.height*s)
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(pixelTile(pic,w,h),round(x-w/2),round(y-h/2),w,h)
 c.restore()
}
let shelf=-1,selection=0,trade=null,shopSince=0
function marshalTotal(){return P.gain+(P.gearBonus||0)}
function payMarshal(){
 if(P.paid)return
 P.paid=true;P.gold+=marshalTotal()
 if(marshalTotal()>0)chord([558,694,831,1116])
}
function shop(){
 if(!P.sale)openStock();stockForStop()
 if(P.marketTab<0){marketWalk();return}
 if(P.marketTab==0)marshal()
 else if(P.marketTab==1){interior();if(shelf>=0)catalog()}
 else if(P.marketTab===3)treeShop()
 else tavern()
}
function notice(x,y,defaultText=''){
 let s=clock<receiptTime&&shopMessage
 txt(s||defaultText,x,y,17,s?aqua:fog)
}
function counter(title){
 let m=W/2,x=m-534,y=H/2-377
 scrollPanel(x,y,1068,754,title,527)
 icon('coin',x+897,y+53,33);txt(P.gold,x+971,y+53,23,gold,'right')
 ico('close',x+991,y+30,leaveStall,'Back',45)
 rule(x+35,y+100,998)
 return {x,m,y}
}
function marshal(){
 const {x,m,y}=counter('Course marshal'),dt=clock-shopSince
 itemArt(marshalPose(dt),x+190,y+287,295)
 if(marshalTotal()>0&&dt>1.94&&dt<3.3)for(let k=0;k<6;k++){
 let t=clamp((dt-1.94-k*.056)/.86,0,1)
 if(t>0&&t<1)icon('coin',x+232+665*t,y+302-249*t-112*sin(PI*t),29)
 }
 txt(course[0],x+190,y+479,24,gold,'center',1)
 txt((P.holed?result(P.strokes-par):'Picked up')+'   •   '+P.strokes+' strokes',x+190,y+513,18,fog)
 icon('coin',x+105,y+561,36)
 txt(P.gain?'+'+P.gain+' gold paid':'No score payout',x+213,y+560,21,cream)
 if(P.gearBonus)txt('Equipment bonus   +'+P.gearBonus+' gold',x+190,y+591,15,aqua)
 let mid=x+693
 paperHeading('Score payouts',mid,y+155,30,482,'center')
 const tier=payoutTier(P.holed?P.strokes-par:5)
 payouts.forEach(([name,amount],i)=>{
  const sy=y+214+i*44,active=i===tier
  if(active){paperTray(mid-215,sy-20,430,40,false,true);dia(mid-191,sy,5,bookRed)}
  txt(name,mid-168,sy,19,active?bookRed:pale,'left',1)
  icon('coin',mid+122,sy,23)
  txt(amount,mid+180,sy,20,active?bookRed:pale,'right')
 })
 rule(mid-222,y+394,444)
 btn(mid-215,y+432,430,56,'Walk to the Weirwood',()=>{leaveStall();goStand(stands[3])},false,20)
 btn(mid-215,y+501,430,56,'Visit the Pro Shop',()=>{leaveStall();goStand(stands[1])},false,20)
 notice(m,y+627,P.bountyResult||'Deal three cards at the Weirwood for 15 gold. Keep one or skip.')
 rule(x+29,y+651,1010)
 btn(x+37,y+673,183,50,'View deck',()=>openMenu('deck'),false,17)
 btn(x+755,y+670,277,54,'Back to the glade',leaveStall,true,19)
}
function askTree(){
 if(P.treeOffer)return
 checkout(15,()=>{
  P.treeOffer=shuffle(cardPool.slice()).slice(0,3)
 },'Keep one card or skip.')
}
function skipLeaves(){
 if(!P.treeOffer)return
 P.treeOffer=null;shopNote('Cards returned to the branches.');tone(285);checkpoint()
}
function takeLeaf(id){
 if(!P.treeOffer?.includes(id))return
 P.treeOffer=null;P.deck.push({id})
 shopNote(spells[id][0]+' joined your deck.');chord([559,744,892]);checkpoint()
}
function treeShop(){
 const {x,m,y}=counter('Weirwood')
 if(!P.treeOffer){
  c.save();c.imageSmoothingEnabled=true
  c.drawImage(assets[116],x+36,y+174,490,327)
  c.restore()
  paperHeading('Pick one of three',x+769,y+208,33,402,'center')
  txt('The tree deals three different cards.',x+769,y+266,20,cream)
  txt('Keep one or skip. The deal costs 15 gold.',x+769,y+302,19,fog)
  btn(x+584,y+371,370,76,'Deal three   •   15 gold',askTree,P.gold>=15,24)
  txt(P.gold<15?'You need '+(15-P.gold)+' more gold.':'Your deck has '+P.deck.length+' cards.',x+769,y+490,18,fog)
  notice(m,y+603,'“Choose well. I grew these myself.”')
 }else{
  txt('Keep one or skip all three. The 15 gold deal fee is already paid.',m,y+138,20,gold)
  P.treeOffer.forEach((id,i)=>{
   const l=m-430+i*297,t=y+181
   const hot=zone(l,t,266,373,()=>takeLeaf(id))
   cardDraw({id},l,t-(hot?8:0),266,373,hot)
   btn(l+5,y+568,256,52,'Keep this card',()=>takeLeaf(id),hot,18)
  })
 }
 rule(x+29,y+649,1010)
 btn(x+37,y+673,210,50,'View deck',()=>openMenu('deck'),false,17)
 if(P.treeOffer)btn(m-146,y+671,292,53,'Skip these cards',skipLeaves,false,19,'Discard all three. The 15 gold deal fee stays spent.')
 btn(x+766,y+671,258,53,'Back to the glade',leaveStall,false,18)
}
const patrons=[['Old Bram','green'],['Rory Redbeard','red'],['Hugh the Bold','blue']]
// The marshal keeps reading in the glade. One visit plays a single
// look-up and coin toss, then holds the folded-arm pose.
function marshalPose(elapsed=0){
 return 'reader'+clamp(floor(elapsed*8.5),0,23)
}
function tavernScene(x,y,w){
 const active=P.marketTab===2
 const t=max(0,clock-(active?shopSince:bazaar.since))
 const cart=min(31,floor((t%(active?5.4:9.6))*7))
 const friends=floor(t*8)%48
 c.save();c.translate(x,y);c.scale(w/360,w/360);c.imageSmoothingEnabled=true
 oval(0,73,129,13,'#1b0f2770')
 pix('cart'+cart,0,-18,236,232,.56)
 oval(5,137,89,12,'#1b0f2788')
 pix('mates'+friends,5,146,183,181,1)
 c.restore()
}
// The counter, register and waking shopkeeper are a single animated drawing.
function keeperPose(){
 const age=max(0,clock-shopSince)
 return 'keeper'+min(47,floor(age*8))
}
function drawKeeper(hot){
 c.save();c.imageSmoothingEnabled=true
 if(hot){c.shadowColor='#ffde84';c.shadowBlur=12}
 pix(keeperPose(),desk.x,desk.y,desk.w,desk.w,1)
 c.restore()
}

function tavern(){
 const {x,m,y}=counter('Tavern wagers'),ids=P.sale.bounties
 if(isLastHole()){
  tavernScene(m,y+308,266)
  txt('“Last round’s on us.”',m,y+499,28,gold,'center',1)
  txt('No wagers left. You’ve played the final hole.',m,y+557,20,cream)
  btn(m-146,y+647,292,58,'Back to the glade',leaveStall,true,19)
  return
 }
 const locked=P.contract!=null
 tavernScene(x+197,y+300,227)
 txt('The Roaming Tap',x+197,y+445,26,gold,'center',1)
 tray(x+42,y+477,310,111,false,locked)
 if(locked){
  txt(contracts[P.contract][0],x+197,y+512,21,gold,'center',1)
  txt(P.wager.stake+'g staked   •   '+P.wager.total+'g return',x+197,y+553,17,cream)
 }else{
  txt('Hole '+(layoutIndex()+2)+' wagers',x+197,y+510,22,gold,'center',1)
  txt('Each dwarf sets the stake.',x+197,y+542,17,cream)
  txt('Choose one bet or pass.',x+197,y+567,16,fog)
 }
 ids.forEach((id,i)=>{
  let [name,note,odds,quip]=contracts[id],u=x+385,v=y+120+169*i,active=id===P.contract
  tray(u,v,649,156,false,active)
  let pic=tile('mates0')
  c.save();c.beginPath();c.arc(u+49,v+47,29,0,TAU);c.fillStyle='#b46e2e';c.fill()
  c.beginPath();c.arc(u+49,v+47,26,0,TAU);c.clip()
  c.imageSmoothingEnabled=true;c.drawImage(pic,[14,60,105][i],32,57,57,u+20,v+18,58,58)
  c.restore()
  txt(patrons[i][0],u+91,v+32,20,gold,'left',1)
  txt('“'+quip+'”',u+91,v+61,16,cream,'left',0,500)
  txt(name,u+24,v+100,20,aqua,'left',1)
  c.save();c.fillStyle=printedColor(fog);c.font='600 16px "Trebuchet MS",Arial,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(note,u+24,v+129,426);c.restore()
  let mid=u+544,stake=wagerStake(id)
  txt(active&&P.wager.legacy?'Original terms':betLabels[odds]+'   '+odds+':1',mid,v+31,20,gold,'center',1)
  if(locked)txt(active?'Bet placed':'Closed',mid,v+75,18,active?aqua:fog)
  else if(P.gold>=stake)btn(mid-88,v+49,176,49,'Bet '+stake+' gold',()=>acceptWager(id,i),true,17)
  else{
   txt(stake+' gold',mid,v+65,18,cream)
   txt('Need '+(stake-P.gold)+' more',mid,v+90,15,gold)
  }
  if(!locked||active)txt('Returns '+betTotal(id)+'g',mid,v+124,16,cream)
 })
 notice(m,y+641,locked?'Finish the next hole to settle your wager.':'Returns include your stake. A missed bet costs only the stake.')
 rule(x+33,y+663,1000)
 btn(m-146,y+678,292,51,'Back to the glade',leaveStall,true,19)
}
// The counter is the only point of sale. Both stock lists stay visible
// while the selection changes. The stock IDs remain attached to this stop.
const displayTitles=['Golf balls','Featured club']
function displays(){return P.sale.stock.map((pool,d)=>pool.map((_,j)=>[d,j]))}
function openShelf(i,j=0){
 shelf=i;selection=j;trade=null;shopMessage='';tone(565)
}
function talkToKeeper(){
 if(screen!='reward'||P.marketTab!==1||shelf>=0)return
 let first=0,k=0
 for(let d=0;d<displays().length;d++){
  let j=shelfItems(d).findIndex(a=>!owned(a,d))
  if(j>=0){first=d;k=j;break}
 }
 openShelf(first,k)
}
function keeperKey(k){
 if(k=='escape')return false
 const select=['e','enter',' '].includes(k)
 if(shelf<0){
  if(select){headToKeeper();return true}
  if(['a','w','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){moveKeys.add(k);return true}
  return false
 }
 if(trade){
  if(['1','2','3'].includes(k))buyStock(trade,Number(k)-1)
  return true
 }
 if(k=='b'){bagOpen();return true}
 if(k=='enter'){buyStock(shelfItems()[selection]);return true}
 if(select)return true
 if(!k.startsWith('arrow'))return false
 const columns=displays().map(col=>col.filter(([d,i])=>P.sale.stock[d][i]!=null))
 let col=columns.findIndex(items=>items.some(([d])=>d===shelf))
 let row=columns[col].findIndex(([d,j])=>d===shelf&&j===selection)
 const n=columns[col].length
 if(k=='arrowleft'||k=='arrowright'){
  col=(col+1)%columns.length
  row=round(row*(columns[col].length-1)/max(n-1,1))
 }else row=(row+(k==='arrowup'?-1:1)+n)%n
 openShelf(...columns[col][row]);return true
}
// Shop coordinates match the painted interior. The doorway is the only gap
// in the front wall, and movement and click destinations use the same bounds.
let room=null
const shopSize=123,desk={x:768,y:432,w:316}
// Keep the nameplate, head and feet separated even for a double-size giant.
// The floor widens either side of the desk.
function shopBounds(){
 const h=walkHeight(shopSize)
 return {left:max(200,round(135+h*.42)),front:max(503,ceil(desk.y+h*.95+5)),half:desk.w/2+ceil(h*.39)}
}
function shopFloor(x,y){
 const {left,front,half}=shopBounds()
 return {x:clamp(x,left,1536-left),y:clamp(y,abs(x-desk.x)<half?front:503,855)}
}
function enterShop(){
 room={x:768,y:979,dir:4,step:0,walked:0,goal:{x:768,y:max(757,shopBounds().front+78)},inside:false}
}
function headToKeeper(){
 if(shelf>=0||!room)return
 moveKeys.clear()
 room.goal={x:desk.x,y:max(643,shopBounds().front),action:'buy'}
}
// Round the counter and line up with the steps before crossing a wall.
function shopWaypoint(f,to){
 const {front,half}=shopBounds()
 const side=x=>abs(x-desk.x)<half?0:Math.sign(x-desk.x)
 if(!side(f.x)||side(f.x)!==side(to.x)){
  if(f.y<front)return {x:f.x,y:front}
  if(to.y<front)return {x:to.x,y:front}
 }
 if(to.action==='leave'&&abs(f.x-768)>72)return {x:768,y:861}
 if(f.y>861&&abs(to.x-768)>72)return {x:768,y:861}
 return to
}
function shopWalk(dt){
 if(!room)enterShop()
 if(shelf>=0||screen!='reward')return
 const f=room,held=(k,arrow)=>Number(moveKeys.has(k)||moveKeys.has(arrow))
 let dx=held('d','arrowright')-held('a','arrowleft'),dy=held('s','arrowdown')-held('w','arrowup')
 if(dx||dy)f.goal=null
 const to=f.goal
 const {left,front,half}=shopBounds()
 if(to){
  const next=shopWaypoint(f,to)
  dx=next.x-f.x;dy=next.y-f.y
 }
 // Finish crossing the threshold if a player starts steering mid-entry.
 if(!f.inside&&!to){dy=-1;dx=0}
 const n=hypot(dx,dy),speed=305*dt,step=to?min(n,speed):speed
 if(n>.01){
  const x=f.x+dx*step/n,y=f.y+dy*step/n
  let u=clamp(x,left,1536-left)
  if(f.y>861)u=clamp(u,696,840)
  if(f.y<front&&abs(u-desk.x)<half)u=desk.x+Math.sign(f.x-desk.x)*half
  let v=clamp(y,abs(u-desk.x)<half?front:503,abs(u-768)<=72?982:861)
  let d=hypot(u-f.x,v-f.y)
  if(d>.01){f.dir=heading(u-f.x,v-f.y,f.dir);f.walked+=d;f.step=f.walked/36}
  else f.step=-1
  f.x=u;f.y=v
 }else f.step=-1
 if(f.y<=861)f.inside=true
 if(f.y>=955&&(f.inside||to?.action==='leave')){leaveStall();return}
 if(!to||dist(f,to)>1)return
 f.goal=null;f.step=-1
 if(to.action=='buy'){f.dir=4;talkToKeeper()}
}
function interior(){
 let m=W/2,n=H/2,r=min((H-12)/1024,(W-20)/1536)
 const tx=u=>m+(u-768)*r,ty=v=>n+(v-512)*r
 rect(0,0,W,H,'#100e13')
 if(!room)enterShop()
 const f=room
 if(shelf<0){
  zone(tx(135),ty(224),1266*r,637*r,()=>{
   moveKeys.clear();f.goal=shopFloor((mx-m)/r+768,(my-n)/r+512)
  })
  zone(tx(630),ty(861),276*r,163*r,()=>{moveKeys.clear();f.goal={x:768,y:978,action:'leave'}})
 }
 let hot=shelf<0&&zone(tx(desk.x-desk.w/2),ty(desk.y-298),desk.w*r,298*r,headToKeeper)
 c.save();c.translate(tx(0),ty(0));c.scale(r,r)
 c.imageSmoothingEnabled=true
 c.drawImage(assets[59],0,0,1536,1024)
 for(let [x,y,b] of [[640,88,108],[896,88,108],[612,953,117],[926,953,117]]){
  glow(x,y,b+sin(clock*5+x)*6+sin(clock*9+y)*4,'#ffad2942')
 }
 oval(desk.x,desk.y-5,desk.w*.51,19,'#33171595')
 drawKeeper(hot)
 const plate=desk.y-34
 box(desk.x-102,plate-24,204,48,'#2c160e',6)
 box(desk.x-99,plate-21,198,42,hot?'#fff19e':'#dfa24c',5)
 box(desk.x-96,plate-18,192,36,hot?'#255638':'#123729',4)
 for(const side of [-1,1])dia(desk.x+side*82,plate,4,gold)
 txt('Shop Keeper',desk.x,plate,22,hot?gold:pale,'center',1)
 if(f.goal&&f.goal.action!=='leave'&&f.inside&&dist(f,f.goal)>42){
  ring(f.goal.x,f.goal.y,21+sin(clock*6)*3,9,'#ffed91',null,3)
  const next=shopWaypoint(f,f.goal),len=dist(f,next)
  for(let u=50;u<len-16;u+=28)dot(f.x+(next.x-f.x)*u/len,f.y+(next.y-f.y)*u/len,'#fff9d9a7',4)
 }
 actor(f.x,f.y,f.dir,f.step,shopSize)
 c.restore()
 if(shelf>=0){rect(0,0,W,H,'#130b07c9');return}
 frame(24,21,163,56);icon('coin',60,48,33);txt(P.gold,123,48,24,gold)
 btn(W-212,21,185,56,'Leave shop',leaveStall,false,19)
 box(23,H-75,347,49,'#130e16e8',7)
 txt('Click the floor or use WASD to walk',196,H-51,17,pale)
}
function shelfItems(d=shelf){
 stockForStop()
 return P.sale.stock[d].map(id=>(d?clubBook:ballBook)[id])
}
function owned(item,d=shelf){return soldAt(d,item.id)||(d===1&&P.racks[item.kind].includes(item.id))}
function holder(a){return !shelf?P.balls:P.racks[a.kind]}
function buyStock(a,index=-1){
 if(!a||!P.sale.stock[shelf]?.includes(a.id)||owned(a))return
 a=shelfItems().find(v=>v.id===a.id)
 if(P.gold<a.price){shopNote('You need '+(a.price-P.gold)+' more gold.');return}
 let slots=holder(a)
 if(shelf<2&&slots.length>=3&&index<0){trade=a;return}
 if(index>=slots.length)return
 checkout(a.price,()=>{
 markSold(shelf,a.id)
 if(index>=0)slots[index]=a.id
 else slots.push(a.id)
 if(!shelf)P.slot=index<0?P.balls.length-1:index
 if(shelf==1)P.selected[a.kind]=a.id
 trade=null
 },a.name+[' packed for the next tee.',' equipped.'][shelf])
}
function keeperPortrait(x,y){
 ring(x,y,34,34,'#bc8340','#190e1c',3)
 c.save();c.beginPath();c.arc(x,y,31,0,TAU);c.clip()
 c.imageSmoothingEnabled=true
 const pose=tile('keeper37')
 c.drawImage(pose,44,18,96,96,x-32,y-32,64,64)
 c.restore()
}
// Leave sold items in their original slots so the next click never buys a
// different item.
function displayCase(x,y,col){
 const slots=displays()[col],selected=slots.some(([d])=>shelf===d)
 const rowH=492/slots.length
 box(x,y,284,554,'#441e0f',9)
 box(x+3,y+3,278,548,grad(0,y,0,y+550,['#ffcd67','#af5a25','#733c1f','#e99e46']),7)
 box(x+8,y+8,268,538,'#371e14',6)
 box(x+11,y+11,262,532,'#153c2c',4)
 box(x+24,y+9,236,40,selected?'#f6c15f':'#73351e',5)
 for(let side of [42,242])dia(x+side,y+29,4,selected?'#96391f':'#fac066')
 txt(displayTitles[col],x+142,y+29,22,selected?'#432317':'#ffe4a6','center',1)
 slots.forEach(([d,j],i)=>{
  const v=y+53+rowH*i,edge=v+rowH-14
  rect(x+9,edge,266,12,'#4b2315')
  rect(x+9,edge,266,7,'#a14e24')
  rect(x+9,edge,266,3,'#efad4b')
  const item=shelfItems(d)[j]
  if(item)keeperItem(item,d,j,x+12,v,rowH-14)
 })
}
function keeperItem(a,d,j,x,y,h){
 const selected=d===shelf&&selection===j,sold=owned(a,d),w=260
 const hot=zone(x,y,w,h,()=>openShelf(d,j))
 rect(x,y,w,h,grad(0,y,0,y+h,selected?['#276356','#1f5044','#173225']:hot?['#296147','#1b4234','#153221']:['#112820','#183c30','#0c221c']))
 if(selected||hot){
  c.strokeStyle=selected?'#ffee89':'#cbac66';c.lineWidth=selected?3:1.5
  c.strokeRect(x+3,y+3,w-6,h-6)
  if(selected)activeMark(x+w-18,y+18)
 }
 const tall=d===1,artX=x+(tall?130:59),artY=y+(tall?164:h/2)
 const cx=x+(tall?130:181),v=y+(tall?309:h/2-31)
 const col=rColor[a.tier]
 c.save()
 if(sold)c.globalAlpha=.40
 glow(artX,artY,tall?102:78,col+(hot||selected?'6b':'3f'))
 itemArt(a.pic,artX,artY,(tall?211:87)+(hot?6:0))
 cardPrint(a.name,cx,v,tall?22:19,tall?234:139,selected?'#fff5a4':'#fff2cd',0)
 const detail=rarities[a.tier]+(tall?' '+clubs[a.kind]:'')
 txt(detail,cx,v+29,16,col)
 c.restore()
 if(sold)txt('Sold out',cx,v+57,17,'#f1c189')
 else{
  const cy=v+(tall?57:65)
  box(cx-42,cy-15,84,30,'#0c1e1b',6)
  icon('coin',cx-24,cy,21)
  txt(a.price,cx+11,cy,18,P.gold>=a.price?'#ffe58e':'#ffb89f')
 }
}
function keeperDetail(x,y,a){
 let cx=x+178
 if(!a)return
 const title=rarities[a.tier]+(shelf?'   •   '+clubs[a.kind]:' ball')
 const color=rColor[a.tier]
 const full=shelf<2&&holder(a).length>=3,sold=owned(a)
 paperHeading(a.name,cx,y+25,29,333,'center')
 txt(title,cx,y+61,18,color)
 rule(x+12,y+85,332)
 {
  ring(cx,y+206,108,108,'#a76824','#d2974c61',2)
  ring(cx,y+206,101,101,'#aa7538','#f9cf6e55',1,true)
  glow(cx,y+207,131,'#fff6c9aa')
  itemArt(a.pic,cx,y+207,197)
  if(shelf===1){
   const cur=currentClub(a.kind)
   txt(a.carry+' yd carry   •   ±'+spreadYards(a.spread)+' yd',cx,y+340,19,cream)
   txt(clubTrait(a)||'Standard flight',cx,y+368,17,fog)
   txt('Equipped   '+cur.carry+' yd   •   ±'+spreadYards(cur.spread)+' yd',cx,y+397,16,aqua)
  }else{
   let words=a.note.split(' '),str='',lines=[]
   c.font='700 19px "Trebuchet MS",Arial,sans-serif'
   for(let s of words){
    if(str&&c.measureText(str+' '+s).width>318){lines.push(str);str=s}
    else str+=(str?' ':'')+s
   }
   lines.push(str)
   lines.forEach((line,i)=>txt(line,cx,y+363+(i-(lines.length-1)/2)*25,19,cream))
  }
 }
 let note=holder(a).length+' / 3 '+(shelf==1?clubs[a.kind].toLowerCase()+'s':'balls')+' in bag'
 txt(note,cx,y+429,16,fog)
 if(sold){rule(x+12,y+454,332);txt('Sold out',cx,y+489,25,bookRed,'center',1);return}
 btn(cx-151,y+452,302,64,(full?'Replace':'Buy')+'   •   '+a.price+' gold',()=>buyStock(a),P.gold>=a.price,21)
 txt(P.gold<a.price?(a.price-P.gold)+' more gold needed':(P.gold-a.price)+' gold left after purchase',cx,y+539,16,P.gold<a.price?gold:fog)
}
function catalog(){
 const m=W/2,x=m-526,y=H/2-395
 scrollPanel(x,y,1052,790,'Pro Shop',400)
 keeperPortrait(x+68,y+58)
 txt('Hole '+(layoutIndex()+1),x+118,y+46,17,gold,'left',1)
 txt(course[0],x+118,y+74,21,pale,'left',1)
 icon('coin',x+815,y+49,37);txt(P.gold+' gold',x+937,y+49,23,gold,'right',1)
 ico('close',x+972,y+27,leaveStall,'Back to the keeper',45)
 rule(x+28,y+100,996)
 onPaper=false
 displays().forEach((_,col)=>displayCase(x+30+col*297,y+115,col))
 onPaper=true
 keeperDetail(x+639,y+114,shelfItems()[selection])
 rule(x+26,y+686,1000)
 btn(x+31,y+706,178,56,'Golf bag',bagOpen,false,19)
 notice(m-28,y+734,'Select an item or use the arrow keys. Enter buys it.')
 btn(x+762,y+706,260,56,'Back to the keeper',leaveStall,false,19)
 if(trade)swapPanel(m,y)
}
function swapPanel(m,y){
 buttons=[];rect(0,0,W,H,'#090c20db')
 let q=trade,slots=holder(q)
 scrollPanel(m-406,y+179,812,405,'Trade equipment')
 txt('Replace a '+(shelf?'club':'ball')+'?',m,y+264,21,cream,'center',1)
 txt('Choose one to give up for '+q.name+' and pay '+q.price+' gold.',m,y+296,17,fog)
 slots.forEach((id,i)=>{
 let u=m-240+240*i,it=(shelf?clubBook:ballBook)[id]
 btn(u-109,y+321,218,141,'',()=>buyStock(q,i),false)
 itemArt(it.pic,u,y+376,87);txt(it.name,u,y+431,18,pale,'center',1)
 })
 btn(m-122,y+492,244,54,'Keep my gear',()=>trade=null,false,18)
 }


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
 for(let [i,a] of trees.entries())if(!P.broken.includes(i))for(let b of a.segments||[a])shapes.push({x:b.x,y:b.y,r:(b.artR??b.r)+2})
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
 return n==5||n==6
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
function walkSeconds(path){return path.crossing?1.2:clamp(.28+path.length/87,.68,5.9)}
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
 if(outside(p.x,p.y)||n==5||n==6)continue
 if(blocked[i])continue
 const path=n===10||wildRoad[cellAt(p.x,p.y)]<=.25
 let cost=near?1:path?.16:n===8||n===9?1.85:1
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
function planWalk(p,q){
 // No forced detour for a short shot or for a golfer already beside the green.
 const near=dist(p,q)<=60||dist(p,pin)<=60
 const avoid=walkObstacles()
 const from=stancePoint(p,face(P.aim.x-p.x,P.aim.y-p.y),avoid)
 const to=lie(q)=='Green'?q:stancePoint(q,face(pin.x-q.x,pin.y-q.y),avoid)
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
function walkPosition(){
 let j=journey,p=clamp(j.t/j.len,0,1),d=(p-.32*sin(TAU*p)/TAU)*j.path.length,here=along(j.path,d),a=along(j.path,max(0,d-6)),b=along(j.path,d+12)
 // Bound the stride rate on long routes where the camera compresses the walk.
 const step=min(d/9,(d/max(.001,j.path.length))*j.len*10)
 return {...here,d,row:bearing(a,b),step,opacity:j.path.crossing?clamp((abs(p-.5)-.14)*4.8,0,1):1}
}
function startScene(mode,len,props){
 journey={mode,len,t:0,...props};tipUntil=0;buttons=[]
}
function beginResult(o){
 if(o.holed){reactToShot(o,true,()=>commitStroke(o));return}
 let p=P.ball,q=o.q
 if(!o.penalty&&dist(p,q)>.2){
  const cap=sporeAt(q)
  if(assets.length){
   const path=planWalk(p,q)
   startScene('walk',walkSeconds(path),{o,path,cap,trigger:path.length,puff:-1})
   return
  }
  P.spores=!!cap
 }
 commitStroke(o)
}
function advanceScene(dt){
 if(!journey)return
 const j=journey
 if(j.mode==='reaction'){
  j.t+=dt*(speedUp?5:1)
  if(j.t>=j.len){journey=null;speedUp=false;j.done()}
  return
 }
 j.t+=dt*(speedUp?4:1)*.8
 let at=walkPosition()
 trackPoint(at,clamp(sx,2.6,4.4))
 if(j.cap&&j.puff<0&&at.d+1e-7>=j.trigger){
 discover('spore');j.puff=j.t;tone(175,.41,0,'sine',.05,580)
 }
 if(j.puff>=0&&j.t-j.puff<1.1)trackPoint(at,4.7)
 const footfall=floor(at.step*2/7)
 if(!j.path.crossing&&footfall!==(j.footfall??0)&&j.t<j.len)tone(98,.055,0,'triangle',.035,46)
 j.footfall=footfall
 if(j.t<j.len||j.puff>=0&&j.t<j.puff+1.34)return
 journey=null;speedUp=false;P.spores=!!j.cap;commitStroke(j.o)
}
function trackPoint(p,zoom){camGoal={x:p.x,y:p.y+42/zoom,z:zoom}}
function sceneCaption(){
 if(journey?.mode==='reaction')return journey.win?'In the cup':'In the water'
 return journey?.puff>=0?'Poisoned   −30% carry   •   +30% spread next shot':''}
function drawFeature(e){
 let j=journey,x=e.x,y=e.y
 let age=j?.mode=='walk'&&j.cap===e&&j.puff>=0?j.t-j.puff:-1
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
 if(!assets.length){done();return}
 const shotOrigin=screenPos(P.ball)
 const target=screenPos(win?pin:o.final)
 const standing=heightOnCourse(who)
 const feet=swingOrigin(who,addressRow(stats().base),shotOrigin,standing)
 const origin=putt?{...P.ball}:worldPos(feet.x,feet.y)
 // Leave room for the flag when the last putt was close to the cup.
 if(putt&&abs(origin.x-pin.x)<9)origin.x=pin.x+(origin.x>pin.x?9:-9)
 const pos=screenPos(origin)
 // Look after a lost ball. Turn towards the gallery in the foreground for a win.
 const row=heading(target.x-pos.x,target.y-pos.y)
 const audience=heading(W/2-pos.x,max(H*.17,H*.88-pos.y))
 const facing=win||row>=2&&row<=6?audience:row
 const height=standing
 overview=false;scouting=false;speedUp=false
 startScene('reaction',win?1.67:1.58,{who,row,facing,win,origin,height,standing,done})
 camGoal={x:origin.x,y:origin.y-height*.25/cam.z,z:cam.z}
 if(win)chord([659,830,988])
 else tone(185,.22,0,'sine',.08,79)
}
function drawReaction(j){
 const {who,row,t,win}=j,p=screenPos(j.origin)
 const height=j.standing
 const timing=win?[[.36,.6,.95,1.38],[.38,.59,.82,1.40],[.35,.56,.87,1.39]]
                 :[[.35,.59,.82,1.06],[.35,.61,.81,1.35],[.35,.57,.83,1.28]]
 const times=timing[who]||timing[0]
 let frame=0
 while(frame<4&&t>=times[frame])frame++
 const lift=win&&who===0&&t>.57&&t<1?height*.16*sin((t-.57)*PI/.43):0
 oval(p.x,p.y+1,height*.31-lift*.3,height*.072,'#12141e6b')
 if(win)glow(p.x,p.y-height*.55,height*.87,'#fff19262')
 // A short turn from watching the shot exposes the expression to the camera.
 const delta=(j.facing-row+12)%8-4
 const turn=round(delta*clamp((t-.04)/.31,0,1))
 if(who===5&&!win){
  // Both supplied Prince sheets show a walk. A disappointed bow and
  // double shake on the near-facing frames use the crown as the pivot.
  const k=sin(PI*t/j.len)
  c.save();c.translate(p.x,p.y);c.rotate(.105*k*sin(t*18))
  drawPose(22,t<.28?row:0,[0,1,2,1,0][frame],0,k*height*.044,height)
  c.restore()
 }else drawPose(who*4+(win?3:2),(row+turn+8)%8,frame,p.x,p.y-lift,height)
 if(win&&t>.59){
  const u=clamp((t-.59)/1.05,0,1)
  c.save();c.globalAlpha=sin(u*PI)
  for(let k=0;k<18;k++){
   const f=k*2.4,r=height*(.42+u*(.63+.15*sin(k)))
   star(p.x+r*cos(f),p.y-height*.6+sin(f)*r*.84+height*u*(u-.8),k%3?3:5,k%2?gold:pale)
  }
  c.restore()
 }
}


// All navigation and click bounds use the 1536 × 1024 mill painting's coordinates.
let bazaar=null,moveKeys=new Set()
const stands=[
 {id:0,title:'Course marshal',door:[728,835],face:2,hit:[478,693,188,184],tag:[499,655]},
 {id:1,title:'Pro Shop',door:[512,447],face:4,hit:[124,109,664,341],tag:[254,315]},
 {id:2,title:'Tavern cart',door:[1181,760],face:4,hit:[1060,520,253,204],tag:[1185,502]},
 {id:3,title:'Weirwood',door:[1216,429],face:4,hit:[1012,63,393,343],tag:[1039,343]}
]
const entrance=[711,1054],centerFork=[717,694],millFork=[896,646],treeFork=[1204,463]
const roadPoints=[],roads=[]
function gladePath(width,...pairs){
 let prev=-1
 for(let [x,y] of pairs){
  let i=roadPoints.findIndex(p=>p.x===x&&p.y===y)
  if(i===-1)i=roadPoints.push({x,y})-1
  if(prev!==-1)roads.push([prev,i,width])
  prev=i
 }
}
gladePath(46,entrance,[711,908],[729,860],stands[0].door,[734,810],[718,752],centerFork)
gladePath(34,centerFork,[679,668],[633,652],[587,608],[512,580],[433,556],
 [373,536],[354,518],[364,496],[414,478],[464,466],stands[1].door)
gladePath(42,centerFork,[762,669],[821,657],millFork,[910,602],[898,549],[914,513],
 [947,489],[1013,469],[1102,465],treeFork,stands[3].door)
gladePath(38,millFork,[963,662],[1017,687],[1079,711],[1108,742],[1141,756],stands[2].door,[1263,756])
function arriveMarket(){
 P.marketTab=-1;shopMessage='';moveKeys.clear()
 // Visits saved before the mill moved used a different coordinate system.
 const visit=P.visit?.glade===2?P.visit:null
 const home=visit?snapRoad(visit.x,visit.y):{x:entrance[0],y:entrance[1]}
 bazaar={x:home.x,y:home.y,dir:4,goal:null,step:-1,moved:0,route:[],since:clock}
 if(P.departing)departMarket()
 else if(!visit&&assets.length){
  walkToMarket(...centerFork);bazaar.crossing='in'
 }
 shelf=-1;trade=null
}
function departMarket(){
 if(screen!=='reward'||P.marketTab>=0||bazaar.crossing==='out')return
 if(bazaar.crossing==='in'){bazaar.queued='exit';return}
 moveKeys.clear();walkToMarket(...entrance)
 bazaar.crossing='out';P.departing=true;checkpoint()
}
function marketNear(b=bazaar){
 return stands.find(o=>hypot(o.door[0]-b.x,o.door[1]-b.y)<(o.id===1?37:52))
}
function gladeView(){
 const r=min(W/1440,H/946)
 return {r,x:(W-r*1536)/2,y:(H-r*1024)/2}
}

function visit(i){
 if(bazaar.crossing)return
 P.marketTab=i;bazaar.goal=null;bazaar.route=[];bazaar.step=-1;moveKeys.clear();shopMessage=''
 shelf=-1;trade=null;shopSince=clock
 if(i==0)payMarshal()
 if(i==1)enterShop()
 tone(532);checkpoint()
}
function leaveStall(){
 if(P.marketTab==1&&trade){trade=null;return}
 if(P.marketTab==1&&shelf>=0){shelf=-1;shopMessage='';return}
 P.marketTab=-1;moveKeys.clear();room=null;shopMessage='';checkpoint()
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
 if(b.crossing){
  if(b.crossing==='in')b.queued={x,y,id}
  return
 }
 let start=snapRoad(b.x,b.y),end=snapRoad(x,y)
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
 b.goal={x:end.x,y:end.y,id}
}
function moveOnRoad(b,dx,dy,travel,step){
 let length=hypot(dx,dy),x=b.x+dx*travel/length,y=b.y+dy*travel/length,a=snapRoad(x,y)
 // Slide around bends and up stairs instead of sticking on a collision box.
 let limit=a.width*.42
 if(a.d>limit){x=a.x+(x-a.x)*limit/a.d;y=a.y+(y-a.y)*limit/a.d}
 if(hypot(x-b.x,y-b.y)<.08)return false
 step(x,y);return true
}
function goStand(o){
 if(hypot(bazaar.x-o.door[0],bazaar.y-o.door[1])<3){visit(o.id);return}
 walkToMarket(...o.door,o.id)
}
function marketClick(){
 const v=gladeView(),x=(mx-v.x)/v.r,y=(my-v.y)/v.r
 if(P.marketTab<0)walkToMarket(x,y)
}
function marketMotion(dt){
 let b=bazaar,travel=dt*(b.crossing?260:232)
 const held=(a,t)=>Number(moveKeys.has(a)||moveKeys.has(t))
 let dx=held('d','arrowright')-held('a','arrowleft'),dy=held('s','arrowdown')-held('w','arrowup')
 if(!b.crossing&&(dx||dy)){b.goal=null;b.route=[]}
 function step(tx,ty){
 let dx=tx-b.x,dy=ty-b.y,n=hypot(dx,dy)
 if(n<.01)return
 b.x=tx;b.y=ty;b.dir=heading(dx,dy,b.dir);b.moved+=n;travel-=n;b.step=b.moved/26;P.visit={x:tx,y:ty,glade:2}
 }
 if(b.goal){
 while(b.route.length&&travel>.01){
 let a=b.route.at(-1),dx=a.x-b.x,dy=a.y-b.y,n=hypot(dx,dy)
 if(n<=travel){b.route.pop();step(a.x,a.y)}
 else{step(b.x+travel*dx/n,b.y+travel*dy/n);break}
 }
 if(!b.route.length){
 let g=b.goal;b.goal=null;b.step=-1
 if(b.crossing==='out'){
  const index=S.hole+Number(S.mode!==3||S.turn===1)
  travelTo(layoutIndex(S,index),()=>{P.departing=false;bazaar=null;nextHole()},'',index);return
 }
 if(b.crossing==='in'){
  b.crossing=null;b.dir=0
  const queued=b.queued;b.queued=null
  if(queued==='exit')return departMarket()
  if(queued)walkToMarket(queued.x,queued.y,queued.id)
 }
 if(g.id!=null&&marketNear()?.id==g.id){b.dir=stands[g.id].face;visit(g.id)}
 else checkpoint()
 }
 return
 }
 if((dx||dy)&&moveOnRoad(b,dx,dy,travel,step))return
 if(b.step>=0)checkpoint()
 b.step=-1
}
function drawVillageSprite(name,x,y,w,h){
 let pic=pixelTile(name,round(w*1.26),round(h*1.26))
 c.drawImage(pic,round(x),round(y),round(w),round(h))
}
function gladeArt(){
 const art=assets[126],v=gladeView()
 c.save()
 c.imageSmoothingEnabled=true
 c.drawImage(art,0,0,1536,1024)
 // Extend only the shaded edge of the forest for very wide or narrow windows.
 if(v.x>0){
  const gap=ceil(v.x/v.r)+1,w=min(gap,120)
  c.save();c.scale(-1,1)
  c.drawImage(art,0,0,w,1024,0,0,gap,1024)
  c.drawImage(art,1536-w,0,w,1024,-1536-gap,0,gap,1024)
  c.restore()
  rect(-gap,0,gap+85,1024,grad(-gap,0,85,0,['#07151aec','#09171c80','#06170d00']))
  rect(1451,0,gap+85,1024,grad(1451,0,1536+gap,0,['#06170d00','#09171c80','#07151aec']))
 }
 if(v.y>0){
  const gap=ceil(v.y/v.r)+1
  rect(0,-gap,1536,gap,grad(0,-gap,0,0,['#0a1525','#173a30']))
  rect(0,1024,1536,gap,grad(0,1024,0,1024+gap,['#173a30','#0a1525']))
 }
 c.restore()
 // Fine spray falls over each ledge, then sparkles in the pool by the mill.
 for(const [x,y,w,h] of [[616,22,42,22],[670,61,43,53],[699,128,39,19],
    [735,158,37,24],[755,194,44,27],[814,277,24,71],[829,364,52,36],[404,691,35,14],[370,836,31,24]]){
  for(let j=0;j<9;j++){
   let t=(clock*2.14+j*.37+y)%1
   const u=x+sin(j*4.23)*w*.43
   rect(u,y+h*t,2,2+4*t,j%2?'#d4ffffaa':'#87e8fc9c')
  }
 }
 for(let i=0;i<26;i++){
  const t=(clock*1.18+.36*i)%1
  const x=804+cos(i*7.5)*(22+24*t),y=400-15*sin(t*PI)+20*t
  dot(x,y,'#ecffffbc',2+i%2)
 }
 for(let [x,y,r] of [[464,385,45],[568,382,49],[513,420,76],[1238,288,30],[1221,288,28],
 [349,151,44],[221,126,45],[576,144,39],[123,348,33]])glow(x,y,r*(1+.09*sin(clock*3.1+x)),'#ff9b325d')
 for(let i=0;i<20;i++){
  const t=(i*.37+clock*.154)%1
  const x=1202+178*sin(i*5.7)+46*t+16*sin(17*t+i),y=146+98*cos(3*i)+214*t
  c.save();c.globalAlpha=sin(t*PI);c.translate(x,y);c.rotate(12*t+i)
  rect(-4,-2,8,4,'#8d2718');rect(-3,-3,6,4,i%2?'#fd6533':'#eeae40');c.restore()
 }
 for(let i=0;i<43;i++){
  const p=i*41.67,x=771+544*sin(p)+11*sin(clock*.42+p),y=554+309*cos(p*3)+7*cos(clock*.7+i)
  const a=sin(clock*1.3+p)
  if(a>.66){glow(x,y,9,'#ffda6268');dot(x,y,'#fff2acb7',3)}
 }
}
function shopScenery(dt){
 if(P.marketTab===1){shopWalk(dt);if(P.marketTab===1)return}
 if(!bazaar)arriveMarket()
 const v=gladeView(),b=bazaar
 c.save();c.translate(v.x,v.y);c.scale(v.r,v.r)
 gladeArt()
 oval(570,864,90,14,'#20140f89')
 c.save();c.translate(566,784);c.rotate(-.145)
 drawVillageSprite(marshalPose(P.marketTab===0?clock-shopSince:0),-94,-94,188,188)
 c.restore()
 tavernScene(1186,628,236)
 if(b.goal&&!b.crossing){
  ring(b.goal.x,b.goal.y,15+2*sin(clock*6),6,cream,null,2)
  let pos=b
  for(let i=b.route.length-1;i>=0;i--){
   const a=b.route[i],len=dist(a,pos)
   for(let j=8;j<len;j+=14)dot(pos.x+(a.x-pos.x)*j/len,pos.y+(a.y-pos.y)*j/len,'#ffefbcb2',3)
   pos=a
  }
 }
 actor(b.x,b.y,b.dir,b.step,68)
 c.restore()
 if(P.marketTab>=0||screen!='reward')rect(0,0,W,H,'#070c1ab8')
}
function marketWalk(){
 const v=gladeView(),near=marketNear(),b=bazaar
 rect(0,0,W,145,grad(0,0,0,145,['#0d162aaa','#0c122400']))
 frame(23,21,345,81,false,true)
 txt((P.holed?result(P.strokes-par):'Picked up')+'   •   '+course[0],45,48,21,cream,'left',1)
 txt(P.strokes+' strokes   •   Total '+signed(P.score)+'   •   '+(P.paid&&P.gain?'+':'')+P.gain+' gold',45,77,16,gold,'left')
 if(P.bountyResult){
  box(26,110,338,39,'#11192de8',6)
  txt(P.bountyResult,195,129,16,gold)
 }
 frame(W-245,21,146,56);icon('coin',W-211,49,36);txt(P.gold,W-153,49,24)
 ico('deck',W-81,22,()=>openMenu('deck'),'Deck & equipment')
 for(const o of stands){
  let [u,s,w,h]=o.hit
  const x=v.x+o.tag[0]*v.r,y=v.y+o.tag[1]*v.r,width=o.title.length*12+62
  const note=o.id===3?(P.treeOffer?'Choose or skip':'15 gold   •   3 cards'):
   o.id===0&&!P.paid&&marshalTotal()>0?'Collect '+marshalTotal()+' gold':''
  const go=()=>goStand(o)
  const over=zone(v.x+u*v.r,v.y+s*v.r,w*v.r,h*v.r,go)
  const lit=zone(x-width/2,y-22,width,note?70:44,go)||over||near===o||b.goal?.id===o.id
  if(note){
   const nw=max(174,width-12)
   box(x-nw/2,y+11,nw,39,'#0e172bf0',7)
   txt(note,x,y+34,15,gold)
  }
  box(x-width/2-2,y-23,width+4,46,ink,7)
  box(x-width/2,y-21,width,42,lit?'#fff7a6':'#e1ac5f',6)
  box(x-width/2+2,y-19,width-4,38,lit?'#773723':'#182039',5)
  caps(o.title,x,y,2,lit?'#fff4a9':pale)
  for(let sign of [-1,1])dia(x+sign*(width/2-15),y,4,gold)
 }
 const leaving=b.crossing==='out'||b.queued==='exit',bridge=b.y>875
 let prompt=leaving?'Heading to the tee…':b.crossing==='in'?'Welcome to the Glade   •   Click a destination':
 near?'E   •   Visit '+near.title:bridge?'E   •   Cross the bridge':'Click a destination   •   WASD to walk   •   E to enter'
 box(25,H-77,477,55,'#10192dee',7);txt(prompt,264,H-50,17,pale)
 if(near||bridge)zone(25,H-77,477,55,()=>near?visit(near.id):departMarket())
 if(leaving){buttons=[];return}
 zone(v.x+650*v.r,v.y+892*v.r,128*v.r,131*v.r,departMarket,'Cross the bridge')
 btn(W-291,H-88,264,65,S.mode==3?'Pass to Player '+(2-S.turn):'Next hole',departMarket,true,23)
}


// Shared shot and tee rules.
function bellTurn(){return false}
function firstSpell(){return !P.spent.length&&!P.exile.some(v=>v.used)}
function specialRows(ls){}
function openTee(){
 handStart=clock;overview=false;updateView();checkpoint()
 if(assets.length&&P.balls.length>1)bagOpen()
}
function startTee(){if(assets.length)openTee()}
function mirrorShot(st){
 const [x,y]=sampleOffset()
 return [landing(st,x,y),landing(st,-x,-y)]
}

const routeDecor=[]
function weather(){wildWeather()}

// Beginner and Intermediate nines. Control points use the artists' image coordinates. Each
// outline is a closed spline except paths (open) and a variable-width creek.
// Pads are center, dimensions, rotation in degrees. Tree footprints use
// source pixels, heights use yards. The first route supplies the tee bearing.
const surveyedHoles=[
 {
  name:'Pineglass',pineglass:true,par:3,distance:162,rule:'Pond right',emblem:'broad',
  hint:'Play to the left half of the green to keep the pond out of play.',
  tee:[588,1537],pin:[380,347],
  pads:[[588,1537,76,44,-2],[590,1431,94,88,-4],[554,1321,90,60,-4],[505,1190,63,46,-5]],
  green:'257,360 268,320 287,295 326,268 379,252 415,259 445,274 464,303 471,331 465,363 449,396 418,428 375,449 337,454 306,448 280,432 262,403',
  fields:['267,392 272,450 266,491 275,519 299,574 321,636 338,673 359,691 381,690 391,669 386,635 369,575 361,536 367,494 389,459 440,415 402,354 314,333'],
  lakes:['530,301 550,308 570,342 574,380 571,416 566,446 545,481 533,516 532,548 547,600 557,653 554,704 562,754 552,799 534,832 511,844 486,832 468,791 449,711 434,650 421,596 403,550 408,512 439,476 478,437 500,396 510,360'],
  traps:[
   '277,210 296,185 326,186 344,198 368,209 365,232 338,244 300,238',
   '191,277 213,252 238,247 255,264 250,290 222,313 198,310',
   '186,391 193,368 209,357 229,365 241,394 237,426 221,438 200,426'],
  paths:['615,291 524,241 418,181 345,155 305,152 251,168 213,193 179,239 159,298 155,344 168,421 190,470 231,536 257,586 284,648 344,750 363,862 390,1023 406,1143 424,1262 434,1311 440,1335 427,1351 404,1366 392,1396 403,1427 439,1445 475,1432 488,1399 479,1369 452,1342 433,1311'],
  edges:'80,240,387 165,152,530 290,112,614 415,120,652 570,233,607 760,340,612 1000,376,646 1170,398,624 1335,391,664 1457,358,686 1582,492,676 1660,570,600',
  guard:[['broad',438,1397,27,9],['ridgePine',626,590,36,19],['broad',317,790,42,15]],
  lines:[['Flag line','Carry the water to the flag.'],['Left apron','Leave room for a short wedge.',[337,561]]]
 },
 {
  name:'Clover Vale',par:4,distance:389,rule:'Bunker slalom',emblem:'ridgePine',
  hint:'The clover-shaped bunker on the right leaves plenty of room on the left.',
  tee:[276,1648],pin:[323,177],pads:[[276,1623,73,92],[354,1454,68,103],[397,1318,58,75]],
  green:'279,212 296,165 331,152 376,165 402,202 405,240 384,269 341,278 299,266',
  fields:['286,249 287,319 336,461 337,598 366,671 394,747 377,876 324,998 315,1076 353,1126 419,1144 488,1122 548,1054 609,940 646,826 659,763 614,699 615,651 680,587 665,524 615,500 549,491 512,453 558,389 534,331 511,266 407,249 360,204'],
  traps:[
   '216,189 225,169 247,164 265,179 261,220 274,262 256,282 228,280 217,262 225,229',
   '404,175 433,149 467,155 467,184 481,193 486,205 523,200 542,215 537,238 516,245 477,240 434,240 423,223 420,203',
   '524,455 541,437 574,438 588,449 612,441 634,453 633,474 611,486 579,482 547,484 527,474',
   '358,623 375,601 401,600 413,610 429,593 452,594 465,610 454,629 415,656 393,656 368,644',
   '625,674 644,656 664,649 679,624 705,616 726,632 719,654 695,663 692,694 723,694 738,714 714,742 676,743 638,719'],
  paths:['240,97 355,89 481,106 561,155 585,222 598,334 655,438 750,525 783,602 778,711 695,836 640,994 567,1149 565,1258 493,1324 446,1441 382,1580 331,1663 281,1782','355,1641 432,1622 509,1599'],
  edges:'40,303,416 105,213,530 218,166,591 369,204,612 538,291,773 688,338,804 883,331,686 1041,258,623 1215,247,562 1373,244,483 1490,212,430 1658,185,333 1774,215,319',
  guard:[['ridgePine',281,806,46,29],['broad',704,961,51,24],['ridgePine',231,456,44,26],['great',611,351,37,20]],
  lines:[['Broad landing','Stay inside the right bunker.',[503,909]],['Left edge','Play short of the heart-shaped trap.',[444,843]]]
 },
 {
  name:'Hookwood',par:5,distance:518,rule:'Left dogleg',emblem:'great',
  hint:'Start left toward the elbow. The direct line to the pin crosses thick pines.',
  tee:[756,1600],pin:[653,163],pads:[[739,1576,69,107,-32]],
  green:'572,179 599,138 639,115 675,125 687,149 674,183 676,208 656,228 606,226 580,208',
  fields:['488,1284 367,1141 203,930 132,817 120,724 159,618 226,567 283,453 390,314 470,177 545,107 649,108 721,134 811,228 824,278 792,303 684,278 587,286 511,349 429,407 360,512 303,649 287,769 364,924 465,1120 545,1259 534,1297'],
  traps:[
   '94,683 112,677 120,694 111,737 122,789 108,803 90,794 91,766 69,752 68,728 87,712',
   '171,580 187,556 213,533 230,534 230,551 197,590 179,594',
   '523,108 539,86 561,81 588,89 593,106 579,121 557,121 534,127',
   '529,225 538,215 555,217 559,231 547,241 535,238',
   '687,189 692,174 710,166 725,175 730,198 740,221 726,236 703,240 690,229',
   '441,429 464,399 523,363 583,313 628,296 672,297 748,311 769,327 758,350 733,348 694,324 648,316 604,326 541,376 477,410'],
  paths:['805,377 855,310 862,239 803,154 717,92 605,39 534,46 476,114 400,242 300,351 216,490 94,605 29,699 32,782 117,880 219,1043 356,1205 518,1362 696,1633 763,1676 816,1657 830,1615 802,1576'],
  edges:'25,534,607 124,443,797 246,374,880 338,287,848 385,251,509 514,154,356 642,48,306 745,7,303 913,98,359 1088,225,460 1283,426,586 1496,597,759 1612,674,839 1681,729,828 1713,773,794',
  guard:[['ridgePine',390,691,46,33],['broad',475,793,54,30],['ridgePine',534,972,42,31],['great',582,1050,48,30],['ridgePine',687,1240,40,25],['ridgePine',425,462,41,29],['broad',561,510,47,28]],
  lines:[['Wide elbow','Take the left side and turn at the bend.',[393,1144],[210,719],[427,362]],['Inside cut','Longer carries bring the pines into play.',[406,1100],[238,650],[462,304]]]
 },
 {
  name:'Foxglove Run',par:4,distance:397,rule:'S-shaped bend',emblem:'fir',
  hint:'Follow the sweep to the right. The bunker guards the outside of the bend.',
  tee:[263,1641],pin:[307,179],pads:[[263,1616,72,93],[340,1472,68,103],[385,1344,62,81]],
  green:'258,195 273,163 311,153 346,168 367,198 357,232 323,248 285,242',
  fields:['290,215 315,279 472,392 541,450 559,528 537,596 415,740 427,900 384,989 315,1084 294,1160 328,1214 407,1235 483,1197 547,1101 603,972 652,803 681,710 714,594 731,459 689,363 568,291 447,234 367,236'],
  lakes:['459,148 510,154 570,186 610,225 603,255 552,235 507,219 487,187'],
  traps:[
   '206,188 218,166 239,166 246,183 241,209 251,233 240,252 215,250 208,235 213,210',
   '370,169 386,152 409,154 417,168 414,185 427,196 449,198 454,213 443,226 425,226 411,221 386,218 382,195',
   '602,636 619,620 635,613 641,596 658,587 678,596 683,611 674,623 659,629 656,651 676,652 687,667 676,685 653,693 618,678'],
  paths:['229,1702 177,1637 185,1548 258,1458 284,1344 247,1285 191,1211 190,1110 237,1048 327,980 365,891 346,760 377,684 494,584 512,497 452,437 316,352 195,297 162,237 164,168 214,123 258,130'],
  edges:'78,247,349 156,163,507 259,129,638 367,258,738 482,489,773 554,474,767 711,340,730 888,330,659 1062,178,594 1198,144,534 1333,226,496 1436,226,448 1556,136,387 1667,165,337 1735,216,259',
  guard:[['ridgePine',376,505,43,29],['broad',443,566,38,21],['ridgePine',293,788,46,26],['great',678,992,46,27],['ridgePine',553,1218,38,26]],
  lines:[['Middle cut','Take the wide part before the turn.',[504,922],[615,488]],['Outside line','Aim for the extra width on the right.',[553,868],[665,470]]]
 },
 {
  name:'Heron Lake',par:5,distance:532,rule:'Lakeside bend',emblem:'bankWillow',
  hint:'Stay on the right bank for a dry approach to the narrow green.',
  tee:[206,1627],pin:[223,176],pads:[[214,1614,51,65,32],[148,1534,48,67,34],[213,1456,49,70,43],[352,1339,51,79,32],[392,1220,45,57,46],[453,1155,47,60,30]],
  green:'135,179 173,154 195,138 225,128 258,148 278,167 303,184 317,211 298,233 270,228 245,206 209,195 167,212 139,206',
  fields:['336,1044 359,980 424,904 443,848 477,790 465,707 502,597 497,503 453,431 401,353 387,277 307,244 246,204 289,170 344,175 404,152 479,188 516,262 539,361 606,467 614,569 646,638 702,699 718,765 688,835 599,914 540,1014 465,1070 392,1085'],
  lakes:['98,270 140,241 211,228 278,254 345,266 377,294 386,357 424,406 449,472 483,530 489,585 452,682 460,784 426,835 412,875 350,924 306,930 283,911 295,870 276,822 294,772 268,722 288,668 233,610 241,564 173,509 162,445 135,399 150,356 107,316'],
  traps:[
   '126,144 140,130 145,116 160,111 174,118 186,118 190,132 181,146 163,147 143,157',
   '264,143 275,130 272,117 290,106 303,120 321,116 331,126 344,133 339,149 336,163 320,165 308,156 291,159 281,152',
   '621,561 628,546 645,546 657,559 675,563 676,578 681,590 671,598 665,612 650,612 638,607 643,585 628,576',
   '680,645 687,626 704,624 716,636 726,634 750,645 748,661 736,672 738,687 726,696 704,688 699,662'],
  paths:[],
  edges:'74,128,330 151,93,456 231,84,525 405,125,615 570,213,706 711,238,764 854,247,733 991,286,605 1150,282,539 1294,224,457 1511,85,383 1593,94,333 1688,196,252',
  guard:[['bankWillow',182,547,36,25],['ridgePine',256,918,40,25],['broad',624,1027,45,27],['ridgePine',693,468,46,26],['broad',554,176,40,23]],
  lines:[['Right bank','Leave the lake to your left.',[402,1050],[595,689],[478,330]],['Water carry','Take the tighter line beside the lake.',[377,1030],[536,675],[442,298]]]
 },
 {
  name:'Silver Brook',par:4,distance:411,rule:'Creek bend',emblem:'ridgePine',
  hint:'The brook wraps the left bank. Leave a clear angle over the three bunkers.',
  tee:[358,1666],pin:[662,133],pads:[[358,1666,65,62],[355,1568,68,49],[353,1501,70,48,3],[348,1403,71,49,7]],
  green:'560,151 593,116 653,93 694,103 710,136 691,171 644,188 595,200 566,184',
  fields:['338,1094 282,1075 222,958 214,844 256,739 311,627 318,469 349,390 369,286 411,246 473,266 531,262 558,299 517,368 441,466 409,557 407,679 420,799 418,938 384,1059'],
  lakes:['121,486 134,452 166,428 187,398 253,357 251,439 286,505 291,590 250,696 202,769 161,772 141,721 119,674 119,625 110,574 96,534 121,551 157,579 143,620 160,648 179,611 195,548 173,528 132,520'],
  streams:['231,392,16 270,346,10 293,304,8 330,269,7 352,225,8 421,171,6 445,149,6 503,135,5 562,104,5 623,67,2'],
  traps:[
   '445,215 454,204 480,196 494,172 509,163 526,169 530,195 548,212 545,232 527,237 510,229 491,245 471,244',
   '573,250 589,237 610,240 631,231 646,241 640,260 630,272 625,289 606,294 592,286 592,271 578,264',
   '665,216 675,204 705,193 728,171 738,182 723,203 728,223 713,240 695,233 683,226 670,226'],
  paths:['308,1711 389,1723 415,1694 415,1508 387,1466 302,1434 284,1365 355,1234 439,981 447,809 430,585 454,486 527,392 611,323 720,277 769,210 778,133 766,97','414,1618 315,1611'],
  edges:'32,571,726 117,431,789 258,291,763 422,137,528 534,88,468 642,103,459 789,169,471 932,200,468 1085,244,452 1243,291,407 1355,253,404 1496,297,444 1690,296,451 1745,339,411',
  guard:[['ridgePine',304,363,31,21],['ridgePine',287,437,22,18],['broad',189,897,38,20],['ridgePine',534,638,41,24],['great',462,1373,43,25]],
  lines:[['Long run','Follow the fairway up the middle.',[335,905],[422,391]],['Creek side','Aim left to open the angle to the flag.',[290,849],[401,311]]]
 },
 {
  name:'Five Pits',par:4,distance:420,rule:'Staggered traps',emblem:'fir',
  hint:'Start up the narrow strip. There is more room to the right of the paired bunkers.',
  tee:[361,1658],pin:[305,136],pads:[[360,1656,68,52,4],[372,1566,67,48,5],[377,1475,65,54,4]],
  green:'240,151 266,105 318,84 354,100 348,136 367,156 392,172 390,201 357,216 319,196 294,177 253,175',
  fields:[
   '418,964 391,926 383,811 406,695 431,595 402,482 368,375 318,285 249,173 279,100 365,62 461,126 545,226 612,333 619,396 654,474 647,598 590,691 504,789 464,875 449,944',
   '375,1014 415,1011 429,1036 419,1067 375,1066',
   '367,1106 403,1099 416,1120 407,1148 367,1149',
   '365,1180 404,1173 427,1200 425,1264 397,1283 362,1273',
   '362,1320 388,1305 414,1318 415,1360 390,1381 365,1367'],
  traps:[
   '238,214 252,191 276,188 293,216 318,213 334,233 321,252 333,264 357,253 375,265 364,288 379,305 367,326 342,322 329,293 312,306 295,303 292,278 264,273 260,254 276,244 246,231',
   '364,137 374,125 392,126 401,139 390,151 373,150',
   '431,200 445,183 468,183 479,214 503,219 516,235 500,252 508,276 491,289 473,283 463,256 440,258 427,243 444,223',
   '389,444 399,423 420,422 435,436 452,433 465,445 449,468 438,489 417,494 415,484 428,470 403,466',
   '411,554 431,536 417,518 446,500 459,473 479,470 486,498 505,510 496,529 473,532 463,555 444,559 432,576 416,574'],
  paths:['525,127 491,128 376,49 292,44 218,98 200,194 236,268 343,359 377,467 401,608 363,760 357,854 373,949 356,1091 354,1268 357,1371 414,1448 419,1511 339,1536 311,1618 316,1697 370,1721 381,1772','314,1605 390,1611'],
  edges:'25,272,398 120,190,560 247,183,626 374,314,683 516,361,712 647,367,679 770,330,573 939,350,505 1090,324,474 1300,325,466 1467,319,464 1577,271,429 1692,287,413 1774,345,394',
  guard:[['ridgePine',305,555,47,27],['broad',280,802,50,29],['ridgePine',563,961,45,26],['broad',594,178,40,23],['ridgePine',487,1262,35,23]],
  lines:[['Pine lane','Use the wider side of the dogleg.',[464,864],[557,478]],['Short corner','Take a tighter line inside the bend.',[416,923],[515,622]]]
 },
 {
  name:'Blue Mirror',par:3,distance:199,rule:'Lake carry',emblem:'bankWillow',size:[1586,992],
  hint:'Carry the lake from left to right, or take the high route along the far bank.',
  tee:[212,752],pin:[1259,330],pads:[[201,739,98,86,-28],[321,645,135,113,-24],[419,511,130,127,-18],[578,364,94,81,-4]],
  green:'1066,263 1097,207 1156,196 1208,225 1265,240 1309,270 1335,313 1371,350 1382,397 1354,431 1290,431 1235,394 1192,337 1152,315 1098,303',
  fields:['831,303 859,247 973,169 1081,128 1211,118 1302,147 1344,187 1332,233 1343,285 1286,303 1174,288 1105,303 1018,284 944,292 865,319'],
  lakes:['504,718 533,671 545,568 574,534 623,512 679,463 757,454 818,410 874,384 929,349 1016,353 1100,401 1156,429 1220,483 1317,519 1359,560 1349,640 1297,720 1184,771 1029,824 890,832 775,815 689,826 546,793'],
  traps:[
   '1060,340 1077,324 1110,332 1136,325 1150,345 1131,364 1121,382 1105,384 1087,369',
   '1150,386 1165,369 1177,356 1192,359 1197,379 1182,393 1175,408 1155,410',
   '1198,434 1220,418 1276,442 1321,453 1344,466 1370,453 1393,432 1414,447 1407,483 1369,510 1306,499 1242,475 1208,454',
   '1343,246 1354,212 1375,199 1396,212 1397,250 1419,280 1425,308 1408,348 1392,346 1382,327 1364,309 1359,274'],
  paths:['267,887 142,823 96,751 127,629 215,527 310,437 463,334 567,260 740,221 853,183 1043,103 1194,82 1305,114 1341,140'],
  edges:'66,663,778 176,518,859 354,342,921 544,218,840 691,193,866 923,127,835 1110,59,806 1305,87,729 1395,154,517 1472,285,413',
  guard:[['broad',1004,104,37,19],['ridgePine',274,472,41,24],['great',447,758,48,25],['ridgePine',1365,682,39,23]],
  lines:[['Across the lake','Fly straight to the flag across the lake.'],['High bank','Stay above the water on the upper strip.',[1039,211]]]
 },
 {
  name:'Last Light',par:4,distance:398,rule:'Narrow finish',emblem:'great',
  hint:'Keep left of the lone bunker. The long green rewards a straight final approach.',
  tee:[453,1690],pin:[500,180],pads:[[453,1653,64,132]],
  green:'437,189 454,153 491,135 537,151 557,194 537,242 512,287 490,306 451,297 455,248',
  fields:['464,1418 421,1399 399,1283 363,1168 361,1070 339,962 320,814 374,688 345,568 359,453 415,347 447,201 504,198 534,333 502,468 483,542 448,628 472,730 493,793 564,845 578,907 560,986 578,1063 562,1154 570,1241 534,1348 500,1405'],
  lakes:['142,502 163,462 189,446 211,475 201,530 211,576 190,632 152,644 135,626 145,571 134,532'],
  traps:['516,871 537,852 556,860 560,876 550,896 552,914 540,928 511,922 506,904 518,891'],
  paths:['580,9 475,55 391,135 357,230 322,347 328,450 301,568 319,692 274,844 271,966 312,1071 312,1146 295,1215 354,1325 376,1431 398,1513 388,1664 424,1785'],
  edges:'4,504,603 144,351,594 335,287,577 453,118,543 624,112,494 702,193,513 845,217,603 1014,241,610 1126,256,609 1267,270,598 1409,310,576 1559,341,518 1718,356,523 1774,396,475',
  guard:[['ridgePine',239,611,34,21],['broad',540,667,37,26],['ridgePine',640,961,41,25],['great',256,1332,48,29],['ridgePine',607,1364,42,28]],
  lines:[['Left of sand','Pass the bunker on its broad side.',[415,931]],['Early turn','Open the angle into the ninth green.',[453,851]]]
 },
 {
  name:'Goldleaf',par:3,distance:176,rule:'Three traps',emblem:'broad',
  hint:'The left bunkers leave more room to the right of the flag.',
  tee:[481,1421],pin:[397,289],pads:[[487,1504,104,196,-5],[491,1310,98,99,-3],[458,1183,86,85,-2]],
  taper:'430,1423 445,1408 515,1405 531,1420 543,1583 533,1598 501,1596 485,1558',
  green:'282,358 291,306 324,259 353,210 391,184 430,179 460,193 472,227 465,273 471,332 455,371 408,403 344,414 302,398',
  fields:['270,368 233,403 208,458 222,521 247,580 281,704 311,800 344,906 356,1000 375,1051 411,1076 459,1076 496,1055 519,1012 523,955 512,823 503,717 485,599 467,517 443,484 400,453 398,415 421,380 346,345'],
  traps:['234,244 254,220 262,198 290,190 313,169 338,169 343,188 320,217 304,250 270,257 246,257','191,314 206,290 236,289 258,275 279,282 274,301 261,323 255,351 232,367 213,360 206,340','411,428 426,415 449,417 452,400 469,391 487,398 488,414 503,419 505,438 486,450 481,466 462,473 441,463 417,462 415,445'],
  paths:['507,1735 453,1546 394,1419 380,1311 362,1218 325,1130 313,1013 278,854 244,762 201,678 191,585 154,437 141,318 171,197 237,123 317,80 402,55'],
  edges:'50,376,436 145,170,506 261,130,508 426,151,557 573,184,587 720,224,558 933,245,569 1156,310,562 1333,353,624 1518,396,577 1684,491,536',
  guard:[['broad',600,364,56,17],['ridgePine',213,880,46,19],['broad',268,1371,69,20]],
  lines:[['Gold line','Fly to the middle of the pear-shaped green.'],['Front apron','Stay short of the bunkers and pitch uphill.',[335,508]]]
 },
 {
  name:'Needle Pond',par:4,distance:406,rule:'Pinch point',emblem:'ridgePine',
  hint:'Keep left of the lone bunker where the fairway widens.',
  tee:[443,1673],pin:[504,178],pads:[[443,1651,55,91],[443,1530,55,89]],
  green:'437,212 449,161 477,137 513,132 544,148 560,182 554,216 523,261 492,273 459,262',
  fields:['440,240 424,305 374,405 334,481 323,553 343,659 336,715 299,794 290,867 328,973 369,1084 379,1163 378,1247 396,1345 422,1406 456,1421 488,1401 504,1348 521,1195 555,1102 555,1042 538,968 571,883 565,841 501,775 475,703 443,623 450,562 498,461 512,392 514,313 539,231 479,206'],
  lakes:['145,537 156,498 176,466 190,429 217,420 242,440 232,484 229,517 226,553 206,579 167,579'],
  traps:['489,903 505,879 507,854 526,838 548,846 556,867 544,889 541,916 522,929 498,924'],
  paths:['398,1715 381,1661 382,1588 363,1509 370,1381 315,1244 328,1114 302,1016 252,926 241,845 281,692 270,576 301,468 294,347 329,256 349,173 399,100 481,44 601,-12'],
  edges:'32,503,574 124,343,567 239,306,602 395,259,556 501,113,512 599,124,489 745,206,540 870,206,589 1085,278,599 1200,277,570 1393,309,525 1520,348,503 1712,369,494',
  guard:[['ridgePine',408,710,36,23],['ridgePine',541,543,41,21],['broad',174,719,52,19],['ridgePine',257,1065,40,21],['broad',596,1287,57,22]],
  lines:[['Left shoulder','Use the wide grass left of the bunker.',[396,904]],['Beyond the trap','Leave a shorter approach from the narrow strip.',[425,795]]]
 },
 {
  name:'Timber Span',par:4,distance:391,rule:'Brook crossing',emblem:'fir',
  hint:'Carry the little bridge and aim toward the wide end of the bend.',
  tee:[575,1701],pin:[626,179],pads:[[574,1685,58,79],[552,1569,102,113,-27]],
  green:'525,254 547,211 587,172 623,155 655,161 675,186 662,221 616,249 568,279 539,278',
  fields:['181,711 186,644 223,590 293,541 364,495 413,432 459,353 505,237 552,171 615,139 672,143 695,183 678,232 603,286 553,343 518,411 487,520 410,604 397,650 416,724 411,793 427,862 416,922 417,978 391,1024 338,1044 278,1030 236,977 229,884 210,796'],
  streams:['368,1419,9 408,1437,10 439,1445,9 481,1448,9 526,1469,11 591,1470,10 633,1486,8'],
  bridges:[[439,1446,30,52,-18]],
  paths:['513,1676 474,1542 439,1446 390,1313 314,1220 208,1151 176,1083 160,971 162,845 129,736 120,658 145,586 225,486 263,401 352,355 411,315 450,239 455,153 495,93 544,76 631,66','435,71 471,76 495,93','623,67 619,30 659,-8'],
  edges:'52,421,625 134,422,671 244,413,717 365,287,611 512,172,519 650,98,473 817,132,472 995,143,547 1150,175,590 1250,288,586 1390,356,628 1514,414,646 1647,482,631 1747,543,600',
  guard:[['broad',354,244,46,16],['ridgePine',547,610,51,24],['broad',96,998,53,21],['ridgePine',343,1417,42,19],['broad',702,1302,57,23]],
  lines:[['Broad turn','Land in the widest part of the fairway.',[328,922],[450,442]],['Inside lane','Use the right edge for the next carry.',[383,844],[484,379]]]
 },
 {
  name:'Willow Ford',par:4,distance:384,rule:'Split fairway',emblem:'bankWillow',size:[914,1721],
  hint:'Stay left of the long bunker to open up the carry over the stream.',
  tee:[800,1579],pin:[284,138],pads:[[793,1568,60,67,-29],[729,1485,60,68,-28],[676,1399,59,65,-27],[618,1321,61,66,-23],[588,1235,59,64,-22]],
  green:'218,196 229,153 271,109 303,102 331,118 335,145 305,179 297,222 276,241 241,236',
  fields:['217,215 234,276 251,387 271,434 309,453 344,443 363,405 337,324 314,256 300,198 251,179','223,631 236,594 271,575 318,580 368,615 422,720 457,799 466,866 511,919 556,1001 588,1099 565,1166 514,1190 449,1170 391,1107 321,985 250,832 223,738'],
  streams:['-75,254,12 86,296,12 153,323,13 179,385,12 187,431,12 201,459,13 229,483,13 283,507,13 368,550,13 473,598,13 527,650,13 548,729,14 578,917,14 619,1046,14 684,1216,14 737,1320,13 785,1382,10'],
  bridges:[[200,459,34,58,41]],
  traps:['322,200 333,183 350,184 357,197 345,212 331,212','362,282 372,263 389,261 401,280 404,305 412,336 402,354 381,351 372,314','391,435 403,420 422,427 430,458 437,497 427,517 408,516 386,491 395,464','415,655 429,635 452,640 480,677 490,711 490,758 511,798 525,852 510,873 489,869 477,845 484,807 461,754 456,710 433,689'],
  paths:['802,1635 722,1596 627,1450 567,1368 528,1276 409,1211 323,1145 267,1060 209,922 154,807 163,695 185,606 166,510 200,459 225,406 199,324 169,238 140,190'],
  edges:'55,224,344 174,161,396 286,193,436 445,174,477 603,164,514 763,129,564 958,215,625 1104,264,680 1215,388,702 1395,570,788 1543,666,864 1644,758,828',
  guard:[['ridgePine',312,680,36,23],['broad',122,338,42,16],['ridgePine',519,470,47,21],['broad',104,800,52,19],['ridgePine',660,905,49,26],['ridgePine',445,1353,53,21]],
  lines:[['Inner bend','Take the center of the lower fairway.',[441,880],[309,383]],['Left shoulder','Leave a straight carry over the stream.',[363,819],[287,330]]]
 },
 {
  name:'Pocket Pines',par:5,distance:526,rule:'Forest pocket',emblem:'great',
  hint:'Follow the striped bend to the right before turning back toward the flag.',
  tee:[181,1598],pin:[307,187],pads:[[181,1596,75,55]],
  green:'215,212 228,181 268,157 324,140 352,147 364,177 350,210 301,246 254,246 226,234',
  fields:['293,225 300,303 345,330 399,322 420,288 398,250 342,207','177,786 199,741 249,727 291,746 308,783 293,821 247,842 199,832','383,1426 336,1398 321,1341 338,1260 389,1189 475,1122 565,1059 604,986 592,903 526,807 475,717 471,649 511,530 479,405 514,371 600,377 670,426 697,503 686,581 628,681 614,743 643,801 712,894 733,977 709,1080 652,1155 559,1235 515,1320 465,1398 420,1423'],
  lakes:['578,189 600,150 674,130 741,132 773,158 767,201 724,234 657,232 604,222','500,1486 528,1436 586,1409 627,1348 619,1278 645,1230 702,1214 740,1241 742,1287 712,1339 731,1399 702,1449 709,1501 668,1542 579,1549 523,1530'],
  traps:['230,156 240,139 256,134 270,126 284,132 281,145 262,151 246,167 234,166','369,190 380,178 395,183 399,199 400,220 384,227 373,217 374,205','228,263 241,249 266,261 284,264 291,280 282,290 261,286 242,284'],
  edges:'80,225,375 189,191,438 306,256,472 368,426,659 470,468,733 604,467,704 726,437,663 845,496,738 991,542,757 1128,422,727 1290,287,767 1425,264,726 1523,122,725 1644,112,245',
  guard:[['ridgePine',428,437,44,21],['broad',407,581,56,20],['ridgePine',489,848,47,22],['broad',461,977,52,18],['ridgePine',291,1202,49,21],['ridgePine',460,1550,49,20],['broad',797,1131,47,19]],
  lines:[['Outer curve','Follow the sweep between the trees and the pond.',[494,1163],[655,925],[567,527]],['Inside cut','Cut back across the wooded elbow.',[457,1197],[590,680],[502,415]]]
 },
 {
  name:'Longwater',par:5,distance:548,rule:'Lakeside V',emblem:'bankWillow',
  hint:'Play toward the left elbow, then turn along the shore to the green.',
  tee:[681,1630],pin:[658,178],pads:[[681,1632,98,65]],
  green:'582,185 602,151 636,132 681,134 705,158 701,197 680,216 649,219 625,224 596,207',
  fields:['623,1527 566,1558 490,1550 391,1492 255,1369 202,1295 177,1212 103,1054 87,923 104,876 111,838 139,793 136,695 152,622 188,549 211,454 259,390 370,291 498,191 584,129 650,107 682,147 679,220 575,282 478,384 352,514 260,693 181,827 181,913 229,988 331,1102 417,1232 543,1329 621,1427 635,1483'],
  lakes:['955,370 866,360 819,327 745,320 683,361 602,394 580,428 530,456 504,499 468,521 429,569 414,618 377,658 368,712 318,764 295,831 319,907 367,944 400,1022 451,1052 478,1088 507,1106 533,1156 587,1184 665,1242 796,1254 935,1180 993,808'],
  traps:['708,216 718,183 716,157 729,144 749,151 756,174 746,199 746,218 733,231 715,230','575,237 591,221 622,237 656,233 672,247 659,265 626,267 606,269 584,256','263,363 273,328 308,296 334,286 350,294 343,315 316,327 306,347 296,373 276,380','24,950 23,911 52,874 52,828 79,803 97,771 119,768 126,796 89,835 90,883 74,916 71,956 50,968'],
  edges:'99,569,691 188,434,765 318,228,602 460,189,424 630,109,311 759,83,251 878,20,193 994,63,235 1115,127,345 1290,181,514 1454,314,653 1536,432,688 1641,608,749',
  guard:[['ridgePine',406,497,47,23],['ridgePine',317,648,43,24],['ridgePine',242,830,47,23],['broad',288,960,47,21],['ridgePine',348,1002,39,22],['broad',422,1099,46,20],['ridgePine',474,1154,41,23],['broad',572,1214,46,17]],
  lines:[['Wide elbow','Turn inside the trees at the left bank.',[285,1286],[153,867],[330,447]],['Water line','Cut the corner over the shore.',[331,1170],[225,604],[437,299]]]
 },
 {
  name:'River Coil',par:3,distance:192,rule:'Double carry',emblem:'bankWillow',
  hint:'Fly the river twice or use the large landing area on the left.',
  tee:[620,1432],pin:[657,255],pads:[[619,1430,90,70]],
  green:'558,276 570,249 595,228 622,202 656,195 705,211 730,244 721,282 672,298 637,316 591,309 568,303',
  fields:['359,1285 284,1251 222,1184 174,1050 188,955 241,844 264,795 249,634 213,550 169,463 151,387 174,333 219,324 258,355 294,429 363,495 450,556 502,630 522,735 498,819 442,924 429,1008 464,1099 501,1181 478,1250 422,1286'],
  lakes:['349,-100 332,15 250,80 227,134 188,192 207,265 293,341 329,421 381,466 486,525 547,607 568,723 539,817 485,919 476,1020 532,1161 525,1258 462,1321 310,1367 195,1410 124,1471 91,1545 -25,1610 -138,1698 -89,1776 146,1630 302,1576 478,1443 589,1351 651,1274 667,1175 631,1076 582,990 604,905 681,772 717,669 705,552 653,471 573,423 475,386 431,313 327,240 332,174 396,62 466,-79'],
  traps:['479,279 485,247 510,225 529,195 560,189 573,211 539,247 527,286 504,298','572,349 593,328 644,339 689,314 713,327 701,362 653,386 607,383 580,370','211,784 217,736 244,679 223,620 239,583 278,592 302,641 279,716 289,769 270,808 238,813'],
  edges:'29,318,418 145,207,702 250,166,759 382,134,728 519,158,728 647,225,757 795,180,707 946,159,620 1100,151,678 1278,250,676 1441,137,706 1549,81,397 1643,5,137',
  guard:[['broad',443,183,39,16],['ridgePine',128,569,39,21],['broad',722,920,46,19],['ridgePine',168,1320,46,21],['ridgePine',742,1411,42,20]],
  lines:[['Over the bends','Fly the S-bend to the green.'],['Dry bank','Play to the far end of the fairway.',[243,421]]]
 },
 {
  name:'Signal Hill',par:4,distance:401,rule:'Twin bunkers',emblem:'ridgePine',
  hint:'Start left of the flag and leave a clean line between the traps.',
  tee:[443,1696],pin:[504,177],pads:[[443,1694,53,62],[443,1621,53,62],[443,1549,53,62],[443,1474,53,62]],
  green:'429,181 450,143 483,132 534,153 579,186 576,215 535,233 502,260 479,254 465,218',
  fields:['434,244 405,304 361,369 334,450 275,546 261,606 292,728 268,865 312,974 356,1080 370,1205 384,1319 417,1401 450,1420 484,1399 502,1321 505,1243 533,1121 525,1029 501,963 497,829 431,643 469,527 486,446 526,354 537,287 534,225 486,209'],
  traps:['423,224 434,206 450,214 457,239 450,258 431,254','516,275 527,258 549,241 563,249 557,270 534,292 518,289'],
  paths:['395,1727 374,1672 376,1596 363,1497 365,1378 306,1259 312,1108 219,929 234,773 204,623 262,455 279,361 319,269 347,153 435,65 632,-15'],
  edges:'10,559,624 171,315,607 303,286,602 491,235,545 628,183,484 805,196,530 964,213,544 1154,275,553 1324,302,530 1432,345,498 1542,338,490 1709,365,504',
  guard:[['ridgePine',369,705,36,23],['ridgePine',551,463,41,20],['broad',475,625,32,16],['ridgePine',128,916,43,19],['broad',249,1175,43,19],['ridgePine',546,1424,43,20]],
  lines:[['Open middle','Play left of center for a straight approach.',[371,921]],['High side','Use the right half and carry the traps.',[451,802]]]
 },
 {
  name:'Crown Lake',par:4,distance:423,rule:'Hooked lake',emblem:'great',
  hint:'Clear the narrow tee strip, then follow the right bank around the lake.',
  tee:[106,1673],pin:[505,147],pads:[[110,1664,43,73,32]],
  green:'444,168 463,129 501,116 548,129 564,168 542,212 525,256 499,270 470,255 462,217',
  fields:['343,495 365,404 404,329 459,252 491,235 515,274 576,337 641,366 662,408 672,463 698,562 672,674 668,754 620,838 564,927 511,951 463,934 442,889 458,806 492,730 521,658 529,574 553,486 536,394 507,354 466,353 435,396 417,504 387,547 353,541','214,1495 212,1461 250,1403 270,1328 339,1270 358,1185 384,1159 406,1174 397,1244 381,1290 319,1348 287,1438 248,1491'],
  lakes:['450,440 459,401 485,384 515,404 524,468 522,532 494,592 489,655 465,706 449,757 427,801 402,874 363,903 320,900 301,874 295,819 271,793 219,797 197,776 204,745 261,721 288,667 322,652 365,647 384,630 397,583 432,538 447,494'],
  traps:['554,210 571,202 577,222 591,230 590,247 573,256 578,276 565,287 552,285 539,294 526,285 538,264 541,247 557,239','574,320 578,309 588,303 589,287 603,281 618,295 637,283 648,295 638,309 624,322 604,320 586,330'],
  paths:['134,1715 158,1653 199,1594','554,1066 565,1044 599,1007 609,923 636,875 703,829 713,773','529,31 565,38 593,64 626,138'],
  edges:'74,400,610 199,401,656 348,340,686 500,308,738 666,242,695 779,167,732 920,259,664 1051,220,595 1183,186,438 1333,152,390 1440,150,321 1589,115,226 1690,76,157',
  guard:[['ridgePine',552,800,36,23],['broad',280,547,42,18],['ridgePine',748,653,43,23],['broad',203,914,53,22],['ridgePine',481,1147,40,21],['ridgePine',349,1462,40,23]],
  lines:[['Far bank','Carry the rough to the wide right bank.',[512,888],[617,523]],['Near edge','Take the shortest line into the landing area.',[479,914],[590,585]]]
 }
]
const landscapeId=i=>i<9?25+i:137+i-9
const courses=['Beginner','Intermediate']
const courseName=(run=S)=>courses[run?.nine||0]
const holes=surveyedHoles.map((m,i)=>{
 const size=m.size||[887,1774],[w,h]=size,scale=m.distance/hypot(m.tee[0]-m.pin[0],m.tee[1]-m.pin[1])
 const box={x:500-w*scale/2,y:450-h*scale/2,w:w*scale,h:h*scale}
 const point=([x,y])=>({x:box.x+x*scale,y:box.y+y*scale})
 const start=point(m.tee),finish=point(m.pin)
 const unpack=line=>line.split(' ').map(p=>p.split(',').map(Number))
 const loops=lines=>(lines||[]).map(unpack)
 const lanes=m.lines.map(([name,tip,...pts])=>({name,tip,path:pts.map(point).concat(finish)}))
 const guard=m.guard.map(([pic,x,y,r,height])=>[pic,x,y,r*scale*.5,height])
 return {...m,size,scale,box,point,start,finish,lanes,guard,region:courses[floor(i/9)],seed:280+i,
  taper:m.taper&&unpack(m.taper),green:unpack(m.green),edges:unpack(m.edges),fields:loops(m.fields),lakes:loops(m.lakes),
  traps:loops(m.traps),streams:loops(m.streams),paths:loops(m.paths),props:[]}
})
const holeOrder=holes.map((_,i)=>i)
const roundOrder=(nine=S?.nine||0)=>holeOrder.slice(nine*9,nine*9+9)
const layoutIndex=(run=S,index=run.hole)=>(run.nine||0)*9+index
const roundPar=nine=>roundOrder(nine).reduce((sum,i)=>sum+holes[i].par,0)
const roundYards=nine=>roundOrder(nine).reduce((sum,i)=>sum+holes[i].distance,0)
const numberLabel=i=>String(i+1).padStart(2,'0')
const isLastHole=()=>S.hole===roundOrder().length-1

// Pineglass is drawn in the same design coordinates as its terrain survey.
// All art is local to its hole. The render uses its curves directly to
// avoid stair-stepped edges when the camera moves closer than one yard.
const pineBank=384,pineShade='#0c2c24'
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
  if(crop){brush(12,'#356a03');brush(7,'#0b4101')}
  flood(bright?'#94d706':'#82c900')
  c.save();c.clip()
  if(!map.pineglass){
   const angle=[.74,-.78,-.76,-.8,-.68,-.76,-.76,1.05,-.69,-.5,-.73,-.65,-.73,-.65,.8,-.72,-.76,-.73][layoutIndex()]
   const stripes=(theta)=>{
    c.save();c.translate(p[0],p[1]);c.rotate(theta)
    const step=layoutIndex()===7?37:layoutIndex()===9?56:45
    for(let j=-49;j<=49;j++)rect(j*step,-2200,step/2,4400,bright?'#b2e014':'#9ad90b')
    c.restore()
   }
   if(layoutIndex()===14&&!bright){
    c.save();c.beginPath();c.rect(0,0,900,894);c.clip();stripes(angle);c.restore()
    c.beginPath();c.rect(0,893,900,900);c.clip();stripes(-angle)
   }else if(!bright||[2,4,9,10,11,16,17].includes(layoutIndex()))stripes(bright&&layoutIndex()===9?.8:angle)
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
function pineLawn(){
 const [w,h]=map.size,B=pineBank
 rect(-B,-B,w+2*B,h+2*B,pineShade)
 // Natural falloff into the dark, open second cut outside the surveyed turf.
 c.save()
 c.fillStyle=grad(400,-B,400,h+B,['#0d3820','#639f01','#67a303','#649b00','#579100','#113923'])
 c.fillRect(-B,-B,w+2*B,h+2*B)
 c.save()
 c.rotate(PI/4);c.globalAlpha=.29
 for(let x=-560;x<2480;x+=72){
  rect(x,-1420,36,3530,'#93c70c');rect(x+36,-1420,36,3530,'#4c9100')
 }
 c.restore()
 // A few sizes of tapered blade clusters keep the rough distinct from the cut.
 for(let j=0;j<6900;j++){
  const x=R(-50,w+63),y=R(-90,h+106),s=R(1.9,6.3)
  const shade=pick(['#35620542','#b7df303b','#5c911331','#b6e34140','#26470718'])
  poly([x-s,y-.35*s,x-.3*s,y-.16*s,x-.6*s,y-1.12*s,x+.04*s,y-.46*s,x+.68*s,y-1.18*s,x+.38*s,y-.4*s,x+1.5*s,y-.72*s,x+.2*s,y+.18*s],shade)
  if(j%3===0)ln(x+s,y+.05*s,x+1.8*s,y-.56*s,'#cfed602d',.8)
 }
 c.restore()
 // Darken the understory between groups of trees, without planting extra rows.
 c.save()
 c.fillStyle=grad(-190,0,w+173,0,['#002016ea','#002c0894','#00230600','#00250900','#00280b7f','#002219e6'])
 c.fillRect(-B,-B,w+2*B,h+2*B)
 c.restore()
 // Shade the edges at the surveyed treeline. Avoid a hard silhouette around
 // the entire hole by blending each section of the margin independently.
 for(const [y,l,r] of map.edges){
  for(const s of [-1,1]){
   const x=s===-1?l:r
   if(w>h)glow(y,x+s*82,222,'#002f05b5');else glow(x+s*82,y,222,'#002f05b5')
  }
 }
}
function pineTrack(){
 // The trail ends at the edge of the roundabout. Paint the junction in a
 // single pass so the two stretches of path meet on the same level.
 const paths=map.paths
 for(const [width,color] of [[31,'#36530355'],[26,'#3534049e'],[23,'#362905'],[20,'#af7e38'],[17,'#e5b569']]){
  for(const path of paths){pineCurve(path,false);brush(width,color)}
 }
 for(const path of map.roads){
  for(let j=0;j<path.length-1;j++){
   const m=path[j],n=path[j+1],dx=n.x-m.x,dy=n.y-m.y,d=hypot(dx,dy)
   if(d<.0001)continue
   for(let k=0;k<d/map.scale*1.02;k++){
    const t=rand(),v=rand()-.5,offset=Math.sign(v)*pow(abs(v)*2,.6)*9
    const x=(m.x-map.box.x+t*dx)/map.scale-offset*dy/d,y=(m.y-map.box.y+t*dy)/map.scale+offset*dx/d
    const s=R(.18,1.18)
    oval(x,y,s,s*.58,pick(['#ffd17e85','#a9602460','#86511a4d','#fff2ad7f']))
   }
  }
 }
 // A small amount of grass breaking the edge, especially by the shaded bend.
 for(const path of map.roads)for(const a of path){
  if(rand()>.2)continue
  const x=(a.x-map.box.x)/map.scale,y=(a.y-map.box.y)/map.scale
  const s=pick([-1,1]),u=R(11,14)
  if(abs(y-1396)<59&&abs(x-440)<60)continue
  pineGrass(x+u*s,y,R(2,4))
 }
}
function pineGrass(x,y,s){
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
function pineSand(pts){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 const x=min(...xs),y=min(...ys),w=max(...xs)-x,h=max(...ys)-y
 pineCurve(pts)
 brush(17,'#438600aa');brush(12,'#265e01');brush(7,'#182d00')
 flood(grad(x,y,x+w*.2,y+h,['#a65e08','#f8b437','#ffdc70','#ffce54']))
 c.save();c.clip()
 const cx=x+w*.54,cy=y+h*.59
 if(!map.pineglass){
  pineCurve(pts);brush(20,'#a4601540');brush(9,'#9d560452')
  c.translate(cx,cy);c.rotate(-.24)
  for(let j=-h;j<=h;j+=9){
   c.beginPath();c.moveTo(-w,j)
   c.bezierCurveTo(-w*.46,j-12,w*.24,j+10,w,j-6)
   brush(1.5,'#fff3af74')
  }
  c.rotate(.24);c.translate(-cx,-cy)
 }else for(let i=0;i<9;i++){
  const factor=1.09-i*.113
  const shape=pts.map(([a,b],n)=>[cx+(a-cx)*factor+sin(i+n)*1.2,cy+(b-cy)*factor+sin(i*.61+n)])
  pineCurve(shape)
  flood(i%2?'#ffd358bd':'#ffea86ad')
  brush(i%2?1.25:1,i%2?'#e8982699':'#fff2a2dc')
 }
 for(let i=0;i<73;i++){
  const a=x+R(0,w),b=y+R(0,h)
  oval(a,b,R(.25,.95),.48,rand()>.52?'#ffeea68f':'#d982163c')
 }
 c.restore()
}
function pineGreens(){
 const pad=map.pads
 pineCut(map.fields,true,false)
 const surface=map.green
 pineCurve(surface)
 brush(13,'#488602c0');brush(6,'#144704');brush(3.3,'#427502')
 // A flat mowing pattern follows the fairway with a slightly lighter cut.
 pineCut([surface],false,true)
 pineCurve(surface)
 brush(2.1,'#427d01')
 for(const trap of map.traps)pineSand(trap)
 for(let i=0;i<pad.length;i++){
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
   const u=map.pineglass?w*.275*side:side*(tapered?34:clamp(w*.192,9,22)),v=map.pineglass?(i===2?1:i===1?22:0):offsets[layoutIndex()][i]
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
function pinePond(){
 const lake=map.lakes[0]
 pineCurve(lake);brush(32,'#325b05ad');brush(23,'#182f04')
 brush(8,'#061f20');flood(grad(400,295,489,845,['#003f7c','#0063ac','#007abb','#0489b9','#006f9d']))
 c.save();c.clip()
 // Interleaved, pointed ripples. The glints follow the course of the inlet.
 for(let i=0;i<730;i++){
  const x=R(392,583),y=R(293,855),r=R(7,31),k=rand()
  c.save();c.translate(x,y);c.rotate(R(-.45,-.18))
  c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.2,-.2*r,r*.48,-.09*r)
  c.lineTo(r,.02*r);c.quadraticCurveTo(.17*r,-.019*r,-r,0)
  flood(k<.5?'#002d7a35':k<.74?'#0389dd64':'#10d8e467')
  c.restore()
 }
 for(let j=0;j<34;j++){
  const y=296+j*17
  let x=376+R(-40,15),v=y
  while(x<600){
   const d=R(26,65),h=R(4,10)
   c.beginPath();c.moveTo(x,v)
   c.bezierCurveTo(x+d*.31,v+h*.23,x+d*.57,v-h*1.2,x+d,v-h)
   c.bezierCurveTo(x+d*.6,v-h*1.25+3,x+d*.43,v+h*.3+2,x,v)
   flood(pick(['#55e6eddd','#16dfeae3','#25c3efdc']))
   c.beginPath();c.moveTo(x+d,v-h);c.quadraticCurveTo(x+d+8,v-h+8,x+d+22,v-h+8)
   c.quadraticCurveTo(x+d+5,v-h+10,x+d,v-h)
   flood('#8df6ffbd')
   x+=d;v-=h
  }
 }
 pineCurve(lake);brush(20,'#0039615a');brush(6,'#073443ac')
 c.restore()
 // Place stones and reeds just above the water line, on the dry side.
 const edge=smoothPath(lake.map(([x,y])=>({x,y})),true)
 let next=0
 for(let j=1;j<edge.length;j++){
  const a=edge[j-1],b=edge[j],d=dist(a,b)
  next-=d
  if(next>0)continue
  const angle=atan2(b.y-a.y,b.x-a.x),r=R(3.8,8.8),x=a.x+sin(angle)*7,y=a.y-cos(angle)*7
  shoreStone(x,y,r,angle+R(-.35,.35))
  if(rand()<.36){
   const h=R(7,17)
   const xx=x+sin(angle)*7,yy=y-cos(angle)*7
   for(let k=-2;k<=2;k++){
    const u=xx+k*1.3,p=u+k*h*.44
    c.beginPath();c.moveTo(u-1.9,yy);c.quadraticCurveTo(u-2,yy-h*.85,p,yy-h+abs(k)*2.8)
    c.quadraticCurveTo(u+2,yy-h*.38,u+1.8,yy);brush(1.7,'#173400');flood(k%2?'#f1ee46':'#9dcd16')
   }
  }
  next=r*1.6
 }
 // Match a handful of moving highlights to the underlying water cells.
 for(let j=0;j<100;j++){
  const p=map.point([R(410,579),R(303,838)])
  if(ground(p.x,p.y)===6)water.push([p.x,p.y,R(0,TAU)])
 }
}
// Crown and trunk silhouettes are vector artwork cached at double size.
// Each placement below is a landmark on the original survey, in pixels.
const pineCrowns=new Map()
function pineNeedles(tint){
 c.lineJoin='round'
 poly([-10,132,-6,92,6,92,10,134,14,139,0,141,-15,138],'#331c0a')
 poly([-6,136,-5,105,1,124,-1,137],'#ab5c1a')
 const colors=tint?['#002213','#013d22','#00623a','#108243','#44af39','#98d836']:['#051e14','#013421','#005530','#108344','#3baa36','#c1e433']
 function branch(x,y,angle,length,w,light){
  const band=light>0?1:0
  c.save();c.translate(x,y);c.rotate(angle);c.scale(w/16,length/44)
  c.beginPath();c.moveTo(-7,-6);c.bezierCurveTo(-9,6,-14,29,0,44)
  c.bezierCurveTo(11,31,11,13,6,-5)
  c.lineTo(0,-12);c.closePath()
  brush(3.3,colors[0]);flood(colors[1+band])
  c.beginPath();c.moveTo(-6,-7);c.bezierCurveTo(-8,10,-10,26,-2,37)
  c.bezierCurveTo(7,19,3,10,3,-6);c.closePath();flood(colors[2+band])
  c.beginPath();c.moveTo(-4,-6);c.quadraticCurveTo(-11,17,-3,29)
  c.quadraticCurveTo(-1,16,3,-4);c.closePath();flood(colors[light>1?5:3+band])
  c.restore()
 }
 for(let j=0;j<4;j++){
  const k=1-j*.115,y=90-j*23,x=R(-2.3,2.3)
  for(let side of [1,-1]){
   branch(x+side*7*k,y-4,-side*.96,50*k,16*k,j>0&&side<0?1:0)
   branch(x+side*6*k,y,-side*.56,50*k,18*k,j>=2&&side===-1?2:side<0?1:0)
  }
  branch(x,y-1,R(-.13,.13),48*k,20*k,j>1?1:0)
 }
 // Single tapered leader with a lit left edge.
 c.beginPath();c.moveTo(-20,35);c.quadraticCurveTo(-9,21,-1,-3)
 c.quadraticCurveTo(8,20,19,36);c.quadraticCurveTo(10,35,4,28)
 c.lineTo(-1,46);c.lineTo(-5,28);c.quadraticCurveTo(-12,34,-20,35)
 brush(3,colors[0]);flood(colors[3])
 poly([-18,33,-7,17,-1,-1,-3,20,-9,27],colors[5])
 poly([-4,19,-1,4,2,26,-1,40],colors[4])
}
function pineLeaves(shrub,tint){
 const leaf=['#032918','#00421c','#095419','#2c7610','#4d9001','#73b405','#a3c905','#c9e10c','#e3f727']
 const trunk='#291d07'
 if(!shrub){
  const parts=[[-18,94,-9,82,-7,69,-27,50,-32,42,-18,46,-6,55,0,54,11,43,28,43,27,49,13,60,6,72,8,83,16,92,8,90,1,94,-3,91,-11,94],
  [-14,91,-6,81,-4,69,-15,56,-26,48,-19,48,-3,59,4,57,16,48,23,48,10,59,3,71,3,83,6,89,-1,85,-5,89,-5,86]]
  const pairs=a=>Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]])
  pineCurve(pairs(parts[0]));brush(3,trunk);flood('#6e330a')
  pineCurve(pairs(parts[1]));flood('#b9610e')
  poly([-11,89,-4,75,-4,69,-1,73,-3,85],'#f8ac23')
  poly([-6,64,-27,48,-15,54,-5,60,-2,66],'#f9a728')
  ln(0,71,0,84,'#75300a',1.35)
 }
 function cluster(x,y,r,t){
  const hue=k=>leaf[clamp(k+t,0,leaf.length-1)]
  const pts=[]
  for(let n=0;n<28;n++){
   const a=n*TAU/28,k=r*((n%2)?.91:1.055)*R(.93,1.09)
   pts.push([x+k*cos(a),y+k*.81*sin(a)])
  }
  pineCurve(pts);brush(r*.205,'#062907');flood(hue(-1))
  for(let j=0;j<3;j++){
   for(let i=0;i<8;i++){
    const a=i*TAU/8+j*.22
    const u=x+r*((.69-.15*j)*cos(a)-.098*j)
    const v=y+r*((.5-.068*j)*sin(a)-.132*j)
    const w=r*R(.24,.41)
    oval(u,v,w,w*.91,hue(j+(sin(a)<-.05?1:0)))
    if(j===2&&sin(a)<.05)oval(u-w*.21,v-w*.41,w*.69,w*.45,hue(j+2))
   }
  }
  oval(x-r*.14,y-r*.22,r*.32,r*.25,hue(3))
  for(let j=0;j<8;j++){
   const a=R(.95,1.98)*PI,d=R(.35,.76)*r
   oval(x+d*cos(a),y+d*sin(a)*.92,r*.118,r*.081,hue(4))
  }
 }
 c.save()
 if(shrub){c.translate(0,6);c.scale(.96,1.15)}
 const light=tint-(shrub?1:0)
 for(let [x,y,r,k] of [[-28,50,18,0],[-4,53,18,0],[18,48,21,0],[34,40,15,0],[-35,35,15,1],[-15,37,19,2],[8,32,21,1],[27,26,16,1],[-26,22,15,3],[-3,17,18,3],[12,11,11,3],[-11,10,12,4]]){
  cluster(x+R(-3,3),y+R(-2,2),r*R(.9,1.11),clamp(k+light,0,4))
 }
 c.restore()
}
function pineCrown(kind,v){
 const key=kind+v
 if(pineCrowns.has(key))return pineCrowns.get(key)
 const old=rand
 rand=rng(1028+v*671+kind.charCodeAt(0))
 const im=make(240,kind==='f'?320:230,()=>{
  c.scale(2,2);c.translate(60,10)
  if(kind==='f')pineNeedles(v%2)
  else pineLeaves(kind==='s',v%3-1)
 })
 pineCrowns.set(key,im);rand=old
 return im
}
function pineTree(p){
 const {kind,x,y,w,v}=p,im=pineCrown(kind,v)
 const k=w/100,base=y+(kind==='f'?66:kind==='s'?30:44)*k
 c.save();c.imageSmoothingEnabled=true
 oval(x+w*.105,base,w*.47,w*.105,'#04310c5e')
 oval(x+w*.06,base-w*.01,w*.24,w*.085,'#00230e77')
 c.translate(x,y-k*(kind==='f'?78:55))
 if(v%2)c.scale(-1,1)
 c.drawImage(im,-60*k,0,120*k,im.height*k*.5)
 c.restore()
}
function pineObstacle(u){
 const kind=u.pic==='ridgePine'?'f':u.r<4?'s':'o'
 const p={x:u.x,y:u.y,w:u.r*(kind==='s'?1.79:2.21),kind,v:3}
 pineTree(p)
}
function pinePlanting(){
 // x, center y, crown diameter. Spacing opens up toward the tee.
 const set=(kind,str)=>str.trim().split(/\s+/).map((s,v)=>{
  let [x,y,w]=s.split(',').map(Number)
  return {x,y,w,v:v%7,kind}
 })
 const sites=groves[layoutIndex()]
 const list=sites?['f','o','s'].flatMap((kind,i)=>sites[i]?set(kind,sites[i]):[]):[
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
 return list
}
function buildPineglass(){
 const old=rand
 rand=rng(112854+layoutIndex()*173)
 water=[];routeDecor.length=0;leafDrift=[]
 const [w,h]=map.size,pad=pineBank,k=1.3
 const layer=pinePlanting()
 field=make(round(k*(w+2*pad)),round(k*(h+2*pad)),()=>{
  c.scale(c.canvas.width/(w+2*pad),c.canvas.height/(h+2*pad))
  c.translate(pad,pad);c.lineJoin='round';c.lineCap='round'
  pineLawn()
  pineTrack()
  pineGreens()
  if(map.pineglass)pinePond()
  else{
   drawWaterways()
   const flowers=groves[layoutIndex()][3]
   if(flowers)for(const xy of flowers.split(' '))meadowFlowers(...xy.split(',').map(Number))
  }
  // The changing shade falls across the rough and sections of the path.
  for(const {x,y,w} of layer)glow(x+w*.16,y+w*.25,w*.83,'#001f0a69')
  for(const p of layer){
   const {x,y,w,kind}=p
   const pos=map.point([x,y+w*(kind==='f'?.63:kind==='s'?.24:.37)])
   if(!outside(pos.x,pos.y)&&ground(pos.x,pos.y)===0&&wildRoad[cellAt(pos.x,pos.y)]>2)
    routeDecor.push({...pos,r:w*map.scale*.13})
   pineTree(p)
  }
  // Feather only the ground beyond the hole into the surrounding turf.
  c.globalCompositeOperation='destination-in'
  for(const axis of [0,1]){
   const d=axis?h:w
   const g=c.createLinearGradient(axis?0:-pad,axis?-pad:0,axis?0:w+pad,axis?h+pad:0)
   for(const [s,a] of [[0,0],[.35,.14],[.68,.61],[1,1]]){
    g.addColorStop(s*pad/(2*pad+d),'rgba(0,0,0,'+a+')')
    g.addColorStop(1-s*pad/(2*pad+d),'rgba(0,0,0,'+a+')')
   }
   c.fillStyle=g;c.fillRect(-pad,-pad,w+2*pad,h+2*pad)
  }
 },field)
 miniField=make(round(field.width/4),round(field.height/4),()=>{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(field,0,0,c.canvas.width,c.canvas.height)
 },miniField)
 rand=old
}
function pineView(im=field){
 const {x,y,w,h}=map.box,pad=map.scale*pineBank
 c.save()
 c.fillStyle=pineRadial(pin.x+26,450,417,[pineShade,'#153d24','#0a251f','#0b1a20'])
 c.fillRect(-4000,-4000,9000,9000)
 c.imageSmoothingEnabled=true
 c.drawImage(im,x-pad,y-pad,w+2*pad,h+2*pad)
 c.restore()
}
function pinePin(){
 c.save();c.translate(pin.x,pin.y)
 const r=clamp(map.scale*1.54,17/sx/43,56/sx/43)
 c.scale(r,r);flag(0,0);c.restore()
}
function pineGuide(st){
 const r=onePutt()
 if(overview||scouting||journey||flight||screen||min(dist(st.goal,pin)-st.radius,dist(P.ball,pin))>r+7)return
 c.save();c.setLineDash([2.8/sx,2.7/sx])
 c.beginPath();c.arc(pin.x,pin.y,r,0,TAU)
 brush(2.45/sx,'#123411c9');brush(1.15/sx,'#fffad9')
 c.restore()
}

let wildRoad=null,leafDrift=[],miniField
function brush(width,tint){c.strokeStyle=tint;c.lineWidth=width;c.stroke()}
function flood(col){c.fillStyle=col;c.fill()}
function surfGlint(x,y,s,col){
 c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x-.2*s,y-s*.16,x+.14*s,y-s*.095)
 c.lineTo(x+.06*s,y);c.lineTo(x+s,y-s*.02);c.lineTo(x-.21*s,y+s*.14);c.lineTo(x-.1*s,y+s*.044);flood(col)
}
function wildWeather(){
 if(overview)return
 for(let [x,y,h,r] of leafDrift){
  const p=screenPos({x:x+5*cos(clock*r+h),y:y+6*sin(clock*r+h)})
  if(p.x<0||p.x>W||p.y<0||p.y>H||sin(clock*1.45+h)<-.26)continue
  dot(p.x,p.y,'#ffe79f',2);dot(p.x+2,p.y-1,'#ffe79f',1)
 }
}

// Surveyed fir, broadleaf, shrub and wildflower positions in image coordinates.
const groves=[
 null,
 ["29,51,70 841,119,115 741,102,87 667,194,110 67,234,85 859,272,104 122,273,85 769,352,95 15,455,66 158,494,98 860,526,85 46,568,98 110,634,93 862,641,93 227,668,100 154,745,108 47,813,115 800,822,110 860,884,108 764,902,85 193,993,98 860,999,83 809,1046,110 124,1088,104 54,1150,115 700,1217,110 858,1268,117 621,1272,95 55,1302,115 134,1310,76 767,1384,117 635,1433,112 542,1432,87 703,1500,85 76,1549,125 567,1558,115 755,1574,91 833,1610,123 137,1619,85 41,1621,60 529,1660,104 794,1677,104 688,1725,123 465,1750,108 105,1768,127 652,1826,136","79,1446,180 702,1121,176 147,1212,154 616,66,148 78,409,146 124,71,141 87,959,141 785,1502,116 813,1753,115 837,397,114 180,896,114 446,37,97","186,1743,92 40,320,91 848,1444,88 641,1553,85 793,32,83 853,756,76 816,1320,72 202,589,58 23,1351,54 601,1483,54 242,20,52 856,19,50 825,957,49","315,53 117,168 616,257 179,353 705,425 286,613 710,881 282,917 228,1104 598,1129 607,1185 522,1241 192,1386 175,1511"],
 ["837,90,76 219,162,91 59,174,108 329,191,77 104,294,110 149,343,85 629,437,117 42,510,100 789,524,115 426,581,129 500,590,91 737,648,134 846,751,132 579,762,123 703,745,74 354,801,65 614,856,119 705,895,119 459,917,98 28,926,87 83,962,93 756,1000,134 865,1000,119 797,1102,104 103,1127,127 641,1142,104 866,1175,104 169,1201,104 258,1252,134 28,1322,108 683,1328,93 329,1361,119 779,1381,100 408,1418,117 69,1427,127 862,1429,127 138,1494,136 874,1544,87 562,1600,134 361,1641,134 201,1702,136 617,1700,134 700,1749,127 318,1748,115 852,1738,83 248,1802,83","188,1368,189 458,1716,185 295,1512,181 82,403,171 595,616,162 69,1601,158 113,70,155 310,85,154 438,1551,154 820,1272,152 823,608,144 824,868,143 118,1271,131 555,1769,131 623,968,129 717,442,124 200,258,123 143,179,119","859,25,64 417,833,56 539,1101,55 373,1465,52 377,621,49","485,28 666,21 402,128 865,155 327,264 250,338 208,417 119,507 384,537 49,602 328,703 652,703 358,844 31,843 471,1015 144,1032 509,1067 234,1138 587,1182 637,1237 387,1329 723,1377 796,1481 282,1645"],
 ["453,61,85 718,93,115 859,145,123 41,144,112 638,132,95 63,260,104 849,283,119 100,343,136 763,342,115 244,428,119 208,541,146 30,530,115 853,553,119 72,635,127 223,699,144 771,742,125 831,840,134 94,902,140 199,935,146 866,979,127 18,968,83 791,1097,129 640,1100,98 38,1134,125 97,1215,127 861,1225,83 671,1336,146 601,1283,95 23,1334,98 837,1362,129 523,1393,123 96,1428,132 743,1440,125 604,1502,115 116,1535,81 686,1554,102 69,1605,140 834,1634,144 540,1637,142 745,1606,76 131,1672,98 18,1665,60 476,1712,117 770,1719,98 321,1744,108 186,1770,119","102,765,196 680,1182,173 104,450,164 670,1667,164 151,1330,162 751,178,155 395,1649,148 549,68,141 115,71,140 108,1023,135 57,1730,131 838,404,112 839,1464,108 841,660,105 773,1536,103 548,1731,101 312,554,99 668,265,96 796,611,93","627,1591,90 739,839,88 233,26,68 312,415,67","465,99 125,165 635,217 591,276 178,346 794,518 734,652 320,684 323,871 694,909 150,1140 243,1192 587,1199 557,1261 205,1439 426,1551 146,1582 261,1744"],
 ["401,88,77 702,149,125 41,145,110 43,263,95 589,298,99 834,338,146 650,342,117 81,470,132 856,542,125 18,517,68 151,736,127 834,770,134 222,738,81 62,815,129 858,920,132 173,1012,129 602,1173,112 77,1238,146 855,1234,146 769,1299,146 548,1340,146 145,1341,125 666,1345,125 719,1448,146 516,1423,70 819,1541,142 581,1610,140 31,1624,104 489,1666,142 714,1694,129 304,1739,144 787,1770,127 416,1771,110","606,1726,195 181,842,181 752,1151,181 611,82,176 743,935,171 734,250,168 73,1706,168 414,1567,166 161,1122,161 818,59,154 67,1038,154 714,1565,147 469,52,136 828,1024,135 106,63,125 53,338,122 49,656,112 43,1391,98","231,26,67","789,163 576,343 730,527 206,652 773,852 564,1106 277,1155 217,1270 513,1244 124,1405 469,1440 441,1474 37,1521 327,1628 197,1741"],
 ["401,83,100 107,129,108 852,120,87 214,177,134 241,282,76 95,315,95 785,339,129 9,347,74 55,383,87 626,392,85 823,431,117 627,522,129 554,495,85 853,557,76 505,572,81 805,648,110 37,665,108 707,668,104 589,725,134 491,718,81 770,758,142 847,812,117 653,848,132 48,844,108 539,845,100 123,858,68 496,933,70 30,971,102 121,983,119 839,1023,140 540,1050,132 660,1043,110 15,1105,76 241,1135,85 446,1166,93 518,1206,123 87,1215,127 715,1254,132 811,1262,123 621,1297,100 202,1315,115 85,1342,102 550,1361,119 159,1426,140 747,1450,127 42,1485,125 593,1501,146 856,1512,123 458,1497,62 238,1488,66 659,1596,146 185,1661,117 538,1689,125 19,1677,93 826,1739,146 231,1738,112 674,1754,119","610,1134,161 110,229,148 761,895,144 779,1595,143 154,50,130 830,1375,129 177,1178,119 327,69,107","705,1503,68 851,1589,56 717,796,52","211,1028 279,1469"],
 ["59,65,95 725,125,119 633,111,91 92,137,98 154,133,81 856,189,123 729,261,102 56,288,117 824,275,81 72,402,108 203,402,81 256,445,119 847,439,110 763,458,93 202,541,98 48,584,110 141,610,132 739,624,91 874,649,104 150,730,125 830,717,95 294,728,81 676,752,87 54,780,112 754,817,125 113,872,119 20,861,76 254,923,102 182,959,132 650,956,117 855,972,134 319,988,74 774,1017,104 706,1076,95 221,1124,125 27,1147,123 755,1184,140 528,1157,93 858,1229,110 128,1254,144 562,1265,112 200,1294,93 663,1314,108 859,1355,108 593,1393,117 87,1412,134 492,1370,68 805,1446,112 192,1474,115 266,1476,77 715,1520,102 491,1532,91 94,1608,142 436,1621,81 867,1653,108 647,1667,100 232,1677,110 148,1694,112 586,1702,110 472,1710,115","732,1728,178 644,1192,155 824,81,144 766,1296,141 680,1398,137 555,54,136 833,525,122 146,47,121 52,933,120 147,342,116 660,821,108","259,1341,76 590,1523,70 521,1437,67 114,245,56 23,1226,54 737,18,47 655,18,46 452,17,44","215,291 280,344 335,437 348,622 318,861 318,1162 300,1544 272,1614"],
 ["39,58,85 256,73,108 679,58,85 1329,60,65 747,84,102 1435,120,100 1557,128,100 524,178,83 115,186,93 254,208,112 1490,216,112 349,279,119 56,279,110 1533,355,108 256,345,77 164,408,117 1479,423,115 1437,542,104 28,601,102 1512,659,127 1469,735,85 27,750,100 1219,835,89 1547,873,132 403,876,117 21,883,108 553,915,112 1390,953,144 1069,909,76 979,992,146 769,957,108 463,1008,129","1133,989,198 547,77,176 127,69,163 307,959,155 896,59,154 417,58,150 65,464,149 1522,528,145 1488,53,137 321,816,120 44,149,100","1213,27,70 993,25,64 1558,963,64","625,28 1101,63 403,120 816,153 491,250 431,310 314,378 30,388 1564,447 90,583 1420,634 1574,652 1162,888 1467,930 898,969 405,957 671,974"],
 ["295,60,87 675,60,87 833,56,83 33,73,102 75,159,100 728,157,85 205,174,93 850,176,83 639,240,91 111,283,98 29,295,102 695,291,87 757,312,100 255,343,83 154,393,93 84,401,93 793,408,100 605,431,77 869,462,83 29,471,85 695,521,123 86,509,76 576,562,85 773,586,115 665,633,95 808,708,104 580,741,102 110,747,104 665,743,93 162,778,76 704,802,104 29,853,146 861,842,102 774,896,102 187,909,98 125,923,83 716,939,85 120,1091,112 683,1100,117 795,1138,136 34,1121,102 184,1122,93 237,1173,104 852,1205,119 703,1222,102 145,1282,87 745,1391,102 184,1431,102 642,1439,76 44,1461,102 837,1494,98 331,1499,66 566,1529,83 270,1568,102 626,1574,100 191,1577,98 805,1613,136 148,1671,117 234,1680,119 699,1722,87 196,1762,115 310,1770,85 801,1793,115 640,1809,112","568,1732,135 71,1585,129 60,1757,127 128,48,124 67,998,121 838,291,111 658,348,111 244,1476,104 45,642,103 43,1662,98 728,691,95 679,1514,95","762,35,91 839,582,81 817,1291,78 628,825,76 358,55,70 403,25,65 635,564,65 757,1049,65 230,1071,62 712,1443,59 712,1645,58 756,464,57 115,1325,57 372,1760,55 836,509,54 601,1428,49",""],
 ["248,52,76 301,56,83 598,73,108 822,75,110 52,81,110 553,142,95 111,179,87 725,269,115 845,321,110 74,422,115 627,457,108 763,566,115 114,602,104 35,723,123 639,726,102 865,742,115 808,883,119 26,979,100 744,1060,112 113,1109,108 657,1123,112 844,1302,115 681,1375,108 71,1386,117 272,1491,108 660,1537,117 196,1608,134 800,1700,125 89,1715,123 294,1747,115","763,457,205 694,148,203 613,1709,202 193,1196,199 707,1227,194 84,862,192 774,1466,192 84,1559,192 751,714,181 690,844,180 329,1613,174 220,1072,173 74,1264,170 657,561,165 815,206,163 477,61,119 819,1157,154 390,1712,153 147,58,149 150,749,138 73,310,103 170,1455,136 828,998,133 43,576,98","752,1326,92 23,1682,54",""],
 ["622,92,129 267,112,125 24,122,98 747,172,115 134,232,115 845,257,125 626,292,110 43,312,117 219,346,83 801,397,127 77,477,112 700,486,117 765,592,132 98,640,119 603,704,110 861,781,132 752,849,127 174,916,112 102,953,129 668,978,132 825,1061,127 158,1146,129 825,1200,125 64,1223,134 230,1378,125 590,1405,115 807,1432,127 80,1521,136 710,1537,136 310,1541,100 614,1622,119 212,1633,127 819,1694,132 90,1730,117","636,604,205 651,1736,198 801,943,179 809,1308,178 810,1583,176 75,1396,172 121,64,166 201,1521,155 636,1168,149 726,1069,148 246,220,144 564,1549,127 136,381,124 641,867,123 353,45,117 527,1717,111 839,147,109 744,1657,108 748,1183,106 46,1077,105 658,175,104 45,759,104 44,218,100","304,1668,89 308,1377,78 33,578,75 116,768,72 785,1116,70 724,648,66 627,1036,66 190,1431,65 574,1671,63 549,1452,62 168,1679,59 542,687,58 569,750,58 24,427,56","466,82 394,140 351,261 328,375 303,645 229,769 290,1159 343,1232"],
 ["351,54,77 46,84,100 267,133,117 814,158,100 148,212,102 56,294,112 852,356,123 729,365,104 180,432,93 795,555,129 653,586,104 43,604,108 867,730,104 642,750,117 56,846,129 569,880,119 746,907,117 837,992,127 30,1122,146 654,1193,117 861,1230,115 63,1241,129 187,1373,104 720,1451,146 842,1469,112 314,1505,129 52,1503,123 243,1581,123 733,1609,123 370,1673,95 805,1711,117 71,1717,123 464,1763,110","253,1772,198 746,705,185 153,71,184 109,1602,184 616,489,182 177,1277,163 235,287,161 672,1748,160 729,1078,154 641,940,149 63,516,145 828,1592,135 706,51,133 57,193,131 512,767,128 366,1586,127 138,372,124 833,1348,123 52,722,120 644,376,117 378,156,116 267,1395,114 572,713,106 841,863,105 296,1673,104 414,38,98","455,1675,90 848,226,88 425,1628,76 694,1661,67 711,963,66 604,798,65 624,1326,65 653,1435,59 782,203,58 697,410,56 24,1334,55 363,1419,68 652,1490,77","529,39 432,104 548,104 399,216 222,376 113,572 122,827 501,869 609,1138 286,1269 410,1476 661,1609"],
 ["456,86,104 638,116,112 45,150,102 513,188,108 479,277,102 858,299,117 651,317,115 68,466,112 641,499,142 811,528,117 33,569,125 740,601,117 63,688,117 826,692,110 661,781,112 895,798,115 46,919,117 829,979,123 8,992,77 865,1059,112 830,1151,108 166,1187,132 266,1262,125 866,1341,123 63,1399,117 420,1463,146 171,1473,123 26,1502,125 898,1545,112 497,1589,123 315,1610,127 54,1652,119 685,1707,142 16,1739,100","90,1277,205 292,1421,205 100,1040,201 803,419,197 536,1714,192 163,1608,182 810,186,179 838,1680,129 615,1609,152 621,594,140 749,785,138 737,50,129 244,1140,122 860,1441,122 357,1241,120 116,83,119 125,895,116 51,1142,116 560,1529,106 251,1549,105 177,37,95","511,1452,92 53,46,90 413,1628,85 409,32,79 582,668,50 466,22,58 466,368,57 218,1077,57 889,929,56 890,218,54 131,256,52 753,1670,47 674,1071,44 792,1380,73","440,199 114,628 184,970"],
 ["485,78,115 738,65,71 172,108,98 552,110,75 50,153,127 836,196,117 485,188,91 138,271,110 655,305,98 43,336,117 222,362,95 798,408,98 115,467,108 846,483,127 267,582,119 66,630,119 819,641,104 32,772,146 417,738,117 802,766,119 841,850,102 83,929,110 217,954,102 359,964,102 826,1043,95 85,1105,117 326,1101,102 858,1250,112 235,1297,129 50,1307,125 13,1381,77 208,1409,100 786,1471,110 43,1514,115 867,1551,117 726,1594,102 355,1625,123 59,1715,127 616,1703,104 221,1732,98 753,1755,91","177,1156,181 145,1014,158 386,841,157 103,1419,152 144,554,145 630,55,144 816,78,143 125,366,140 824,963,135 829,294,132 157,876,127 290,905,124 506,1764,122 51,531,116 699,1684,115 837,1339,113 267,49,111 382,57,111 48,1614,111 45,1198,104 792,1542,101 189,452,100 329,523,99 41,422,93","293,1733,90 128,183,82 36,1018,82 35,868,81 854,560,74 856,359,71 231,665,66 287,669,65 859,1437,64 714,289,60 592,295,60 828,1598,60 261,1096,57 791,1233,51 867,117,46","314,118 746,261 380,493 145,668 702,759 537,921 301,957 20,1108 735,1175 553,1385 115,1521 550,1589"],
 ["376,62,91 811,77,108 416,129,123 75,164,142 291,201,117 36,252,91 181,318,129 96,428,146 385,571,68 81,647,110 42,1070,123 126,1258,110 843,1374,134 216,1461,146 692,1420,91 44,1489,123 819,1571,146 150,1661,146 452,1650,136 807,1705,146 326,1753,129","88,1384,192 132,1551,185 336,1579,182 238,71,161 186,1762,161 525,1773,148 188,192,146 64,54,140 257,1655,139 81,566,130 711,50,129 468,47,122 549,1635,122 575,51,121 51,1721,117 607,1725,112 420,1731,108 726,1526,99","39,1593,90 38,326,88 670,307,87 705,1726,87 338,124,82 587,347,81 35,507,81 34,1291,78 131,103,72 858,26,66 238,270,66 800,268,58 597,1290,57 179,1341,57 749,1752,55","159,129 372,214 161,411 76,718 499,1234 40,1239 654,1349 311,1491 70,1662 548,1687"],
 ["191,69,77 492,68,100 855,72,104 49,148,125 141,232,75 844,253,115 49,368,129 854,424,117 14,432,81 783,627,119 111,685,123 65,855,142 827,893,129 70,1057,129 756,1146,142 34,1148,112 826,1459,129 38,1458,123 546,1544,123 662,1593,146 166,1705,99 659,1733,140","789,1261,205 377,1743,205 800,1007,190 769,1680,190 559,1672,189 85,958,171 745,63,163 741,1505,147 823,522,145 62,240,141 61,1749,100 765,741,132 142,1226,100 780,413,99 125,1132,97 516,1758,97 845,1102,96 845,149,95","852,1575,80 498,1596,80 84,1339,76 164,884,73 53,1525,54 451,1642,60 526,371,44 59,596,59 841,1154,59 505,122,58 268,22,57 175,663,56 66,477,52","689,164 411,243 161,281 157,607 144,1072 873,1192 670,1307 610,1543"],
 ["623,87,127 264,119,129 24,125,100 749,175,117 143,237,119 847,258,125 635,292,112 51,317,119 221,352,88 805,401,129 89,478,117 704,495,125 769,598,142 32,686,146 606,709,117 145,768,129 862,787,136 572,817,129 756,851,134 658,980,136 79,1031,136 826,1065,134 157,1149,134 828,1203,127 67,1226,136 676,1273,140 233,1380,127 810,1436,134 83,1520,134 711,1536,136 310,1542,102 611,1624,123 212,1633,125 822,1696,134 89,1734,123 176,1743,132 784,1818,146","656,1739,205 80,1406,184 122,70,181 809,1314,177 811,1586,173 633,1174,163 204,1521,160 726,1075,147 248,221,146 563,1549,131 141,383,130 530,1718,113 48,224,111 193,481,83 839,144,108 748,1187,106 841,474,105 743,1659,105 660,167,99","304,1666,87 586,949,84 598,1275,84 164,563,80 311,1378,75 610,1031,74 536,691,72 670,27,70 192,1434,70 596,1092,66 36,1575,66 518,583,64 251,22,57 277,1585,57","399,131 353,261 312,377 250,696 339,1220"],
 ["187,69,102 746,69,102 385,109,98 684,121,95 22,139,93 243,168,123 95,234,108 846,254,134 621,224,65 187,267,119 745,316,104 264,341,102 54,407,117 839,494,119 151,549,108 54,746,123 839,768,115 136,827,100 753,905,117 72,963,119 845,1005,123 702,1085,129 134,1168,108 850,1240,117 463,1232,87 643,1291,112 72,1314,115 469,1357,108 629,1408,108 770,1504,132 389,1553,123 50,1558,112 528,1585,117 695,1623,117 289,1643,108 572,1722,123 829,1722,117 210,1795,117 33,1792,104","511,1458,204 421,1674,203 642,1527,173 745,195,165 133,140,164 748,1253,162 816,1146,161 306,1757,153 820,1604,152 684,1731,147 790,398,146 282,70,143 148,448,143 590,1105,105 722,1403,138 60,858,137 59,628,136 333,237,133 63,540,128 135,701,124 120,1768,124 53,1095,122 122,360,113 679,41,106 199,1703,104 842,118,103 845,890,96 42,1431,96","300,1546,92 36,1015,68 286,448,66 770,1696,64 794,1772,64 228,389,62 181,636,62 397,18,47","461,30 527,90 329,157 327,299 755,483 304,590 736,697 213,856 652,1038 135,1071 553,1354 384,1389 110,1501 231,1617 18,1668"]
]

// Draw water from the same closed shoreline and open, tapered strokes as buildLand.
function drawWaterways(){
 for(const lake of map.lakes){
  const xs=lake.map(p=>p[0]),ys=lake.map(p=>p[1])
  const x0=min(...xs)-15,x1=max(...xs)+15,y0=min(...ys)-15,y1=max(...ys)+15
  pineCurve(lake);brush(17,'#285600ab');brush(10,'#112e01');brush(6,'#052c34')
  flood(grad(x0,y0,x1,y1,['#004479','#007db5','#019dd0','#006eaa','#004377']))
  c.save();c.clip()
  pineCurve(lake);brush(24,'#002c5950');brush(10,'#00335999')
  for(let row=y0;row<y1;row+=R(16,30)){
   for(let x=x0+R(-40,36);x<x1;x+=R(58,137)){
    const y=row+R(-9,9),r=R(18,57)
    c.save();c.translate(x,y);c.rotate(R(-.23,.025))
    c.beginPath();c.moveTo(-r,0)
    c.bezierCurveTo(-r*.26,1,-r*.35,-8,r*.21,-4)
    c.quadraticCurveTo(r*.6,-1,r,0);c.quadraticCurveTo(r*.3,2,r*.14,0)
    c.quadraticCurveTo(-r*.12,-3,-r*.41,.6);c.lineTo(-r,0)
    flood(pick(['#74efff9a','#52d5f6d1','#45c1f69a','#074f957d']))
    if(rand()<.46)surfGlint(r*.47,4,r*.49,'#7bf8fca0')
    c.restore()
    const v=map.point([x,y])
    if(ground(v.x,v.y)===6&&rand()<.18)water.push([v.x,v.y,R(0,TAU)])
   }
  }
  c.restore()
 }
 for(const line of map.streams){
  const flow=smoothPath(line.map(([x,y,r])=>({x,y,r})))
  for(const [w,color] of [[6,'#284d01bd'],[3,'#0b3017'],[0,'#005780'],[-1.9,'#0087b9']]){
   for(let j=1;j<flow.length;j++){
    const a=flow[j-1],b=flow[j]
    ln(a.x,a.y,b.x,b.y,color,max(.6,a.r+b.r+2*w))
   }
  }
  for(let j=1;j+4<flow.length;j+=5){
   const a=flow[j],b=flow[j+4],d=dist(a,b)||1
   const dx=(b.y-a.y)/d,dy=(a.x-b.x)/d,r=a.r*.45
   ln(a.x+dx*r,a.y+dy*r,b.x+dx*r,b.y+dy*r,'#45dffcbe',max(1,a.r*.22))
   if(rand()<.31)surfGlint(a.x-dx*r,a.y-dy*r,a.r*.75,'#5fe7fc')
  }
 }
 for(const [x,y,w,h,angle] of map.bridges||[]){
  c.save();c.translate(x,y);c.rotate(angle*PI/180)
  rect(-w/2-2,-h/2-2,w+4,h+4,'#351909')
  for(let j=0;j<6;j++){
   const v=(j/6-.5)*h
   rect(-w/2,v,w,h/6-1,j%2?'#bd6920':'#e79731')
   rect(-w/2,v,w,1.7,'#ffd77c')
  }
  for(let side of [-1,1]){
   const tx=side*(w/2-2)
   rect(tx-2,-h/2,4,h,'#774014')
   for(let sy of [-1,1]){oval(tx,sy*h*.46,4,4,'#422407');oval(tx-.7,sy*h*.46-1,2.4,2,'#ffd05f')}
  }
  c.restore()
 }
}
function meadowFlowers(x,y){
 c.save();c.translate(x,y)
 for(let i=0;i<7;i++){
  const a=i*TAU/7
  oval(10*cos(a),10*sin(a)+3,8,6,'#103a0a')
  oval(11*cos(a),10*sin(a),6,4,'#528e06')
 }
 for(let [u,v] of [[-10,5],[9,4],[-3,-8],[1,3]]){
  for(let j=0;j<5;j++)oval(u+3.8*cos(j*TAU/5),v+3.8*sin(j*TAU/5),3.4,3.4,j<3?'#df5419':'#ff8e1f')
  oval(u,v,2.6,2.6,'#ffe471')
 }
 c.restore()
}

// Practice is an isolated round. Its cards, gold and results do not write
// to the tournament slot, even if the window is reloaded on a practice tee.
let parkedRound=null
function tryHole(i){
 if(!holes[i])return
 if(titleOpen){parkedRound=titleSave}else if(!S.practice){
 checkpoint()
 parkedRound=read('run',null)||clone({S,screen:'',courseTime,choices,undo})
 }
 const golfer=titleOpen?pickHeroes[0]:heroId()
 travelTo(i,()=>newGame(0,0,true,i,[golfer,1]),'',i%9)
}
function practiceExitName(){return parkedRound?'Return to saved round':'Title screen'}
function leavePractice(){
 let old=parkedRound||read('run',null)
 parkedRound=null
 if(old)resumeTravel(old);else showTitle()
}
// Keep the whole layout visible. The shaded margins continue the same course
// behind the portrait maps without distorting the tee or pin position.
function courseWindow(i,x,y,w,h,fill=false){
 const im=assets[landscapeId(i)]
 if(!im)return
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.imageSmoothingEnabled=true
 const cover=max(w/im.width,h/im.height),scale=min(w/im.width,h/im.height)
 c.drawImage(im,x+(w-im.width*cover)/2,y+(h-im.height*cover)/2,im.width*cover,im.height*cover)
 if(!fill){
  rect(x,y,w,h,'#051b1fd1')
  c.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale)
 }
 c.restore()
}
function nineTabs(x,y,w){
 const step=w+10
 for(let i=0;i<2;i++)btn(x-step+5+i*step,y,w,37,courses[i],()=>page=i,page===i,17)
}
function practiceKey(k){
 if(k==='arrowright')page=1
 if(k==='arrowleft')page=0
 if(/^[1-9]$/.test(k))tryHole(page*9+Number(k)-1)
}
function wildAtlas(panel){
 const m=W/2,y=panel(1300,815,'Practice holes'),columns=5
 paperHeading('CHOOSE A COURSE',m-568,y+125,23,350)
 txt('Par '+roundPar(page)+'    •    '+roundYards(page).toLocaleString('en-US')+' yd',m+568,y+124,19,bookTeal,'right')
 nineTabs(m,y+104,172)
 rule(m-568,y+153,1136)
 const step=1158/columns,w=step-12
 let focused
 const nine=holeOrder.slice(page*9,page*9+9)
 for(let [pos,i] of nine.entries()){
  const hole=holes[i],row=floor(pos/columns),count=min(columns,nine.length-row*columns)
  const x=m+(pos%columns-count/2)*step+6,v=y+169+row*259
  const hot=zone(x,v,w,246,()=>tryHole(i))
  if(hot)focused=hole
  paperTray(x,v,w,246,hot,false)
  courseWindow(i,x+6,v+6,w-12,170)
  box(x+10,v+10,41,30,'#132037ed',4)
  txt(numberLabel(i),x+30,v+25,17,'#ffda84')
  txt(hole.name,x+w/2,v+199,hole.name.length>15?16:hole.name.length>12?18:20,hot?gold:pale,'center',1)
  txt('Par '+hole.par+'    •    '+hole.distance+' yd',x+w/2,v+227,16,fog)
 }
 txt(focused?.hint||'Choose a hole to practice with your golfer.',m,y+710,18,cream)
 txt('← and → switch courses. Click a hole or use 1–9 on this page. Practice keeps your round safe.',m,y+745,16,fog)
}

function practiceDone(panel){
 let y=panel(640,531,'Practice complete',false),m=W/2
 txt(course[0]+'    •    Par '+par,m,y+124,22,gold,'center',1)
 txt(P.holed?result(P.strokes-par):'Picked up',m,y+198,45,pale,'center',1)
 txt(P.strokes+' strokes    •    '+signed(P.score)+'    •    '+P.autoPuts+' automatic putt'+(P.autoPuts==1?'':'s'),m,y+254,18,fog)
 btn(m-255,y+305,245,64,'Play again',()=>tryHole(layoutIndex()))
 btn(m+10,y+305,245,64,'Choose a hole',()=>openMenu('atlas'),true)
 btn(m-255,y+386,510,61,practiceExitName(),leavePractice)
 txt('Practice results stay out of your tournament.',m,y+481,16,fog)
}
let keyPulse=null

// Each row is one heading. The Wizard swing sheet runs down the columns.
const spriteRects=[
[[38,8,145,214],[266,8,140,213],[483,8,141,214],[707,8,144,209],[33,232,143,208],[267,232,132,209],[479,233,139,208],[707,232,135,209],[38,451,139,212],[268,453,131,210],[485,454,135,207],[711,453,132,207],[32,675,144,209],[263,675,144,211],[480,676,144,209],[705,676,141,210],[39,894,143,210],[261,896,143,209],[480,894,147,212],[708,896,142,198],[37,1115,143,212],[262,1115,141,212],[478,1115,148,214],[706,1115,145,214],[40,1339,132,213],[263,1339,132,212],[483,1339,133,211],[708,1339,132,209],[41,1562,134,208],[262,1564,135,206],[483,1565,142,201],[709,1564,144,206]],
[[54,13,113,202],[206,13,152,187],[413,2,125,198],[618,15,126,190],[817,13,142,187],[54,224,109,190],[196,224,165,178],[410,209,127,194],[600,226,152,178],[817,221,134,183],[26,421,142,186],[195,424,165,183],[407,412,127,196],[578,428,171,180],[826,424,133,183],[18,626,148,185],[210,626,147,185],[412,618,122,193],[587,632,149,180],[815,627,157,182],[54,821,114,186],[223,824,147,179],[414,821,137,181],[594,829,157,175],[819,829,157,176],[47,1014,133,181],[233,1020,140,174],[415,1021,141,174],[614,1020,136,173],[815,1017,150,181],[46,1205,137,179],[235,1208,137,177],[418,1204,137,181],[614,1212,151,175],[806,1207,140,180],[40,1400,134,182],[235,1400,138,183],[412,1395,127,187],[613,1405,120,178],[807,1404,142,179]],
[[23,16,175,201],[225,15,158,201],[419,18,153,198],[605,17,162,198],[798,16,183,199],[13,224,171,196],[212,223,161,197],[403,226,159,194],[589,229,168,191],[784,228,174,193],[18,428,165,188],[214,428,164,189],[405,429,161,188],[597,431,167,185],[800,431,161,186],[14,625,179,177],[218,625,166,177],[406,630,170,173],[594,627,176,172],[790,629,191,171],[15,812,196,178],[230,812,164,178],[412,814,172,176],[598,812,178,176],[792,815,193,176],[31,999,180,176],[239,999,156,163],[420,1003,167,170],[602,1002,180,174],[800,1003,180,173],[37,1189,154,183],[231,1187,150,187],[422,1188,155,186],[611,1190,164,183],[810,1189,165,187],[39,1390,156,180],[238,1388,148,179],[427,1390,150,181],[613,1391,168,180],[807,1390,176,180]],
[[35,22,149,182],[232,27,142,175],[416,15,149,188],[597,25,168,180],[800,23,162,183],[35,225,137,186],[226,235,140,176],[415,207,148,194],[599,234,151,184],[805,237,150,181],[44,426,128,190],[221,436,143,179],[417,407,142,195],[601,436,153,186],[810,436,144,183],[41,625,127,185],[218,633,142,176],[414,602,140,198],[588,640,164,173],[817,631,138,184],[32,824,152,171],[221,828,150,165],[414,800,155,191],[598,829,168,169],[804,827,160,169],[31,1010,147,184],[231,1021,140,168],[410,994,133,190],[597,1026,162,166],[804,1019,150,177],[34,1203,129,183],[227,1208,139,175],[409,1187,140,178],[603,1207,150,185],[808,1206,143,187],[30,1398,148,180],[223,1409,143,164],[417,1388,139,176],[604,1409,157,170],[808,1409,152,170]],
[[33,15,158,206],[257,15,153,206],[476,15,151,205],[698,15,156,206],[30,236,162,208],[257,236,148,208],[464,236,166,208],[699,236,146,208],[29,455,146,208],[254,455,138,209],[465,455,163,208],[711,455,128,209],[32,676,151,207],[261,675,138,208],[468,676,166,207],[698,675,151,208],[30,900,163,208],[255,900,157,208],[472,900,159,208],[697,900,160,208],[36,1119,157,209],[258,1118,153,209],[471,1119,162,208],[696,1119,162,208],[32,1341,140,209],[265,1341,133,211],[465,1341,152,203],[706,1341,138,211],[30,1563,161,206],[255,1563,144,207],[474,1563,150,206],[696,1563,164,207]],
[[48,27,118,183],[208,26,153,169],[421,4,136,191],[625,26,127,178],[822,11,134,184],[36,223,122,175],[200,222,156,174],[412,202,134,194],[597,223,147,173],[813,211,131,187],[22,416,126,176],[197,418,151,175],[415,407,126,187],[589,420,151,173],[810,418,139,176],[24,611,135,177],[203,612,151,178],[420,606,127,183],[596,614,147,175],[809,612,138,177],[45,811,117,175],[208,812,152,170],[423,801,131,180],[607,811,145,173],[809,806,143,175],[41,1006,121,175],[202,1006,151,174],[424,999,130,180],[595,1006,147,174],[804,998,145,182],[35,1202,117,176],[202,1202,149,174],[423,1200,131,179],[603,1203,137,173],[805,1200,149,179],[38,1402,113,175],[208,1403,150,166],[423,1389,130,180],[604,1403,144,169],[806,1405,146,165]],
[[34,17,154,198],[210,22,148,194],[378,32,141,184],[542,31,146,185],[706,21,150,195],[29,237,149,203],[209,241,142,199],[377,253,136,186],[534,252,148,187],[712,242,143,198],[49,458,115,202],[219,459,115,201],[373,474,130,186],[529,471,140,188],[724,461,119,199],[34,677,139,197],[213,678,136,199],[381,692,130,186],[542,689,142,189],[725,677,127,201],[31,900,153,196],[210,903,147,195],[377,914,144,185],[542,911,147,188],[710,903,149,194],[35,1119,141,207],[209,1124,138,202],[375,1141,139,186],[540,1141,143,186],[714,1123,136,203],[40,1348,118,199],[211,1350,115,198],[382,1366,124,181],[546,1361,130,187],[717,1350,117,198],[35,1569,143,195],[215,1570,129,195],[384,1586,133,176],[546,1582,131,183],[713,1570,144,193]],
[[35,23,148,177],[230,25,145,177],[410,23,168,179],[604,11,160,191],[811,23,149,179],[39,223,134,176],[229,226,139,174],[407,220,159,178],[603,211,158,189],[816,224,137,176],[55,418,105,177],[235,424,124,171],[411,417,142,177],[609,408,148,187],[835,418,114,177],[48,615,111,177],[231,620,125,171],[407,611,148,180],[609,600,143,191],[832,615,114,177],[34,807,148,181],[226,810,154,179],[408,810,172,178],[606,797,157,192],[812,808,147,182],[32,1006,136,179],[223,1009,144,176],[404,1000,158,185],[603,989,157,196],[811,1006,138,179],[39,1203,108,178],[228,1207,126,174],[414,1194,129,185],[614,1187,136,193],[815,1204,115,178],[32,1397,139,176],[229,1402,137,169],[412,1395,161,178],[604,1385,159,189],[812,1398,145,175]],
[[49,10,124,212],[271,10,123,212],[493,10,124,212],[718,10,121,212],[40,231,127,211],[264,230,126,211],[482,230,138,212],[715,231,132,211],[31,450,138,213],[257,452,149,210],[487,452,143,212],[711,452,145,213],[40,674,126,209],[263,674,138,209],[484,674,135,210],[708,674,138,210],[41,892,129,214],[268,892,125,213],[489,892,125,213],[715,892,125,211],[43,1115,130,212],[265,1115,132,212],[491,1115,128,212],[711,1115,132,212],[40,1336,124,212],[259,1336,131,209],[477,1336,134,206],[703,1336,133,208],[42,1557,124,209],[268,1557,125,209],[481,1557,133,209],[710,1558,125,208]],
[[75,3,114,203],[47,209,142,191],[42,407,147,193],[72,607,117,189],[56,800,133,191],[252,7,130,190],[238,208,144,193],[230,410,152,192],[243,609,139,186],[246,801,136,191],[439,6,136,193],[437,213,136,191],[412,414,160,190],[428,612,148,186],[445,804,129,188],[624,7,142,192],[633,212,133,192],[605,413,161,190],[623,612,143,186],[633,807,133,185],[840,5,122,193],[824,208,138,195],[801,409,161,194],[835,606,128,191],[824,801,138,191],[1012,8,145,193],[1019,214,139,192],[1000,414,157,193],[1007,615,150,185],[1010,807,147,185],[1209,6,149,192],[1211,211,147,191],[1203,413,155,191],[1199,609,159,189],[1206,806,152,186],[1412,6,130,198],[1411,211,136,187],[1398,409,144,189],[1406,609,136,186],[1396,802,146,188]],
[[43,8,125,213],[208,11,167,210],[410,1,164,217],[608,20,170,200],[819,8,140,213],[33,229,131,197],[194,228,180,198],[403,226,161,200],[594,247,180,178],[815,229,139,197],[25,426,136,186],[187,426,168,167],[377,426,178,198],[579,425,191,192],[818,426,144,191],[40,612,117,173],[193,593,172,204],[387,624,180,199],[580,617,195,205],[813,617,143,206],[36,785,127,236],[203,797,165,184],[406,823,149,198],[594,822,174,199],[815,823,142,198],[31,1021,137,198],[206,981,162,238],[393,1021,168,198],[587,1021,177,198],[804,1021,155,198],[30,1219,134,198],[197,1219,166,198],[378,1219,191,198],[593,1219,178,197],[810,1219,154,198],[33,1417,132,168],[198,1417,174,165],[397,1417,173,168],[604,1416,174,169],[816,1417,143,166]],
[[40,10,125,190],[232,11,136,189],[424,11,153,187],[622,10,154,188],[834,11,126,189],[30,211,133,190],[223,211,142,190],[417,210,156,192],[615,210,158,192],[824,211,134,190],[30,409,135,189],[215,409,146,187],[414,409,152,187],[614,410,155,188],[823,409,139,189],[28,610,133,183],[215,609,140,184],[414,609,155,183],[614,612,161,181],[822,609,136,183],[32,804,142,188],[228,804,144,188],[414,803,163,189],[615,804,161,188],[826,804,137,188],[29,1004,134,186],[229,1003,144,187],[416,1005,156,184],[615,1008,152,182],[822,1003,137,187],[30,1200,131,186],[225,1200,153,186],[418,1200,156,184],[618,1201,155,180],[824,1200,134,186],[30,1395,126,185],[225,1395,145,185],[415,1395,158,184],[613,1395,162,183],[823,1395,133,185]],
[[38,12,141,214],[264,12,136,214],[489,12,136,214],[711,12,135,214],[41,238,138,207],[276,238,128,205],[485,238,142,207],[721,238,129,207],[33,455,140,208],[259,455,141,204],[481,456,145,207],[703,455,142,208],[38,676,135,202],[261,676,137,208],[484,676,139,206],[706,676,136,208],[42,896,130,212],[272,896,126,212],[487,896,131,212],[717,896,128,211],[37,1115,124,213],[257,1115,131,212],[480,1115,131,213],[704,1115,126,213],[35,1339,130,208],[259,1339,127,212],[481,1339,131,212],[697,1339,141,212],[31,1562,122,209],[252,1562,132,209],[477,1562,130,209],[697,1562,133,209]],
[[65,19,101,185],[223,19,134,170],[432,2,108,187],[624,19,101,179],[820,19,125,171],[66,222,98,178],[216,223,141,168],[422,205,110,185],[601,224,132,169],[820,215,114,175],[40,422,124,172],[212,423,138,171],[422,411,111,183],[591,425,136,169],[814,424,120,170],[34,619,126,170],[217,621,129,170],[416,610,120,181],[596,626,130,166],[805,623,143,168],[48,813,107,178],[225,815,143,169],[424,810,133,174],[598,816,135,169],[817,816,134,172],[48,1011,127,171],[233,1016,134,166],[420,1012,134,170],[607,1016,123,166],[808,1017,143,170],[42,1210,130,168],[232,1213,141,166],[417,1207,130,171],[615,1214,141,166],[803,1213,119,170],[41,1402,126,176],[229,1406,144,170],[407,1402,131,174],[610,1408,122,173],[811,1409,130,170]],
[[88,9,104,169],[288,9,118,168],[491,9,123,169],[687,8,149,170],[915,9,94,168],[84,187,105,168],[293,189,110,166],[493,188,124,167],[685,185,142,170],[923,187,101,168],[79,363,111,169],[292,364,109,168],[492,367,125,165],[688,362,126,170],[921,365,109,167],[87,537,103,168],[294,538,113,165],[492,539,124,166],[687,539,131,166],[924,538,104,166],[91,712,102,170],[291,712,116,169],[491,713,122,170],[689,713,145,169],[920,712,96,170],[84,889,103,171],[291,890,106,169],[490,890,114,170],[692,889,143,170],[922,890,93,170],[72,1066,102,172],[281,1066,105,172],[486,1065,111,173],[691,1065,131,174],[915,1066,96,173],[72,1244,104,169],[280,1245,112,166],[480,1244,128,169],[686,1243,141,171],[915,1243,96,171]],
[[48,23,124,187],[244,32,128,164],[430,11,132,192],[617,24,131,183],[818,23,128,189],[59,230,113,182],[246,240,125,162],[427,214,128,187],[614,236,132,179],[821,232,127,183],[52,431,116,178],[247,440,121,166],[419,414,137,187],[612,437,133,180],[825,434,120,176],[55,629,117,170],[248,640,118,162],[420,613,134,184],[612,639,132,170],[826,632,119,175],[43,821,116,178],[241,836,122,155],[426,808,124,186],[615,832,130,169],[824,825,120,176],[38,1017,117,172],[235,1037,117,151],[418,1006,122,179],[614,1033,130,159],[816,1021,120,171],[39,1204,109,182],[230,1224,113,161],[414,1201,117,161],[613,1214,127,172],[814,1208,111,180],[37,1399,111,177],[232,1418,119,151],[414,1390,128,175],[611,1410,127,165],[813,1402,120,176]],
[[34,3,150,220],[259,3,147,221],[484,3,143,219],[704,2,145,221],[30,231,153,212],[254,231,150,212],[477,231,144,212],[697,231,153,212],[35,451,135,216],[256,451,133,216],[479,451,128,215],[701,452,127,215],[41,677,130,206],[256,677,136,206],[474,677,137,204],[694,677,141,207],[32,891,153,213],[258,890,150,214],[481,891,148,214],[700,890,154,215],[29,1115,147,214],[250,1115,149,215],[471,1116,145,211],[693,1116,151,211],[30,1338,137,213],[259,1338,132,212],[481,1338,127,210],[704,1338,134,214],[38,1561,124,210],[256,1561,129,210],[478,1561,132,210],[699,1560,141,211]],
[[65,24,110,193],[227,24,136,178],[423,8,124,191],[621,24,108,183],[815,24,126,175],[60,235,102,186],[218,234,141,177],[416,217,124,191],[596,236,128,177],[809,226,118,182],[43,441,131,176],[209,441,148,175],[419,426,176,191],[595,442,130,175],[806,440,127,177],[38,638,130,175],[216,638,142,174],[412,632,136,181],[588,642,141,172],[798,639,145,174],[48,828,108,173],[225,829,145,168],[422,828,142,168],[583,829,143,168],[806,829,143,171],[49,1019,130,169],[231,1023,136,163],[412,1017,140,171],[595,1021,128,167],[795,1020,154,170],[44,1213,122,177],[232,1217,144,171],[414,1210,133,176],[603,1215,151,173],[803,1216,121,172],[48,1412,118,171],[233,1412,141,169],[416,1407,126,174],[602,1412,133,173],[807,1411,130,170]],
[[80,4,129,172],[290,3,123,173],[491,3,123,174],[682,4,146,173],[906,4,109,172],[78,185,120,167],[288,182,120,169],[492,183,120,168],[675,179,145,174],[902,181,106,172],[82,356,101,170],[294,355,98,175],[481,356,115,174],[671,357,140,174],[901,356,102,175],[84,535,111,168],[289,536,116,170],[476,536,132,165],[671,536,147,169],[898,536,109,170],[80,709,128,167],[287,709,128,166],[494,708,121,172],[679,710,153,166],[906,709,112,168],[80,886,112,166],[293,886,121,166],[491,886,120,166],[683,883,147,172],[909,886,109,169],[86,1058,99,171],[292,1059,107,173],[494,1060,105,168],[683,1058,146,173],[912,1058,100,173],[75,1237,103,171],[286,1236,114,172],[486,1237,121,171],[679,1236,143,172],[906,1236,107,173]],
[[48,29,130,189],[244,37,131,165],[429,18,127,189],[606,31,147,179],[809,28,138,187],[45,237,127,181],[247,250,120,160],[424,225,126,185],[605,242,140,175],[812,235,125,183],[59,438,103,182],[249,451,106,169],[422,422,112,191],[609,445,114,178],[826,436,92,189],[52,641,111,181],[244,656,117,167],[425,628,106,187],[608,652,129,171],[820,641,104,182],[46,836,125,173],[238,839,134,162],[421,831,127,174],[599,823,155,183],[808,836,137,174],[47,1020,112,176],[234,1035,122,155],[415,1015,130,175],[601,1037,146,157],[808,1022,124,172],[48,1208,107,179],[241,1217,112,169],[420,1203,113,179],[609,1217,139,172],[820,1210,96,178],[55,1399,104,178],[241,1417,120,155],[423,1397,127,173],[607,1410,146,166],[806,1401,129,175]],
[[30,15,159,201],[251,15,159,196],[475,15,159,202],[696,15,161,187],[25,238,165,197],[249,238,165,190],[483,238,150,194],[708,238,148,197],[24,460,167,195],[245,460,162,184],[468,460,162,194],[690,462,167,186],[35,682,154,191],[255,682,150,197],[479,683,146,193],[700,682,148,195],[39,899,141,200],[261,899,140,193],[483,899,143,199],[707,899,138,193],[36,1122,143,198],[258,1121,144,197],[482,1119,143,200],[702,1118,144,200],[32,1345,153,194],[254,1345,152,199],[476,1345,153,203],[698,1343,153,199],[24,1570,151,191],[247,1570,147,188],[469,1570,147,188],[691,1570,153,190]],
[[48,17,125,187],[219,17,149,176],[426,6,127,175],[625,17,127,183],[828,17,134,166],[48,221,124,180],[211,220,158,169],[428,201,125,183],[606,223,140,173],[815,220,131,164],[30,416,144,179],[203,418,164,168],[417,409,131,178],[587,423,157,169],[809,419,155,171],[30,610,149,175],[211,612,156,174],[411,605,142,181],[588,617,154,169],[801,616,152,169],[39,809,123,179],[219,808,164,166],[421,808,147,173],[602,811,141,168],[812,811,148,176],[30,1000,147,186],[223,1002,159,171],[408,1006,166,173],[597,1005,166,169],[801,1008,162,175],[29,1201,143,177],[220,1200,163,170],[411,1199,140,176],[602,1203,159,168],[793,1205,145,168],[31,1398,141,181],[222,1405,156,157],[403,1404,149,163],[598,1408,144,171],[797,1405,153,166]],
[[30,15,159,201],[251,15,159,196],[475,15,159,202],[696,15,161,187],[25,238,165,197],[249,238,165,190],[483,238,150,194],[708,238,148,197],[24,460,167,195],[245,460,162,184],[468,460,162,194],[690,462,167,186],[35,682,154,191],[255,682,150,197],[479,683,146,193],[700,682,148,195],[39,899,141,200],[261,899,140,193],[483,899,143,199],[707,899,138,193],[36,1122,143,198],[258,1121,144,197],[482,1119,143,200],[702,1118,144,200],[32,1345,153,194],[254,1345,152,199],[476,1345,153,203],[698,1343,153,199],[24,1570,151,191],[247,1570,147,188],[469,1570,147,188],[691,1570,153,190]],
[[39,22,153,183],[246,35,150,155],[425,20,147,181],[600,35,146,161],[797,22,152,180],[44,225,142,173],[246,239,143,152],[417,211,145,186],[595,231,145,166],[806,224,140,173],[35,418,152,168],[242,438,141,153],[414,406,149,188],[591,430,151,167],[802,420,149,173],[35,611,148,170],[238,633,140,154],[415,603,142,187],[599,627,137,167],[804,616,145,173],[42,804,138,177],[241,816,134,161],[416,797,139,180],[598,812,140,169],[800,804,144,177],[40,1002,131,155],[237,1006,135,150],[422,992,137,171],[607,1000,135,165],[801,998,140,166],[41,1188,140,164],[238,1192,146,167],[421,1178,139,178],[606,1189,151,172],[799,1188,148,173],[40,1395,146,169],[236,1407,145,152],[418,1387,145,160],[597,1399,153,157],[797,1396,150,166]]]
const clubPivot=[
[[56,201],[88,186],[69,197],[67,181],[70,186],[55,189],[94,171],[68,190],[90,174],[70,182],[83,185],[100,182],[71,195],[102,178],[57,182],[87,184],[88,184],[66,192],[88,179],[65,181],[57,185],[74,178],[66,180],[91,174],[60,175],[60,180],[66,173],[62,173],[73,172],[63,180],[56,174],[54,175],[44,179],[71,174],[73,179],[55,178],[47,181],[44,185],[66,176],[71,177]],
[[58,182],[93,167],[78,189],[69,167],[60,182],[67,171],[91,173],[81,193],[86,172],[60,186],[72,174],[88,173],[76,186],[88,171],[67,175],[76,175],[90,174],[75,181],[85,173],[73,175],[59,166],[87,165],[71,178],[81,168],[82,173],[55,173],[84,172],[64,178],[85,172],[81,180],[54,174],[80,172],[62,177],[79,171],[79,177],[48,163],[85,164],[58,178],[85,164],[79,163]],
[[49,186],[74,184],[80,185],[51,177],[72,184],[77,186],[83,189],[92,186],[81,181],[79,188],[84,192],[78,187],[105,189],[89,185],[78,184],[88,191],[78,188],[105,189],[87,185],[85,183],[50,185],[65,188],[87,184],[55,180],[66,183],[53,185],[45,185],[57,183],[52,174],[45,180],[55,185],[49,185],[53,183],[59,180],[52,182],[55,185],[55,183],[70,184],[52,180],[75,180]],
[[51,168],[82,168],[60,185],[53,167],[56,169],[49,164],[84,164],[65,181],[83,162],[57,171],[73,167],[83,168],[58,181],[85,166],[66,168],[76,167],[80,168],[62,179],[78,163],[72,166],[53,168],[63,166],[57,171],[79,165],[52,168],[52,168],[55,164],[46,166],[66,163],[52,166],[49,165],[45,163],[39,168],[59,164],[60,167],[52,171],[47,166],[44,171],[58,166],[61,168]],
[[53,172],[80,172],[69,188],[56,171],[54,172],[54,170],[88,171],[70,188],[78,169],[57,180],[78,174],[93,174],[63,188],[79,174],[66,176],[78,173],[89,173],[64,180],[86,170],[75,173],[55,166],[65,165],[54,166],[82,165],[58,168],[48,165],[52,160],[50,168],[64,163],[58,167],[47,171],[46,167],[44,173],[55,171],[55,171],[47,165],[46,167],[40,172],[60,167],[53,168]],
[[62,160],[83,157],[67,170],[61,161],[60,161],[64,161],[91,162],[65,181],[85,159],[71,162],[79,164],[94,163],[66,173],[91,165],[76,166],[82,169],[87,172],[72,179],[87,167],[82,167],[61,177],[71,164],[58,168],[82,166],[58,171],[63,168],[58,169],[56,171],[74,167],[60,173],[62,165],[59,168],[45,174],[72,163],[69,163],[68,158],[63,152],[52,161],[74,155],[70,161]]]
const poseClips={}

function rowTiles(prefix,first,id,x,top,end){
 for(let j=1;j<x.length;j++)tiles[prefix+(first+j-1)]=[id,x[j-1],top,x[j]-x[j-1],end-top]
}
function gridTiles(prefix,id,cols,rows,width=1774){
 let x=Array.from({length:cols+1},(_,i)=>round(width*i/cols))
 rows.forEach(([top,end],i)=>rowTiles(prefix,i*cols,id,x,top,end))
}
const golfers=[
 ['Dwarf','+15% distance','A short backswing with a long reach.','#ffc178'],
 ['Giant','−15% spread','A gentle grip keeps the ball on line.','#b6ee80'],
 ['Wizard','+1 Focus on the tee','Begin each hole with one extra Focus.','#d7adff'],
 ['Elric Sixhand','+1 card each shot','This elven tactician draws six cards each shot.','#72edba'],
 ['Grum Oakbreaker','+1 Topple on the tee','This orc can smash through the first tree on every drive.','#ff9257'],
 ['Prince Hopper','+1 Hop on water','The frog prince gets one extra bounce off water per shot.','#d9b8ff']
]
const heroId=()=>S.heroes?.[S.mode==2?S.side:S.turn]??0
const portraitStart=180,poseSources=Array.from({length:24},(_,i)=>183+(i===22?20:i))
gridTiles('reader',207,6,[[0,255],[256,511],[512,767],[768,1024]],1536)
gridTiles('cart',208,8,[[0,221],[222,443],[444,665],[666,887]],1774)
gridTiles('mates',209,8,Array.from({length:6},(_,j)=>[j*181,j*181+181]),1448)
gridTiles('keeper',210,8,Array.from({length:6},(_,j)=>[j*181,j*181+181]),1448)
gridTiles('cloud',54,4,[[69,474],[485,890]],1536)
// Atlas rows are measured clockwise from screen down. Project the vector
// before quantizing it so diagonal shots and paths follow the camera.
function heading(dx,dy,rest=0){
 if(hypot(dx,dy)<.001)return rest
 return (round(atan2(-dx,dy)*4/PI)+8)%8
}
function bearing(from,to){
 const a=screenPos(from),b=screenPos(to)
 return heading(b.x-a.x,b.y-a.y)
}
const strideCount=i=>i%4===0||i===22?4:5
for(let [sheet,poses] of spriteRects.entries()){
 for(let [k,r] of poses.entries())tiles['pose'+sheet+'_'+k]=[poseSources[sheet],...r]
}
const poseKey=(sheet,row,frame)=>'pose'+sheet+'_'+(row*strideCount(sheet)+frame)
// Turn across the shot line. Diagonal three-quarter views keep the iron
// visible on east and west shots, too. Never strike between the boots.
function addressRow(to){
 return [2,3,3,5,6,6,5,2][bearing(P.ball,to)]
}
const faceOffset=[
 [[-66,-16],[-69,-26],[59,-25],[63,-14]],
 [[-57,-15],[-61,-22],[50,-17],[48,-12]],
 [[-69,-15],[-74,-19],[60,-15],[53,-5]],
 [[-58,-6],[-63,-14],[61,-14],[65,-12]],
 [[-64,-10],[-65,-26],[66,-10],[59,-6]],
 [[-63,0],[-66,-9],[66,3],[63,-4]]
]
function swingOrigin(h,row,b,height){
 const pair=faceOffset[h][[2,3,5,6].indexOf(row)]||faceOffset[h][row<4?0:3]
 const k=height/spriteRects[h*4+1][row*5][3]
 return {x:b.x-pair[0]*k,y:b.y-pair[1]*k}
}
// Idle poses use the golfer's own atlas. The club, boots and lower body
// stay in the same place. The torso turns at the belt, the head at the collar.
// Timing comes entirely from the display clock, independent of the shot seed.
const reduceIdle=window.matchMedia?.('(prefers-reduced-motion: reduce)')
// Neutral first cells, before any reaction starts. The walk sheets otherwise
// leave a golfer frozen in mid-stride when the player releases a movement key.
const standingSheet=[3,6,11,14,18,20]
const idleRig=[
 // Breaths per cycle, belt and collar heights as fractions from the top,
 // shoulder travel, and eyelid color.
 [3,.57,.42,.020,'#efa264'], // Dwarf
 [2,.58,.38,.027,'#fac18b'], // Giant
 [2,.56,.416,.018,'#df964c'], // Wizard
 [3,.57,.386,.016,'#f4c190'], // Elric
 [2,.60,.407,.026,'#909449'], // Grum
 [4,.60,.46,.023,'#c5d629']  // Hopper
]
// Eye centers on the four address views, then the front standing view.
const restingEyes=[
 [[66,53,7],[63,49,7],null,[80,52,7],[66,66,7,88]],
 [[37,31,5],[35,29,5],[94,28,5],[99,30,5],[70,29,5,86]],
 [[46,64,6],[40,61,5],[107,60,5],[99,64,6],[46,67,7,68]],
 [[39,42,6],[38,40,5],null,[85,42,5],[46,47,6,65]],
 [[38,48,6],[36,53,4],[83,48,4],[89,51,5],[55,48,6,74]],
 [[49,67,9],[48,66,9],[107,59,7],[93,60,8],[49,62,9,111]]
]
function idleMotion(who,seconds){
 const t=(seconds+who*1.21)%8,phase=TAU*t/8
 const pulse=(at,span)=>.5+.5*cos(PI*clamp((t-at)/span,-1,1))
 const breath=.5-.5*cos(phase*idleRig[who][0])
 let nod
 switch(who){
  case 0:nod=pulse(2,.39)+.62*pulse(2.56,.31)-.42*pulse(6,.84);break
  case 1:nod=.85*pulse(2.25,1.1)-.5*pulse(5.6,1.2);break
  case 2:nod=-.78*pulse(1.52,.77)+pulse(4.44,.60)+.33*pulse(5.06,.35);break
  case 3:nod=-.88*pulse(2.2,1.17)+.66*pulse(5.3,.4);break
  case 4:nod=.95*pulse(1.9,.54)-.56*pulse(4.84,.73);break
  case 5:nod=pulse(1.5,.29)+.78*pulse(1.94,.26)-.75*pulse(5,.51);break
 }
 const blink=max(pulse(1.91,.114),pulse(5.82,.112),who===5?pulse(6.12,.10):0)
 return {breath,nod,blink,sway:sin(phase)+.25*sin(phase*3)}
}
function idleLayers(sheet,row,im,u,v,w,h,blend){
 const who=floor(sheet/4),atBall=sheet%4===1
 const {breath,nod,blink,sway}=idleMotion(who,clock)
 const [,waist,collar,travel,lid]=idleRig[who]
 const side=row===0||row===4?1:row<4?-1:1
 // Keep the hands and the Wizard’s mug entirely above the leg joint.
 const belt=round(h*(atBall?waist:[.85,.80,.835,.79,.81,.80][who]))
 const neck=round(h*collar)
 // Rigid layers overlap inside the costume to keep both joints closed.
 function layer(y,end){c.drawImage(im,u,v+y,w,end-y,0,y,w,end-y)}
 function turn(y,angle,drop){
  const a=blend*angle
  c.translate(w/2,y+blend*drop+abs(sin(a))*w*.37)
  c.rotate(a);c.translate(-w/2,-y)
 }
 layer(belt,h)
 turn(belt,side*(.017*sway+.021*nod),h*travel*breath*(atBall?1:.84))
 layer(neck,belt+2)
 turn(neck,side*(.062*nod-.016*sway),0)
 layer(0,neck+2)
 const eyes=restingEyes[who][atBall?[2,3,5,6].indexOf(row):row===0?4:-1]
 if(!eyes||blink*blend<.08)return
 const [x,y,r,other]=eyes
 c.globalAlpha*=min(1,blink*blend*1.8)
 c.lineCap='round';c.lineWidth=who===5?2.7:2.1;c.strokeStyle='#301616'
 for(const cx of other?[x,other]:[x]){
  oval(cx,y,r,r*(who===5?.86:.58),lid)
  c.beginPath();c.moveTo(cx-r*.8,y);c.quadraticCurveTo(cx,y+r*.48,cx+r*.8,y);c.stroke()
 }
}
function addressIdle(t){
 // Ease back to the untouched address frame before the backswing.
 if(!flight)return 1
 const p=clamp(t/.16,0,1)
 return 1-p*p*(3-2*p)
}

function drawPose(sheet,row,frame,x,y,height,idle=0){
 // The Giant's two right-facing downswing cells point left. Use the
 // opposite view mirrored about the boots to keep the head outside them.
 if(sheet===5&&(row===5||row===6)&&(frame===1||frame===3)){
  c.save();c.translate(x,y);c.scale(-1,1)
  drawPose(sheet,8-row,frame,0,0,height)
  c.restore();return
 }
 const stride=strideCount(sheet)
 const index=row*stride+frame,rects=spriteRects[sheet],entry=rects[index]
 const [u,v,w,h]=entry
 let px=w/2,py=h-2,base=rects[row*stride][3]
 if(sheet%4===1){
  const pivot=clubPivot[floor(sheet/4)][index]
  px=pivot[0];py=pivot[1]
 }else if(sheet%4===0)base=rects[0][3]
 const k=height/base
 c.save();c.imageSmoothingEnabled=true
 const im=assets[poseSources[sheet]],left=round(x-k*px),top=round(y-k*py),width=round(w*k),high=round(h*k)
 if(idle>0&&!reduceIdle?.matches){
  c.translate(left,top);c.scale(width/w,high/h)
  idleLayers(sheet,row,im,u,v,w,h,idle)
 }else c.drawImage(im,u,v,w,h,left,top,width,high)
 c.restore()
}
const golferScale=[1,2,1.5,1.5,1.65,1.4]
const walkHeight=(size,h=heroId())=>size*[.75,1.35,1.17,1,1.1,1][h]*golferScale[h]
const swingHeight=(size,h=heroId())=>size*[.75,1.35,1.17,1,1.1,1][h]*golferScale[h]
function actor(x,y,row,step,size=44,h=heroId()){
 const moving=step>=0,height=walkHeight(size,h)
 oval(x,y-1,height*.25,height*.064,'#17162668')
 if(moving)drawPose(h*4,row,floor(step*4/7)%4,x,y,height)
 else drawPose(standingSheet[h],row,0,x,y,height,1)
}
const contactTime=.86
function swingPose(h,t,row){
 if(h===2){
  if(t<.2)return 0
  if(t<.62)return 1
  if(t<contactTime-.075)return 2
  if(t<contactTime+.06)return 3
  return 4
 }
 return t<.18?0:t<.44?1:t<.73?2:t<contactTime-.04?3:t<contactTime+.04?0:4
}
// A brief close-up in the map's existing space keeps the swing legible on
// long holes. Both views use the same address, timing and contact heading.
function swingCloseup(x,y,w,h,st){
 const t=clock-flight.start,who=heroId(),row=addressRow(st.base)
 const height=[131,156,148,146,154,137][who],z=5.6
 const offset=swingOrigin(who,row,{x:0,y:0},height)
 const px=round(x+w/2+offset.x*.28),py=round(y+h*.85)
 const bx=px-offset.x,by=py-offset.y
 c.save()
 frame(x,y,w,h,false,true)
 c.beginPath();c.rect(x+7,y+7,w-14,h-14);c.clip()
 c.imageSmoothingEnabled=true
 c.save();c.translate(bx-P.ball.x*z,by-P.ball.y*z);c.scale(z,z);pineView();c.restore()
 rect(x,y,w,h,grad(x,y,x,y+h,['#0e172668','#11211326','#0a17104a']))
 oval(px,py,height*.27,height*.067,'#13220979')
 drawPose(who*4+1,row,swingPose(who,t,row),px,py,height,addressIdle(t))
 const elapsed=max(0,t-contactTime)
 if(elapsed<.27){
  const u=bx+elapsed*st.a.x*1150,v=by+elapsed*st.a.y*1150
  oval(u,v+3,7,3,'#141819aa')
  itemArt('orb'+st.ballId,u,v-3-elapsed*420,15)
  if(elapsed>0)glow(bx,by,21,'#fff8becc')
 }
 c.restore()
}


// Course sprites are measured in screen pixels. Scale the body, shadow,
// club pivot and walking poses together, independently of the Glade.
const courseSpriteScale=1.75
function heightOnCourse(h){
 const base=overview?clamp(sx*16,22,33):clamp(sx*17,44,70)
 return courseSpriteScale*base*2.8*(14/60)*[.65,overview?1.5:1,.8,.8,.94,.75][h]
}
function golfer(b,st,t){
 if(journey?.mode==='reaction'){drawReaction(journey);return}
 const h=journey?.o?.golfer??heroId(),height=heightOnCourse(h)
 if(journey?.mode==='walk'){
  const at=walkPosition(),p=screenPos(at)
  c.save();c.globalAlpha*=at.opacity
  actor(p.x,p.y,at.row,at.step,height/swingHeight(1,h),h)
  c.restore();return
 }
 const row=addressRow(st.base),p=swingOrigin(h,row,b,height)
 const i=flight?swingPose(h,t,row):0
 oval(p.x,p.y,height*.29,max(1,height*.064),'#151a2266')
 drawPose(h*4+1,row,i,p.x,p.y,height,addressIdle(t))
}

let titleOpen=false,titleSave=null,pickHeroes=[0,1],pickingPractice=false,pickIndex=0
function showTitle(){
 titleOpen=true;screen='title';titleSave=read('run',null);pickHeroes=[0,1]
 returnStack=[];moveKeys.clear();flight=null;journey=null;buttons=[];down=false;parts=[]
}
function resumeTitle(){
 if(titleSave?.S)resumeTravel(titleSave)
 else openMenu('modes')
}
function pickGolfer(practice){
 pickingPractice=practice;pickIndex=0
 if(practice)pickHeroes=[0,1]
 openMenu('golfer')
}
function confirmHero(){
 if(pickingPractice){openMenu('atlas');return}
 if(selectMode===4){openMenu("opponent");return}
 if(selectMode>=2&&pickIndex==0){pickIndex=1;mx=my=-100;return}
 travelTo(selectedNine*9,()=>newGame(selectMode,activeGuide,true,-1,pickHeroes,selectedNine),'',0)
}
function titleKey(k){
 if(screen=='encyclopedia'&&bookKey(k))return
 if(screen=='title'&&k=='i'){openBook();return}
 if(k=='escape'){if(screen!='title')closeMenu();return}
 const ok=k=='enter'||k==' '
 if(screen=='title'){
  if(ok)resumeTitle()
  else if(k=='n')openMenu('modes')
  else if(k=='p')pickGolfer(true)
  else if(k=='h'||k=='?')openMenu('help')
 }else if(screen=='modes'){
  if(ok||k>=1&&k<=5)chooseMode(ok?4:Number(k)-1)
 }else if(screen=='new')caddieKey(k)
 else if(screen=='golfer'){
  if(k=='arrowleft'||k=='arrowright'||k>=1&&k<=3)mx=my=-100
  if(k=='arrowleft'||k=='arrowright')pickHeroes[pickIndex]=(pickHeroes[pickIndex]+(k=='arrowleft'?2:1))%3
  if(k>=1&&k<=3)pickHeroes[pickIndex]=Number(k)-1
  if(ok)confirmHero()
 }else if(screen==='atlas')practiceKey(k)
 else if(screen==='opponent')rivalKey(k)
}
function renderTitle(){
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=true
 buttons=[];hover='';hoverCard=-1;showHint=''
 // Keep the lettering inside even the narrowest window. Trim only the edges.
 let w=clamp(H*1672/941,W,W*1.21),h=max(H,w*941/1672)
 c.drawImage(assets[39],(W-w)/2,0,w,h)
 c.imageSmoothingEnabled=false
 let m=W/2
 for(let i=0;i<40;i++){
  let t=(clock*(.037+.009*(i%5))+i*.618)%1,u=W*((i*.38197+.12)%1)+18*sin(i+4*t),v=H*(.99-.46*t)
  c.globalAlpha=sin(t*PI)**2*(.69+.29*sin(clock*3+i))
  glow(u,v,12,'#ffc04e9a');star(u,v,2+i%3,i%4?'#ffe88c':'#f3b9ff')
 }
 c.globalAlpha=1
 if(screen=='title'){
  let saved=titleSave?.S,yy=H-222
  rect(0,H-284,W,284,grad(0,H-284,0,H,['#170d2900','#120c2980','#0b0924bf']))
  if(saved){
   let caption=(titleSave.screen=='end'?'Results':modes[saved.mode])+'    •    '+courseName(saved)+'    •    Hole '+(layoutIndex(saved)+1)
   box(m-216,yy-48,432,35,'#141127e8',6);txt(caption,m,yy-30,17,cream)
   btn(m-221,yy,442,78,titleSave.screen=='end'?'View results':'Continue',resumeTitle,true,31)
   btn(m-267,yy+99,170,56,'New round',()=>openMenu('modes'),false,20)
  }else btn(m-193,yy,386,78,'New round',()=>openMenu('modes'),true,31)
  btn(m+(saved?-85:-176),yy+99,170,56,'Practice',()=>pickGolfer(true),false,20)
  btn(m+(saved?97:6),yy+99,170,56,'How to play',()=>openMenu('help'),false,20)
  btn(32,H-88,208,54,'Encyclopedia',openBook,false,19,'I')
  ico(audioOn?'sound':'mute',W-84,H-86,()=>{audioOn=!audioOn;storeData('sound',audioOn);tone(510)},audioOn?'Mute':'Sound on')
 }else modal()
}
// Each pennant is a single control, including the portrait, stat and point.
// Crop only the transparent margins of the banner textures.
const bannerWidth=270,bannerHeight=496
function bannerHit(dx,dy){
 const x=abs(dx)
 return x<=bannerWidth/2&&dy>=0&&dy<=bannerHeight-x*.52
}
// Cache the six button states at double resolution. The full-size
// portraits need filtering only once, even at high display densities.
const bannerCache=[]
function paintBanner(id,x,top,focus){
 const key=id*2+Number(focus),w=bannerWidth+56,h=bannerHeight+58
 const pic=bannerCache[key]??=make(w*2,h*2,()=>{
  c.scale(2,2);c.translate(w/2,22);bannerFace(id,focus)
 })
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(pic,round(x-w/2),round(top-22)-(focus?7:0),w,h)
 c.restore()
}
function bannerFace(id,focus){
 const w=bannerWidth,h=bannerHeight
 const [name,bonus,,color]=golfers[id],photo=assets[portraitStart+id]
 // Sewn pennants share the same outline as their pointer regions.
 const [light,base,shadow]=[['#fd4f23','#c32a23','#650e25'],['#9edb3d','#348437','#0b4037'],['#be6af8','#8233c8','#3a165f'],['#33dcd0','#157369','#103446'],['#ff9a27','#ac411c','#601923'],['#f47bdd','#852eb4','#310e62']][id]
 const shape=p=>[-w/2+p,p,w/2-p,p,w/2-p,h-70-p*.62,0,h-p,-w/2+p,h-70-p*.62]
 c.save()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.save();c.translate(1,6);poly(shape(-3),'#39142485');c.restore()
 poly(shape(-3),'#281126');poly(shape(1),focus?'#fff8bf':'#ee9f29')
 poly(shape(5),'#ffe87a');poly(shape(10),'#462032');poly(shape(13),base)
 c.save();c.clip()
 poly([-130,52,0,165,142,241,137,455,0,487,-140,443],shadow)
 for(let i=0;i<23;i++){
  const a=i*TAU/23,d=330
  poly([0,164,d*cos(a),164+d*sin(a),d*cos(a+.14),164+d*sin(a+.14)],light+'57')
 }
 poly([-127,310,0,328,127,303,127,438,0,498,-127,438],shadow)
 poly([-127,19,-52,13,118,13,-58,23,-98,34,-118,70],light)
 c.setLineDash([6,5]);poly(shape(19),'#ffffff01');brush(1.8,'#ffe59999');c.restore()
 const foot=304,height=[254,275,265,251,259,241][id],width=id<3?height*photo.width/photo.height:0
 glow(0,174,130,color+(focus?'75':'47'))
 const radius=[70,77,53,69,84,89][id]
 oval(1,foot,radius+6,9,'#180b152f')
 oval(1,foot,radius,5,'#140b185e')
 c.save()
 c.shadowColor='#16070b9c';c.shadowOffsetY=3;c.shadowBlur=5
 if(id>=3)drawPose(id*4,0,1,0,foot,height)
 else c.drawImage(photo,round(-width/2)+[0,4,1][id],foot-height,round(width),height)
 c.restore()
 rect(-94,321,188,2,grad(-94,0,94,0,['#ffcb6000','#ffdf86','#ffcb6000']))
 dia(0,322,5,'#ffe08f')
 c.shadowColor='#1e0912';c.shadowBlur=3;c.shadowOffsetY=2
 signText(name.toUpperCase(),0,351,31,196,'#fff4cb','#240e25',true)
 signText(bonus,0,385,19,194,'#ffedaa','#300e20')
 c.shadowBlur=0;c.shadowOffsetY=0
 const key=435
 ring(0,key,18,18,'#55301c','#301b27',2)
 ring(0,key,16,16,focus?'#fff4ad':'#e8ae52',focus?'#ffce60':'#241829',2)
 txt(String(id%3+1),0,key,19,focus?'#58200f':'#ffe4a3','center',1)
 if(focus){
  for(let sign of [-1,1]){
   dia(30*sign,key,5,'#ffda68')
   star(121*sign,15,11,'#fffdcc')
   star(121*sign,15,6,'#ffffff')
  }
 }
 c.restore()
}

function chooseGolferPanel(panel){
 let m=W/2
 if(screen=='modes'){
  let y=panel(780,696,'New round')
  let notes=['Choose a course and aim for even par.','Today’s shuffled deck, shared by every player','Two golfers, one deck, choose the better shot','Separate decks, lowest score wins','Pick a rival and beat their score over nine holes.']
  ;[4,0,1,2,3].forEach((i,pos)=>{
   let v=modes[i],yy=y+115+pos*105,hot=zone(m-313,yy,626,93,()=>chooseMode(i))
   tray(m-313,yy,626,93,hot,false)
   itemArt(['flag','crystal','bridge','castle','ridgePine'][i],m-254,yy+46,71)
   txt(v,m-190,yy+30,23,hot?gold:pale,'left',1)
   txt(notes[i],m-190,yy+63,17,fog,'left')
   icon('right',m+269,yy+47,28)
  })
  return
 }
 let multi=!pickingPractice&&[2,3].includes(selectMode)
 const y=panel(1012,765,(multi?'Player '+(pickIndex+1)+'   •   ':'')+'Choose your golfer')
 const top=y+108,centers=[m-303,m,m+303]
 // Pointer activation advances in one click. Arrows and 1–3 move keyboard
 // focus and Enter commits the choice, including the second player's pick.
 for(const [i,x] of centers.entries()){
  const choose=()=>{pickHeroes[pickIndex]=i;tone(329+i*82);confirmHero()}
  const hot=zone(x-bannerWidth/2,top-7,bannerWidth,bannerHeight+7,choose,'',
   (px,py)=>bannerHit(px-x,max(0,py-top)))
  if(hot)pickHeroes[pickIndex]=i
 }
 const selected=pickHeroes[pickIndex]
 centers.forEach((x,i)=>paintBanner(i,x,top,i===selected))
 txt(golfers[selected][2],m,y+638,21,bookInk,'center',1)
 const action=pickingPractice?'choose a hole':selectMode===4?'choose a rival':multi&&!pickIndex?'pass to Player 2':'tee off'
 txt('Click a banner to '+action+'    •    Or use 1–3 and Enter',m,y+682,17,bookTeal)
 if(multi&&pickIndex)btn(m-441,y+626,173,60,'Player 1',()=>pickIndex=0,false,18)
}

// Travel has its own shuffle. Viewing an illustration cannot consume shot,
// shop or daily-challenge randomness. Remember the unused scenes on reload.
let travel=null,lastPostcard=read('postcard',{})
const openingScene=135
const loadingArt=Array.from({length:10},(_,k)=>127+k)
function nextScene(){
 const last=lastPostcard,left=last?.left
 let bag=Array.isArray(left)&&new Set(left).size===left.length&&left.every(i=>loadingArt.includes(i))?[...left]:[]
 if(!bag.length){
  bag=[...loadingArt]
  for(let j=bag.length-1;j>0;j--){
   const k=floor(Math.random()*(j+1))
   ;[bag[j],bag[k]]=[bag[k],bag[j]]
  }
  if(bag.at(-1)===(last?.id??openingScene))bag.unshift(bag.pop())
 }
 const id=bag.pop()
 lastPostcard={id,left:bag}
 storeData('postcard',lastPostcard)
 return id
}
function resumeTravel(data){
 travelTo(layoutIndex(data.S),()=>restoreRun(clone(data)),data.screen,data.S.hole)
}
function travelTo(index,action,destination='',slot=index){
 if(travel)return
 if(!assets.length){action();return}
 buttons=[];moveKeys.clear();down=false;speedUp=false
 travel={id:nextScene(),index,slot,action,destination,frames:0,start:clock,skip:false}
}
function paintTravel(id,index,subtitle,t,slot=index){
 const im=assets[id],hole=holes[index]
 c.save()
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=true
 rect(0,0,W,H,'#101827')
 // On narrow screens keep both the foreground character and the left vista.
 const w=clamp(H*im.width/im.height,W*.94,W*1.12),h=w*im.height/im.width
 const x=(W-w)/2,y=(H-h)*.5
 c.drawImage(im,x,y,w,h)
 c.imageSmoothingEnabled=false
 const left=round(W*.055),foot=round(min(H-70,y+h-52))
 const width=max(537,min(688,235+23*(hole?.name?.length||11)))
 c.save();c.translate(left-32,foot-182)
 poly([-120,6,width,0,width-75,58,width-19,44,width-98,116,width-66,108,width-145,224,-120,237],'#21102cee')
 poly([-120,6,width,0,width-62,16,-120,12],'#ffb628')
 poly([35,232,width-143,217,width-66,108,width-129,214],'#f5441b')
 dots(0,22,203,120,'#92446588',9);c.restore()
 const title=hole?hole.name:'Arcane Open'
 c.shadowColor='#0a1020';c.shadowOffsetY=3;c.shadowBlur=5
 caps(hole?hole.region+'   /   HOLE '+numberLabel(index):courseName().toUpperCase(),left,foot-140,2,gold,'left')
 const capWidth=min(width-147,title.length*34)
 c.save();c.textAlign='left';c.textBaseline='middle';c.lineJoin='round'
 c.font='italic 900 52px "Avenir Next","Trebuchet MS",Arial,sans-serif'
 c.strokeStyle='#390f30';c.lineWidth=7;c.strokeText(title,left,foot-92,capWidth)
 c.fillStyle=cream;c.fillText(title,left,foot-92,capWidth);c.restore()
 c.shadowBlur=0;c.shadowOffsetY=0
 const meta=hole?'Par '+hole.par+'     •     '+hole.distance+' yd':'Two courses     •     Nine holes each'
 txt(meta,left+2,foot-43,22,'#ede0bd','left')
 rect(left+1,foot-12,277,2,grad(left,0,left+279,0,['#e4a652','#ffe5a5','#f0bb5e00']))
 for(let i=0;i<3;i++){
  const u=.5+.5*sin(6*t-i*1.55)
  dia(left+7+17*i,foot+17,3.7+2.3*u,i===1?cream:gold)
 }
 txt(subtitle,left+62,foot+16,18,'#f4d999','left')
 c.restore()
}
function travelFrame(){
 const job=travel,t=clock-job.start
 if(!job.action&&(t>=1.25||job.skip)){
  travel=null;handStart=clock
  return false
 }
 const msg=job.destination==='reward'?'Returning to the Glade':job.destination==='end'?'Opening results':'Preparing the tee'
 paintTravel(job.id,job.index,msg,t,job.slot)
 // Let the browser present the picture before synchronous course rasterization.
 if(++job.frames>=2&&job.action){
  const action=job.action
  job.action=null
  action()
 }
 return true
}


// A wager is for the next hole. Count committed swings and the selected lie,
// never a preview sample, an Echo alternative, or a discarded scramble ball.
function emptyStats(){
 return {clubs:0,first:-1,last:-1,drives:0,longest:0,maxCast:0,maxRange:0,
   sand:0,rough:0,teeLie:'',short:0,hasPrecision:false,shots:0,finishFocus:0,near:Infinity}
}
function trackSwing(st){
 const a=P.roundStats
 if(!a.shots)a.first=st.club
 a.shots++
 a.last=st.club;a.clubs|=1<<st.club
 if(!st.club)a.drives++
 a.maxCast=max(a.maxCast,P.fx.cast||0)
 a.maxRange=max(a.maxRange,st.travel)
 if(st.short)a.short++
 if(st.travel>=100&&st.radius<=10)a.hasPrecision=true
 a.finishFocus=P.focus
}
function trackLie(o){
 const a=P.roundStats
 if(!P.shotsTaken)a.teeLie=o.label
 if(o.label=='Sand')a.sand++
 if(o.label=='Rough')a.rough++
 if(!o.penalty){
  a.near=min(a.near,dist(o.q,pin))
  a.longest=max(a.longest,dist(o.q,P.ball))
 }
}
// Stable contract IDs. The third field is profit per gold staked.
const contracts=[
 ['Dry Boots','Avoid water and out-of-bounds penalties.',1,'Keep it dry? I doubt it.',()=>!P.hazards],
 ['True Line','Avoid trees, logs and rocks.',1,'Bet you clip a tree.',()=>!P.blockedCount],
 ['The Inner Ring','Chip in or earn a one-putt finish.',2,'One putt or better. Deal?',()=>P.autoPuts<=1],
 ['Par or Better','Finish at par or under.',2,'The pencil is watching.',d=>d<=0],
 ['High Stakes','Finish at least one stroke under par.',3,'Show me a birdie.',d=>d<0],
 ['Scholar','Play at least five cards.',2,'Five spells. Let’s see it.',()=>P.played>=5],
 ['Old Irons','Take your first swing with an iron.',1,'Drivers are too loud.',(d,a)=>a.first===1],
 ['All Three','Swing a driver, an iron and a wedge.',2,'You paid for the whole bag.',(d,a)=>a.clubs===7],
 ['No Driver','Complete the hole without a driver.',2,'Leave the big stick here.',(d,a)=>a.drives===0],
 ['Tall Order','Land a shot at least 250 yd away.',2,'Past my cousin’s farm, please.',(d,a)=>a.longest>=250],
 ['Clean Socks','Finish without landing in sand or rough.',3,'Those socks were white once.',(d,a)=>!a.sand&&!a.rough],
 ['Dune Digger','Land in a bunker and finish at bogey or better.',3,'Bring me a bucket of sand.',(d,a)=>a.sand>0&&d<=1],
 ['No Magic','Finish without playing a card.',2,'Sleeves up. Both of them.',()=>P.played===0],
 ['Triple Cast','Play three or more cards on a single swing.',1,'I can count to three. Usually.',(d,a)=>a.maxCast>=3],
 ['Last Drop','Spend all your Focus on the final swing.',1,'Empty glass, empty mind.',(d,a)=>a.finishFocus===0],
 ['Steady Hand','Hit a 100+ yd shot with at most ±10 yd spread.',1,'Hold still. The room is moving.',(d,a)=>a.hasPrecision],
 ['Soft Touch','Use a shortened approach and make par or better.',2,'Easy now. It’s a tiny flag.',(d,a)=>a.short>0&&d<=0],
 ['Opening Act','Land your tee shot on the fairway or green.',1,'Give the crowd a good start.',(d,a)=>['Fairway','Green','In the cup'].includes(a.teeLie)],
 ['Wedge Work','Play your last swing with a wedge.',1,'Short clubs for short folk.',(d,a)=>a.last===2],
 ['Bullseye','Stop within 2 yd of the pin before putting.',3,'Close enough to smell the cup.',(d,a)=>a.near<=2],
 ['The Eagle','Score an eagle or better.',3,'Two under. I’ll buy the barrel.',d=>d<=-2],
 ['Barely Legal','Finish exactly one stroke over par.',2,'I like a little suspense.',d=>d===1],
 ['One Club','Use only one club type for the entire hole.',2,'The rest are just luggage.',(d,a)=>[1,2,4].includes(a.clubs)],
 ['Quiet Round','Make par or better using at most two cards.',3,'Two spells. Save your breath.',d=>d<=0&&P.played<=2],
 ['No Putter','Hole out directly, without an automatic putt.',3,'I want to hear the cup sing.',()=>P.autoPuts===0]
]
const betLabels=['','Easy','Difficult','Hardest']
const betPools=[1,2,3].map(t=>contracts.flatMap((k,id)=>k[2]===t?[id]:[]))
function dealBets(){return betPools.map(ids=>ids[floor(nextRand()*ids.length)])}
function retier(ids=[]){
 return betPools.map(pool=>ids.find(id=>pool.includes(id))??pool[S.hole%pool.length])
}
// A bet accepted before the update keeps the exact terms displayed at purchase.
function legacyBet(id){
 const [stake,total]=[[15, 45], [20, 65], [25, 80], [25, 85], [30, 120], [15, 50], [8, 19], [20, 60], [25, 95], [22, 74], [20, 84], [25, 105], [28, 96], [12, 31], [14, 42], [12, 39], [20, 72], [10, 28], [15, 48], [32, 145], [40, 205], [18, 70], [25, 100], [29, 115], [45, 320]][id]
 return {stake,total,legacy:true}
}
// The three dwarves set their prices once per stop. Browsing, purchases and
// reloads never change a quote. Store a placed bet separately for the next hole.
function dealStakes(random=nextRand){
 return [5,15,25].map(base=>base+5*floor(random()*2))
}
function wagerStake(id){
 if(id===P.contract&&P.wager)return P.wager.stake
 return P.sale.stakes[contracts[id][2]-1]
}
function betTotal(id){
 return id===P.contract&&P.wager?P.wager.total:wagerStake(id)*(1+contracts[id][2])
}
function acceptWager(id,patron){
 if(isLastHole()||P.contract!=null||!P.sale||!contracts[id]||P.sale.bounties[patron]!==id)return
 const stake=wagerStake(id),total=betTotal(id)
 checkout(stake,()=>{P.contract=id;P.wager={stake,total}},patrons[patron][0]+' takes your bet.')
}
function toggleApproach(){
 if(flight||journey||screen||!stats().canCheck)return
 if(stats().short){P.approach=false;P.full=false;scouting=false;updateView()}
 else {resetAim();P.approach=true;updateView()}
 checkpoint();tone(485,.11)
}

// Side spin turns the ball in mid-flight and leaves it on its new heading.
function turnFraction(t){
 if(t<=.2)return 0
 if(t>=.8)return 2*t-1
 return (t-.2)**2/.6
}
function airPoint(a,b,t,bend){
 // The landing sample already includes the full lateral offset.
 const spin=turnFraction(t)-t
 return {x:a.x+t*(b.x-a.x)+bend.x*spin,y:a.y+t*(b.y-a.y)+bend.y*spin}
}
function conditions(panel){
 const y=panel(914,705,'Playing conditions'),x=W/2,st=stats()
 txt(course[0]+'     •     '+map.distance+' yd     •     Par '+par,x,y+128,23,gold,'center',1)
 txt('The ring includes roll. Before hazards, 70% of shots fall in the shaded center.',x,y+164,18)
 txt('Fade bends 25 yards right. Draw bends 25 yards left. Both can curve around obstacles.',x,y+193,17,fog)
 txt('The gold diamond marks a shaped finish. Hop travels 20 yards at a 3-yard apex.',x,y+219,17,fog)
 rule(x-383,y+243,766)
 for(let [i,row] of [['LIE','CARRY','SPREAD'],['Tee box','Normal','Normal'],['Fairway','Normal','Normal'],['Rough','−20%','+20%'],['Sand bunker','−40%','+40%']].entries()){
  const yy=y+279+45*i
  if(i&&st.l==['','Tee','Fairway','Rough','Sand'][i])box(x-350,yy-19,700,38,'#ba812531',6)
  for(let j=0;j<3;j++)txt(row[j],x+[-310,12,233][j],yy,i?20:17,i?pale:gold,j?'center':'left',1)
 }
 rule(x-383,y+496,766)
 txt('Cards and equipment that ignore a lie remove both of its penalties.',x,y+533,18,fog)
 btn(x-117,y+588,234,63,'OK',closeMenu,true,23)
}
function defaultTarget(){
 if(dist(P.ball,tee)<1)return map.lanes[0].path[0]
 return pin
}
// Follow the closest segment, dropping a waypoint as the golfer reaches it.
function remainingLine(lane){
 const pts=[tee,...lane.path]
 let best=Infinity,start=1
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y
  const t=clamp(((P.ball.x-a.x)*dx+(P.ball.y-a.y)*dy)/(dx*dx+dy*dy),0,1)
  const gap=hypot(P.ball.x-a.x-t*dx,P.ball.y-a.y-t*dy)
  if(gap<best){
   best=gap;start=i+Number((1-t)*hypot(dx,dy)<42)
  }
 }
 if(dist(P.ball,pin)<78)return [pin]
 return pts.slice(min(start,pts.length-1))
}
// Forecast at most two lines for each club. Opening the panel starts
// a new comparison and leaves the live shot preview and RNG untouched.
const lineOdds=new Map()
let planClub=0
function routeChoices(){
 const choices=map.lanes.map((lane,i)=>{
  const path=remainingLine(lane)
  return {name:lane.name,tip:lane.tip,path,target:path[0],color:i?'#ffca62':'#74f7ff'}
 })
 if(choices.every(a=>a.target===pin)){
  const a=choices[0]
  a.name='Final approach'
  a.tip=statisticsAt(2).canCheck?'Lock your wedge to the cup for +'+wedgeLockPercent+'% spread.':'Aim for the center of the green.'
  return [a]
 }
 return choices
}
function takeLine(line){
 closeMenu()
 P.club=planClub;aim(line.target);returnView();checkpoint()
}
function routePanel(panel){
 const m=W/2,top=panel(1270,788,'Routes'),b0=map.box
 const z=min(536/b0.w,588/b0.h),w=z*b0.w,h=z*b0.h
 const x=m-310-w/2,y=top+420-h/2
 const plot=p=>[x+(p.x-b0.x)*z,y+(p.y-b0.y)*z]
 const lines=routeChoices(),[bx,by]=plot(P.ball)
 const right=m+14,wide=548
 txt(map.name,right,top+133,map.name.length>=17?28:33,gold,'left',1)
 txt('Par '+par+'   •   '+round(dist(P.ball,pin))+' yd to pin',right+wide,top+136,20,pale,'right',1)
 rule(right,top+170,wide)
 for(const [i,label] of ['Driver','Iron','Wedge'].entries()){
  const a=right+i*186
  btn(a,top+182,174,48,label+'   '+fmt(statisticsAt(i).range)+' yd',()=>planClub=i,planClub===i,17)
 }
 txt('Choose a line to aim. Odds include shot shape, collisions and skips.',right,top+247,16,fog,'left',0,500)
 box(x-6,y-6,w+12,h+12,'#734321',7)
 c.save();c.imageSmoothingEnabled=true
 c.beginPath();c.rect(x,y,w,h);c.clip()
 c.drawImage(assets[landscapeId(layoutIndex())],x,y,w,h)
 for(let line of lines){
  c.beginPath();c.moveTo(bx,by)
  for(let p of line.path)c.lineTo(...plot(p))
  c.strokeStyle='#0b1829a8';c.lineWidth=5;c.stroke()
  c.setLineDash([7,5]);c.strokeStyle=line.color;c.lineWidth=3;c.stroke();c.setLineDash([])
 }
 ring(bx,by,7,7,ink,'#fff',3)
 c.restore()
 if(h<475){
  txt(courseName()+'    •    Hole '+(layoutIndex()+1),m-310,y-42,22,gold,'center',1)
  txt('Par '+par+'    •    '+map.distance+' yd',m-310,y+h+38,19,fog)
 }
 function marker(a,b,line,i){
  ring(a,b,15,15,'#172033',line.color,3)
  txt(i+1,a,b,18,'#172033')
 }
 for(const [i,line] of lines.entries()){
  const yy=top+270+179*i
  const [a,b]=plot(line.target)
  const choose=()=>takeLine(line)
  marker(a,b,line,i)
  zone(a-18,b-18,36,36,choose,'Aim toward '+line.name)
  const hot=zone(right,yy,wide,163,choose)
  paperTray(right,yy,wide,163,hot,false)
  marker(right+33,yy+34,line,i)
  txt(line.name,right+61,yy+35,25,pale,'left',1)
  txt(round(dist(P.ball,line.target))+' yd',right+wide-22,yy+35,21,gold,'right')
  txt(line.tip,right+22,yy+72,18,fog,'left',0,500)
  const st=statisticsAt(planClub,currentClub(planClub),line.target,lie(line.target)==='Green')
  const outcomes=predict(st,lineOdds).rows.slice(0,2).map(percentText)
  txt(outcomes.join('   •   '),right+22,yy+121,17,aqua,'left')
  btn(right+wide-180,yy+96,162,49,st.short?'Lock wedge':'Aim here',choose,hot,18)
 }
 if(lines.length===1){
  rule(right,top+476,wide)
  txt('Reading the green',right,top+517,23,gold,'left',1)
  txt('Inside '+onePutt()+' yd takes one putt. Outside takes two.',right,top+556,18,pale,'left')
  txt('Land in the cup to hole out without a putt.',right,top+589,18,fog,'left',0,500)
 }
 btn(right,top+649,251,59,'Playing conditions',()=>openMenu('terrain'),false,19)
 btn(right+wide-273,top+649,273,59,'Back to course',closeMenu,true,20)
}

// Cut paper, curled edges and painted signs are drawn at layout size. Cached
// sheets avoid repainting the paper grain while a character animates.
let onPaper=false
const bookInk='#391930',bookRed='#9e1f23',bookTeal='#074f64'
function printedColor(col){
 if(!onPaper)return col
 if(col===gold||col==='#ffc178'||col==='#ffb69c'||col==='#e2b8a7')return bookRed
 if(col===fog||col==='#8891ae')return '#67442a'
 if(col===aqua||col==='#99e4d0'||col==='#83eaca')return bookTeal
 if(['#f0bcff','#efbfff','#f2b5ff','#d7adff'].includes(col))return '#743771'
 if(col==='#b6ee80'||col==='#83eaca')return '#2a6134'
 if(col===pale||col===cream||col==='#ffe079')return bookInk
 if(rColor.includes(col))return ['#5f422b','#2b5a41','#723273','#924816'][rColor.indexOf(col)]
 return col
}
function signText(value,x,y,size,maxWidth,fill='#fffcdf',edge='#542019',italic=false){
 c.save();c.translate(round(x),round(y))
 c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
 c.font=(italic?'italic ':'')+'900 '+size+'px "Arial Black","Avenir Next","Trebuchet MS",Arial,sans-serif'
 let scale=min(1,maxWidth/max(1,c.measureText(value).width))
 c.scale(scale,1)
 c.lineWidth=max(2,size*.128);c.strokeStyle=edge
 c.strokeText(value,0,2);c.strokeText(value,0,0)
 c.fillStyle=fill;c.fillText(value,0,0)
 c.restore()
}
function paperHeading(value,x,y,size,maxWidth=1000,align='left',col=bookRed){
 c.save();c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
 c.font='italic 900 '+size+'px "Avenir Next","Trebuchet MS",Arial,sans-serif'
 c.fillText(value,x,y,maxWidth);c.restore()
}
function paintedButton(x,y,w,h,hot,primary,red=false){
 const [lit,mid,lo,deep]=red?['#ff9c44','#f8441b','#bf1b1c','#73132a']:
 primary?['#fff881','#ffb420','#f26618','#8b2733']:['#abf3ff','#438ac4','#325790','#22204c']
 const r=min(11,h*.18,w*.11)
 c.save();c.translate(round(x),round(y)-(hot?2:0));c.lineJoin='round'
 box(-2,2,w+4,h+4,'#18091f8f',r+1)
 box(-2,-2,w+4,h+6,'#210d24',r+1)
 box(0,0,w,h+2,deep,r)
 box(0,0,w,h-2,hot?'#fffbd4':lit,r)
 box(2,3,w-4,h-7,lo,r-.5)
 c.clip()
 poly([0,1,w,1,w,.39*h,.81*w,.53*h,.85*w,.45*h,.22*w,.68*h,.29*w,.57*h,0,.73*h],mid)
 poly([0,h*.40,r*1.14,3,w*.72,3,w*.60,h*.11,w*.24,h*.115,r,h*.155],lit)
 poly([w*.43,h,w,h*.57,w,h],deep+'80')
 if(w>=120){
  poly([8,h*.73,w*.21,h*.86,w*.11,h*.85,w*.55,h-5,r,h-5],lit+'64')
  if(primary)for(let side of [15,w-15]){
   dia(side,h*.47,min(6,h*.08),'#872032');dia(side,h*.47-1,min(4,h*.06),'#fff68b')
  }
 }
 if(hot)rect(0,0,w,h,'#fff79e38')
 c.restore()
}
function dots(x,y,w,h,col,spacing,flip=false){
 c.save();c.translate(x,y)
 if(flip){c.translate(w,h);c.rotate(PI)}
 for(let i=0;i<h/spacing;i++)for(let j=0;j<w/spacing;j++){
  const f=1-j*spacing/w-i*spacing/h
  if(f>.14)oval((j+(i%2)*.5)*spacing,i*spacing,spacing*.39*f,spacing*.39*f,col)
 }
 c.restore()
}
function sheetBody(w,h){
 c.save();c.translate(36,32);c.lineJoin='round'
 box(1,10,w+5,h+4,'#180e21a6',21)
 box(-4,-4,w+8,h+8,'#220e24',22)
 box(1,1,w-2,h-2,'#b63d1c',19)
 box(1,1,w-2,h-10,'#ffaf2d',19)
 box(7,6,w-14,h-20,'#512030',15)
 box(11,10,w-22,h-29,'#ffcf70',13)
 box(11,10,w-22,h-36,'#fff1b3',13)
 box(18,17,w-36,h-45,'#ffe49e',9);c.clip()
 poly([0,0,w,0,0,h*.86],'#ffecad')
 poly([w,h*.13,w,h,0,h],'#ffdc8f')
 dots(17,19,w*.36,h*.48,'#ea993f91',11)
 dots(w*.64-22,h*.52-35,w*.36,h*.48,'#e17d2694',11,true)
 poly([4,h*.38,26,h*.34,23,h*.47,30,h*.44,11,h*.70],'#e5a340aa')
 poly([w-24,h*.51,w-14,h*.23,w-10,h*.72,w-31,h*.67,w-21,h*.65],'#e5a340aa')
 c.restore()
}
const paperSheets=new Map()
function scrollPanel(x,y,w,h,title,cap=0){
 const id=w+'/'+h
 if(!paperSheets.has(id)){
  if(paperSheets.size>=5)paperSheets.delete(paperSheets.keys().next().value)
  paperSheets.set(id,make(w+72,h+64,()=>sheetBody(w,h)))
 }
 c.drawImage(paperSheets.get(id),round(x-36),round(y-32))
 onPaper=true
 const m=x+w/2,bw=min(cap||w-168,max(360,title.length*21+102,w*.50))
 c.save();c.translate(round(m-bw/2),round(y-8))
 c.lineJoin='round'
 for(let side of [false,true]){
  c.save();if(side){c.translate(bw,0);c.scale(-1,1)}
  poly([-34,26,5,24,18,73,16,82,-38,84,-21,53],'#9e1a27')
  brush(5,'#301026');poly([-17,57,-10,36,-30,30,-23,42],'#ff7632');c.restore()
 }
 poly([0,1,bw,-3,bw-13,74,16,78],'#891729');brush(7,'#250e24')
 poly([1,2,bw-2,-2,bw-14,65,15,69],'#eb351d')
 poly([1,2,bw-2,-2,bw-17,4,79,11,88,7,14,11,8,28],'#ff9234')
 poly([15,56,bw*.41,42,bw*.32,49,bw-9,34,bw-14,65,15,69],'#bf1f24')
 c.save();poly([15,10,bw-11,3,bw-14,61,18,66],'#ffffff01');c.clip()
 dots(14,9,108,64,'#ffba2d92',8);dots(bw-132,2,114,63,'#700f2d91',8,true)
 c.restore()
 for(let side of [29,bw-26])star(side,38,7,'#ffec75')
 signText(title.toUpperCase(),bw/2,36,35,bw-80,'#fffbd3','#330f29',true)
 c.restore()
}
function paperTray(x,y,w,h,hot,active){
 box(x,y+3,w,h,'#75232a70',10)
 box(x,y,w,h,active?'#682033':hot?'#784032':'#ad6532',10)
 box(x+2,y+2,w-4,h-4,active?'#ff6e1e':'#fffcce',8)
 box(x+5,y+5,w-10,h-10,active?'#ffca50':hot?'#ffdd72':'#ffda88',6)
 if(active){poly([x+4,y+12,x+11,y+5,x+w-20,y+5,x+w-72,y+10,x+14,y+10,x+4,y+24],'#fffabc')}
}

// The Encyclopedia belongs to the local player, independent of the current
// tournament. Entries are written by encounters, never by landing forecasts.
const specimens=[
 ['water','Water hazard','waterfall','The fish have started a collection of their own. You are a generous patron.','Water takes your ball and adds a penalty stroke.','A water skip can carry you another 30 yd.'],
 ['sand','Sand bunker','bunker','The marshal rakes the bunkers each morning. By noon they are full of little round dents.','Sand cuts carry by 40% and widens spread by 40%.','Sand Save or a sand club cancels both penalties.'],
 ['ridgePine','Ridge pine','ridgePine','The marshal planted this pine for shade. It has since taken up ball collecting.','A low shot can catch the branches.','Look for a clear angle past the trunk.'],
 ['bankWillow','River willow','bankWillow','The tips of its branches have been fishing longer than the keeper has.','A strike ends the flight at the tree.','Aim away from the roots on the inside bend.'],
 ['great','Great oak','great','Three caddies once linked arms around this trunk. They needed four more caddies.','A wide trunk can block the direct line.','Try an iron or use a bypass spell.'],
 ['broad','Broadleaf','broad','Its shade attracts every spectator in the valley, including the ones with terrible advice.','A strike ends the flight at the tree.','Watch the obstacle odds as you change your aim.'],
]
let journal=read('encyclopedia',{}),bookPage=-1,bookNews=[],newsUntil=0
if(!journal||typeof journal!=='object'||Array.isArray(journal))journal={}
const seenPage=i=>!!journal[specimens[i][0]]
const seenCount=()=>specimens.filter(([id])=>journal[id]).length
function discover(id){
 const i=specimens.findIndex(s=>s[0]===id)
 if(i<0||seenPage(i))return
 journal[id]={layout:layoutIndex(),course:course[0],hole:S.hole,order:seenCount()+1}
 storeData('encyclopedia',journal)
 bookNews.push(i)
}
function recordLie(o){
 if(o.waterContact||o.label=='Water')discover('water')
 if(P.spores)discover('spore')
 if(!o.penalty&&lie(o.q)=='Sand')discover('sand')
 for(let idx of [o.block,...o.broken,...(o.bypassed||[])])if(trees[idx])discover(trees[idx].pic)
}
function openBook(){
 bookPage=specimens.reduce((latest,[id],i)=>journal[id]&&(latest<0||journal[id].order>journal[specimens[latest][0]].order)?i:latest,-1)
 openMenu('encyclopedia')
}
function bookBadge(){
 const x=round(350+(W/2-175-350-168)/2)
 btn(x,27,168,54,'Encyclopedia',openBook,false,17,'Obstacle discoveries   •   I')
 if(!bookNews.length||flight||screen||overview)return
 if(!newsUntil)newsUntil=clock+3.7
 if(clock>newsUntil){bookNews.shift();newsUntil=0;return}
 let i=bookNews[0],w=260,y=122
 box(W/2-w/2,y,w,49,'#23130bea',8)
 bookImage(specimens[i][0],specimens[i][2],W/2-104,y+24,37)
 txt('Added to Encyclopedia',W/2+12,y+14,13,gold)
 txt(specimens[i][1],W/2+12,y+33,16,pale,'center',1)
 zone(W/2-w/2,y,w,49,()=>{openBook();bookPage=i;bookNews.shift();newsUntil=0})
}
function turnPage(delta){
 if(!seenCount())return
 let i=bookPage<0&&delta<0?0:bookPage
 do{i=(i+delta+specimens.length)%specimens.length}while(!seenPage(i)&&i!==bookPage)
 bookPage=i;tone(288,.07)
}
function bookKey(k){
 if(k=='i'||k=='escape'){if(bookPage>=0&&k=='escape')bookPage=-1;else closeMenu();return true}
 if(k=='arrowleft'||k=='arrowright'){
  if(seenCount())turnPage(k=='arrowright'?1:-1)
  return true
 }
 if(k=='enter'||k==' '){if(bookPage<0&&seenCount())turnPage(1);else closeMenu();return true}
 return false
}
function bookImage(id,pic,x,y,w){
 if(pic=='bunker'){
  c.save();c.translate(x,y);c.rotate(-.42)
  for(let [k,col] of [[1,'#392a1a'],[.94,'#8f562a'],[.84,'#f2bd6b'],[.73,'#ffe098']]){
   oval(-w*.18,0,w*.28*k,w*.25*k,col);oval(w*.17,w*.046,w*.29*k,w*.20*k,col)
  }
  for(let i=0;i<36;i++)dot(w*.28*sin(i*13),w*.115*cos(i*7),i%3?'#bd8039':'#ffffc1',w*.014)
  c.restore()
 }else if(w<100)itemArt(pic,x,y,w)
 else{
  c.save();c.shadowColor='#2611278c';c.shadowOffsetY=7;c.shadowBlur=8
  itemArt(pic,x,y,w)
  c.restore()
 }
}
function specimenPrint(i,x,y){
 let [id,,pic]=specimens[i],rec=journal[id],im=assets[landscapeId(rec.layout??max(0,holes.findIndex(m=>m.name===rec.course)))]
 c.save();c.translate(x,y);c.rotate(-.053)
 rect(-175,-167,355,355,'#55260f60')
 rect(-181,-181,362,362,'#b88043')
 rect(-179,-179,358,358,'#ffefbe')
 c.save();c.beginPath();c.rect(-163,-163,326,326);c.clip()
 let size=min(284,im.width-4,im.height-4)
 c.drawImage(im,round((im.width-size)/2),round((im.height-size)*.51),size,size,-164,-164,328,328)
 let vignette=c.createRadialGradient(0,0,56,0,0,231)
 vignette.addColorStop(0,'#17163808');vignette.addColorStop(1,'#150c24bc');c.fillStyle=vignette;c.fillRect(-164,-164,328,328)
 oval(0,103,100,21,'#19232a60')
 bookImage(id,pic,0,0,264)
 pix('fern',-147,138,98,67);pix('daisy',144,136,79,68)
 c.restore()
 for(let z of [-1,1]){
  c.save();c.translate(z*147,z*149);c.rotate(-PI/4)
  rect(-54,-15,108,31,'#c1904a97');rect(-53,-13,105,27,'#f6d48783');c.restore()
 }
 c.restore()
}
function showBook(panel){
 const y=panel(1120,bookPage<0?406:698,'Encyclopedia'),m=W/2,x=m-560,n=seenCount()
 if(bookPage<0){
  txt(n+' of '+specimens.length+' discoveries',m,y+111,22,gold,'center',1)
  txt(n?'Select a discovery to read the field notes.':'Meet a hazard on the course or in practice to add its picture here.',m,y+144,18)
  for(let [i,[id,name,pic]] of specimens.entries()){
   let u=m+(i-2.5)*153-67,v=y+181,unlocked=seenPage(i)
   let hot=unlocked&&zone(u,v,134,94,()=>bookPage=i)
   if(unlocked){
    paperTray(u,v,134,94,hot,false)
    bookImage(id,pic,u+67,v+37,63)
    txt(name,u+67,v+78,name.length>14?12:14,hot?gold:pale,'center',1)
   }else{
    box(u,v,134,94,'#9e69342b',8);box(u+2,v+2,130,90,'#f8dfad86',7)
    paperHeading('?',u+67,v+39,36,70,'center','#97633b')
    txt('No. '+String(i+1).padStart(2,'0'),u+67,v+74,14,fog)
   }
  }
  btn(m-110,y+301,220,55,'OK',closeMenu,true,21)
  return
 }
 let [id,name,pic,lore,rule1,rule2]=specimens[bookPage],u=x+482
 specimenPrint(bookPage,x+248,y+321)
 paperHeading(name.toUpperCase(),u,y+160,36,568)
 txt('First seen at '+journal[id].course,u,y+204,18,bookTeal,'left')
 let lines=(copy,start,size,col,bullet=false)=>{
  c.save();c.font='italic 700 '+size+'px "Avenir Next","Trebuchet MS",Arial,sans-serif'
  c.textAlign='left';c.textBaseline='middle';c.fillStyle=col
  let line='',x0=u+(bullet?25:0),v=start
  if(bullet)dia(u+6,start,6,col)
  for(let word of copy.split(' ')){
   if(c.measureText(line+word).width>520){c.fillText(line.trim(),x0,v);line='';v+=size*1.34}
   line+=word+' '
  }
  c.fillText(line.trim(),x0,v);c.restore()
  return v+size*1.34+16
 }
 let v=lines(lore,y+264,23,bookInk)
 v=lines(rule1,max(v+17,y+393),21,bookRed,true)
 lines(rule2,v,21,bookRed,true)
 rule(x+74,y+553,972)
 btn(x+60,y+585,195,68,'All entries',()=>bookPage=-1,false,19)
 if(n>1){
  btn(x+320,y+590,74,59,'‹',()=>turnPage(-1),false,30)
  btn(x+648,y+590,74,59,'›',()=>turnPage(1),false,30)
 }
 txt('No. '+String(bookPage+1).padStart(2,'0')+'    •    '+n+' / '+specimens.length,x+520,y+619,18,fog)
 btn(x+797,y+577,262,81,'OK',closeMenu,true,29)
}

// Match presentation and checked-in scores. Scores are saved relative to par.
let scoreTime=0,rivalReady=0
function rivalKey(k){
 if(k==='arrowleft'||k==='arrowright'||/^[1-3]$/.test(k))mx=my=-100
 if(k==='arrowleft'||k==='arrowright')selectedRival=3+(selectedRival+(k==='arrowleft'?2:1))%3
 if(/^[1-3]$/.test(k))selectedRival=+k+2
 if(k==='enter'||k===' ')startMatch(selectedRival)
}
function startMatch(id){
 const nine=selectedNine,team=[pickHeroes[0],id]
 travelTo(nine*9,()=>newGame(4,activeGuide,true,-1,team,nine),'',0)
}
function rivalPanel(panel){
 const m=W/2,y=panel(1012,765,'Choose your rival'),top=y+108
 for(let id=3;id<=5;id++){
  const x=m+(id-4)*303
  if(zone(x-bannerWidth/2,top-7,bannerWidth,bannerHeight+7,()=>startMatch(id),'',
   (px,py)=>bannerHit(px-x,max(0,py-top))))selectedRival=id
 }
 for(let id=3;id<=5;id++)paintBanner(id,m+(id-4)*303,top,id===selectedRival)
 txt(golfers[selectedRival][2],m,y+631,21,bookInk,'center',1)
 txt(courses[selectedNine]+'    •    '+golfers[pickHeroes[0]][0]+'    •    Click a banner or use 1–3 and Enter to tee off',m,y+679,17,bookTeal)
}
function showTally(){
 screen='tally';returnStack=[];scoreTime=clock;parts=[];undo=[];tipUntil=0
 chord([523,659,784]);checkpoint()
}
function scoreScroll(panel,settled){
 const m=W/2,two=S.players.length===2,duel=S.mode===4
 const y=panel(1120,744,settled?'Hole '+(layoutIndex()+1)+'   •   '+map.name:'Scorecard',!settled)
 const order=roundOrder(),through=Math.min(...S.players.map(p=>p.scores.length))
 const sums=S.players.map(p=>p.scores.slice(0,through).reduce((a,b)=>a+b,0))
 const lead=two?sums[1]-sums[0]:0
 const labels=two?[duel?'You':'Player 1',duel?golfers[S.heroes[1]][0]:'Player 2']:[S.mode===2?'Team':golfers[S.heroes[0]][0]]
 const colors=[bookTeal,bookRed],elapsed=settled?clock-scoreTime:10
 const complete=through===9
 const verdict=!two?(settled?(P.holed?result(P.scores.at(-1)):'Stroke limit'):'Round total'):
  through===0?'Level':!lead?(complete?'Match tied':'All square'):
  (lead>0?labels[0]:labels[1])+(duel&&lead>0?complete?' win':' lead':complete?' wins':' leads')+' by '+abs(lead)
 const rowY=y+281,left=m-462,unit=68,first=left+193,edge=first+unit*9
 const strokeTotal=p=>p.scores.reduce((a,d,i)=>a+d+holes[order[i]].par,0)
 txt(courseName()+'    •    Par '+roundPar()+'    •    '+modes[S.mode],m,y+117,18,bookTeal)
 for(let i=0;i<S.players.length;i++){
  const p=S.players[i],x=two?m+(i?1:-1)*298:m-281
  const who=S.heroes[i]
  ring(x-103,y+199,54,54,'#511b21','#f8a02f',4)
  ring(x-103,y+199,49,49,'#fff59b',i?'#50254d':'#155463',3)
  drawPose(who*4,0,1,x-103,y+250,113)
  paperHeading(two&&(!duel||i===0)?labels[i]+'  •  '+golfers[who][0]:labels[i],x-29,y+181,24,222,'left',colors[i])
  const total=strokeTotal(p)
  txt(total+' stroke'+(total===1?'':'s')+'   ('+signed(p.score)+')',x-29,y+220,21,bookInk,'left')
 }
 const cx=two?m:m+165
 if(two)signText('VS',cx,y+198,37,63,'#ffe974','#5d2235',true)
 else paperHeading(courseName()+'    /    '+P.scores.length+' of 9',cx,y+197,24,333,'center',bookRed)
 const h=two?54:62
 const rows=['Hole','Par',...labels],bottom=rowY+rows.length*h
 box(left-5,rowY-5,934,bottom-rowY+10,'#723528',10)
 box(left-2,rowY-2,928,bottom-rowY+4,'#ffdb78',8)
 rect(left,rowY,924,bottom-rowY,'#fff1c8')
 rect(left,rowY,924,h,'#532438')
 rect(left,rowY+h,924,h,'#ebc786')
 rect(first+S.hole*unit,rowY,unit,h,'#a42f25')
 rect(first+S.hole*unit,rowY+h,unit,bottom-rowY-h,'#ffb82566')
 rect(edge,rowY+h,left+924-edge,bottom-rowY-h,'#ad61201c')
 for(let i=0;i<=9;i++)rect(first+unit*i,rowY,2,bottom-rowY,'#a8613577')
 rows.forEach((label,r)=>{
  const center=rowY+(r+.5)*h,col=r===0?'#ffeaa0':r===1?bookInk:colors[r-2],p=S.players[r-2]
  if(r)rect(left,rowY+h*r,924,2,'#a8613577')
  paperHeading(label,left+17,center+1,21,159,'left',col)
  order.forEach((id,j)=>{
   const x=first+unit*(j+.5),d=p?.scores[j],fresh=settled&&S.hole===j&&d!=null
   const val=r===0?id+1:r===1?holes[id].par:d==null?'·':holes[id].par+d
   if(fresh&&elapsed<.19+(r-2)*.25)return
   c.save();c.translate(x,center)
   if(fresh)c.scale(1,clamp((elapsed-.19-(r-2)*.25)*6,0,1))
   if(d<0)ring(0,1,20,20,col,'#ffffff33',2.3)
   if(d>0){c.strokeStyle=col;c.lineWidth=2;c.strokeRect(-18,-17,36,36)}
   txt(val,0,0,r>=2?25:20,col,'center',1)
   c.restore()
  })
  txt(r===0?'Total':r===1?roundPar():strokeTotal(p),(edge+left+924)/2,center,r>=2?26:20,col,'center',1)
 })
 if(settled&&elapsed<.86){
  const line=two&&elapsed>.42?1:0,t=clamp((elapsed-.15-line*.25)/.24,0,1)
  c.save();c.globalAlpha=clamp(min(elapsed*7,(.86-elapsed)*6),0,1)
  c.translate(first+unit*(S.hole+.5)+t*20-9,rowY+(2.5+line)*h+7*sin(3*PI*t))
  c.rotate(.33+sin(t*TAU)*.08)
  poly([0,1,1,-36,10,-62,26,-79,29,-53,25,-42,18,-39,23,-37,13,-25,5,-21],'#441732')
  poly([4,-29,5,-42,14,-63,24,-73,25,-55,20,-45,13,-43,18,-38,9,-30],'#4392a1')
  poly([4,-27,6,-46,14,-63,24,-73,14,-55],'#8fe7dc')
  poly([-1,1,1,-22,7,-25,4,-11],'#793718')
  poly([2,-5,2,-21,6,-23],'#ffd662')
  c.restore()
 }
 const row=bottom+47
 for(const sign of [-1,1]){dia(m+sign*274,row,8,'#b8752d');dia(m+sign*274,row,4,'#fff2a5')}
 paperHeading(verdict,m,row,29,493,'center',lead<0?bookRed:bookTeal)
 txt(settled?(two?'Through '+through+' of 9     •     ':'')+'Hole reward   +'+(P.gain+P.gearBonus)+' gold     •     Circle under par    /    Square over par':
  'Hole rewards     •     Eagle or better  50     •     Birdie  25     •     Par  15     •     Bogey or worse  0',m,y+584,17,bookInk)
 btn(m-169,y+620,338,62,settled?complete?'View results':'Continue to Glade':'Back',settled?advanceFromCard:closeMenu,true,22)
}
// Rivals draw from a real deck. Test the same deterministic spread on
// every line, without consuming or looking ahead at the shot RNG.
function isRival(){return !titleOpen&&S?.mode===4&&S.turn===1}
function resetRival(){rivalReady=clock+.38}
function toggleRivalSpeed(){S.rivalSpeed=S.rivalSpeed===1?4:1;checkpoint()}
function lieValue(o){
 if(o.holed)return -133
 if(o.putts)return o.putts===1?-68:-17
 const d=dist(o.q,pin)
 return d+o.penalty*170+(o.block>=0?24:0)+(o.label==='Sand'?43:lie(o.q)==='Rough'?19:0)+(sporeAt(o.q)?28:0)
}
function rivalPlay(id){
 const i=P.hand.findIndex(c=>c.id===id)
 if(i<0||P.focus<cost(P.hand[i]))return false
 play(i)
 if(screen==='lock'){
  const put=P.hand.findIndex(c=>c.id>=42||c.id===6||c.id===2)
  P.draw.unshift(P.hand.splice(max(0,put),1)[0]);finishChoice()
 }
 return true
}
function rivalOptions(){
 const hand=P.hand.filter(c=>[1,2,3,6,7,8,10].includes(c.id)),options=new Map()
 function consider(j,focus,fx,ids){
  if(j===hand.length){
   const key=[fx.power.toFixed(2),fx.hops,fx.ignore,fx.echo].join()
   const old=options.get(key)
   if(!old||(1-fx.reduce)*(1+fx.extraSpread)<(1-old.fx.reduce)*(1+old.fx.extraSpread))options.set(key,{fx,ids})
   return
  }
  consider(j+1,focus,fx,ids)
  const id=hand[j].id,price=cost(hand[j])
  if(price>focus)return
  const next={...fx}
  switch(id){
   case 1:next.power+=.1;break
   case 2:next.reduce+=.1;break
   case 3:next.echo++;break
   case 6:next.ignore++;break
   case 7:next.hops++;break
   case 8:next.power+=.3;next.extraSpread+=.05;break
   case 10:next.reduce+=.5;break
  }
  consider(j+1,focus-price,next,ids.concat(id))
 }
 consider(0,P.focus,P.fx,[])
 return [...options.values()]
}
function planRivalLine(){
 const saved=P.fx,d=dist(P.ball,pin),prince=heroId()===5
 const headingTo=q=>atan2(q.y-P.ball.y,q.x-P.ball.x)
 const direct=headingTo(pin),lane=headingTo(defaultTarget())
 const angles=[direct,lane,headingTo(P.aim)]
 for(let n of [5,10,16,24,35,50,68])for(let sign of [-1,1])angles.push(direct+sign*n*PI/180)
 let dry=null,skip=null
 function evaluate(k,club,option,a,lock){
  const aim=lock?pin:{x:P.ball.x+cos(a)*max(d,100),y:P.ball.y+sin(a)*max(d,100)}
  const st=statisticsAt(k,club,aim,lock),center=landing(st,0,0)
  if(center.penalty||center.block>=0&&dist(center.q,P.ball)<1)return
  const scores=[],bounce=center.princeHop&&center.block<0
  let risk=0,goodSkips=0
  for(const [x,y] of planningSamples){
   const o=landing(st,x,y)
   if(o.penalty)risk++
   if(o.princeHop&&!o.penalty&&o.block<0)goodSkips++
   scores.push(lieValue(o))
  }
  scores.sort((x,y)=>x-y)
  const n=scores.length,balls=1+st.echo
  let value=0
  for(let i=0;i<n;i++)value+=scores[i]*((1-i/n)**balls-(1-(i+1)/n)**balls)
  const danger=(risk/n)**balls
  value+=danger*64+st.radius*.035+option.ids.length*.03
  const plan={value,danger,k,id:club.id,aim,lock,ids:option.ids,bounce,goodSkips}
  if(bounce){
   if(danger<=.18&&goodSkips/n>=.2&&(!skip||value<skip.value))skip=plan
  }else if(!dry||value<dry.value)dry=plan
 }
 try{
  for(const option of rivalOptions()){
   P.fx=option.fx
   for(const k of [0,1,2])for(const id of P.racks[k]){
    const club=clubBook[id],st=statisticsAt(k,club,pin,true)
    const reach=st.travel+st.hops*hopYards
    if(reach>d+48||reach<d-285&&k!==0)continue
    if(st.short){if(!st.hops)evaluate(k,club,option,direct,true);continue}
    for(const a of angles)evaluate(k,club,option,a,false)
    // Search the far edges of ponds and crossing streams between the
    // coarse lines. Only open a new candidate if the bounce gets out.
    if(prince){
     for(let deg=-40;deg<=40;deg+=2){
      const a=direct+deg*PI/180
      const first=st.travel-st.roll
      const wet=lie({x:P.ball.x+cos(a)*first,y:P.ball.y+sin(a)*first})==='Water'
      if(wet)evaluate(k,club,option,a,false)
     }
    }
   }
  }
 }finally{P.fx=saved}
 // A close decision favors his signature play. Never chase a splash
 // that is likely to cost a stroke or give up a better dry approach.
 const best=skip&&(!dry||skip.value<=dry.value+1.5)?skip:dry
 const plan=best||{k:P.club,id:P.selected[P.club],aim:P.aim,lock:P.approach,ids:[],bounce:false}
 return {...plan,dryValue:dry?.value,skipValue:skip?.value}
}
function prepareRival(){
 const cards=[]
 function cast(id){if(rivalPlay(id))cards.push(id)}
 cast(9)
 if(P.hand.some(c=>c.id===5)&&!P.hand.some(c=>[1,3,8,10].includes(c.id)))cast(5)
 if(P.focus>=2)cast(4)
 cast(9)
 const plan=planRivalLine()
 for(const id of plan.ids)cast(id)
 P.club=plan.k;P.selected[plan.k]=plan.id;P.aim={...plan.aim};P.approach=plan.lock;P.full=false
 P.plan={cards,bounce:plan.bounce}
 undo=[];parts=[];updateView();checkpoint()
 return plan
}
function stepRival(){
 if(journey||flight||travel)return
 if(screen==='pick'){
  settle(choices.reduce((a,b)=>lieValue(a)<=lieValue(b)?a:b));return
 }
 if(screen||clock<rivalReady)return
 if(!P.plan){prepareRival();rivalReady=clock+1.15/S.rivalSpeed;return}
 swing()
}
function rivalHud(){
 const who=heroId(),m=W/2,name=golfers[who][0],s=stats()
 frame(30,27,475,81,false,true)
 drawPose(who*4,0,1,82,102,75)
 txt(name,131,53,25,gold,'left',1)
 txt(golfers[who][1],131,83,18,cream,'left')
 txt('Hole '+(layoutIndex()+1)+'   •   '+map.name+'   •   Par '+par,m,59,22,pale,'center',1)
 btn(W-221,31,186,61,S.rivalSpeed===1?'Speed up   »':'Normal speed',toggleRivalSpeed,true,19)
 if(flight&&!flight.putting&&clock-flight.start<contactTime+.64)swingCloseup(33,146,232,289,flight.st)
 const cue=journey?sceneCaption()||'Walking to the ball':flight?.putting?'Putting':!P.plan?'Reading the fairway':P.plan.bounce?'Water skip attempt':s.short?'Pin approach':clubs[P.club]+'   •   '+fmt(s.travel+s.hops*hopYards)+' yd'
 const detail=P.plan?P.plan.cards.map(id=>spells[id][0]).join('   •   ')||'No cards played':P.hand.length+' cards in hand   •   '+P.focus+' Focus'
 frame(m-397,H-172,794,126,false,true)
 txt('Shot '+(P.shotsTaken+(flight?.putting||journey?.win&&P.autoPuts?0:1))+'     •     '+cue,m,H-136,26,aqua,'center',1)
 txt(detail,m,H-93,18,cream)
 txt('Your score this hole   •   '+S.players[0].strokes,m,H-23,17,pale)
}

let sx=2,sy=2,ox=0,oy=0
function screenPos(p){return {x:ox+p.x*sx,y:oy+p.y*sy}}
function worldPos(x,y){return {x:(x-ox)/sx,y:(y-oy)/sy}}
function ring(x,y,w,h,stroke,fill,thick=2,dashed=false){
 c.beginPath();c.ellipse(x,y,max(1,w),max(1,h),0,0,TAU)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=thick;c.strokeStyle=stroke;if(dashed){c.setLineDash([9,7]);c.lineDashOffset=-clock*10}c.stroke();c.setLineDash([])}
}
function label(s,x,y,w=92,col=pale){
 x=clamp(x,w/2+5,W-w/2-5);y=clamp(y,101,H-271)
 box(x-w/2-2,y-19,w+4,39,'#121427',7)
 box(x-w/2,y-17,w,35,'#d39b59',6)
 box(x-w/2+1.5,y-15.5,w-3,32,'#151b32',5)
 txt(s,x,y,18,col)
}
function flag(x,y){
 c.save();c.translate(x,y)
 oval(5,1,10,2,'#31381588')
 oval(0,-.5,6,2.8,'#fcffbc');oval(0,0,5,2.35,'#20142a')
 ln(0,-1,0,-42,'#281329',3.6)
 ln(-.2,-1,-.2,-42,'#fffae0',1.55)
 c.lineJoin='round'
 c.beginPath();c.moveTo(1,-40);c.quadraticCurveTo(7,-43,14,-38)
 c.quadraticCurveTo(20,-34,28,-35);c.quadraticCurveTo(17,-31,13,-29)
 c.quadraticCurveTo(6,-28,1,-24);c.closePath()
 brush(2.6,'#43152a');flood('#fc3931')
 poly([1,-39,8,-40,16,-36,7,-38,2,-33],'#ffad36')
 poly([2,-26,5,-33,7,-30,19,-34,13,-30,7,-29],'#b81b2d')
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
function spellRing(g,r,data){
 c.save();c.translate(g.x,g.y);c.scale(1,Y)
 let size=clamp(r/82,.45,1.13),within=r
 ring(0,0,r,r,'#1a385e91','#14536e38',4)
 if(r<10){ring(0,0,r,r,'#e3ffff',null,2);c.restore();return}
 // Shade the 70% region without covering the cup or the one-putt guide.
 if(r>=22)ring(0,0,r*.5,r*.5,'#90faffb0','#7ceefe24',1.3)
 for(let [u,v] of data.targets)dot(u*r,v*r,'#ff6041a3',max(2.4,r*.036))
 r+=16*size
 c.beginPath();c.arc(0,0,r,0,TAU);c.arc(0,0,within,0,TAU,true);c.fillStyle='#14304cce';c.fill()
 c.shadowBlur=8;c.shadowColor='#00ffff'
 ring(0,0,r,r,'#affeef',null,2.3)
 ring(0,0,within,within,'#83ffff',null,1.4)
 c.shadowBlur=0
 ring(0,0,within-3,within-3,'#e4fffcaa',null,1)
 let n=r<40?12:r<72?20:28
 for(let i=0;i<n;i++){
 c.save();c.rotate(i*TAU/n+clock*.079);c.translate(0,-r+8*size);c.scale(size,size)
 if(i%(n/4)==0){dia(0,0,6,'#ffcc68');dia(0,0,3,'#fff9cc')}
 else{c.strokeStyle=i%3?'#b1fffc':'#fff6ba';c.lineWidth=1.48;c.lineCap='round'
 for(let pen of runes[i%12]){c.beginPath();for(let j=0;j<pen.length;j+=2)c.lineTo(pen[j],pen[j+1]);c.stroke()}}
 c.restore()
 }
 for(let i=0;i<4;i++){
 c.rotate(PI/2);c.save();c.translate(0,-r);c.scale(size,size)
 poly([-9,1,0,-12,9,1,0,12],'#432949');poly([-7,0,0,-10,7,0,0,10],'#ffde7c')
 dia(0,0,5,'#15bfdc');dia(0,-1,2,'#fffde3');c.restore()
 }
 for(let j=0;j<12;j++){let t=(clock*.3+j*2.4),d=r+6+5*sin(t*5);star(cos(t)*d,sin(t)*d,1.5+sin(j+clock*4),'#defbff')}
 c.restore()
}
function cameraStep(dt){
 let a=1-Math.exp(-dt*(journey?7.5:8.2))
 for(let k of ['x','y','z']){cam[k]+=(camGoal[k]-cam[k])*a;if(abs(camGoal[k]-cam[k])<.001)cam[k]=camGoal[k]}
 sx=sy=cam.z;ox=round(W/2-cam.x*sx);oy=round(H/2-cam.y*sy)
}
function boardPos(o,t,st){
 for(const arc of o.arcs){
  const time=legDuration(arc,st)
  if(t<=time){
   const f=clamp(t/(time||1),0,1)
   return pointOnArc(arc,arc.end*(arc.phase==='roll'?1-(1-f)**2:f))
  }
  t-=time
 }
 return {...o.points.at(-1),height:0}
}
// A short trail follows the real flight, including height and spin.
function flightTrail(o,t,st){
 const len=min(t,.23),steps=12
 c.save();c.lineCap='round';c.strokeStyle='#ebffff'
 let a=boardPos(o,t-len,st)
 for(let j=1;j<=steps;j++){
  const u=j/steps,b=boardPos(o,t-len*(1-u),st)
  c.globalAlpha=.78*u*u;c.lineWidth=.8+2*u
  c.beginPath()
  c.moveTo(ox+a.x*sx,oy+(a.y-a.height)*sy)
  c.lineTo(ox+b.x*sx,oy+(b.y-b.height)*sy)
  c.stroke();a=b
 }
 c.restore()
}
function ballSprite(p,r=3){magicBall(p,{ballId:orb().id,heat:0},'',0,r)}
function minimap(st){
 const x=26,y=154,w=232,bounds=map.box
 const h=min(384,H-(P.contract==null?641:697),max(134,round(232*bounds.h/bounds.w)))
 if(flight&&clock-flight.start<contactTime+.64){
  swingCloseup(x,y,w,max(h+47,227),flight.st)
  return
 }
 const centre=500,mid=450
 const l=min((w-14)/bounds.w,(h-14)/bounds.h)
 frame(x,y,w,h)
 c.save();c.beginPath();c.rect(x+5,y+5,w-10,h-10);c.clip()
 c.translate(x+w/2,y+h/2);c.scale(l,l);c.translate(-centre,-mid)
 c.imageSmoothingEnabled=true
 pineView(miniField)
 for(const [idx,u] of trees.entries())if(!P.broken.includes(idx))pineObstacle(u)
 for(const f of features){
  dia(f.x,f.y,4.8/l,ink);dia(f.x,f.y,3.5/l,'#ec78ff')
 }
 const q=P.ball
 const shot=flight||journey?null:landing(st,0,0)
 if(shot){
  c.beginPath()
  for(const arc of shot.arcs)for(let j=0;j<=32;j++){
   const p=pointOnArc(arc,arc.end*j/32)
   c.lineTo(p.x,p.y)
  }
  c.strokeStyle=shot.block>=0?'#ff9b6a':'#fffef1d6';c.lineWidth=1.4/l;c.stroke()
  const center=shotCenter(st,shot)
  ring(center.x,center.y,st.radius,st.radius,'#c2ffff','#34dcff4d',1.6/l)
  const p=shot.final
  dia(p.x,p.y,4/l,ink);dia(p.x,p.y,2.8/l,shot.block>=0?'#ff7651':gold)
 }
 if(scouting){
  const a=worldPos(270,100),b=worldPos(W-250,H-245)
  c.lineWidth=1.6/l;c.strokeStyle=cream;c.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)
 }
 c.translate(pin.x,pin.y);c.scale(1/l,1/l)
 rect(-1,-16,2,17,cream);poly([0,-17,13,-13,0,-9],'#ff4124')
 oval(0,0,2,2,ink)
 oval((q.x-pin.x)*l,(q.y-pin.y)*l,5,5,ink)
 oval((q.x-pin.x)*l,(q.y-pin.y)*l,3,3,cream)
 c.restore()
 zone(x,y,w,h,()=>{
  scouting=false
  const p={x:centre+(mx-x-w/2)/l,y:mid+(my-y-h/2)/l}
  aim(dist(p,pin)<10/l?pin:p);updateView();checkpoint()
 },'Click the map to aim')
 btn(x,y+h+9,w,40,overview?'Close map':'Full hole',toggleMap,false,16,'M')
 btn(x,y+h+57,w,40,scouting?'Back to ball':'Scout ahead',()=>scouting?returnView():scoutAhead(st),scouting,16,'Scroll or use arrow keys to explore')
 if(shot&&!scouting)flightProfile(x,y+h+111,w,st,shot)
}
// A side view makes the change of elevation readable even when the
// overhead shot is headed due north. Sample the actual centre flight.
function flightProfile(x,y,w,st,shot){
 const blocked=shot.block>=0
 const col=blocked?'#ff9b6a':aqua
 const h=88,v=y+h-12,span=w-28
 frame(x,y,w,h)
 const last=shot.arcs.at(-1)
 const status=blocked?shot.label+' hit  •  '+round(pointOnArc(last,last.end).height)+' yd high':'Apex   '+fmt(st.peak)+' yd'
 txt(status,x+w/2,y+21,blocked?15:16,col)
 const scale=39/max(40,st.peak)
 rect(x+14,v,span,2,'#9eaa72')
 const range=shot.arcs.reduce((sum,a)=>sum+a.D,0)||1
 let start=x+14
 for(const leg of shot.arcs){
  const width=span*leg.D/range
  for(const ob of trees){
   let entry=1,exit=0
   for(let i=0;i<=72;i++){
    let a=pointOnArc(leg,i/72)
    if((ob.segments||[ob]).some(q=>dist(a,q)<=q.r)){entry=min(entry,i/72);exit=i/72}
   }
   if(entry>exit)continue
   const height=ob.height*scale,wide=max(3,(exit-entry)*width)
   rect(start+entry*width,v-height,wide,height,ob.kind==='tree'?'#6cab4e':'#aa8c6a')
  }
  c.beginPath()
  for(let j=0;j<=60;j++){
   const t=j/60*leg.end
   c.lineTo(start+width*t,v-2-pointOnArc(leg,t).height*scale)
  }
  c.strokeStyle=leg.phase==='roll'?gold:col;c.lineWidth=2.5;c.stroke()
  start+=width*leg.end
 }
 oval(start,v-2-pointOnArc(last,last.end).height*scale,3,3,pale)
 zone(x,y,w,h,()=>openMenu('terrain'),'Center flight   •   Actual impact varies with spread')
}
function scoutAhead(st){
 scrollHole(st.a.y*282,st.a.x*282)
 if(!map.pineglass){
  const t=par===3||dist(st.goal,pin)<st.radius+42?pin:st.goal
  const b=map.box
  camGoal.x=clamp(t.x,b.x,b.x+b.w)
  camGoal.y=clamp(t.y+H*.115/camGoal.z,b.y,b.y+b.h)
  return
 }
 // This par three fits from the bank to the back of the green in one view.
 camGoal.x=map.box.x+map.box.w*.5
 camGoal.y=pin.y+H*.15/camGoal.z
}
function toggleMap(){keyPulse=null;scouting=false;overview=!overview;updateView()}
function drawAim(st){
 let r=st.radius*sx
 // Project the centre sample from the same collision solver used during playback.
 const o=landing(st,0,0),blocked=o.block>=0
 const center=shotCenter(st,o),g=screenPos(center),impact=screenPos(st.base),projected=[]
 spellRing(g,r,predict(st))
 for(let arc of o.arcs){
  c.save();c.lineCap='round';c.lineJoin='round'
  for(let layer=0;layer<3;layer++){
   c.beginPath()
   for(let j=0;j<=62;j++){
    let u=pointOnArc(arc,arc.end*j/62),p=screenPos(u)
    if(layer)p.y-=u.height*sx
    if(layer===2)projected.push(p)
    c.lineTo(p.x,p.y)
   }
   c.lineWidth=[2,5.5,2.8][layer]
   c.strokeStyle=layer==0?'#fff7bdca':layer==1?'#101628a9':blocked?'#ff9b6a':arc.phase==='roll'?'#fff194':'#aefffb'
   c.setLineDash(layer?[]:[4,7]);c.stroke()
  }
  c.restore()
  if(blocked&&arc.end<1){
   const p=projected.at(-1)
   dia(p.x,p.y,10,'#261a2b');dia(p.x,p.y,8,'#ff603c');dia(p.x,p.y,4,'#ffdeb0')
  }
 }
 if(o.arcs.length>1&&!blocked){let p=screenPos(o.points.at(-1));ring(p.x,p.y,6,6,pale,aqua,2)}

 // Keep the yardage tags off the ball, trajectory and impact marker.
 let carryTag=null
 function tagPosition(center,offset,side,y){
  let best=Infinity,p
  const ball=screenPos(P.ball)
  for(const dy of [0,-46,46])for(const sign of [side,-side]){
   const x=center.x+sign*offset,v=clamp(y+dy,143,H-314)
   let cost=(dy?2:0)+(sign===side?0:.3)
   if(x<317||x>W-295)cost+=45
   if(abs(x-ball.x)<96&&v>=ball.y-98&&v<=ball.y+40)cost+=24
   if(abs(x-impact.x)<68&&abs(v-impact.y)<32)cost+=22
   if(carryTag&&abs(x-carryTag.x)<111&&abs(v-carryTag.y)<46)cost+=48
   if(dist(g,{x,y:v})<r+61)cost+=14
   if(projected.some(q=>abs(q.x-x)<56&&abs(q.y-v)<24))cost+=12
   for(const ob of trees){
    const q=screenPos(ob),size=ob.r*1.55*sx
    if(abs(x-q.x)<54+size&&v>q.y-23-size*1.45&&v<q.y+20+size*.46)cost++
   }
   if(cost<best){best=cost;p={x,y:v}}
  }
  return p
 }
 if(dist(center,pin)>6){
 ring(g.x,g.y,10,10,'#25384c',null,4);ring(g.x,g.y,10,10,'#fffffa',null,2)
 rect(g.x-16,g.y-1,32,2,cream);rect(g.x-1,g.y-16,2,32,cream)
 carryTag=tagPosition(g,r+84,g.x>W*.61?-1:1,g.y+20)
 label(fmt(dist(P.ball,center))+' yd',carryTag.x,carryTag.y,98,gold)
 }
 // Keep the original line visible for a shaped shot.
 if((st.bend.x||st.bend.y)&&!blocked){
  ring(impact.x,impact.y,4,4,'#ffe290',null,1.6)
  dia(g.x,g.y,8,ink);dia(g.x,g.y,6,gold)
 }
 let p=screenPos(pin)
 if(!overview&&p.y>120&&p.y<H-260&&p.x>252&&p.x<W-252){
 const gap=max(124,onePutt()*sx+65,r+81-dist(p,g))
 const tag=tagPosition(p,gap,p.x>W*.61?1:-1,p.y-34)
 label(fmt(dist(P.ball,pin))+' yd',clamp(tag.x,338,W-301),tag.y,98)
 }
}
function statusInfo(){
 let y=(S.practice?197:157)+60+forecast.rows.length*29
 if(collapsedOdds)y=S.practice?195:155
 let ls=[]
 if(P.spores)ls.push(['Spores','−30% carry   +30% spread','#c5f875'])
 specialRows(ls)
 if(boss)ls.push(['Curse',curse[day],'#e4b9ff'])
 for(let [a,b,col] of ls){
 box(W-243,y,217,60,'#12192ef5',6);txt(a,W-134,y+17,17,col);txt(b,W-134,y+41,15,cream);y+=65
 }
 if(flight||screen)return
 for(let e of features){
 let b=screenPos(e)
 if(b.x<0||b.x>W||b.y<85||b.y>H-249)continue
 if(hypot(mx-b.x,my-b.y)<max(15,sx*12)){
 const t='Poison mushroom   •   Rest beside it for −30% carry and +30% spread'
 let w=t.length*8.7+37,u=clamp(b.x,w/2+20,W-w/2-20),v=clamp(b.y-82,115,H-300)
 box(u-w/2,v-17,w,36,'#141932fa',6);txt(t,u,v,16,pale)
 }
 }
}
// Draw the true collision edge when it can affect the shot. A fallen log is
// a row of overlapping circles. Round line caps trace the same footprint.
function obstacleEdge(o){
 const line=clamp(1.5/sx,.55,1.5)
 if(!o.segments){ring(o.x,o.y,o.r,o.r,'#ffe2a5ca','#f49e281f',line,true);return}
 const a=o.segments[0],b=o.segments.at(-1)
 c.save();c.translate(a.x,a.y);c.rotate(atan2(b.y-a.y,b.x-a.x))
 c.beginPath();c.arc(0,0,o.r,PI/2,PI*1.5);c.arc(dist(a,b),0,o.r,-PI/2,PI/2);c.closePath()
 c.fillStyle='#f49e281f';c.fill();c.setLineDash([4,4]);c.lineWidth=line;c.strokeStyle='#ffe2a5ca';c.stroke()
 c.restore()
}
function drawLandscape(){pineView()}
function drawCourseObject(u){pineObstacle(u)}
function world(){
 let st=stats(),b=screenPos(P.ball),t=flight?clock-flight.start:0
 let marker=journey?.mode==='reaction'?null:journey?.o?.q||P.ball
 c.save();c.translate(ox,oy);c.scale(sx,sy)
 drawLandscape()
 for(let [x,y,v] of water){
  if(y*sy+oy>H||y*sy+oy<0||x*sx+ox<0||x*sx+ox>W)continue
  const a=sin(clock*1.65+v+y)
  if(a>.82)surfGlint(x+sin(clock+v),y,1.7,'#bbffffa5')
 }

 for(let [i,u] of trees.entries()){
 if(P.broken.includes(i))continue
 if(!flight&&!journey&&!screen&&!u.peak){
  const visible=(!scouting&&predict(st).hits[i]>0)||dist(worldPos(mx,my),u)<u.r*1.25
  if(visible)obstacleEdge(u)
 }
 const log=u.kind==='log',proximity=log?24:u.r*1.9
 if(marker&&dist(marker,u)<proximity||dist(P.ball,u)<(log?24:1.8*u.r))c.globalAlpha=log?.5:.44
 drawCourseObject(u)
 c.globalAlpha=1
 }
 for(let e of features){
 if(!journey&&!flight&&dist(P.ball,e)<26)c.globalAlpha=.54
 drawFeature(e);c.globalAlpha=1
 }
 pineGuide(st);pinePin()
 c.restore()
 weather()
 // A target on the near edge of the green must stay visible over a tall golfer.
 if(!flight&&!journey&&screen!='pick'){
 if(!scouting)drawAim(st)
 else{
  let pt=screenPos(pin)
  const side=map.pineglass?W/2+min(289,W/2-325):null
  if(pt.y>98&&pt.y<H-260)label(fmt(dist(P.ball,pin))+' yd',side??pt.x+91,pt.y,96)
  let h=H*.425,pt2=worldPos(W*.5,h)
  let ahead=round(dist(pt2,P.ball))
  ln(W/2-18,h,W/2+18,h,cream,1);ln(W/2,h-18,W/2,h+18,cream,1)
  const tagY=side&&abs(pt.y-h)<46?h+49:h
  label(ahead+' yd',side??W/2+93,tagY,104,gold)
 }
}
 if(flight?.st&&t>contactTime&&dist(flight.st.base,flight.st.goal)*sx>2){
  const p=screenPos(flight.st.base),r=flight.st.radius*sx
  ring(p.x,p.y,r,r,'#0d223c88',null,3)
  ring(p.x,p.y,r,r,'#adfff2dc',null,1.5)
 }
 if(!flight?.putting)golfer(b,flight?.st||st,t)
 if(flight?.putting){
 const putt=t/puttTime
 let a=clamp((putt-.15)/.65,0,1),from=flight.from,to=flight.first
 if(putt>.91&&P.autoPuts==2){from=flight.first;to=pin;a=clamp((putt-.96)/.54,0,1)}
 let k=1-(1-a)**2
 if(a==1&&to==pin){if(!flight.chimed){chord([784,988]);flight.chimed=true}}
 else ballSprite({x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k})
 }else if(flight&&t>contactTime){
 let dt=t-contactTime
 for(let [i,o] of flight.opts.entries()){
 let at=boardPos(o,dt,flight.st)
 const prev=boardPos(o,max(0,dt-.02),flight.st)
 const dir=atan2(at.y-at.height-prev.y+prev.height,at.x-prev.x)
 const duration=flightDuration(o,flight.st),hit=dt>=duration
 if(o.label==='Water'&&hit){
  const p=screenPos(o.final),u=clamp((dt-duration)/.28,0,1)
  ring(p.x,p.y,4+u*25,2+u*11,'#a4f3ff','#3ecdf28c',1.7)
  for(let k=0;k<9;k++){
   const dx=cos(k*3.5)*23*u,dy=sin(k*3.5)*10*u-82*u*(1-u)
   dot(p.x+dx,p.y+dy,k%2?cream:aqua,3)
  }
  continue
 }
 if(hit&&dt-duration>.26)magicBall(at,{ballId:flight.st.ballId,heat:0},'',0,3,i>0)
 else{
  if(!hit&&(flight.st.bend.x||flight.st.bend.y))flightTrail(o,dt,flight.st)
  const shadow=screenPos(at)
  oval(shadow.x,shadow.y,4,2,'#13142180')
  magicBall({...at,y:at.y-at.height},flight.st,hit?'hit':'fly',dir,3.85+(hit?0:1.3*at.height/apexByClub[0]),i>0)
 }
 }
 if(!flight.hit){flight.hit=true;tone(820,.11,0,'triangle',.13,100);tone(1860,.23,.012,'sine',.055,970)}
 }else if(marker&&screen!='pick'){
 if(journey)ballSprite(marker,3)
 else magicBall(marker,flight?.st||st,'ready',0,overview?2.15:clamp(sx*.92,2.3,3.15))
 }
 if(flight&&!flight.putting&&t>contactTime&&t<contactTime+.3){let a=(t-contactTime)/.3;for(let j=0;j<16;j++){let u=j*4.4;c.globalAlpha=1-a;star(b.x+cos(u)*a*50,b.y+sin(u)*a*35,3,gold)}c.globalAlpha=1}
 rect(0,0,W,126,grad(0,0,0,126,['#07112863','#07112800']))
}
let lastTimestamp=0
function render(now){
 let elapsed=lastTimestamp?max(0,(now-lastTimestamp)/1000):0,dt=min(.06,elapsed);lastTimestamp=now;clock=now/1000;ease=1-Math.exp(-dt*16)
 if(travel){
  if(travelFrame()){requestAnimationFrame(render);return}
  elapsed=dt=0
 }
 if(titleOpen){renderTitle();handPointer();requestAnimationFrame(render);return}
 if(!screen&&!travel)courseTime+=elapsed
 if(isRival()){
  if(flight)flight.start-=elapsed*(S.rivalSpeed-1)
  elapsed*=S.rivalSpeed
 }
 if(!screen&&journey)advanceScene(elapsed)
 if(flight?.putting){
 if(clock-flight.start>=flight.len){
  const putt=flight;flight=null
  reactToShot(putt,true,()=>endHole(true),true)
 }
 }else if(flight&&clock-flight.start>contactTime+max(.78,flight.len+.24))finishFlight()
 if(isRival())stepRival()
 cameraStep(dt)
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.imageSmoothingEnabled=false
 buttons=[];hover='';hoverCard=-1;showHint=''
 rect(0,0,W,H,'#10162b')
 // Finish bridge travel before deciding which scene and controls to draw.
 if(screen==='reward'&&P.marketTab<0&&bazaar)marketMotion(dt)
 if(travel){travelFrame();requestAnimationFrame(render);return}
 let atShop=screen=='reward'||returnStack.includes('reward')
 if(!atShop)world();else shopScenery(dt)
 if(isRival())rivalHud()
 else if(screen!='pick'&&!atShop){
 let old=mx;if(screen||flight||journey)mx=-1000
 if(flight?.putting){
 frame(W/2-206,H-185,412,97,false,true)
 txt(P.autoPuts+' automatic putt'+(P.autoPuts==2?'s':''),W/2,H-150,27,pale,'center',1)
 txt(fmt(yards(P.ball,pin))+' yd from the cup   •   '+onePutt()+' yd circle',W/2,H-114,17,gold)
 }else if(journey){
 let s=sceneCaption()
 if(s){let w=s.length*11+68;frame((W-w)/2,H-133,w,60);txt(s,W/2,H-103,19,pale)}
 }else{
 top();bottom()
 if(!screen){minimap(stats());if(!flight){oddsPanel();statusInfo()
  if(overview){
   const w=min(740,map.hint.length*9+50)
   box(W/2-w/2,H-295,w,37,'#091227eb',7);txt(map.hint,W/2,H-277,17,cream)
  }
 }}
 }
 mx=old
 }
 if(screen&&!isRival()){buttons=[];hover='';showHint='';modal()}
 if(!isRival()&&!screen&&!overview&&tipUntil>clock&&!journey&&!flight){let w=min(W-40,tip.length*9+64),y=H-298;box(W/2-w/2,y,w,41,'#10152df5',8);txt(tip,W/2,y+20,17,pale)}
 if(showHint){let w=showHint.length*9+40,x=clamp(mx,15+w/2,W-w/2-15),y=my>H-85?my-61:my+35;box(x-w/2,y,w,38,'#10142df5',6);txt(showHint,x,y+18,16)}
 parts=parts.filter(a=>clock-a.start<(a.type=='win'?1.85:.74))
 for(let a of parts){
 let win=a.type=='win',p=(clock-a.start)/(win?1.85:.74)
 for(let j=0;j<(win?100:22);j++){
 let v=j*2.39,r=win?420+150*cos(v*3):74+38*sin(v*4)
 let x=a.x+cos(v)*r*(1-(1-p)**3),y=a.y+(win?355*p*p-170:-90*p)+sin(v)*r*p
 c.globalAlpha=1-p;star(x,y,win?4:3,j%3?a.col:pale)
 }
 c.globalAlpha=1
 }
 handPointer()
 requestAnimationFrame(render)
}
function resize(){
 let a=window.innerWidth,b=window.innerHeight
 rotated=b>a*1.14;if(rotated)[a,b]=[b,a]
 let aspect=a/b
 W=round(max(1440,900*aspect));H=round(max(900,1440/aspect))
 let d=min(2,window.devicePixelRatio||1)
 canvas.width=round(a*d);canvas.height=round(b*d);canvas.style.width=a+'px';canvas.style.height=b+'px';canvas.style.transform='translate(-50%,-50%)'+(rotated?' rotate(90deg)':'');if(P&&!journey){updateView();cam={...camGoal}}
}
function launch(){
 loadIllustrations()
 resize()
 showTitle()
 requestAnimationFrame(render)
}

// Large outlined golf glove. Its index fingertip is the pointer hotspot.
function handPointer(){
 canvas.style.cursor='none'
 if(mx<0||my<0)return
 c.save();c.translate(round(mx),round(my));c.scale(1.16,1.16)
 let p=[-2,1,0,-2,5,-2,7,1,7,12,12,12,14,15,19,15,21,18,26,18,28,21,28,32,24,39,23,44,3,44,2,39,-10,26,-10,22,-7,20,-4,21,-2,24]
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()
 c.lineWidth=4;c.strokeStyle='#150f20';c.stroke();c.fillStyle=down?'#ffdb93':'#fff9dc';c.fill()
 for(let [x,y] of [[7,13],[14,16],[21,18]])rect(x,y,2,7,'#543640')
 rect(3,36,21,7,'#185675');rect(4,36,19,2,gold);dia(14,40,3,gold)
 c.restore()
}

function pointer(e){
 let a=window.innerWidth,b=window.innerHeight
 mx=W*(rotated?e.clientY/b:e.clientX/a);my=H*(rotated?1-e.clientX/a:e.clientY/b)
}
function unlock(){
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume()}catch{}
}
canvas.addEventListener('pointermove',e=>{pointer(e);if(down&&!isRival()&&!screen&&!flight&&!journey&&my<H-240)aim(worldPos(mx,my))})
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();if(travel){travel.skip=true;return}if(isRival()){pointer(e);if(e.isPrimary&&!e.button&&hit(W-221,31,186,61))toggleRivalSpeed();return}if(journey){speedUp=true;return}if(flight||e.button>0||!e.isPrimary)return;unlock();pointer(e)
 let b=buttons.slice().reverse().find(overButton)
 if(b){tone(440,.055,0,'sine',.025);buttons=[];b.fn();return}
 if(screen=='reward'&&P.marketTab<0){marketClick();return}
 if(!screen&&my<H-237){down=true;aim(worldPos(mx,my));canvas.setPointerCapture(e.pointerId)}
})
function release(e){if(down){down=false;scouting=false;updateView();checkpoint()}if(e.pointerType=='touch')mx=my=-999}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
canvas.addEventListener('pointerleave',()=>{if(!down)mx=my=-999})
canvas.addEventListener('wheel',e=>{
 if(isRival()||travel||screen||flight||journey||e.ctrlKey)return
 e.preventDefault()
 const unit=(e.deltaMode==1?29:e.deltaMode==2?350:1)*1.32
 let dx=e.deltaX||0,dy=e.deltaY||0
 if(e.shiftKey&&!dx){dx=dy;dy=0}
 if(rotated)[dx,dy]=[dy,-dx]
 scrollHole(clamp(dy*unit,-400,400),clamp(dx*unit,-400,400))
},{passive:false})
window.addEventListener('resize',resize)
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||flight&&!isRival())return
 let k=e.key.toLowerCase()
 if(travel){e.preventDefault();if(!e.repeat&&(k===' '||k==='enter'))travel.skip=true;return}
 if(titleOpen){if(!e.repeat){unlock();titleKey(k)}e.preventDefault();return}
 if(isRival()){if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)toggleRivalSpeed()}return}
 if(screen==='tally'){if([' ','enter','escape'].includes(k)){e.preventDefault();if(!e.repeat)advanceFromCard()}return}
 if(journey){if(k==' '||k=='enter'){e.preventDefault();speedUp=true}return}
 if(screen=='encyclopedia'&&e.repeat&&!k.startsWith('arrow'))return
 if(screen=='encyclopedia'&&bookKey(k)){e.preventDefault();return}
 if(k=='i'&&(!screen||screen=='menu'||screen=='reward'&&P.marketTab<0)){if(!e.repeat)openBook();return}
 if(screen=='reward'&&P.marketTab===1){
  if(e.repeat&&!k.startsWith('arrow'))return
  if(keeperKey(k)){e.preventDefault();return}
 }
 if(screen=='reward'&&P.marketTab<0){
 if(['a','w','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){moveKeys.add(k);e.preventDefault();return}
 if(e.repeat)return
 if(['e',' ','enter'].includes(k)){e.preventDefault();let ob=marketNear();if(ob)visit(ob.id);else if(!bazaar.crossing&&bazaar.y>875)departMarket();return}
 if(k=='n'){departMarket();return}
 }
 if(e.repeat&&!k.startsWith('arrow'))return
 unlock()
 if(k=='p'&&(!screen||screen=='menu')){openMenu('atlas');return}
 if(k=='escape'){if(!screen&&scouting)return returnView();screen?closeMenu():openMenu('menu');return}
 if(['new','golfer','opponent','modes'].includes(screen)){e.preventDefault();titleKey(k);return}
 if(screen==='atlas'){practiceKey(k);return}
 if(screen==='routes'&&['1','2'].includes(k)){const line=routeChoices()[+k-1];if(line)takeLine(line);return}
 if(screen){if(screen=='pick'&&choices[+k-1])settle(choices[+k-1]);return}
 if(k==' '||k=='enter'){e.preventDefault();swing()}
 else if(k=='q'||k=='e')changeClub(P.club+(k=='e'?1:-1))
 else if(k=='z')revert()
 else if(k=='m')toggleMap()
 else if(k=='l')openMenu('routes')
 else if(k=='d')openMenu('deck')
 else if(k=='b')bagOpen()
 else if(k=='['||k==']')switchVariant(k==='['?-1:1)
 else if(k=='pageup'||k=='pagedown'){e.preventDefault();scrollHole(k=='pageup'?-275:275)}
 else if(k=='home'){e.preventDefault();returnView()}
 else if(k=='h'||k=='?')openMenu('help')
 else if(k=='r'){resetAim();checkpoint()}
 else if(k=='f')toggleApproach()
 else if(+k>=1&&+k<=8)play(+k-1)
 else if(k.startsWith('arrow')){
 e.preventDefault()
 if(k=='arrowup'||k=='arrowdown'){scrollHole(k=='arrowup'?-142:142);return}
 if(scouting){scrollHole(0,k==='arrowleft'?-142:142);return}
 let a=stats().a,v=atan2(a.y,a.x)+(k=='arrowright'?1:-1)*(e.shiftKey?.002:.01745)
 let d=stats().short?stats().travel:dist(P.ball,pin);P.aim={x:P.ball.x+cos(v)*d,y:P.ball.y+sin(v)*d};P.full=false;P.approach=false;scouting=false;updateView();checkpoint()
 }
})

window.addEventListener('keyup',e=>moveKeys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{moveKeys.clear();down=false})

const assets=window.arcaneArt.map(url=>{if(!url)return null;let im=new Image();im.src=url;return im})
let booting=true
assets[openingScene].decode().then(()=>{
 if(booting){resize();paintTravel(openingScene,null,'Preparing the clubhouse',0)}
}).catch(()=>{})
Promise.all(assets.map(im=>im?.decode())).then(()=>{booting=false;launch();document.getElementById('start').remove()}).catch(e=>{booting=false;canvas.style.display='none';document.getElementById('start').textContent='Could not open course. '+e.message})
})()
