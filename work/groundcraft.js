// Permanent course keys, not the order in the tour. Each tier builds on
// the earlier holes. No events, dice or state in a save are needed.
const groundTours=[
 ['Woodland','Fir cover takes the sting out of the wind.','Moss deadens shots in the rough.','Sand in the deep traps costs another 5% carry.'],
 ['Ridgeline','High shots catch stronger wind over open ground.','Sloping fairways tilt the run and change carry.','The pines shelter low approaches from gusts.'],
 ['Meadow','Soft grass shortens the run on the fairway.','Low shots find shelter behind trees and rock.','Stone faces kick the ball back harder than bark.'],
 ['High passes','Open crossings catch a stronger crosswind.','Downhill shelves lengthen shots. Uphill shots lose carry.','Wind over the ravines widens high shots.'],
 ['Snow forest','Snow stops a rolling ball. Blue ice runs fast.','Low shots find calmer air among the firs.','Fresh snow widens shots above the treetops.'],
 ['Glacier','Polished greens run fast. Blue ice runs faster.','Slopes pull the ball downhill, even across the fairway.','High shots drift farther over the exposed pass.'],
 ['Sea cliffs','High tees carry farther to a lower shelf.','The sea wind is stronger above open water.','Deep snow takes another 5% carry from the rough.'],
 ['Pine banks','Soaked banks catch the ball near the water.','A muddy lie in the rough costs another 6% carry.','Pine cover shelters approaches from the wind.'],
 ['Fey crossings','Marked gates offer a shortcut when charged.','Streams of light bend high shots over water.','Enchanted short grass sends the ball skimming on.']
]
// Each new obstacle sits on a surveyed shoulder with an open route
// inside it. Added at the end so all previous recovery indices survive.
const woodlandEdges={
 2:['log',357,521,.26],5:['log',484,459,-.60],8:['log',455,446,-.34],
 12:['stone',431,452,0],14:['stone',312,591,0],17:['stone',581,431,0],
 34:['stone',469,518,0]
}
function setNaturalGuard(i){
 const placement=woodlandEdges[i]
 if(!placement||map.authored||map.custom)return
 const [kind,x,y,angle]=placement
 if(kind==='stone'){
  trees.push({x,y,kind,r:6.4,height:5.8,artR:3.2,pic:'stone',tourEdge:true})
  return
 }
 // Only the timber is solid. The tufts of moss and shadows are not.
 const r=2.14,height=2.45,width=23.5,segments=[]
 for(let j=-4;j<=4;j++){
  segments.push({x:x+j*2.05*cos(angle),y:y+j*2.05*sin(angle),r,height})
 }
 trees.push({x,y,r,kind,width,height,segments,angle,pic:'mosslog',tourEdge:true,label:'Fallen pine'})
}
let linksGround=null
function readCourseGround(index){
 const id=courseId(index)
 linksGround=null
 if(!groundTours[id]||map.authored||map.custom)return
 const n=index-firstHole(id),tier=n<2?0:n<5?1:2
 const distance=max(1,dist(tee,pin)),dx=(pin.x-tee.x)/distance,dy=(pin.y-tee.y)/distance
 const hills=id===6||((id===1||id===3||id===5)&&tier>=1)
 const shelter=id===0||id===2&&tier>0||id===4&&tier>0||id===1&&tier>1||id===7&&tier>1
 // A local windbreak falls away gently at the edges of a crown. The
 // small lattice belongs only to the loaded hole and is sampled bilinearly.
 const lee=shelter?new Float32Array(128*128):null
 if(lee)for(const tree of trees){
  if(tree.kind==='log')continue
  const x=tree.x/8,y=tree.y/8,k=tree.kind==='tree'?1:1.3
  const r=clamp(tree.r+(id===2?42:33),36,61)/8
  for(let j=max(0,ceil(y-r));j<=min(127,floor(y+r));j++)
   for(let i=max(0,ceil(x-r));i<=min(127,floor(x+r));i++){
    const f=max(0,1-((x-i)**2+(y-j)**2)/(r*r))
    lee[i+128*j]+=k*f*f
   }
 }
 linksGround={id,n,tier,hills,lee,distance,dx,dy,
  pitch:((n+id)%3===0?1:-1)*(id===5?.044:id===3?.052:.037),
  side:(n%2?1:-1)*(id===5?.033:.021)}
}
function stillPocket(x,y){
 const grid=linksGround?.lee
 if(!grid)return 0
 const u=clamp(x/8,0,126.99),v=clamp(y/8,0,126.99),j=floor(u),k=floor(v),i=j+k*128
 const a=u-j,b=v-k,m=(grid[i]*(1-a)+grid[i+1]*a)*(1-b)+(grid[i+128]*(1-a)+grid[i+129]*a)*b
 return 1-1/(1+1.72*m)
}
// The wind shadow extends downwind. Its two upwind lookups fade
// separately so the edge of the wood never switches a bonus on or off.
function leeAt(x,y,dx,dy){
 return max(stillPocket(x,y),.85*stillPocket(x-dx*23,y-dy*23),.59*stillPocket(x-dx*47,y-dy*47))
}
function byWater(x,y){
 for(let j=0;j<8;j++){
  const a=TAU*j/8,tile=ground(x+cos(a)*7,y+sin(a)*7)
  if(tile===5||tile===6)return true
 }
 return false
}
function groundHeight(x,y){
 const l=linksGround
 if(!l?.hills)return 0
 if(l.id===6)return soundHeight({x,y})
 const a=(x-tee.x)*l.dx+(y-tee.y)*l.dy,b=(y-tee.y)*l.dx-(x-tee.x)*l.dy
 // Long ridges, with a broad crown rather than a new slope per cell.
 return a*l.pitch+sin(b/55)*55*l.side+sin(a/76)*1.15
}
function crossGrade(p){
 if(!linksGround?.hills)return null
 return {x:(groundHeight(p.x-5,p.y)-groundHeight(p.x+5,p.y))*.1,
         y:(groundHeight(p.x,p.y-5)-groundHeight(p.x,p.y+5))*.1}
}
function courseCarry(ball,aim,club){
 if(!linksGround?.hills&&!map.ledge&&!map.terraces)return 0
 if(map.custom||map.authored||!linksGround)return 0
 const d=dist(ball,aim)
 if(d<.001)return 0
 const length=club.carry,q=length/d
 const x=ball.x+(aim.x-ball.x)*q,y=ball.y+(aim.y-ball.y)*q
 // Respect the shelf already drawn on the authored hole, including
 // Pocket Pines' high tee. Do not double count the Sound height field.
 const shelf=(map.terraces||map.ledge)&&!map.sound?launchLevel(ball):0
 const rise=groundHeight(x,y)-groundHeight(ball.x,ball.y)-shelf
 return clamp(-rise*.80/max(32,length),-.055,.055)
}
// The selected club and height determine how much air a ball samples.
// Keep natural wind separate from the curse so Nightwing always adds 20.
function airOverCourse(dir,travel,peak,club,protectedWind){
 const l=linksGround,w=S.wind
 if(!l)return {wind:1,turn:0,widen:0,breaks:0,sea:0}
 const {id,tier}=l,strong=clamp((peak-9)/27,0,1)
 const dx=cos(w.angle),dy=sin(w.angle),crossing=abs(dir.x*dy-dir.y*dx)
 let breaks=0,sea=0
 // Sample across the whole flight. Use interpolation near shore so a
 // one-pixel nudge does not move a magical current by several yards.
 if(l.lee||id===6||id===8||id===3){
  const n=12
  const exposed=(x,y)=>{
   const surface=ground(x,y)
   return surface===5||surface===6||inChasm(x,y)?1:0
  }
  for(let j=0;j<n;j++){
   const t=travel*(j+.5)/n,x=P.ball.x+t*dir.x,y=P.ball.y+t*dir.y
   if(l.lee)breaks+=leeAt(x,y,dx,dy)/n
   else{
    const a=floor(x/6)*6,b=floor(y/6)*6,u=(x-a)/6,v=(y-b)/6
    const e=exposed(a,b)*(1-u)+exposed(a+6,b)*u
    const f=exposed(a,b+6)*(1-u)+exposed(a+6,b+6)*u
    sea+=(e*(1-v)+f*v)/n
   }
  }
 }
 let wind=1-breaks*(id===0?.66:id===2?.71:.57)*(1-.47*strong)
 let widen=0,turn=0
 if(id===1)wind+=(.09+.20*strong)*max(0,1-1.55*breaks)
 if(id===3){
  wind+=crossing*(.18+.18*sea)
  if(tier===2&&!protectedWind)widen=.085*strong*crossing*clamp(w.mph/14,0,1)*(sea+.2)
 }
 if(id===4&&tier===2&&skyKind()==='snow')widen=.085*strong
 if(id===5&&tier===2)wind+=strong*.25
 if(id===6&&tier>=1)wind+=sea*.52
 if(id===8&&tier>=1&&sea&&!protectedWind){
  // Flow follows the little ribbons on the water. It is an actual
  // cross-current in the shot, independent of the compass wind.
  const surge=skyKind()==='storm'?1.25:1
  turn=(l.n%2?1:-1)*min(10,travel*.052)*sea*(.38+strong*.62)*surge
 }
 return {wind,turn,widen,breaks,sea}
}
function soilPenalty(lieName,rough,sand){
 const l=linksGround
 if(!l)return 0
 if(l.id===7&&l.tier>0&&rough&&lieName==='Rough'&&byWater(P.ball.x,P.ball.y))return .06
 if(l.id===6&&l.tier===2&&rough)return .05
 if(l.id===0&&l.tier===2&&sand&&lieName==='Sand')return .05
 return 0
}
function turfFactor(x,y,kind){
 const l=linksGround
 if(!l)return 1
 const id=l.id
 if(kind===1){
  if(id===2)return 1.18
  if(id===8&&l.tier===2)return .81
 }
 if((kind===0||kind===7)&&id===0&&l.tier>0)return 1.36
 if(id===5&&kind===2)return .81
 if(id===7&&(kind===0||kind===1||kind===4||kind===7)&&byWater(x,y))return 1.8
 return 1
}
function slopeRun(p,dir,d){
 const gradient=crossGrade(p)
 if(!gradient)return {x:dir.x,y:dir.y,d}
 const a=dir.x*gradient.x+dir.y*gradient.y,b=dir.x*gradient.y-dir.y*gradient.x
 const weight=frozenHere(p.x,p.y)?4.1:3.2
 const theta=clamp(weight*b,-.20,.20),cx=cos(theta),cy=sin(theta)
 return {x:dir.x*cx-dir.y*cy,y:dir.y*cx+dir.x*cy,d:d*(1+clamp(a*weight,-.17,.17))}
}
function groundNote(){
 const l=linksGround
 if(!l)return map.hint||'Play the marked fairway.'
 if(l.id===8&&map.gates?.length){
  const g=map.gates[0]
  return (opensGate(g,stats())?'Gate open.':'Charge the gate with '+g.needs+'.')+' Finish inside its mark to cross.'
 }
 if(l.id===8&&!l.tier)return 'The outer bank offers a safer line around the inlet.'
 return groundTours[l.id][l.tier+1]
}
function exposureText(st){
 const env=st?.site
 if(!env)return ''
 const note=[]
 if(env.soil)note.push((st.sand?'Deep sand':map.winter?'Snow':'Mud')+' −'+round(env.soil*100)+'%')
 if(env.turn&&abs(env.turn)>.25)note.push((skyKind()==='storm'?'Storm current ':'Current ')+(env.turn>0?'→':'←'))
 if(abs(env.slope)>.005)note.push((env.slope<0?'Uphill −':'Downhill +')+round(abs(env.slope)*100)+'%')
 if(!st.veil)note.push('Wind ward')
 else if(env.windScale<.99)note.push('Headwind ward')
 else if(st.windMph&&env.wind<.94)note.push('Sheltered')
 else if(st.windMph&&env.wind>1.07)note.push('Exposed')
 if(env.widen>=.0049)note.push('Spread +'+round(env.widen*100)+'%')
 if(!note.length){
  if(iceLane)note.push('Ice runs fast')
  else if(linksGround?.id===2||linksGround?.id===7)note.push(linksGround.id===2?'Soft fairways':'Soft banks')
  else if(linksGround?.id===5)note.push('Fast greens')
  else if(linksGround?.id===8&&linksGround.tier===2)note.push('Fast fairways')
 }
 return note.join('  ·  ')
}
function feltWind(st){
 return st?.site?round(st.localMph*st.veil*(st.site.windScale??1)):st?.windMph
}
function localAir(st,wind){
 if(!st?.site||!wind)return wind
 return {...wind,mph:feltWind(st),angle:st.site.angle??wind.angle}
}
function courseRibbon(st){
 const note=exposureText(st)
 if(note){
  const parts=note.split('  ·  ')
  const pair=parts.slice(0,2).join(' · ')
  return pair.length<=23?pair:parts[0]
 }
 return linksGround?groundTours[linksGround.id][0]:''
}
// A pair of cut-grass chevrons follows the actual downhill gradient.
// Cache positions in world space, with no numerical target or roll path.
function paintFallLines(){
 const l=linksGround
 if(!l?.hills)return
 if(!l.contours){
  l.contours=[]
  const r=map.lanes[0].path
  let a=tee
  for(const b of r){
   const d=dist(a,b),n=max(1,round(d/66))
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t
    for(const k of [11,-13,0,-6,17]){
     const u=x+(b.y-a.y)*k/d,v=y+(a.x-b.x)*k/d
     if(!Number.isFinite(u+v)||ground(u,v)!==1||outside(u,v)||inChasm(u,v)||frozenHere(u,v))continue
     const p={x:u,y:v},g=crossGrade(p)
     if(hypot(g.x,g.y)<.021||dist(p,tee)<32||dist(p,pin)<24)continue
     if(trees.some(o=>dist(p,o)<o.r+8)||l.contours.some(o=>dist(p,o)<47))continue
     l.contours.push({...p,a:atan2(g.y,g.x)});break
    }
   }
   a=b
  }
 }
 c.save();c.lineCap='round';c.lineJoin='round'
 const k=clamp(1.7/sx,.61,1.22)
 for(const p of l.contours){
  if(dist(P.ball,p)<15)continue
  c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(k,k)
  for(const tx of [-2.1,1.3]){
   c.beginPath();c.moveTo(tx-1.3,-3);c.quadraticCurveTo(tx,0,tx+1.3,0);c.quadraticCurveTo(tx,.1,tx-1.3,3)
   brush(1.65,map.winter?'#1024459f':'#24481c8a')
   brush(.75,map.winter?'#d6f4ffdb':'#f5f3a6d8')
  }
  c.restore()
 }
 c.restore()
}
// Place a few directional strokes only on water the player can cross.
// These marks stay fixed to the water, independent of reticle rotation.
function paintStreams(){
 const l=linksGround
 if(!l||l.id!==8||l.tier<1)return
 const push=l.n%2?1:-1
 if(!l.marks){
  l.marks=[]
  for(let i=0;i<29;i++)for(let j=0;j<13;j++){
   const a=l.distance*(i+.5)/29,b=(j-6)*21+(i%2?8:0)
   const x=tee.x+l.dx*a-l.dy*b,y=tee.y+l.dy*a+l.dx*b
   if(![5,6].includes(ground(x,y))||outside(x,y)||![5,6].includes(ground(x-6,y))||![5,6].includes(ground(x+6,y)))continue
   if(l.marks.some(p=>hypot(p.x-x,p.y-y)<28))continue
   l.marks.push({x,y})
  }
 }
 c.save();c.lineCap='round';c.lineJoin='round'
 for(const p of l.marks){
  c.save();c.translate(p.x,p.y);c.rotate(atan2(l.dx*push,-l.dy*push))
  c.beginPath();c.moveTo(-7,.5);c.bezierCurveTo(-3,-4,0,2.8,4,0)
  c.moveTo(2,-2.2);c.lineTo(5,0);c.lineTo(2.5,2)
  brush(1.7,'#342676b8');brush(.82,skyKind()==='storm'?'#ffddff':'#cea5ff')
  dia(-3,2.4,.86,'#fbecff')
  c.restore()
 }
 c.restore()
}
