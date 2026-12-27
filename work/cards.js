// Keep the original frames, cost shields and scrolls. All card views share one
// undecorated parchment panel, including alternate and enchanted prints.
const cardFaces=new Map()
// Each atlas holds four full-bleed scenes. The shared print and the two
// golfer editions have different poses, even under the same title.
const originalScenes=[1,2,3,4,5,6,7,8,9,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,45,46,47,48]
const fieldPair=[32,35]
const archiveSlots=[30,31,33,34,36,37,38,39,40,41]
const characterPrints=[1,2,4,5,8,10,13,15,17,19,22,23]
function sceneForPrint(id,h){
 if(h===0||h===2){
  const alt=characterPrints.indexOf(id)
  if(alt>=0)return (h===0?32:44)+alt
  if(id===6||id===27)return 56+h+Number(id===27)
 }
 return originalScenes.indexOf(id)
}
function scenePlate(id,h){return 473+floor(sceneForPrint(id,h)/4)}
// Leave breathing room below the arch of the title scroll. A few
// compositions have a high focal point, most notably Fireball's hawk.
const sceneDrop={0:25,3:20,7:29,9:32,10:65,11:18,13:23,15:24,17:25,20:25,21:21,22:25,23:17,24:25,27:28,29:23,31:23,33:22,34:21,35:17,37:20,38:20,39:22,40:20,41:18,42:17,44:25,45:22,46:22,47:20,48:28,49:19,51:20,52:23,53:20,54:22,55:18}
function paintOriginal(id,h){
 const slot=sceneForPrint(id,h)
 if(slot<0)return
 portraitWindow(assets[scenePlate(id,h)],slot%4,2,2,sceneDrop[slot]||11)
}
function cardPrint(value,x,y,size,width,color='#160e09',stroke=2){
 c.save();c.translate(x,y);c.textBaseline='middle';c.textAlign='center'
 c.fillStyle=color;c.strokeStyle=color;c.lineWidth=stroke;c.lineJoin='round'
 c.font='bold '+size+'px Georgia,"Times New Roman",serif'
 c.scale(min(1,width/max(1,c.measureText(value).width)),1)
 if(stroke)c.strokeText(value,0,0)
 c.fillText(value,0,0);c.restore()
}
function portraitWindow(img,index,cols=4,rows=3,drop=0){
 const w=img.width/cols,h=img.height/rows
 c.save();c.beginPath()
 c.moveTo(60,247);c.lineTo(79,189);c.lineTo(149,242);c.lineTo(149,206)
 c.quadraticCurveTo(402,130,664,206)
 c.lineTo(643,233);c.lineTo(661,245);c.lineTo(692,241)
 c.lineTo(692,645);c.lineTo(60,645);c.closePath();c.clip()
 const sx=index%cols*w+4,sy=floor(index/cols)*h+4
 const head=drop>11?min(48,h*.1):0
 const height=491-min(drop,16),band=height*head/(h-8)
 if(head)c.drawImage(img,sx,sy,w-8,head,59,167,635,drop-9+band)
 c.drawImage(img,sx,sy+head,w-8,h-8-head,59,157+drop+band,635,height-band)
 c.restore()
}
function tintFrame(h){
 if(h===1)return
 const a=sampleArtwork(750,1050)
 if(!a){
  // Match the golfer's trim without reading or tinting the illustration.
  c.save();c.globalCompositeOperation='source-atop'
  c.lineJoin='round'
  c.beginPath()
  for(const [x,y] of [[19,51],[42,20],[112,20],[143,30],[696,30],[731,62],[731,982],[695,1017],[432,1017],[410,1031],[342,1031],[317,1017],[59,1017],[19,986]])c.lineTo(x,y)
  c.closePath();brush(12,h===3?'#8729ba':h===0?'#9d2316':'#245cb4')
  c.restore();return
 }
 const data=a.data
 // Walk only the narrow strips of green frame. Reading every pixel of
 // the portrait and testing it for exclusion made a cold deal expensive.
 const red=h===0
 function band(start,end){
  for(let i=start*4;i<end*4;i+=4){
   const r=data[i],g=data[i+1]
   if(g<=r*.97||g<=data[i+2]||g<9)continue
   if(h===3){data[i]=g*1.38;data[i+1]=g*.5;data[i+2]=g*1.94;continue}
   data[i]=red?g*1.65:g*.44
   data[i+1]=red?r*.49:g*.97
   data[i+2]=red?g*.39:g*1.81
  }
 }
 for(let y=0;y<1050;y++){
  const row=750*y
  // Keep even antialiased descenders inside the unmodified text area.
  // A low Clutch line can reach row 960, including the edge of its ink.
  if(y<59||y>=644&&(y<682||y>=980)){band(row,row+750);continue}
  band(row,row+(y<225?147:59))
  band(row+692,row+750)
 }
 c.putImageData(a,0,0)
}
function cardFace(card,v,h=heroId()){
 if(isHex(card.id))h=3
 else if(h>2)h=1
 const id=card.id,foil=foilOn(id),key=h+'-'+printId(card)+'-'+v+(foil?'F':'')
 if(cardFaces.has(key))return cardFaces.get(key)
 const face=make(750,1050,()=>{
  if(isHex(id))return witchFront(id)
  const [n,price]=spells[id],im=assets[groveCard(id)?81:id>=45?307+(id-45):id<30?80+id:81]
  c.imageSmoothingEnabled=true
  c.beginPath()
  const outline=[11,49,37,11,112,11,140,23,702,23,739,58,739,988,699,1024,52,1024,11,987]
  for(let i=0;i<outline.length;i+=2)c.lineTo(outline[i],outline[i+1])
  c.closePath();c.clip();c.drawImage(im,0,0,750,647,0,0,750,647)
  if(groveCard(id))groveFront(id,v,im)
  else if(id>=30&&id<42){
   if(fieldPair.includes(id)){
    const i=2*h+fieldPair.indexOf(id)
    portraitWindow(assets[488],i,2,3,[15,13,28,17,21,20][i])
   }else portraitWindow(assets[113+h],archiveSlots.indexOf(id),5,2)
   // Unprinted parchment immediately above the old effect.
   c.drawImage(im,179,697,396,50,174,70,459,78)
   groveLettering(n,395,122,69,448)
  }else paintOriginal(id,h)
  printEffects(id)
  if(!groveCard(id)&&(v!==price||id>=30&&id<42)){
   c.drawImage(im,49,42,10,60,45,43,68,85)
   cardPrint(v>8?'×':String(v),79,90,89,67,'#fff2d4',1)
  }
  if(!groveCard(id)&&foil&&masteryArt[id]!=null)portraitWindow(assets[470],masteryArt[id],3,2)
  tintFrame(h);foilStamp(id,foil);illuminate(card)
 })
 if(cardFaces.size>=36)cardFaces.delete(cardFaces.keys().next().value)
 cardFaces.set(key,face)
 return face
}

