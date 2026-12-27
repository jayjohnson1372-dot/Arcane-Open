let ease=1,W=1440,H=900,scale=1,rotated=false,mx=-150,my=-100,buttons=[],hover='',hoverCard=-1,down=false,showHint='',lastFrame=0
const pale='#fff5db',fog='#e2d8ec',lineGold='#d99c49',deep='#131831',rim='#835434',theme=['#ff9656','#71e59c','#ca9bff','#ffcf63','#75deff']
// The course ledger is ink on deckle-edged paper, pinned to old oak.
// Grain, knots and fibers are painted once per panel size.
let onCourseHud=false
const oakCache=new Map(),folioCache=new Map(),heraldFont='Georgia,"Palatino Linotype","Times New Roman",serif'
const oakInk='#341a0f',rustInk='#803016',fernInk='#0c554e'
function nail(x,y,r){
 oval(x+.7,y+1,r+1,r+1,'#30170c')
 oval(x,y,r,r,grad(x,y-r,x,y+r,['#ffe1a1','#bc7a3b','#653415']))
 oval(x-r*.32,y-r*.46,r*.46,r*.28,'#fff2bd')
 ln(x-r*.54,y+r*.27,x+r*.5,y-r*.32,'#542d14',max(.6,r*.33))
}
function woodgrain(w,h,random,lit){
 const dark=lit?'#601e0e5e':'#270d076f'
 const light=lit?'#ffd36c67':'#ffcb7157'
 for(let i=0;i<h*1.2;i++){
  const x=random()*w*.92-5,y=random()*h,end=x+random()*w*.58+10
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+8,y+2.5,end-13,y-4*random(),end,y+random()*2-1)
  brush(.45+random()*.94,i%4===0?light:dark)
 }
 for(let j=0;j<ceil(w/172);j++){
  const x=w*(j+random())/ceil(w/172),y=6+random()*(h-12)
  for(let k=0;k<4;k++)ring(x,y,3+k*4,.72+k*.97,k%2?light:dark,k===0?dark:null,.85)
 }
}
function cutPaper(w,h,random){
 const l=8,r=w-8,t=7,b=h-7
 const pts=[]
 function side(x,y,u,v){
  const d=hypot(u-x,v-y),n=ceil(d/6)
  for(let j=0;j<n;j++){
   const k=j/n,m=random()-.54
   const a=j>2&&j<n-2&&random()<.062?2.2+m*3:m*1.4
   pts.push(x+(u-x)*k+(y-v)*a/d,y+(v-y)*k+(u-x)*a/d)
  }
 }
 side(l,t,r,t);side(r,t,r,b);side(r,b,l,b);side(l,b,l,t)
 poly(pts,grad(0,0,0,h,['#cd893b','#f7d997','#ffe6aa','#ecc37d','#ce8c42']))
 brush(2.8,'#4e260f');brush(1,'#ffdf8a')
 c.save();c.clip()
 glow(w*.45,h*.48,max(h*.88,w*.46),'#fff1c1ec')
 // Foxing gathers near the deckled edge while the center stays legible.
 for(let j=0;j<(w+h)*.34;j++){
  const a=random()*w,v=random()*h,k=random(),e=random()<.5
  const x=e?a:(random()>.5?l+k*k*14:r-k*k*14)
  const y=e?(random()>.5?t+k*k*13:b-k*k*13):v
  oval(x,y,.4+random()*2.5,.5+random()*1.7,j%4?'#853c0f27':'#6e210e33')
 }
 for(let i=0;i<min(5200,w*h/42);i++){
  const x=random()*w,y=random()*h
  ln(x,y,x+random()*5,y+random()*1.7-.85,i%3?'#652e0815':'#fff6cd59',.5+random()*.6)
 }
 for(let i=0;i<9;i++)glow(random()*w,random()*h,random()*24+6,'#bb64221c')
 c.restore()
}
function ledgerFrame(x,y,w,h,hot=false,trim=false,style=0){
 const paper=!style&&(trim||w>=190),lit=style===2,key=[w,h,style,paper,hot].join('/')
 const large=w*h>155000,cache=large?folioCache:oakCache
 let art=cache.get(key)
 if(!art){
  if(cache.size>=(large?4:56))cache.delete(cache.keys().next().value)
  const scale=large?1:1.5
  art=make(ceil((w+20)*scale),ceil((h+20)*scale),()=>{
   const random=rng(67351+w*127+h*97+style)
   c.scale(c.canvas.width/(w+20),c.canvas.height/(h+20));c.translate(10,10)
   c.lineJoin='round';c.lineCap='round'
   const bevel=h>65?8:5
   box(-2,4,w+4,h+4,'#1c0e0a80',bevel)
   box(-2,-2,w+4,h+6,'#251009',bevel)
   box(0,0,w,h+2,'#4d230f',bevel)
   box(0,0,w,h,grad(0,0,0,h,['#ead296','#864416','#59250e','#d99448']),bevel)
   box(2,2,w-4,h-5,hot?'#ffe7a2':'#40200f',bevel-1)
   c.save()
   const cols=lit?['#f6b143','#c46b24','#a94714','#793113']:['#b57032','#80401d','#6b3419','#482110']
   box(3,3,w-6,h-7,grad(0,0,0,h,cols),bevel-2);c.clip()
   woodgrain(w,h,random,lit)
   ln(4,5,w-4,5,'#ffd78398',1.7);ln(4,h-6,w-4,h-6,'#301208b5',2)
   if(!paper){
    for(let j=0;j<9;j++){
     const u=random()>.5?w:0,v=random()*h,d=(u?-1:1)*(random()*15+4)
     poly([u,v,u+d,v-1.5,u,v+1.4],'#2f120a8a')
    }
    if(hot)rect(0,0,w,h,'#ffc75e38')
   }
   c.restore()
   if(paper)cutPaper(w,h,random)
   for(const i of [-1,1])for(const j of [-1,1]){
    const a=i<0?8:w-8,b=j<0?8:h-9
    if(paper&&h>=65){
     poly([a+i*5,b-j*15,a-i*16,b+j*5,a-i*5,b+j*5,a+i*5,b-j*5],'#60351b')
     ln(a+i*5,b-j*14,a-i*14,b+j*5,'#cb9752',1.25)
    }
    nail(a,b,paper?2.65:h>65?3.4:1.9)
   }
  })
  cache.set(key,art)
 }
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(art,round(x)-10,round(y)-10-(hot&&style?2:0),w+20,h+20)
 c.restore()
}
function ledgerText(value,x,y,size=18,col=oakInk,align='center',face=0,weight=700,width=1200){
 c.save();c.textBaseline='middle';c.textAlign=align
 c.font=(face?'bold '+(size+1)+'px '+heraldFont:weight+' '+size+'px "Trebuchet MS",Arial,sans-serif')
 c.fillStyle=col===gold?rustInk:col===aqua?fernInk:col===fog?'#573822':col===cream||col===pale?oakInk:col
 c.fillText(String(value),round(x),round(y)+1,width);c.restore()
}
// Inset wooden rail with a weighted brass grip. The index stays true to
// the current power even while the thumb is depressed.
function oakMeter({line,start,end},value,hot){
 // The rail is measured upward from the soft end. Rotate only the drawing
 // coordinates so the label and hit target stay in screen space.
 const w=start-end,fill=w*value
 c.save();c.translate(line,start);c.rotate(-PI/2);c.lineJoin='round'
 box(-18,-16,w+36,40,'#32160991',8)
 box(-17,-19,w+34,40,'#351807',8)
 box(-15,-17,w+30,34,grad(0,-17,0,17,['#ffcb7d','#965025','#49200d','#ad692a']),7)
 box(-11,-13,w+22,26,grad(0,-13,0,13,['#28150b','#602f11','#83411b']),5)
 c.save();c.translate(-10,-12)
 woodgrain(w+20,24,rng(9273),false)
 c.restore()
 c.save()
 box(-9,-11,fill+18,22,grad(0,-11,0,11,['#f2ac4d','#ffe39a','#d48731','#f1ad53','#bb611b']),6)
 c.clip();c.translate(-9,-11);woodgrain(w+18,22,rng(721),true)
 c.restore()
 for(let i=0;i<11;i++){
  const x=i*w/10,big=i%5===0
  for(const side of [-1,1]){
   ln(x,11*side,x,(big?4:7)*side,x<fill?'#783311':'#f6bf73a0',1.55)
   if(big){
    dia(x,26*side,5,'#44210c');dia(x,26*side,3.5,'#ffe28b')
   }else ln(x,22*side,x,28*side,'#ebba748e',1.35)
  }
 }
 const drag=powerPointer!==null
 // Gold backing fills the groove behind the grip.
 if(fill>0){
  box(-6,1,fill+9,7,grad(-6,0,w,0,['#ffa91d59','#e56d0652','#af330d8c']),3)
  ln(-5,-8,fill,-8,'#fff1bfa3',1.8)
 }
 c.translate(fill,0)
 if(hot||drag)glow(0,0,31,'#ffc969c7')
 // The darker cast shadow and lower brass sill give the grip thickness.
 box(-20,drag?-19:-20,42,49,'#230e0459',7)
 box(-16,-20,34,48,'#271007',6)
 box(-14,-19,30,45,grad(-14,0,16,0,['#88400e','#c76f23','#733309']),5)
 c.translate(0,drag?2:0)
 box(-16,-25,32,49,'#301409',6)
 box(-14,-23,28,45,grad(-14,0,14,0,['#78310b','#f9b155','#b6561a','#6a2b11']),4)
 for(const y of [-15,14]){
  box(-15,y-3.8,30,8,'#522206',2)
  box(-14,y-2.8,28,5.4,grad(-14,0,14,0,['#a45a18','#ffe19a','#ffc44f','#8d4710']),2)
  ln(-12,y-2,8,y-2,'#ffefa0',1.05)
 }
 ln(-7,-10,-7,9,'#672408',1.2);ln(7,-9,7,9,'#ef9a43',1)
 dia(0,0,10,'#592602');dia(0,0,8.4,'#ffdf76');dia(0,0,6.6,'#102d3d')
 poly([0,-5.4,5.4,0,0,5.4,-5.4,0],drag?'#8cfffa':'#27c6c7')
 poly([-5.4,0,0,-5.4,0,5.4],'#12787f')
 poly([0,-5.4,5.4,0,0,0],'#ecffff')
 for(const d of [-1,1])poly([-4.5,d*20,4.5,d*20,0,d*25],'#fff3b4')
 c.restore()
}
function brassType(value,x,y,size,width,color=cream,align='center'){
 c.save();c.textBaseline='middle';c.textAlign=align;c.lineJoin='round'
 c.font='bold '+size+'px '+heraldFont
 c.strokeStyle='#100d1bca';c.lineWidth=max(1.75,size*.104)
 c.strokeText(value,x,y+1,width);c.fillStyle=color;c.fillText(value,x,y,width);c.restore()
}

