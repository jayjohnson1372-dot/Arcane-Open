// Side spin turns the ball in mid-flight and leaves it on its new heading.
function turnFraction(t){
 if(t<=.2)return 0
 if(t>=.8)return 2*t-1
 return (t-.2)**2/.6
}
function airPoint(a,b,t,bend){
 // The landing sample already includes the full lateral offset.
 const spin=turnFraction(t)-t
 // The end point includes wind. Quadratic drift starts with zero
 // sideways speed and reaches the entire displacement at touchdown.
 const pull=t*(t-1)
 return {x:a.x+t*(b.x-a.x)+bend.x*spin+(bend.wx||0)*pull,
         y:a.y+t*(b.y-a.y)+bend.y*spin+(bend.wy||0)*pull}
}
function conditions(panel){
 const y=panel(914,705,'Playing conditions'),x=W/2,st=stats()
 const [name,cue,detail]=skyDetails(st)
 ledgerText(map.name+'   ·   '+sunName()+'   ·   '+name+'   ·   '+cue,x,y+102,22,bookInk,'center',1,800,786)
 ledgerText(detail,x,y+133,17,bookTeal,'center',1,700,796)
 ledgerText('The rune ring stays at full power. The odds follow your chosen power up to first contact.',x,y+163,17,oakInk,'center',0,700,814)
 const swatches=['Sand','Obstacle','Water','Out of bounds']
 swatches.forEach((name,i)=>{
  const u=x-342+i*184,shade=hazardPigments[i+1]
  dia(u,y+192,8,'#50311d');dia(u,y+192,6,shade.edge);dia(u-1,y+191,2.3,shade.light)
  ledgerText(name,u+15,y+192,16,shade.ink,'left',0,800,145)
 })
 const local=localAir(st,shotWind())
 const l=linksGround,parts=[windLabel(local),exposureText(st)].filter(Boolean)
 ledgerText(parts.join('   ·   '),x,y+221,17,bookTeal,'center',0,800,800)
 rule(x-383,y+243,766)
 // Base lie costs include the local course rule. Personal equipment,
 // ward and cleansing effects update the highlighted row immediately.
 const deep=l?.id===0&&l.tier===2,drift=l?.id===6&&l.tier===2,bank=l?.id===7&&l.tier>0
 const table=[['LIE','CARRY','SPREAD'],['Tee box','Normal','Normal'],['Fairway','Normal','Normal'],
  [drift?'Deep snow':bank?'Rough / mud':'Rough',drift?'−25%':bank?'−20% / −26%':'−20%','+20%'],
  [deep?'Deep bunker':'Sand bunker',deep?'−45%':'−40%','+40%']]
 for(const [i,row] of table.entries()){
  const yy=y+274+40*i,here=i>0&&st.l===['','Tee','Fairway','Rough','Sand'][i]
  if(here){
   box(x-350,yy-18,700,36,'#ba812531',6)
   if(i>=3){
    const pct=(amount,sign)=>amount?sign+round(100*amount)+'%':'Normal'
    row[1]=pct(st.carryLoss,'−');row[2]=pct(st.liePenalty,'+')
    if(i===3&&bank)row[0]=st.site.soil?'Muddy rough':'Rough'
   }
  }
  for(let j=0;j<3;j++)ledgerText(row[j],x+[-308,8,223][j],yy,i?19:15,here?bookTeal:i?oakInk:rustInk,j?'center':'left',i?0:1,here?800:700,220)
 }
 rule(x-383,y+463,766)
 const notes=l?groundTours[l.id].slice(1,l.tier+1):[]
 if(l?.hills)notes.push('Grass marks point downhill.')
 else if(woodlandEdges[layoutIndex()])notes.push(l.id===0?'Low shots can catch a fallen pine.':'Rock throws the ball back.')
 ledgerText(groundNote(),x,y+490,19,rustInk,'center',1,700,798)
 ledgerText(notes.join('  ')||'Water costs one stroke. Out of bounds costs two and returns you to the tee.',x,y+522,16,oakInk,'center',0,700,798)
 ledgerText('After striking an obstacle, your next shot can pass through it for free.',x,y+554,16,bookTeal,'center',0,700,780)
 btn(x-117,y+588,234,63,'OK',closeMenu,true,23)
}
function defaultTarget(){
 if(map.sound)return remainingLine(map.lanes[0])[0]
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
// A route supplies a bearing. Its odds assume full power,
 // exactly as on the course, even when the target is the green.
function routeShot(line,k=planClub){
 return statisticsAt(k,currentClub(k),line.target,false,1,currentSkill(),true)
}
function takeLine(line){
 if(!allowClub(currentClub(planClub)))return
 closeMenu()
 P.club=planClub;refreshEquipment()
 setAimMark(line.target)
 returnView();settleAim();checkpoint()
}
function routePanel(panel){
 const m=W/2,top=panel(1270,788,'Routes'),b0=map.atlas
 const z=min(536/b0.w,588/b0.h),w=z*b0.w,h=z*b0.h
 const x=m-310-w/2,y=top+420-h/2
 const plot=p=>[x+(p.x-b0.x)*z,y+(p.y-b0.y)*z]
 const lines=routeChoices(),[bx,by]=plot(P.ball)
 const right=m+14,wide=548
 ledgerText(map.name,right,top+133,map.name.length>=17?28:33,gold,'left',1,700,wide-180)
 txt('Par '+par+'   •   '+lie(P.ball),right+wide,top+136,20,pale,'right',1)
 rule(right,top+170,wide)
 for(const [i,label] of ['Driver','Iron','Wedge'].entries()){
  const a=right+i*186
  btn(a,top+182,174,48,label+'   '+fmt(statisticsAt(i).range)+' yd',()=>planClub=i,planClub===i,17)
 }
 const gate=map.gates?.[0]
 ledgerText(gate?(gate.needs?'With '+gate.needs+', stop':'Stop')+' in teal to travel to violet.':'Choose a line. Odds assume full power.',right,top+247,16,'#67442a','left',0,600,wide)
 box(x-6,y-6,w+12,h+12,'#734321',7)
 c.save();c.imageSmoothingEnabled=true
 c.beginPath();c.rect(x,y,w,h);c.clip()
 if(map.authored)designMiniature(x,y,z,b0)
 else c.drawImage(assets[landscapeId(layoutIndex())],x,y,w,h)
 eveningCourse(x,y,w,h,true)
 for(let line of lines){
  c.beginPath();c.moveTo(bx,by)
  for(let p of line.path)c.lineTo(...plot(p))
  c.strokeStyle='#0b1829a8';c.lineWidth=5;c.stroke()
  c.setLineDash([7,5]);c.strokeStyle=line.color;c.lineWidth=3;c.stroke();c.setLineDash([])
 }
 for(const g of map.gates||[]){wayIcon(6,...plot(g.from),22);wayIcon(7,...plot(g.to),22)}
 mapPennant(...plot(pin),23)
 ring(bx,by,7,7,ink,'#fff',3)
 c.restore()
 if(h<475){
  txt(courseName()+'    •    Hole '+holeLabel(),m-310,y-42,22,gold,'center',1)
  txt('Par '+par+'    •    '+lie(P.ball),m-310,y+h+38,19,fog)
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
  txt('Full power',right+wide-22,yy+35,19,gold,'right')
  ledgerText(line.tip,right+22,yy+72,18,'#67442a','left',0,500,wide-44)
  const st=routeShot(line)
  const forecast=predict(st,lineOdds),outcomes=forecast.rows.slice(0,2).map(percentText)
  if(forecast.gates)outcomes[1]='Gate '+oddsNumber(forecast.gates)
  const label='Aim here'
  ledgerText(outcomes.join('   •   '),right+22,yy+121,17,bookTeal,'left',0,700,wide-236)
  btn(right+wide-196,yy+96,178,49,label,choose,hot,17)
 }
 if(lines.length===1){
  rule(right,top+476,wide)
  txt('Reading the green',right,top+517,23,gold,'left',1)
  const radius=onePutt(currentClub(planClub))
  const putting=radius?'One putt within '+fmt(radius)+' yd.':'One-putt ring sealed.'
  txt(putting+(heldHex(bloodmoon)?' Three putts beyond the red ring.':' Two elsewhere on the green.'),right,top+556,18,pale,'left')
  txt('Drop it in or roll it over the lip to hole out.',right,top+589,18,fog,'left',0,500)
 }
 btn(right,top+649,251,59,'Playing conditions',()=>openMenu('terrain'),false,19)
 btn(right+wide-273,top+649,273,59,'Back to course',closeMenu,true,20)
}
