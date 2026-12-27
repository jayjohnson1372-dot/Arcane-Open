// A replay is a private copy of one solved stroke. No new shot or save
// point is created by pausing, scrubbing or comparing Scramble balls.
let shotRecord=null,reviewHead=null
function recordShot(f){
 if(isRival()||!f.takes?.length)return
 const takes=f.takes.map(({o})=>shotTimeline(clone(o),f.st))
 shotRecord={takes,which:0,originals:f.opts.slice(),st:clone(f.st),index:layoutIndex(),wind:{...shotWind()},
  hole:S.hole,seed:S.seed,player:heroId(),stroke:P.strokes+1,from:{...P.ball},row:strokeRow(f.st),
  broken:P.broken.slice(),cards:(P.fx.faces||[]).slice()}
}
function pickRecorded(o){
 if(!shotRecord)return
 const n=shotRecord.originals.indexOf(o)
 if(n>=0){shotRecord.which=n;shotRecord.originals=[]}
}
function hasReview(){
 return shotRecord&&shotRecord.index===layoutIndex()&&shotRecord.hole===S.hole&&shotRecord.seed===S.seed
}
function reviewSpan(){
 return contactTime+max(.89,shotRecord.takes[reviewHead.index].duration)+.62
}
function reviewShot(){
 if(!hasReview()||flight||journey||travel)return
 reviewHead={at:0,paused:false,rate:0,last:clock,index:shotRecord.which}
 if(reduceIdle.matches){reviewHead.paused=true;reviewHead.at=reviewSpan()}
 openMenu('review')
}
function reviewKeys(k){
 const s=reviewHead
 if(k==='escape'||k==='y')closeMenu()
 if(k==='r'||k==='home'){s.at=0;s.paused=false}
 if(k==='end'){s.at=reviewSpan();s.paused=true}
 if(k===' '||k==='enter'){if(s.at>=reviewSpan()){s.at=0;s.paused=false}else s.paused=!s.paused}
 if(k==='s')s.rate=(s.rate+1)%showSpeed.length
 if(['arrowleft','arrowright',',','.'].includes(k)){
  s.paused=true
  s.at=clamp(s.at+(k==='arrowleft'||k===','?-1:1)*(k.length>1?.16:1/60),0,reviewSpan())
 }
 if((k==='arrowup'||k==='arrowdown')&&shotRecord.takes.length>1){
  s.index=(s.index+(k==='arrowup'?-1:1)+shotRecord.takes.length)%shotRecord.takes.length
  s.at=0
 }
 s.last=clock
}
function reviewMap(x,y,w,h,take,age){
 const {st,wind,broken}=shotRecord,b=map.bounds
 const l=min((w-48)/(b.right-b.left),(h-53)/(b.bottom-b.top))
 drawSmallMap(x,y,w,h,l,(b.left+b.right)/2,(b.top+b.bottom)/2,broken)
 const {o,duration}=take
 const elapsed=clamp(age,0,duration)
 c.lineJoin='round';c.lineCap='round'
 for(const leg of take.legs){
  const {arc,start,time}=leg
  if(elapsed<start)break
  c.beginPath()
  for(let i=0;i<39;i++){
   const p=boardPos(o,start+(min(elapsed,time)-start)*i/38,st)
   c.lineTo(p.x,p.y)
  }
  brush(5.4/l,'#10222ec9')
  brush(2.75/l,arc.phase==='flight'?'#fff8d9':arc.phase==='roll'?'#ffcb60':'#83f7fe')
  if(elapsed>=time)ring(leg.p.x,leg.p.y,5.3/l,5.3/l,'#251930',leg.land==='Water'?'#55dbfe':'#ffdd69',1.8/l)
 }
 c.save();c.translate(pin.x,pin.y);c.scale(.75/l,.75/l);flag(0,0,wind);c.restore()
 const p=boardPos(o,elapsed,st)
 ring(p.x,p.y,11/l,11/l,'#0d1a2cbf',null,4/l)
 ring(p.x,p.y,11/l,11/l,'#ffe281',null,1.9/l)
 ring(p.x,p.y,5/l,5/l,'#152839','#fffffd',1.6/l)
 c.restore()
 return p
}
function reviewPanel(panel){
 if(!hasReview()){closeMenu();return}
 const s=reviewHead,r=shotRecord,{player,st,row}=r
 const span=reviewSpan(),speed=showSpeed[s.rate]
 if(!s.paused)s.at=min(span,s.at+min(.12,max(0,clock-s.last))*speed)
 s.last=clock
 if(s.at>=span)s.paused=true
 const left=W/2-521,right=left+440,y=panel(1140,814,'Shot replay'),top=y+91
 const take=r.takes[s.index],o=take.o,t=s.at-contactTime
 const p=reviewMap(left,top,413,556,take,t)
 const name=golfers[player][0],course=courseId(r.index)
 const distNow=dist(r.from,p)
 const stage=t<0?'Swing':t>=take.duration?category(o):
  ({flight:'In flight',roll:'Roll',hop:'Hop',rebound:'Rebound'})[take.legs.find(l=>l.time>t)?.arc.phase]||'Landing'
 const caption=t>=take.duration&&o.penalty?'+'+o.penalty+' stroke'+(o.penalty===1?'':'s'):t<0?'Address':t>=take.duration?o.holed?'Holed':'At rest':round(100*t/take.duration)+'%'
 paperHeading(map.name,right,top+16,25,360,'left',bookRed)
 ledgerText('Stroke '+r.stroke+'   •   '+name,right+596,top+17,18,bookTeal,'right',0,700,237)
 enamel(right,top+48,356,336,'slate')
 c.save()
 c.translate(right+6,top+54);c.beginPath();c.rect(0,0,344,324);c.clip()
 explicitPlayback=true
 try{shotPortrait(player,row,s.at,st,st.l,course,true,true)}
 finally{explicitPlayback=false;c.restore()}
 const a=right+370,b=top+48
 enamel(a,b,228,336,'tide')
 const cells=[['CLUB',clubs[st.club]],['LIE',st.l],['DISTANCE',fmt(distNow)+' yd'],[stage.toUpperCase(),caption]]
 for(const [j,[label,val]] of cells.entries()){
  if(j)insetRule(a+20,b+84*j,188)
  fieldText(label,a+114,b+27+84*j,14,202,'#99dcd3')
  fieldText(val,a+114,b+54+84*j,23,201,'#ffe7af')
 }
 const after=top+411,multiple=r.takes.length>1
 paperHeading('Cards played',right,after,18,210,'left',bookTeal)
 const lines=r.cards.map(id=>spells[id]?.[0]).filter(Boolean)
 const shown=lines.length>4?[...lines.slice(0,3),'+'+(lines.length-3)+' more']:lines
 ledgerText(shown.join('  ·  ')||'None',right,after+29,17,bookInk,'left',0,700,594)
 if(multiple){
  const i=s.index+1
  btn(right+325,after-18,270,38,'Ball '+i+' / '+r.takes.length+(r.which===s.index?'   •   Chosen':'   •   Compare'),()=>reviewKeys('arrowdown'),false,16,'Change ball   ↑ / ↓')
 }
 const d=o.report
 if(d){
  const list=['Carry '+fmt(d.carry)+' yd','Roll '+fmt(d.roll)+' yd',o.label]
  if(r.which===s.index&&d.pay)list.push('+'+d.pay+' gold')
  ledgerText(list.join('  ·  '),right,after+53,15,bookTeal,'left',0,700,592)
 }
 const bar=top+488,wide=591
 ln(right,bar,right+wide,bar,'#603722',10)
 ln(right,bar,right+wide,bar,'#a67643',6)
 ln(right,bar,right+wide*s.at/span,bar,'#1d7264',6)
 for(const time of [contactTime,...take.legs.map(i=>contactTime+i.time)])dia(right+wide*time/span,bar,5.8,'#ffdc78')
 const now=right+wide*s.at/span
 dia(now,bar,14,'#552516');dia(now,bar,11,'#ffc365');dia(now,bar,6,'#1b6558')
 zone(right-12,bar-19,wide+24,37,()=>{s.paused=true;s.at=clamp((mx-right)/wide,0,1)*span},'Pause at this instant')
 ledgerText(s.at.toFixed(2)+' / '+span.toFixed(2)+' s',right,bar+35,17,bookTeal,'left')
 ledgerText('←  →   Seek      ,  .   Step a frame',right+594,bar+35,16,bookInk,'right')
 insetRule(left,top+581,1038,false)
 const v=top+607
 btn(left,v,203,57,s.at>=span?'Play again':s.paused?'Play':'Pause',()=>reviewKeys(' '),true,20,'Space')
 btn(left+214,v,153,57,speed+'×',()=>reviewKeys('s'),false,20,'Playback speed   S')
 btn(left+379,v,158,57,'Restart',()=>reviewKeys('r'),false,20,'R')
 btn(left+548,v,212,57,'Contact',()=>{s.at=contactTime;s.paused=true},false,20,'Inspect the strike')
 btn(left+778,v,259,57,'Back',closeMenu,false,21,'Esc')
}
