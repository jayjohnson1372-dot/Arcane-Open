// Shot planning for the Mac app and browser. Coordinates and distances
// are always in course yards. No forecast samples the tournament RNG.
// Codes are shared by the inner wash, the gilded rim and the odds text.
// The rim never spins with the glyphs. Keep the actual per-sector counts
// for diagnostics and use the largest contact group for each enamel inlay.
const hazardPigments=[null,
 {label:'Bunker',wash:'#ffbb26',edge:'#ffca44',light:'#fff5ac',ink:'#865012'},
 {label:'Obstacle',wash:'#ff4a17',edge:'#ff6736',light:'#ffd0a0',ink:'#a53716'},
 {label:'Water',wash:'#1688ff',edge:'#379cff',light:'#a9eeff',ink:'#065788'},
 {label:'OB',wash:'#ec2154',edge:'#fc3961',light:'#ffb6b5',ink:'#a11a38'}]
function hazardCode(name){
 return name==='Bunker'?1:name==='Obstacle'?2:name==='Water'?3:name==='OB'?4:0
}
function riskDial(){
 const count=new Uint16Array(36)
 return {count,parts:hazardPigments.map(()=>new Uint16Array(count.length))}
}
function readRiskDial(dial){
 return Array.from(dial.count,(n,i)=>{
  let kind=0,high=0,total=0
  for(let h=1;h<dial.parts.length;h++){
   const f=dial.parts[h][i]
   if(f&&f>=high){kind=h;high=f}
   total+=f
  }
  return kind?{kind,amount:total/n,share:high/n}:null
 })
}
function groupOdds(st,data){
 // The ring always describes one ball at first contact. Extra balls and
 // forced choices affect selection, never the visible landing percentages.
 return {balls:1+(st.echo||0),green:data.green,penalty:data.penalty,near:data.near}
}
function oddsNumber(f){
 const p=round(100*f)
 return (p===0&&f>1e-8?'<1':p===100&&f<1-1e-8?'>99':p)+'%'
}
function finishCue(st,o,data){
 const danger=o.penalty>0,caution=o.block>=0||o.label==='Sand'
 const name=o.block>=0?o.label:o.label==='Beyond'?'Out of bounds':o.label==='Sand'?'Bunker':o.label
 const detail=o.holed?'Cup':o.putts?o.putts+'-putt zone':o.block>=0?'Blocked':'First contact'
 return {name,detail,left:dist(o.final,pin),roll:0,hops:0,tone:danger?'red':caution?'amber':o.holed||o.putts?'green':'clear',...groupOdds(st,data)}
}
// A mark is a visual reference for aim. Choosing one never solves power.
function setAimMark(p){
 if(!Number.isFinite(p.x+p.y)||dist(P.ball,p)<.001)return
 aim(p)
 P.aimMark={x:p.x,y:p.y}
}

