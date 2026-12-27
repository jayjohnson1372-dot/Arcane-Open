// The purchase travels from the exact place where it was clicked. All
// destinations are relative to the same forest, including after a resize.
const woodFocus=.54,woodOpen=.76,woodReady=1.45
function woodSlots(deal){
 const slots=[]
 if(treeNeedsCard(deal.kind)){
  const first=woodPage*woodSize
  const visible=treeIndices(deal.kind).slice(first,first+woodSize)
  for(const [j,i] of visible.entries()){
   const card=P.deck[i],col=j%4
   // A short eligible list hugs the guardian rather than the frame.
   const offsets=visible.length<3?[-337,337]:visible.length<=4?[-435,435,-435,435]:[-514,-329,329,514]
   const row=visible.length<3?0:visible.length<=4?floor(j/2):floor(j/4)
   slots.push({i,number:j+1,card,id:card.id,dx:offsets[col],dy:visible.length<3?405:297+245*row,w:157,h:219})
  }
 }else{
  const n=deal.choices.length,w=n===4?233:260,h=round(w*1.397)
  const step=n===2?491:n===3?327:305
  for(const [i,id] of deal.choices.entries()){
   const d=i-(n-1)/2
   slots.push({i,id,dx:d*step,dy:469-(abs(d)>.85?19:0),w,h})
  }
 }
 return slots
}
function woodHeading(kind,cx,cy,size,angle=0){
 c.save();c.translate(cx,cy);c.rotate(angle);c.scale(size,size)
 woodRibbon(0,0,treeDeals[kind],woodStyles[kind].ribbon)
 c.restore()
}
function woodCaption(str,x,y,w,size=20,col='#fff5d7'){
 c.save()
 const width=min(w+52,1220)
 rect(x-width/2,y-23,width,47,grad(x-width/2,0,x+width/2,0,['#04141200','#07161dc9','#031117ec','#07161dc9','#04141200']))
 brassType(str,x,y,size,w,col)
 c.restore()
}
// Rays, drifting motes and the expanding line use the color of the picked seal.
function woodFlare(kind,cx,cy,p,size){
 if(p<=0||p>=1||reduceIdle.matches)return
 const [edge,shine]=woodColors[kind]
 c.save();c.translate(cx,cy)
 const wave=sin(PI*p),reach=1-(1-p)**2
 c.globalCompositeOperation='screen'
 c.globalAlpha*=wave
 glow(0,0,size*.95,edge+'c0')
 ring(0,0,reach*size,reach*size,edge+'ad',null,9-7*p)
 ring(0,0,reach*size*.96,reach*size*.96,shine+'c9',null,1.9)
 for(let j=0;j<26;j++){
  const a=TAU*j/26+.28*p,l=size*(.72+(j*17%13)*.039)*reach
  const dx=cos(a),dy=sin(a)
  const r=l*(.63+.31*p)
  ln(dx*r,dy*r,dx*l,dy*l,edge+'a5',j%4===0?4:1.8)
  glow(l*dx,l*dy,19,edge+'be')
  star(l*dx,l*dy,(4+j%5)*wave,shine)
 }
 c.restore()
}
// A short pause at center lets the player see the seal before it opens.
function woodFlightPose(start,mid,cy,t){
 const p=easeBetween(t,0,woodFocus)
 const lift=sin(PI*p)
 return {cx:start.cx+(mid-start.cx)*p,
  cy:start.cy+(cy-start.cy)*p-lift*(start.a?57:13),
  a:start.a*(1-p)-.035*lift*Math.sign(start.a),
  scale:1+.19*easeBetween(t,0,woodFocus)+.07*lift}
}
// Integrate the angular speed so the runes follow the same path even
// at low frame rates. Lead with a quarter turn, then coast on release.
function woodSpin(t){
 const speed=5.9,burst=.20,dampen=.55
 const up=min(t,woodFocus),coast=clamp(t-woodFocus,0,burst)
 const out=clamp(t-woodFocus-burst,0,dampen)
 return speed*(up*up/(2*woodFocus)+coast+out*(1-.5*out/dampen))
}
function woodGather(x,y,lift,slots,t){
 const {offers,slot,deal,purse}=lift,n=offers.length,m=x+664,cy=y+402
 const [edge,shine]=woodColors[deal.kind]
 const away=easeBetween(t,0,.36)
 if(away<1)for(const [i,other] of offers.entries()){
  if(i===slot)continue
  const pos=woodPose(x,y,n,i)
  c.save();c.globalAlpha*=1-away
  pos.cx+=Math.sign(pos.a)*away*81;pos.cy+=away*(pos.a?23:97)
  pos.a*=1+away*.44
  woodQuote(other,i,pos,{paid:false,scale:1-away*.17,purse})
  c.restore()
 }
 const start=woodPose(x,y,n,slot)
 if(t>0&&t<.85){
  c.save();c.globalCompositeOperation='screen'
  for(let j=0;j<20;j++){
   const u=t-.016*j
   if(u<=0||u>=woodFocus)continue
   const q=woodFlightPose(start,m,cy,u),a=j*2.4
   const r=133+4.2*j,alpha=sin(PI*u/woodFocus)*(1-j/20)
   c.globalAlpha=alpha
   glow(q.cx+cos(a)*r,q.cy+sin(a)*r,31,edge+'b9')
   star(q.cx+cos(a)*r,q.cy+sin(a)*r,3+j%6,shine)
  }
  c.restore()
 }
 const pose=woodFlightPose(start,m,cy,t)
 // The mark stays in the forest plane, behind the stone, ribbon and
 // emerging cards. It keeps spinning after the offer has dissolved.
 const open=easeBetween(t,woodOpen,.94),release=easeBetween(t,woodOpen,1.37)
 if(release<1){
  const pulse=1+.27*release+.074*sin(PI*easeBetween(t,.47,.97))
  const speed=min(1,t/woodFocus)*(1-release)
  c.save();c.translate(pose.cx,pose.cy);c.rotate(pose.a)
  c.scale(pose.scale*pulse,pose.scale*pulse)
  c.globalAlpha*=1-release
  woodAura(deal.kind,slot*2.4,true,true,woodSpin(t),speed)
  c.restore()
 }
 woodFlare(deal.kind,m,cy,easeBetween(t,.58,1.24),338)
 if(open<1){
  c.save()
  c.globalAlpha*=1-open
  woodQuote(deal,slot,pose,{paid:true,scale:pose.scale*(1-open*.35),purse})
  c.restore()
 }
 if(t>woodOpen)woodUnfold(x,y,deal,slots,t)
 const rise=easeBetween(t,woodOpen,1.15)
 const top=pose.cy-3*pose.scale
 woodHeading(deal.kind,pose.cx,top+(y+59-top)*rise,pose.scale+.12*rise,pose.a)
}
function woodFlyCard(id,kind,x,y,w,h,face=1,angle=0){
 if(abs(face)<.012)return
 c.save();c.translate(x,y);c.rotate(angle)
 c.scale(abs(face),1)
 if(face<0)dealBack(w,h,kind)
 else cardDraw(typeof id==='object'?id:{id},-w/2,-h/2,w,h)
 c.restore()
}
function woodUnfold(x,y,deal,slots,t){
 const m=x+664
 for(const [j,slot] of slots.entries()){
  const {dx,dy,w,h,id}=slot
  const delay=j*(treeNeedsCard(deal.kind)?.018:.038)
  const p=easeBetween(t,.88+delay,1.28+delay)
  const face=-cos(PI*easeBetween(t,1.005+delay,1.32+delay))
  if(p===0)continue
  const arc=sin(PI*p),tilt=dx/520
  const a=(1-p)*tilt*.15+.19*arc*tilt,s=.38+.62*p+.073*arc
  const cx=m+dx*p+32*tilt*arc,cy=y+402+(dy-402)*p-(46+abs(tilt)*31)*arc
  c.save();c.globalAlpha*=easeBetween(t,.88+delay,.98+delay)
  if(arc>.01){
   const [edge,shine]=woodColors[deal.kind]
   c.save();c.globalAlpha*=arc;c.globalCompositeOperation='screen'
   glow(cx,cy,1.18*w*s,edge+'cf')
   for(let k=0;k<6;k++){
    const phase=TAU*k/6+1.4*p,xx=cx+cos(phase)*w*s*.64,yy=cy+sin(phase)*h*s*.63
    glow(xx,yy,24,edge+'cd');star(xx,yy,k%2?4:7,shine)
   }
   c.restore()
  }
  woodFlyCard(slot.card||id,deal.kind,cx,cy,w*s,h*s,face,a)
  c.restore()
 }
}

