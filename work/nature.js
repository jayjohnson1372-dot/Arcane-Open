// Stage living detail on the real yard grid. This private stream never uses
// the dealer, shot sampler or the random state of the course painting pass.
let banks=[],hollows=[],rills=[],gladeWild=[],fishBeds=[],mirrorTrees=[],brookFall=null
const animalBook=new Map()
function faunaFrame(row,frame){
 const key=row*4+frame
 let a=animalBook.get(key)
 if(a)return a
 const s=assets[row<4?452:453]
 if(!s)return null
 const ix=[0,314,627,941,1254],iy=row<4?[0,315,624,939,1254]:[0,307,636,921,1254]
 const i=frame,j=row%4,w=ix[i+1]-ix[i],h=iy[j+1]-iy[j],size=row===5?205:row===6?68:118
 a=make(size,size,()=>{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(s,ix[i]+2,iy[j]+2,w-4,h-4,0,0,size,size)
  // Eliminate overspill in the transparent margin when sampling small.
  if(row>=4){
   const q=sampleArtwork(size,size)
   if(!q)return
   for(let i=3;i<q.data.length;i+=4)q.data[i]=max(0,(q.data[i]-14)*255/241)
   c.putImageData(q,0,0)
  }
 })
 animalBook.set(key,a);return a
}
function drawFauna(row,frame,x,y,w,side=1,anchor=.5){
 const a=faunaFrame(row,frame)
 if(!a)return
 c.save();c.translate(x,y);c.scale(side,1);c.imageSmoothingEnabled=true
 c.drawImage(a,-w*.5,-anchor*w,w,w);c.restore()
}
function clearFooting(x,y,w=8){
 return !outside(x,y)&&!inChasm(x,y)&&ground(x,y)===0&&wildRoad[cellAt(x,y)]>4&&
  !livingGrove.some(t=>t.shrub&&abs(t.x-x)<(t.w||t.width)*.5+w&&abs(t.y-y)<(t.w||t.width)*.6+w)&&
  !trees.some(t=>abs(t.x-x)<t.r+w&&abs(t.y-y)<t.r+w)&&
  dist(tee,{x,y})>max(53,w+45)&&dist(pin,{x,y})>30
}
function placeFauna(){
 banks=[];hollows=[];fishBeds=[];gladeWild=[];rills=[];mirrorTrees=[];brookFall=null
 const r=rng(map.seed^0xbed1351),b=map.bounds
 const free=(set,p,size)=>!set.some(q=>abs(q.y-p.y)<size&&abs(q.x-p.x)<size)
 const open=(x,y)=>!outside(x,y)&&!inChasm(x,y)
 // Favour banks instead of the open sea. A flat, broad pool is required
 // for each trout's entire jump, including its return splash.
 for(let i=0;i<2100;i++){
  const x=round(b.left+r()*(b.right-b.left)),y=round(b.top+r()*(b.bottom-b.top))
  if(!open(x,y))continue
  const j=ground(x,y),p={x,y,v:r()*99,side:r()>.5?1:-1,k:r()}
  if(j===0){
   if(dist(p,tee)>43&&hollows.length<124&&wildRoad[cellAt(x,y)]>4&&free(hollows,p,12)&&!map.winter)hollows.push(p)
   if(gladeWild.length<4&&free(gladeWild,p,74)&&clearFooting(x,y)&&clearFooting(x+p.side*7,y,5)&&clearFooting(x-p.side*6,y,5)){
    p.deer=gladeWild.length%2===0;p.size=p.deer?12.4:6.6
    gladeWild.push(p)
   }
  }else if(j===5&&ground(x,y+3)===6&&open(x,y+3)){
   if(free(banks,p,26)&&banks.length<19)banks.push(p)
  }else if(j===6){
   if(free(rills,p,24)&&rills.length<37)rills.push(p)
   if(fishBeds.length<5&&free(fishBeds,p,58)&&[1,4,8,12].every(k=>ground(x+p.side*k,y)===6&&open(x+p.side*k,y)))fishBeds.push(p)
  }
 }
 if(map.winter)return
 // A stream can flow out of an existing cliff, never across a fairway.
 if(!map.sound&&!map.chasm&&(map.spring||map.streams.length||layoutIndex()%3===1)){
  brookFall=banks.find(({x,y})=>[0,7].includes(ground(x,y-6))&&[0,7].includes(ground(x-6,y-7))&&[0,7].includes(ground(x+6,y-7))&&
   ground(x,y+7)===6&&!trees.some(t=>dist(t,{x,y})<t.r+11)&&dist(pin,{x,y})>37&&dist(tee,{x,y})>46)||null
 }
 for(const p of livingGrove){
  if(p.shrub||!p.art||mirrorTrees.length>=16)continue
  const {x,y,width:w}=p
  if(ground(x,y+5)<5||ground(x,y+5)>6)continue
  const strips=[]
  for(let i=0;i<9;i++){
   const v=y+w*.041*(i+1)
   let hw=0
   for(let j=0;j<7;j++){
    const f=j*w*.06
    if(![5,6].includes(ground(x+f,v))||![5,6].includes(ground(x-f,v)))break
    hw=f
   }
   if(hw)strips.push([i,hw])
  }
  if(strips.length)mirrorTrees.push({p,strips})
 }
}
function bankRipple(x,y,t,size=1){
 if(t>=1||t<0)return
 c.save();c.globalAlpha*=sin(PI*t)*.84
 const a=(1+t*6)*size
 c.beginPath();c.ellipse(x,y,a,a*.34,0,t,t+5.72);brush(.38,'#ceeef5bf')
 c.beginPath();c.ellipse(x,y+.17,a*.72,a*.2,0,1,4.1);brush(.3,'#0649648a');c.restore()
}
function inCourseView(x,y,k=16){
 return abs(x*sx+ox-W*.5)<W*.5+k*sx&&abs(y*sy+oy-H*.5)<H*.5+k*sy
}
function drawReflections(t){
 for(const {p,strips} of mirrorTrees){
  const {x,y,width:w,left:dx,top:dy,art}=p
  if(!inCourseView(x,y,w)||P.broken.includes(p.link))continue
  c.save();c.translate(x,y);c.globalAlpha=.265;c.imageSmoothingEnabled=true
  for(const [i,hw] of strips){
   const top=w*.041*(i+.5)
   c.save();c.beginPath();c.rect(-hw,top,hw*2,w*.042);c.clip()
   c.translate(.39*sin(i+t*2),0);c.scale(1,-.32)
   c.drawImage(sizedCrown(art,w*sx),dx,dy,w,p.height);c.restore()
  }
  c.restore()
 }
}
function reedFan(x,y,s,dry,t,offset){
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round'
 const drift=(.16+.43*(S.wind?.mph||0)/20)*sin(t*2.4+offset)+.14
 for(let i=0;i<5;i++){
  const j=i-2,a=drift+j*.52,h=1.4+.88*sin(i*.9+.6)
  c.beginPath();c.moveTo(j*.22,0);c.quadraticCurveTo(j*.32,-h*.7,a,-h)
  if(dry){
   brush(.185,'#173d25')
   ln(a,-h,a+.08,-h-.5,i%2?'#763c21':'#945d24',.27)
   ln(a,-h-.4,a+.08,-h-.52,'#ffdb70',.13)
  }else{
   c.quadraticCurveTo(a*.72,-h*.78,j*.25+.23,0)
   flood(i%2?'#2f6610':'#628e16');brush(.07,'#223c12')
   ln(j*.24,-.18,a*.88,-h*.77,'#bad83f',.1)
  }
 }
 c.restore()
}
function animateFauna(){
 const level=preferences.environment??2
 if(!level||!assets[452]||overview)return
 const still=reduceIdle.matches,t=still?0:courseTime
 c.save();c.imageSmoothingEnabled=true
 if(level>1)drawReflections(t)
 for(const p of rills){
  if(!inCourseView(p.x,p.y))continue
  bankRipple(p.x,p.y,((t+p.v)%5)*.48)
 }
 if(!map.winter)for(const p of banks){
  const {x,y,k,v}=p
  if(!inCourseView(x,y))continue
  if(p===brookFall){
   drawFauna(7,[0,1,2,3,2,1][floor(t*7)%6],x,y+5,15,1,.88)
   bankRipple(x,y+5,(t*1.5)%1,1.08);continue
  }
  if(k<.49)reedFan(x,y+.5,1.45,k<.28,t,v)
  else if(level>1&&k>.72){
   const u=(t+v)%9,l=clamp((u-6.8)*1.82,0,1)
   if(u<7.35)drawFauna(2,l<.02?0:min(3,floor(4*l)+1),x+p.side*l*3.5,y-3.9*sin(PI*l)+3*l,4.55,p.side,.83)
   bankRipple(x+p.side*3.5,y+3,(u-7.32)*.9,.55)
  }
 }
 if(!still)for(const {x,y,v,side} of fishBeds){
  const u=(t+v)%14
  if(u>2.6)continue
  if(u<.79){
   const f=u/.79
   c.save();c.globalAlpha*=min(1,f*8,(1-f)*8)
   drawFauna(3,floor(f*4),x+side*12*f,y-5.4*sin(f*PI),6.4,side)
   c.restore()
  }
  bankRipple(x,y,u*.99,.7);bankRipple(x+side*12,y,(u-.675)*.7,.91)
 }
 if(level>1)for(const p of hollows){
  const {x,y,v,k}=p
  if(!inCourseView(x,y))continue
  if(k<.29){
   smallCover([1,6,7,5][(floor(v)+floor(layoutIndex()/9))%4],x,y,4.7+k*8,p.side)
   if(k<.085&&!still&&sx>1.69){
    const f=floor((t+v)*13)%6
    drawFauna(6,min(f,6-f),x+cos(t*.97+v)*4,y-4+1.5*sin(t*2.1+v),3.5,p.side)
   }
  }else reedFan(x,y,.65+.44*k,false,t,v)
 }
 for(const {x,y,v,side,size,deer} of gladeWild){
  if(!inCourseView(x,y)||dist(P.ball,{x,y})<21)continue
  const u=(t+v)%12
  if(deer){
   const a=u<3.6?0:u<3.82?1:u<5.46?2:u<7.53?3:u<8.64?2:u<8.91?1:0
   oval(x-.94*side,y-.45,4.42,1.31,'#16171168')
   drawFauna(0,a,x,y,size,side,.92)
  }else{
   const w=u%6,q=clamp((w-2.2)/.6,0,1),a=q<=0||q>=1?0:q<.23?1:q<.72?2:3
   const s=u<6?side:-side,xx=x+s*(q-.5)*10
   oval(xx,y-.22,2.34,.61,'#2017216c')
   drawFauna(1,a,xx,y-1.98*sin(q*PI),size,s,a===2?.72:.85)
  }
 }
 c.restore()
}
function distantFliers(){
 if(overview||flight||journey||reduceIdle.matches||!detailAmount()||(preferences.environment??2)<2)return
 const phase=(courseTime+(map.seed%29))%68,t=(phase-13)*.084
 if(t<=0||t>=1)return
 const x=W*(t*1.24-.12),y=H*(.154+.073*sin(t*PI*1.58))
 c.save();c.globalAlpha=.58
 drawFauna(4,[0,1,2,3,1,1][floor(t*132)%6],x,y,58,1)
 c.restore()
}
// Limit history to a single hole. roundStats is already snapshotted for
// a mulligan and a suspended game, so the footprints roll back with it.
function leaveImprint(x,y,angle,kind){
 const s=P?.roundStats
 if(!s)return
 const marks=s.marks??=[]
 const q=ground(x,y)
 if(q===5||q===6||q===10||outside(x,y)||inChasm(x,y))return
 const sand=q===8||q===9,snow=map.winter&&(q===0||q===7)
 if(kind===2&&!sand&&!snow)return
 marks.push([round(x*10)/10,round(y*10)/10,round(angle*100)/100,kind,sand?1:snow?2:0])
 if(marks.length>85){
  const i=marks.findIndex(p=>p[3]===2)
  marks.splice(i<0?0:i,1)
 }
}
function leaveTrack(m,h,foot){
 const side=(foot%2?1:-1)*.84
 const angle=atan2(h.y-(m.py??h.y),h.x-(m.px??h.x))
 m.px=h.x;m.py=h.y
 leaveImprint(h.x-sin(angle)*side,h.y+cos(angle)*side,angle,2)
}
function ballMarks(f){
 if(!f?.st||!P?.ball)return
 const a=f.st.a
 leaveImprint(P.ball.x,P.ball.y,atan2(a.y,a.x),0)
 for(const shot of f.opts){
  for(const arc of shot.arcs){
   if(arc.hit!=null||arc.phase==='roll')continue
   const p=pointOnArc(arc,arc.end)
   if(p&&Number.isFinite(p.x+p.y))leaveImprint(p.x,p.y,atan2(a.y,a.x),1)
  }
 }
}
function printGround(x,y,angle,kind,bed){
 if(!inCourseView(x,y))return
 const sand=bed===1,snow=bed===2,lo=sand?'#9353229b':snow?'#4874ad9c':'#213713ae',hi=sand?'#fff4cfce':snow?'#fcffffef':'#c7e747b0'
 c.save();c.translate(x,y);c.rotate(angle)
 if(kind===2){
  // A short heel and a toe, offset on alternating strides.
  for(const [x,w] of [[.31,.61],[-.65,.23]]){
   oval(x,.08,w+.07,.5,hi);oval(x,-.012,w,.42,lo)
  }
 }else if(kind===0){
  c.beginPath();c.moveTo(-1.38,.12);c.quadraticCurveTo(.68,-1.25,2.1,-.23)
  c.lineTo(1.57,.38);c.lineTo(.67,.35);c.lineTo(.06,.76);c.closePath();flood(lo)
  ln(-.88,.42,.11,.82,hi,.23)
  for(let i=0;i<9;i++){
   const u=cos(i*4)*i*.17+2.3,v=sin(i*5.07)*i*.23
   oval(u,v,sand?.21:.28,.16,i%2?lo:hi)
  }
 }else{
  oval(0,.1,.76,.52,hi);oval(-.11,0,.67,.44,lo)
  for(let j=0;j<6;j++){
   c.rotate(1.047);ln(.69,.19,1.29,-.06,j%2?hi:lo,.143)
  }
 }
 c.restore()
}
function paintTracks(){
 if(overview)return
 for(const mark of P?.roundStats?.marks||[])printGround(...mark)
 if(flight?.st&&clock>=flight.start+contactTime&&!flight.review){
  const a=flight.st.a
  printGround(P.ball.x,P.ball.y,atan2(a.y,a.x),0,flight.st.l==='Sand'?1:map.winter&&flight.st.l==='Rough'?2:0)
 }
}
