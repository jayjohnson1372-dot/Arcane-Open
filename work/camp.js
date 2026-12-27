// Camp rotations use their own random stream, independent of the deck.
const campRivals=[3,4,5,6,7]
const relicNames=['Silverleaf','Oakbreaker','Lily Crown','Brass Horn','Sun Shield']
const relicName=id=>relicNames[id-3]
function campCount(){return runLength()-1+Number(followingNine()!=null)}
function planCampGuests(previous=null){
 // A separate draw per stop, including the Glade between two nines.
 // Commit empty seats too, so returning to the fire cannot reroll them.
 const sample=rng(S.seed^Math.imul(S.nine+1,0x6d35c8bf))
 S.campVersion=2
 S.campOrder??=[]
 const n=campCount()
 S.campOrder.length=min(n,S.campOrder.length)
 for(let i=S.campOrder.length;i<n;i++){
  const last=i?S.campOrder[i-1]:previous
  const visitors=campRivals.filter(id=>id!==last&&id!==S.heroes[0])
  const appears=sample()<1/3
  const guest=visitors[floor(sample()*visitors.length)]
  S.campOrder.push(appears?guest:null)
 }
}
function campGuest(){
 return S?.mode===0&&!S.practice&&!finalStop()?S.campOrder?.[S.hole]:null
}
function campaignDuel(run=S){
 return run?.mode===0&&!run.practice&&run.challenge?.hole===run.hole
}
function vsRival(){return S?.mode===4||campaignDuel()}
let greetingTime=-10
function placeChallenge(){
 const rival=campGuest()
 if(screen!=='reward'||P.marketTab!==4||!rival||S.challenge)return
 S.challenge={rival,hole:nextTee().hole};greetingTime=clock
 chord([392,493,587]);checkpoint()
}
function startChallenge(){
 S.heroes[1]=S.challenge.rival
 const guest=player(0)
 const prior=S.trimmedGuests?.[S.challenge.rival]
 // A rival who paid for Practice Swing brings back that exact build.
 // Only owned, still-active prints survive. No old hands or free cuts.
 guest.deck=Array.isArray(prior)&&prior.length>=9&&prior.length<starter.length&&prior.includes(19)&&prior.every(id=>cardPool.includes(id))
  ?prior.map(id=>({id})):campDeck(S.challenge.rival,layoutIndex(),S.seed)
 // No guest scores before this hole. Keep the scorecard column and the
 // shared-turn finish test aligned with the player's campaign index.
 guest.scores=Array(S.hole).fill(null)
 S.players[1]=guest
 S.rivalSpeed=1
}
function settleChallenge(){
 const bet=S.challenge
 if(!campaignDuel()||bet.result||!S.players.every((_,i)=>finishedHole(i)))return
 const [you,guest]=S.players
 const lead=guest.strokes-you.strokes
 if(guest.deck.length<starter.length&&guest.deck.some(c=>c.id===19)){
  S.trimmedGuests??={}
  S.trimmedGuests[bet.rival]=guest.deck.map(c=>c.id)
 }
 bet.result=lead>0?'win':lead<0?'loss':'tie'
 if(lead===0)you.gold+=25
 if(lead>0){
  const id=bet.rival
  you.victories[id]=(you.victories[id]||0)+1
  if(!you.relics.includes(id))you.relics.push(id)
 }
}
function challengeResult(){
 const {rival,result}=S.challenge
 if(result==='win')return relicName(rival)+' relic   •   Victory'+(P.victories[rival]>1?' ×'+P.victories[rival]:'')
 if(result==='loss')return 'Defeat   •   No gold lost'
 if(result==='tie')return 'Tie   •   +25 gold'
 return 'Campfire challenge'
}
function finishChallenge(){
 S.players.length=1;S.heroes[1]=1
 delete S.challenge;delete S.pairHole;delete S.firstShot;delete S.rivalSpeed
}