function woodCardSlot(m,y,slot,deck){
 const {i,id,dx,dy,w,h}=slot
 const cx=m+dx,chosen=woodChoice?.i===i
 const hot=zone(cx-w/2-4,y+dy-h/2-7,w+8,h+13,()=>selectTreeCard(i))
 const top=y+dy-h/2-(hot||chosen?6:0)
 if(hot||chosen)woodChosen(cx,top,w,h,deck,chosen)
 cardDraw(slot.card||{id},cx-w/2,top,w,h)
 if(chosen){
  const u=cx+w/2-9,v=top+9
  ring(u,v,16,16,'#fff6bd','#0f695b',2)
  ln(u-7,v,u-1,v+6,'#f6ffe3',3);ln(u-1,v+6,u+9,v-6,'#f6ffe3',3)
 }
 if(deck)insetKey(cx-w/2+8,top+h-10,slot.number,true,23)
 else{
  const copies=P.deck.filter(card=>card.id===id).length
  const label=chosen?'Selected':copies?copies+' in deck':'New to deck'
  woodCaption((i+1)+'   •   '+label,cx,y+dy+h/2+31,w-8,19,chosen?'#a6ffe9':'#fff4cb')
 }
 return hot
}
function woodOrbit(kind,cx,cy,r,opacity=1,offset=0){
 c.save();c.translate(cx,cy)
 c.rotate(reduceIdle.matches?0:clock*.099+offset)
 c.globalAlpha*=opacity
 const extent=r*(230/190)
 c.drawImage(woodSeal(kind),-extent,-extent,extent*2,extent*2)
 c.restore()
}
function woodChoices(m,y,deal,slots){
 const deck=treeNeedsCard(deal.kind),choice=woodChoice
 let preview=choice
 for(const slot of slots){
  if(woodCardSlot(m,y,slot,deck)&&!choice)preview=slot
 }
 if(deck){
  const indices=treeIndices(deal.kind)
  const count=max(1,ceil(indices.length/woodSize)),charm=treeCharms[deal.kind]
  if(preview){
   const kind=deal.kind
   woodOrbit(kind,m,y+463,193,.90)
   const face=charm?charmCard(preview.card,kind):preview.card
   woodFlyCard(face,kind,m,y+463,224,313)
   if(charm)woodCaption(charmDetail(kind,preview.card),m,y+658,428,20,'#ffecaf')
   else if(preview.card.charm)woodCaption(kind==='copy'?'The enchantment stays on the original.':'This enchantment will be lost.',m,y+658,418,17,'#ffecaf')
  }else{
   const pulse=reduceIdle.matches?0:sin(clock*1.8)
   woodOrbit(deal.kind,m,y+331,43+2*pulse,.80)
   if(charm){
    woodCaption(charm.note,m,y+575,431,18,'#ffefb4')
    woodCaption(deal.kind==='dawn'?'Up to two cards per deck.':'One enchantment per card.',m,y+614,389,17)
   }else{
    const hint=deal.kind==='copy'?'Copy the card and its workshop rank.':'The replacement stays hidden until you commit.'
    woodCaption(hint,m,y+581,434,18,'#ffe9b0')
   }
  }
  if(count>1){
   if(woodPage>0)ico('left',m-575,y+697,()=>turnTree(-1),'Previous cards',49)
   if(woodPage+1<count)ico('right',m-318,y+697,()=>turnTree(1),'More cards',49)
   woodCaption('Page '+(woodPage+1)+' / '+count,m-422,y+721,142,20)
  }
 }
 if(choice){
  const label=treeCharms[deal.kind]?'Enchant card':deal.kind==='transform'?'Transform card':deal.kind==='copy'?'Make a copy':'Add to deck'
  btn(m-146,y+709,292,62,label,()=>signTree(choice),true,22,'Confirm   •   Enter')
 }
}
// On confirmation the chosen face never disappears between two different
// panels. Alchemy turns it over, Echo splits it, and a draft lifts it.
function woodResult(x,y,deal,t){
 const m=x+664,kind=deal.kind,deck=treeNeedsCard(kind)
 if(deal.retired){
  woodCaption('This card has been retired.',m,y+698,790,30,'#fff3bb')
  brassType(P.deck.length+' cards in your deck',m,y+743,19,560,'#ffe8b5')
  ico('close',x+1242,y+29,leaveStall,'Close',48)
  return
 }
 const from=deal.given,id=deal.received,cy=y+443
 const settle=easeBetween(t,0,.47),hide=easeBetween(t,0,.33)
 let start=null
 if(woodFinish?.deal===deal&&settle<1){
  for(const s of woodFinish.slots){
   if(s.i===woodFinish.index){
    if(!deck){start=s;continue}
   }
   if(hide===1)continue
   c.save();c.globalAlpha*=1-hide
   woodFlyCard(s.card||s.id,kind,m+s.dx*(1+.16*hide),y+s.dy+43*hide,s.w,s.h)
   c.restore()
  }
 }
 const u=1-settle,scale=1+.032*sin(PI*settle)
 const cx=m+(start?.dx||0)*u,v=cy+((start?.dy??463)-443-(deck?0:6))*u-28*sin(PI*settle)
 const w=(269+((start?.w??224)-269)*u)*scale
 const h=(376+((start?.h??313)-376)*u)*scale
 const copies=kind==='copy'?easeBetween(t,.22,.84):0
 const charm=treeCharms[kind]
 const turn=kind==='transform'||charm?easeBetween(t,.13,.88):1
 const glowIn=easeBetween(t,.01,.43)
 const r=199+18*settle+13*sin(PI*settle)
 const orbitY=cy+u*20
 woodOrbit(kind,m,orbitY,r,(deck?1:glowIn)*(1-.23*copies),woodSpin(t))
 woodFlare(kind,m,cy,easeBetween(t,deck?.32:.12,deck?1.11:.86),319)
 if(kind==='copy'&&copies>0){
  woodFlyCard(deal.print||id,kind,cx+149*copies,v+9*copies,w,h,1,.085*copies)
 }
 if(charm&&turn<1){
  const mark=v+h*(turn-.5)
  woodFlyCard(deal.oldPrint,kind,cx,v,w,h)
  c.save();c.beginPath();c.rect(cx-w/2-2,v-h/2-1,w+4,turn*h+2);c.clip()
  woodFlyCard(deal.print,kind,cx,v,w,h);c.restore()
  const [edge,shine]=woodColors[kind]
  const span=w*.48
  c.save();c.globalCompositeOperation='screen';c.globalAlpha*=sin(PI*turn)
  rect(cx-span,mark-44,span*2,51,grad(0,mark-44,0,mark+7,[edge+'00',edge+'88',shine+'f0']))
  ln(cx-span,mark,cx+span,mark,shine,4)
  for(let k=-4;k<=4;k++)star(cx+span*.23*k,mark-12*sin(k*2+turn*11),k?6:11,shine)
  c.restore()
 }else if(kind==='transform'&&turn<1){
  const cosTurn=cos(TAU*turn)
  woodFlyCard(turn<.5?deal.oldPrint||from:deal.print||id,kind,cx,v,w,h,cosTurn,-.074*sin(turn*TAU))
  if(turn>.19&&turn<.81)glow(cx,v,190,woodColors[kind][0]+'42')
 }else woodFlyCard(kind==='copy'&&deal.oldPrint||deal.print||id,kind,cx-149*copies,v+9*copies,w,h,1,-.085*copies)
 if(deck){
  // A sparkle follows the seam where Echo splits or Alchemy changes ink.
  const progress=kind==='copy'?copies:turn
  if(progress>0&&progress<1){
   const [edge,shine]=woodColors[kind]
   c.save();c.globalCompositeOperation='screen'
   c.globalAlpha*=sin(PI*progress)
   const dy=h*(progress-.5)*.93
   for(const dir of [-1,1]){
    const px=cx+dir*(kind==='copy'?max(1,copies*149-w*.46):sin(PI*progress)*w*.46)
    glow(px,v+dy,66,edge+'ed')
    star(px,v+dy,15,shine)
    for(let k=1;k<=5;k++)star(px+dir*12*sin(k*5+progress*8),v+dy-19*k,7-k,shine)
   }
   c.restore()
  }
 }
 const show=easeBetween(t,deck?.72:.33,deck?1.03:.61)
 if(show>0){
  c.save();c.globalAlpha*=show
  const msg=charm?spells[id][0]+'   ·   '+charm.title:from!=null?spells[from][0]+' became '+spells[id][0]:spells[id][0]+(kind==='copy'?' copied':' added')
  woodCaption(msg,m,y+698+11*(1-show),790,30,'#fff3bb')
  brassType(charm?charmDetail(kind,deal.oldPrint):P.deck.length+' cards in your deck',m,y+743,19,560,'#ffe8b5')
  c.restore()
 }
 ico('close',x+1242,y+29,leaveStall,'Close',48)
}
function woodCeremony(x,y,deal){
 const m=x+664,kind=deal.kind
 const lift=woodLift?.deal===deal&&!reduceIdle.matches?woodLift:null
 const t=lift?max(0,clock-lift.at):10
 const finish=woodFinish?.deal===deal&&!reduceIdle.matches?max(0,clock-woodFinish.at)*(quickPlay()?1.38:1):10
 woodScene(x,y,lift?.offers.length!==2,reduceIdle.matches?0:clock,easeBetween(t,0,.78))
 c.save()
 c.beginPath();c.rect(x+13,y+13,1302,778);c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 const shade=easeBetween(t,.04,.42)
 c.save();c.globalAlpha*=shade
 rect(x,y,1328,804,grad(x,y,x,y+804,['#030e1a98','#05122420','#05132356','#04091ab6']))
 c.restore()
 icon('coin',x+58,y+54,37)
 brassType(P.gold+' gold',x+87,y+54,24,246,'#fff4c8','left')
 if(deal.done){
  woodResult(x,y,deal,finish)
  woodHeading(kind,m,y+59,1.31)
 }else{
  const slots=woodSlots(deal)
  if(t<woodReady){
   woodGather(x,y,lift,slots,t)
  }else{
   woodLift=null
   woodHeading(kind,m,y+59,1.31)
   woodChoices(m,y,deal,slots)
  }
  if(t>1.05){
   c.save();c.globalAlpha*=easeBetween(t,1.05,1.32)
   woodCaption(treeDeals[kind].tip,m,y+118,620,23)
   c.restore()
  }
 }
 c.restore()
}

