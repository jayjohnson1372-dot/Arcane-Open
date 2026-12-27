// Insets echo the dark enamel in the compass. They preserve the silhouette
// of the course under floating labels and keep type legible on snow.
const enamelTones={
 tide:['#154f52','#112b38','#091b26','#9ef5db'],
 plum:['#4e3366','#2a2145','#16142c','#e6c3ff'],
 ember:['#873c30','#49202a','#251826','#ffcb99'],
 amber:['#74401f','#452624','#281922','#ffdb8e'],
 slate:['#273753','#15263d','#0e192b','#cbecff']
}
function enamel(x,y,w,h,tone='tide',bright=false){
 const [a,b,d]=enamelTones[tone]
 c.save()
 box(x-1,y+2,w+2,h+2,'#0a101b96',9)
 box(x,y,w,h,'#21141a',8)
 box(x+1.5,y+1.5,w-3,h-3,grad(x,y,x,y+h,bright?['#fff8c7','#ffdb6b','#ce8330']:['#ffe19b','#956037','#d09b55']),7)
 box(x+3,y+3,w-6,h-6,grad(x,y,x,y+h,[a,b,d]),6)
 ln(x+10,y+4,x+w-10,y+4,'#fff3ce39',1)
 c.restore()
}
function fieldText(str,x,y,size=16,width=240,col='#fff4d8',align='center',weight=700){
 c.save();c.textBaseline='middle';c.textAlign=align
 c.font=weight+' '+size+'px "Trebuchet MS",Arial,sans-serif'
 c.fillStyle=col;c.fillText(String(str),round(x),round(y)+.5,width);c.restore()
}
function insetRule(x,y,w,light=true){
 const tint=light?'#ffdb95':'#773614'
 rect(x,y,w,1.5,grad(x,y,x+w,y,[tint+'00',tint+'9b',tint+'00']))
}
function compassRose(x,y,r,col='#ffdf89'){
 c.save();c.translate(x,y)
 ring(0,0,r*.69,r*.69,'#f4dd9677',null,1.5)
 for(let i=0;i<4;i++){
  c.rotate(PI*.5);poly([0,0,-r*.19,0,0,-r],col)
  poly([0,0,r*.19,0,0,-r],i===3?'#e1684f':'#b17a34')
 }
 dia(0,0,r*.24,'#102e39');dia(0,0,r*.13,'#fffdeb')
 c.restore()
}
function insetKey(x,y,key,active=true,size=24){
 const r=size/2
 box(x-r,y-r+1,size,size,'#150f16',4)
 box(x-r+1,y-r+1,size-2,size-2,active?'#ffdc8f':'#978265',4)
 box(x-r+2.6,y-r+2.6,size-5.2,size-5.2,active?'#12373e':'#2d2731',3)
 fieldText(key,x,y,size*.61,size-7,active?'#fff3d0':'#dccaa4')
}
// Read the ground with Shift or X. A mark gives a reference point for
// the current shot. It never reads a pin distance or sets the grip.
let measuring=false,rangeDrag=false,rangePointer=false
function clearRuler(){measuring=rangeDrag=rangePointer=false}
function toggleRuler(){measuring=!measuring}
function pointOnCourse(p,mark){
 touchAim()
 if(mark)setAimMark(p)
 else aim(p)
}
function endRuler(){clearRuler()}
function rulerReadout(){
 if(screen||journey||flight||hoverCard>=0)return
 const armed=measuring||rangeDrag||rangePointer&&!down
 if(!armed)return
 const inside=mx>252&&mx<W-252&&my>10&&my<(overview?H-70:handTop()-8)&&!buttons.some(overButton)
 if(inside){
  const p=worldPos(mx,my),ground=lie(p)
  const warning=ground==='Beyond'||ground==='Water'||ground==='Sand'
  const col=warning?'#ffcd81':'#ffe1fd'
  if(!rangeDrag){
   c.save()
   ring(mx,my,11,11,'#0b2030',null,4)
   ring(mx,my,11,11,col,null,2)
   for(const a of [0,PI/2,PI,3*PI/2])ln(mx+8*cos(a),my+8*sin(a),mx+18*cos(a),my+18*sin(a),col,2)
   c.restore()
  }
  const x=clamp(mx+26,255,W-405),y=clamp(my+22,67,(overview?H-108:handTop()-81))
  ledgerFrame(x,y,136,37,false,false,1)
  fieldText(ground==='Beyond'?'Out of bounds':ground,x+68,y+18,16,121,col)
 }
 const h=overview?H-83:handTop()-52
 const s='Mark a spot   •   Set power with the grip   •   Esc to cancel'
 const w=min(W-554,40+s.length*8.3)
 ledgerFrame((W-w)/2,h,w,38,false,false,1)
 brassType(s,W/2,h+19,16,w-28)
}
// During an adjustment the rail stays under the player's hand. A tap
// on a key never flashes the layout. Holding it enters the same view.
let keyAim=null
function keyboardAim(e){
 if(e.repeat)keyAim={code:e.code||e.key,at:clock,fine:e.shiftKey}
}
function focusedAim(){
 return !screen&&!flight&&!journey&&!overview&&!isRival()&&
   !!(down||padDirty||(keyAim&&clock-keyAim.at<.24))
}
function aimDesk(){
 const s=stats(),x=17,y=16,w=241
 ledgerFrame(x,y,w,78,false,true)
 ledgerText(clubs[s.club],x+18,y+23,19,rustInk,'left',1,700,98)
 fieldText(s.l,x+w-18,y+23,16,100,oakInk,'right')
 insetRule(x+13,y+39,w-26,false)
 fieldText(fmt(s.range)+' yd max',x+18,y+55,15,96,oakInk,'left')
 fieldText('±'+spreadYards(s.radius)+' yd',x+w-18,y+55,16,96,fernInk,'right')
 windDial(false,true)
 oddsPanel(true)
 powerPanel(s)
 const fine=sliderDrag?.scale<.96||padDirty&&padLast?.[6]||keyAim?.fine&&clock-keyAim.at<.24
 const text=sliderDrag?(fine?'Fine control':'Slide sideways to fine-tune'):
  padDirty?(fine?'Fine control':'Hold LT for fine control'):
  rangeDrag?'Release to place mark':!down?(fine?'Fine control':'Hold Shift for fine control'):''
 if(text){
  const a=W-249,b=H-153
  ledgerFrame(a,b,232,40,false,false,1)
  brassType(text,a+116,b+20,16,202,fine?'#ffdf91':cream)
 }
 if(rangeDrag)rulerReadout()
 // The only pointer target left during an adjustment is the meter.
 hover='';showHint='';keywordHint=null
}