function txt(s,x,y,size=18,col=pale,align='center',face=0,weight=700){
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=printedColor(col)
 if(onCourseHud&&face===1&&size>=18){
  brassType(String(s),round(x),round(y)+1,size+1,1100,col,align)
  return
 }
 const display=face===1&&size>=19
 c.font=display?'italic 900 '+size+'px "Avenir Next","Trebuchet MS",Arial,sans-serif':
 weight+' '+size+'px '+(face===2?'Menlo,monospace':'"Trebuchet MS",Arial,sans-serif')
 c.fillText(s,round(x),round(y)+1)
}
function box(x,y,w,h,col,k=9){
 const r=min(k,w/3,h/3)
 poly([x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],col)
}
function frame(x,y,w,h,hot=false,trim=false){
 ledgerFrame(x,y,w,h,hot,trim,onCourseHud?0:1)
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
// Use actual text metrics. Pick the side with room, protecting the
// golfer, the full-power seal and the flag from the tooltip.
function hintBounds(text){
 const maxWidth=min(W-28,528)
 c.save();c.font='bold 16px '+heraldFont
 const lines=keyLines(text,maxWidth-38)
 const w=min(maxWidth,ceil(max(90,...lines.map(t=>c.measureText(t).width)))+36)
 const h=20+lines.length*21
 c.restore()
 const protect=[]
 if(!screen&&!journey&&!flight&&P&&pin&&map){
  const s=sight()
  protect.push([screenPos(P.ball),53],[screenPos(pin),40],[screenPos(touchdown(s)),min(198,s.radius*sx+24)])
 }
 const options=[[mx-w/2,my+25],[mx-w/2,my-h-21],[mx-w-28,my-h/2],[mx+28,my-h/2]]
 let best=null
 for(const [i,[u,v]] of options.entries()){
  const x=clamp(u,12,W-w-12),y=clamp(v,12,H-h-12)
  let score=i*.7+(abs(x-u)+abs(y-v))*.01
  if(mx>=x-3&&mx<=x+w+3&&my>=y-3&&my<=y+h+3)score+=3000
  for(const [q,r] of protect)score+=max(0,r-hypot(q.x-clamp(q.x,x,x+w),q.y-clamp(q.y,y,y+h)))
  if(!best||score<best.score)best={x,y,w,h,lines,score}
 }
 return best
}
function drawPointerHint(text){
 const {x,y,w,h,lines}=hintBounds(text)
 c.save()
 if(!screen&&!journey)ledgerFrame(x,y,w,h,false,false,1)
 else{box(x,y,w,h,'#10142df5',7);brush(1.3,'#b08b54')}
 for(const [i,line] of lines.entries())brassType(line,x+w/2,y+20.5+i*21,16,w-30,'#fff5da')
 c.restore()
}
function ico(name,x,y,fn,tip,w=54){
 let hot=zone(x,y,w,w,fn,tip)
 ledgerFrame(x,y,w,w,hot,false,name==='close'?2:1)
 icon(name,x+w/2,y+w/2,w*.57)
}
function btn(x,y,w,h,s,fn,shine=false,small=19,tip=''){
 let hot=zone(x,y,w,h,fn,tip)
 ledgerFrame(x,y,w,h,hot,false,shine?2:1)
 if(hot&&h>=33&&w>=64){
  c.save();c.lineCap='round'
  const u=y+h-7
  for(const side of [-1,1]){
   const v=x+w/2+side*(w/2-8)
   ln(v,u-6,v,u,'#fff2ab',1.7);ln(v,u,v-side*9,u,'#fff2ab',1.7)
  }
  c.restore()
 }
 if(shine&&w<90){
  box(x+3,y+3,w-6,h-7,'#bd651b59',4);brush(2,'#ffe086')
  dia(x+w/2,y+h-4,4.6,'#753811');dia(x+w/2,y+h-4,3,'#ffeb93')
 }
 if(s)brassType(s,x+w/2,y+h/2-(hot?1:0)+1,small+1,w-(w>=145&&h>46?34:19),'#fff5d3')
 return hot
}
const courseSeals=[]
function sealFor(i){
 if(courseSeals[i])return courseSeals[i]
 const emblem=holes[i].emblem
 const light=['#419e94','#ad8841','#56d6f5','#8f83d7','#4ca5da','#56d6f5','#80c54d','#d96ee6','#0acbba','#ffa332'][i]??'#56d6f5'
 return courseSeals[i]=make(80,80,()=>{
  oval(40,40,38,38,'#6f412a');oval(40,39,37,37,'#ffc968')
  oval(40,39,34,34,'#17132b');oval(40,39,32,32,grad(0,7,0,73,['#241f39',light,'#343052']))
  c.save();c.beginPath();c.arc(40,39,32,0,TAU);c.clip()
  for(let k=0;k<10;k++)star(40+28*sin(k*2.2),39+24*cos(k*2.2),k%3?1:2,'#fffcbb')
  if(holes[i].winter){
   sceneObject(322,i===36?0:i===45?5:holes[i].winterSite[2],40,69,i===36?42:i===45||holes[i].winterSite[2]===5?31:54)
  }else itemArt(emblem,40,40,emblem==='arch'?87:59)
  c.restore()
  for(let k=0;k<4;k++)dia(40+cos(k*PI/2)*36,39+sin(k*PI/2)*36,3,'#fff1bb')
 })
}
// The course seal sits on a folded tournament ribbon. Reuse its existing
// illustration, so winter and custom holes retain their own artwork.
function tourRibbon(x,y){
 c.save();c.translate(x,y);c.lineJoin='round'
 const cloth=[-27,0,27,0,27,65,0,82,-27,65]
 c.save();c.translate(2,3);poly(cloth,'#53220766');c.restore()
 poly(cloth,'#2b1510');brush(3,'#2b1510')
 poly(cloth,grad(-27,0,27,0,['#95511d','#ffe39b','#c5812c','#ffdf82','#e79839']))
 poly([-24,-1,24,-1,24,63,0,78,-24,63],grad(-24,0,24,0,['#0a3836','#1d7168','#174d51','#0b3038']))
 ln(-19,62,0,74,'#d2ae64',1.2);ln(0,74,19,62,'#d2ae64',1.2)
 tourStar(0,65,5.8)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(sealFor(layoutIndex()),-29,2,58,58)
 c.restore()
}
function holePlaque(flyover=false){
 const x=17,y=16,w=flyover?272:232,h=87
 ledgerFrame(x,y,w,h,false,true)
 tourRibbon(x+41,y+1)
 const title=courseName().toUpperCase()
 const number=flyover?'HOLE '+numberLabel(layoutIndex()):(map.sound?holeLabel()+' / 11':map.winter&&!map.authored?holeLabel()+' / 18':(S.hole+1)+' / '+runLength())
 const left=x+79,room=w-94
 ledgerText(title+'  ·  '+number,left,y+21,14,rustInk,'left',0,800,room)
 ledgerText(course[0],left,y+43,21,oakInk,'left',1,700,room)
 ledgerText('Par '+par+'   ·   '+(flyover?round(map.distance)+' yd':lie(P.ball)),left,y+66,16,fernInk,'left',0,700,room)
 if(!flyover)zone(x,y,w,h,()=>openMenu('score'),courseName()+'   •   Scorecard')
}
const scorePanelEnd=218
function top(){
 holePlaque()
 const x=17,y=16,right=W-249,v=y+54
 const space=handCheck?checkTop(handCheck):scorePanelEnd
 if(space>=137){
  const weather=space>=scorePanelEnd
  frame(right,v,232,weather?138:56,false,true)
  if(weather){
   insetRule(right+9,v+56,214,false)
   windDial(false,false,true)
  }
  const tour=onTour()||challengeCut(),paired=tour&&campaignDuel()
  const score=signed(P.score),cut=tour?cutText(postedCut(S.nine)):''
  const margin=tour?postedCut(S.nine)-P.score:0
  const standing=!margin?'On the cut':abs(margin)+(abs(margin)===1?' stroke ':' strokes ')+(margin>0?'inside the cut':'outside the cut')
  const third=campaignDuel()?S.players[1].strokes:S.mode===4?signed(S.players[1].score):tour?cut:S.practice||S.mode<2?par:(S.mode==2?S.side:S.turn)+1
  ;['STROKE',paired?'SCORE / CUT':'SCORE',vsRival()?'RIVAL':tour?'CUT':S.practice||S.mode<2?'PAR':'PLAYER'].forEach((s,i)=>{
   const u=right+42+i*74
   ledgerText(s,u,v+16,13,rustInk,'center',1,700,63)
   ledgerText([P.strokes+1,paired?score+' / '+cut:score,third][i],u,v+36,paired&&i===1?16:20,tour&&i===1?(margin<0?'#9e2316':margin>0?'#07604c':oakInk):tour&&i===2&&!paired?bookTeal:oakInk,'center',1,700,66)
   if(i<2){rect(u+37,v+11,1,34,'#98512e8c');dia(u+37,v+28,3,rustInk)}
  })
  zone(right,v,232,56,()=>openMenu('score'),courseName()+'   •   '+(tour?standing+'   •   ':'')+'Scorecard')
 }
 frame(right+51,y,79,44);icon('coin',right+71,y+22,24);brassType(String(P.gold),right+102,y+23,19,35)
 ico(audioOn?'sound':'mute',right+137,y,()=>{audioOn=!audioOn;storeData('sound',audioOn);if(audioOn)tone(620)},audioOn?'Mute':'Sound on',44)
 ico('menu',right+188,y,()=>openMenu('menu'),'Menu  •  Esc',44)
 if(campaignDuel()){
  frame(260,17,242,45,false,true)
  ledgerText('VS   '+golfers[S.heroes[1]][0],381,39,16,bookRed,'center',1,700,218)
  zone(260,17,242,45,()=>openMenu('score'),'Campfire challenge   •   Scorecard')
 }
 if(P.relics?.length){
  const x=campaignDuel()?511:S.practice||map.authored?412:261
  for(const [i,id] of P.relics.entries()){
   const cx=x+20+i*42
   relicIcon(id,cx,39,39)
   zone(cx-21,16,42,46,()=>openMenu('relics'),relicName(id)+'   •   '+golfers[id][1])
  }
 }
 if(S.practice&&groveCard(S.trial))btn(260,16,141,41,'Card trials',visitTrials,false,16,'Choose a new card   •   C')
 else if(map.authored)btn(260,16,141,41,'Edit hole',returnToDraft,false,17,'Back to your drawing   •   P')
 else if(S.practice)btn(260,16,141,41,'Practice holes',()=>openMenu('atlas'),false,16,'Choose a different hole   •   P')
 if(P.contract!=null&&!overview)wagerSlip(x,slipTop(),232)
 bookNotice()
}
// Map the entire rail to legal power on pointer, keyboard and gamepad.
let powerPointer=null,grip=null,sliderDrag=null
// Drag on the original vertical oak rail for absolute power. Move the
// pointer off either side to trim it without jumping to another value.
function resetSlider(){powerPointer=null;sliderDrag=grip=null}
function spreadGrip({line,start,end},x,y){
 const normal=clamp((y-start)/(end-start),0,1),d=sliderDrag
 if(!d){
  const initial=((P.effort??1)-minEffort)/(1-minEffort)
  // Catch the brass handle by its edge without accidentally unlocking a
  // wedge. A separate press on the open track is still absolute.
  const catchGrip=abs(x-line)<26&&abs(y-(start+(end-start)*initial))<=13&&
   (normal>0&&normal<1||normal===initial)
  const goal=catchGrip?initial:normal
  sliderDrag={y,locked:P.approach,goal,origin:normal,catchGrip,scale:1,relative:false,initial}
  return goal
 }
 const scale=1-.83*easeBetween(abs(line-x),47,147)
 if(scale<.999)d.relative=true
 const delta=(y-d.y)/(end-start)
 // Interpolate each side of the grabbed point to the actual end stop.
 // Sliding off the track switches to relative input for the rest of the drag.
 let direct=normal
 if(d.catchGrip){
  direct=normal===d.origin?d.initial:normal<d.origin?normal*d.initial/d.origin:
   d.initial+(normal-d.origin)*(1-d.initial)/(1-d.origin)
 }
 d.goal=d.relative?clamp(d.goal+delta*scale,0,1):direct
 d.scale=scale;d.y=y
 return d.goal
}
function gripTarget(value,lesson=false){
 const target=clamp(value,0,1)
 if(powerPointer===null||reduceIdle?.matches){
  if(lesson)lessonPower=target
  else setEffort(minEffort+(1-minEffort)*target)
  return
 }
 if(!grip){
  const pos=lesson?lessonPower:((P.effort??1)-minEffort)/(1-minEffort)
  grip={lesson,pos,goal:pos,v:0}
  tone(156,.048,0,'triangle',.035,83)
 }
 grip.goal=target
}
// Exact critically damped spring step, independent of the display rate.
// Limit the gap on fast swipes. Releasing always seats the grip exactly.
function weighGrip(dt,seat=false){
 const g=grip
 if(!g||powerPointer===null)return
 const omega=sliderDrag?.scale<.99?72:57,fall=Math.exp(-omega*dt)
 const dx=clamp(g.pos-g.goal,-.045,.045),velocity=g.v*dx>0?0:g.v
 const q=velocity+omega*dx
 const next=g.goal+(dx+q*dt)*fall
 const reached=seat||dx*(next-g.goal)<=0||abs(next-g.goal)<.0004
 const pos=reached?g.goal:clamp(next,0,1)
 g.v=reached?0:(velocity-omega*q*dt)*fall
 if(pos!==g.pos){
  if(floor(g.pos*5)!==floor(pos*5)&&!seat)tone(227+53*pos,.026,0,'triangle',.019,113)
  g.pos=pos
  if(g.lesson)lessonPower=pos
  else setEffort(minEffort+(1-minEffort)*pos)
 }
 if(seat)tone(176,.064,0,'triangle',.04,66)
}
function focusRect(){return {x:W-249,y:H-154,w:232,h:60}}
function powerBounds(line,bottom,h){
 const y=bottom-h
 return {x:line-46,y,w:92,h,line,start:bottom-31,end:y+59}
}
// A single footprint for normal, map and precision views. Changing the
// odds and the number of cards in hand never moves the grip.
function powerRect(){
 const f=focusRect(),bottom=f.y-11
 return powerBounds(f.x+f.w-46,bottom,min(360,bottom-444))
}
function railNote(){
 const r=powerRect()
 return {x:W-249,y:r.y,w:129,h:r.h}
}
function setEffort(value){
 if(heldHex(fetter))return
 powerTouch=clock
 P.effort=clamp(value,minEffort,1)
 if(P.effort<1&&P.approach){P.approach=false;updateView()}
}
function setGripFromPointer({start,end},lesson=false){
 gripTarget((my-start)/(end-start),lesson)
}
function pullPower(){
 const meter=powerRect()
 if(powerPointer===null)return setGripFromPointer(meter)
 gripTarget(spreadGrip(meter,mx,my))
}
function powerPanel(st){
 if(st.club===2&&!flight&&!journey&&!focusedAim()){
  const r=railNote(),x=r.x,y=r.y,m=x+r.w/2
  const hot=zone(x,y,r.w,46,toggleApproach,st.short?'Unlock wedge   •   F':st.canCheck?'Lock to cup   •   +'+wedgeLockPercent+'% spread   •   F':'The cup is out of wedge range.')
  ledgerFrame(x,y,r.w,46,hot&&st.canCheck,false,st.canCheck?2:1)
  if(st.short){box(x+4,y+4,r.w-8,37,'#115749',4);brush(1.6,'#ffda73')}
  brassType(st.short?'Unlock':st.canCheck?'Lock to cup':'Out of reach',m,y+22,17,r.w-16,st.canCheck?'#fff6c5':'#d6b896')
  if(st.canCheck&&r.h>=268){
   ledgerFrame(x,y+50,r.w,30,false,true)
   ledgerText('+'+wedgeLockPercent+'% spread',m,y+65,15,rustInk)
  }
 }
 drawMeter(powerRect(),(st.effort-minEffort)/(1-minEffort),pullPower,st.fettered)
}
function drawMeter(meter,value,adjust,sealed=false){
 const {x,y,w,h,line}=meter
 // Reserve both rails even for a touch arriving without pointermove.
 // The inner channel has priority over this non-adjusting border.
 if(!sealed&&!down)zone(x,y+30,w,h-30,()=>{},'Drag the brass grip to set power')
 const hot=sealed?false:zone(x,y+30,w,h-30,adjust,'',(u,v)=>abs(u-line)<=32&&v>=meter.end-17&&v<=meter.start+17)
 if(sealed)zone(x,y,w,h,()=>{},'Fetter locks your power at full. Discard to adjust.')
 else if(!down)zone(x,y,w,30,()=>{},adjust===pullPower?'Drag up for power. Slide sideways for fine control.':'Drag up or down to test the grip.')
 ledgerFrame(x,y,w,h,false,false,1)
 brassType(sealed?'Fetter':'Power',line,y+20,19,w-22,sealed?'#ffca70':cream)
 ln(x+12,y+34,x+w-12,y+34,'#3d190b',2)
 ln(x+12,y+35,x+w-12,y+35,'#f7be6796',1)
 oakMeter(meter,value,hot)
 if(sealed){
  const cy=(meter.start+meter.end)*.5
  c.save();c.translate(line,cy)
  for(let j=-2;j<=2;j++){
   c.save();c.translate(14*j,-6*j);c.rotate(j%2?-.15:-.74)
   ring(0,0,11,6,'#3b1b10',null,6)
   ring(0,0,11,6,'#ffa64c',null,3)
   c.restore()
  }
  box(-12,-10,24,22,'#461d19',4);brush(2,'#ffcd76')
  dia(0,0,6,'#ffb34e');c.restore()
 }
 if(sliderDrag&&adjust===pullPower){
  const at=meter.start+(meter.end-meter.start)*sliderDrag.initial
  const mark=meter.start+(meter.end-meter.start)*sliderDrag.goal
  const fine=sliderDrag.scale<.96,col=fine?'#a1ffff':'#ffe797'
  for(const d of [-1,1]){
   ln(line+d*24,mark,line+d*39,mark,'#271529',4.6)
   ln(line+d*24,mark,line+d*39,mark,col,1.9)
   if(fine)dia(line+39*d,mark,2.7,col)
  }
  if(abs(value-sliderDrag.initial)*(meter.start-meter.end)>19){
   for(const side of [-1,1]){
    const u=line+side*31
    poly([u,at-5,u-9*side,at,u,at+5],'#fff0b7');brush(1,'#472511')
   }
  }
 }
}
function spreadPanel(x,y,w,st){
 const cx=x+46,cy=y+34,r=25
 ring(cx,cy,r+2,r+2,'#24170b','#104459',2.2)
 ring(cx,cy,r,r,'#66d9de',null,1.4)
 innerSight(cx,cy,r*.5,st.effort)
 ln(cx-r,cy,cx+r,cy,'#abffff3a');ln(cx,cy-r,cx,cy+r,'#abffff3a')
 const dots=forecastSamples(st,true)
 c.beginPath()
 for(const [dx,dy] of dots){
  const a=cx+r*dx,b=cy+r*dy
  c.moveTo(a+.81,b);c.arc(a,b,.81,0,TAU)
 }
 c.fillStyle='#d8fffeca';c.fill();dia(cx,cy,2.8,gold)
 const a=x+85,b=x+w-20,mid=(a+b)/2
 ledgerText('Shot spread',mid,y+18,16,fernInk,'center',1)
 const tight=tightWeight(st.effort),base=y+56
 c.beginPath();c.moveTo(a,base)
 for(let i=0;i<=64;i++){
  const z=(i/32-1)**2
  const density=(1-tight)*Math.exp(-spreadFalloff*z)/spreadMass+4*tight*Math.exp(-softFalloff*z)/softMass
  c.lineTo(a+(b-a)*i/64,base-10.5*density)
 }
 c.lineTo(b,base);c.closePath()
 c.fillStyle=grad(0,y+28,0,base,['#1f8271cf','#1f827130']);c.fill()
 c.strokeStyle='#16534a';c.lineWidth=1.8;c.stroke()
 zone(x,y,w,75,()=>{},'A darker center means a tighter spread. Odds use the full ring.')
}
// One centered fan for drawing, pointer targeting and spell casts.
function normalPrintWidth(){
 return min(198,167+(H-900)*.038+(W-1440)*.049)
}
function handLayout(){
 const n=P.hand.length,left=264,right=W-264,span=right-left
 const target=normalPrintWidth()
 // A draw can leave six or more cards to inspect. Close the gaps and
 // straighten the fan before allowing one illustration to cover another.
 // Reserve a readable minimum for unusual long draw chains.
 const extra=n>5,fit=(span-3*(n-1))/max(1,n)
 const floorWidth=min(96,span/(1+max(0,n-1)*.59))
 const w=min(target,extra?max(fit,floorWidth):span/(1+max(0,n-1)*.78)),h=w*1.374
 const step=n<=1?0:min(w+9,(span-w)/(n-1))
 const start=left+(span-w-step*(n-1))/2,places=[]
 for(let i=0;i<n;i++){
  const t=i-(n-1)/2
  const angle=extra?clamp(t*.014,-.042,.042):clamp(t*.032,-.075,.075)
  places.push({x:start+i*step,y:H-25-h+min(12,2.8*t*t),angle})
 }
 return {w,h,places}
}
// Follow the physical card, including two copies of the same spell. A
// second cast starts from the last drawn frame even during a previous slide.
let handMotion=new WeakMap(),handRest=null
function resetHandMotion(){dropGrip();lastPaperTap=null;handMotion=new WeakMap();handRest=null}
function handPose(card,place,w){
 const target={x:place.x,y:place.y,w,angle:place.angle}
 let pose=handMotion.get(card)
 if(!pose){
  pose={...target,to:target,lift:0}
  handMotion.set(card,pose)
 }else if(pose.to.x!==target.x||pose.to.y!==target.y||pose.to.w!==w||pose.to.angle!==target.angle){
  pose.from={x:pose.x,y:pose.y,w:pose.w,angle:pose.angle}
  pose.to=target;pose.start=clock
 }
 if(pose.from){
  const t=reduceIdle?.matches?1:easeBetween(clock-pose.start,0,.26)
  for(const k of ['x','y','w','angle'])pose[k]=pose.from[k]+(pose.to[k]-pose.from[k])*t
  if(t===1){Object.assign(pose,target);pose.from=null}
 }
 return pose
}
let activeHand=null,handCheck=null
function prepareHand(){
 const {w,places}=handLayout()
 const poses=P.hand.map((card,i)=>handPose(card,places[i],w))
 // A newly arrived card shouldn't pop up under a stationary pointer.
 if(handRest&&!screen&&hypot(mx-handRest.x,my-handRest.y)>4)handRest=null
 for(const [i,p] of poses.entries()){
  const card=P.hand[i],lift=p.raised||0
  const width=min(p.w+4,(poses[i+1]?.x??Infinity)-p.x)
  const use=()=>offerPlay(P.hand.indexOf(card))
  use.heldPrint=card
  // Include the key below the lower edge. Keep adjacent print slots disjoint.
  const tab=i<8?11:0
  if(zone(p.x-2,p.y-2-lift,width,p.w*1.374+4+lift+tab,use)&&!screen&&!handRest&&!down)hoverCard=i
 }
 const selection=keyboardCard?P.hand.indexOf(keyboardCard):padCard
 if(!screen&&!down&&selection>=0&&poses[selection])hoverCard=selection
 activeHand=poses
 if(cardGrip){
  if(canGripCard(cardGrip))hoverCard=P.hand.indexOf(cardGrip.card)
  else dropGrip()
 }
 if(hoverCard>=0&&!down){
  const info=inspectCast(hoverCard)
  handCheck=info?.playRows?{...info,rows:info.playRows}:info
 }
}
// Once the cards settle, retain the composited shadows and lettering.
let fanPrint,fanStamp='',fanCards=[]
function drawHand(){
 if(!activeHand)prepareHand()
 const poses=activeHand
 function paint(i){
  const p=poses[i],hot=i===hoverCard
  if(cardGrip?.moved&&cardGrip.card===P.hand[i]){keywordHint={card:P.hand[i],hand:true,x:p.x,y:p.y,w:p.w,h:p.w*1.374};gripGhost(p);return}
  p.lift+=((hot?1:0)-p.lift)*(reduceIdle?.matches?1:ease)
  if(abs(p.lift-Number(hot))<.001)p.lift=Number(hot)
  // Limit the lift over the lie. A card away from the player still
  // has room for the full-size reading view.
  let rise=33,extra=0
  if(p.lift>0){
   const b=screenPos(P.ball),wide=max(266,p.w*1.44)
   const center=clamp(p.x+p.w/2,264+wide/2,W-264-wide/2)
   const room=abs(center-b.x)<wide/2+64?max(0,p.y-b.y-23):Infinity
   rise=min(rise,room*.2)
   extra=min(wide-p.w,(room-rise)/1.374)*p.lift
  }
  const width=p.w+extra
  p.raised=p.lift*rise+extra*1.374
  const x=clamp(p.x-extra/2,264,W-264-width)
  cardDraw(P.hand[i],x,p.y-p.raised,width,width*1.374,hot,true,p.angle*(1-p.lift),i)
 }
 if(hoverCard<0&&poses.length&&poses.every((p,i)=>!p.lift&&!p.from&&!dealtCards.has(P.hand[i]))){
  const key=[W,H,canvas.width,canvas.height,heroId(),...P.hand.flatMap(card=>{const v=cost(card);return [printId(card),v,!!castBlocker(card,v),activeWord(card,v)]})].join('/')
  const y=floor(min(...poses.map(p=>p.y)))-36,x=220
  const k=canvas.width/W,l=canvas.height/H
  if(key!==fanStamp||P.hand.some((card,i)=>fanCards[i]!==card)){
   fanPrint=make(ceil((W-2*x)*k),ceil((H-y)*l),()=>{
    c.scale(k,l);c.translate(-x,-y)
    poses.forEach((p,i)=>paint(i))
   },fanPrint)
   fanCards=P.hand.slice();fanStamp=key
  }
  c.save();c.setTransform(1,0,0,1,0,0)
  c.drawImage(fanPrint,round(x*k),round(y*l));c.restore()
  return
 }
 fanStamp=''
 const layers=poses.map((p,i)=>i).filter(i=>i!==hoverCard)
 // Lower the departing card in front of its neighbours until it is flat.
 layers.sort((i,j)=>(poses[i].lift>.08)-(poses[j].lift>.08)||i-j)
 for(const i of layers)paint(i)
 if(poses[hoverCard])paint(hoverCard)
}
function handWidth(){return handLayout().w}
function handTop(width=handWidth()){return H-25-1.374*width}
function bottom(){
 const s=stats(),x=17,y=H-185
 rect(0,H-241,W,241,grad(0,H-241,0,H,['#090d2300','#0c10273d','#0c1027bd','#0b0e24']))
 frame(x,y,232,169,false,true)
 clubs.forEach((name,i)=>{
  const left=x+8+i*73,chosen=P.club===i
  const hot=btn(left,y+8,70,34,chosen?'':name,()=>changeClub(i),chosen,15,currentClub(i).name+'   •   '+fmt(statisticsAt(i).range)+' yd')
  if(chosen){
   const top=y+(hot?6:8)
   box(left+3,top+3,64,27,grad(0,top,0,top+30,['#41997c','#155b50','#0e3c38']),4);brush(1.7,'#ffdc74')
   brassType(name,left+35,top+17,16,54)
   dia(left+35,top+30,4.6,'#753811');dia(left+35,top+30,3,'#ffeb93')
  }
 })
 if(P.racks[P.club].length>1&&!flight){
  for(const side of [-1,1]){
   const u=x+116+side*92
   const hot=zone(u-16,y+44,32,24,()=>switchVariant(side),'Swap '+clubs[P.club].toLowerCase()+'   •   [ or ]')
   box(u-13,y+46,26,20,hot?'#a96725':'#4e2915',4)
   poly([u-4*side,y+51,u+5*side,y+56,u-4*side,y+61],gold)
  }
  ledgerText(currentClub().name,x+116,y+55,15,gold,'center',0,700,144)
 }else ledgerText(currentClub().name,x+116,y+55,15,rustInk,'center',1,700,206)
 rule(x+10,y+67,212)
 ;[['Distance',s.short?'Locked':fmt(s.range)+' yd'],['Spread','±'+spreadYards(s.radius)+' yd']].forEach(([label,value],i)=>{
  const v=y+81+22*i
  statAccent(label,x+10,v,212)
  ledgerText(label,x+18,v,16,fog,'left',0,600)
  ledgerText(value,x+214,v,16,i?cream:gold,'right')
 })
 if(!flight&&s.canCheck)zone(x+9,y+70,214,23,toggleApproach,s.short?'Unlock wedge   •   '+fmt(s.range)+' yd   •   F':'Lock to cup   •   +'+wedgeLockPercent+'% spread   •   F')
 const sphere=orb(),uses=hitsLeft(sphere.id),several=P.balls.length>1
 const width=several?152:212
 const hotBag=zone(x+10,y+119,width,40,bagOpen,'Choose a ball   •   B   •   '+(sphere.id?uses+' of 3 hits left':'Unlimited'))
 ledgerFrame(x+10,y+119,width,40,hotBag,false,1)
 itemArt(sphere.pic,x+30,y+139,29)
 brassType(sphere.name,x+48,y+139,16,several?75:112,cream,'left')
 const countX=x+(several?141:181)
 brassType(sphere.id?uses+'/3':'∞',countX,y+139,sphere.id?15:22,28,uses===1?'#ffd064':sphere.id?aqua:cream)
 if(several){
  const nextBall=ballInfo(P.balls[(P.slot+1)%P.balls.length])
  const hint=canSwitch()?'Swap to '+nextBall.name+'   •   V   •   Shift V for previous':'Undo played cards to swap   •   Z'
  const hot=zone(x+165,y+119,57,40,()=>swapBall(),hint)
  ledgerFrame(x+165,y+119,57,40,hot,false,canSwitch()?2:1)
  brassType('Swap',x+193.5,y+139,15,44,canSwitch()?cream:'#ceb18c')
 }else icon('right',x+208,y+139,18)
 if(!flight){
  if(s.rough||s.sand||P.distance>0){
   const carry=s.carryLoss?'−'+Number((s.carryLoss*100).toFixed(1))+'%':'Full'
   const text=s.rough||s.sand?(s.sand?'Sand':s.l)+'   '+carry+' / +'+round(s.liePenalty*100)+'%':s.l+'   ·   +'+round(P.distance*100)+'%'
   const width=min(232,max(90,text.length*9+27))
   ledgerFrame(x+232-width,y-36,width,28,false,false,1)
   brassType(text,x+232-width/2,y-22,15,width-18,cream)
  }
 }
 if(!flight){powerPanel(s);castRack()}
 const {x:right,y:fy,w:fw,h:fh}=focusRect()
 frame(right,fy,fw,fh,false,true)
 const lacks=handCheck?.price>P.focus
 statAccent('Focus',right+10,fy+43,63)
 ledgerText('Focus',right+16,fy+22,18,lacks?rustInk:oakInk,'left',1)
 ledgerText(P.focus+' / '+P.base,right+17,fy+42,17,lacks?'#a32717':fernInk,'left',0,800)
 paintFocus(right,fy,fw)
 const hot=btn(right,fy+68,232,69,'',scouting?returnView:swing,scouting||s.travel>0)
 if(scouting)brassType('Back to ball',right+116,fy+102,23,174)
 else if(!s.travel)brassType('Raise power',right+116,fy+102,23,182)
 else{
  const active=flight?.st||s
  if(active.heat||active.ballId)magicBall(worldPos(right+47,fy+103),active,'ready',0,9)
  else icon('ball',right+47,fy+102,39)
  brassType('SWING',right+135,fy+103,32,136,'#fff7d6')
 }
 if(hot)txt('SPACE',right+116,H-9,12,gold)
 const n=P.hand.length
 drawHand()
 if(!overview&&!flight&&!measuring&&!rangeDrag&&!rangePointer&&tipUntil<clock&&hoverCard<0)effectStrip(s)
 if(!n)txt('No spells left this stroke',W/2,H-116,22)
 
}
// A fixed-height ribbon keeps even a full combination within the hand.
// Measure the printed text and trim redundant words before shrinking type.
function effectStrip(s){
 const f=P.fx,all=[
  s.farthest?'Farthest of '+(s.echo+1):(s.echo||s.mirror)&&'Scramble ×'+(s.echo+1+Number(s.mirror)),
  s.slide&&'Slide 25 yd  •  NW to NE',s.blood&&'3 putts outside red ring',s.tax&&'Spells +1 Focus',
  s.sand&&s.l!=='Sand'&&'Sand penalty',
  s.hops&&'Hop ×'+s.hops+'  •  '+hopYards*s.hops+' yd',
  s.ignore&&'Topple ×'+s.ignore,
  f.curve&&('Curve  •  '+abs(f.curve)+' yd '+(f.curve<0?'left':'right')),
  f.bullseye&&'Bullseye ×'+f.bullseye+'  •  '+2**f.bullseye+'× cup  •  One putt '+onePuttLabel(),
  f.circle&&!f.bullseye&&'One putt +'+f.circle+' yd',
  f.extraCarry&&'Carry +'+f.extraCarry+' yd',f.safe&&'Lifeline',P.warm&&'Warming up',f.bank&&'Bank Focus'
 ].filter(Boolean)
 if(!all.length)return
 const maxW=W-534,mid=W/2,v=handTop()-49
 const labels=all.length>4?all.map(a=>a.replace(/  •  .*/,'').replace('Warming up','Warm')):all
 c.save();c.font='bold 17px '+heraldFont
 const spans=labels.map(a=>ceil(c.measureText(a).width)+4)
 const natural=spans.reduce((n,w)=>n+w)+24*(labels.length-1)
 const scale=min(1,(maxW-38)/natural),w=ceil(natural*scale)+38
 ledgerFrame(mid-w/2,v,w,34,false,false,1)
 c.translate(mid,v+17);c.scale(scale,1)
 let left=-natural/2
 for(let i=0;i<labels.length;i++){
  if(i){dia(left-12,0,4,'#ffca57');dia(left-12,0,1.8,'#fff4c3')}
  brassType(labels[i],left+spans[i]/2,0,17,spans[i],i%2?'#ffdd86':'#fff4d4')
  left+=spans[i]+24
 }
 c.restore()
}
function caps(s,x,y,k,col=pale,align='center'){
 c.save();c.textAlign=align;c.textBaseline='middle';c.fillStyle=printedColor(col)
 c.font='italic 900 '+(k*8.5)+'px "Avenir Next","Trebuchet MS",Arial,sans-serif'
 c.fillText(s.toUpperCase(),x,y+.5,max(18,s.length*6*k));c.restore()
}
