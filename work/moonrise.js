// The visit is a presentation of the already checkpointed deal. No card,
// random number or payment is produced by a frame, sound, skip or reload.
let witchPass=null
function callWitch(){
 const ids=visitation()
 if(!ids||isRival())return
 const quick=quickPlay()
 witchPass={owner:P,shot:P.fx,ids,age:0,beat:0,plate:null,timing:quick?swiftWitchTiming:witchTiming,
  pace:quick?1.56:1,still:reduceIdle.matches}
}
function witchActive(){
 return !!(witchPass&&witchPass.owner===P&&witchPass.shot===P.fx&&!screen&&
  !travel&&!titleOpen&&!flight&&!journey&&!highlight)
}
function leaveWitch(){
 if(!witchPass)return
 witchPass=null
 buttons=[];moveKeys.clear();mx=my=-999;handStart=clock
 // The first hand comes out of the same pile the curses just entered.
 if(shuffleFlick?.player===P)shuffleFlick.at=clock
 if(powerPulse?.fx===P.fx)powerPulse.at=clock
 if(preferences.assistance)lessonScene=''
}
function breakChime(){
 tone(620,.23,0,'sine',.044,1260)
 tone(1060,.25,.028,'sine',.028,1620)
}
// Allow time to read the paired effects at standard speed. The cast and
// departure have the same cadence. Quick retains its original duration.
const witchTiming={gather:5.53,end:6.65},swiftWitchTiming={gather:3.93,end:5.05}
function witchAudio(q,t){
 const moments=[.11,.72,1.13,1.68,q.timing.gather,q.timing.gather+.85]
 while(q.beat<moments.length&&t>=moments[q.beat]){
  switch(q.beat++){
   case 0:fieldSound('paper',.5,.66,.42);tone(147,.51,0,'sine',.035,351);break
   case 1:tone(402,.39,0,'triangle',.034,1220);break
   case 2:tone(615,.26,0,'sine',.07,95);tone(137,.32,.02,'triangle',.033,49);break
   case 3:for(let i=0;i<q.ids.length;i++)tone(1080+i*120,.17,.23*i/q.pace,'sine',.043,640+i*122);break
   case 5:tone(183,.19,0,'triangle',.046,46);fieldSound('paper',.42,.58,.25);break
   case 4:fieldSound('paper',.72,.85,.35);tone(341,.39,0,'sine',.035,103);break
  }
 }
}
function curseEdge(id,w,h,hot){
 const hue=witchColor[id-firstHex],beat=reduceIdle.matches?.45:.52+.37*sin(clock*3.75)
 c.save();c.shadowOffsetY=0;c.shadowColor=hue;c.shadowBlur=hot?18:9
 c.beginPath();c.lineJoin='round'
 for(const [u,v] of [[8,46],[39,7],[115,7],[142,18],[705,18],[743,54],[743,989],[700,1029],[51,1029],[7,990]])c.lineTo((u/750-.5)*w,(v/1050-.5)*h)
 c.closePath();brush(2.2,hue)
 c.shadowBlur=0
 // A crescent distinguishes a curse even when Focus is empty.
 const r=w*.077,x=w*.39,y=-h*.21
 oval(x,y,r+1.8,r+1.8,'#250f30');oval(x,y,r,r,'#ffc861')
 oval(x,y,r*.87,r*.87,'#471a50')
 moonSeal(x,y,r*.66,hue)
 if(detailAmount()>.2){
  star(-w*.49,-h*.24,3.5+beat*2,cream)
  star(w*.481,h*.21,6-beat*2,hue)
 }
 c.restore()
}
function moonSeal(x,y,r,col){
 c.save();c.translate(x,y);c.rotate(-.45)
 c.beginPath();c.arc(0,0,r,-1.18,1.18,true)
 c.bezierCurveTo(-r*.46,r*.74,-r*.52,-r*.51,r*cos(1.18),-r*sin(1.18))
 c.fillStyle=col;c.fill();star(r*.42,-r*.09,r*.25,col);c.restore()
}
// Each rune has 16 exposures. The original five strips keep their old
// indices, including the lunar halo and the closing seal.
function ritualCel(type,frame,x,y,size,opacity=1){
 if(opacity<=0)return
 const extra=type>=5,d=extra?208:320
 const j=16*(extra?type-5:type)+clamp(floor(frame),0,15)
 c.save();c.globalAlpha*=opacity
 c.drawImage(assets[extra?493:491],d*(j%8),d*floor(j/8),d,d,x-size/2,y-size/2,size,size)
 c.restore()
}
function witchBanner(x,y,wide,caption,alpha){
 c.save();c.translate(x,y);c.globalAlpha*=alpha
 const l=wide/2
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  poly([l-58,-16,l+88,-32,l+53,3,l+86,37,l-25,38,l-69,7],'#270e25')
  poly([l-51,-12,l+76,-26,l+47,3,l+75,31,l-33,34],'#7d2453')
  ln(l+10,-11,l+67,-20,'#ea9356',2);ln(l-5,29,l+64,26,'#ee9653',2)
  poly([l,19,l-39,42,l-50,22],'#330e34')
  c.restore()
 }
 for(const [d,col] of [[6,'#160e22'],[3,'#f0a959'],[.3,'#ffe5a3'],[-1.8,grad(0,-40,0,40,['#762967','#45123e','#310e30'])]]){
  c.beginPath();c.moveTo(-l-d,-27-d);c.quadraticCurveTo(0,-58-d,l+d,-27-d)
  c.lineTo(l+d,31+d);c.quadraticCurveTo(0,8+d,-l-d,31+d);c.closePath();c.fillStyle=col;c.fill()
 }
 for(const d of [-1,1])moonSeal(d*(l-31),-1,15,'#ffdc7a')
 brassType(caption,0,-6,38,wide-110,'#ffefbe')
 c.restore()
}
function arcOfLight(x,y,u,v,k,hue,idx,t){
 if(k<=0||k>=1)return
 const path=p=>[x+(u-x)*p,y+(v-y)*p-(99+idx*30)*sin(PI*p)+9*sin(3*PI*p)]
 const p=clamp(k*1.5,0,1),start=clamp(k*1.84-.83,0,p)
 c.save();c.lineCap='round';c.lineJoin='round'
 for(const [size,col] of [[16,hue+'45'],[6,hue],[2.6,'#fff8dc']]){
  c.beginPath()
  for(let j=0;j<=24;j++)c.lineTo(...path(start+(p-start)*(j/24)))
  brush(size,col)
 }
 const [a,b]=path(p)
 glow(a,b,59,hue+'af');star(a,b,12,'#fffde4')
 for(let j=0;j<10*detailAmount();j++){
  const [m,n]=path(start+(p-start)*j*.10)
  star(m+9*sin(j*2+t*14),n+16*cos(j*4),2+j%3,j%2?cream:hue)
 }
 c.restore()
}
// Vesper's eclipse sits over the actual tee. All silhouettes use fixed
// coordinates so watching or skipping the cast consumes no gameplay RNG.
function vesperNight(x,y,t,detail,gather){
 const moonY=y-37,r=207
 const spell=easeBetween(t,.63,1.34),dusk=easeBetween(t,gather-.16,gather+.60)
 rect(0,0,W,H,grad(0,0,0,H,['#090921ee','#311849da','#241432d9','#100b1afc']))
 glow(x,moonY,530,'#9567d5b0')
 c.save();c.translate(x,moonY)
 glow(0,0,r*1.45,'#f1c0ff9f')
 oval(0,0,r,r,grad(0,-r,0,r,['#fff4c9','#e3b3e9','#8663c5']))
 c.save();c.clip()
 for(let j=0;j<24;j++){
  const a=2.4*j,b=65+j%6*27
  oval(b*cos(a),b*sin(a),14+j%4*7,9+j%4*7,'#63295b12')
 }
 const eclipse=-365+spell*315+dusk*480
 oval(eclipse,11,r*.93,r*.93,grad(0,-r,0,r,['#19123a','#37184f','#180d31']))
 c.restore()
 c.restore()
 for(let i=0;i<63*detail;i++){
  const a=(.11+i*.618)%1*W,b=(.19+i*.438)%1*H*.59
  if(hypot(a-x,b-moonY)>r+8)star(a,b,1.4+sin(i*12+t*2),'#ffedd9')
 }
 // Ragged fir canopy and low mist in front of the moon.
 for(let layer=0;layer<2;layer++){
  const n=ceil(W/55)
  for(let i=0;i<=n;i++){
   const a=i*55,b=H*.71+sin(i*35.81)*56+layer*80-198*(abs(2*a/W-1)**5)
   c.save();c.translate(a,b)
   c.scale(.7+layer*.3,.9+.27*sin(i*57))
   for(let k=0;k<6;k++){
    const s=18+10*k,v=k*49
    poly([0,v-40,s*.57,v+25,s,v+39,s*.49,v+37,s*.66,v+46,0,v+37,-s,v+51,-s*.65,v+30,-s,v+31],layer?'#100c20':'#261535')
   }
   c.restore()
  }
  if(!layer)rect(0,H*.52,W,H*.48,grad(0,H*.52,0,H,['#af5ad600','#ad67df4f','#07072300']))
 }
 for(let i=0;i<7*detail;i++){
  const u=(t*.25+i*.026)%1
  c.save();c.translate(x-360+u*W,y-140-106*sin(PI*u)-48*sin(i*54+u*7))
  c.scale(.6+.12*(i%4),.64+.45*sin(t*14+i*3))
  poly([0,0,-4,-5,-4,-1,-15,-9,-26,-8,-19,0,-14,-1,-11,6,-6,4,0,10,6,4,11,6,14,-1,19,0,26,-8,15,-9,4,-1,4,-5],'#10091f')
  c.restore()
 }
}
// Per-cel crop, cloak clasp and amber focus in source pixels. Register
// each exposure on the clasp while the figure crosses the eclipse.
const vesperFrames=[
 [0,0,432,434,248,296,368,343],
 [444,0,440,434,686,268,829,258],
 [888,0,438,434,1134,260,1239,197],
 [1332,0,442,434,1581,234,1709,120],
 [0,448,428,439,243,661,354,495],
 [444,448,440,439,688,711,844,682],
 [890,448,436,439,1100,740,1267,813],
 [1334,448,440,439,1573,711,1716,699]
]
function vesperFrame(t,gather){
 // Hold the thrust until the final arc has left the wand.
 if(t<.52)return 0
 if(t<.67)return 1
 if(t<.78)return 2
 if(t<.89)return 3
 if(t<1.055)return 4
 if(t<1.92)return 5
 if(t<2.16)return 6
 if(t<gather-.42)return 7
 if(t<gather-.30)return 1
 if(t<gather-.18)return 2
 if(t<gather-.06)return 3
 if(t<gather+.18)return 4
 return 5
}
function visitArt(q,t){
 const {gather,end}=q.timing??witchTiming
 const m=W/2,y=H*.496,still=q.still
 const intro=easeBetween(t,0,.57),outro=easeBetween(t,gather,gather+.54)
 const fade=intro*(1-easeBetween(t,end-.49,end))
 const x=m-402,focus=m+213,rad=227
 const detail=still?0:detailAmount()
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.globalAlpha=fade
 vesperNight(x,y,t,detail,gather)
 glow(x,y,rad*1.65,'#6b1ea580');glow(focus,y,400,'#29204cd9')
 const runeBeat=floor(10*t+16*easeBetween(t,.61,1.43))%16
 ritualCel(3,runeBeat,x,y-37,524,.96)
 // Restrained, repeatable motes, independent of the shot's random stream.
 for(let j=0;j<detail*52;j++){
  const a=2.4*j+.14*t,b=rad*(.64+.078*(j%11))
  const cx=x+cos(a)*b,cy=y+sin(a)*b*.92
  const pulse=.5+.5*sin(j*8.91+t*4)
  star(cx,cy,1+2.7*pulse,j%2?'#e5aff4':'#ffe98d')
 }
 c.globalAlpha=1
 const peak=easeBetween(t,.57,1),hit=easeBetween(t,1.05,1.25),lift=easeBetween(t,gather-.25,gather+.55)
 const from=1-(1-clamp(t/.99,0,1))**3
 const px=x-(x+340)*(1-from)+(W+395-x)*lift*lift
 const py=y+100*(1-from)-34*peak+44*hit+7*sin(3.14*t)-163*lift

 if(detail)for(let j=1;j<=17*detail;j++){
  const u=j/17,dx=px-147-u*259,dy=py+98+u*39+sin(9*u+t*3)*16
  star(dx,dy,(1-u)*(4+j%4),j%3?'#cc97f2':'#ffdf8a')
 }
 const [sx,sy,sw,sh,cx,cy,wx,wy]=vesperFrames[vesperFrame(t,gather)]
 const unit=1.03,ax=px+26,ay=py+19
 const tx=ax+(wx-cx)*unit,ty=ay+(wy-cy)*unit
 c.drawImage(assets[489],sx,sy,sw,sh,ax+(sx-cx)*unit,ay+(sy-cy)*unit,sw*unit,sh*unit)
 const charge=sin(PI*easeBetween(t,.58,1.61))
 glow(tx,ty,25+charge*85,'#d377ffdc')
 star(tx,ty,6+charge*21,'#fff4fa')
 const visible=intro*(1-easeBetween(t,gather-.14,gather+.35))
 witchBanner(m,y-314,512,'Vesper’s Threefold Curse',visible)
 const w=238,h=w*1.4,deck=deckOrigin()
 const depart=easeBetween(t,gather-.34,gather+.01)*(1-easeBetween(t,end-.32,end))
 if(depart){
  c.save();c.globalAlpha=depart;c.translate(deck.x,deck.y);c.scale(.44,.44)
  for(let i=0;i<3;i++){dealBack(168,230);c.translate(-3,-5)}
  c.restore()
 }
 for(const [i,id] of q.ids.entries()){
  const j=i-1,col=witchColor[id-firstHex],seal=id-firstHex+(id>=fetter?2:0)
  const start=1.12+i*.23,show=easeBetween(t,start+.56,start+1.01)
  const finish=easeBetween(t,gather+(q.ids.length-1-i)*.12,gather+.62+(q.ids.length-1-i)*.12)
  const baseX=focus+j*(w+19),baseY=y+12*abs(j)+5*sin(2.75*t+i*.95)
  arcOfLight(tx,ty,baseX,baseY,clamp((t-start+.07)/.51,0,1),col,i,t)
  // The beam strikes the inscription before its card can turn face up.
  const mark=clamp((t-start-.18)/.62,0,1)
  if(mark>0&&show<1)ritualCel(seal,mark*16,baseX,baseY,268,min(1,mark*6)*(1-show))
  if(show>0&&finish<1){
   const stamp=show*(1-finish)
   ritualCel(3,(runeBeat+5*i)%16,baseX,baseY,438,.41*stamp)
   ritualCel(seal,10,baseX,baseY-196,61,stamp)
  }
  if(!show||finish===1)continue
  const s=(.12+.88*show+.06*sin(PI*show))*(1-.8*finish)
  const a=baseX+(deck.x-baseX)*finish,b=baseY+(deck.y-baseY)*finish+32*(1-show)-112*sin(PI*finish)
  const flip=cos(PI*(1-show+finish))
  c.save();c.translate(a,b);c.rotate(j*.055+.08*(1-show)+.23*sin(PI*finish))
  c.globalAlpha=(1-easeBetween(finish,.9,1))*show
  glow(0,0,s*w*.97,col+'6e')
  c.scale(s*max(.024,abs(flip)),s)
  if(flip<0){c.scale(w/168,h/230);dealBack(168,230)}
  else{
   c.shadowColor='#0d031bd4';c.shadowOffsetY=9;c.shadowBlur=14
   c.drawImage(cardFace({id},spells[id][1]),-w/2,-h/2,w,h)
   c.shadowBlur=0;c.shadowOffsetY=0
   curseEdge(id,w,h,false)
  }
  c.restore()
  if(detail&&show<1)for(let n=0;n<14*detail;n++){
   const ax=2.39*n,sz=(.53+.3*show)*w
   star(a+cos(ax)*sz,b+sin(ax)*sz,8*sin(PI*show),n%2?cream:col)
  }
 }
 // Each landing adds a third of the closing spell. The last impact seals it.
 const bind=clamp((t-gather-.44)/.48,0,1)
 if(bind>0)ritualCel(4,bind*16,deck.x,deck.y,148,min(1,bind*6)*(1-easeBetween(t,end-.19,end)))
 c.save();c.globalAlpha=easeBetween(t,.92,1.43)*(1-outro)
 const foot=y+287
 const subtitle='Cursed for the run'
 const hint='Spend Focus to discard. Only the fountain removes curses.'
 rect(m-620,foot-43,1240,106,grad(m-620,0,m+620,0,['#160c2800','#160c28da','#160c28ef','#160c28da','#160c2800']))
 brassType(subtitle,m,foot-11,30,692,'#ffdc7e')
 for(const d of [-1,1]){
  ln(m+d*176,foot-11,m+d*280,foot-11,'#e9b35c',1.6)
  dia(m+d*166,foot-11,5.5,'#ffdb87')
 }
 txt(hint,m,foot+28,23,'#fff6dd')
 c.restore()
 c.save();c.globalAlpha=visible
 brassType(padUsing?'A   ·   Skip':'Skip  ›',W-91,H-39,18,131,'#ffedbf')
 c.restore()
 c.restore()
}
function visitFrame(dt){
 const q=witchPass
 const end=q.timing.end
 if(q.plate)q.age+=dt*q.pace
 if(q.age>=(q.still?min(end,3.5):end)){leaveWitch();return false}
 const size=canvas.width+'x'+canvas.height
 buttons=[];hover=showHint='';keywordHint=handCheck=null;hoverCard=-1
 if(!q.plate||q.size!==size){
  q.size=size
  // Freeze a single full-resolution course plate during the cast. Expensive
  // landscape, prediction and HUD work stay off the effect's frame loop.
  cam={...camGoal};cameraStep(0)
  q.plate=make(canvas.width,canvas.height,()=>{
   c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
   rect(0,0,W,H,'#11232b');world(true)
  },q.plate)
 }
 c.setTransform(1,0,0,1,0,0);c.drawImage(q.plate,0,0)
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 if(!q.still)witchAudio(q,q.age)
 visitArt(q,q.still?2.85:q.age)
 canvas.style.cursor='pointer'
 return true
}
