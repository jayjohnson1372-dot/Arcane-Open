// The swing window is a side view of the lie. Render the woodland and
// ground once, leaving the golfer, cast shadow, grass and ball independent.
const teeWeather=[
 // sky, horizon, distant ridge, forest, meadow, grass, shade, light, crown pair
 ['#292459','#e38987','#74537f','#293e57','#9eb26a','#587c4c','#213a40','#ffc383',[7,4]],
 ['#212954','#cf7d83','#694f83','#343a55','#b5b365','#617847','#233737','#ffc898',[8,1]],
 ['#282358','#f49483','#875981','#304659','#b3bc65','#667e3c','#253c34','#ffd393',[0,10]],
 ['#191947','#b482af','#60487c','#202d59','#739077','#356653','#1a3441','#bdecff',[8,9]],
 ['#282a62','#ef96a4','#715f8d','#424a7b','#d9dcff','#95b6eb','#505490','#ffd1b1',[0,1]],
 ['#282354','#e9839b','#615089','#31396c','#d4dafa','#acc6f7','#575698','#ffcab2',[2,0]],
 ['#1a335c','#df8d91','#615686','#2f4769','#aecfec','#71aacb','#3a5590','#ffdaae',[0,1]],
 ['#332058','#fc906c','#725082','#224653','#b5bf65','#60843e','#2b4132','#ffc575',[7,4]]
]
const teeBackdrop=new Map()
function strokeGrove(course,ground){
 const frozen=course>=4&&course<=6,key=course+'-'+ground
 if(teeBackdrop.has(key))return teeBackdrop.get(key)
 const seed=rng(6051+course*13),random=(a,b)=>a+seed()*(b-a)
 const [high,low,ridge,line,grass,lawn,shade,gleam,trees]=teeWeather[course]||teeWeather[7]
 const image=make(688,648,()=>{
  c.scale(2,2);c.imageSmoothingEnabled=true
  rect(0,0,344,218,grad(0,0,0,197,[high,low,gleam]))
  // The moon sits low over Moonfall, behind the far shelf.
  const moon=course===3,lx=moon?233:115,ly=moon?61:96
  glow(lx,ly,moon?107:86,gleam+'a6');oval(lx,ly,moon?24:15,moon?24:15,'#fff7cfdf')
  // A separate stream keeps the same lie and tree silhouettes.
  const stars=rng(299+course)
  if(!moon)for(let i=0;i<27;i++)star(stars()*344,stars()*63,.45+stars()*.78,'#fffaddae')
  if(moon)for(let i=0;i<38;i++)star(seed()*344,seed()*110,random(.3,1.5),'#fffadeac')
  for(let n=0;n<7;n++){
   const x=random(-39,300),y=random(30,119),s=random(25,83)
   tracePiece([x,y,[x+s*.08,y-9,x+s*.35,y-8],[x+s*.55,y-19,x+s*.79,y-3],[x+s,y-3,x+s*1.15,y+2],x+s*.37,y+2])
   flood('#fffbe635')
  }
  for(let layer=0;layer<3;layer++){
   const ground=185+layer*14,h=layer===0?92:layer===1?56:24
   const fill=grad(0,ground-h,0,ground,[layer===2?line:ridge,layer===2?shade:line])
   let x=-48
   while(x<340){
    const w=random(63,147),z=x+w*.6,t=ground-h*random(.51,1.31)
    tracePiece([x,ground,z-17,t+17,z-13,t+16,z,t,z+20,t+16,z+23,t+24,x+w+44,ground])
    flood(fill)
    if(layer<2){
     poly([z,t+1,z+19,t+16,z+22,t+23,x+w+4,ground-3,z-3,t+33,z+7,t+37],high+'83')
     if(frozen||course===1)poly([z-17,t+17,z,t,z+19,t+16,z+4,t+11,z+7,t+22,z-5,t+11,z-15,t+19],low)
    }
    x+=w*.57
   }
   if(layer===0)rect(0,0,344,200,low+'42')
   if(layer===1)glow(170,163,142,low+'84')
  }
  for(let i=0;i<43;i++){
   const x=i*8.6,y=202+random(-7,6),h=random(12,78)*(1-.35*sin(PI*x/344))
   for(let j=0;j<4;j++){
    const w=h*(.13+j*.036),a=y-h*(1-j*.18)
    poly([x-w,a+h*.39,x-1,a,x+w,a+h*.39,x,a+h*.35],i%3?line:shade)
   }
  }
  rect(0,105,344,103,grad(0,102,0,205,[low+'00',low+'8e']))
  rect(0,194,344,130,grad(0,192,0,324,[grass,lawn,shade]))
  function plant(which,x,y,width,shade,flip=1){
   c.save();c.translate(x,y);c.scale(flip,1)
   if(frozen)sceneObject(322,which,0,0,width,1,shade?'#1e386d49':'')
   else{
    const im=crownImage(which,shade?1:0),h=width*im.height/im.width
    c.drawImage(im,-width/2,-h,width,h)
   }
   c.restore()
  }
  for(let side of [-1,1]){
   const root=side<0?0:344
   const i=side<0?0:1
   for(let k=3;k>0;k--){
    const w=126-k*24+seed()*21
    const kind=frozen?k%2:course===1||moon?8:[4,5,3][k-1]
    plant(kind,root-side*(27*k+5),193+3*k,w,true,side)
   }
   plant(trees[i],root-side*12,215,frozen?181:218,false,-side)
   oval(root,216,107,9,shade+'6b')
   if(frozen)sceneObject(322,3,root-side*31,223,65,side)
   else{
    shrubArt(3+i,root-side*61,221,42,1)
    shrubArt(1+i,root-side*15,227,79,1)
   }
  }
  // A small opening between the trunks keeps dark sleeves easy to read.
  glow(168,132,162,low+(moon?'78':'8c'))
  if(!moon){
   for(let i=0;i<4;i++){
    const x=71+i*28
    poly([x,0,x+4+i*5,0,x+140,249,x+75,221],grad(x,0,x+130,217,['#fff7c608','#fff9d228','#fffbd200']))
   }
  }
  for(let r=0;r<35;r++){
   const x=random(0,344),y=random(205,310)
   oval(x,y,random(11,77),random(.8,4),seed()>.5?shade+'29':gleam+'38')
  }
  const sand=ground==='Sand',deck=ground==='Bridge',green=ground==='Green'
  if(sand){
   oval(160,286,237,57,'#63432d')
   oval(160,290,235,57,grad(0,235,0,323,['#c98c4c','#ffdfa0','#f4c378']))
   for(let n=0;n<580;n++)oval(seed()*344,245+seed()*72,random(.45,2),.74,n%2?'#a3734677':'#fff4d5b4')
  }else if(deck){
   for(let n=0;n<7;n++){
    const y=222+n*16
    rect(0,y,344,16,grad(0,y,0,y+16,['#c08a50','#844628','#612e22']))
    ln(0,y,344,y,'#351915',2.2)
    for(let k=0;k<12;k++){
     const x=seed()*344,v=y+3+seed()*10
     ln(x,v,x+random(29,133),v+.4,'#55221d75',random(.5,1.4))
    }
   }
  }else{
   const turf=frozen?green?'#66cfa9':'#5fae9e':green?'#afd54a':lawn
   if(ground!=='Rough'||!frozen){
    oval(170,298,245,70,grad(0,222,0,310,[turf,green?'#acd947':frozen?'#65b899':'#86b52a',shade]))
    for(let i=0;i<10;i++){
     const x=26*i
     poly([x,234,x+12,234,x+47+13*i,320,x+20+13*i,320],(i%2===0?'#fff7ce':'#413311')+'0d')
    }
   }
   const white=frozen&&ground==='Rough'
   for(let k=0;k<700;k++){
    const x=seed()*344,y=207+seed()*108,mul=(y-202)/105
    const s=(green?.7:1)*random(.3,3.7)*(.55+mul)
    const col=white?k%3?'#3776ad55':'#ffffffaf':k%3?'#33551f55':'#f0ed773c'
    if(k%5||green)oval(x,y,s*1.47,s*.43,col)
    else poly([x-s,y,x-s*1.4,y-s*1.8,x,y-s*.9,x+s*.8,y-2.4*s,x+s*.45,y],col)
   }
  }
  rect(0,274,344,50,grad(0,274,0,324,['#071a1e00','#091419be']))
  for(const side of [-1,1]){
   const x=side<0?2:342
   if(frozen)sceneObject(322,3,x,328,106,side)
   else shrubArt(side<0?1:5,x,340,91,1)
  }
  // Cool the margins of the treeline and leave a light pocket behind
  // the golfer. The ball and the live swing are drawn afterwards.
  // The live portrait adds the same light as the hole after this cache.
  for(const edge of [0,344]){
   const inward=edge?292:52
   rect(min(inward,edge),0,52,324,grad(edge,0,inward,0,['#10132667','#15172300']))
  }
 })
 if(teeBackdrop.size>=5)teeBackdrop.delete(teeBackdrop.keys().next().value)
 teeBackdrop.set(key,image)
 return image
}
function clearViewSparks(course,t){
 if(reduceIdle?.matches)return
 const frozen=course>=4&&course<=6
 const v=course===3||course===0
 for(let n=0;n<(frozen?39:18);n++){
  const x=(4292+n*178.9-t*(frozen?18:6))%375
  const y=((t+631)*((frozen?28:7)+n%7*1.27)+n*128.53)%281
  const r=1+.5*sin(n*73.6)
  if(v&&n%2)glow(x,y,r*5,'#fff99372')
  oval(x+6*sin(n+t*1.5),y,r*.91,r,frozen?'#ffffffbb':v?'#fff788bc':'#ffe8ac81')
 }
}


