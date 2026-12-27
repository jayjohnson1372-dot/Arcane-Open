// Ephemeral spell ink. Physical cards still live in the existing deck/hand
// model. These short cues hold no game references once their owner changes.
const spellPigment={fire:'#ff9f41',ice:'#68d9ff',wood:'#8cfa7c',wave:'#58edff',
 breeze:'#b1fff4',echo:'#dfadff',focus:'#70f1fe',draw:'#f6bcff',sun:'#ffe180',ash:'#ff9871'}
let ashCards=[],powerPulse=null,folioGift=null,shuffleFlick=null
// Spell trails reuse twelve short-lived slots, even on a long chain of
// zero-cost cards. Release the owning effect as soon as the trail ends.
const castSwirls=[],availableSwirls=Array.from({length:12},()=>({}))
function retireSwirls(all=false){
 let j=0
 for(const q of castSwirls){
  if(!all&&q.fx===P?.fx&&clock-q.at<.62)castSwirls[j++]=q
  else {q.fx=null;availableSwirls.push(q)}
 }
 castSwirls.length=j
}
function detailAmount(){return reduceIdle.matches?0:(preferences.particles??1)}
function magicQueue(q){
 if(!assets.length||isRival()||projectingCast||!detailAmount())return
 const slot=availableSwirls.pop()||castSwirls.shift()
 slot.x=q.x;slot.y=q.y;slot.r=q.r;slot.type=q.type
 slot.legendary=q.legendary;slot.at=clock;slot.fx=P.fx
 castSwirls.push(slot)
}
function fireCast(card,before){
 if(!before||projectingCast||!assets.length||isRival()||!detailAmount())return
 const last=playedCards.at(-1),v=cardValues()
 const launch=last?{x:last.x,y:last.y}:{x:W/2,y:H-92}
 const extra=new Set()
 if(v.Distance>before.Distance||P.fx.low&&card.id===22)extra.add('fire')
 if(v.Spread<before.Spread)extra.add('ice')
 if(v.Topple>before.Topple)extra.add('wood')
 if(v.Hop>before.Hop||P.fx.safe&&!before.safe)extra.add('wave')
 if(v.wind<before.wind-.05||v.bend!==before.bend)extra.add('breeze')
 if(v.Balls>before.Balls||v.Cup>before.Cup)extra.add('echo')
 if(v.Focus>before.Focus-(last?.cost||0))extra.add('focus')
 if(v.Hand>=before.Hand)extra.add('draw')
 const legendary=mythic(card.id)||card.level===4
 if(legendary||!extra.size)extra.add('sun')
 if(last)last.exhaust=[9,13,19,35].includes(card.id)||groveFx(card.id)?.exile
 for(const type of extra)magicQueue({...launch,type,legendary:legendary&&type==='sun',r:before.Spread})
}
function beginShuffle(refill=false){
 if(assets.length&&!isRival()&&!projectingCast&&detailAmount()){
  shuffleFlick={player:P,at:clock,refill}
 }
}
function tossHand(cards){
 if(!assets.length||isRival()||!detailAmount()||projectingCast||!P.fx)return
 for(const card of cards.slice(0,9)){
  const p=handPlaces.get(card)
  if(!p)continue
  if(ashCards.length>=10)ashCards.shift()
  ashCards.push({...p,player:P,at:clock+ashCards.length*.023,stamp:cardFace(card,cost(card))})
 }
}
function receivePrint(card,upgrade=false){
 if(!assets.length||!card||!detailAmount()||isRival())return
 if(!upgrade&&!mythic(card.id)&&treeTier(card.id)!=='rare')return
 folioGift={card,owner:P,at:clock,upgrade}
}
function giftInk(){
 if(!folioGift)return
 const {card,at,owner,upgrade}=folioGift
 const t=(clock-at)/(quickPlay()?.63:.98)
 if(t>=1||!detailAmount()||owner!==P||titleOpen){folioGift=null;return}
 const col=upgrade||mythic(card.id)?'#ffd865':'#73deff',dst=upgrade?W*.5+(screen==="workshop"?26:0):W-140
 const x=upgrade?dst:W*.5+(dst-W*.5)*easeBetween(t,0,.47)
 const y=upgrade?H*.53:119+50*(1-easeBetween(t,0,.43))
 c.save();c.translate(x,y)
 c.globalAlpha=(1-easeBetween(t,.72,1))*easeBetween(t,0,.085)
 c.globalCompositeOperation='screen'
 glow(0,0,upgrade?180:116,col+'a0')
 for(let j=0;j<16*detailAmount();j++){
  const a=j*2.4+.66*t,r=39+sin(PI*(t*.87+j*.013))*(upgrade?114:58)
  star(r*cos(a),r*sin(a),2+3*sin(PI*t),j%2?col:'#fff9ca')
 }
 c.globalCompositeOperation='source-over'
 if(!upgrade){
  c.rotate(.12-.19*sin(PI*t))
  const w=81*(1-.32*easeBetween(t,.71,1))
  c.drawImage(cardFace(card,spells[card.id][1]),-w/2,-w*.69,w,1.38*w)
  ledgerFrame(-70,53,140,30,false,false,1)
  fieldText(mythic(card.id)?'Legendary':'Rare acquired',0,68,15,118,mythic(card.id)?'#ffea92':'#b0efff')
 }else{
  c.scale(1,.4);ring(0,0,60+120*t,60+120*t,col,null,3*(1-t)+.2)
 }
 c.restore()
}
function dealInk(){
 if(!detailAmount()||journey||flight||screen||overview||!P){ashCards.length=0;return}
 if(ashCards.length){
  let live=0
  for(const a of ashCards)if(a.player===P&&clock-a.at<.34)ashCards[live++]=a
  ashCards.length=live
  for(const a of ashCards){
   const u=clamp((clock-a.at)/.34,0,1),v=easeBetween(u,0,1)
   const s=.78*(1-v)+.105
   const to=deckOrigin()
   c.save();c.translate(a.x+(to.x-a.x)*v,a.y+(to.y-a.y)*v-24*sin(PI*u))
   c.globalAlpha=.76*(1-v);c.rotate(a.a-.27*sin(PI*u));c.scale(s*max(.055,abs(cos(PI*u))),s)
   if(u<.5)c.drawImage(a.stamp,-a.w/2,-a.h/2,a.w,a.h)
   else{c.scale(a.w/168,a.h/230);dealBack(168,230)}
   c.restore()
  }
 }
 if(shuffleFlick?.player===P){
  const t=(clock-shuffleFlick.at)/.43
  if(t<0||t>1){shuffleFlick=null;return}
  const beat=sin(PI*t)
  for(let i=0;i<5;i++){
   c.save()
   const k=i-2,side=i%2?1:-1
   const at=deckOrigin()
   c.translate(at.x+(k*5+side*18*cos(TAU*t))*beat,at.y-(12-7*sin(k+TAU*t))*beat)
   c.rotate(k*.22*beat);c.globalAlpha=beat;c.scale(.154,.154);dealBack(168,230);c.restore()
  }
 }
}
function spellStream(q){
 const t=(clock-q.at)/(quickPlay()?.39:.58)
 if(t>1||t<0)return
 const p=screenPos(P.ball),to=q.type==='focus'?{x:W-117,y:H-123}:q.type==='draw'?deckOrigin():
  q.type==='ice'?screenPos(touchdown(sight())):q.type==='breeze'?{x:W-202,y:169}:p
 const col=spellPigment[q.type]
 const curve=u=>{
  const v=easeBetween(u,0,.79),bend=sin(v*PI)
  return {x:q.x+(to.x-q.x)*v+20*bend,y:q.y+(to.y-q.y)*v-(54+abs(q.x-to.x)*.08)*bend}
 }
 const a=curve(t)
 c.save();c.lineCap='round';c.globalCompositeOperation='screen'
 const k=detailAmount()
 c.globalAlpha=min(1,k)*(1-easeBetween(t,.72,1))
 for(let j=1;j<=3;j++){
  let prev=a
  for(let z=1;z<=10;z++){
   const v=curve(max(0,t-z*.014))
   v.x+=sin(z*.32+j*2.1)*z*.5;v.y+=cos(z*.39+j*1.7)*z*.7
   ln(prev.x,prev.y,v.x,v.y,j===1?'#fff1bbcc':col+'ae',(1-z/11)*(j===2?4:2))
   prev=v
  }
 }
 glow(a.x,a.y,26,col+'bf');star(a.x,a.y,7,'#fffde2')
 if(t>.46){
  const u=easeBetween(t,.46,1)
  c.globalAlpha=sin(u*PI)
  if(q.type==='ice'){
   const r=sx*(stats().radius+(q.r-stats().radius)*(1-u))
   ring(to.x,to.y,r,r,col,null,2.5)
  }else if(q.type==='breeze'){
   for(let j=0;j<7*k;j++)ln(to.x+14-j*4-u*51,to.y-12+j*4,to.x+4-j*4-u*66,to.y-12+j*4,col,1.6)
  }else{
   glow(to.x,to.y,45+30*u,col+'ad')
   c.save();c.translate(to.x,to.y);c.scale(1,.54)
   ring(0,0,6+u*31,6+u*31,col,null,1.8);c.restore()
  }
 }
 if(q.legendary){
  c.globalAlpha=.32*sin(t*PI)
  glow(to.x,to.y,200,'#ffc342ad')
  c.save();c.globalAlpha=.83*sin(t*PI);c.globalCompositeOperation='source-over'
  medal(14,to.x,to.y-52-26*t,49+13*sin(t*PI));c.restore()
  for(let i=0;i<12;i++){
   const v=TAU*i/12+t,r=32+85*t
   star(to.x+cos(v)*r,to.y+sin(v)*r,6,'#ffda56')
  }
 }
 c.restore()
}
function spellOverlays(){
 if(castSwirls.length)retireSwirls(!detailAmount())
 if(!detailAmount()||overview||journey||flight||isRival()||screen)return
 if(castSwirls.length){
  for(const q of castSwirls)spellStream(q)
 }
 if(powerPulse?.fx===P.fx){
  const v=(clock-powerPulse.at)/.65
  if(v>=1){powerPulse=null;return}
  if(v<=0)return
  c.save();c.globalAlpha=sin(PI*v)*.83
  const x=W-249,y=H-154
  glow(x+142,y+28,64,'#38ede999')
  for(let j=0;j<5;j++)star(x+64+j*32,y+34-23*v-4*cos(j*2),3.5,'#fff3a2')
  c.restore()
 }
}
// Stacked, legible signatures occupy only the turf around the ball.
function turfSigils(b,st){
 if(screen||flight||journey||overview||isRival()||!detailAmount())return
 const t=clock,n=detailAmount(),f=P.fx
 c.save();c.translate(b.x,b.y)
 if(st.ignore>0||st.treePass){
  glow(0,-1,17,'#77ed699c')
  for(let i=0;i<3;i++){
   const a=t*1.65+i*TAU/3
   c.save();c.translate(cos(a)*11,sin(a)*6);c.rotate(a+.9)
   c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(0,-5,5,0);c.quadraticCurveTo(0,4,-4,0)
   c.fillStyle='#78e96a';c.fill();brush(.9,'#195331')
   ln(-2,.2,4,0,'#e6ffd3',.85);c.restore()
  }
 }
 if(st.hops||st.skips||st.safe){
  for(let j=0;j<clamp(ceil((st.hops+st.skips+2)*n),2,6);j++){
   const a=j*2.4+t*2.34,x=cos(a)*15,y=sin(a)*7-2
   glow(x,y,6,'#5afaffab');oval(x,y,2.5,2.9,'#0e4662')
   oval(x,y-.4,1.9,2.3,'#55caff');oval(x-.55,y-1.1,.8,.8,'#fcffff')
  }
 }
 if(st.heat||f.reduce>0||st.echo){
  const col=st.heat?'#ffab36':f.reduce?'#81dfff':'#d5a9ff'
  c.globalCompositeOperation='screen'
  glow(0,-2,13,col+'8e')
  for(let j=0;j<min(7,2+f.cast)*n;j++){
   const u=(t*.89+j*.384)%1
   c.globalAlpha=sin(PI*u)
   star(7*sin(j*4.33+u),-4-17*u,1.2+1.6*(1-u),j%2?col:'#fff9ce')
  }
 }
 c.restore()
}
