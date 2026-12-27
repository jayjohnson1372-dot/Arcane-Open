let shopMessage='',receiptTime=0
// One sale lasts from the scorecard to the next tee. The saved sale also
// owns both once-per-visit services, independent of walking in or out.
function openStock(){
 if(P.sale){stockForStop();return}
 P.visit=null;shopMessage=''
 P.sale={bounties:finalStop()?[]:dealBets(),wagerBook:2,wagerKey:wagerBagKey(),stakes:dealStakes(),fountainUsed:false}
 stockForStop();arriveMarket(true)
}
// Legacy saves could still be waiting for five cards at a Glade desk.
// Keep up to three valid offers and never repeat a prior purchase or pick.
function restoreGladeOffer(){
 const sale=P.sale
 if(P.offer?.done||P.departing){
  P.offer??={done:true,pick:null}
  return
 }
 const pending=P.treeOffer||[],pick=sale?.marshalPick??sale?.treePick
 if(pending.length)P.gold+=15
 P.treeOffer=null
 P.offer=pick==null?scoreOffer(sale?.marshalOffer||pending):{done:true,pick}
 if(sale){delete sale.marshalPick;delete sale.marshalOffer;delete sale.treePick;delete sale.treeUsed}
 if(!P.offer.done){screen='tally';scoreTime=clock}
}
// Roll a tier first, then a model. A larger set of Common designs
// should not make the higher tiers rarer. Skip tiers with no eligible gear.
const offerWeights=[50,30,15,5]
function stockPick(items){
 const byTier=offerWeights.map(()=>[])
 for(const a of items)byTier[a.tier].push(a)
 const total=byTier.reduce((n,rows,t)=>n+(rows.length?offerWeights[t]:0),0)
 let roll=nextRand()*total
 for(let t=0;t<byTier.length;t++){
  const rows=byTier[t]
  if(!rows.length)continue
  roll-=offerWeights[t]
  if(roll<0)return rows[floor(nextRand()*rows.length)].id
 }
 throw Error('Empty Pro Shop pool')
}
function fillOffer(d,j){
 const stock=P.sale.stock[d]
 const pool=d?shopRacks[j]:ballBook
 stock[j]=stockPick(pool.filter(a=>a.id&&!stock.includes(a.id)&&!owned(a,d)))
}
function stockForStop(){
 const sale=P.sale
 if(!sale)return
 tradeDay()
 planTree()
 refreshBets()
 if(sale.caseVersion===2){
  sale.sold??=[[],[]]
  return
 }
 const old=sale.stock,balls=[],clubs=[]
 // Keep valid unsold offers from an older stop, including its one club.
 for(const id of old?.[0]||[]){
  if(id>0&&id<ballBook.length&&!P.balls.includes(id)&&!balls.includes(id)&&balls.length<3)balls.push(id)
 }
 for(const id of old?.[1]||[]){
  const a=clubBook[id]
  if(a&&shopRacks[a.kind].includes(a)&&!owned(a,1)&&!sale.sold?.[1]?.includes(id))clubs[a.kind]=id
 }
 sale.stock=[balls,clubs]
 const seed=S.seed
 for(let d=0;d<2;d++)for(let j=0;j<3;j++)if(sale.stock[d][j]==null)fillOffer(d,j)
 if(old)S.seed=seed
 sale.sold=[[],[]]
 sale.caseVersion=2
}
function soldOffer(d,j){return P.sale.sold[d].includes(P.sale.stock[d][j])}
function completeContract(d){
 if(P.contract==null)return
 const id=P.contract,k=contractAt(id)
 if(P.wager?.hole!=null&&P.wager.hole!==layoutIndex()){
  P.gold+=P.wager.stake;P.bountyResult=k[0]+'   •   Stake returned'
  P.contract=P.wager=null;return
 }
 const won=P.holed&&k[4](d,P.roundStats)
 const total=betTotal(id)
 if(won)P.gold+=total
 P.bountyResult=k[0]+(won?'   •   Won '+total+' gold':'   •   Lost '+wagerStake(id)+' gold')
 P.contract=null;P.wager=null
}
function shopNote(t){shopMessage=t;receiptTime=clock+2.5}
function checkout(price,fn,msg){
 if(P.gold<price){shopNote('You need '+(price-P.gold)+' more gold.');tone(155);return}
 P.gold-=price;till(price);fn();shopNote(msg);chord([645,810,965]);checkpoint()
}
function itemArt(pic,x,y,size){
 if(['driver','iron','wedge','ball','deck','flag'].includes(pic)){icon(pic,x,y,size*.84);return}
 let im=tile(pic),s=size/max(im.width,im.height)
 let w=round(im.width*s),h=round(im.height*s)
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(pic.startsWith('mix-')?im:pixelTile(pic,w,h),round(x-w/2),round(y-h/2),w,h)
 c.restore()
}
let shelf=-1,selection=0,trade=null,shopSince=0
// Score money changes hands only at the desk. Earned shot and equipment
// bonuses post on the scorecard, including for older unclaimed saves.
function creditHoleBonus(g){
 if(g.bonusPaid||g.paid)return
 g.gold+=g.gearBonus||0
 g.bonusPaid=true
}
function marshalTotal(){return P.gain}
function payMarshal(){
 if(P.paid)return
 P.paid=true;P.gold+=marshalTotal()
 if(marshalTotal()>0){cueBell('purse');chord([558,694,831,1116])}
}
function shop(){
 if(!P.sale)openStock();stockForStop()
 if(P.marketTab<0){marketWalk();return}
 if(P.marketTab==0)marshal()
 else if(P.marketTab==1)merchantTable(true)
 else if(P.marketTab===4)campPanel()
 else if(P.marketTab===5)treeStation()
 else if(P.marketTab===3)fountainShop()
 else tavern()
}
function notice(x,y,defaultText=''){
 let s=clock<receiptTime&&shopMessage
 txt(s||defaultText,x,y,17,s?aqua:fog)
}
function counter(title){
 let m=W/2,x=m-534,y=H/2-377
 scrollPanel(x,y,1068,754,title,527)
 icon('coin',x+897,y+53,33);txt(P.gold,x+971,y+53,23,gold,'right')
 ico('close',x+991,y+30,leaveStall,'Back',45)
 rule(x+35,y+100,998)
 return {x,m,y}
}
// The inspector keeps the ledger. The draft is settled on the previous
// scorecard, so coming back to this desk can never award a second card.
function marshal(){
 const {x,m,y}=counter('Course marshal'),id=P.offer?.pick
 const who=x+240
 drawMarshal(who,y+422,290,max(0,clock-shopSince),true)
 ledgerFrame(who-179,y+417,358,55,false,false,1)
 brassType(P.holed?result(P.strokes-par):'Stroke limit',who,y+444,26,316)
 ledgerText(strokeCount(P.strokes)+'   •   Paid '+marshalTotal()+' gold',who,y+506,21,bookTeal)
 ledgerText('Round score   '+signed(P.score),who,y+545,19,bookInk)
 paperHeading(course[0],x+475,y+150,32,503)
 rule(x+475,y+184,524)
 if(id!=null&&spells[id]){
  cardDraw({id},x+471,y+202,240,335)
  paperHeading('Card chosen',x+748,y+265,25,255)
  ledgerText(spells[id][0],x+748,y+311,22,bookTeal,'left',0,700,252)
  ledgerText(P.deck.length+' cards in your deck',x+748,y+350,17,bookInk,'left')
 }else{
  icon('deck',x+595,y+335,113)
  paperHeading('Card skipped',x+748,y+292,25,255)
  ledgerText(P.deck.length+' cards in your deck',x+748,y+336,18,bookInk,'left')
 }
 btn(x+748,y+405,234,55,'View deck',()=>openMenu('deck'),false,18)
 ledgerText(P.bountyResult||shopTalk(0),m,y+582,18,bookTeal)
 rule(x+49,y+618,970)
 btn(x+63,y+645,264,58,'Scorecard',()=>openMenu('score'),false,19)
 btn(m-132,y+645,264,58,'Next hole map',scoutTee,false,19,'M')
 btn(x+741,y+645,264,58,'Back to the Glade',leaveStall,true,19)
}
// The fountain removes a specific copy, including duplicate cards.
const wishPrice=40,wishPageSize=8
let wishPage=0,wishPick=null,wishTime=-100
function resetWish(){wishPick=null;wishPage=0;wishTime=-100}
function wishPages(){return max(1,ceil(P.deck.length/wishPageSize))}
function browseWishes(step){
 const next=clamp(wishPage+step,0,wishPages()-1)
 if(next===wishPage)return
 wishPage=next;wishPick=null;shopMessage='';tone(387)
}
function selectWish(i){
 if(P.sale?.fountainUsed||!Number.isInteger(i)||!P.deck[i])return
 wishPick=wishPick?.i===i?null:{i,card:P.deck[i]}
 shopMessage='';tone(wishPick?613:389)
}
function castWish(which=wishPick){
 if(screen!=='reward'||P.marketTab!==3||!P.sale||P.sale.fountainUsed||!which||which!==wishPick)return
 const {i,card}=which
 if(!card||P.deck[i]!==card)return
 checkout(wishPrice,()=>{
  P.deck.splice(i,1)
  P.sale.fountainUsed=true;P.sale.fountainCard=card.id
  planTree()
  wishTime=clock;wishPick=null;wishPage=0
 },spells[card.id][0]+' left your deck.')
}
function wishKey(k){
 if(k==='escape'){
  if(wishPick)wishPick=null
  else leaveStall()
  return
 }
 if(P.sale.fountainUsed||!P.deck.length){
  if(k==='enter'||k===' ')leaveStall()
  return
 }
 if(['arrowleft','pageup','['].includes(k))browseWishes(-1)
 else if(['arrowright','pagedown',']'].includes(k))browseWishes(1)
 else if(/^[1-8]$/.test(k))selectWish(wishPage*wishPageSize+Number(k)-1)
 else if(k==='enter'&&wishPick)castWish()
}
function fountainShop(){
 const {x,m,y}=counter('Wishing Fountain')
 const used=P.sale.fountainUsed,n=P.deck.length
 const count=n+' card'+(n===1?'':'s')
 const preview=wishPick?.card
 if(used||!n){
  const cx=m+226,id=P.sale.fountainCard
  const dt=reduceIdle?.matches?10:clock-wishTime
  const left=m-244
  drawFountain(left,y+367,424,true)
  if(used&&dt<1.05&&dt>=0){
   const t=dt/1.05,width=142*(1-t*t)
   c.save();c.globalAlpha=1-t**3
   cardDraw({id},left-width/2,y+163+231*t*t-width*.68,width,width*1.375,false,false,-.2+1.4*t)
   c.restore()
  }
  if(used&&dt>.93&&dt<1.88){
   const f=(dt-.93)/.95
   c.save();c.globalAlpha=1-f*f
   for(let j=0;j<18;j++){
    const a=j*TAU/18
    star(left+cos(a)*f*179,y+397+(sin(a)*61-116)*f,2+j%5,j%3?'#fffbea':'#64fcff')
   }
   c.restore()
  }
  paperHeading(used?'Wish granted':'Your deck is empty',cx,y+230,32,448,'center',bookTeal)
  if(used){
   paperHeading(spells[id][0],cx,y+305,26,427,'center',bookRed)
   ledgerText('Removed for this run   •   ' + wishPrice + ' gold spent',cx,y+349,18,bookInk)
  }else ledgerText('New cards are offered after each hole.',cx,y+322,18,bookInk)
  rule(cx-187,y+395,374)
  ledgerText(count+' in your deck',cx,y+445,20,bookTeal)
  ledgerText(used?'The fountain refills after your next hole.':'One wish per Glade visit.',cx,y+489,18,'#654027')
  rule(x+31,y+643,1006)
  btn(x+38,y+668,221,54,'View deck',()=>openMenu('deck'),false,19)
  btn(x+701,y+665,329,58,'Back to the Glade',leaveStall,true,20,'Enter')
  return
 }
 const first=wishPage*wishPageSize,pages=wishPages(),cx=x+847
 const cards=P.deck.slice(first,first+wishPageSize)
 ledgerText('Remove one card for the rest of this run. One wish per Glade visit.',m,y+134,19,bookInk,'center',0,700,919)
 let look=null
 for(const [j,card] of cards.entries()){
  const u=x+48+(j%4)*157,v=y+179+floor(j/4)*222,w=139,h=191
  const i=first+j,active=i===wishPick?.i
  const hot=zone(u-4,v-5,w+8,h+13,()=>selectWish(i))
  if(hot)look=card
  const top=v-(hot||active?4:0)
  if(active){
   box(u-6,top-6,w+12,h+12,'#0f5243',10);brush(2,'#ffffe1')
  }else if(hot)box(u-4,top-4,w+8,h+8,'#fff9bc',8)
  cardDraw(card,u,top,w,h)
  const tag=u+w-13
  box(tag-13,top+h-12,26,26,active?'#0b765e':'#593116',4);brush(1.4,'#ffe6a1')
  brassType(j+1,tag,top+h+1,15,19)
  if(active)activeMark(u+w/2,top-5)
 }
 rect(x+675,y+166,1,449,'#9a562676')
 if(preview||look){
  const card=preview||look
  cardDraw(card,cx-115,y+181,230,316)
  paperHeading(spells[card.id][0],cx,y+538,23,314,'center',bookRed)
  const copies=P.deck.filter(a=>a.id===card.id).length
  ledgerText(copies===1?'Only copy in deck':copies+' copies in deck',cx,y+574,16,bookTeal)
  if(preview)ledgerText(card.charm?'Also removes '+treeCharms[card.charm].title+'.':'Remove one copy?',cx,y+602,17,card.charm?bookRed:bookInk)
 }else{
  drawFountain(cx,y+333,286,true)
  paperHeading('Make a wish',cx,y+485,28,304,'center',bookTeal)
  ledgerText('Choose a card from your deck.',cx,y+532,17,bookInk)
  ledgerText('Confirm to spend ' + wishPrice + ' gold.',cx,y+563,17,bookInk)
 }
 rule(x+31,y+636,1006)
 if(wishPage>0)ico('left',x+45,y+667,()=>browseWishes(-1),'Previous cards',48)
 if(wishPage+1<pages)ico('right',x+263,y+667,()=>browseWishes(1),'More cards',48)
 ledgerText(count+'   •   '+(wishPage+1)+' / '+pages,x+177,y+691,17,bookTeal,'center',0,700,164)
 const cancel=wishPick?()=>{wishPick=null;shopMessage=''}:leaveStall
 btn(x+343,y+663,287,54,preview?'Cancel selection':'Back to the Glade',cancel,false,18,'Esc')
 if(P.gold<wishPrice){
  ledgerText('You need '+(wishPrice-P.gold)+' more gold.',cx,y+686,18,bookRed)
 }else if(preview){
  const confirmed=wishPick
  btn(cx-156,y+658,312,60,'Remove   •   ' + wishPrice + ' gold',()=>castWish(confirmed),true,21,'Confirm removal   •   Enter')
 }else{
  ledgerText('Choose a card to remove',cx,y+678,17,bookTeal)
  ledgerText('Click or use 1–8',cx,y+704,16,'#654027')
 }
}


