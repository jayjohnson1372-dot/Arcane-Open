// A grip belongs to one physical print. The play resolves only on release,
// even if an adjacent card moves underneath the pointer.
let cardGrip=null,lastPaperTap=null
function canGripCard(g){
 return !!(g&&g.owner===P&&g.shot===P?.fx&&!screen&&!flight&&!journey&&!overview&&!travel&&!highlight&&P.hand.includes(g.card)&&!isRival())
}
function dropGrip(){
 const g=cardGrip
 cardGrip=null
 if(g&&canvas.hasPointerCapture?.(g.pointer))canvas.releasePointerCapture(g.pointer)
}
// Check before even looking up a card. The old rectangle becomes part
// of the fairway between releasing a raised card and the next redraw.
function repeatPrintTap(e){
 const t=lastPaperTap
 return !!(t&&t.owner===P&&t.fx===P?.fx&&performance.now()-t.at<245&&
   hypot(mx-t.x,my-t.y)<(e.pointerType==='touch'?32:12))
}
function graspPrint(card,e){
 if(screen||journey||flight||overview||cardGrip||!P.hand.includes(card))return
 const now=performance.now(),touch=e.pointerType==='touch'
 handRest=null;keyAim=null;padCard=-1
 cardGrip={card,owner:P,shot:P.fx,pointer:e.pointerId,touch,at:now,
   x:mx,y:my,moved:false,armed:false}
 if(e.pointerId!=null)canvas.setPointerCapture?.(e.pointerId)
}
function movePrintGrip(){
 const g=cardGrip
 if(!canGripCard(g)){dropGrip();return}
 if(hypot(mx-g.x,my-g.y)>(g.touch?24:11))g.moved=true
 // A small hysteresis at the lip prevents flicker with a trackpad.
 const lip=min(handTop()-12,g.y-30)
 g.armed=g.moved&&my<lip+(g.armed?8:-3)&&my>=0&&mx>0&&mx<W&&mx>251&&mx<W-251
}
function releasePrint(e){
 const g=cardGrip
 if(e.pointerId!==g.pointer)return
 const ok=e.type==='pointerup'&&canGripCard(g)
 if(ok){pointer(e);movePrintGrip()}
 dropGrip()
 const inspecting=g.touch&&!g.moved&&performance.now()-g.at>=340
 if(ok&&(g.armed||!g.moved&&!inspecting)){
  const index=P.hand.indexOf(g.card)
  if(index>=0){
   buttons=[]
   lastPaperTap={at:performance.now(),fx:P.fx,owner:P,x:mx,y:my}
   tone(440,.055,0,'sine',.025)
   offerPlay(index)
  }
 }
 if(g.touch||!ok){mx=my=-999;handCheck=null;hoverCard=-1}
}
function gripGhost(p){
 const w=p.w,h=w*1.374
 c.save();c.translate(p.x+w/2,p.y+h/2);c.rotate(p.angle)
 box(-w/2,-h/2,w,h,'#14112877',9)
 c.setLineDash([8,6]);brush(2,'#ffe8a177');c.restore()
}
function carryPrint(){
 const g=cardGrip
 if(!canGripCard(g)||!g.moved)return
 const i=P.hand.indexOf(g.card),p=activeHand?.[i]
 if(!p)return
 const price=cost(g.card),blocked=castBlocker(g.card,price),ready=g.armed&&!blocked
 const w=min(215,max(p.w,178)),h=1.374*w
 const x=clamp(mx,262+w/2,W-262-w/2),y=clamp(my-(g.touch?96:6),h/2+60,H-h/2-10)
 const a=reduceIdle.matches?0:clamp((mx-g.x)*.00027,-.08,.08)
 const col=blocked?'#ff995f':ready?'#99ffe1':'#ffe2a5'
 c.save();c.translate(x,y);c.rotate(a);c.lineJoin='round'
 if(ready){
  c.globalAlpha=.72;glow(0,0,w*.91,'#ffdf7f8c')
  c.globalAlpha=1
  const t=reduceIdle.matches?0:clock*2.3
  for(let j=0;j<8;j++){
   const side=j%2?1:-1
   const k=(j>>1)/4+t*.14
   star(side*(w/2+9+sin(j+t)*3),h*(.5-(k%1)),3+sin(t+j)*1.4,'#fff2ac')
  }
 }
 box(-w*.5-3,-h*.5-3,w+6,h+6,'#281629',13);brush(2.5,col)
 c.shadowColor='#0c111dcc';c.shadowBlur=12;c.shadowOffsetY=5
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(cardFace(g.card,price),-w/2,-h/2,w,h)
 const rune=groveSpecs[g.card.id-groveFirst]?.word
 if(rune){c.shadowBlur=0;c.shadowOffsetY=0;handRunes(g.card.id,w,h,rune,!blocked&&activeWord(g.card,price))}
 c.restore()
 handPlaces.set(g.card,{x,y,w,h,a})
 const why=price>P.focus?'Need '+(price-P.focus)+' more Focus':
  g.card.id===29?'Play a shot first':blocked.includes('Hop')?'Add Hop first':
  blocked.includes('discards')?'No discards':blocked.includes('lie')?'No safe lie':'Unavailable'
 const word=blocked?why:ready?preferences.confirm?'Release to review':'Release to play':'Drag up to play'
 const u=y-h*.5-26
 ledgerFrame(x-101,u-18,202,36,false,false,1)
 brassType(word,x,u,17,177,col)
 hover='grabbing';showHint=''
}
// Outline gems that will be spent. Preserve the real count until the
// card is played. Overflow Focus has its own extra socket.
function paintFocus(x,y,fw){
 const info=handCheck&&!handCheck.reason?handCheck:null
 const short=handCheck?.price>P.focus?handCheck.price:0
 const change=activeChange()
 const dt=change?(clock-change.start)/(quickPlay()?.32:.55):1
 const recent=dt>=0&&dt<1&&!reduceIdle.matches?change.before.Focus:P.focus
 const n=P.focus,total=max(3,P.base,min(6,max(n,recent,short,info?.after||0)))
 const width=fw-100
 const slots=min(6,total),size=min(35,width*.96/slots)
 for(let i=0;i<slots;i++){
  const u=x+86+(i+.5)*width/slots,v=y+30
  const held=i<n,spend=held&&info&&i>=info.after,gain=!held&&info&&i<info.after
  c.save()
  const missing=!held&&i<short,ended=i<recent&&!held,arrived=i>=recent&&held
  const pulse=arrived||ended?sin(PI*dt):0
  if(held||gain||missing)glow(u,v,24,missing?'#d536166a':spend?'#ffae335d':gain?'#57ffb279':'#149eff85')
  const r=size*.436
  if(!held){
   dia(u,v,r+.45,missing?'#a0311c':'#775634')
   dia(u,v,r-1.3,missing?'#ffe2af':'#f8e3b7')
  }
  c.globalAlpha=held?spend?.53:1:gain?.83:missing?.14:.22
  icon('gem',u,v,size*(arrived?1+.18*pulse:1))
  if(missing){
   c.globalAlpha=.97
   ring(u,v,4.35,4.35,'#992d21','#fff1c2',1.55)
  }
  if(pulse>0){
   c.globalAlpha=pulse
   const shade=arrived?'#008570':'#a74b0e'
   dia(u,v,r+2+5*dt,'#00000000');brush(1.7,shade)
   for(let j=0;j<4;j++){
    const a=TAU*j/4+.66,dist=r*(arrived?1.82-.92*dt:.63+1.16*dt)
    const x=u+dist*cos(a),y=v+dist*sin(a)
    star(x,y,3.5,shade);star(x,y,2.3,arrived?'#c5fffa':'#ffe2a2')
   }
  }
  if(spend||gain){
   const pulse=reduceIdle.matches?1:.84+.16*sin(clock*6+i)
   c.globalAlpha=pulse
   const ink=gain?'#33e3c1':'#cf690e'
   dia(u,v,size*.53,'#00000000');brush(2,ink)
   const rx=u+size*.31,ry=v+size*.28
   ring(rx,ry,6.6,6.6,'#30212a',ink,1.5)
   ln(rx-3.5,ry,rx+3.5,ry,'#fffada',2)
   if(gain)ln(rx,ry-3.5,rx,ry+3.5,'#fffada',2)
  }
  c.restore()
 }
}