function emberGleam(x,y,r,k){
 if(k<=0)return
 c.save();c.globalAlpha*=k
 glow(x,y,r*2.6,'#ffd073a6');star(x,y,r*(.4+.6*k),'#fff9cc');c.restore()
}
function seatedGuest(id,x,y,h){
 const a=spriteBook.golfers[id].seat
 const pose=timedPose(a.track,reduceIdle?.matches?0:clock+.31*id,.11)
 c.save();c.translate(x,y);c.scale(-1,1)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 exposeInk(pose.a,pose.b,pose.u,j=>{
  const [u,v,w,d]=a.frames[j],k=h/(d-3)
  c.drawImage(modelInk('camp'+id+'/'+j,assets[a.image],u,v,w,d,'fire').cel,-w*k/2,-h,w*k,d*k)
 })
 c.restore()
}
function campSeat(id,t,near){
 const x=1342,y=611,h=[124,129,116,136,127][id-3]
 // The occupied log replaces the diagonal seat on the ground plate.
 c.save();c.translate(1331,574);c.rotate(.51);c.scale(66,39)
 const ground=c.createRadialGradient(0,0,.68,0,0,1)
 ground.addColorStop(0,'#e7ad44');ground.addColorStop(1,'#e7ad4400')
 c.fillStyle=ground;c.fillRect(-1,-1,2,2);c.restore()
 woodlandShade(x-4,y-16,h*.55,h*.21,'#987029c9',.06)
 gladeShadow(x,y-4,h*.52,h*.10,'#422513bb')
 const pulse=t?.55+.25*sin(t*7.1)+.2*sin(t*5.9):.55
 if(near)glow(x,y-h*.62,h*.88,'#ffec9589')
 seatedGuest(id,x,y,h)
 c.save();c.globalCompositeOperation='screen'
 c.globalAlpha=.27+.13*pulse+(near?.15:0)
 glow(x-h*.48,y-h*.36,h*.64,'#ff8725b9')
 c.restore()
}
function campLog(x,y,len,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.lineCap='round'
 oval(0,r*.78,len*.57,r*.8,'#43260e91')
 const a=len/2
 ring(-a,0,r*.62,r,'#210f0a','#5b2b11',2.2)
 rect(-a,-r-1,len,r*2+2,'#28150c')
 rect(-a,-r+1,len,2*r-2,grad(0,-r,0,r,['#ffc669','#bf6022','#70351c','#351b16']))
 for(let j=0;j<4;j++){
  const v=r*(j*.42-.61),u=-a+(j*17)%len*.35
  ln(u,v,u+len*.40,v+.6,'#5a230f',1.5)
  ln(u+len*.46,v+.3,a-2,v-1,'#592414',1.5)
  ln(u+len*.17,v-1.4,u+len*.39,v-1.1,'#ffb447',.8)
 }
 for(const [k,col] of [[1,'#351b12'],[.78,'#f8b745'],[.58,'#a5571b'],[.45,'#ffcd61'],[.2,'#983f18']])oval(a,0,r*.65*k,r*k,col)
 ln(a+.1*r,.2*r,a+.31*r,.86*r,'#532108',1.4)
 c.restore()
}
function campFlame(x,y,scale,hearth=false){
 const t=reduceIdle?.matches?0:clock
 c.save();c.translate(x,y);c.scale(scale,scale)
 glow(0,-16,65,'#ff9404ae')
 if(!hearth){
 for(let j=0;j<11;j++){
  const a=j*TAU/11,u=cos(a)*32,v=sin(a)*12
  ring(u,v,8.3,6.8,'#271515','#604645',2)
  oval(u-1,v-1.7,6.5,3.9,j%3?'#b07b54':'#c89662')
  oval(u-1,v-3.5,3.7,1.6,'#ffcc77')
 }
 oval(0,0,26,8,'#471411')
 campLog(-1,-6,54,5.8,.31);campLog(3,-6,53,5.6,-.36)
 }
 glow(0,-10,37,'#ff4504')
 for(const [dx,sz,lean] of [[-10,.72,-8],[10,.78,7],[0,1,0]]){
  const a=t*6+dx
  c.save();c.translate(dx,-7);c.scale(sz,sz*(1+.08*sin(a)))
  const tip=lean+5*sin(a*.79)
  c.beginPath()
  c.moveTo(-2,1)
  c.bezierCurveTo(-27,-6,-11,-27,-16,-40)
  c.quadraticCurveTo(-10,-38,-9,-26)
  c.bezierCurveTo(0,-37,tip-10,-50,tip,-63)
  c.bezierCurveTo(tip-1,-45,19,-39,12,-23)
  c.quadraticCurveTo(16,-26,18,-32)
  c.bezierCurveTo(24,-15,17,-1,-2,1)
  c.closePath();c.strokeStyle='#85230a';c.lineWidth=3;c.stroke()
  c.fillStyle=grad(0,-59,0,0,['#ff5407','#ff8300','#ffdf15','#fff1a0']);c.fill()
  poly([-9,-2,-13,-20,-6,-14,tip*.45,-40,8,-16,14,-23,10,-5,0,0],'#fff570')
  poly([-5,-4,0,-23,6,-4,0,-1],'#fffed4')
  c.restore()
 }
 for(let j=0;j<12;j++){
  const u=(t*.67+j*.379)%1
  const dx=sin(j*17+u*4)*(18+u*11),dy=-28-u*66
  c.globalAlpha=1-u;dia(dx,dy,1.6+j%3*.47,j%2?'#fff57d':'#ff7400')
 }
 c.restore()
}
const campLines=[
 '“One putt is all I need.”',
 '“I hope you brought a spare tree.”',
 '“Fancy a little skip across the pond?”',
 '“Let’s see how far that ball can fly.”',
 '“I know a shortcut through the tall grass.”'
]
const campReplies=[
 '“Watch the break on that last putt.”',
 '“You take the fairway. I’ll take the trees.”',
 '“Last one to the green’s a tadpole.”',
 '“Give me room on the tee.”',
 '“Then we ride at first light.”'
]
function campPortrait(id,x,y,accepted){
 const t=reduceIdle.matches?0:clock
 const u=t&&accepted?clamp((t-greetingTime)/.82,0,1):1
 const crest=sin(u*PI)
 c.save();c.translate(x,y)
 ring(0,0,183,183,'#542718','#c0792e',4)
 ring(0,0,175,175,'#ffe3a3','#122635',3)
 c.save();c.beginPath();c.arc(0,0,173,0,TAU);c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(assets[spriteBook.woodGrove],516,4,504,504,-174,-174,348,348)
 rect(-174,-174,348,348,grad(0,-174,0,174,['#0d172a3d','#11102d8c','#59280b99']))
 glow(-85,70,193,'#ff9c3379')
 for(let j=0;j<20;j++){
  const a=sin(t*.81+19*j),b=cos(t*1.12+18*j)
  const px=sin(j*19)*162+a*10,py=cos(j*3)*130+b*13
  glow(px,py,5+3*a,'#fce4628c');dia(px,py,1.2+.7*b,'#ffeda9b9')
 }
 const h=[249,247,233,257,246][id-3]
 gladeShadow(11,103,139,32,'#180d1bea')
 seatedGuest(id,12,110,h)
 c.save();c.globalCompositeOperation='screen'
 glow(-105,68,139+8*sin(10*t),'#fa731c6e')
 glow(-76,71,84+6*sin(6*t),'#ffad2d52')
 c.restore()
 campFlame(-114,132,1.22+.09*crest)
 if(crest>0){
  for(let j=0;j<18;j++){
   const a=j*2.4,s=78+71*sin(j*7)
   const px=-105+u*(104+cos(a)*s),py=89+u*(sin(a)*s-130)
   emberGleam(px,py,2+j%4,crest)
  }
 }
 c.restore()
 if(crest>0){
  c.beginPath();c.arc(0,0,179,PI*.73,PI*.73+u*TAU)
  c.strokeStyle='#fff2ac';c.lineWidth=3.5;c.stroke()
  emberGleam(179*cos(PI*.73+u*TAU),179*sin(PI*.73+u*TAU),15,crest)
 }
 c.restore()
}
function campPanel(){
 const id=campGuest()
 if(!id){leaveStall();return}
 const {x,y,m}=counter('Campfire challenge'),right=m+205,left=m-264
 const ix=layoutIndex(nextTee()),next=holes[ix],bet=S.challenge
 const [name,skill]=golfers[id]
 const center=y+333
 campPortrait(id,left,center,bet)
 const title=['Elf','Orc','Frog Prince','Highland Minotaur','Knight'][id-3]
 ledgerFrame(left-125,y+461,250,48,false,false,2)
 brassType(title,left,y+485,20,215)
 paperHeading(name,left,y+556,33,404,'center',bookRed)
 txt(bet?'Challenge accepted':'Campfire rival',left,y+596,20,bookTeal,'center',1)
 paperHeading('Hole '+holeLabel(ix)+'   •   '+next.name,right,y+162,31,486,'center')
 txt((advancing()?next.region+'   •   ':'')+'Par '+next.par+'    •    '+holeCharacter(next),right,y+207,21,bookTeal)
 rule(right-229,y+244,458)
 ledgerText((bet?campReplies:campLines)[id-3],right,y+282,21,bet?bookTeal:bookInk,'center',0,700,477)
 txt('Fewest strokes wins the next hole.',right,y+334,21,bookInk)
 paperTray(right-235,y+373,470,109,false,true)
 const again=P.relics.includes(id)
 relicIcon(id,right-187,y+427,60)
 paperHeading(relicName(id),right-142,y+408,24,334,'left',bookRed)
 txt(again?'Already active  •  Win another mark':skill,right-142,y+449,17,bookInk,'left')
 txt('Tie for 25 gold. A loss costs nothing.',right,y+519,19,bookTeal)
 if(bet)ledgerText(voices[heroId()][4],right,y+495,16,bookTeal,'center',1,700,451)
 if(!bet)btn(right-214,y+555,428,67,'Accept challenge',placeChallenge,true,23)
 else btn(right-214,y+555,428,67,'Go to the tee',()=>{leaveStall();departMarket()},true,22)
 rule(x+29,y+649,1010)
 btn(x+46,y+669,211,55,'Next hole map',scoutTee,false,18,'M')
 ledgerText(bet?'You can still shop before teeing off.':again?'Free entry. Your relic stays active.':'Win to keep the relic for the rest of the run.',x+501,y+697,17,bookInk,'center',0,700,436)
 btn(x+740,y+669,284,55,bet?'Back to the Glade':'Pass for now',leaveStall,false,19,'Esc')
}