// Rules are shared by the hand, deck, choice prompts and marshal.
// Index by spell, since Draw can mean either a shot shape or a new card.
const cardTerms={
 ...wildwoodRules,
 Curse:'Active while in hand. Pay its Focus cost to discard it. It can return on a reshuffle. Only the fountain removes it from your deck.',
 Thorncup:'A direct hit still drops into the cup. The one-putt ring stays sealed even with a bonus.',
 Distance:'Each percentage uses the club’s original Distance. Only Spread effects change the ring.',
 Carry:'The distance your ball flies before it lands. Roll and hops come after that.',
 Spread:'Add all Spread changes using the club’s original ring radius. Distance has no effect on it.',
 Scramble:'When all balls stop, click a glowing ball to keep it. Mirrorbane forces the farthest lie, even after a hole-out.',
 Bullseye:'Each stack doubles the cup radius for this shot. Two stacks make it four times as wide. The one-putt boundary moves out with the rim.',
 'Recall':'Choose any cards to discard, then draw the same number. Cards you keep retain their discounts.',
 Draw:'Take cards from your deck. If it runs out, shuffle the discard pile and keep drawing.',
 Topple:'Each charge lets this shot pass through one obstacle in its way.',
 Hop:'Each bounce travels '+hopYards+' yards forward. Hop works on water too.',
 Focus:'Spend the blue gems to play cards. Your Focus refills for every new shot.',
 Exile:'Set this card aside for the rest of this hole. It returns on the next tee.',
 Gold:'Spend gold in the Glade between holes to improve your deck and equipment.',
 Discount:'Cards already in your hand cost one less Focus this turn, down to zero.',
 Discard:'Spent cards and unused cards go here after your swing. They can be drawn again.',
 Fade:'Curve the flight 25 yards to the right of your line to bend around obstacles.',
 'Draw shot':'Curve the flight 25 yards to the left of your line to bend around obstacles.',
 Stinger:'Fly lower and roll farther. Watch for obstacles you would normally clear.',
 Rough:'Long grass normally costs 20% Distance and adds 20% Spread. Mud and deep snow cost more Distance. Ignore rough cancels both penalties.',
 'Next swing':'The bonus applies to the shot after this one. It lasts for one swing.',
 'Foot Wedge':'Choose a playable spot 10 yards to the left or right without taking a stroke.',
 Mulligan:'Return to your previous lie and undo the stroke and penalties. Keep your current hand.',
 Apex:'The highest point of the flight. More height helps clear obstacles.',
 'One-putt radius':'Finish on the green inside the cream ring for one putt. It starts 5 yards from the pin and expands with the rim.',
 Sand:'A bunker normally costs 40% Distance and adds 40% Spread. Deep sand costs 45% Distance. Ignore sand cancels both penalties.',
 'Bank Focus':'Save up to two unused Focus into the next shot, on top of your usual refill.',
 Poison:'Poison cuts distance by 30% and adds 30% spread. Cure it before swinging to remove both penalties.',
 Lifeline:'In water, cancel the penalty stroke. Replay from the same spot. The swing still uses one hit.',
 'Prior play':'Each card you played before this one on the same turn adds 8% distance, up to 24%.'
}
const spellTerms=[
 '', 'Distance','Spread','Scramble','Draw|Spread','Draw','Topple','Hop','Distance|Spread','Focus|Exile','Spread','',
 'Distance|Spread','Gold|Exile','Hop','Distance','Hop|Draw','Hop|Spread','Discount','Discard|Exile','Fade','Draw shot',
 'Stinger','Draw','Rough','Next swing','Scramble','Foot Wedge','Draw|Rough','Mulligan','Apex','One-putt radius',
 'Distance|Spread','Sand|Focus','Bank Focus|Exile','Discard|Exile','One-putt radius','Poison|Draw|Exile','Discard|Draw|Exile',
 'Lifeline','Distance|Draw','Prior play','','','',
 'Distance|Spread','Recall|Draw','Bullseye','Bullseye|Spread',
 ...groveSpecs.map(card=>card.terms),
 'Curse|Distance','Curse|Spread','Curse|Thorncup'
]
let keywordHint=null
function keyLines(words,width){
 const lines=[]
 let line=''
 for(const word of words.split(' ')){
  const next=line?line+' '+word:word
  if(line&&c.measureText(next).width>width){lines.push(line);line=word}
  else line=next
 }
 if(line)lines.push(line)
 return lines
}
function drawKeywords(){
 if(!keywordHint)return
 const {card,x,y,w,h,hand}=keywordHint
 const terms=spellTerms[card.id]
 if(!terms)return
 if(hand&&!screen&&fieldTerms(card))return
 const width=349
 c.save();c.font='600 18px "Trebuchet MS",Arial,sans-serif'
 const rows=terms.split('|').map(term=>[term,keyLines(cardTerms[term],width-52)])
 const advice=hand&&groveCard(card.id)?trialHint(card):''
 if(advice)rows.unshift(['This play',keyLines(advice,width-52)])
 const height=34+rows.reduce((n,r)=>n+40+r[1].length*22,0)
 let left=clamp(x+w/2<W/2?x+w+16:x-width-16,12,W-width-12)
 let top=clamp(y+min(h*.14,30),14,H-18-height)
 // Keep all three reward faces and their controls readable side by side.
 if(screen==='tally'){
  left=clamp(x+(w-width)/2,12,W-width-12)
  top=max(12,y-height-16)
 }
 if(hand){
  // Keep the explanation clear of both the enlarged card and the golfer.
  const b=screenPos(P.ball)
  if(left<b.x+64&&left+width>b.x-64&&top<b.y+23&&top+height>b.y-84){
   const outside=left>x?b.x+64:b.x-64-width
   if(outside>=251&&outside+width<=W-226)left=outside
   else if(b.y+23+height<=H-18)top=b.y+23
   else top=max(14,b.y-height-84)
  }
 }
 ledgerFrame(left,top,width,height,false,true)
 let v=top+33
 for(const [title,lines] of rows){
  dia(left+28,v,5,rustInk)
  ledgerText(title,left+43,v,21,rustInk,'left',1)
  v+=27
  for(const line of lines){
   ledgerText(line,left+24,v,18,oakInk,'left',0,600,width-48)
   v+=22
  }
  v+=13
 }
 c.restore()
}

