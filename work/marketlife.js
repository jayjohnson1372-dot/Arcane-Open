// A regular shop rotation, separate from course RNG, the tavern's bets and
// the campfire. Returning to a stall never changes the stock or its price.
function tradeDay(p=P){
 if(!p.sale)return
 p.shopLog??={visits:[0,0,0,0,0,0],bought:0,spent:0}
 const n=1+S.hole+9*(S.tour?.length||0)
 p.sale.fox??=n%3===0||n%3===2&&harmony(p).coin>=3
 p.sale.calls??=[0,0,0,0,0,0]
}
let lastOrder=null
function saleVisit(id){
 tradeDay()
 archivePending=true
 if(id===4&&campGuest()!=null)(P.shopLog.guests??={})[campGuest()]=1
 if(id===1&&P.sale.fox)P.shopLog.fox=true
 P.shopLog.visits[id]++;P.sale.calls[id]++
 lastOrder=null
}
function till(price){
 if(price)cueBell('pay')
 tradeDay()
 const l=P.shopLog
 archivePending=true
 l.spent+=price
 P.sale.spend=(P.sale.spend||0)+price
 lastOrder={owner:P,at:clock,price,place:P.marketTab}
}
function wrapPurchase(a){
 if(!lastOrder)return
 P.shopLog.bought++;P.shopLog.last=a.name
 lastOrder.item=a
}
function shopTalk(id){
 const log=P.shopLog
 if(!log)return ''
 const n=P.sale.calls[id],total=log.visits[id],name=golfers[heroId()][0]
 if(id===0){
  if(n>1)return 'You again, '+name+'? I’ve checked the figures twice.'
  if(P.holed&&P.strokes<=par-2)return 'Two under or better. Even I could get used to this.'
  if(P.score>0)return 'Leave that one here. The next tee is a clean start.'
  return ['I’ve inked the score. Keep it tidy.','The cut is close. Mind your next landing.','You’ve earned a pause. Make it brief.'][total%3]
 }
 if(id===2)return n>1?'Same stakes as before. No changing the book.':P.gold<20?'Small purse? You can always pass.':P.score<0?'Under par! My regulars will be nervous.':'Pick a bet or sit this one out.'
 return ''
}
function orderEffect(){
 if(screen==='reward'&&P.marketTab===1)return
 const o=lastOrder
 if(!o||o.owner!==P||!['reward','workshop'].includes(screen)||P.marketTab!==o.place)return
 const t=(clock-o.at)/(quickPlay()?.59:1.07)
 if(t<0||t>=1||reduceIdle.matches)return
 c.save();c.globalAlpha*=1-easeBetween(t,.7,1)
 if(o.place!==5){
  const x=screen==='workshop'?W*.5-379:W*.5+295
  const y=screen==='workshop'?H*.5-347:H*.5-324
  box(x-70,y-16-13*t,140,32,'#49231b',6)
  fieldText('−'+o.price+' gold',x,y-13*t,18,130,'#ffdd97')
 }
 c.restore()
}
function flue(x,y,t){
 // Copper chimney on the ale cart. Smoke lifts away from the awning.
 c.save()
 for(let j=0;j<6&&t;j++){
  const p=((t+j*.52)/3.12)%1
  const u=x-p*35+9*p*sin(4*p+t*1.2),v=y-5-p*87
  c.globalAlpha=.33*sin(PI*p)
  glow(u,v,11+19*p,'#fff9ceec')
 }
 c.globalAlpha=1
 rect(x-7,y,14,41,grad(x-7,0,x+7,0,['#271922','#8d6252','#d09056','#5b3124','#201427']))
 oval(x,y+38,10,4,'#442519')
 for(const v of [y,y+26]){
  box(x-9,v-3,18,6,'#2c1711',2);rect(x-7,v-2,14,2.4,'#d7984b')
 }
 oval(x,y,8,3,'#3d2322')
 c.restore()
}
function roofSwallow(x,y,t){
 const p=(t+1.8)%14
 if(!t||p>8.4)return
 const fly=p<2?1-easeBetween(p,0,2):easeBetween(p,5.6,8.4)
 const d=p<2?-1:1
 const u=x+d*324*fly,v=y-11-129*sqrt(fly)+sin(15*fly)*8
 c.save();c.translate(u,v)
 if(p>4.56&&p<5.1)c.scale(-1,1)
 const flap=fly>.001?sin(32*t):0
 poly([-8,0,-21,-4,-16,1,-20,6,-6,4],'#15243b')
 oval(0,0,12,8,'#231632');oval(1,0,10,7,'#ffdab0')
 oval(7,-5,7,7,'#203049');oval(10,-6,1.35,1.4,'#fff4bd')
 poly([13,-7,20,-4,13,-3],'#e88a1c')
 c.rotate(-.27+flap*1.15)
 c.beginPath();c.moveTo(3,-3);c.quadraticCurveTo(-4,-11,-18,-5);c.quadraticCurveTo(-10,6,3,2);c.closePath()
 flood('#3c5984');brush(1.8,'#182139')
 c.restore()
}
function villageLife(t,age){
 if(t){
  flue(1396,71,t);roofSwallow(1116,100,t)
  for(const [x,y] of [[202,228],[1073,174]]){
   const f=62+sin(12*t+x)*4+6*sin(4.3*t+x)
   glow(x,y,f,'#ffdc6036');glow(x,y,24+.24*f,'#fffb984c')
  }
 }
 pennantFrame(t)
}

