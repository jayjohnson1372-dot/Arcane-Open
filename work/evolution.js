// Every print has a stable, run-local identity. A card in a hand or pile is
// a snapshot of its own print, even when another copy has been illuminated.
const ranks=['','I','II','III','IV']
function newPrint(p,id,copy=null){
 const c={id,serial:p.nextPrint||1}
 p.nextPrint=c.serial+1
 if(copy?.id===id&&copy.level>1){
  c.level=copy.level
  if(c.level===4)c.branch=copy.branch===1?1:0
 }
 return c
}
function bindPrints(p,repair=false){
 const serial=c=>Number.isSafeInteger(c.serial)&&c.serial>0&&c.serial<1e8
 const copies=new Map(),used=new Set()
 let dawnCount=0
 p.nextPrint=Math.max(1,Number.isSafeInteger(p.nextPrint)&&p.nextPrint<1e8?p.nextPrint:1)
 for(const a of p.deck)if(serial(a))p.nextPrint=max(p.nextPrint,a.serial+1)
 for(const a of p.deck){
  if(!serial(a)||used.has(a.serial))a.serial=p.nextPrint++
  used.add(a.serial)
  if(![2,3,4].includes(a.level))delete a.level
  if(a.level===4)a.branch=Number(a.branch===1)
  else delete a.branch
  if(a.charm&&(!Object.hasOwn(treeCharms,a.charm)||!playablePrint(a.id)||a.charm==='dawn'&&++dawnCount>teeCharmLimit))delete a.charm
  copies.set(a.serial,a)
 }
 if(!repair)return
 const seen=new Set()
 for(const k of ['hand','draw','discard','spent','exile'])for(const a of p[k]||[]){
  if(!playablePrint(a.id))continue
  let print=copies.get(a.serial)
  if(!serial(a))print=p.deck.find(t=>t.id===a.id&&!seen.has(t.serial))
  if(!print||print.id!==a.id||seen.has(print.serial))continue
  seen.add(print.serial)
  if(!print.charm)delete a.charm
  Object.assign(a,print)
 }
}
function printId(a){return [a.id,a.level||1,a.branch||0].join('.')+(a.charm?'.'+a.charm:'')}
const artsOfInk=[
 // Level II, III and two mutually exclusive final paths. These are the
 // total additions to the base print. Never multiply a previously buffed stat.
 [[1,8,12,49,52,55,56,58,59,60,64,85,90,104,119,125,127,130,136,140],
  {range:4},{range:8},['Flare',{range:19,wide:5}],['Sunrise',{range:10,aim:5}]],
 [[2,4,10,32,53,84,101,115,117,120,129,134],
  {aim:4},{aim:8},['Hawkeye',{aim:15}],['Dewveil',{aim:9,ring:2}]],
 [[3,26,72,88,103,105,106,128,141],
  {aim:3},{aim:6},['Constellation',{aim:8,range:7}],['Compass',{aim:10,tree:1}]],
 [[6,54,62,63,66,121,132],
  {aim:4},{aim:6,range:3},['Boughbreaker',{tree:1,range:10}],['Pathfinder',{aim:11,range:5}]],
 [[7,14,16,17,50,68,69,70,71,86,123,131,133,137],
  {aim:3},{aim:7},['Springtide',{hop:1,aim:8}],['Reedstep',{aim:10,ring:2}]],
 [[24,28,29,91,95,138],
  {aim:4},{aim:7},['Greenheart',{aim:10,tree:1}],['Wayfarer',{aim:8,range:8}]],
 [[5,9,18,19,35,51,97,99,109,113,139],
  {aim:3},{aim:6},['Lorekeeper',{aim:6,draw:1}],['Wisdom',{aim:9,ring:2}]],
 [[13,110,112,135],{gold:3},{gold:6},['Prosperity',{gold:12}],['Fortune',{gold:7,aim:7}]],
 [[25,114,124],{warm:3},{warm:5},['Kindle',{warm:9}],['Beacon',{warm:6,aim:6}]]
]
const inksById=[]
for(const row of artsOfInk)for(const id of row[0])inksById[id]=row
function gilding(a){
 const t=inksById[a.id]
 if(!t||!a.level||a.level===1)return null
 return a.level===4?t[3+(a.branch||0)][1]:t[a.level-1]
}
function printTitle(a){
 return a.level===4?inksById[a.id]?.[3+(a.branch||0)][0]||'IV':(ranks[a.level||1]||'I')
}
function bonusText(a,short=false){
 const b=gilding(a)
 if(!b)return 'Original print'
 const word=short?'Dist.':'Distance'
 return [b.range&&'+'+b.range+'% '+word,b.aim&&'−'+b.aim+'% Spread',b.wide&&'+'+b.wide+'% Spread',
  b.tree&&'+1 Topple',b.ring&&'One putt +'+b.ring+' yd',b.warm&&'+'+b.warm+'% Warm up',
  b.draw&&'Draw 1',b.hop&&'+1 Hop',b.gold&&'+'+b.gold+' gold'].filter(Boolean).join('  ·  ')
}
function applyInk(a,take,target=P){
 const b=gilding(a)
 if(!b)return
 const f=target.fx
 if(b.range)f.power+=b.range/100
 if(b.aim)f.reduce+=b.aim/100
 if(b.wide)f.extraSpread+=b.wide/100
 if(b.tree)f.ignore+=b.tree
 if(b.hop)f.hops+=b.hop
 if(b.ring)f.circle=(f.circle||0)+b.ring
 if(b.warm)target.warm+=b.warm/100
 if(b.gold)target.gold+=b.gold
 if(b.draw)take(b.draw)
}
function illuminate(a){
 if(a.charm)etchCharm(a)
 if(!gilding(a))return
 const [dark,light,spark]=[null,null,['#174d50','#69e3dc','#e2fffa'],['#3a285a','#b997ff','#fff2fc'],['#702715','#ffb23f','#fff9ae']][a.level]
 c.save()
 const edge=grad(0,25,0,1022,[light,spark,dark,light,spark,dark,light])
 c.beginPath();c.roundRect(36,44,678,961,23)
 brush(15,dark);brush(8,edge);brush(2.5,spark)
 for(const x of [40,710]){
  for(let i=0;i<a.level;i++){
   const y=243+45*i
   dia(x,y,23,dark);dia(x,y,18,spark);dia(x,y,12,light);dia(x-2,y-4,4,'white')
  }
 }
 // Ribbon occupies only the lower illustration. Preserve the supplied copy.
 poly([48,540,702,540,681,581,701,623,46,623,67,580],dark);brush(7,'#2b1214');brush(4,light)
 dia(120,582,51,'#291c2c');dia(120,582,45,light);dia(120,582,38,dark)
 cardPrint(ranks[a.level],120,582,43,53,spark,1)
 cardPrint(bonusText(a,true),427,582,45,487,'#fffaed',1)
 if(a.level===4)for(const [x,y,w] of [[65,132,18],[647,162,21],[695,852,17],[48,914,23],[580,55,15]]){
  glow(x,y,53,'#ffbb4188');poly([x,y-w*1.3,x+4,y-4,x+w,y,x+4,y+4,x,y+1.3*w,x-4,y+4,x-w,y,x-4,y-4],spark)
 }
 c.restore()
}
// The workshop shares the shop checkout and the existing checkpoint journal.
let writing=0,pathOfInk=0,scribeTime=-20
const perDesk=7
function workshop(){
 if(screen!=='reward'||P.marketTab!==1||trade||!P.sale)return
 moveKeys.clear()
 writing=0;pathOfInk=0;scribeTime=-20;shopMessage=''
 openMenu('workshop')
}
function inkPrice(a,p=P){
 const price=[0,25,42,65][a.level||1]
 return !price||!inksById[a.id]?0:price+(treeRares.has(a.id)?12:treeUncommons.has(a.id)?5:0)-(harmony(p).coin>=3?5:0)-(p.sale?.fox?5:0)
}
function nextInk(a,choice=pathOfInk){
 if(!a||!inkPrice(a))return null
 const level=(a.level||1)+1
 return {...a,level,...(level===4?{branch:choice}:{})}
}
function inscribe(target=P.deck[writing],approved=pathOfInk){
 if(screen!=='workshop'||!P.sale||P.marketTab!==1||!target||target!==P.deck[writing]||approved!==pathOfInk||clock-scribeTime<.55)return
 const cost=inkPrice(target),after=nextInk(target)
 if(!after||!cost||![0,1].includes(approved))return
 checkout(cost,()=>{
  P.deck[writing]=after;P.upgrades=(P.upgrades||0)+1
  scribeTime=clock;pathOfInk=0;receivePrint(after,true)
 },spells[after.id][0]+'   ·   '+printTitle(after)+'   ·   Inscribed')
}
function movePrint(next){
 writing=clamp(next,0,max(0,P.deck.length-1));pathOfInk=0;shopMessage=''
}
function workKey(k){
 if(k==='escape'||k==='u')return closeMenu()
 const step={arrowup:-1,arrowdown:1,pageup:-perDesk,pagedown:perDesk}[k]
 if(step)return movePrint(writing+step)
 if(k==='arrowleft'||k==='arrowright')pathOfInk=k==='arrowleft'?0:1
 if(k==='enter'||k===' ')inscribe()
}
function workshopPanel(panel){
 const m=W/2,x=m-609,y=panel(1280,798,'The Illuminator'),mid=m+207
 const a=P.deck[writing],next=nextInk(a),cost=a&&inkPrice(a)
 const start=floor(writing/perDesk)*perDesk
 onPaper=true
 icon('coin',x+19,y+54,36);paperHeading(P.gold+' gold',x+46,y+55,22,225,'left',bookInk)
 paperHeading('Your deck',x+9,y+112,25,242,'left',bookRed)
 const pages=ceil(P.deck.length/perDesk)
 if(pages>1){
  if(start)ico('left',x+196,y+92,()=>movePrint(start-1),'Previous',40)
  ledgerText((start/perDesk+1)+' / '+pages,x+274,y+112,17,bookInk)
  if(start+perDesk<P.deck.length)ico('right',x+313,y+92,()=>movePrint(start+perDesk),'Next',40)
 }
 for(const [j,t] of P.deck.slice(start,start+perDesk).entries()){
  const index=start+j,v=y+149+j*81
  const active=index===writing
  const hot=zone(x,v,379,74,()=>movePrint(index),spells[t.id][0]+'   ·   '+bonusText(t))
  tray(x,v,379,74,hot,active)
  c.drawImage(handTexture(cardFace(t,spells[t.id][1]),46),x+9,v+5,46,64)
  fieldText(spells[t.id][0],x+67,v+25,19,233,active?'#712214':'#332031','left')
  const charge=inkPrice(t)
  fieldText(charge?charge+' gold to upgrade':'Fully inscribed',x+67,v+51,15,242,!charge||P.gold>=charge?'#0b5355':'#982612','left')
  const col=['','#8f5831','#157b83','#483768','#aa4316'][t.level||1]
  dia(x+337,v+38,29,'#eebe69');dia(x+337,v+38,26,col)
  brassType(ranks[t.level||1],x+337,v+38,19,32)
 }
 rule(x,y+725,379)
 ledgerText('Only this copy changes.',x+190,y+749,17,bookTeal)
 if(!a){
  paperHeading('Bring a card to inscribe.',mid,y+410,25,650,'center',bookTeal)
  return
 }
 const u=mid-(next?181:0),v=mid+181
 paperHeading(spells[a.id][0],mid,y+113,28,607,'center',bookRed)
 function large(card,cx,heading){
  const top=y+178,w=258,h=358
  ledgerText(heading,cx,y+154,18,bookTeal)
  c.save();c.shadowColor='#481820a6';c.shadowBlur=14;c.shadowOffsetY=6
  c.drawImage(cardFace(card,spells[card.id][1]),cx-w/2,top,w,h)
  c.restore()
  ledgerText(bonusText(card),cx,y+559,17,bookInk,'center',0,700,337)
 }
 large(a,u,'Current   ·   '+printTitle(a))
 if(next){
  large(next,v,'Upgrade   ·   '+ranks[next.level])
  for(const d of [-8,8])poly([mid+d-8,y+337,mid+d+7,y+354,mid+d-8,y+371,mid+d-14,y+366,mid+d-3,y+354,mid+d-14,y+342],d<0?'#78391d':'#a86821')
  if(next.level===4)for(const b of [0,1]){
   const q=nextInk(a,b),left=mid-352+358*b,top=y+590
   const hot=zone(left,top,346,66,()=>{pathOfInk=b;shopMessage=''})
   tray(left,top,346,66,hot,pathOfInk===b)
   fieldText(printTitle(q),left+173,top+21,19,302,pathOfInk===b?'#762713':'#382040')
   fieldText(bonusText(q),left+173,top+46,16,311,'#184751')
  }else{
   rule(mid-299,y+601,598)
   ledgerText('Rank IV unlocks two paths. Pick one to keep.',mid,y+633,18,bookTeal)
  }
  if(P.gold>=cost){
   const selected=pathOfInk
   btn(mid-164,y+677,328,58,'Inscribe for '+cost+' gold',()=>inscribe(a,selected),true,20,'Enter')
  }else{
   paperHeading((cost-P.gold)+' more gold needed',mid,y+704,23,557,'center',bookRed)
  }
  ledgerText(clock<receiptTime&&shopMessage?shopMessage:P.sale.fox?'Workshop sale saves 5 gold.'+(harmony().coin>=3?' Treasure Hunter saves 5 more.':''):harmony().coin>=3?'Treasure Hunter saves 5 gold.':'Bonuses are added to the printed effects.',mid,y+757,16,bookTeal)
 }else{
  paperHeading(printTitle(a)+'   ·   Rank IV',mid,y+642,30,536,'center',bookRed)
  ledgerText('This copy has reached its final form.',mid,y+692,19,bookTeal)
 }
}
