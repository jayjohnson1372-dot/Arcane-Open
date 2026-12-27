// A quiet place to watch the cast. These are the same painters and
// contact times used on the course. No practice save or turn is created.
const showActions=['Driver','Iron','Wedge','Putt','Walk','Idle','Win','Miss']
const showSpeed=[1,.5,.25]
const showGround=['Tee','Fairway','Sand','Green','Rough','Rough','Fairway','Rough']
const galleryAvatars=[]
let showcase=null,galleryPage=null
function visitGallery(){
 showcase={h:0,action:0,rate:0,course:2,at:0,last:clock,paused:!!reduceIdle?.matches,flip:false}
 openMenu('gallery')
}
function resetGallery(s=showcase){
 s.at=0;s.last=clock;s.paint=null
}
function showSelect(key,n){
 const s=showcase
 s[key]=n
 resetGallery()
}
function galleryKey(key){
 const s=showcase
 if(key==='escape'||key==='a')closeMenu()
 if(key===' '||key==='enter'){s.paused=!s.paused;s.last=clock}
 if(key==='r')resetGallery()
 if(key==='f'){s.flip=!s.flip;s.paint=null}
 if(key==='s')s.rate=(s.rate+1)%3
 if(key==='v')s.course=(s.course+1)%7
 if(key>='1'&&key<='8'&&key.length===1)showSelect('h',Number(key)-1)
 if(key==='arrowup'||key==='arrowdown')showSelect('h',(s.h+(key==='arrowup'?7:1))%8)
 if(key==='arrowleft'||key==='arrowright')showSelect('action',(s.action+(key==='arrowleft'?showActions.length-1:1))%showActions.length)
 if(key==='.'||key===','){
  s.paused=true;s.at=clamp(s.at+(key==='.'?1:-1)/60,0,gallerySpan(s))
 }
}
function gallerySpan(s){
 return s.action>5?1.61:s.action===5?restSpan[s.h]:s.action===4?6.4*strideMultiplier:2.38
}
function galleryActor(s){
 const {h,action,at,course,flip}=s,ground=showGround[action]
 c.imageSmoothingEnabled=true
 if(action<=3){
  shotPortrait(h,flip?2:6,at,{club:action,effort:action===3?.74:1,l:ground},ground,course,true)
  return
 }
 c.drawImage(strokeGrove(course,ground),0,0,344,324)
 clearViewSparks(course,at)
 if(action>=6){
  const z=clamp(figureSize[h]*188,146,246)
  foothold(172,259,z,0,0,flip?1:7,true)
  drawExpression(h,172,258,z,action===6?'joy':'dismay',at,flip)
 }
 if(action===5){
  const z=clamp(figureSize[h]*188,145,232),dir=flip?1:7
  foothold(172,259,z,0,0,dir,true)
  restPose(h,dir,172,258,z,at,true)
 }
 if(action===4){
  // A full compass turn. Continue the same foot phase across bearings.
  const u=at*8/gallerySpan(s)
  const q=floor(u),dir=(q+6)%8
  const way=n=>flip?(8-n)%8:n
  const z=h<3?figureSize[h]*128:[0,0,0,189,202,168,206,196][h]
  // Preserve the preview loop independently of in-world travel speed.
  const pace=walkPace(h,0,z)
  const run=at/gallerySpan(s)*[15,7,10,14,13,15,13,13][h]
  foothold(172,259,z,run,1,way(dir),true)
  c.save();c.translate(172,258);c.scale(z/200,z/200)
  march(h,way(dir),run*pace.pixels,1,pace)
  c.restore()
 }
}
function galleryMedallion(h,x,y,active){
 const badge=galleryAvatars[h]??=make(132,132,()=>{
  const tint=golfers[h][3]
  c.imageSmoothingEnabled=true;c.translate(66,66)
  ring(0,0,63,63,'#352015','#c38742',4)
  ring(0,0,58,58,'#fff0a1',grad(0,-54,0,60,['#0e2038',tint,'#264c56']),3.6)
  c.clip()
  spriteBust(h,0,0,121)
 })
 c.save();c.imageSmoothingEnabled=true
 if(active)glow(x,y,44,'#fff9a3eb')
 c.drawImage(badge,x-28,y-28,56,56);c.restore()
}
function galleryClock(s){
 const dt=clamp(clock-s.last,0,.16)
 s.last=clock
 if(!s.paused)s.at=(s.at+dt*showSpeed[s.rate])%gallerySpan(s)
}
function galleryPanel(panel){
 const s=showcase
 galleryClock(s)
 const m=W*.5,y=panel(1176,838,'Golfer gallery'),left=m-539,right=m+82
 const w=594,h=560,top=y+90
 const key=[s.h,suited(s.h),s.action,s.at,s.course,s.flip].join('/')
 if(key!==s.paint||!galleryPage){
  explicitPlayback=true
  try{galleryPage=make(688,648,()=>{c.scale(2,2);galleryActor(s)},galleryPage)}
  finally{explicitPlayback=false}
  s.paint=key
 }
 ledgerFrame(left-7,top-6,w+14,h+14,false,false,1)
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(galleryPage,left,top,w,h)
 c.restore()
 const label=golfers[s.h][0],half=max(115,label.length*8+41)
 c.save();c.translate(left+w*.5,top+h-40)
 tracePiece([-half-16,0,-half,-22,half,-22,half+16,0,half,22,-half,22])
 brush(6,'#26100d');brush(2.75,'#e4b25a')
 flood(grad(0,-25,0,25,['#805533','#462319','#351813']))
 for(const f of [-1,1])dia(f*(half-10),0,6,golfers[s.h][3])
 brassType(label,0,-1,26,half*2-33)
 c.restore()
 for(let i=0;i<8;i++){
  const yy=top+70*i,selected=s.h===i
  const hot=zone(right,yy,455,63,()=>showSelect('h',i))
  paperTray(right,yy,455,63,hot,selected)
  galleryMedallion(i,right+39,yy+31,selected)
  paperHeading(golfers[i][0],right+81,yy+21,21,330,'left',selected?bookRed:bookInk)
  ledgerText(golfers[i][1],right+81,yy+45,16.5,bookTeal,'left',0,700,333)
  if(selected)dia(right+429,yy+31,7,bookRed)
 }
 for(let i=0;i<showActions.length;i++){
  const x=left+i*136,b=y+676,chosen=i===s.action
  if(chosen){
   box(x,b,127,49,'#69301c',8)
   box(x+2,b+2,123,45,'#ffc864',7)
   box(x+5,b+5,117,39,grad(0,b,0,b+49,['#217668','#124b44']),6)
   brassType(showActions[i],x+63.5,b+24,19,103)
  }else btn(x,b,127,49,showActions[i],()=>showSelect('action',i),false,18)
 }
 const b=y+757
 btn(left,b-13,224,52,courses[s.course],()=>galleryKey('v'),false,18,'Change scenery')
 btn(left+233,b-13,88,52,'Flip',()=>galleryKey('f'),false,18)
 const a=left+347,width=369
 const u=s.at/gallerySpan(s)
 box(a,b+8,width,10,'#592d1a',5);box(a+2,b+10,width-4,6,'#aa683b',3)
 if(u>.008)box(a+2,b+10,(width-4)*u,6,'#186763',3)
 const tick=a+u*width
 dia(tick,b+13,14,'#411e1a');dia(tick,b+13,11,'#ffc04f');dia(tick,b+13,6,'#136258')
 zone(a-6,b-10,width+12,47,()=>{
  s.paused=true;s.at=clamp((mx-a)/width,0,1)*gallerySpan(s)
 },'Pause here')
 btn(left+742,b-13,97,52,showSpeed[s.rate]+'×',()=>galleryKey('s'),false,19,'Change speed')
 btn(left+847,b-13,109,52,'Replay',()=>{resetGallery();s.paused=false},false,18)
 btn(left+964,b-13,114,52,s.paused?'Play':'Pause',()=>galleryKey(' '),true,18)
}