const closeScale=[184,199,179,187,194,169,200,186]
const closeCenter=[7,2,15,-10,-10,-9,-14,7]
function shotPortrait(who,row,t,st,ground,course,inGallery=false,review=false){
 const u=t-contactTime,sign=row<4?-1:1,still=reduceIdle?.matches
 const club=st.club,putt=club===3
 const zoom=closeScale[who],px=172+sign*closeCenter[who],py=261
 const point=portraitOrigin(who,row,{x:0,y:0},zoom,club)
 const bx=px-point.x,by=py-point.y
 c.imageSmoothingEnabled=true
 c.drawImage(strokeGrove(course,ground),0,0,344,324)
 if(!inGallery)eveningCourse(0,0,344,324,false)
 clearViewSparks(course,inGallery?t:clock%87)
 const lift=easeBetween(u,-.13,.19)
 c.save();c.translate(px,py)
 c.scale(sign*zoom*.005,zoom*.005)
 c.save();c.scale(1,.26)
 glow(5,1,91,course>=4&&course<=6?'#132b587b':'#0d291695')
 c.restore()
 oval(lift*6,-.75,57,8,course>=4&&course<=6?'#24376072':'#0a1f0e74')
 oval(15+lift*9,-2,25,4,'#0d141a7e');oval(-16+lift*10,-2,26,4,'#0d141a70')
 c.restore()
 const created=ground==='Tee'&&!putt
 if(created){
  poly([bx-3,by+2,bx+3,by+2,bx+.9,by+11,bx-1,by+11],'#4a2719')
  ln(bx,by+3,bx+.2,by+9,'#f8ce72',1.95)
  oval(bx,by+4,3.7,1.65,'#65250f');oval(bx,by+3,3.2,1.45,'#fff5c9')
 }
 const figure=liveStroke
 figure(who,row,u,px,py,zoom,club,st.effort??1,inGallery?0:addressIdle(t))
 if(u>=0&&!putt){
  if(who===2)wizardImpact(st,bx,by,zoom*.61,u)
  else swingSpray({...st,a:{x:sign,y:-.23}},bx,by+3,zoom*.81,u)
  if(!still&&u<.105){
   const v=u/.105
   c.save();c.globalAlpha*=1-v*v
   glow(bx,by,38+v*15,'#fff5a998')
   star(bx,by,8+v*6,'#fffdcf')
   c.restore()
  }
 }
 if(u<.35){
  const age=max(0,u)
  // In profile the shot leaves along the target line and climbs with
  // the loft. A putter stays on the turf even in the close-up.
  const loft=putt?0:[.415,.69,1.04][club]
  const velocity=putt?461:990+192*(st.effort||0)
  // A fast initial release clears the face of the club. Perspective
  // reduces the apparent speed once the shot is beyond the golfer.
  const moved=velocity*age+(putt?0:(25+19*(st.effort??1))*(1-Math.exp(-age*89)))
  const x=bx+sign*moved,y=by-2-moved*loft+(putt?0:age*age*315)
  const r=8.6/(1+age*(putt?.25:2.5))
  oval(x,by+6,r,r*.31,'#12200f96')
  if(age>0&&!still){
   c.lineCap='round'
   const tail=min(moved,30)
   ln(x-sign*tail,y+tail*loft,x,y,'#fff8b562',r*.93)
   ln(x-sign*tail*.7,y+tail*loft*.7,x,y,'#fffacba3',r*.37)
  }
  c.save();c.translate(x,y);c.rotate(age*sign*19)
  if(st.heat&&!still)glow(0,0,r*2.8,'#ffb229ba')
  c.drawImage(pixelTile('orb'+(st.ballId||0),36,36),-r,-r,r*2,r*2)
  c.restore()
 }
 if(!putt&&!still&&u>=0&&u<.46&&ground!=='Bridge'){
  const frost=course>=4&&course<=6&&ground==='Rough',sand=ground==='Sand'
  const color=frost?['#cfe4fc','#fffdf5']:sand?['#d18e49','#fff2bc']:['#416424','#b1d64a']
  for(let j=0;j<(created?4:13);j++){
   const a=u/(.226+.19*sin(j*.64)**2)
   if(a>1)continue
   const x=bx+sign*a*(23+(j*97)%74),y=by+7-4*(9+j%5*9)*a*(1-a)
   c.save();c.globalAlpha*=1-a*a;c.translate(x,y);c.rotate(j+a*6.8)
   const b=1+j%3;poly([-b,0,0,-b*.57,1.34*b,.1,-.36,b*.51],color[j%2]);c.restore()
  }
 }
}
function swingCloseup(x,y,w,h,st){
 const t=clock-flight.start,who=heroId(),row=strokeRow(st)
 const k=min(w/344,h/324)
 const course=courseId(layoutIndex())
 c.save()
 c.translate(x,y)
 c.scale(k,k)
 ledgerFrame(0,0,344,324,false,true,1)
 c.save();c.beginPath();c.rect(8,8,328,308);c.clip()
 shotPortrait(who,row,t,st,st.l,course)
 c.restore()
 // A small fitted brass name rail identifies rivals too.
 const name=golfers[who][0],width=clamp(46+name.length*13.8,138,264)
 c.save();c.translate(172,300)
 const half=width*.5
 const rail=[-half-8,0,-half,-16,half,-16,half+8,0,half,16,-half,16]
 tracePiece(rail);brush(5,'#35170b');brush(2,'#efb958');flood(grad(0,-16,0,16,['#744226','#452317','#2d1718']))
 for(let side of [-1,1]){
  dia(side*(half-9),0,5.6,'#180d16');dia(side*(half-9),0,4,golfers[who][3])
  oval(side*(half-9)-.86,-1,1.4,1.1,'#fff4c7')
 }
 brassType(name,0,0,21,width-35,'#ffefbc')
 c.restore();c.restore()
}