// The list survives undo and resume. Older saves keep spent cards and
// exiles separately, so use their stable combined list on the first load.
function castHistory(){
 return P.fx.faces||[...P.spent,...P.exile.filter(c=>c.used)].map(c=>c.id)
}
const castDecisions={
 control:'Choose 0–20 yd less',foot:'Choose a new lie',exchange:'Choose cards to trade',
 forget:'Exile from discard',lock:'Put a card on top',
 recall:'Choose a discard',replay:'Return to your last lie'
}
const planXY=p=>[p.x,p.y]
function routeInk(o){
 return o.arcs.map(a=>{
  const line=[],n=a.phase==='flight'?28:a.phase==='roll'?2:8
  for(let i=0;i<=n;i++){
   const p=pointOnArc(a,a.end*i/n)
   line.push([p.x,p.y])
  }
  return [a.phase,line]
 })
}
// Whole percentages use the same rounding as the per-ball odds panel.
// Multi-ball chances still use the raw fractions of independent misses.
function displayedChance(data,name){
 const row=data.rows.find(r=>r[0]===name)
 if(!row)return 0
 return (row[2]===0||row[2]===100?row[1]:row[2])/100
}
function castFactors(){
 const f=P.fx,club=currentClub(),hex=curseStats(P.club)
 const value=(bonus,base)=>{
  const sign=bonus<0?'−':'+'
  if(abs(bonus)<1e-8)return '0%'
  return sign+Number((abs(bonus)*100).toFixed(2))+'%   '+sign+Number((abs(bonus)*base).toFixed(1))+' yd'
 }
 return {power:value(f.power-hex.distance,club.carry),width:value(f.extraSpread-f.reduce+hex.spread,club.spread)}
}
// Only the first landing belongs in a preview.
function planReading(st,data,o=firstLanding(st)){
 const cue=finishCue(st,o,data)
 const chance=k=>(data.rows.find(row=>row[0]===k)?.[1]||0)/100
 const run=o.arcs.reduce((n,a)=>n+(a.phase==='hop'||a.phase==='rebound'?a.D*a.end:0),0)
 return {cue,power:st.effort,locked:st.short,fettered:st.fettered,slide:st.slide,blood:st.blood,far:st.farthest,tax:st.tax,mph:feltWind(st),slope:st.site?.slope||0,soil:st.site?.soil||0,travel:st.travel,spread:st.radius,one:st.puttRadius,topple:st.ignore,
  hops:st.hops,skips:st.skips,curve:P.fx.curve,cup:holeRadius(),land:planXY(shotCenter(st,o)),stop:planXY(o.final),
  touch:dist(P.ball,shotCenter(st,o)),route:routeInk(o),dial:data.dial,hits:data.hits,stains:data.stains,n:data.n,effort:data.effort,
  fair:chance('Fairway'),rough:chance('Rough'),bunker:chance('Bunker'),water:chance('Water'),out:chance('OB'),
  fringe:chance('Fringe'),holeOut:chance('Hole out'),onePutt:chance('1 putt'),contact:data.water,
  obstacle:chance('Obstacle'),gate:data.gates,pass:data.bypassed,bank:data.bounced,wind:hypot(st.bend.wx,st.bend.wy),
  bounce:run+(o.bounce||0),firstBounce:o.bounce||0,median:st.radius*spreadRadiusAt(.5,st.effort),club:st.club}
}
function compareCasts(before,after,info){
 const rows=[]
 const add=(label,a,b,format=String,better=0)=>{
  if(format(a)===format(b))return
  rows.push([label,format(a),format(b),Math.sign((b-a)*better)])
 }
 const x=before.cue,y=after.cue
 const distance=n=>Number(n.toFixed(1))+' yd'
 if(before.club!==after.club)add('Club',before.club,after.club,k=>clubs[k])
 if(!before.locked&&!after.locked)add('Distance',before.travel,after.travel,distance)
 add('Spread',before.spread,after.spread,distance,-1)
 add('50% within',before.median,after.median,distance,-1)
 add('Slope',before.slope,after.slope,n=>round(n*100)+'%')
 add('Soft lie',before.soil,after.soil,n=>round(n*100)+'%',-1)
 if(before.mph!==after.mph)add('Wind',before.mph,after.mph,n=>n+' mph',-1)
 else add('Drift',before.wind,after.wind,distance,-1)
 add('Bend',before.curve,after.curve,n=>n?abs(n)+' yd '+(n<0?'L':'R'):'Straight')
 add('Roll',max(0,x.roll-before.firstBounce),max(0,y.roll-after.firstBounce),distance)
 add('Bounce',before.bounce,after.bounce,distance)
 add('Power',+before.fettered,+after.fettered,n=>n?'Full only':'Free',-1)
 add('Slide',before.slide,after.slide,n=>n?n+' yd':'Off',-1)
 add('3-putt zone',+before.blood,+after.blood,n=>n?'Over 10 yd':'Off',-1)
 add('Ball choice',+before.far,+after.far,n=>n?'Farthest':'Normal',-1)
 add('Spell cost',+before.tax,+after.tax,n=>n?'+1 Focus':'Normal',-1)
 add('Hop',before.hops,after.hops)
 add('Skips',before.skips,after.skips,String,1)
 add('Topple',before.topple,after.topple,String,1)
 add('Balls',x.balls,y.balls,String,before.far||after.far?-1:1)
 add('Cup',before.cup,after.cup,n=>Number(n.toFixed(2))+' yd',1)
 add('1-putt ring',before.one,after.one,n=>n?distance(n):'Off',1)
 // Per-ball first-contact probabilities.
 for(const [key,title,better] of [['fair','Fairway',1],['rough','Rough',-1],['bunker','Bunker',-1],
  ['water','Water',-1],['out','OB',-1],['obstacle','Obstacle',-1],['pass','Bypass',1],['gate','Gate',1],
  ['fringe','Fringe',1],['onePutt','1-putt zone',1],['holeOut','Cup',1]])
  add(title,before[key],after[key],oddsNumber,better)
 add('On green',x.green,y.green,oddsNumber,1)
 if(info.gold)add('Gold',info.goldBefore,info.goldBefore+info.gold,String,1)
 if(info.warm)add('Next shot',0,info.warm,n=>round(n*100)+'%',1)
 if(info.drawn)rows.push(['Draw','',String(info.drawn),1])
 return rows
}
// Per-card memoization is separate from the committed prediction and the
// tournament cursor. Re-entering the same card is a constant-time operation.
let inspection=null,projectingCast=false,keyboardCard=null
const previewOdds=new Map()
function clearCardFocus(){
 keyboardCard=null;hoverCard=-1;handCheck=null
 if(padCard>=0){padCard=-1;mx=my=-999}
}
function choosePreviewKey(e,k){
 if(screen||journey||flight||overview||isRival()||!P?.hand?.length)return false
 if(k==='tab'||keyboardCard&&(k==='arrowright'||k==='arrowleft')){
  e.preventDefault()
  const dir=k==='arrowleft'||k==='tab'&&e.shiftKey?-1:1,n=P.hand.length
  const from=P.hand.indexOf(keyboardCard)
  keyboardCard=P.hand[from<0?(dir>0?0:n-1):(from+dir+n)%n]
  keyAim=null;padCard=-1;handRest=null;mx=my=-999
  return true
 }
 if(!keyboardCard)return false
 const i=P.hand.indexOf(keyboardCard)
 if(k==='escape'||k==='enter'||k===' '){
  e.preventDefault()
  if(!e.repeat){clearCardFocus();if(k!=='escape'&&i>=0){unlock();offerPlay(i)}}
  return true
 }
 if(!['shift','control','alt'].includes(k))clearCardFocus()
 return false
}
function inspectCast(i){
 const card=P.hand[i]
 if(!card||screen||flight||journey||isRival())return null
 const price=cost(card),reason=castBlocker(card,price)
 const info={id:card.id,price,reason,focus:P.focus,after:P.focus,drawn:0,choice:'',rows:[]}
 if(reason)return info
 const actual=sight(),current=predict(actual,null,false)
 const token=[S.seed,P.fx.cast,P.focus,P.hand.length,hexMask(P.hand),P.draw.length,P.discard.length,P.gold,P.warm,P.slot,P.effort,currentClub().id,price,actual.echo,actual.greenEcho,P.ballType,printId(card)].join('/')
 if(!inspection||inspection.current!==current)inspection={current,cache:new WeakMap()}
 const old=inspection.cache.get(card)
 if(old?.token===token)return old.info
 const saved=P,before=planReading(actual,current),now=castFactors(),scout=scouting
 const partial=(P.effort??1)<1?stats():null
 const live=partial?.travel?planReading(partial,powerReading(partial)):null
 info.cursor=S.seed;projectingCast=true
 try{
  P=clone(saved)
  resolveCast(i,price,info)
  delete info.cursor
  info.after=P.focus
  info.gold=P.gold-saved.gold;info.goldBefore=saved.gold;info.warm=P.warm-saved.warm
  info.next=castDecisions[info.choice]||''
  const st=sight(),data=predict(st,previewOdds,false)
  const after=planReading(st,data)
  info.rows=compareCasts(before,after,info)
  if(live){
   const played=stats(),outlook=planReading(played,powerReading(played))
   // Compare actual odds without putting the partial-shot carry on screen.
   live.travel=before.travel;outlook.travel=after.travel
   info.playRows=compareCasts(live,outlook,info)
  }
  const factors=castFactors()
  if(now.power!==factors.power||now.width!==factors.width)info.factors=factors
  if(data!==current)info.proposal=after
  if(after.cue.balls>1)info.balls=after.cue.balls
  if(!info.choice){
   if(card.id===18||groveFx(card.id)?.discount)info.next='Hand costs fall by 1'
   else if(!info.rows.length)info.next=info.after>info.focus?'Gain Focus':'Same shot on this lie'
  }
 }finally{P=saved;projectingCast=false;scouting=scout}
 inspection.cache.set(card,{token,info})
 return info
}
