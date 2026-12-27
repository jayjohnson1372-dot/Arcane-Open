// The compact survey view does not create a live hole or advance a run.
// The outline comes from the editable yard grid, including during a drag.
function inkSurvey(){
 const s=studio,v=s.paint,icy=['snow','frost'].includes(myPlot().weather)
 const tex=make(lotW,lotH,()=>{
  const image=c.createImageData(lotW,lotH),a=image.data
  const tones=icy?[[182,208,231],[54,154,133],[142,211,76],,,[69,161,200],,,[250,208,146]]:
    [[103,153,29],[145,202,22],[179,222,39],,,[20,128,152],,,[250,208,146]]
  for(let y=0,k=0;y<lotH;y++)for(let x=0;x<lotW;x++,k++){
   const t=v[k],col=tones[t],grain=(((x*7841^y*391^x*y*713)%43)/43-.5)*(t===0?26:9)
   const edge=(x>0&&v[k-1]!==t)||(y>0&&v[k-lotW]!==t)
   const gloss=(t===1?((x+y)%22<11?9:-7):t===2?((x+y)%9<5?11:0)+((x-y+lotH)%9<5?-10:3):
     t===5?sin(.13*x+.4*y)*6+(((x*17+y*1237)%293)%73===0?46:0):
     6*sin(x*.105+y*.037)+4*sin(y*.091)-26*max(0,1-min(x,lotW-x,y,lotH-y)/38))
   for(let j=0;j<3;j++)a[k*4+j]=(col[j]+grain+gloss)*(edge?.49:1)
   a[k*4+3]=255
  }
  c.putImageData(image,0,0)
 },s.canvas)
 s.canvas=tex
 return tex
}
function planIcon(type,x,y,d,angle=0,winter=false){
 c.save();c.translate(x,y);c.rotate(angle*PI/180);c.imageSmoothingEnabled=true
 if(type==='fir'||type==='oak'){
  const fir=type==='fir',art=winter?sceneArt(322,fir?1:2):crownImage(fir?8:0,0)
  const h=d*art.height/art.width
  oval(d*.12,0,d*.53,d*.15,'#17281175');c.drawImage(art,-d*.5,-h*.94,d,h)
 }else if(type==='bridge'){
  c.scale(d/48,d/48);timberBridge(48,166)
 }else if(type==='tee'){
  c.scale(d/30,d/30)
  box(-15,-8,30,16,'#24370e',3)
  box(-14,-7,28,14,'#a7d324',3)
  for(let j=-10;j<=10;j+=7)rect(j,-7,3,14,'#dcf74f80')
  for(let u of [-13,13]){
   ln(u,-6,u,-10,'#583519',3)
   ring(u,-10,1.8,1.8,'#113451','#38d9ff',1.1)
  }
  ring(0,0,1.5,1.5,'#3f251c','#fffae6',1)
 }else if(type==='pin'){c.scale(d/42,d/42);flag(0,0)}
 else wayIcon(type==='exit'?7:fixtures[type][1],0,-d*.31,d)
 c.restore()
}
function deskBoard(){
 const s=studio,h=myPlot(),b=workshopBounds(),{x,y,z,w,h:height,cx,cy}=b
 const icy=h.weather==='frost'||h.weather==='snow',p=planPoint()
 enamel(x-5,y-6,w+10,height+11,'tide')
 c.save()
 c.beginPath();c.rect(x,y,w,height);c.clip()
 rect(x,y,w,height,'#0e3032')
 for(let j=0;j<w+height;j+=20)ln(x+j,y,x+j-height,y+height,'#f7d9990a',1)
 compassRose(x+41,y+41,28)
 fieldText('N',x+41,y+82,14,40,gold)
 const a=lotW/2,d=lotH/2
 c.translate(cx,cy);c.scale(z,z);c.translate(-a,-d)
 rect(-2,-2,lotW+4,lotH+4,'#c69d54')
 c.imageSmoothingEnabled=true
 c.drawImage(s.texture??=inkSurvey(),0,0)
 const hovered=s.tool==='move'&&hit(x,y,w,height)?closestPiece(p):null
 const order=h.objects.map((o,i)=>({...o,i})).sort((a,b)=>a.y-b.y)
 const selected=mySelection()
 if(s.grid){
  for(let j=10;j<lotH;j+=10)ln(0,j,lotW,j,j%50?'#fff3ac34':'#ffe8ac90',1/z)
  for(let j=10;j<lotW;j+=10)ln(j,0,j,lotH,j%50?'#fff3ac34':'#ffe8ac90',1/z)
 }
 const portals=h.objects.filter(o=>o.type==='gate')
 for(let j=0;j+1<portals.length;j+=2){
  const a=portals[j],b=portals[j+1]
  c.setLineDash([4,2]);ln(a.x,a.y,b.x,b.y,'#4a1964d9',1.6/z);c.setLineDash([])
 }
 for(const a of order){
  const d=siteDia(a),o=h.objects[a.i],index=portalOrder(h,o)
  planIcon(index>=0&&index%2?'exit':a.type,a.x,a.y,d,a.angle,icy)
  if(index>=0)signText(String(1+floor(index/2)),a.x,a.y+4,14/z,12,'#fff')
  if(o===selected||hovered===a.i)
   ring(o.x,o.y,d*.53,d*.53,'#fff4a4',null,2/z)
 }
 planIcon('tee',h.tee.x,h.tee.y,30)
 planIcon('pin',h.pin.x,h.pin.y,25)
 if(selected?.x!=null){
  const a=selected
  ring(a.x,a.y,4,4,'#392319','#fff6b0',1/z)
  ring(a.x,a.y,12,12,'#fff3a1',null,1.4/z)
 }
 const key=s.tool
 if(!s.page&&!s.nameField&&hit(x,y,w,height)&&dist(keepInLot(p),p)<1){
  if(typeof key==='number'){
   ring(p.x,p.y,s.radius,s.radius,'#191419',pigments[key][1]+'64',3.4/z)
   ring(p.x,p.y,s.radius,s.radius,'#fff8d8',null,1.6/z)
  }else if(!s.drag&&fixtures[key]){
   const next=key==='gate'&&portals.length%2?'exit':key
   c.globalAlpha=.68;planIcon(next,p.x,p.y,siteDia({type:key,size:s.size}),s.angle,icy)
  }
 }
 c.restore()
 const len=25*z
 const dy=y+height-17
 if(len<w*.4){
  box(x+9,dy-20,len+19,30,'#121d20c4',6)
  ln(x+18,dy+3,x+18+len,dy+3,'#fff1c9',1.6)
  for(const q of [0,len])ln(x+18+q,dy-1,x+18+q,dy+6,'#fff1c9',1.4)
  fieldText('25 yd',x+18+len/2,dy-8,13,len+10)
 }
}
function paletteChoice(key,x,y,w,h){
 const s=studio,terrain=typeof key==='number',active=key===s.tool
 const name=terrain?pigments[key][0]:fixtures[key]?.[0]||{tee:'Tee box',pin:'Flag',move:'Select',pan:'Pan',grid:'Grid'}[key]
 const hot=zone(x,y,w,h,()=>key==='grid'?s.grid=!s.grid:selectTool(key))
 const chosen=key==='grid'?s.grid:active
 paperTray(x,y,w,h,hot,chosen)
 const u=x+w/2,v=y+h*.38
 if(terrain){
  ring(u,v,25,13,'#492d1c',pigments[key][1],2)
  for(let j=-1;j<=1;j++){
   if(key===1)ln(u+j*11-3,v+8,u+j*11+7,v-8,'#ddfa674f',6)
   if(key===5)ln(u-16+j*3,v+j*5,u+11+j*3,v+j*5,'#73f7f3',1.5)
   if(key===8)oval(u+10*j,v+sin(j)*5,2.5,1.4,'#b57935')
   if(key===0)poly([u+j*10-6,v-5,u+j*10-1,v-1,u+j*10+2,v-8,u+j*10+2,v+6],'#345311')
  }
  if(key===2)ring(u,v,5,2.3,'#fffcef','#21322c',2)
 }else if(key==='grid'){
  for(let j=-1;j<=1;j++){
   ln(u+j*9,v-13,u+j*9,v+13,bookTeal,2);ln(u-13,v+j*9,u+13,v+j*9,bookTeal,2)
  }
 }else if(key==='bridge')planIcon(key,u,v,10,53)
 else if(['fir','oak','pin'].includes(key))planIcon(key,u,v+15,key==='pin'?33:29)
 else planIcon(key,u,v+(key==='tee'?0:12),key==='tee'?44:38)
 fieldText(name,u,y+h-15,16,w-14,chosen?'#7e2116':bookInk)
}
function deskToolbox(x,y){
 const s=studio,key=s.tool,sel=typeof s.selected==='number',q=mySelection()
 ledgerFrame(x,y,370,750,false,true)
 const u=x+19
 btn(u,y+16,159,50,'Select',()=>selectTool('move'),key==='move',18,'Move an object, tee or flag   ·   V')
 btn(u+170,y+16,161,50,'Pan',()=>selectTool('pan'),key==='pan',18,'Drag to pan when zoomed in   ·   Shift')
 paperHeading('Terrain',u+3,y+93,21,254)
 ;[...designInks,'grid'].forEach((t,i)=>paletteChoice(t,u+i%3*113,y+112+floor(i/3)*74,106,67))
 paperHeading('On the course',u+3,y+277,21,246)
 fieldText(myPlot().objects.length+' / 150',u+328,y+277,15,70,bookTeal,'right')
 ;['tee','pin',...Object.keys(fixtures)].forEach((t,i)=>paletteChoice(t,u+i%3*113,y+299+floor(i/3)*72,106,65))
 const isBrush=typeof key==='number',adjust=isBrush||sel||fixtures[key]
 const size=isBrush?s.radius*2+' yd':adjust?round(100*sizeSteps[sel?q.size:s.size])+'%':''
 if(adjust){
  btn(u,y+666,58,51,'−',()=>scalePiece(-1),false,23,'Smaller   ·   [')
  btn(u+273,y+666,58,51,'+',()=>scalePiece(1),false,23,'Larger   ·   ]')
  paperHeading((isBrush?'Width  ':'Scale  ')+size,u+165,y+691,21,188,'center',bookTeal)
 }else fieldText(key==='pan'?'Zoom in, then drag the map.':'Select a piece to move or rotate.',x+185,y+692,17,322,bookTeal)
}
function namePlate(x,y,w,text,key){
 const s=studio,active=s.nameField===key
 const hot=zone(x,y,w,43,()=>nameDraft(key),'Rename '+key)
 box(x,y,w,43,active?'#3a1827':hot?'#774225':'#88532d',7)
 box(x+2,y+2,w-4,39,active?'#fff9de':hot?'#ffe1a2':'#fff0bd',5)
 fieldText(active?s.text+'|':text,x+13,y+22,19,w-60,bookInk,'left')
 if(active)fieldText('OK',x+w-24,y+22,14,34,bookTeal)
 else medal(8,x+w-24,y+21,31)
}
function deskSurvey(x,y){
 const s=studio,h=myPlot(),n=s.doc.holes.length,u=x+19,w=332
 ledgerFrame(x,y,370,750,false,true)
 paperHeading('Course',u,y+29,22,158)
 fieldText(s.unsafe?'Save failed':'Local draft',u+w-6,y+29,15,146,s.unsafe?bookRed:bookTeal,'right')
 namePlate(u,y+49,w,s.doc.name,'course')
 btn(u,y+109,56,43,'‹',()=>setPlot(s.index-1),false,24,'Previous hole')
 btn(u+w-56,y+109,56,43,'›',()=>setPlot(s.index+1),false,24,'Next hole')
 paperHeading('Hole '+(s.index+1)+' of '+n,u+166,y+131,20,205,'center')
 namePlate(u,y+164,w,h.name,'hole')
 const options=[['Add',()=>addPlot('new')],['Copy',()=>addPlot('copy')],['Remove',removePlot]]
 options.forEach(([t,f],i)=>btn(u+i*113,y+220,106,42,t,f,false,16,'Undo with Z'))
 if(n>1){
  btn(u,y+271,158,37,'Move earlier',()=>movePlot(-1),false,15)
  btn(u+170,y+271,162,37,'Move later',()=>movePlot(1),false,15)
 }else rule(u,y+289,w)
 fieldText('Par',u+2,y+343,18,62,bookInk,'left')
 for(let i=3;i<=5;i++)btn(u+69+(i-3)*91,y+321,81,44,String(i),()=>changePlan((d,h)=>h.par=i),i===h.par,18)
 const weather=Object.keys(seasons),j=weather.indexOf(h.weather)
 const cycle=d=>changePlan((doc,p)=>p.weather=weather[(j+d+weather.length)%weather.length])
 btn(u,y+379,56,46,'‹',()=>cycle(-1),false,24)
 btn(u+w-56,y+379,56,46,'›',()=>cycle(1),false,24)
 fieldText('WEATHER',u+166,y+388,13,162,bookTeal)
 paperHeading(seasons[h.weather][0],u+166,y+412,19,194,'center',bookInk)
 const type=s.selected!=null?mySelection()?.type:s.tool
 const prop=!!fixtures[type],obj=typeof s.selected==='number'
 if(prop){
  const angle=obj?mySelection().angle:s.angle
  btn(u,y+438,191,45,'Rotate    '+angle+'°',()=>turnPiece(15),false,17,'R or Shift + R')
  if(obj)btn(u+201,y+438,131,45,'Delete',removePiece,false,17,'Remove selected object')
  else fieldText('R   /   Shift R',u+265,y+461,16,120,bookTeal)
 }else{
  rule(u,y+451,w)
  fieldText(round(designDistance(h))+' yd     •     300 × 560 yd lot',u+166,y+474,16,w,bookTeal)
 }
 const bad=s.report.error
 enamel(u,y+505,w,83,bad?'ember':'tide')
 medal(bad?9:6,u+39,y+546,54)
 fieldText(bad?'Check this hole':'Ready to play',u+74,y+530,18,w-90,bad?'#ffcf9b':gold,'left')
 fieldText(bad||round(designDistance(h))+' yd    •    Par '+h.par,u+74,y+561,15,w-90,pale,'left')
 const hero=d=>s.golfer=(s.golfer+d+8)%8
 btn(u,y+604,47,42,'‹',()=>hero(-1),false,21)
 btn(u+w-47,y+604,47,42,'›',()=>hero(1),false,21)
 fieldText(golfers[s.golfer][0],u+166,y+625,18,203,bookInk)
 btn(u,y+665,157,59,'Test hole',()=>playDesign(false),!bad,18)
 btn(u+168,y+665,164,59,'Play course',()=>playDesign(true),false,18)
}
function planFiles(){
 const s=studio,x=W/2-491,y=H/2-371,u=x+48,w=886
 buttons=[];showHint=''
 rect(0,0,W,H,'#090e1dcc');scrollPanel(x,y,982,740,'Course library')
 ico('close',x+910,y+17,exitDesigner,'Return to editor',46)
 paperHeading('Local saves',u,y+111,24,226)
 fieldText('Unfinished courses can be saved here.',u+w,y+111,18,615,bookTeal,'right')
 for(let j=0;j<4;j++){
  const slot=s.shelf[j],v=y+146+81*j
  paperTray(u,v,w,71,false,false)
  medal(6,u+39,v+34,51,!slot)
  fieldText(slot?.doc.name||'Empty slot',u+82,v+26,20,278,bookInk,'left')
  fieldText(slot?'Slot '+(j+1)+'   •   '+slot.doc.holes.length+(slot.doc.holes.length===1?' hole':' holes'):'Slot '+(j+1),u+82,v+49,15,290,bookTeal,'left')
  if(slot){
   btn(u+374,v+11,139,48,'Open',()=>replaceDraft(slot.doc,slot.index),false,17)
   btn(u+522,v+11,143,48,'Append',()=>combineDraft(slot.doc),false,17,'Add these holes to the open course')
  }
  btn(u+679,v+11,192,48,slot?s.pending===j?'Confirm replace':'Replace':'Save here',()=>{
   if(slot&&s.pending!==j){s.pending=j;return}namedSave(j)
  },s.pending===j||!slot,17)
 }
 paperHeading('Course files',u,y+494,24,258)
 fieldText('Arcane Links   •   JSON',u+w,y+494,17,377,bookTeal,'right')
 ;[['Open file',()=>importDesign()],['Append file',()=>importDesign(true)],['Export hole',()=>outputDesign(true)],['Export course',()=>outputDesign()]].forEach(([t,f],i)=>btn(u+i*224,y+528,211,52,t,f,false,18))
 fieldText('Files must contain playable holes. Open replaces the draft. Append adds holes at the end.',W/2,y+610,17,w,bookInk)
 btn(u+190,y+642,244,53,'Blank course',()=>replaceDraft(newPlan()),false,18,'Start fresh. Undo with Z.')
 btn(u+452,y+642,244,53,'Sample course',()=>replaceDraft(samplePlan()),false,18,'Open Willow Crossing. Undo with Z.')
}
function workbench(){
 const s=studio,mid=W/2,y=H/2-367,b=workshopBounds(),l=b.x-391,r=b.x+b.w+21
 rect(0,0,W,H,'#100e20c4')
 ledgerFrame(l,y-70,370,53,false,false,1)
 brassType('Course editor',l+185,y-44,27,290)
 onPaper=true
 deskBoard();deskToolbox(l,y);deskSurvey(r,y)
 const f=y-67
 btn(b.x,f,105,46,'Undo',()=>stepBack(),false,17,'Undo   ·   Z')
 btn(b.x+112,f,105,46,'Redo',()=>stepBack(true),false,17,'Redo   ·   Y')
 btn(b.x+b.w-248,f,55,46,'−',()=>designerZoom(.8),false,24)
 btn(b.x+b.w-187,f,124,46,round(s.view*100)+'%',()=>designerZoom(0),false,17,'Reset the view')
 btn(b.x+b.w-56,f,56,46,'+',()=>designerZoom(1.25),false,21)
 btn(r,f,292,46,'Save & open',chooseShelf,false,18,'Save, load, combine or export courses')
 ico('close',r+320,f,exitDesigner,'Return to title',46)
 const helper=s.nameField?'Type a name. Press Enter to keep it or Esc to cancel.':
  s.tool==='gate'?'Place the teal entry first and the violet exit second. Matching numbers are linked.':
  s.tool==='bridge'?'Drag a bridge over water. Rotate with R or Shift + R and resize with [ and ].':
  s.tool==='move'?'Drag to move   •   Arrow keys to nudge   •   R to rotate   •   Delete to remove   •   Z to undo':
  typeof s.tool==='number'?'Drag to paint   •   [ and ] adjust the brush   •   Wheel to zoom   •   Shift and drag to pan':
  'Click to place   •   V to select   •   Wheel to zoom   •   Shift and drag to pan'
 fieldText(helper,mid,H-31,17,W-58,'#fff1c5')
 if(s.page)planFiles()
 if(s.notice&&s.notice.until>clock){
  const w=clamp(s.notice.text.length*10+44,340,1050)
  enamel(mid-w/2,H-60,w,50,s.notice.warn?'ember':'tide')
  fieldText(s.notice.text,mid,H-35,18,w-28)
 }
}
