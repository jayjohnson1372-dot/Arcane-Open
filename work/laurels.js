// Measured once, after the real solver has finished. No prize checks in the
// predictor. Compare in yards from the actual strike, never from the drop.
const laurels=[
 ['Perfect Strike','From 100 yd or more, finish within 1 yd of the intended spot on fairway or green.',2],
 ['Great Recovery','After a penalty or a blocked shot, reach the green from at least 45 yd.',3],
 ['Water Skip','Bounce on water and finish on the fairway or green.',3],
 ['Threaded the Needle','Fly between two obstacles with under 4 yd clearance on each side and finish cleanly.',4],
 ['Long Drive','Land a tee drive of 275 yd or more on fairway or green.',3],
 ['Pin Seeker','Finish within 2 yd of the cup from at least 80 yd.',3],
 ['Unbelievable Bounce','Reach the green after a rebound from an obstacle.',4],
 ['Bunker Escape','Hit the green from sand from 30 yd or more.',2],
 ['Against the Wind','Make 120 yd in a headwind of at least 12 mph and finish on fairway or green.',2],
 ['Precision Landing','From at least 125 yd, land within the one-putt circle.',3],
 ['Magical Combination','Play three different cards on a stroke and reach the green from at least 75 yd.',2],
 ['Close Call','Stop on safe grass within 2 yd of water or a cliff after a shot of 100 yd or more.',2]
]
function narrowEscape(o){
 const arc=o.arcs[0]
 if(!arc||arc.D<30||o.bypassed?.length||o.rebound)return false
 // Sample the actual bent flight at two-yard intervals under canopy height.
 const n=Math.ceil(arc.D*arc.end/2),live=trees.filter((q,i)=>!P.broken.includes(i)&&q.r>1)
 for(let j=1;j<n;j++){
  const p=pointOnArc(arc,arc.end*j/n)
  if(p.height>50)continue
  const prev=pointOnArc(arc,arc.end*(j-1)/n)
  let sides=0
  for(const q of live){
   const dx=q.x-p.x,dy=q.y-p.y
   if(abs(dx)>q.r+4||abs(dy)>q.r+4||p.height>(q.h??q.height??22))continue
   const margin=hypot(dx,dy)-q.r
   if(margin<0||margin>=4)continue
   sides|=dx*(p.y-prev.y)<dy*(p.x-prev.x)?1:2
   if(sides===3)return true
  }
 }
 return false
}
function nearEdge(p){
 for(let i=0;i<16;i++){
  const a=TAU*i/16
  if(['Water','Beyond'].includes(lie({x:p.x+2*cos(a),y:p.y+2*sin(a)})))return true
 }
 return false
}
function describeResult(o,st){
 const yardage=dist(P.ball,o.final),carry=dist(P.ball,o.points[0])
 let roll=0,last=P.ball
 for(const [j,a] of o.arcs.entries()){
  if(a.phase==='roll')roll+=a.D*a.end
  last=o.points[j]
 }
 const green=!!(o.holed||o.putts),remaining=o.holed?0:dist(o.q,pin)
 const dry=green||o.label==='Fairway',safe=dry||o.label==='Rough'||o.label==='Fringe'
 const wind=-(st.windMph??S.wind.mph)*(st.a.x*cos(S.wind.angle)+st.a.y*sin(S.wind.angle))
 const from=dist(P.ball,pin),r=P.roundStats
 const tests=[
  dry&&yardage>=100&&dist(o.final,st.goal)<=1&&!o.rebound,
  green&&from>=45&&(st.pass>=0||!!r.priorDrop),
  dry&&o.waterContact&&o.skipped,
  dry&&narrowEscape(o),
  dry&&yardage>=275&&st.club===0&&!P.strokes,
  green&&remaining<=2&&from>=80,
  green&&!!o.rebound,
  green&&st.l==='Sand'&&from>=30,
  dry&&yardage>=120&&wind>=12,
  green&&from>=125&&(o.holed||o.putts===1),
  green&&from>=75&&new Set(P.fx.faces||[]).size>=3,
  safe&&yardage>=100&&nearEdge(o.q)
 ]
 const merits=tests.flatMap((x,i)=>x?[i]:[])
 const set=harmony(),bonuses=[]
 if(set.storm>=2&&st.drift>0)bonuses.push('Wind ward')
 if(set.flame>=2&&P.fx.cast)bonuses.push('Spell power')
 if(set.grove>=2&&st.l==='Rough')bonuses.push('Rough control')
 if(set.rime>=2&&roll>0)bonuses.push('Roll control')
 if(set.steel>=2)bonuses.push(o.rebound?'Softer rebound':'Steady aim')
 if(set.coin>=2&&!P.setGold)bonuses.push('Treasure Hunter')
 if(o.gate)bonuses.unshift('Gate crossing')
 return {yardage,carry,roll,remaining,merits,bonuses,clubGold:shotGold(o),
  replay:green&&o.holed&&from>=30?'Long chip-in':merits.includes(1)||merits.includes(7)&&from>=65?'Great recovery':
   o.rebound&&(green||o.waterContact||o.block>=0&&o.block!==o.rebound.index||o.rebound.distance>=6&&o.bypassed?.length)?'Off the bank':
   merits.includes(2)&&green?'Water skip':''}
}
function rewardValue(d){
 if(!d||S.practice||S.trial||isRival())return 0
 const r=P.roundStats
 return max(0,min(9-(r.featGold||0),d.merits.reduce((n,i)=>n+(r.feats?.[i]?0:laurels[i][2]),0)))
}
function honourResult(o){
 const d=o.report,r=P.roundStats
 if(!d||!r||isRival()||S.trial)return
 if(o.gate)r.crossedGate=true
 r.priorDrop=!!(o.penalty||o.waterSave)
 const pay=rewardValue(d)
 r.featGold=(r.featGold||0)+pay
 r.feats??={}
 for(const i of d.merits)r.feats[i]=true
 r.lastReport={...d,pay}
 if(hasReview()&&shotRecord.stroke===P.strokes+1){
  const take=shotRecord.takes[shotRecord.which]
  if(take){take.o.report={...d,pay};shotRecord.committed=true}
 }
}
function finishBanner(j,o){
 const d=o.report,m=W/2,move=j.moves?.[0]
 if(!d||o.penalty||o.waterSave||o.block>=0||j.puff>=0||o.gopher||!move)return false
 const t=j.t-(j.atLie?move.len*.52:0),amount=rewardValue(d)+(d.clubGold||0)
 const a=reduceIdle.matches?1:easeBetween(t,0,.12)*(1-easeBetween(j.t,j.len-.16,j.len))
 const w=490,x=m-w*.5,y=H-136+12*(1-a)
 const mark=d.merits[0],near=o.putts&&d.remaining<2
 const top=mark==null?near?voices[heroId()][1]:o.gate?'Through the gate':o.label:laurels[mark][0]
 const colour=o.putts?'tide':o.label==='Sand'?'amber':'slate'
 c.save();c.globalAlpha*=a
 ledgerFrame(x,y,w,96,false,false,1)
 const feeling=near?'near':mark===6?'shock':mark!=null?'proud':o.putts===1?'glad':
  o.putts===3?'dismay':o.label==='Sand'||o.label==='Rough'&&d.yardage<50?'doubt':''
 if(feeling)portraitAnswer(o.golfer??heroId(),x+47,y+47,64,feeling,t)
 else compassRose(x+47,y+46,22,'#ffdf8d')
 const q=x+91
 brassType(top,q,y+25,22,236,'#fff2c6','left')
 fieldText(fmt(d.yardage)+' yd',x+w-21,y+25,22,116,gold,'right',800)
 fieldText('Carry '+fmt(d.carry)+'    ·    Roll '+fmt(d.roll)+'    ·    '+(o.putts?o.putts+' putt'+(o.putts===1?'':'s'):top===o.label?clubs[P.club]:o.label),q,y+52,16,w-114,'#fff4dc','left')
 const line=[...d.merits.slice(1).map(i=>laurels[i][0]),...d.bonuses].join('  ·  ')
 fieldText(line||(near?'Just past the lip':o.putts?'On the green':map.name),q,y+74,15,amount?245:365,enamelTones[colour][3],'left')
 if(amount)fieldText('+'+amount+' gold',x+w-21,y+74,16,113,gold,'right')
 c.restore()
 return true
}
