// Only fixed portals have course markers. They never award a pickup.
function wayIcon(i,x,y,d){
 const sheet=assets[468]
 if(!sheet)return
 const a=sheet.width/4,b=sheet.height/4
 c.drawImage(sheet,a*(i%4)+2,b*floor(i/4)+2,a-4,b-4,x-d/2,y-d/2,d,d)
}
function markCourse(i){
 if(map.marked)return
 if(!map.authored){
  map.gates=[]
  if(map.foxfire){
   const pair={74:[[553,430],'Hop'],76:[[540,534],'Topple'],80:[[316,531],'Hop']}[i]
   if(pair){
    const [exit,needs]=pair
    map.gates.push({from:map.point(map.gift),to:map.point(exit),r:11,needs})
   }
  }
 }
 map.marked=true
}
function opensGate(g,st){
 return !g.needs||g.needs==='Hop'&&st.hops>0||g.needs==='Topple'&&(st.treePass||st.ignore>0)
}
function gateTravel(st,point,points,arcs){
 for(const g of map.gates||[]){
  if(dist(g.from,point)>g.r||!opensGate(g,st)||dist(P.ball,g.from)<=g.r)continue
  const to={x:g.to.x,y:g.to.y}
  const arc=flightArc(point,to,7)
  arc.phase='gate';arcs.push(arc);points.push(to)
  return {from:point,to,needs:g.needs}
 }
 return null
}
function drawWaymarks(){
 paintFallLines()
 paintStreams()
 for(const g of map.gates||[]){
  const st=stats(),open=opensGate(g,st)
  for(const [i,a] of [g.from,g.to].entries()){
   c.save()
   const col=i?'#b38bff':open?'#adfff3':'#a9cbd4'
   ring(a.x,a.y,i?5:g.r,i?5:g.r,col,'#33236d48',1.2/sx)
   if(map.authored)designStamp(i?7:6,a.x,a.y,a.r*1.48,a.rad)
   else wayIcon(i?7:6,a.x,a.y-5,12)
   if(open)for(let j=0;j<5;j++){
    const v=reduceIdle.matches?j/5:(j/5+clock*.73)%1
    oval(a.x+sin(v*7+j)*4,a.y-v*10,.58,.58,col)
   }
   c.restore()
  }
 }
 if(map.foxfire&&layoutIndex()===82){
  const a=map.point([157,903])
  wayIcon(15,a.x,a.y-6,16)
 }
}
function markNotes(){
 if(screen||flight)return
 let info=''
 for(const g of map.gates||[])if([g.from,g.to].some(a=>dist(screenPos(a),{x:mx,y:my})<max(16,g.r*sx))){
  info=(g.needs?'Use '+g.needs+'  ·  ':'')+'Finish in the teal gate to reach the violet gate'
 }
 if(info){
  const w=min(568,info.length*8.9+32),x=clamp(mx,w/2+15,W-w/2-15),y=clamp(my-62,125,H-274)
  ledgerFrame(x-w/2,y-20,w,40,false,false,1);brassType(info,x,y,16,w-28,'#fff3b7')
 }
}
function gateLegend(x,y,w){
 const g=map.gates?.[0]
 if(!g)return
 ledgerFrame(x,y,w,65,false,false,1)
 wayIcon(6,x+25,y+24,28)
 fieldText(g.needs?g.needs+' gate':'Portal',x+47,y+24,17,w-58,'#abfff0','left')
 fieldText('Stop in teal to reach violet.',x+14,y+47,15,w-28,pale,'left')
}