const patrons=[['Old Bram','green'],['Rory Redbeard','red'],['Hugh the Bold','blue']]
// Fill the short gaps between the original NPC cels. Blend once in
// premultiplied alpha so solid counters and roof edges stay opaque.
const transitionsByActor=new Map()
function sequence(prefix,position,count,paint,loop=false){
 const at=loop?position%count:clamp(position,0,count-1)
 const i=floor(at),name=prefix+i,part=easeBetween(at-i,.5,1)
 if(!part||reduceIdle?.matches){paint(name);return}
 const a=tile(name),b=tile(prefix+((i+1)%count)),key='mix-'+prefix
 const mixed=make(a.width,a.height,()=>{
  c.globalAlpha=1-part;c.drawImage(a,0,0)
  c.globalCompositeOperation='lighter';c.globalAlpha=part;c.drawImage(b,0,0,a.width,a.height)
 },transitionsByActor.get(prefix))
 transitionsByActor.set(prefix,mixed)
 tileCache[key]=mixed
 paint(key)
}
// The same three dwarves who make the offers outside the cart
// appear on their own wager slips.
// Frame the close view with the oak staves and lamps of the cart.
// The setting is printed once. Only the sprite at its centre changes.
const aleFrame={width:.99,sole:.195}
let aleStage=null
function tavernPanel(){
 return make(552,552,()=>{
  c.scale(2,2);c.translate(138,138)
  ring(0,0,134,134,'#592312',grad(-100,-120,70,120,['#ffdf8c','#9c461f','#773116','#f6b755']),3)
  ring(0,0,130,130,'#ffcf77','#662b17',1.8)
  for(let j=0;j<12;j++){
   const x=128*cos(j*PI/6),y=128*sin(j*PI/6)
   ring(x,y,3.5,3.5,'#471a10','#d4822a',1.2);oval(x-.7,y-1,1.75,1.3,'#ffdf8b')
  }
  c.save()
  ring(0,0,122,122,'#371611',grad(0,-122,0,53,['#32151a','#753116','#ce712c']),3);c.clip()
  const sample=rng(98587)
  for(let i=-4;i<=4;i++){
   const x=i*31-15
   ln(x,-122,x,43,'#3711179b',2)
   ln(x+2,-122,x+2,43,'#ee9c434f',1)
   for(let n=0;n<13;n++){
    const a=x+4+24*sample(),b=50-173*sample()
    ln(a,b,a+1,b-24*sample(),n%3?'#30121537':'#ffcb6244',.9)
   }
  }
  for(const side of [-1,1]){
   const u=side*64
   ln(side*134,-12,side*29,-122,'#42170f',18)
   ln(side*134,-13,side*29,-123,'#8e4017',13)
   ln(side*134,-21,side*29,-131,'#d6762b',2)
   glow(u,-77,45,'#ffba469a')
   ln(u,-111,u,-88,'#241219',3)
   poly([u-10,-86,u,-92,u+10,-86,u+7,-69,u,-64,u-7,-69],'#391310')
   poly([u-6,-84,u+6,-84,u+4,-71,u-4,-71],'#ffb331')
   oval(u,-77,2.7,5,'#fffcbb')
   ln(u-8,-86,u+8,-86,'#bb681e',2);ln(u-6,-69,u+6,-69,'#ed922b',2)
  }
  glow(0,6,127,'#ffcf6daf')
  rect(-124,35,248,90,grad(0,35,0,123,['#b76622','#f8b156','#80300d','#522314']))
  for(let i=-5;i<=5;i++)ln(i*25,35,i*42,82,'#67270f9c',1.6)
  ln(-123,78,123,78,'#461711',5);ln(-123,75,123,75,'#f4bf6a',2)
  for(let j=0;j<40;j++){
   const a=sample()*212-121,b=sample()*36+82
   ln(a,b,a+28*sample(),b-.6,'#f3b36049',1)
  }
  c.restore()
  ring(0,0,122,122,'#eb9c44',null,1.6)
 })
}
function tavernScene(x,y,w){
 const t=reduceIdle.matches?0:max(0,clock-(bazaar?.since??shopSince))
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(aleStage??=tavernPanel(),x-.621*w,y-.621*w,w*1.242,w*1.242)
 tavernBrawl(x,y+w*aleFrame.sole,w*aleFrame.width,t)
 c.restore()
}
function tavern(){
 const {x,m,y}=counter('Tavern wagers'),ids=P.sale.bounties
 if(finalStop()){
  tavernScene(m,y+304,266)
  txt('“Last round’s on us.”',m,y+499,28,gold,'center',1)
  txt('No wagers left. You’ve played the final hole.',m,y+557,20,cream)
  btn(m-146,y+647,292,58,'Back to the glade',leaveStall,true,19)
  return
 }
 const locked=P.contract!=null
 tavernScene(x+197,y+284,227)
 txt('The Roaming Tap',x+197,y+445,26,gold,'center',1)
 if(locked){
  wagerSlip(x+42,y+473,310,true,false)
 }else{
  tray(x+42,y+477,310,111,false,false)
  txt('Hole '+holeLabel(layoutIndex(nextTee()))+' wagers',x+197,y+510,22,gold,'center',1)
  txt('Each dwarf sets the stake.',x+197,y+542,17,cream)
  ledgerText(shopTalk(2),x+197,y+567,16,bookInk,'center',0,700,288)
 }
 ids.forEach((id,i)=>{
  let [name,note,odds,quip]=contractAt(id),u=x+385,v=y+120+169*i,active=id===P.contract
  tray(u,v,649,156,false,active)
  let pic=assets[spriteBook.scuffle]
  c.save();c.beginPath();c.arc(u+49,v+47,29,0,TAU);c.fillStyle='#b46e2e';c.fill()
  c.beginPath();c.arc(u+49,v+47,26,0,TAU);c.clip()
  c.imageSmoothingEnabled=true;c.drawImage(pic,[190,54,338][i],[4,20,22][i],127,127,u+20,v+18,58,58)
  c.restore()
  txt(patrons[i][0],u+91,v+32,20,gold,'left',1)
  txt('“'+quip+'”',u+91,v+61,16,cream,'left',0,500)
  c.save();c.font='600 16px "Trebuchet MS",Arial,sans-serif'
  const lines=keyLines(note,419);c.restore()
  txt(name,u+24,v+(lines.length>1?90:99),20,aqua,'left',1)
  for(const [j,line] of lines.entries())ledgerText(line,u+24,v+(lines.length>1?115+20*j:128),16,printedColor(fog),'left',0,600,424)
  let mid=u+544,stake=wagerStake(id)
  txt(active&&P.wager.legacy?'Original terms':betLabels[odds]+'   '+odds+':1',mid,v+31,20,gold,'center',1)
  if(locked)txt(active?'Bet placed':'Closed',mid,v+75,18,active?aqua:fog)
  else if(P.gold>=stake)btn(mid-88,v+49,176,49,'Bet '+stake+' gold',()=>acceptWager(id,i),true,17)
  else{
   txt(stake+' gold',mid,v+65,18,cream)
   txt('Need '+(stake-P.gold)+' more',mid,v+90,15,gold)
  }
  if(!locked||active)txt('Returns '+betTotal(id)+'g',mid,v+124,16,cream)
 })
 notice(m,y+641,locked?'Finish the next hole to settle your wager.':'Returns include your stake. A missed bet costs only the stake.')
 rule(x+33,y+663,1000)
 btn(x+46,y+678,240,51,'Next hole map',scoutTee,false,18,'M')
 btn(m-146,y+678,292,51,'Back to the glade',leaveStall,true,19)
}
// Compare the two clubs in isolation. Previous-hole effects, the next
// wind, conditional lies, cards and Focus are deliberately excluded.
function clubBaseline(a){
 const f=a.fx.gear&&!a.fx.when?a.fx:plainTraits
 return {reach:a.carry*(1+(f.p||0)),radius:max(0,a.spread*(1+(f.s||0)))}
}
function compareGear(a){
 const base=clubBook[P.selected[a.kind]],from=clubBaseline(base),to=clubBaseline(a)
 const change=(x,b)=>{const d=(round(x*10)-round(b*10))/10;return (d>0?'+':d<0?'−':'')+abs(d)}
 const range=change(to.reach,from.reach),spread=change(to.radius,from.radius)
 const terms=[range!=='0'?range+' yd distance':'',spread!=='0'?spread+' yd spread':''].filter(Boolean)
 return {name:base.name,range,spread,...to,summary:terms.length?'vs '+base.name+'    '+terms.join('    '):'Same starting stats as '+base.name}
}
function shelfItems(d=shelf){
 stockForStop()
 return P.sale.stock[d].map(id=>(d?clubBook:ballBook)[id])
}
function owned(item,d=shelf){return d?P.racks[item.kind].includes(item.id):P.balls.includes(item.id)}
function holder(a){return !shelf?P.balls.slice(1):P.racks[a.kind]}
function buyStock(a,index=-1){
 if(!a||!P.sale||shelf<0||shelf>1||!shelfItems().includes(a)||owned(a))return
 const j=P.sale.stock[shelf].indexOf(a.id)
 if(j<0||soldOffer(shelf,j))return
 if(P.gold<a.price){shopNote('You need '+(a.price-P.gold)+' more gold.');return}
 const slots=holder(a)
 if(slots.length>=3&&index<0){trade=a;return}
 if(!Number.isInteger(index)||index< -1||index>=slots.length||index>=0&&trade!==a)return
 checkout(a.price,()=>{
  const returned=slots[index]??-1
  if(!shelf){
   const slot=index<0?P.balls.length:index+1
   if(returned>=0)delete P.ballHits[returned]
   P.balls[slot]=a.id;P.ballHits[a.id]=maxBallHits;P.slot=slot
  }else{
   if(index>=0)slots[index]=a.id
   else slots.push(a.id)
   P.selected[a.kind]=a.id
  }
  wrapPurchase(a)
  P.sale.sold[shelf].push(a.id)
  trade=null
 },a.name+(shelf?' equipped.':' equipped   •   3 hits left'))
}
function swapPanel(m,y){
 buttons=[];rect(0,0,W,H,'#090c20db')
 let q=trade,slots=holder(q)
 scrollPanel(m-406,y+179,812,405,'Trade equipment')
 txt('Replace a '+(shelf?'club':'ball')+'?',m,y+264,21,cream,'center',1)
 txt('Choose one to give up for '+q.name+' and pay '+q.price+' gold.',m,y+296,17,fog)
 slots.forEach((id,i)=>{
 let u=m-240+240*i,it=shelf?clubBook[id]:ballInfo(id)
 btn(u-109,y+321,218,141,'',()=>buyStock(q,i),false)
 itemArt(it.pic,u,y+(shelf?376:364),shelf?87:66)
 cardPrint(it.name,u,y+(shelf?431:410),18,196,'#ffefc1',0)
 if(!shelf)cardPrint(hitsLeft(id)+' / 3 hits left',u,y+435,16,186,'#fff9d4',0)
 })
 btn(m-122,y+492,244,54,'Keep my gear',()=>trade=null,false,18)
 }

