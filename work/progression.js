// The archive is a sidecar. The actual run commits first and retains the
// current receipt so a retry can safely rebuild the most recent entry.
let localSession=0,archivePending=false
function runIdentity(run=S){
 if(!run.bookId)run.bookId=Date.now().toString(36)+'-'+(run.seed>>>0).toString(36)+'-'+(++localSession)
 return run.bookId
}
function emptyArchive(){
 return {version:1,tourCleared:0,counts:{},byHero:{},byCourse:{},cards:{},gear:{},relics:{},guests:{},visits:{},discoveries:{},badges:{},modes:{},rounds:[],played:[],bills:[],ladders:{},ghosts:{},master:{},sets:{},foils:{},rank:0}
}
// Number of campaign nines cleared, in the fixed tour order, not map ID
// order. This stays independent of the active save and the 60-round log.
function qualifyingNine(id,n,score,cut){
 const slot=courseOrder.indexOf(id)
 return slot>=0&&n===9&&Number.isInteger(score)&&Number.isInteger(cut)&&score<=cut?slot+1:0
}
function savedCuts(run){
 if(!onTour(run)||run.trial)return 0
 let rank=0
 for(const r of run.tour)if(r)rank=max(rank,qualifyingNine(r.nine,r.scores?.length,r.score,r.cut))
 const p=run.players?.[0]
 if(p)rank=max(rank,qualifyingNine(run.nine,p.scores?.length,p.score,postedCut(run.nine,run)))
 return rank
}
function availableNine(id){
 const i=courseOrder.indexOf(id)
 return i>=0&&i<=career.tourCleared
}
function readArchive(key){
 const a=read(key,null)
 return a?.version===1&&Array.isArray(a.rounds)&&Array.isArray(a.played)&&a.counts&&a.byHero&&a.byCourse?a:null
}
function clearedNines(a){
 if(!a)return 0
 let rank=Number.isInteger(a.tourCleared)?clamp(a.tourCleared,0,courseOrder.length):0
 for(const r of a.rounds)if(r?.mode==='tour')
  rank=max(rank,qualifyingNine(r.nine,r.scores?.length,r.score,r.cut===undefined?cutByCourse[r.nine]:r.cut))
 return rank
}
function loadArchive(){
 const primary=readArchive('archive'),backup=readArchive('archive.bak')
 const a={...emptyArchive(),...(primary||backup)}
 // Unlocks are permanent. Preserve the best qualifying campaign across
 // both copies without importing stale tallies, equipment or transactions.
 let rank=max(clearedNines(primary),clearedNines(backup))
 // Earlier editions saved the posted cut with the leaderboard. Records
 // predating the cut field can also be recovered from the tour journal.
 const scores=read('scores',[])
 if(Array.isArray(scores))for(const r of scores)if(r?.mode===0&&!r.failed&&!r.format)
  rank=max(rank,qualifyingNine(r.nine,r.holes,r.score,r.cut))
 a.tourCleared=rank
 return a
}
let career=loadArchive()
function countIn(b,k,q=1){b[k]=(b[k]||0)+q}
function awardBadge(a,key){
 if(a.badges[key])return
 a.badges[key]=S?.date||new Date().toISOString().slice(0,10)
}
function roundKey(run=S){return (run.bookId||'classic')+'/'+(run.cycle||0)+'/'+run.nine}
function swingHistory(o){
 if(S.practice||S.trial||S.turn)return
 const s=P.roundStats
 s.castList??=[];s.gearList??=[];s.line??=[]
 s.castList.push(...(P.fx.faces||[]))
 s.gearList.push('c'+currentClub().id,'b'+activeBallId(P))
 const start=P.ball
 if(o.block>=0&&!['stone','turret'].includes(trees[o.block]?.pic))countIn(s,'treeHits')
 if(o.label!=='Beyond'&&o.label!=='Water'&&!o.penalty&&s.last===0)s.bestDrive=max(s.bestDrive||0,dist(start,o.q))
 if(o.holed&&s.last===2)s.chip=wagerYards(start,pin)
 s.line.push({club:s.last,from:[start.x,start.y].map(round),
  to:[o.q.x,o.q.y].map(round),trace:o.echoPath||[],land:o.label,penalty:o.penalty||0})
}
function keepTrace(o){
 if(S.practice||S.trial||S.turn||!o.arcs?.length)return
 const coords=[]
 for(const a of o.arcs){
  const n=a.phase==='flight'?10:4
  for(let i=1;i<=n;i++){
   const p=pointOnArc(a,i/n*(a.end??1))
   coords.push(round(p.x*5),round(p.y*5),round((p.height||0)*5))
  }
 }
 o.echoPath=coords
}
function postResult(){
 if(S.practice||S.trial||S.turn||!P.roundStats)return
 runIdentity()
 const a=P.roundStats,score=P.strokes-par,g=heroId()
 const row={hole:S.hole,round:roundKey(),i:layoutIndex(),nine:S.nine,par,hero:g,score,date:S.date,
  made:!!P.holed,putts:P.autoPuts||0,mode:S.format||'tour',cut:onTour()?postedCut(S.nine):null,conditions:S.sky?.kind||'clear',
  fair:a.teeLie==='Fairway',gir:!!a.green&&P.strokes-(P.autoPuts||0)<=par-2,sand:a.sand||0,
  recovered:!!a.sand&&P.holed&&score<=0,water:a.water||0,out:a.ob||0,trees:a.treeHits||0,
  drive:round(a.bestDrive||0),chip:round(a.chip||0),earned:marshalTotal()+P.gold-(P.purseAtTee??P.gold),
  spells:a.castList||[],gear:a.gearList||[],trace:a.line||[],feats:Object.keys(a.feats||{}),sets:harmony().counts.map((v,i)=>v>=2?crests[i].key:'').filter(Boolean),
  guest:S.challenge?.rival,duel:S.challenge?.result||'',relics:P.relics.slice(),course:courseName(),wind:S.wind?.mph||0,
  event:markFixture(),gate:!!a.crossedGate,weatherSeed:S.weatherSeed,weather:S.weatherRule||map.climate||'',isEnd:isLastHole(),total:P.score,history:[...P.scores]}
 const last=S.roundReceipt
 // The final hole can reenter the tally when a previous version is loaded.
 if(!last||last.round!==row.round||last.hole!==row.hole)S.roundReceipt=row
 archivePending=true
}
function trackCount(b,r){
 countIn(b,'holes');countIn(b,'score',r.score);countIn(b,'strokes',r.score+r.par)
 if(r.par>3){countIn(b,'drivingHoles');if(r.fair)countIn(b,'fairways')}
 if(r.gir)countIn(b,'regulation')
 if(r.recovered)countIn(b,'recoveries')
 for(const k of ['sand','water','out','trees','earned','putts'])countIn(b,k,r[k])
 if(r.putts===1)countIn(b,'onePutts')
 if(r.made){
  if(r.score+r.par===1)countIn(b,'aces')
  if(r.score<=0)countIn(b,r.score===0?'pars':r.score===-1?'birdies':r.score===-2?'eagles':'albatrosses')
  if(!r.putts)countIn(b,'holeOuts')
 }
 if(r.duel==='win')countIn(b,'wins')
 if(r.putts)countIn(b,'puttingHoles')
 countIn(b,'casts',r.spells.length)
 b.drive=max(b.drive||0,r.drive);b.chip=max(b.chip||0,r.chip)
 if(r.isEnd){
  countIn(b,'rounds')
  b.best=min(b.best??1000,r.total)
  countIn(b,'roundScore',r.total)
 }
}
function tallyRecord(a,r){
 const key=r.round+'/'+r.hole
 const before=a.tourCleared||0
 if(r.isEnd&&r.mode==='tour')a.tourCleared=max(before,qualifyingNine(r.nine,r.history?.length,r.total,r.cut))
 if(a.played.includes(key))return a.tourCleared>before
 a.played.push(key)
 if(a.played.length>512)a.played.shift()
 scoreFixture(a,r)
 if(r.gate)awardBadge(a,'gate')
 const hero=a.byHero[r.hero]??={},area=a.byCourse[r.nine]??={}
 for(const b of [a.counts,hero,area])trackCount(b,r)
 for(const id of r.spells){
  countIn(a.cards,id)
  if(mythic(id))awardBadge(a,'myth'+id)
 }
 for(const id of r.gear)countIn(a.gear,id)
 for(const id of r.relics)a.relics[id]=1
 if(r.duel&&r.guest!=null){
  const b=a.guests[r.guest]??={}
  countIn(b,r.duel)
 }
 for(const id of r.feats)countIn(a.discoveries,id)
 for(const id of r.sets)countIn(a.sets,id)
 if(r.spells.length&&r.score<0)for(const id of new Set(r.spells))countIn(a.master,id)
 if(r.fair)awardBadge(a,'fair')
 if(r.score===-1)awardBadge(a,'bird')
 if(r.score<=-2)awardBadge(a,'eagle')
 if(r.made&&r.score+r.par===1)awardBadge(a,'ace')
 if(r.chip>=40)awardBadge(a,'chip')
 if(r.drive>=300)awardBadge(a,'drive')
 if(r.recovered)awardBadge(a,'sand')
 if(r.sets.length)awardBadge(a,'pair')
 if(hero.holes>=9&&hero.regulation>=3)awardBadge(a,'golfer'+r.hero)
 if(r.isEnd&&r.total<=0)awardBadge(a,'course'+r.nine)
 const k=r.nine,prev=a.ghosts[k]||{}
 const onThis=prev.round===r.round?prev:{round:r.round,hero:r.hero,date:r.date,weatherSeed:r.weatherSeed,weather:r.weather,plays:[]}
 onThis.plays[r.hole]={d:r.score,moves:r.trace}
 a.ghosts[k]=onThis
 if(r.isEnd){
  const summary={round:r.round,nine:r.nine,date:r.date,hero:r.hero,course:r.course,mode:r.mode,cut:r.cut,event:r.event,scores:r.history,score:r.total}
  a.rounds.unshift(summary);a.rounds.length=min(60,a.rounds.length)
  if(r.history.length===roundOrder(k).length&&onThis.plays.filter(Boolean).length===r.history.length){
   a.replays??={};a.replays[k]=onThis
  }
  if(r.total<=0)awardBadge(a,'cut')
 }
 return true
}
function updateBill(a){
 const p=S.players[0],log=p?.shopLog||{}
 if(!p||!S.bookId)return false
 let entry=a.bills.find(b=>b.id===S.bookId)
 if(!entry){entry={id:S.bookId,spent:0,purchases:0,upgrades:0};a.bills.push(entry);if(a.bills.length>80)a.bills.shift()}
 let changed=false
 for(const id of myths)if(p.deck.some(t=>t.id===id)&&!a.badges['myth'+id]){
  awardBadge(a,'myth'+id);changed=true
 }
 for(const [key,v] of [['spent',log.spent],['purchases',log.bought],['upgrades',p.upgrades||0]]){
  const d=v-entry[key]
  if(d>0){entry[key]=v;countIn(a.counts,key,d);changed=true}
 }
 for(const [i,n] of (log.visits||[]).entries()){
  const k='stall'+i,d=n-(entry[k]||0)
  if(d>0){entry[k]=n;countIn(a.visits,i,d);changed=true}
 }
 for(const id of Object.keys(log.guests||{}))if(!a.guests[id]){a.guests[id]={};changed=true}
 if(log.fox&&!a.badges.merchant){awardBadge(a,'merchant');changed=true}
 if(changed){
  for(const s of p.racks||[])for(const n of s)a.gear['c'+n]??=0
  for(const n of p.balls||[])a.gear['b'+n]??=0
  for(const card of p.deck)if(card.level===4){a.foils[card.id]=1;awardBadge(a,'ink')}
  if(a.counts.upgrades)awardBadge(a,'page')
 }
 return changed
}
function commitArchive(){
 if(!archivePending||!S||S.practice||S.trial||journalRun.conflict||journalRun.pending)return
 const r=S.roundReceipt
 const a=clone(career),tallied=r&&tallyRecord(a,r)
 const spent=updateBill(a)
 a.tourCleared=max(a.tourCleared,savedCuts(S))
 if(!tallied&&!spent&&a.tourCleared===career.tourCleared){archivePending=false;return}
 // A second window may have finished a nine since this ledger was opened.
 a.tourCleared=max(a.tourCleared,clearedNines(readArchive('archive')),clearedNines(readArchive('archive.bak')))
 if(storeData('archive',a)){
  career=a;archivePending=false
  storeData('archive.bak',career)
 }else{journalRun.retryAt=clock+10;saveNotice('Run saved. Make space to update local records.',5)}
}