// A compact record of spells played on this stroke. Replays and undo
// restore card IDs, so repeated casts and exiles appear in their real order.
function rackBox(){
 const {x,w,y,h}=railNote()
 const size=min(h-53,190)
 return {x,w,y:y+h-size,h:size}
}
function deckOrigin(){
 const {x,w,y,h}=rackBox()
 return {x:x+w/2,y:y+(h-13)/2}
}
function rackCell(i,n=rackHistory().length){
 const {x,w,y,h}=rackBox(),first=max(0,n-5),j=i-first,k=min(5,n)
 const row=k>3&&j>=3?1:0
 const cols=row?k-3:min(3,k)
 return {x:x+w/2+(j-3*row-(cols-1)*.5)*34,y:y+(h-13)/2+(k<=3?0:row?22:-22)}
}
function castTip(id,slot){
 const [title,,first,second]=spells[id]
 if(isHex(id))return title+'   ·   Discarded. This copy no longer affects the shot.'
 const prior=wards().filter(a=>a.slot<slot).length
 const print=P.fx.stamps?.[slot-prior]
 const base=[title,first,second].filter(Boolean).join('   ·   ')
 if(!print||print.id!==id)return base
 const g=groveSpecs[id-groveFirst],charm=treeCharms[print.charm]
 const bits=g?.word?[title,g.word+(print.active?' triggered':' inactive'),woodlandSummary(g,print.active)]:[base]
 if(gilding(print))bits.push(printTitle(print)+' '+bonusText(print))
 if(charm&&print.charm!=='dawn')bits.push(charm.title+' '+charm.tag)
 if(print.twice)bits.push('Cast twice')
 return bits.join('   ·   ')
}
function castRack(){
 const list=rackHistory(),{x,y,w,h}=rackBox(),m=x+w/2
 const lifted=wards().length
 if(!list.length)return
 ledgerFrame(x,y,w,h,false,true)
 const first=max(0,list.length-5)
 ledgerText(lifted===list.length?(lifted===1?'Discarded':lifted+' discarded'):list.length+' played',m,y+22,16,rustInk,'center',1,700,w-27)
 insetRule(x+14,y+36,w-28,false)
 for(let i=first;i<list.length;i++){
  const {x:u,y:v}=rackCell(i,list.length),id=list[i],pic=cardFace({id},spells[id][1])
  const hot=zone(u-16,v-20,32,40,()=>openMenu('deck'),castTip(id,i))
  c.save();c.translate(u,v);c.imageSmoothingEnabled=true
  if(hot)c.scale(1.09,1.09)
  box(-16,-20,32,40,'#361909',4);box(-15,-19,30,38,hot?'#fff4af':'#da963a',3)
  box(-13,-17,26,34,'#280f25',2);c.clip()
  c.drawImage(pic,pic.width*.235,pic.height*.20,pic.width*.53,pic.height*.42,-14,-17,28,34)
  c.restore()
 }
 if(undo.length){
  const hot=zone(x+12,y+h-49,w-24,35,revert,'Undo '+spells[list.at(-1)][0]+'   •   Z')
  ledgerFrame(x+12,y+h-49,w-24,35,hot,false,1)
  icon('undo',x+34,y+h-31,21)
  brassType('Undo',x+76,y+h-31,16,50)
 }else ledgerText(first?'Last five':'Cast',m,y+h-30,15,fernInk)
}
// Borrow only the upper panels needed for a long preview. The meter,
// hand and deck stay put. The same comparison fits on the confirmation.
function shortChanges(rows){
 // The printed card already describes the spell. Keep the largest
 // useful shot differences together with a single danger reading.
 const result=[]
 const pick=keys=>{
  for(const key of keys){
   const r=rows.find(v=>v[0]===key)
   if(r&&!result.includes(r)){result.push(r);return}
  }
 }
 pick(['Ball choice','Spell cost','3-putt zone','Power','Slide','Wind','Balls','Hop','Topple','Skips','Club','Gold','Draw','Next shot','Cup','1-putt ring','Bend'])
 pick(['Distance','Spread'])
 pick(['Water','OB','Obstacle','Bunker'])
 pick(['On green','1-putt zone','Fairway'])
 for(const r of rows){
  if(result.length>=4)break
  if(result.includes(r)||['Water','OB','50% within'].includes(r[0]))continue
  result.push(r)
 }
 return rows.filter(r=>result.includes(r))
}
function checkTop(info){
 if(!fullOdds)return scorePanelEnd
 const room=powerRect().y-11
 const need=96+info.rows.length*17+(info.reason||info.next?36:0)+(info.factors?53:0)
 return room-scorePanelEnd>=need?scorePanelEnd:room-137>=need?137:70
}
function drawCheck(info,x=W-249,y=checkTop(info),w=232,space=powerRect().y-11-y){
 const live=!info.reason,name=spells[info.id][0],rows=fullOdds?info.rows:shortChanges(info.rows)
 const accent=live?fernInk:rustInk
 c.save();c.font='bold 15px "Trebuchet MS",Arial,sans-serif'
 const reason=info.reason&&info.price>info.focus?'Cost '+info.price+'   ·   Have '+info.focus:info.reason
 const desc=keyLines(reason||info.next||'',w-31)
 if(!rows.length&&!desc.length)desc.push('Same shot on this lie')
 const base=rows.length?96:79,room=space-base-desc.length*18
 const footer=fullOdds&&info.factors&&room-rows.length*16>=53?53:0
 const step=min((room-footer)/max(1,rows.length),24)
 const height=base+desc.length*18+step*rows.length+footer
 const x2=x+w
 ledgerFrame(x,y,w,height,false,true)
 ledgerText(name,x+18,y+22,18,rustInk,'left',1,700,w-36)
 if(live){
  icon('gem',x+24,y+46,16)
  fieldText('Focus',x+37,y+46,14,50,oakInk,'left')
  fieldText(info.focus,x2-97,y+46,16,44,oakInk,'right')
  ln(x2-81,y+46,x2-62,y+46,rustInk,1.4)
  poly([x2-66,y+42,x2-59,y+46,x2-66,y+50],rustInk)
  fieldText(info.after,x2-17,y+46,17,40,info.after>=info.focus?fernInk:rustInk,'right',800)
 }else fieldText(info.price>info.focus?'Short by '+(info.price-info.focus)+' Focus':'Unavailable',x+17,y+46,15,w-32,'#992415','left',800)
 insetRule(x+12,y+58,w-24,false)
 let cy=y+72
 if(rows.length){
  fieldText(info.balls?'×'+info.balls+' balls':info.playRows?'Set power':'This shot',x+17,cy,13,73,oakInk,'left')
  fieldText('Now',x2-94,cy,13,54,oakInk,'right')
  fieldText(isHex(info.id)?'If discarded':'With card',x2-17,cy,13,75,fernInk,'right')
  cy+=10+step/2
 }
 for(const [i,[title,a,b,dir]] of rows.entries()){
  const size=min(15,step-.7),col=dir>0?'#085839':dir<0?'#9d2418':fernInk
  if(i%2===0)rect(x+11,cy-step*.48,w-22,step,'#88420e16')
  fieldText(title,x+17,cy,size,70,oakInk,'left')
  if(a!=='')fieldText(a,x2-94,cy,size,50,'#533924','right',600)
  const d=x2-83
  if(dir)poly([d-3.5,cy+2.5*dir,d+3.5,cy+2.5*dir,d,cy-3*dir],col)
  else dia(d,cy,2.8,rustInk)
  fieldText(b,x2-17,cy,size+.2,60,col,'right')
  cy+=step
 }
 if(rows.length)cy+=7-step*.5
 for(const line of desc){
  fieldText(line,x+17,cy,14,w-34,accent,'left')
  cy+=18
 }
 if(footer){
  cy=height+y-footer-5
  insetRule(x+13,cy,w-26,false)
  for(const [i,label,m] of [[0,'Power',info.factors.power],[1,'Spread',info.factors.width]]){
   fieldText(label,x+17,cy+16+i*19,14,59,oakInk,'left')
   fieldText(m,x2-17,cy+16+i*19,14,w-91,fernInk,'right')
  }
 }
 c.restore()
}
// A preview borrows the space below the map for card explanations.
// This keeps both the raised card and the rest of the hand unobstructed.
// Abbreviate glossary notes only when a long tooltip shares the left
// margin with the wager. The words on every card stay the same.
const fieldNotes={
 Lead:'Play first this shot.',
 Clutch:'Spend your last Focus. It must cost at least one.',
 Rescue:'Play from rough or sand.',
 Distance:'Uses the club’s base Distance.',
 Spread:'Uses the club’s base Spread.',
 Draw:'If the deck is empty, shuffle your discards.',
 Discard:'Spent and unused cards go here after your swing.',
 Focus:'Refills before each shot.',
 Exile:'Returns on the next tee.',
 Gold:'Spend it in the Glade.',
 Topple:'Pass through one obstacle per charge.',
 Hop:'Bounce '+hopYards+' yards, even over water.',
 Scramble:'Choose a glowing ball after they stop.',
 'Next swing':'Applies to your next shot only.',
 Rough:'−20% Distance, +20% Spread.',
 Sand:'−40% Distance, +40% Spread.'
}
function terrainTerm(term){
 if(term!=='Sand'&&term!=='Rough')return ''
 const st=stats(),l=linksGround
 if((st.sand?'Sand':st.l)===term){
  if(!st.liePenalty&&!st.carryLoss)return 'Your gear or spell cancels this penalty.'
  const carry=st.carryLoss?'−'+Number((100*st.carryLoss).toFixed(1))+'% Distance':'Full Distance'
  return carry+', +'+Number((100*st.liePenalty).toFixed(1))+'% Spread on this lie.'
 }
 if(term==='Sand'&&l?.id===0&&l.tier===2)return 'Deep sand costs 45% Distance and adds 40% Spread.'
 if(term==='Rough'&&l?.id===6&&l.tier===2)return 'Deep snow costs 25% Distance and adds 20% Spread.'
 if(term==='Rough'&&l?.id===7&&l.tier>0)return '−20% Distance, +20% Spread. Mud costs 6% more Distance.'
 return ''
}
function fieldTerms(card,underMap=0){
 const terms=spellTerms[card.id]
 if(!terms)return false
 const x=17,w=232,limit=P.contract==null?H-230:slipTop()-9
 const advice=groveCard(card.id)?trialHint(card):''
 const unique=[...new Set(terms.split('|'))].filter(t=>!!cardTerms[t])
 const conditional=groveSpecs[card.id-groveFirst]?.word
 const lit=activeWord(card)
 let size=16,slots,h,space,step
 c.save()
 const notes=P.contract!=null&&unique.length+Number(!!advice)>=3
 for(;size>=12;size--){
  c.font='600 '+size+'px "Trebuchet MS",Arial,sans-serif'
  slots=unique.map(term=>[term,keyLines(terrainTerm(term)||notes&&fieldNotes[term]||cardTerms[term],w-32)])
  if(conditional){
   // Show readiness and the trigger in one place, leaving the wager clear.
   slots[0][0]=lit?conditional+'   ·   Ready':conditional+'   ·   Inactive'
   if(!lit&&conditional==='Clutch'&&cost(card)<=P.focus)slots[0][1]=keyLines(advice+'.',w-32)
  }else if(advice)slots.unshift(['This play',keyLines(advice,w-32)])
  space=notes?size+10:32;step=size+(notes?2:3)
  h=28+slots.reduce((sum,[term,lines])=>sum+space+lines.length*step,0)
  if(h<=limit-115||size===12)break
 }
 if(!slots.length){c.restore();return false}
 const top=min(underMap||limit-h,limit-h)
 ledgerFrame(x,top,w,h,false,true,0)
 let v=top+24
 for(const [label,lines] of slots){
  const head=conditional&&label.startsWith(conditional)
  const hue=lit&&head?wordMarkColors[lit][1]:rustInk
  if(head)conditionSeal(x+19,v,8,conditional,!!lit)
  else dia(x+20,v,4,hue)
  ledgerText(label,x+32,v,size+1,hue,'left',1,700,w-49);v+=size+6
  for(const line of lines){
   ledgerText(line,x+16,v,size,oakInk,'left',0,600,w-32)
   v+=step
  }
  v+=space-size-6
 }
 c.restore();return top
}