// The same little sheet supplies both butterflies and a turning oak leaf.
// Flight paths are tied to the painted flowers, independent of the shot RNG.
const wingBeat=[0,1,2,3,2,1]
function windCel(row,frame,x,y,w,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 c.drawImage(assets[spriteBook.breeze],frame*96,row*96,96,96,-w/2,-w/2,w,w)
 c.restore()
}
function daisyFlight(t,row,period,from,to,bow,size){
 const half=period/2,p=t%period,out=p<half
 const a=out?from:to,b=out?to:from
 const u=easeBetween(p%half,0,half*.64),f=sin(PI*u)
 const x=a[0]+(b[0]-a[0])*u+f*(bow+7*sin(u*TAU*2))
 const y=a[1]+(b[1]-a[1])*u-f*(43+8*sin(u*TAU*3))-5
 // A hurry of wingbeats between flights, then a fold at the flower.
 const folded=2+round(.5+.48*sin(t*3.5))
 const beat=wingBeat[floor(t*24)%6]
 const angle=.17*cos(3*t)+f*(out?.77:-.77)
 c.save();c.globalAlpha*=.94
 oval(x+3,y+8+18*f,5-f,1.8,'#1c27103f')
 windCel(row,f>.04?beat:folded,x,y,size,angle)
 c.restore()
}
function oakLeaf(t){
 const f=t%8.3
 if(f>4.96)return
 const u=f/4.96
 const k=wingBeat[floor(f*3.9)%6]
 const dir=floor(t/8.3)%2?1:-1
 const x=768+dir*(167+27*sin(u*TAU*1.23)+42*u)
 const y=57+229*u+5*sin(u*TAU*2.4)
 c.save();c.globalAlpha*=easeBetween(u,0,.09)*(1-easeBetween(u,.80,1))
 windCel(2,k,x,y,17,.4+dir*sin(8*u)*.82)
 c.restore()
}
// An occasional leaf settles on the eddy by the reeds. Its continuation
// appears on the opposite bank only once it has passed under the bridge.
function streamLeaf(t){
 const a=t%22
 if(a>17.5||a>6.9&&a<13)return
 const down=a<3.2,p=min(1,a/3.2),left=a<7
 const x=down?354-41*(1-p)+24*sin(p*TAU*1.5):left?354+60*(a-3.2):893+60*(a-13)
 const y=down?892-215*(1-p)+7*sin(p*TAU*2):left?892+3*sin(2*(a-3.2)):908-6*sin((a-13)*1.6)
 const roll=down?wingBeat[floor(a*4)%6]:0
 c.save()
 c.globalAlpha*=easeBetween(p,0,.16)*(1-easeBetween(a,16.7,17.5))
 // Clip the water sprites at the inside of each bridge post.
 if(!down){
  c.beginPath();c.rect(268,804,292,154);c.rect(917,804,261,154);c.clip()
  const age=a-3.2
  if(age<.62)ring(354,894,4+25*age,2+11*age,'rgba(225,255,249,'+(.64-age)+')',null,1.5)
  oval(x+1,y+4,10,2.1,'#13393464')
 }
 windCel(2,roll,x,y,down?22:19,down?.91+.66*sin(11*p):.72+.18*cos(a*3))
 c.restore()
}
function gladeBreeze(t){
 if(!t)return
 daisyFlight(t+2.7,0,13.6,[61,564],[192,439],-34,28)
 daisyFlight(t,1,15.2,[896,268],[995,157],26,24)
 oakLeaf(t+.47);streamLeaf(t+1.8)
}

// One pennant behind the marshal. The old overlay left the painted flag
// visible behind the moving one. Fill just the cloth area from the meadow.
function pennantGround(){
 c.save()
 c.beginPath();c.moveTo(133,469);c.lineTo(169,473);c.lineTo(215,456)
 c.lineTo(302,467);c.lineTo(289,512);c.lineTo(218,527);c.lineTo(174,551)
 c.lineTo(131,566);c.lineTo(132,502);c.lineTo(134,490);c.closePath();c.clip()
 c.drawImage(assets[spriteBook.fair],296,481,72,31,129,450,184,123)
 c.restore()
}
let silkFrames
function silkReel(){
 return gladeReel(192,128,6,4,i=>{
   c.lineJoin='round'
   c.translate(9,30)
   const u=i*TAU/24,a=5*sin(u),b=7*sin(u-1.6),d=10*sin(u-3)
   c.beginPath()
   c.moveTo(0,0)
   c.bezierCurveTo(40,14+a,52,-16+a,83,-10+b)
   c.bezierCurveTo(113,-7+b,118,18+d,159,2+d)
   c.bezierCurveTo(136,42+d,109,15+b,83,34+b)
   c.bezierCurveTo(58,46+a,49,69+a,-2,88)
   c.quadraticCurveTo(2,45,0,0)
   c.closePath();flood(grad(0,0,106,36,['#f5a007','#ffe144','#f6b909','#ffe865','#ed9e0d']))
   brush(4,'#26170d')
   c.beginPath();c.moveTo(8,12)
   c.bezierCurveTo(38,24+a,54,-6+a,82,-3+b)
   c.bezierCurveTo(104,-1+b,116,19+d,137,15+d)
   c.bezierCurveTo(118,27+d,101,14+b,78,27+b)
   c.bezierCurveTo(52,43+a,49,56+a,8,69)
   c.quadraticCurveTo(11,41,8,12)
   flood(grad(6,19,144,-5,['#9a2215','#e23b21','#b62518','#f65031','#b42c22']))
   brush(1.2,'#9e401b')
   c.globalCompositeOperation='source-atop'
   rect(-8,-29,180,125,grad(0,9,160,40,['#21215350','#68366334']))
 })
}
function pennantFrame(t){
 silkFrames??=silkReel()
 const i=floor(t*13)%24
 c.drawImage(silkFrames[i],124,443)
}
