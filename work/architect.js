// Course workshop. One pixel of paint is one yard of turf. A file is
// strictly an exchange of names, survey marks and runs of pigment. It
// never contains game state, an asset path or executable content.
const lotW=300,lotH=560,lotArea=lotW*lotH,firstDesign=83
const pigments={
 0:['Rough','#6eaa2c'],1:['Fairway','#aadf2b'],2:['Green','#dbed54'],
 5:['Water','#137c95'],8:['Bunker','#f5cb83']
}
const fixtures={
 fir:['Pine',-1,26],oak:['Oak',-2,29],rock:['Rock',13,16],
 bridge:['Bridge',-3,16],turret:['Tower',10,32],stall:['Tent',8,29],
 rune:['Ward',4,21],gate:['Portal',6,20],fox:['Shrine',15,17],
 camp:['Campfire',11,13],cap:['Mushrooms',12,10],sign:['Sign',14,13],cart:['Cart',9,23]
}
const designInks=[1,0,2,8,5]
const sizeSteps=[.7,1,1.3,1.6,2]
function safeDesignName(s){
 return typeof s==='string'&&s.length<=27&&s.trim().length>0&&!/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069<>]/.test(s)
}
const siteDia=o=>fixtures[o.type][2]*sizeSteps[o.size]
const portalOrder=(h,o)=>h.objects.filter(a=>a.type==='gate').indexOf(o)
function solidSite(o){return ['fir','oak','rock','turret','stall','rune'].includes(o.type)}
const siteRadius=o=>siteDia(o)*(o.type==='gate'?.45:solidSite(o)?.38:.23)
function designDistance(h){return hypot(h.pin.x-h.tee.x,h.pin.y-h.tee.y)}
function newPlot(n=1){
 return {name:'Hole '+n,par:4,weather:'clear',tee:{x:150,y:481},pin:{x:150,y:108},
  land:[lotArea*10],objects:[]}
}
function newPlan(){return {format:'Arcane Links',version:1,name:'My course',holes:[newPlot()]}}
function packGrass(grid){
 const runs=[]
 for(let i=0;i<lotArea;){
  const a=i,t=grid[i++]
  while(i<lotArea&&grid[i]===t)i++
  runs.push((i-a)*10+t)
 }
 return runs
}
function openGrass(h){
 const grid=new Uint8Array(lotArea)
 let a=0
 for(const key of h.land){const b=a+floor(key/10);grid.fill(key%10,a,b);a=b}
 return grid
}
function paintSpot(grid,p,r,t){
 const x=round(p.x),y=round(p.y)
 for(let j=max(0,y-r);j<=min(lotH-1,y+r);j++){
  const s=floor(sqrt(r*r-(y-j)**2))
  grid.fill(t,j*lotW+max(0,x-s),j*lotW+min(lotW,x+s+1))
 }
}
function paintLine(grid,a,b,r,t){
 const n=max(1,ceil(dist(a,b)/max(1,r*.23)))
 for(let j=1;j<=n;j++)paintSpot(grid,{x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n},r,t)
}
function samplePlan(){
 const doc=newPlan(),h=doc.holes[0],grid=openGrass(h)
 doc.name='Hazelwood';h.name='Willow Crossing';h.tee.x=104;h.pin={x:204,y:82}
 function trace(r,t,...points){
  let a
  for(const [x,y] of points){const b={x,y};paintLine(grid,a||b,b,r,t);a=b}
 }
 trace(30,1,[104,451],[103,408],[128,358],[151,337],[166,297])
 trace(38,1,[160,324],[172,298])
 trace(28,1,[170,293],[154,243],[130,200],[129,172],[162,130],[201,100])
 trace(33,1,[134,221],[129,188])
 trace(18,5,[11,242],[63,262],[89,272],[143,270],[200,240],[260,230],[298,232])
 trace(29,5,[23,249],[40,252])
 trace(16,5,[218,244],[244,264])
 trace(20,2,[197,85],[210,81])
 trace(8,8,[171,75],[174,65],[184,58])
 trace(9,8,[225,111],[216,116])
 trace(11,8,[211,329],[215,309],[212,298])
 trace(10,8,[84,183],[85,199],[93,213])
 const add=(type,x,y,size=1,angle=0)=>h.objects.push({type,x,y,size,angle})
 add('bridge',157,262,1,345)
 const roll=rng(60762)
 for(let j=0;j<125;j++){
  const x=round(15+roll()*268),y=round(18+roll()*520)
  if(grid[x+y*lotW]||dist({x,y},h.pin)<53||dist({x,y},h.tee)<54||
    x>92&&x<190&&y>224&&y<311||h.objects.some(a=>dist({x,y},a)<30))continue
  if(x>55&&x<248&&roll()<.7)continue
  add(roll()<.66?'fir':roll()<.55?'oak':'rock',x,y,round(roll()*2))
 }
 add('cap',171,362);add('sign',134,460);add('fox',89,102)
 h.land=packGrass(grid)
 return doc
}
function decodeDesign(text){
 function expect(ok,msg='This is not an Arcane Links course.'){if(!ok)throw Error(msg)}
 expect(typeof text==='string'&&text.length<900000,'Choose a course file under 900 KB.')
 let p
 try{p=JSON.parse(text)}catch{throw Error('Unable to read this course file.')}
 expect(p?.format==='Arcane Links'&&p.version===1&&safeDesignName(p.name))
 expect(Array.isArray(p.holes)&&p.holes.length>0&&p.holes.length<=18,'A course holds 1 to 18 holes.')
 function point(o){
  expect(o&&Number.isInteger(o.x)&&o.x>=0&&o.x<lotW&&Number.isInteger(o.y)&&o.y>=0&&o.y<lotH,'A survey point is outside the lot.')
  return {x:o.x,y:o.y}
 }
 const doc=newPlan();doc.name=p.name.trim()
 doc.holes=p.holes.map(h=>{
  expect(h&&safeDesignName(h.name)&&[3,4,5].includes(h.par)&&typeof h.weather==='string'&&Object.hasOwn(seasons,h.weather))
  expect(Array.isArray(h.objects)&&h.objects.length<=150&&Array.isArray(h.land)&&h.land.length<20000,'Too many objects or paint boundaries.')
  let count=0
  for(const key of h.land){
   expect(Number.isInteger(key)&&key>=10&&key<=lotArea*10+8&&Object.hasOwn(pigments,key%10),'Damaged terrain data.')
   count+=floor(key/10)
  }
  expect(count===lotArea,'The terrain grid is incomplete.')
  const objects=h.objects.map(o=>{
   const q=point(o)
   expect(typeof o.type==='string'&&Object.hasOwn(fixtures,o.type)&&Number.isInteger(o.angle)&&o.angle>=0&&o.angle<360&&Number.isInteger(o.size)&&sizeSteps[o.size])
   return {...q,type:o.type,angle:o.angle,size:o.size}
  })
  return {name:h.name.trim(),par:h.par,weather:h.weather,land:h.land,tee:point(h.tee),pin:point(h.pin),objects}
 })
 return doc
}
// Follow the clockwise boundary of each area. At a shared corner keep
// the region on our right. A pond can contain fairway, sand and islands.
// Internal counterclockwise holes are filled by their smaller neighbours.
function planOutlines(grid){
 const pitch=lotW+1,patches=[],delta=[1,pitch,-1,-pitch]
 let total=0
 for(const type of [0,1,5,8,2]){
  const edges=new Uint8Array(pitch*(lotH+1))
  for(let y=0;y<lotH;y++)for(let x=0;x<lotW;x++){
   const i=x+y*lotW,k=x+y*pitch
   if(grid[i]!==type)continue
   if(!y||grid[i-lotW]!==type)edges[k]|=1
   if(x===lotW-1||grid[i+1]!==type)edges[k+1]|=2
   if(y===lotH-1||grid[i+lotW]!==type)edges[k+pitch+1]|=4
   if(!x||grid[i-1]!==type)edges[k+pitch]|=8
  }
  for(let begin=0;begin<edges.length;begin++)while(edges[begin]){
   let a=begin,d=0,twice=0,verts=[]
   while(!(edges[a]&(1<<d)))d++
   do{
    const b=a+delta[d]
    verts.push(a)
    twice+=(a%pitch)*floor(b/pitch)-(b%pitch)*floor(a/pitch)
    edges[a]&=~(1<<d)
    a=b
    d=edges[a]&(1<<((d+1)%4))?(d+1)%4:edges[a]&(1<<d)?d:(d+3)%4
   }while(a!==begin)
   if(twice<20||type===0&&verts.some(k=>k<pitch||k>=pitch*lotH||k%pitch===0||k%pitch===lotW))continue
   const n=max(5,ceil(verts.length/5))
   total+=n
   if(total>4200||patches.length>=96)throw Error('Simplify the edges or merge smaller patches.')
   const pts=[]
   for(let j=0;j<n;j++){
    const k=verts[floor(j*verts.length/n)]
    pts.push([((k%pitch)-.5)*3,(floor(k/pitch)-.5)*3])
   }
   patches.push({type,pts,area:twice/2})
  }
 }
 return patches.sort((a,b)=>b.area-a.area)
}
// Independent of a particular golfer, deck or favourable wind. A route
// must admit a chain of dry landing spots, even without using a portal.
function planLine(h,at){
 const solids=h.objects.filter(solidSite).map(o=>({...o,r:siteRadius(o)}))
 const nodes=[h.tee,h.pin],open=[]
 for(let y=10;y<lotH-10;y+=14)for(let x=10;x<lotW-10;x+=14){
  const type=at(x,y)
  if((type!==1&&type!==0)||[at(x+5,y),at(x-5,y),at(x,y-5),at(x,y+5)].includes(5))continue
  if(solids.some(o=>(o.x-x)**2+(o.y-y)**2<(o.r+6)**2))continue
  nodes.push({x,y,rough:type===0})
 }
 const best=nodes.map(()=>Infinity),prev=[],seen=new Set()
 best[0]=0
 for(;;){
  let a=-1,low=Infinity
  for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&best[j]<low){low=best[j];a=j}
  if(a<0)return null
  if(a===1)break
  seen.add(a)
  const p=nodes[a]
  for(let j=1;j<nodes.length;j++){
   if(seen.has(j))continue
   const q=nodes[j],dx=q.x-p.x,dy=q.y-p.y,dd=dx*dx+dy*dy
   if(dd>(p.rough?134:161)**2)continue
   const len=sqrt(dd),cost=low+len+34+(q.rough?55:0)
   if(best[j]<=cost||!dd)continue
   // Obstructions close to takeoff or touch-down leave too little arc.
   if(solids.some(o=>{
    const t=clamp(((o.x-p.x)*dx+(o.y-p.y)*dy)/dd,0,1)
    return (p.x+t*dx-o.x)**2+(p.y+t*dy-o.y)**2<(o.r+1)**2&&
     (o.type!=='rock'||t<.14||t>.86)
   }))continue
   prev[j]=a;best[j]=cost
  }
 }
 for(let k=prev[1];k>0;k=prev[k])open.unshift(nodes[k])
 return open
}
function inspectPlot(h){
 const fail=error=>({error})
 const yardage=designDistance(h)
 if(yardage<50||yardage>540)return fail('Set the flag 50–540 yd from the tee.')
 const margin=p=>min(p.x,p.y,lotW-p.x-1,lotH-p.y-1)
 if(margin(h.tee)<18||margin(h.pin)<10)return fail('Move the tee or flag away from the edge.')
 const grid=openGrass(h),at=(x,y)=>grid[round(x)+round(y)*lotW]
 for(let j=-9;j<=9;j++)for(let i=-15;i<=15;i++){
  if(![0,1].includes(at(h.tee.x+i,h.tee.y+j)))return fail('Clear a dry rectangle around the tee.')
  if(i*i+j*j<=6*6&&at(h.pin.x+i,h.pin.y+j)!==2)return fail('Leave 6 yd of green around the flag.')
 }
 const portals=h.objects.filter(o=>o.type==='gate')
 if(portals.length%2)return fail('Place the violet exit for your portal.')
 if(portals.length>8)return fail('Keep up to four pairs of portals.')
 for(const [i,o] of h.objects.entries()){
  const r=siteRadius(o)
  if(margin(o)<r)return fail('Bring the '+fixtures[o.type][0].toLowerCase()+' inside the lot.')
  if(dist(h.pin,o)<r+8||dist(h.tee,o)<r+17)return fail('Move objects clear of the tee and flag.')
  if(o.type!=='bridge'&&at(o.x,o.y)===5)return fail('Move the '+fixtures[o.type][0].toLowerCase()+' onto dry land.')
  if(o.type==='bridge'){
   const a=o.angle*PI/180
   for(let j=-1;j<=1;j+=2){
    const s=j*siteDia(o)*1.73,x=o.x-s*sin(a),y=o.y+s*cos(a)
    if(margin({x,y})<2||at(x,y)===5)return fail('Land both ends of the bridge on shore.')
   }
  }
  if(o.type==='gate'&&h.objects.some((q,k)=>i!==k&&(solidSite(q)||q.type==='gate')&&dist(o,q)<r+siteRadius(q)+1))return fail('Give the portals room to open.')
 }
 let patches
 try{patches=planOutlines(grid)}catch(e){return fail(e.message)}
 if(patches.filter(a=>a.type===2).length!==1)return fail('Paint a single connected putting green.')
 if(!patches.some(a=>a.type===1&&a.area>=150))return fail('Paint a fairway at least 150 sq yd in area.')
 const route=planLine(h,at)
 if(!route)return fail('Leave a clear route with dry landing areas.')
 return {patches,route,error:''}
}
function surveyPlans(p){
 const plots=p.holes.map(inspectPlot),invalid=plots.findIndex(a=>a.error)
 return {plots,error:invalid<0?'':'Hole '+(invalid+1)+' • '+plots[invalid].error,invalid}
}
// Translate a validated yard grid once. The native map owns the same
// curved outlines for art, lie checks, paths, gates and trajectory odds.
function buildDesign(doc,i,inspection){
 const h=doc.holes[i],{error,patches,route}=inspection||inspectPlot(h)
 if(error)throw Error(error)
 const point=p=>[3*p.x,3*p.y]
 const outlines=t=>patches.filter(a=>a.type===t).map(a=>a.pts.join(' '))
 const tip='Play toward open ground between the hazards.'
 const bridges=h.objects.filter(a=>a.type==='bridge').map(o=>[...point(o),3*siteDia(o),10.4*siteDia(o),o.angle])
 const m=chartHole({
  authored:true,hollow:true,name:h.name,par:h.par,distance:designDistance(h),hint:tip,rule:doc.name,
  emblem:'ridgePine',size:[lotW*3,lotH*3],tee:point(h.tee),pin:point(h.pin),
  pads:[[...point(h.tee),90,48]],fields:outlines(1),green:outlines(2)[0],traps:outlines(8),
  lakes:outlines(5),edges:'0,0,900 840,0,900 1680,0,900',paths:[],guard:[],bridges,patches,
  lines:[['Fairway',tip,...route.map(point)],['Direct','Take the straight line toward the flag.']],
  winter:['snow','frost'].includes(h.weather),winterSite:[1,70,5],climate:h.weather
 },firstDesign+i)
 Object.assign(m,{region:doc.name,distance:round(m.distance),woods:[],spacing:[],planting:[],gates:[],
  track:[],surveyRoad:[],trackSample:[],roads:[[]],roadRadius:0,roadWidth:0,scenery:[]})
 const [w,d]=m.size
 const path=[[0,0],[w,0],[w,d],[0,d]].map(m.source)
 const points=path.map(m.north),xs=points.map(p=>p.x),ys=points.map(p=>p.y)
 const left=min(...xs),right=max(...xs),top=min(...ys),bottom=max(...ys)
 const b=m.bounds={across:false,along:'y',side:'x',lo:[350,350],hi:[650,650],start:170,step:560,n:1,
  path,left,right,top,bottom}
 const height=max(bottom-top+16,(right-left+20)*1.65)
 m.atlas={x:(left+right-height/1.65)/2,y:(top+bottom-height)/2,w:height/1.65,h:height}
 m.playFrame=b
 const gates=[]
 for(const o of h.objects){
  const p=m.point(point(o)),s=siteDia(o),rad=o.angle*PI/180
  if(o.type==='bridge')continue
  if(o.type==='gate'){gates.push({...p,r:s*.45,rad});continue}
  if(!solidSite(o)){m.scenery.push(o);continue}
  const fir=o.type==='fir'
  if(fir||o.type==='oak'){
   const center={x:p.x,y:p.y-rootOffset(fir?'f':'o',s)}
   const a=treeObstacle(center,fir?'ridgePine':'broad',s,round(s*(fir?.94:.69)),false)
   a.angle=rad
   m.woods.push(a)
  }else{
   const rock=o.type==='rock',r=siteRadius(o)
   m.woods.push({...p,kind:rock?'stone':'tower',pic:rock?'stone':'turret',r,artR:r,
    label:fixtures[o.type][0],stamp:fixtures[o.type][1],angle:rad,width:s,height:s*(rock?.34:o.type==='turret'?1.1:.88)})
  }
 }
 m.woods.sort((a,b)=>a.y-b.y)
 for(let j=0;j<gates.length;j+=2)m.gates.push({from:gates[j],to:gates[j+1],r:gates[j].r})
 return m
}
function plantDesign(contours,paint,lip,land){
 for(const {type,pts} of map.patches){
  const v=contours(pts)
  if(type===0)contour(land,v,0)
  else paint(v,type,type===5?7:type===8?9:4,type===8?sandLip():lip)
 }
}
function designStamp(i,x,y,w,theta=0){
 c.save();c.translate(x,y);c.rotate(theta)
 oval(0,0,w*.4,w*.135,'#19250682')
 wayIcon(i,0,-w*.33,w);c.restore()
}
function drawDesign(){
 for(const {type,pts} of map.patches){
  if(type===1)pineCut([pts],true,false)
  else if(type===2){collarBank(pts);puttingSurface(pts)}
  else if(type===5)forestLake(pts)
  else if(type===8)pineSand(pts)
  else{pineCurve(pts);brush(4,map.winter?'#5d9382':'#486621');flood(map.winter?'#dceeed':'#7fb631')}
 }
 for(const [x,y,w,h,a] of map.bridges){
  c.save();c.translate(x,y);c.rotate(a*PI/180);timberBridge(w,h);c.restore()
 }
 for(const o of map.scenery)designStamp(fixtures[o.type][1],o.x*3,o.y*3,siteDia(o)*3,o.angle*PI/180-map.yaw)
}
function designMiniature(x,y,z,rect){
 c.save();c.translate(x-rect.x*z,y-rect.y*z);c.scale(z,z)
 pineView(miniField)
 trees.forEach(a=>pineObstacle(a))
 c.restore()
}
