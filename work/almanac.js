// New formats have their own entry under the original campaign. The
// campaign's route and golfer chooser remain a one-button path.
const medalFrames=new Map()
function medal(id,x,y,size,muted=false){
 const sheet=assets[469]
 if(!sheet)return
 const a=[9,317,629,931,1244],b=[10,316,621,932,1241]
 const u=id%4,v=floor(id/4),w=a[u+1]-a[u],h=b[v+1]-b[v]
 const small=size<89,key=id+16*Number(small)
 let logo=medalFrames.get(key)
 if(!logo){
  const z=small?100:235
  logo=make(z,z,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(sheet,a[u],b[v],w,h,0,0,z,z)
  })
  medalFrames.set(key,logo)
 }
 c.save();c.imageSmoothingEnabled=true
 if(muted)c.globalAlpha*=.35
 c.drawImage(logo,x-size*.5,y-size*.5,size,size)
 c.restore()
}
let planned=null
function otherModes(key='daily'){
 planned=fixture(key)
 if(screen!=='circuit')openMenu('circuit')
}
function flipRule(r,k,values,step=1){
 const j=max(0,values.indexOf(r[k]))
 r[k]=values[(j+step+values.length)%values.length]
 if(k==='level')chooseTier(r,r[k])
 if(k==='course'&&r.key==='custom'){
  r.line=[r.course]
  if(!climatesFor(r.course).includes(r.weather))r.weather=''
 }
}
const climatesFor=id=>['','clear','cloud','mist',...([4,5,6].includes(id)?['frost','snow']:['drizzle','rain','storm'])]
function fieldTabs(list,active,x,y,w,gap,select){
 const width=(w-8*(list.length-1))/list.length
 for(const [i,label] of list.entries()){
  const a=x+i*(width+8)
  const hot=zone(a,y,width,gap,()=>select(i))
  if(i===active)enamel(a,y,width,gap,'tide')
  else{box(a,y,width,gap,hot?'#d79e4e':'#c9924742',7);ln(a+7,y+gap-1,a+width-7,y+gap-1,'#99452285',1.5)}
  ledgerText(label,a+width/2,y+gap/2,17,i===active?'#fff1bc':bookInk,'center',1,800,width-12)
 }
}
function rulePicker(x,y,w,label,value,change,locked=false){
 const h=75
 const prev=()=>change(-1),next=()=>change(1)
 const hot=!locked&&zone(x,y,w,h,next,'Choose the next '+label.toLowerCase())
 if(!locked)zone(x,y,48,h,prev,'Previous '+label.toLowerCase())
 box(x,y,w,h,hot?'#e0aa59':'#a66f2d35',7)
 ln(x+5,y+h-1,x+w-5,y+h-1,'#8b532778',1.5)
 ledgerText(label.toUpperCase(),x+w/2,y+19,13,bookRed,'center',0,800,w-18)
 paperHeading(value,x+w/2,y+48,21,w-(locked?28:71),'center',bookTeal)
 if(!locked)for(let i of [-1,1]){
  const u=x+w/2+i*(w/2-19)
  for(const s of [-1,1])ln(u-3*i,y+42+7*s,u+4*i,y+42,'#7a321b',2.7)
 }
}
function circuitOptions(r){
 const a=[]
 const add=(name,key,options,label)=>a.push([name,label,options?.length>1?dir=>flipRule(r,key,options,dir):null])
 const ghost=r.key==='ghost'
 if(r.period)return a
 if(r.key==='custom'||ghost)add('Course','course',ghost?ghostCourses():allRounds,courses[r.course]||'No rounds yet')
 if(r.key==='ascension')add('Tier','level',Array.from({length:min(6,career.rank+1)},(_,i)=>i+1),r.level+' of 6')
 add('Golfer','hero',golfers.map((_,i)=>i),golfers[r.hero][0])
 if(r.key==='custom'){
  add('Gold','purse',[0,25,50,75,100,150,200],r.purse+' gold')
  add('Weather','weather',climatesFor(r.course),seasons[r.weather]?.[0]||'Seasonal')
  add('Equipment','gear',[-1,0,1,2,3,4,5],crests[r.gear]?.name||'Starter bag')
  add('Difficulty','difficulty',[0,1,2],['Relaxed','Standard','Demanding'][r.difficulty])
 }
 add('Deck','deck',r.key==='custom'?[0,1,2]:[0,1],['Classic','Signature','Draft'][r.deck])
 return a
}
function canEnter(r){
 return r&&r.course!=null&&(r.key!=='ghost'||ghostCourses().includes(r.course))
}
function circuitKey(k){
 let j=eventKeys.indexOf(planned.key)
 if(k==='escape')closeMenu()
 if(k==='arrowdown'||k==='arrowup')otherModes(eventKeys[(j+(k==='arrowup'?6:1))%7])
 if(/^[1-7]$/.test(k))otherModes(eventKeys[+k-1])
 if((k==='enter'||k===' ')&&canEnter(planned))openCircuit(planned)
 if(k==='arrowright'||k==='arrowleft'){
  const a=circuitOptions(planned).find(x=>x[0]==='Golfer')
  a?.[2]?.(k==='arrowleft'?-1:1)
 }
}
function fixtureSummary(r){
 const desc=circuits[r.key][2],n=r.course,rec=career.replays?.[n]
 const help={
  daily:'All players get the same starting cards, gold, course and weather until midnight UTC.',
  weekly:'Starts Monday at 00 UTC. Carry your deck, gear and purse through both rounds.',
  endless:'First cut +4. It drops by one each round to −8. Wind and spread grow each round.',
  ascension:'Tier '+r.level+'   ·   Cut '+cutText(levelCut({format:r.key,circuit:r}))+'   ·   '+r.purse+' gold   ·   +'+r.level+' mph wind   ·   +'+fmt(r.level*1.8)+'% spread',
  tournament:'All eight scores count. A tie for first earns the cup. Your bag travels with you.',
  custom:r.deck===2?'Draft keeps six reliable starters and draws nine different cards.':r.difficulty===1?'Standard uses the original spread and wind.':(r.difficulty?'Demanding':'Relaxed')+' shifts wind by '+(r.difficulty?'4 mph and adds 7.2% spread.':'−4 mph and reduces spread by 7.2%.'),
  ghost:rec?'Race '+golfers[rec.hero][0]+'   ·   '+rec.date+'   ·   '+signed(rec.plays.reduce((n,q)=>n+q.d,0))+'   ·   Violet trails show your recorded shots.':'Finish a full round in this build to record your first ghost.'
 }
 return [desc,help[r.key]]
}
function fixtureCourses(r){
 return r.key==='endless'?r.line.slice(0,3):r.key==='ghost'?(canEnter(r)?[r.course]:[]):r.line
}
function circuitPanel(panel){
 const r=planned,m=W/2,y=panel(1204,836,'Play modes'),x=m-555,left=m-208,w=747
 const [title,id]=circuits[r.key],options=circuitOptions(r)
 paperHeading('Choose a format',x+7,y+110,22,303,'left',bookRed)
 for(const [k,key] of eventKeys.entries()){
  const active=key===r.key,b=y+139+k*90
  const hot=zone(x,b,303,78,()=>otherModes(key),circuits[key][2])
  if(active)enamel(x,b,303,77,'tide',true)
  else if(hot)paperTray(x,b,303,76,true,false)
  else ln(x,b+80,x+301,b+80,'#89512758',1.4)
  medal(k,x+42,b+38,62)
  paperHeading(circuits[key][0],x+84,b+39,22,183,'left',active?'#fff5ce':bookInk)
  ledgerText(k+1,x+281,b+39,15,active?'#ffe382':bookRed)
 }
 const hero=r.hero,cy=y+97
 enamel(left,cy,w,181,'slate',true)
 c.save();c.beginPath();c.roundRect(left+6,cy+6,w-12,169,9);c.clip()
 const photo=assets[[128,130,134,127,135,129,131][id]]
 if(photo){
  c.imageSmoothingEnabled=true
  const h=photo.height/photo.width*w
  c.drawImage(photo,left,cy+87-h*.53,w,h)
 }
 rect(left,cy,w,185,grad(left,cy,left+w,cy,['#081629ed','#07172bcf','#0e1b2f45']))
 c.restore()
 medal(id,left+85,cy+87,133)
 signText(title,left+337,cy+61,34,359)
 const place=r.key==='ghost'&&!canEnter(r)?'Record a round to begin':r.key==='endless'?'Start at Briarwatch':
  r.key==='tournament'?'3 rounds    ·    8 golfers':r.period?r.period+'    ·    UTC':courses[r.course]+'   ·   '+roundOrder(r.course).length+' holes'
 fieldText(place,left+337,cy+105,19,365,'#fff2da')
 fieldText(r.period?golfers[hero][0]+'   ·   '+(r.deck?'Signature':'Classic')+' deck':r.key==='ascension'?'Tier '+r.level+'   ·   '+career.rank+' cleared':golfers[hero][0],left+337,cy+135,16,369,'#85f3ed')
 if(canEnter(r))displayGolfer(hero,left+627,cy+165,158)
 const [description,note]=fixtureSummary(r)
 ledgerText(description,left+w*.5,y+309,18,bookInk,'center',0,700,w-14)
 const custom=r.key==='custom'
 if(custom){
  for(const [j,[name,value,change]] of options.entries()){
   const row=floor(j/3),u=j===6?left+251:left+251*(j%3)
   rulePicker(u,y+339+row*87,239,name,value,change,!change)
  }
  ledgerText('The draft and equipment here apply only to this run.',left+w*.5,y+628,16,bookInk)
 }else{
  const span=(w+10)/max(1,options.length)
  options.forEach(([label,value,change],i)=>rulePicker(left+i*span,y+342,span-10,label,value,change,!change))
  const coursesShown=fixtureCourses(r)
  const top=y+(r.period?342:451)
  const cols=coursesShown.length
  for(const [i,n] of coursesShown.entries()){
   const block=(w+9)/cols-9,u=left+i*(block+9)
   c.save();c.imageSmoothingEnabled=true
   const mid=u+block/2
   if(cols===1&&assets[landscapeId(firstHole(n))]){
    const count=roundOrder(n).length
    const width=min(51,552/count)
    for(let j=0;j<count;j++){
     const im=assets[landscapeId(firstHole(n)+j)]
     if(!im)continue
     const a=mid+(j-count*.5)*(width+4)+2,b=top+70
     box(a,b,width,103,'#2f4737',5);c.save();c.beginPath();c.roundRect(a,b,width,103,5);c.clip()
     const cover=max(width/im.width,103/im.height)
     c.drawImage(im,a+(width-cover*im.width)/2,b+(103-cover*im.height)/2,im.width*cover,im.height*cover)
     eveningCourse(a,b,width,103,true);c.restore()
    }
   }
   const center=cols===1?top+31:top+116
   if(cols>1)c.drawImage(sealFor(firstHole(n)),mid-41,top+4,82,82)
   paperHeading(courses[n],mid,center,23,block-16,'center',bookTeal)
   ledgerText('Par '+roundPar(n)+'   ·   '+roundYards(n).toLocaleString('en-US')+' yd',mid,center+27,15,bookInk)
   c.restore()
  }
  if(!cols){
   medal(8,left+w/2,top+56,87)
   paperHeading('No recordings yet',left+w/2,top+130,23,w-30,'center',bookTeal)
  }
  if(r.period){
   const local=career.ladders[r.key+'-'+r.period]||[]
   paperHeading('Local board',left+34,y+555,21,192,'left',bookRed)
   const scores=local.slice(0,3).map((q,i)=>(i+1)+'.  '+signed(q.score))
   ledgerText(scores.join('      ·      ')||'Be the first to post a score',left+w-26,y+555,19,bookInk,'right',1,700,432)
   rule(left+31,y+594,w-60)
  }
 }
 ledgerText(note,left+w/2,y+668,17,bookTeal,'center',0,700,w-14)
 if(canEnter(r))btn(left+198,y+696,351,63,'Tee off',()=>openCircuit(r),true,25,'Enter')
 else btn(left+198,y+696,351,63,'Play the campaign',newRun,true,22)
 const old=titleOpen?titleSave?.S:!!S
 ledgerText(old?'Teeing off replaces the current run. Career records stay.':'Progress saves after each shot. You can resume a run from the title screen.',left+w/2,y+788,15,'#713f22','center',0,600,w)
}
function circuitResults(panel,end){
 const title=S.format==='ascension'?(S.failed?'Cut missed':'Tier '+S.circuit.level+' cleared'):eventName()
 const m=W/2,y=panel(996,816,end?title:'Standings',!end)
 const stage=S.cycle,total=stageTotal()
 medal(circuits[S.format][1],m-346,y+150,116)
 paperHeading(eventCaption(),m+22,y+128,31,637,'center',bookTeal)
 const final=S.format==='tournament'?S.failed?'Final standings':'Cup winner':S.format==='ghost'?P.score===ghostScore()?'Tied with your ghost':S.failed?'The ghost finished ahead':'New personal victory':
  S.format==='ascension'&&!S.failed?S.circuit.level===6?'All six tiers cleared':'Tier '+(S.circuit.level+1)+' unlocked':
  S.format==='endless'?'Finished '+((S.through||0)+P.scores.length)+' holes':S.circuit.period?'Posted to your local board':'Round complete'
 ledgerText(end?final:courseName()+'   ·   Hole '+(S.hole+1),m+22,y+172,20,bookRed,'center',1,800,620)
 const p=y+221
 rule(m-416,p,832)
 if(S.format==='tournament'){
  const table=memberBoard()
  for(const [j,record] of table.entries()){
   const b=p+19+j*49
   if(record.human)box(m-389,b,779,44,'#156563',7)
   else if(j%2===1)box(m-389,b,779,44,'#a7642020',6)
   const col=record.human?'#ffefae':bookInk
   ledgerText(1+table.filter(q=>q.total<record.total).length,m-349,b+23,19,col)
   paperHeading(golfers[record.id][0]+(record.human?'    ·    You':''),m-293,b+23,20,343,'left',col)
   ledgerText('Round   '+signed(record.scores.reduce((a,b)=>a+b,0)),m+96,b+23,17,col)
   ledgerText(signed(record.total),m+349,b+23,21,col,'right',1)
  }
 }else{
  const hist=[...S.tour]
  if(!end)hist.push({nine:S.nine,cut:levelCut(S),score:P.score,scores:P.scores})
  const list=hist.slice(-5)
  for(const [j,row] of list.entries()){
   const b=p+57+j*74
   c.save();c.imageSmoothingEnabled=true;c.drawImage(sealFor(firstHole(row.nine)),m-383,b-30,60,60);c.restore()
   ledgerText('R'+(stage+2-list.length+j),m-291,b,17,bookRed)
   paperHeading(courses[row.nine],m-244,b,22,255,'left',bookInk)
   ledgerText(row.cut!=null?'Cut '+cutText(row.cut):row.scores.length+' holes',m+129,b,19,bookInk)
   paperHeading(signed(row.score),m+341,b,26,96,'right',bookTeal)
  }
  if(S.circuit.period){
   const rows=career.ladders[S.format+'-'+S.circuit.period]||[]
   paperHeading('Local scores   ·   '+S.circuit.period,m,y+465,22,696,'center',bookRed)
   if(!rows.length)ledgerText('Your first score will appear here.',m,y+524,19,bookInk)
   for(const [i,v] of rows.slice(0,3).entries()){
    const b=y+509+i*40
    ledgerText(i+1,m-225,b,18,bookRed)
    ledgerText(golfers[v.who][0],m-173,b,19,bookInk,'left',1)
    ledgerText(signed(v.score),m+208,b,20,bookTeal,'right',1)
   }
  }else if(S.format!=='endless'){
   displayGolfer(S.heroes[0],m,y+567,194)
   paperHeading('Total   '+signed(total),m,y+608,22,440,'center',bookTeal)
  }
 }
 rule(m-413,y+655,826)
 if(end){
  btn(m-413,y+694,243,62,'Scorecard',()=>openMenu('score'),false,19)
  btn(m-153,y+694,306,62,'Play modes',()=>otherModes(S.format),true,21)
  btn(m+170,y+694,243,62,'Title screen',showTitle,false,19)
 }else btn(m-166,y+694,332,62,'Back',closeMenu,true,22)
}
