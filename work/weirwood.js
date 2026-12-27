// Marginal strokes saved per nine, against skipping the reward. See r70/sim/rank.cjs.
// Tiers apply only to the three rarity drafts. Normal rewards use the entire pool.
// Keep the rarity of each surviving card fixed across retirements.
const treeRares=new Set([
 26,104,25,12,58,56,3,124,72,52,10,55,60,105,85,140,141
])
const treeUncommons=new Set([
 103,8,88,17,16,114,115,59,125,106,120,53,49,109,71,51,9,86,119,90,68,136,137,138,139
])
function treeTier(id){return mythic(id)?'legendary':treeRares.has(id)?'rare':treeUncommons.has(id)?'uncommon':'common'}
const treeDeals={
 ...treeCharms,
 transform:{title:'Alchemy',cost:20,lines:['Trade a card for a','random replacement.'],tip:'Choose a card to replace at random.'},
 common:{title:'Glimmer',cost:15,n:4,lines:['Choose 1 of 4','common cards.'],tip:'Choose one common card to keep.'},
 uncommon:{title:'Moonlight',cost:25,n:3,lines:['Choose 1 of 3','uncommon cards.'],tip:'Choose one uncommon card to keep.'},
 rare:{title:'Aether',cost:40,n:2,lines:['Choose 1 of 2','rare cards.'],tip:'Choose one rare card to keep.'},
 copy:{title:'Echo',cost:35,lines:['Make a second copy','of a card you own.'],tip:'Choose one card from your deck to copy.'},
 fresh:{title:'Revelation',cost:25,n:3,lines:['Choose 1 of 3 cards','outside your deck.'],tip:'Choose one of these new cards for your deck.'}
}
function treeShuffle(items,random){
 const result=items.slice()
 for(let i=result.length-1;i>0;i--){
  const j=floor(random()*(i+1))
  ;[result[j],result[i]]=[result[i],result[j]]
 }
 return result
}
function treePending(){return !!P.sale?.wood?.paid&&!P.sale.wood.done}
function treeNeedsCard(kind){return !treeDeals[kind].n}
function treeOptions(kind){
 if(kind==='fresh'){
  const seen=new Set(P.deck.map(card=>card.id))
  return cardPool.filter(id=>!seen.has(id))
 }
 if(kind==='common'||kind==='uncommon'||kind==='rare')return cardPool.filter(id=>treeTier(id)===kind)
 return treeIndices(kind).map(i=>P.deck[i].id)
}
function planTree(){
 const sale=P.sale,old=sale?.wood
 if(!sale||old?.paid||old?.done)return
 // Only the terms are saved until payment. Draw without replacement,
 // using a private stream so browsing cannot affect shots or stock.
 const seed=old?.seed??((S.seed^Math.imul(layoutIndex()+1,0x455724dd)^Math.imul(S.turn+1,0x237334d))>>>0)
 const random=rng(seed^0x2ad603af)
 const valid=Object.keys(treeDeals).filter(kind=>treeOptions(kind).length>=(treeDeals[kind].n||1))
 // Removing the only eligible copy at the fountain can invalidate an
 // unbought quote. Keep every other quote and its price and seed.
 if(old?.offers){
  const keep=old.offers.filter(o=>valid.includes(o.kind))
  if(keep.length===old.offers.length)return
  const pool=valid.filter(kind=>!keep.some(o=>o.kind===kind))
  const choices=treeShuffle(pool,rng((old.offers[0].seed||seed)^0x693db11))
  old.offers=old.offers.map(o=>{
   if(keep.includes(o))return o
   const kind=choices.shift()
   return kind?{kind,price:treeDeals[kind].cost,seed:o.seed}:null
  }).filter(Boolean)
  P.treeKinds=old.offers.map(o=>o.kind)
  P.treeQueue=(P.treeQueue||[]).filter(k=>!P.treeKinds.includes(k))
  return
 }
 const count=valid.length>2&&random()<.5?3:2
 const prior=P.treeKinds||[]
 // Keep the existing quote when upgrading a one-offer save.
 const queue=[...new Set([old?.kind,...(P.treeQueue||[])].filter(k=>valid.includes(k)))]
 queue.push(...treeShuffle(valid.filter(k=>!queue.includes(k)),random))
 // Offer both a traditional deal and an enchantment whenever possible.
 // Preserve the first quote, including the price from an older visit.
 const contrast=queue.findIndex(k=>!!treeCharms[k]!==!!treeCharms[queue[0]])
 if(contrast>1)queue.splice(1,0,queue.splice(contrast,1)[0])
 if(prior.length===count&&queue.length>count&&queue.slice(0,count).every(k=>prior.includes(k))){
  const other=queue.findIndex(k=>!prior.includes(k)&&(count>2||!!treeCharms[k]===!!treeCharms[queue[1]]))
  if(other>=0)queue.splice(count-1,0,queue.splice(other,1)[0])
 }
 const kinds=queue.splice(0,count)
 P.treeQueue=queue;P.treeKinds=kinds
 sale.wood={offers:kinds.map((kind,i)=>({
  kind,price:treeDeals[kind].cost,seed:(seed^Math.imul(i,0x6a09e667))>>>0
 }))}
}
function treeDraw(deal,prior=[]){
 const n=treeDeals[deal.kind].n||0
 if(!n)return []
 const pool=treeOptions(deal.kind)
 // Keep still-valid reveals in their original slots when loading a paid offer.
 const kept=new Set()
 const cards=Array.from({length:n},(_,i)=>{
  const id=prior[i]
  if(!pool.includes(id)||kept.has(id))return null
  kept.add(id);return id
 })
 const spare=treeShuffle(pool.filter(id=>!kept.has(id)),rng(deal.seed^0x51ff050b))
 return cards.map(id=>id??spare.shift()).filter(id=>id!=null)
}
function restoreWood(g){
 const deal=g.sale?.wood
 if(!deal||deal.done)return
 if(!deal.paid){delete deal.choices;return}
 // No valid purchase may trap a player on an empty selection screen
 // after a card is retired or a legacy deck is repaired.
 if(treeNeedsCard(deal.kind)&&!treeIndices(deal.kind,g).length){
  g.gold+=deal.price;g.sale.wood=null;return
 }
 if(!treeNeedsCard(deal.kind)&&g===P){
  deal.choices=treeDraw(deal,deal.choices||[])
  if(!deal.choices.length){g.gold+=deal.price;g.sale.wood=null}
 }
}
// Motion is local to this visit. Only the purchase, revealed choices and
// committed result belong in a save. Loading a game skips unfinished motion.
let woodPage=0,woodChoice=null,woodLift=null,woodFinish=null
const woodSize=8
function resetTree(){woodPage=0;woodChoice=woodLift=woodFinish=null;shopMessage=''}
function treeHere(){return screen==='reward'&&P?.marketTab===5&&P.sale?.wood}
function payTree(deal){
 const table=treeHere()
 if(!deal||!table?.offers?.includes(deal)||table.paid||deal.paid||deal.done)return
 const kind=deal.kind
 if(treeOptions(kind).length<(treeDeals[kind].n||1)){
  shopNote('No eligible cards left.');return
 }
 checkout(deal.price,()=>{
  const offers=table.offers.map(({kind,price})=>({kind,price}))
  woodLift={deal,offers,slot:table.offers.indexOf(deal),at:clock,purse:P.gold+deal.price}
  P.sale.wood=deal
  deal.paid=true
  deal.choices=treeDraw(deal)
  woodPage=0;woodChoice=woodFinish=null
 },'Paid. Choose your card.')
}
function turnTree(step){
 if(!treeHere()||!treePending())return
 woodLift=null
 woodPage=clamp(woodPage+step,0,max(0,ceil(treeIndices(P.sale.wood.kind).length/woodSize)-1))
 woodChoice=null;shopMessage=''
}
function treeCandidate(i){
 const deal=treeHere()
 if(!deal||!treePending()||!Number.isInteger(i))return null
 const fromDeck=treeNeedsCard(deal.kind)
 const card=fromDeck?P.deck[i]:null
 const id=fromDeck?card?.id:deal.choices[i]
 return (fromDeck?treeIndices(deal.kind).includes(i):cardPool.includes(id))?{i,card,id,deal}:null
}
function selectTreeCard(i){
 const choice=treeCandidate(i)
 if(!choice)return
 woodLift=null
 woodChoice=woodChoice?.i===i?null:choice
 shopMessage='';tone(woodChoice?625:382)
}
function signTree(choice=woodChoice){
 if(!choice||woodChoice!==choice)return
 const {i,deal,card,id}=choice,now=treeCandidate(i)
 if(!now||deal!==now.deal||card!==now.card||id!==now.id)return
 woodFinish={deal,at:clock,index:i,slots:woodSlots(deal)}
 let out=id
 const enchant=!!treeCharms[deal.kind]
 if(enchant){
  deal.oldPrint={...card}
  P.deck[i]=charmCard(card,deal.kind)
 }else if(deal.kind==='transform'){
  // Resolve once, after the player has committed. Never preview a replacement.
  const pool=cardPool.filter(other=>other!==id)
  out=pool[floor(rng(deal.seed^0x561a171d)()*pool.length)]
  deal.oldPrint={...card};P.deck.splice(i,1,newPrint(P,out));deal.given=id
 }else{
  // Echo inherits the workshop rank. A tree blessing belongs to the original.
  if(deal.kind==='copy')deal.oldPrint={...card}
  P.deck.push(newPrint(P,out,card))
 }
 deal.done=true;deal.received=out;deal.print={...(enchant||deal.kind==='transform'?P.deck[i]:P.deck.at(-1))}
 if(!enchant)receivePrint(deal.print)
 woodChoice=woodLift=null;shopMessage=''
 checkpoint();chord([528,792,1056])
}
function treeKey(k){
 const deal=treeHere()
 if(!deal)return
 if(k==='escape'){
  if(woodChoice)woodChoice=null
  else leaveStall()
  return
 }
 if(deal.done){if(k==='enter'||k===' ')leaveStall();return}
 if(!deal.paid){
  if(k==='arrowleft'||k==='arrowright')padNavigate(k==='arrowleft'?-1:1,0)
  if(k==='arrowup'||k==='arrowdown')padNavigate(0,k==='arrowup'?-1:1)
  if(k==='enter'||k===' '){
   const button=buttons.slice().reverse().find(overButton)
   if(button){buttons=[];button.fn()}
  }
  return
 }
 if(woodLift&&(k==='enter'||k===' ')){woodLift=null;return}
 const own=treeNeedsCard(deal.kind)
 if(own){
  if(['arrowleft','pageup','['].includes(k))turnTree(-1)
  if(['arrowright','pagedown',']'].includes(k))turnTree(1)
 }
 if(/^[1-8]$/.test(k)){
  const slot=Number(k)-1
  selectTreeCard(own?treeIndices(deal.kind)[woodPage*woodSize+slot]:slot)
 }
 if(k==='enter'&&woodChoice)signTree()
}