// Five little enamel pieces share the same metalwork in the offer, HUD and bag.
function relicIcon(id,x,y,size){
 const tint=['#35946a','#b54726','#9760d3','#ab4a25','#295d99'][id-3]
 c.save();c.translate(x,y);c.scale(size/60,size/60)
 ring(0,2,28,28,'#30172b','#76421b',3)
 ring(0,0,26,26,'#ffcb55',grad(0,-24,0,24,[tint,'#231837']),2)
 const jewel=(pts,col)=>{poly(pts,col);brush(1.2,'#35152b')}
 c.lineCap='round';c.lineJoin='round'
 if(id===3){
  jewel([-15,13,-12,-5,0,-14,18,-18,14,1,1,13],'#69f2bb')
  poly([-13,12,18,-18,3,8],'#1b8754');ln(-16,17,8,-8,'#eeffe3',2)
 }else if(id===4){
  ln(-13,16,9,-15,'#fbc07d',6)
  jewel([-4,-16,4,-13,15,-8,18,2,9,10,4,1,-8,-9],'#d4e4ff')
  poly([18,2,9,10,5,4,14,-1],'#7e94b5')
 }else if(id===5){
  jewel([-18,-11,-7,-3,0,-17,7,-3,18,-11,12,12,-12,12],'#fec62e')
  ln(-10,7,10,7,'#fff69e',2);dia(0,0,5,'#de2352')
 }else if(id===6){
  jewel([-14,-18,-7,-5,4,0,16,-10,18,0,11,13,-2,16,-13,9,-18,-3],'#ffcd74')
  poly([-16,1,-4,10,11,9,2,15,-10,11],'#c97336');ln(4,-1,15,8,'#fff389',3)
 }else{
  jewel([-16,-12,0,-18,16,-12,14,4,0,19,-14,4],'#dde6fa')
  poly([0,-15,14,-10,11,4,0,15],'#7695c4');star(0,-2,11,'#ffa921');dia(0,-2,5,'#fff8b4')
 }
 c.restore()
}
function relicShelf(panel){
 const m=W/2,y=panel(820,694,'Your relics')
 txt('Win a campfire challenge to carry its power for the rest of the run.',m,y+125,18,bookInk)
 for(const [i,id] of campRivals.entries()){
  const top=y+161+i*86,active=P.relics.includes(id)
  paperTray(m-353,top,706,79,false,active)
  c.save();if(!active)c.globalAlpha=.5
  relicIcon(id,m-307,top+39,56);c.restore()
  paperHeading(relicName(id),m-261,top+25,21,224,'left',bookRed)
  txt(golfers[id][1],m-261,top+54,17,bookInk,'left')
  txt(active?'Active   •   '+P.victories[id]+(P.victories[id]===1?' win':' wins'):golfers[id][0],m+319,top+40,18,active?bookTeal:bookInk,'right')
 }
 txt('Repeat wins add a victory mark. Each power applies once.',m,y+636,17,bookInk)
}
