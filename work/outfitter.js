// The two merchants use the existing discount calendar, including saved
// visits. "fox" is the original save field for workshop sale days.
const traders=[
 {sheet:499,name:'Tobias Tusk',title:'Clubmaker',greeting:'“Go on, try the weight of it.”',thanks:'“May it carry you over the water!”'},
 {sheet:500,name:'Merrit Quill',title:'Scrivener',greeting:'“Five gold off my inscriptions today.”',thanks:'“A fine bargain. Keep it shining!”'}
]
let counterView=null
function displays(){return P.sale.stock.map((pool,d)=>pool.map((_,j)=>[d,j]))}
function enterShop(){
 stockForStop()
 const stock=displays().flat(),i=stock.findIndex(([d,j])=>!soldOffer(d,j)&&!owned(counterPiece(d,j),d))
 counterView={owner:P.sale,i:max(0,i),at:-5}
 shelf=-1;selection=0;trade=null;moveKeys.clear()
}
function counterPiece(d,j){return (d?clubBook:ballBook)[P.sale.stock[d][j]]}
function counterState(){
 if(counterView?.owner!==P.sale)enterShop()
 return counterView
}
function openShelf(d,j=0){
 if(!P.sale?.stock[d]||P.sale.stock[d][j]==null)return
 const view=counterState()
 view.i=d*3+j;view.at=clock
 shelf=d;selection=j;trade=null;shopMessage='';tone(565)
}
function browseStock(){
 if(screen!=='reward'||P.marketTab!==1||shelf>=0)return
 const i=counterState().i
 openShelf(floor(i/3),i%3)
}
function shopKey(k){
 if(k==='escape')return false
 if(trade){
  if(['1','2','3'].includes(k))buyStock(trade,Number(k)-1)
  return true
 }
 if(k==='u'){workshop();return true}
 if(k==='b'){bagOpen();return true}
 if(['e','enter',' '].includes(k)){
  if(shelf<0)browseStock()
  else if(k==='enter')buyStock(shelfItems()[selection])
  return true
 }
 const move={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:3,w:3,arrowdown:3,s:3}[k]
 if(!move&&!/^[1-6]$/.test(k))return false
 const i=move?((shelf<0?counterState().i:3*shelf+selection)+move+6)%6:Number(k)-1
 openShelf(floor(i/3),i%3)
 return true
}
function counterOrder(){
 return lastOrder?.owner===P&&lastOrder.place===1&&lastOrder.item&&lastOrder.at>=shopSince?lastOrder:null
}
const tradeTracks={
 welcome:[[0,.28],[3,.084],[4,.093],[5,.55],[4,.10],[3,.085],[0,.3]],
 toss:[[0,.20],[3,.086],[4,.075],[5,.18],[6,.09],[7,.095],[8,.52],[7,.089],[6,.09],[5,.10],[4,.08],[3,.096],[0,.25]],
 salute:[[0,.08],[3,.075],[4,.075],[5,.16],[6,.080],[7,.095],[8,.46],[7,.106],[6,.087],[4,.086],[3,.082],[0,.17]],
 wait:[[0,2.13],[1,.052],[2,.081],[1,.055],[0,4.27],[1,.049],[2,.072],[1,.066],[0,.19],[1,.04],[2,.074],[1,.057],[0,1.93]],
 nod:[[1,.056],[2,.08],[1,.064],[0,.10]]
}
function merchantCel(age,order,guest){
 if(reduceIdle.matches)return 0
 const speed=quickPlay()?1.18:1
 const reel=guest?tradeTracks.toss:tradeTracks.salute
 if(order){
  const t=(clock-order.at)*speed
  if(t>=0&&t<frameSpan(reel))return timedDrawing(reel,t)
 }
 // The salute can also acknowledge an inscription or a trade. A look
 // across the table should never restart a full greeting.
 const at=counterView?.at??-20
 if(age<frameSpan(tradeTracks.welcome)&&!order)return timedDrawing(tradeTracks.welcome,age)
 if(clock-at>=0&&clock-at<.30)return timedDrawing(tradeTracks.nod,clock-at)
 return timedDrawing(tradeTracks.wait,age+(guest?.65:0))
}
function merchantQuote(l,t,actor,order,guest){
 const x=l+44-min(l*.6,195),y=t+99,w=292,h=128
 const hasSale=order&&clock-order.at<3
 const idx=counterView.i,d=floor(idx/3),j=idx%3,a=counterPiece(d,j)
 const full=P.sale.sold[0].length+P.sale.sold[1].length===6
 const line=hasSale?actor.thanks:full?'“That’s the last of it. Come back after the next hole.”':
  shelf<0?actor.greeting:soldOffer(d,j)?'“That one’s yours already.”':a.price>P.gold?
   (guest?'“A few coins shy. I know the feeling.”':'“A bit rich? There’s no rush.”'):d?
    (guest?'“See how it measures up to your own.”':'“Give it a waggle. How’s the weight?”'):
    (guest?'“Three strikes. Make them count.”':'“I won’t count your putts.”')
 c.save()
 oakPlaque(x,y,w,h,true)
 brassType(actor.name,x+21,y+27,21,w-42,'#fff0c7','left')
 fieldText(actor.title,x+22,y+49,15,w-42,'#97edd8','left')
 const u=x+20,v=y+65
 ln(u,v,x+w-20,v,'#d5a3609c',1.4);dia(u+5,v,3,'#c9925a');dia(x+w-24,v,3,'#c9925a')
 counterNote(line,x+20,y+91,w-40,16,'#fff4d9','left',2)
 c.restore()
}
function oakPlaque(x,y,w,h,short=false){
 c.save();c.imageSmoothingEnabled=true
 box(x+3,y+6,w-6,h-1,'#200e0bb3',11)
 c.drawImage(assets[503],...(short?[202,510,1132,356]:[18,159,1500,252]),x,y,w,h)
 c.restore()
}
// Alignment is measured from the kerchief and the resting hand on each
// individual cel. The hands overlap the back edge of the counter.
function counterScene(l,t,guest,order){
 const age=max(0,clock-shopSince),actor=traders[+guest],step=merchantCel(age,order,guest)
 c.save();c.imageSmoothingEnabled=true
 const bg=assets[spriteBook.tent]
 c.translate(l,t)
 const pad=max(0,l),extra=max(0,t)
 // Keep the rail continuous at every aspect ratio. Reveal more roof
 // and lower boards on a tall screen; let the back wall flare on wide ones.
 const top=max(0,87-extra),widthOfTent=W
 const band=(sy,sh,dy,dh)=>c.drawImage(bg,0,sy,1536,sh,-pad,dy,widthOfTent,dh)
 band(top,502-top,-extra,398+extra)
 band(502,158,398,202)
 band(660,84,600,76)
 band(744,280,676,224+extra)
 if(pad>0){
  rect(-pad,-extra,pad+63,H,grad(-pad,0,63,0,['#180c117f','#180c1100']))
  rect(1377,-extra,pad+63,H,grad(1377,0,1440+pad,0,['#180c1100','#180c117f']))
 }
 if(extra>0){
  rect(0,-extra,W,extra,grad(0,-extra,0,0,['#200e16ae','#200e1600']))
  rect(0,900,W,extra,grad(0,900,0,900+extra,['#220b0a00','#190903ba']))
 }
 const width=guest?533:520,h=width*340/512
 const x=720-width/2,y=411-h*(guest?326:322)/340
 // Light pools belong to the lanterns; a single broad cast shadow sits
 // beneath the wrists and behind the trays.
 const p=reduceIdle.matches?0:floor(age*9)/9
 for(const [i,u] of [372,1066].map(k=>720+(k-720)*W/1440).entries()){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.51+.04*sin(4.7*p+i)+.08*sin(2.9*p-i)
  glow(u,(248-top)*(398+extra)/(502-top)-extra,111,'#ffaf413f')
  c.translate(u,411);c.scale(1,.22);glow(0,0,165,'#ff9a393a');c.restore()
 }
 oval(720,407,guest?203:239,16,'#36100a74');oval(720,411,guest?184:216,10,'#29100bbb')
 counterFigure(actor.sheet,step,round(x),round(y),width,h)
 c.restore()
}
function counterMat(x,y,w,d){
 c.save()
 box(x+9,y+134,w-18,34,'#2e0d0996',9)
 c.imageSmoothingEnabled=true
 c.drawImage(assets[501],0,d?640:191,1536,259,x,y,w,166)
 c.restore()
}
function counterSlot(x,y,d,a,focus,hot,sold){
 const short=P.gold<a.price
 c.save()
 // The clubs lie diagonally. Contacts sit on the velvet, clear of the
 // raised oak rail. Empty places stay empty until stock refreshes.
 const cy=y-2
 if(sold){
  c.save();c.translate(x,cy+7);c.rotate(-.113)
  ledgerFrame(-64,-21,128,42,false,true)
  ledgerText('SOLD',0,-1,20,'#8d2b1f','center',1);c.restore()
 }else{
  if(hot||focus)glow(x,cy,105,focus?'#ffe690ad':'#fff2b246')
  const lift=reduceIdle.matches?0:focus?5:hot?3:0
  if(!d){
   oval(x,cy+44,63,9,'#190d16bd')
   oval(x,cy+43,50,9,'#26110e')
   oval(x,cy+42,47,8,grad(x-47,0,x+47,0,['#9c5123','#f8c05a','#ffec9e','#985623','#ffba43']))
   oval(x,cy+40,42,7,'#3c1e16')
   itemArt(a.pic,x,cy-3-lift,93)
  }else{
   // Supersample slender shafts. Rotating a 1x tile leaves big gaps on
   // retina screens, especially on the driver heads.
   const k=tile(a.pic),size=202,sw=round(size*k.width/max(k.width,k.height)),sh=round(size*k.height/max(k.width,k.height))
   const sprite=pixelTile(a.pic,sw*2,sh*2)
   c.translate(x+clamp((1085-(x-(W-1440)/2))*.054,-11,11),cy-5-lift)
   const angle=clamp(1.026-Math.atan2(sw*.64,sh),.34,.88)
   c.rotate(angle)
   c.imageSmoothingEnabled=true
   c.shadowColor='#190b0cdb';c.shadowBlur=4;c.shadowOffsetY=5+lift
   c.drawImage(sprite,-sw/2,-sh/2,sw,sh)
  }
 }
 c.restore()
 c.save()
 const y0=y+115
 if(focus||hot){
  const rim=focus?'#fff7bc':'#f8d778'
  box(x-98,y0-5,196,82,'#642c15',9);box(x-96,y0-3,192,78,rim,8)
  poly([x-14,y0-4,x,y0-17,x+14,y0-4],rim)
 }
 ledgerFrame(x-91,y0,182,68,focus||hot,true)
 for(const sign of [-1,1])dia(x+sign*75,y0+45,4,sold?'#78523d':short?'#ab4926':'#95612e')
 ledgerText(a.name,x,y0+19,18,sold?'#74523b':oakInk,'center',1,700,163)
 if(sold)ledgerText(owned(a,d)?'In your bag':'Traded in',x,y0+45,16,'#674633')
 else{
  const v=String(a.price),u=x-((v.length*11+25)/2)
  icon('coin',u+10,y0+45,23)
  ledgerText(v,u+27,y0+45,19,short?'#a52a19':'#1d5845','left',0,900)
 }
 c.restore()
}
function counterNote(note,x,y,w,sz=18,col=oakInk,align='left',rows=2){
 let lines=ballTextLines(note,w,sz)
 while(lines.length>rows&&sz>13)lines=ballTextLines(note,w,--sz)
 lines.forEach((s,j)=>ledgerText(s,x,y+(j-(lines.length-1)/2)*(sz+3),sz,col,align,0,700,w))
}
function counterGear(a,x,y){
 const prior=currentClub(a.kind),diff=compareGear(a)
 for(const [j,g] of [prior,a].entries()){
  const offset=x+432*j,hue=j?'#90efcf':'#ffd188',left=offset+142
  const stats=clubBaseline(g)
  const square=tile(g.pic).width>=tile(g.pic).height*.91
  c.save()
  glow(offset+79,y+88,79,j?'#ffc15d59':'#ffe1a430')
  c.shadowColor='#16080adb';c.shadowBlur=4;c.shadowOffsetY=4
  itemArt(g.pic,offset+78,y+87,square?114:129)
  c.restore()
  fieldText((j?'On offer':'Equipped')+'    ·    '+rarities[g.tier]+' '+clubs[g.kind],left,y+28,15,276,hue,'left',800)
  brassType(g.name,left,y+52,22,276,'#fff2c8','left')
  counterNote(clubTrait(g)||'Standard shot.',left,y+87,278,16,'#ffe9c4','left',2)
  for(const [k,key] of ['Distance','Spread'].entries()){
   const u=left+k*149,v=y+140
   const delta=k?diff.spread:diff.range
   const better=k?delta[0]==='−':delta[0]==='+'
   const value=(k?'±':'')+spreadYards(k?stats.radius:stats.reach)+' yd'
   fieldText(key,u,y+122,13,118,'#ecc181','left',700)
   fieldText(value,u,v,17,82,'#fff7d9','left',800)
   if(j&&delta!=='0'){
    c.save();c.font='800 17px "Trebuchet MS",Arial,sans-serif'
    const dx=min(82,c.measureText(value).width)+6
    fieldText('('+delta+')',u+dx,v,15,135-dx,better?'#8cf3ba':'#ffae8a','left',800)
    c.restore()
   }
  }
  if(j===0)timberRule(offset+431,y+22,129)
 }
}
function timberRule(x,y,h){
 ln(x,y,x,y+h,'#d5934e9e',1.6)
 for(const v of [y,y+h])dia(x,v,3.8,'#fbc066')
}
function counterBall(a,x,y){
 const m=x+188
 oval(x+101,y+149,61,9,'#28100986')
 itemArt(a.pic,x+101,y+84,126)
 fieldText(rarities[a.tier]+' ball',m,y+30,16,350,'#94ead2','left')
 brassType(a.name,m,y+57,26,585,'#fff2c8','left')
 counterNote(a.note,m,y+94,631,19,'#fff3d7')
 fieldText(maxBallHits+' hits    ·    Putts are free',m,y+137,16,500,'#facc83','left')
}
function counterSlip(l,t,idx,active,order){
 const d=floor(idx/3),j=idx%3,a=counterPiece(d,j),sold=soldOffer(d,j)||owned(a,d),x=l+56,y=t+695
 const paid=sold&&order?.item===a&&clock-order.at<2.5
 const full=(d?P.racks[a.kind]:P.balls.slice(1)).length>=3
 const rx=x+892,rw=393,mid=rx+rw/2
 oakPlaque(x,y,1328,176)
 timberRule(x+876,y+22,129)
 if(sold){
  const age=paid?(clock-order.at)*(quickPlay()?1.4:1):10
  const seal=age<.22&&!reduceIdle.matches?1+.25*(1-easeBetween(age,0,.22)):1
  itemArt(a.pic,x+106,y+87,d?140:124)
  brassType(a.name,x+206,y+40,25,459,'#fff2d3','left')
  // Another purchase at a full counter can exchange a ball from this
  // same visit. Its empty space stays sold, but it has left the bag.
  const held=owned(a,d),equipped=d?currentClub(a.kind)===a:activeBallId()===a.id
  const owner=heroId(),liked=crestOf(a)===fondOf[owner],prized=a.tier===3
  if(paid){
   const line=prized?voices[owner][3]:liked?voices[owner][0]:'Ready for the next tee.'
   portraitAnswer(owner,x+228,y+88,55,prized?'rare':liked?'joy':'glad',age)
   fieldText(line,x+269,y+88,18,386,'#aef1d6','left')
  }else fieldText(!held?'Traded for another item this visit.':equipped?'Equipped for the next hole.':'Stowed in your golf bag.',x+206,y+88,18,440,'#abefd5','left')
  fieldText((d?clubs[a.kind]:'Ball')+'   ·   '+a.price+' gold paid',x+206,y+136,17,462,'#ffd68a','left')
  c.save();c.translate(x+746,y+85);c.rotate(-.14);c.scale(seal,seal)
  c.lineWidth=2;c.strokeStyle='#fec676'
  for(const s of [56,49]){c.beginPath();c.arc(0,0,s,0,TAU);c.stroke()}
  for(const s of [-27,27])dia(0,s,6,'#ffce89')
  brassType('SOLD',0,0,22,88,'#ffcd7c')
  c.restore()
  brassType(held?'In your bag':'Traded in',mid,y+40,23,335,'#abf1ce')
  if(active)btn(rx+34,y+63,rw-68,52,'Golf bag',bagOpen,false,19,'B')
  fieldText('New stock after the next hole.',mid,y+140,16,350,'#ffe8be')
  return
 }
 if(d)counterGear(a,x+8,y+1)
 else counterBall(a,x+2,y+1)
 const gap=a.price-P.gold
 if(active)compareCrestButton(a,rx,y+39,rw)
 if(gap>0){
  ledgerFrame(rx+16,y+68,rw-32,51,false,true)
  ledgerText('Need '+gap+' more gold',mid,y+92,19,'#912e17','center',1)
 }else if(active){
  btn(rx+16,y+68,rw-32,51,(full?'Replace':'Buy & equip')+'   ·   '+a.price+' gold',()=>{
   // A fast pointer and a second click cannot buy a different piece.
   if(screen!=='reward'||P.marketTab!==1||trade||counterState().i!==idx)return
   if(shelf<0)browseStock()
   if(d===shelf&&selection===j&&counterPiece(d,j)===a)buyStock(a)
  },true,20)
 }
 const msg=gap>0?'Your purse holds '+P.gold+' gold.':full?'Bag full   ·   Choose what to trade':shelf<0?'Select an item to hold it here.':'Arrow keys to browse   ·   Enter to buy'
 fieldText(padUsing&&gap<=0?'Point and press A to choose.':msg,mid,y+142,15,rw,'#ffe3af')
}
function merchantTable(active){
 const l=round((W-1440)/2),t=round((H-900)/2),guest=!!P.sale.fox
 const merchant=traders[+guest],order=counterOrder(),view=counterState()
 const live=active&&!trade
 if(shelf>=0)view.i=3*shelf+selection
 counterScene(l,t,guest,order)
 merchantQuote(l,t,merchant,order,guest)
 c.save()
 // Keep all of the counter controls in screen coordinates for pointer,
 // touch, keyboard and gamepad. Passive redraws create no hit targets.
 const oldPaper=onPaper;onPaper=false
 enamel(l+29,t+24,152,55,'amber',true)
 icon('coin',l+62,t+51,31);brassType(P.gold,l+121,t+52,23,82,'#ffecab')
 if(live){
  btn(l+195,t+24,152,55,'Golf bag',bagOpen,false,18,'B')
  btn(l+971,t+24,203,55,guest?'Workshop  −5g':'Card workshop',workshop,guest,18,'U')
  btn(l+1186,t+24,154,55,'Hole map',scoutTee,false,18,'Next hole map  ·  M')
  ico('close',l+1356,t+24,leaveStall,'Back to the Glade',54)
 }
 counterMat(l+24,t+418,662,0)
 counterMat(l+754,t+418,662,1)
 const stock=displays().flat()
 let hovering=-1
 for(const [i,[d,j]] of stock.entries()){
  const u=l+147+730*d+208*j,v=t+486
  if(live&&zone(u-101,v-77,202,268,()=>openShelf(d,j))){
   hovering=i
   if(shelf<0)view.i=i
  }
 }
 for(const [i,[d,j]] of stock.entries()){
  const u=l+147+730*d+208*j,v=t+486,a=counterPiece(d,j)
  counterSlot(u,v,d,a,i===view.i,hovering===i,soldOffer(d,j)||owned(a,d))
 }
 counterSlip(l,t,view.i,live,order)
 onPaper=oldPaper
 c.restore()
 if(trade&&active)swapPanel(W/2,H/2-395)
}