// This section of the original clearing was repainted with the roots, soil,
// stones and canopy together. Feather only in the shared grass and road.
// Composited once into gladePlate, underneath the light and canopy passes.
const oakBox={x:370,y:0,w:750,h:366}
function rootShelf(){
 const {x,y,w,h}=oakBox
 const bank=make(1500,732,()=>{
  c.scale(2,2)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(assets[spriteBook.weirwood],0,0,w,h)
  c.globalCompositeOperation='destination-in'
  const across=c.createLinearGradient(0,0,750,0)
  for(const [u,v] of [[0,0],[65,0],[90,1],[650,1],[678,0],[750,0]])
   across.addColorStop(u/750,'rgba(0,0,0,'+v+')')
  rect(0,0,w,h,across)
  rect(0,0,w,h,grad(0,288,0,313,['#000000ff','#00000000']))
 })
 c.drawImage(bank,x,y,w,h)
 bank.width=1
 // The cool undergrowth extends into both sunny paths. The face keeps
 // the warm bark of the original and reads against the deeper tree line.
 woodlandShade(767,114,391,234,'#01202f34')
 for(const side of [-1,1]){
  woodlandShade(773+side*202,130,155,139,'#01192767',side*.45)
  woodlandShade(767+side*153,218,174,94,'#0434374b',-side*.35)
 }
 woodlandShade(775,253,240,58,'#04201a66')
 woodlandShade(771,271,231,34,'#03231550')
 woodlandShade(771,221,65,92,'#05d8ac18')
}
// Both paintings use the same restrained sequence. Only the glow animates,
// leaving the ink, hollows and silhouette completely still.
let guardianGleam
function spiritCel(i,x,y,r){
 if(i<=0)return
 if(!guardianGleam)guardianGleam=make(512,128,()=>{
  for(let j=0;j<16;j++){
   const u=(j%8)*64+32,v=floor(j/8)*64+32
   c.globalAlpha=(j+1)/16
   glow(u,v,32,'#2ffaccab');glow(u,v,16,'#94ffe1c8')
  }
 })
 c.drawImage(guardianGleam,i%8*64,floor(i/8)*64,64,64,x-r,y-r,2*r,2*r)
}
function guardianLights(t,awake,near,portrait){
 const time=reduceIdle.matches?0:t
 const elapsed=awake||reduceIdle.matches?10:clock-(bazaar?.sealedAt??-12)
 const quiet=awake?0:easeBetween(elapsed,.18,1.18)
 const surge=awake||reduceIdle.matches?0:sin(PI*clamp(elapsed/.9,0,1))
 const open=guardianShade(time,quiet,portrait)
 const phase=(1+cos(time*1.68))*.5
 const eyes=round((4+5*phase+(near?6:0))*open)
 const heart=round(15*surge+(1-surge)*(1-quiet)*(4+7*((1+cos(time*1.68-.85))*.5)**2+(near?4:0)))
 if(!reduceIdle.matches)rootMist(time,(near?.95:.58)*(1-.68*quiet)+.22*surge,portrait)
 c.save();c.globalCompositeOperation='screen'
 if(portrait){
  spiritCel(eyes,730,333,45);spiritCel(eyes,803,333,45)
  spiritCel(heart,767,462,74)
 }else{
  spiritCel(eyes,911,281,77);spiritCel(eyes,1025,281,77)
  spiritCel(heart,960,471,106)
 }
 c.restore()
}
function treeArt(active,hot){
 const {x,y,w,h}=oakBox
 const t=reduceIdle.matches?0:clock
 c.save();c.translate(x,y);c.scale(w/1796,h/876)
 guardianLights(t,active,hot,false)
 if(active&&t)for(let j=0;j<7;j++){
  const p=(t*(.119+.012*(j%3))+.374*j)%1
  const side=j%2?1:-1
  const u=955+side*(230+(j*91%295)+43*sin(6*p+j*2)),v=625-471*p
  const f=sin(PI*p)**2
  c.globalAlpha=.82*f
  spiritCel(round(14*f),u,v,20)
  star(u,v,4.5,'#daffdb')
 }
 c.restore()
}

// Auto-leave only the ceremony we just signed. Reopening the receipt,
// cancelling, or viewing an unpaid offer must never start an exit timer.
function finishTreeVisit(){
 const deal=treeHere()
 if(!deal?.done||woodFinish?.deal!==deal)return
 const hold=reduceIdle.matches?.9:treeNeedsCard(deal.kind)?1.89:1.66
 if((clock-woodFinish.at)*(quickPlay()?1.38:1)>=hold)leaveStall()
}
function treeStation(){
 const deal=P.sale.wood,x=W/2-664,y=H/2-402
 if(deal.offers)treeInvitation(x,y,deal.offers)
 else woodCeremony(x,y,deal)
}
