function tracePiece(v){
 c.beginPath()
 for(let i=0;i<v.length;){
  const a=v[i++]
  if(!Array.isArray(a))c.lineTo(a,v[i++])
  else if(a.length===4)c.quadraticCurveTo(...a)
  else c.bezierCurveTo(...a)
 }
 c.closePath()
}
function celebrationMotes(h,t,x,y,height){
 if(reduceIdle?.matches)return
 const count=h===2?19:14
 for(let j=0;j<count;j++){
  const begin=.47+(j%5)*.033
  const u=clamp((t-begin)/(.72+.28*cos(j*5.22)**2),0,1)
  if(!u||u===1)continue
  const a=j*2.3999
  const spread=.32+.69*u-.17*u*u
  const px=x+height*spread*cos(a),py=y+height*(-.69+sin(a)*spread*.8-.42*u+.85*u*u)
  c.save();c.translate(px,py);c.rotate(a+u*2.46)
  c.globalAlpha*=sin(u*PI)**.57
  const size=clamp(height*.05,1.5,5)*(1-.67*u)
  star(0,0,size,j%3?gold:'#fffadd')
  c.restore()
 }
}

const paceMarks=[
 // turn, release, apex hold, gather, follow through, maximum dip
 [.786,.228,.074,.167,.477,4], // Dwarf, quick hands
 [.855,.292,.097,.213,.604,7], // Giant, deliberate
 [.812,.253,.067,.193,.511,3], // Wizard, wrist snap
 [.758,.228,.052,.157,.485,5],
 [.837,.246,.083,.164,.482,9],
 [.725,.216,.058,.155,.439,6],
 [.854,.283,.093,.208,.552,8],
 [.818,.249,.068,.183,.527,5]
]
function strikeEase(t,speed){
 const q=clamp(t,0,1)
 return q*(speed+q*(3-2*speed+q*(speed-2)))
}
// Common standing scale. The shared ground line also anchors the club.
const dwarfHeight=.69
const figureSize=[dwarfHeight,dwarfHeight*2.5,dwarfHeight*1.75,.96,1,.91,1.11,1.01]
const figureWidth=h=>h===2?.93:1

