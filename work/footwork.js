// The gallery and Glade use the original painted, full-length cels.
// Frame coordinates are relative to the point between the two soles.
function frameSpan(track){return track.reduce((n,f)=>n+f[1],0)}
const restSpan=spriteBook.golfers.map(g=>frameSpan(g.walk.idle))
function timedDrawing(track,t){
 let u=max(0,t)%frameSpan(track)
 for(const [j,seconds] of track){
  if(u<seconds)return j
  u-=seconds
 }
 return track[0][0]
}
function paintDrawing(clip,j){
 const d=clip.cell,u=(j%clip.cols)*d,v=(floor(j/clip.cols)+(clip.row||0))*d
 const [x,y]=clip.soles?clip.soles[j]:clip.feet
 fieldInk(suits.get(clip),clip.image,u,v,d,d,-x,-y,d,d)
}
function exposeInk(a,b,u,paint){
 paint(b!=null&&u>=.5&&!reduceIdle?.matches?b:a)
}
function timedPose(track,t,fade=.093){
 let u=max(0,t)%frameSpan(track)
 for(let i=0;i<track.length;i++){
  const [a,span]=track[i]
  if(u<span){
   const b=track[(i+1)%track.length][0]
   return {a,b,u:easeBetween(u,span-min(fade,span*.68),span)}
  }
  u-=span
 }
 return {a:track[0][0],u:0}
}
function bodyFrame(h,row,x,y,height,j,next=j,mix=0){
 const a=golferClip(h),k=height/a.height
 c.save();c.translate(x,y);c.scale((row>4?-k:k)*figureWidth(h),k)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 exposeInk(j,next,mix,n=>paintDrawing(a,n))
 c.restore()
}
function restPose(h,row,x,y,height,elapsed,animate=!reduceIdle?.matches){
 const a=golferClip(h),view=row>4?8-row:row
 const key=a.idleStart+4*view
 const pose=animate?timedPose(a.idle,elapsed,.135):{a:0,b:0,u:0}
 bodyFrame(h,row,x,y,height,key+pose.a,key+pose.b,pose.u)
}
// Each full cycle covers twice the heel spacing in the side-on contact
// drawings (200px tall). Scale the stride with the sprite, never with speed.
function stridePixels(h,height){
 return max(1,height*[148,156,140,154,136,148,154,154][h]/200)
}
function cruisingSpeed(h,height){
 return stridePixels(h,height)*[2.42,1.74,2.03,2.15,2.03,2.32,1.98,2.1][h]*travelRate
}
function walkPace(h,speed,height){
 const pixels=stridePixels(h,height)
 return {rate:speed/pixels,length:200*pixels/max(1,height),pixels}
}
function walkBeat(h,step,pace){return max(0,step)/pace.pixels+.25}
// Each reel has two footfalls. Time the poses between contacts by
// the change in the drawing (tests/celPace). The half-strides stay
// exactly equal, including the longer side reels for the Dwarf.
const gaitSheets=spriteBook.golfers.map(({walk})=>walk.reels.map((keys,row)=>{
 const n=keys.length/2,holds=walk.timing[row],beats=[]
 for(let side=0;side<2;side++){
  const start=side*n,weights=holds.slice(start,start+n)
  const span=weights.reduce((a,b)=>a+b,0)
  let t=side*.5
  for(let i=0;i<n;i++){
   const dt=.5*weights[i]/span
   beats.push({key:keys[start+i],next:keys[(start+i+1)%keys.length],t,dt})
   t+=dt
  }
 }
 return beats
}))
function strideFrame(h,row,step,pace){
 const flip=row>4,view=flip?8-row:row
 const phase=walkBeat(h,step,pace)+(flip?.5:0)+1e-9,u=phase-floor(phase)
 const beats=gaitSheets[h][view]
 let i=u<.5?0:beats.length/2
 while(i+1<beats.length&&u>=beats[i+1].t)i++
 const {key,next,t,dt}=beats[i],f=clamp((u-t)/dt,0,1)
 // The middle exposure of the old tween sheets overlaps two limbs.
 // Keep the leading and trailing drawings and a single solid silhouette.
 const sub=!assets[443+h]?0:f<.16||f>=.84?0:f<.5?1:3
 return {view,flip,phase,key,next,f,sub,cel:sub?key*3+sub-1:f<.5?key:next}
}
// Rest-like exposures, as hundredths of a stride measured from walkBeat's
// starting offset. The two sets of foot positions differ on each reel.
// tests/plantStudy compares the alpha silhouettes with the idle drawing.
const plantPoses=[
 [[12,34],[16,40],[2,51],[88,46],[0,44]],
 [[96,47],[16,63],[9,52],[10,54],[17,32]],
 [[19,27],[99,36],[93,61],[92,66],[22,27]],
 [[79,61],[17,41],[99,47],[92,31],[91,35]],
 [[87,49],[97,47],[5,40],[84,40],[24,55]],
 [[16,61],[88,46],[7,40],[96,34],[22,63]],
 [[88,42],[19,64],[9,43],[91,40],[89,35]],
 [[23,30],[98,62],[99,52],[4,56],[91,67]]
]
function settleStride(h,row,step,pace){
 const side=row>4,view=side?8-row:row
 const q=step/pace.pixels+(side?.5:0)
 const [a,b]=plantPoses[h][view]
 const ahead=v=>v/100+ceil(q-v/100)-q
 const remaining=min(ahead(a),ahead(b))
 // Don't take an extra half stride standing still.
 return step+max(0,min(remaining,.12*pace.rate,.21))*pace.pixels
}
function march(h,row,step,strength,pace=walkPace(h,183,118)){
 if(reduceIdle?.matches||strength<.01)return restPose(h,row,0,0,200,0,false)
 const {view,flip,phase,key,next,f,sub,cel}=strideFrame(h,row,step,pace)
 const clip=golferClip(h),d=clip.cell
 const [dx,dy]=spriteBook.origins[h][key],[ex,ey]=spriteBook.origins[h][next]
 // The soles are registered at y=0 in the sheet. A small transfer toward
 // the support foot and a rise at passing replace the old downward bounce.
 const sway=sin(TAU*(phase-.12))*strength*[2.8,1.6,.25,1.6,2.8][view]
 const lift=sin(phase*TAU)**2*[2.2,1.6,1.7,2,2.1,2.7,2.2,1.9][h]*strength
 c.save()
 c.scale((flip?-1:1)*figureWidth(h),1)
 c.translate(sway+clamp(dx+(ex-dx)*f,-4,4)*.76,-lift-(dy+(ey-dy)*f)*.26)
 c.imageSmoothingEnabled=true
 if(sub)fieldInk(h,443+h,cel%12*d,floor(cel/12)*d,d,d,-clip.feet[0],-clip.feet[1],d,d)
 else paintDrawing(clip,cel)
 c.restore()
}
function spriteBust(h,x,y,width){
 const height=width*[1.54,1.85,1.67,1.74,1.67,1.82,1.44,1.73][h]
 const top=[.276,.225,.255,.231,.254,.244,.237,.237][h]
 c.save();c.beginPath();c.arc(x,y,width/2,0,TAU);c.clip()
 restPose(h,0,x,y+height*(1-top),height,0,false)
 c.restore()
}