// These effects refer to individual physical cards. Neither timestamps
// nor screen coordinates enter a save, the undo stack or the shot RNG.
const dealtCards=new WeakMap(),handPlaces=new WeakMap()
let playedCards=[]
function takeCard(card,index=0){
 P.hand.push(card)
 handMotion.delete(card)
 if(assets.length&&!reduceIdle?.matches)dealtCards.set(card,{at:clock,index})
}
// Compare the resolved shot. Forecasts and animation must never draw a
// card, advance the seed or leak a future result into the hand.
let castChange=null
function cardValues(){
 const s=stats()
 return {club:P.club,wind:s.drift,bend:P.fx.curve,safe:s.safe,power:s.effort,short:s.short,
  Distance:s.short?null:s.range,Spread:s.radius,Hop:s.hops,Topple:s.ignore,
  Balls:1+s.echo+Number(s.mirror),Focus:P.focus,Gold:P.gold,
  Wind:feltWind(s),Slide:s.slide,Forced:Number(s.farthest),Fetter:Number(s.fettered),'3 putts':Number(s.blood),Tax:Number(s.tax),
  'One putt':s.puttRadius,Cup:holeRadius(),Hand:P.hand.length,
  'Next shot':P.warm||0}
}
function markCast(before,id,back=false,word=''){
 if(!before||isRival()||!spells[id]){castChange=null;return}
 const after=cardValues(),rows=[]
 function add(label,quality=0,unit='',scale=1){
  const a=before[label],b=after[label]
  const toggle=['Forced','Fetter','3 putts','Tax'].includes(label)
  const show=n=>toggle?(n?'On':'Off'):label==='One putt'&&!n?'Off':Number((n*scale).toFixed(unit===' yd'?1:2))+unit
  if(a==null||b==null||show(a)===show(b))return
  rows.push({label,a:show(a),b:show(b),good:Math.sign((b-a)*quality)})
 }
 add('Distance',0,' yd');add('Spread',-1,' yd')
 add('Wind',-1,' mph');add('Slide',-1,' yd')
 add('Forced',-1);add('Fetter',-1);add('3 putts',-1);add('Tax',-1)
 add('Hop');add('Topple',1);add('Balls',before.Forced||after.Forced?-1:1)
 add('Gold',1);add('Cup',1,' yd');add('One putt',1,' yd')
 add('Next shot',1,'%',100)
 if(after.Hand!==before.Hand+(back?1:-1))add('Hand')
 add('Focus')
 castChange={owner:P,shot:P.fx,start:clock,rows,before,after,id,back,word,pending:!!screen}
}
function activeChange(){
 const r=castChange
 if(!r||screen||isRival()||flight||journey||overview||r.owner!==P||r.shot!==P.fx)return
 if(r.pending){
  markCast(r.before,r.id,r.back,r.word)
  return castChange
 }
 if(clock-r.start>=2.2||r.after.club!==P.club)return
 const st=stats()
 if(r.after.power===st.effort&&r.after.short===st.short)return r
}
function castReceipt(limit){
 const r=activeChange()
 if(!r||!r.rows.length||handCheck||hoverCard>=0)return
 const {y}=railNote(),w=232,step=22,rows=r.rows,h=49+step*rows.length
 // Short receipts use the gap under the odds. If it is full, place the
 // receipt clear of the grip, active spells and cards.
 const beside=y-11-h<limit
 const x=beside?W-262-w:W-249,bottom=beside?handTop()-70:y-11
 const t=clock-r.start,u=reduceIdle.matches?1:easeBetween(t,0,.16)
 c.save();c.translate(x,bottom-h-(1-u)*6)
 c.globalAlpha=u*(reduceIdle.matches?1:1-easeBetween(t,1.8,2.2))
 ledgerFrame(0,0,w,h,false,true)
 if(r.word)conditionSeal(20,21,9,r.word,true)
 const title=(r.back?'Undo  ·  ':isHex(r.id)?'Discarded  ·  ':'')+spells[r.id][0]+(r.word?'  ·  '+r.word:'')
 ledgerText(title,w*.5+(r.word?8:0),21,16,r.word?wordMarkColors[r.word][1]:rustInk,'center',1,700,w-(r.word?46:34))
 insetRule(12,36,w-24,false)
 for(const [j,row] of rows.entries()){
  const y=49+step*j,col=row.good>0?'#095838':row.good<0?'#9c2119':fernInk
  fieldText(row.label,16,y,15,70,oakInk,'left')
  fieldText(row.a,137,y,14,50,'#583722','right',600)
  ln(143,y,153,y,col,1.6);poly([150,y-4.5,156,y,150,y+4.5],col)
  fieldText(row.b,215,y,15,55,col,'right',800)
 }
 c.restore()
}
function statAccent(label,x,y,w){
 const r=activeChange()
 if(!r)return
 const row=r.rows.find(a=>a.label===label)
 if(!row)return
 const dt=clock-r.start
 const t=reduceIdle.matches?1:1-easeBetween(dt,.71,1.56)
 if(t<=0)return
 const col=row.good>0?'#208257':row.good<0?'#b33528':'#ad660e'
 c.save();c.globalAlpha=.16*t
 box(x,y-10,w,20,col,4)
 c.globalAlpha=t
 box(x,y-7,3,14,col,1.5)
 c.restore()
}
function startCast(card,i,v,word){
 if(!assets.length||isRival()||reduceIdle?.matches)return
 const w=handWidth()
 const place=handPlaces.get(card)||{x:W/2+(i-(P.hand.length-1)/2)*(w+8),y:H-w*.68-23,w,h:w*1.374,a:0}
 handRest={x:mx,y:my}
 playedCards.push({...place,id:card.id,word,cost:v,owner:P,slot:rackHistory().length,start:clock,pic:cardFace(card,v),color:isHex(card.id)?witchColor[card.id-firstHex]:theme[spells[card.id][4]],duration:quickPlay()?.4:.62})
}
function castEffects(){
 if(!playedCards.length)return
 if(reduceIdle.matches||flight||screen||journey||overview){playedCards=[];return}
 playedCards=playedCards.filter(q=>q.owner===P&&clock-q.start<q.duration)
 for(const q of playedCards){
  const t=clamp((clock-q.start)/q.duration,0,1)
  const target=rackCell(max(q.slot,rackHistory().length-5))
  const trajectory=t=>{
   const fly=easeBetween(t,.16,.84)
   const lift=easeBetween(t,0,.21)*(1-fly)
   return [q.x+(target.x-q.x)*fly,q.y+(target.y-q.y)*fly-39*lift-71*sin(PI*fly),fly,lift]
  }
  const [x,y,fly,lift]=trajectory(t)
  c.save()
  for(let k=1;k<=7;k++){
   const [u,v]=trajectory(max(0,t-k*.024))
   c.globalAlpha=(1-k/8)*sin(PI*fly)
   star(u+11*sin(k*4),v+14*cos(k*5),k%2?5:3,k%3?'#ffefaa':q.color)
  }
  c.restore()
  if(fly<1){
   const size=(1+.072*lift)*(1-(1-32/q.w)*fly)
   c.save();c.translate(x,y);c.rotate(q.a*(1-lift)*(1-fly)+.16*sin(PI*fly))
   c.globalAlpha=1-easeBetween(fly,.90,1)
   glow(0,0,q.w*size*.84,q.color+'8f')
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.scale(size,size)
   if(q.exhaust&&fly>.3){
    // Shed little glowing strips of parchment into the exile pile.
    const fade=easeBetween(fly,.31,.95)
    for(let j=0;j<12;j++){
     const d=(j-6)/6
     c.save();c.translate(12*fade*sin(j*7),-fade*(d*16+33))
     c.globalAlpha=(1-fade)**.6
     c.drawImage(q.pic,0,j*q.pic.height/12,q.pic.width,q.pic.height/12,-q.w/2,d*q.h/2,q.w,q.h/12+.4)
     star(13*cos(j*2.4),d*q.h/2,4+3*fade,'#ffd785')
     c.restore()
    }
   }else {
    c.drawImage(q.pic,-q.w/2,-q.h/2,q.w,q.h)
    if(q.word)handRunes(q.id,q.w,q.h,q.word,true)
   }
   c.restore()
  }
  if(t>.68){
   const k=easeBetween(t,.68,1)
   c.save();c.globalAlpha=sin(PI*k)
   ring(target.x,target.y,16+19*k,16+19*k,'#ffe587',null,2.1)
   if(q.word)conditionSeal(target.x,target.y,12+5*k,q.word,true)
   for(let i=0;i<5;i++){
    let a=i*TAU/5+.7,r=17+k*18
    star(target.x+cos(a)*r,target.y+sin(a)*r,4,'#fffacb')
   }
   c.restore()
  }
 }
}
// A tree quote advertises its tier. Hidden mixed draws and normal hands
// keep the neutral star so the back never gives away a specific card.
const suitStars={
 common:['#ffd681','#a9592b','#71341b','#e69754'],
 uncommon:['#fdfeff','#d4dde7','#798698','#ffffff'],
 rare:['#95f5ff','#2583ff','#1745a2','#83ddff']
}
const starNames={common:'Common',uncommon:'Uncommon',rare:'Rare',legendary:'Legendary'}
function tierStar(x,y,tier,r){
 const [edge,body,shade,light]=suitStars[tier]||['#fff2ab','#ffc62d','#c45319','#fffadb']
 c.save();c.translate(x,y);c.scale(r/16,r/16);c.lineJoin='round'
 ring(0,1,15.6,15.6,'#321923','#151629',2.2)
 ring(0,0,14.5,14.5,edge,grad(0,-14,0,14,['#523332','#241627','#131326']),1.4)
 c.beginPath();c.arc(0,0,12.5,3.62,4.36);brush(1,light)
 star(0,0,9.4,body);brush(1.5,edge)
 for(let j=0;j<4;j++){
  c.rotate(PI/2)
  poly([0,0,0,j%2?-11.7:-9,2.9,-2.9],j>1?light:shade)
 }
 dia(0,0,3.6,shade);dia(0,-.6,2.5,light);c.restore()
}
function dealBack(w,h,tier=''){
 box(-w/2,-h/2,w,h,'#2a190f',11)
 box(-w/2+3,-h/2+3,w-6,h-6,'#dda24e',9)
 box(-w/2+6,-h/2+6,w-12,h-12,grad(0,-h/2,0,h/2,['#153f49','#153144','#081629']),8)
 for(const i of [-1,1])for(const j of [-1,1])dia(i*(w/2-16),j*(h/2-16),5,'#ffd681')
 ring(0,0,w*.34,w*.34,'#e9ad59','#0e2236',2)
 for(let i=0;i<12;i++)dia(cos(i*PI/6)*w*.29,sin(i*PI/6)*w*.29,2.5,'#ffda82')
 const colors=suitStars[tier]
 if(!colors){star(0,0,w*.24,'#ffe08d');dia(0,0,w*.10,'#58b6bd');return}
 const [rim,body,shade,light]=colors,s=w*.263
 star(0,0,s,rim);brush(w*.034,rim)
 star(0,0,s,body)
 for(let i=0;i<4;i++){
  const u=i%2?s:s*1.28
  c.save();c.rotate(i*PI/2)
  poly([0,0,0,-u,s*.29,-s*.29],i<2?light:shade)
  c.restore()
 }
 dia(0,0,w*.092,shade)
 dia(0,0,w*.065,light)
}
// One reusable reading-size print per face. Avoid reducing a 750px
// illustration from scratch for every card in the fan on every frame.
const handPrints=new WeakMap()
function handTexture(pic,w){
 if(w*canvas.width/W>392)return pic
 let small=handPrints.get(pic)
 if(!small){
  small=make(392,549,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(pic,0,0,392,549)
  })
  handPrints.set(pic,small)
 }
 return small
}
// A lit rune is a bonus the player can use right now. This lives on the
// hand layer so a reward, the shop and a hidden card never predict a cast.
const wordMarkColors={
 Lead:['#feac3f','#982815','#fff19c'],
 Clutch:['#80eaff','#163d9b','#eafcff'],
 Rescue:['#9fec8d','#115731','#f7ffc6']
}
const wordMarkRows=new Map()
function conditionSeal(x,y,r,word,lit){
 const [base,ink,shine]=wordMarkColors[word]
 c.save();c.translate(x,y);c.scale(r/12,r/12)
 c.lineJoin='round';c.lineCap='round'
 if(lit){
  glow(0,0,21,base+'c0')
  ring(0,1,12,12,'#42201a','#57220e',1.5)
  ring(0,0,11.4,11.4,'#ffde83',grad(0,-11,0,10,[base,ink,ink]),1.3)
 }else ring(0,0,10.8,10.8,'#805729','#b27b382b',1.55)
 const col=lit?shine:'#91643a'
 if(word==='Lead'){
  // Rising sun.
  ln(-6,3,6,3,col,1.8);ln(-3.4,6,3.4,6,col,1.55)
  c.beginPath();c.arc(0,2.5,4.05,PI,TAU);c.fillStyle=col;c.fill()
  for(let i=-2;i<=2;i++)ln(5.75*sin(i*.61),2-5.75*cos(i*.61),8*sin(i*.61),2-8*cos(i*.61),col,1.5)
 }else if(word==='Clutch'){
  // Last Focus gem.
  poly([0,-7,5.8,-2,0,7.5,-5.8,-2],col)
  poly([-3.7,-1.6,3.1,-1.6,0,4.2],lit?base:'#f3d193')
 }else{
  // Oak sprout.
  c.beginPath();c.moveTo(-4,5.1);c.quadraticCurveTo(-9,-4,6,-6)
  c.quadraticCurveTo(6.5,6,-4,5.1);c.fillStyle=col;c.fill()
  ln(-5.3,6,2.8,-2.7,lit?ink:'#ffd48e',1.6)
 }
 c.restore()
}
function handRunes(id,w,h,word,lit){
 const band=wordMarkRows.get(id)
 if(!band)return
 const y=h*(band.y/1050-.5),r=w*.039
 // Stay in the margin of the text panel. A filled medallion with a
 // second sparkle reads differently from the etched inactive mark.
 c.save()
 conditionSeal(-w*.401,y,r,word,lit)
 if(lit){
  const [base,ink,shine]=wordMarkColors[word]
  star(w*.396,y,r*.85,ink)
  star(w*.396,y,r*.52,shine)
 }
 c.restore()
}
// Hang the key from the lower frame. Even four lines of effects end at
// 961 / 1050. Keep the entire tab within the print's own exposed slot
// when another card fans across it or the reading view grows sideways.
function handKeyBox(i,w,h,angle,cx,poses){
 const size=min(24,.155*w),y=h/2-.17*size
 const p=poses?.[i]
 if(!p)return {x:0,y,size}
 const limit=min(p.x+p.w,poses[i+1]?.x??Infinity)
 const center=cx-y*sin(angle),pad=size*.6+4
 const slot=clamp(center,p.x+pad,limit-pad)
 const x=clamp((slot-center)/cos(angle),pad-w/2,w/2-pad)
 return {x,y,size}
}
// Paint the hand price over the existing top-left pennant. The printed
// illustration, reward card, and large library view remain untouched.
function handPrice(card,v,w,h,ready,hot,active){
 const cut=v<spells[card.id][1],curse=isHex(card.id),free=v===0
 const edge=ready?(active||cut||free?'#97fadb':'#ffe08b'):hot?'#ffa66c':'#a59880'
 const r=clamp(w*.068,9.5,17)
 const x=-w/2+max(r+1,w*.105),y=-h/2+max(r+1.7,h*.086)
 c.save();c.translate(x,y);c.lineJoin='round'
 const colors=!ready?['#5d4946','#382638','#271d27']:curse?['#783684','#441041','#290d33']:
  cut||free?['#2b987c','#06534a','#123736']:['#b62b24','#7b151b','#330e14']
 const edgePath=[-r,-r*.67,-.59*r,-r,r*.59,-r,r,-r*.67,r,.60*r,0,1.22*r,-r,.6*r]
 poly(edgePath,'#291111');brush(3.4,'#291111')
 poly(edgePath,grad(0,-r,0,r,colors));brush(1.35,edge)
 brassType(String(v),0,.035*r,r*1.52,r*1.51,ready?'#fffbd4':hot?'#ffbd9c':'#f4dfbf')
 c.restore()
}
function cardDraw(card,x,y,w,h,hot=false,hand=false,a=0,index=-1){
 const v=hand||screen==='exchange'?cost(card):spells[card.id][1],pic=cardFace(card,v)
 if(hot)keywordHint={card,x,y,w,h,hand}
 let cx=x+w/2,cy=y+h/2
 if(hand)handPlaces.set(card,{x:cx,y:cy,w,h,a})
 const key=hand&&index>=0&&index<8&&handKeyBox(index,w,h,a,cx,activeHand)
 const deal=(hand&&!screen||!hand&&screen==='lock')&&dealtCards.get(card)
 let flip=1
 if(deal){
  // Send each card from the actual draw pile. The lead card travels
  // farthest. A short stagger keeps the backs in deal order as they fan.
  const pace=quickPlay()?.68:1
  const t=((clock-max(deal.at,handStart))/pace-deal.index*.061)/.46
  if(t>=1||reduceIdle.matches)dealtCards.delete(card)
  else{
   if(t<=0)return
   if(hand&&!deal.flicked&&t>.12){
    deal.flicked=true
    if(t<.31)fieldSound('paper',.57,.96+.029*(deal.index%6),.24)
   }
   const u=1-easeBetween(t,0,1),arc=sin(PI*t),progress=easeBetween(t,0,.94)
   const from=deckOrigin()
   cx+=(from.x-cx)*u;cy+=(from.y-cy)*u-32*arc
   a-=.16*u+.11*arc
   const size=.18+.82*progress+.018*sin(PI*easeBetween(t,.64,1))
   w*=size;h*=size
   flip=-cos(PI*easeBetween(t,.20,.78))
  }
 }
 c.save();c.translate(cx,cy);c.rotate(a)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(hot){c.shadowColor='#ffea84';c.shadowBlur=18}
 else {c.shadowColor='#080915ae';c.shadowBlur=4;c.shadowOffsetY=4}
 if(flip<1)c.scale(max(.025,abs(flip)),1)
 if(flip<0){c.save();c.scale(w/168,h/230);dealBack(168,230);c.restore()}
 else{
  const ready=hand&&!castBlocker(card,v)
  const lit=ready&&activeWord(card,v)
  if(hand){
   // Reserve the magical outline for the card being read. Resting cards
   // use a narrow gilt edge. Unplayable cards keep their dark wash.
   c.shadowColor=hot&&ready?'#92f9e9':'#100b0ac9'
   c.shadowBlur=hot&&ready?16:6
   const trim=ready?hot?'#aefff0':lit?'#70efd5':grad(0,-h/2,0,h/2,['#ffe4a3','#b77722','#55321b']):hot?'#df834d':'#241629'
   const rim=hot?2.3:lit?1.4:0
   box(-w/2-rim,-h/2-rim,w+rim*2,h+rim*2,trim,10)
   c.shadowBlur=0;c.shadowOffsetY=0
  }
  c.drawImage(hand?handTexture(pic,w):pic,-w/2,-h/2,w,h)
  const word=hand&&groveSpecs[card.id-groveFirst]?.word
  if(word&&flip>.6)handRunes(card.id,w,h,word,lit)
  if(hand&&isHex(card.id)&&flip>.6)curseEdge(card.id,w,h,hot)
  if(hand&&!isHex(card.id)&&!ready&&!hot)box(1-w/2,1-h/2,w-2,h-3,'#120e2478',10)
  if(hand&&flip>.69)handPrice(card,v,w,h,ready,hot,lit)
  if(key&&flip>.7)insetKey(key.x,key.y,String(index+1),ready,key.size)
 }
 c.restore()
}