// Jewel-coloured slivers sit just outside the rotating script. Leave the
// four compass stones in front. The wash inside can show two lies on a ray.
function dangerSectors(dial,r){
 if(!dial?.length||r<9)return
 const n=dial.length,step=TAU/n,k=clamp(r/64,.55,1.13)
 const kind=i=>dial[(i+n)%n]?.kind||0
 let first=0
 while(first<n&&kind(first)===kind(first-1))first++
 c.save();c.lineCap='butt'
 for(let i=first;i<first+n;){
  const start=i,h=kind(i)
  let mass=0
  while(i<first+n&&kind(i)===h){mass+=dial[i%n]?.amount||0;i++}
  if(!h)continue
  const col=hazardPigments[h],f=sqrt(mass/(i-start)),w=k*(3.1+3.45*f)
  const pad=i-start===n?0:min(.015,1.1/r)
  const a=(start-.5)*step+pad,b=(i-.5)*step-pad,d=r+w*.5+.8
  c.beginPath();c.arc(0,0,d,a,b)
  brush(w+2.6*k,'#181528');brush(w,col.edge)
  c.beginPath();c.arc(0,0,r+w+.1,a,b);brush(max(.9,1.3*k),col.light)
  if(r<38||i-start<2||mass<.55||i-start===n)continue
  // A single cut facet at the midpoint keeps large sweeps readable.
  c.save();c.rotate((a+b)*.5);c.translate(d,0);c.scale(k,k)
  dia(0,0,5.1,'#302038');dia(0,0,3.8,col.edge)
  poly([-3.7,0,0,-3.7,3.7,0],col.light);dia(0,0,1.5,'#fff9e1')
  c.restore()
 }
 c.restore()
}
function ghostStroke(info,mini=0){
 const plan=info?.proposal
 if(!plan)return
 const r=max(mini?1.5/mini:3,plan.spread*(mini?1:sx)),m=mini?1/mini:1
 const toScreen=([x,y])=>mini?{x,y}:screenPos({x,y})
 const a=toScreen(plan.land)
 c.save()
 c.setLineDash([6*m,4*m]);c.lineCap='round'
 if(!reduceIdle?.matches)c.lineDashOffset=-(clock*16%10)*m
 for(const [phase,points] of plan.route){
  c.beginPath()
  for(const u of points){const p=toScreen(u);c.lineTo(p.x,p.y)}
  brush((mini?3:5)*m,'#2b154680');brush((mini?1.5:2.6)*m,'#edbcff')
 }
 c.setLineDash([])
 ring(a.x,a.y,r,r,'#331643','#cb78ff17',m*(mini?3.3:5.2))
 ring(a.x,a.y,r,r,'#e3a5ff',null,m*(mini?1.8:2.8))
 if(!mini){
  c.setLineDash([max(2,r*.42),max(3,r*.3654)])
  if(!reduceIdle?.matches)c.lineDashOffset=-clock*r*.94
  ring(a.x,a.y,r,r,'#fff9bd',null,2.6)
 }
 c.setLineDash([])
 dia(a.x,a.y,m*(mini?5:8),'#4a1750');dia(a.x,a.y,m*(mini?3:5),'#f9c7ff')
 if(!mini){
  c.translate(a.x,a.y)
  c.save();c.globalAlpha*=.83;shadeFirstContact(plan,r);c.restore()
  dangerSectors(plan.dial,r+2)
 }
 c.restore()
}
// Trace one line along the full-power centre sample. In overhead play
// the ball's height should never pull the line away from the turf below it.
function pathGuide(o,faint=false){
 c.save();c.lineJoin='round';c.lineCap='round'
 const blocked=o.block>=0||o.label==='Beyond'
 for(const arc of o.arcs){
  const roll=arc.phase!=='flight',n=roll?10:32
  c.setLineDash(roll?[4,5]:[])
  c.beginPath()
  let p
  for(let i=0;i<=n;i++){
   p=screenPos(pointOnArc(arc,arc.end*i/n))
   c.lineTo(p.x,p.y)
  }
  brush(4.3,'#122730aa')
  brush(2,blocked?'#ffad6c':roll?'#ffdc70':'#d8fff5')
  if(!faint&&blocked&&arc.end<1){
   c.setLineDash([])
   dia(p.x,p.y,9,'#311d23');dia(p.x,p.y,7,'#cd4b26')
   ln(p.x,p.y-3,p.x,p.y+.5,'#fff9cf',2)
   oval(p.x,p.y+3,1,1,'#fff9cf')
  }
 }
 c.restore()
}
function traceBead(arc){
 if(!detailAmount()||screen||down||hoverCard>=0||arc.D*arc.end*sx<68)return
 const t=(clock*.38)%1
 const p=screenPos(pointOnArc(arc,arc.end*t))
 c.save()
 c.globalAlpha*=sin(PI*t)**1.4
 glow(p.x,p.y,13,'#98fff5bd')
 star(p.x,p.y,4.3,'#fffbd8')
 c.restore()
}
// Pick the actual ball on the course, including a stopped ball in the
// water or beyond the edge. Its penalty drop position is a different point.
function ballLie(o){return o.gopher?.at||o.final||o.points?.at(-1)||o.q}
function frameChoices(opts){
 const pts=opts.map(ballLie),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
 let l=min(...xs),r=max(...xs),t=min(...ys),b=max(...ys)
 const width=W-315,height=H-323
 // Keep the flag for approaches without reducing long drives to dots.
 if(dist({x:(l+r)*.5,y:(t+b)*.5},pin)<max(66,(b-t)*1.18,(r-l)*.93)){
  l=min(l,pin.x);r=max(r,pin.x);t=min(t,pin.y);b=max(b,pin.y)
 }
 const z=min(14.3,width/max(12,r-l),height/max(20,b-t))
 return {x:(l+r)*.5,y:(t+b)*.5-25/z,z}
}
function ballTargets(pts){
 const spots=[],gap=75
 const mid=pts.reduce((q,p)=>({x:q.x+p.x/pts.length,y:q.y+p.y/pts.length}),{x:0,y:0})
 const together=pts.length<=6&&pts.every(p=>dist(p,mid)<gap*.6)
 for(const [i,p] of pts.entries()){
  let x=p.x,y=p.y
  if(together){
   const u=pts.length===2?atan2(pts[0].y-pts[1].y,pts[0].x-pts[1].x):0
   const a=u+i*TAU/pts.length,s=max(53,39/sin(PI/pts.length))
   x=mid.x+s*cos(a);y=mid.y+s*sin(a)
  }
  const spot=(u,v)=>({x:clamp(u,58,W-58),y:clamp(v,154,H-80)})
  let s=spot(x,y),found=q=>spots.every(b=>dist(b,q)>=gap-1e-5)
  if(!found(s)){
   let best=Infinity
   for(let d=gap;d<=max(W,H)&&best===Infinity;d+=gap*.63){
    for(let j=0;j<24;j++){
     const a=j*TAU/24,v=spot(p.x+d*cos(a),p.y+d*sin(a))
     if(!found(v))continue
     const cost=dist(p,v)+.17*dist(mid,v)+abs(sin(a))*9
     if(cost<best){best=cost;s=v}
    }
   }
  }
  spots.push(s)
 }
 return spots
}
function scrambleInk(value,x,y,size,color,w=225,fancy=false){
 c.save();c.font='bold '+size+'px '+(fancy?'Georgia,serif':'"Trebuchet MS",sans-serif')
 c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
 c.lineWidth=fancy?7:5;c.strokeStyle='#121822';c.strokeText(value,x,y,w)
 c.fillStyle=color;c.fillText(value,x,y,w);c.restore()
}
function markBall(p,i,hue,hot,iconId){
 const t=reduceIdle.matches?0:clock,a=t*2.6+i*1.28
 const r=hot?24:19
 c.save();c.translate(p.x,p.y)
 glow(0,0,hot?64:52,hue+'cc')
 const pulse=r+6+sin(a)*3.5
 ring(0,0,pulse,pulse,hue+'ae',null,1.6)
 ring(0,0,r+1,r+1,'#0d202a','#112633d6',5.5)
 ring(0,0,r,r,hue,null,3.5)
 c.save();c.rotate(.62*t+.75*i)
 for(let j=0;j<4;j++){
  dia(0,-r,4.3,'#322021');dia(0,-r,3.1,'#fffac1');c.rotate(PI/2)
 }
 c.restore()
 c.imageSmoothingEnabled=true
 const size=hot?29:23
 c.drawImage(pixelTile('orb'+iconId,36,36),-size/2,-size/2,size,size)
 ring(r*.88,r*.83,11.2,11.2,'#152330',hue,2.3)
 fieldText(i+1,r*.88,r*.83,14,18,'#101d2d')
 c.restore()
}
function chooseBallOnCourse(){
 if(!choices.length)return
 const pts=choices.map(o=>screenPos(ballLie(o))),spots=ballTargets(pts)
 const tint=['#ffdb69','#70edfb','#a4ff9a','#f0a3ff','#ffad77','#ffaece']
 const ballId=orb().id
 const nearest=(q,list)=>{
  let best=-1,r=Infinity
  list.forEach((p,i)=>{const d=dist(p,q);if(d<r){best=i;r=d}})
  return [best,r]
 }
 function here(u,v){
  const q={x:u,y:v},[i,d]=nearest(q,spots)
  if(d<=34)return i
  const [n,e]=nearest(q,pts)
  return e<=16?n:-1
 }
 // Exact ground marks are retained under the thumb-sized targets. Only
 // the balls receive hit regions. The text above them is informative.
 const active=here(mx,my)
 for(const [i,p] of pts.entries()){
  const q=spots[i],hue=tint[i%tint.length]
  if(dist(p,q)<8)continue
  ln(p.x,p.y,q.x,q.y,'#0c1a2c',4.8);ln(p.x,p.y,q.x,q.y,hue,2)
  ring(p.x,p.y,6,6,'#1e1c28',hue,2)
  oval(p.x,p.y,2.9,2.9,'#fffde6')
 }
 const notes=[],flagAt=screenPos(pin)
 const forecasts=choices.map(ballForecast)
 for(const [i,p] of spots.entries()){
  const o=choices[i],hue=tint[i%tint.length],hot=active===i
  markBall(p,i,hue,hot,ballId)
  const {lieName,charge,detail,finish}=forecasts[i]
  const line=[lieName,charge||finish&&detail].filter(Boolean).join('  ·  ')
  if(hot||spots.length<=4){
   const x=clamp(p.x,114,W-114)
   for(const y of [p.y-48,p.y+54,p.y-100,p.y+101]){
    if(abs(x-flagAt.x)<120&&y>flagAt.y-85&&y<flagAt.y+18)continue
    if(y<119||y>H-20||spots.some(k=>abs(k.x-x)<141&&abs(k.y-y)<44)||notes.some(n=>abs(x-n.x)<210&&abs(y-n.y)<27))continue
    notes.push({x,y})
    scrambleInk(line,x,y,hot?20:17,hot?'#fffdeb':hue,204);break
   }
  }
  const choose=()=>{if(screen==='pick'&&choices[i]===o)settle(o)}
  const w=max(35,abs(p.x-pts[i].x)+17),h=max(35,abs(p.y-pts[i].y)+17)
  zone(p.x-w,p.y-h,2*w,2*h,choose,'',(x,y)=>here(x,y)===i)
 }
 rect(0,0,W,131,grad(0,0,0,131,['#051321d1','#04162687','#07181e00']))
 scrambleInk('Choose a ball',W/2,42,34,'#fff0bd',547,true)
 const selected=forecasts[active]
 const cue=selected?[selected.lieName,selected.charge,selected.detail,
  selected.mark===1?'Wager goal met':selected.mark===-1?'Wager missed':''].filter(Boolean).join('   ·   '):
  padUsing?'Select with the D-pad and press A':'Click a glowing ball to play from that lie'
 scrambleInk(cue,W/2,81,18,'#fcf2db',680)
}