function foothold(x,y,h,step=0,strength=0,dir=0,paintedFeet=false){
 const support=cos(TAU*step)*strength
 const dx=h*.11*cos(dir*PI/4)
 c.save()
 c.translate(x,y)
 c.scale(1,.235)
 glow(0,0,h*(.42-.034*abs(support)),'#1012248a')
 c.restore()
 oval(x+1,y-1,h*.258,h*.049,paintedFeet?'#11132835':'#10182651')
 if(paintedFeet){
  // Transfer contact to the weighted boot without moving either sole.
  const under=h*(.125+.06*abs(support))
  oval(x+dx*support,y-h*.008,under,h*.02,'#10092482')
  return
 }
 for(const side of [-1,1]){
  const weight=clamp(.72+side*support*.55,0,1)
  c.save();c.globalAlpha*=weight
  oval(x+side*dx,y-h*.02,h*.115,h*.032,'#10101eb0')
  c.restore()
 }
}
function facePoint(h,club){return golferClip(h,club).anchor}
function inkTiming(h,club,effort){
 const [start,release,pause,whip,finish]=paceMarks[h]
 const w=clamp(effort,0,1),v=(.85+.15*w)*(club===2?.85:1)
 return {begin:start*v,turn:release*v,hold:pause*v,whip:whip*v,through:finish*v,
  top:club===2?.31+.32*w:min(1,.52+.60*w),finish:club===2?.27+.22*w:min(1,.44+.67*w)}
}
// Drive, approach, pitch and putt use real inked clubs in every cel.
// Time is relative to ball release. Holding the address for the crossing
// frame keeps the metal at the ball even after a delayed display tick.
function strokeExposure(position){
 const j=floor(position)
 return {j,next:j+1,mix:easeBetween(position-j,.19,.81)}
}
// Normalised time remaining on the downswing, read from the club angle
// of the painted drawings. Use one cel at a time, even at high refresh.
const returnPoses=[16,17,18,9,8,7,6,5,4,3,19,1]
const wizardReturn=[16,17,18,19,9,8,7,6,5,4,3,2]
const returnBeats=[.91,.83,1.07,1.04,.89,1.11,.86,.98]
const followBeats=[1.02,.89,.97,1.13,1.05,1.16,.86,.91]
function impactCel(h,reach,f){
 if(reach<15)return max(1,round(reach*strikeEase(f,1.49)))
 const frames=h===2?wizardReturn:returnPoses,q=f**returnBeats[h]
 const starts=[.895,.76,.64,.535,.455,.38,.31,.24,.18,.125,.066,0]
 for(let i=0;i<starts.length;i++)if(q>=starts[i])return i===0?reach:frames[i]
 return 1
}
function readStroke(h,club,t,power,rest=0){
 const {begin,turn,hold,through,top,finish}=inkTiming(h,club,power)
 if(club===3){
  const range=power<.37?2:3
  const release=clamp(.13*paceMarks[h][1]/.25,.11,.155)
  const takeback=.355*paceMarks[h][0]/.81
  if(t< -release)return strokeExposure(3-range*easeBetween(t,-takeback,-release))
  if(t<0)return {j:3-round(range*strikeEase(-t/release,1.57))}
  return {j:t<.032?3:t<.116*paceMarks[h][4]/.51||power<.37?4:5}
 }
 if(t<=-begin){
  const u=(clock+.41*h)%3.3
  return {j:rest>.9&&u>2.62&&u<3.19?(u>2.77&&u<2.95?2:1):0}
 }
 const reach=round(16*top)
 const release=turn*(club===2?1.02:1.15)
 if(t< -release)return strokeExposure(reach*easeBetween(t,-begin,-release-hold*.55))
 if(t<0)return {j:impactCel(h,reach,-t/release)}
 // Only the frame registered to the ball belongs at impact. The
 // Wizard has two double-headed cels at 20/21. Advance to the clean
 // follow-through on that sheet as soon as the ball leaves the club.
 if(t<.004)return {j:0}
 if(h!==2&&t<.030)return {j:20}
 const end=club===2?23+round(2*power):round(22+9*finish)
 const first=h===2?22:21,start=h===2?.004:.030
 const stride=strikeEase((t-start)/(through-start),2.02*followBeats[h])
 return strokeExposure(first+(end-first)*stride)
}
// The tapered glint follows the low part of the painted arc. It never
// paints over the grip or replaces the shaft on a drawing.
function faceArc(h,club,t,power){
 const [x,y]=facePoint(h,club)
 const {turn,whip}=inkTiming(h,club,power)
 const v=t<0?-min(1,-t/(turn*.27)):min(1,t/(whip*.51))
 return [x+v*(v<0?118:34),y-v*v*(v<0?27:45)]
}
function liveStroke(h,row,t,x,y,height,club,power,rest=0){
 const clip=golferClip(h,club),still=reduceIdle?.matches
 const {j,next,mix}=readStroke(h,club,still?0:t,power,still?0:rest)
 const k=height/clip.height
 c.save();c.translate(x,y);c.scale((row<4?-k:k)*figureWidth(h),k)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 exposeInk(j,next,mix,n=>paintDrawing(clip,n))
 if(!still){
  c.translate(-clip.feet[0],-clip.feet[1])
  cutAir(h,club,t,power)
 }
 c.restore()
}
function cutAir(who,club,t,effort){
 if(club===3||t<-.095||t>.19||reduceIdle?.matches)return
 const {turn,whip}=inkTiming(who,club,effort),time=t<0?t/turn:t/whip
 const alpha=easeBetween(time,-.21,-.09)*(1-easeBetween(time,.18,.40))**2
 if(alpha<.005)return
 const hue=ribbonColor()||['#ffd75f','#c2f370','#c59aff','#68f7e0','#ff935d','#ffde65','#ff795d','#8be6ff'][who]
 c.save();c.globalAlpha*=alpha
 const outer=[],inner=[],glints=[]
 const exposure=(.019+.018*effort)*(club===2?.79:1)
 for(let j=0;j<=20;j++){
  const u=j/20,dt=t-exposure*(1-u)
  const [x,y]=faceArc(who,club,dt,effort)
  const [a,b]=faceArc(who,club,dt+.002,effort)
  const len=max(.01,hypot(a-x,b-y)),dx=(y-b)/len,dy=(a-x)/len
  const w=(club===0?8:5)*sin(PI*u*.69)**1.4
  outer.push(x+dx*w,y+dy*w)
  inner.unshift(y-dy*w);inner.unshift(x-dx*w)
  glints.push(x+dx*(w+4),y+dy*(w+4))
 }
 poly(outer.concat(inner),hue+'a6')
 c.lineCap='round';c.lineJoin='round'
 for(const [line,col,width,start,end] of [[outer,'#fffddd',2.5,0,40],[glints,hue,1.9,4,32]]){
  c.beginPath()
  for(let i=start;i<=end;i+=2)c.lineTo(line[i],line[i+1])
  brush(width,col)
 }
 c.restore()
}