// The large map is also a working aiming surface. Preserve club, power
// and aim when switching views, keeping the center free of the hand.
function mapDesk(){
 const x=17,w=232
 top();oddsPanel()
 const left=x+16
 ledgerFrame(x,118,w,190,false,false,1)
 brassType('Hole guide',left,144,21,165,'#fff0c4','left')
 compassRose(x+w-29,143,18)
 insetRule(x+11,165,w-22)
 const notes=[['#6ee9ef','Full-power aim'],['#fff9c7','One-putt range'],
  ...hazardPigments.slice(1).map((t,i)=>[t.edge,['Sand','Obstacle','Water','Out of bounds'][i]])]
 for(const [i,[tone,text]] of notes.entries()){
  const y=180+i*22
  if(i<2)ring(x+28,y,6.6,6.6,tone,i?'#122d2e':'#207f82',1.9,!!i)
  else{
   c.beginPath();c.arc(x+28,y+8,10,-2.43,-.71);brush(5.6,'#17121d');brush(3.7,tone)
   dia(x+28,y-2,2,hazardPigments[i-1].light)
  }
  fieldText(text,x+49,y,16,168,'#fff4d2','left')
 }
 frame(x,319,w,148,false,true)
 ledgerText('Clubs',left,341,18,rustInk,'left',1)
 ledgerText('Distance    /    Spread',x+216,341,14,bookTeal,'right',0,700,138)
 for(const [i,name] of clubs.entries()){
  const v=372+i*34,active=P.club===i,s=statisticsAt(i)
  const hot=zone(x+10,v-16,w-20,32,()=>{if(!active)changeClub(i)},currentClub(i).name+'  •  Q / E')
  if(active||hot)box(x+10,v-15,w-20,30,active?'#16504d':'#f5cc7f',4)
  fieldText(name,left+4,v,16,66,active?'#fff0be':bookInk,'left')
  fieldText(fmt(s.range)+' yd    /    ±'+spreadYards(s.radius),x+212,v,15,127,active?'#9af9e3':bookTeal,'right')
 }
 btn(x,480,w,47,'Compare routes',()=>openMenu('routes'),false,18,'L')
 btn(x,538,w,47,'Course conditions',()=>openMenu('terrain'),false,18)
 gateLegend(x,598,w)
 const r=W-249
 powerPanel(stats())
 btn(r,H-90,w,67,'Back to ball',()=>{clearRuler();returnView()},true,22,'M   •   Esc')
 btn(x,H-81,w,57,measuring?'Cancel':'Mark spot',toggleRuler,measuring,19,'Shift-click to mark a spot   •   X')
 if(!measuring&&!rangeDrag&&!rangePointer){
  const note=tipUntil>clock?tip:map.hint
  const span=min(842,W-548),mid=W/2
  c.save();c.font='bold 17px "Trebuchet MS",Arial,sans-serif'
  const copy=keyLines(note||'Choose a line to the flag.',span-62),h=25+copy.length*22
  ledgerFrame(mid-span/2,H-h-20,span,h,false,false,1)
  for(const [i,a] of copy.entries())fieldText(a,mid,H-h+4+i*22,17,span-48)
  c.restore()
 }
 statusInfo();rulerReadout()
}

