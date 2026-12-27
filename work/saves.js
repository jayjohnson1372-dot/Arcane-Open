// One committed snapshot, plus an independent copy. Old saves are plain
// objects, so the primary stays readable by previous editions of the game.
const journalRun={last:null,pending:null,backup:null,issue:'',until:0,retryAt:0,conflict:false,verified:false}
function runStamp(raw){
 // Detect accidental truncation or corruption, including valid JSON edits.
 let sum=0
 for(let i=0;i<raw.length;i++)sum=(Math.imul(sum,31)+raw.charCodeAt(i))>>>0
 return raw.length+'-'+sum
}
// Keep the old numbers reserved. Repair the selected save and each undo
// state after verifying integrity, using only private RNG for replacements.
const removedHex=id=>id===42||id===43||id===44
const unavailableCopy=id=>removedHex(id)||id===20||id===21||retiredThisEdition.has(id)
function retirePendingChoice(data){
 const state=data.S,p=state.players[state.turn]
 const page=data.screen
 const removed=page==='control'||page==='foot'
 // When retiring a discard leaves no valid target, cancel the pending
 // choice exactly as the player would. The reserved order stays intact.
 const empty=['forget','recall'].includes(page)&&p?.discard?.length&&p.discard.every(c=>unavailableCopy(c.id)||isHex(c.id))
 if(!removed&&!empty)return
 const last=data.undo?.at(-1)
 if(last?.turn===state.turn&&last.hole===state.hole&&last.nine===state.nine&&last.players?.[last.turn]){
  data.S=data.undo.pop()
 }else if(p){
  // Old snapshots can lack undo history. The retired prompts each cost
  // one Focus. Return it once, then continue from the saved lie.
  p.focus=(p.focus||0)+1
  if(p.fx?.cast>0)p.fx.cast--
  if(p.played>0)p.played--
 }
 data.screen=''
}
function cleanSavedOffer(state,g){
 const ids=g.offer?.ids
 if(!Array.isArray(ids)||!ids.some(unavailableCopy))return
 if(g.offer.done||ids.some(removedHex)){
  g.offer.ids=ids.filter(id=>!unavailableCopy(id))
  return
 }
 const spare=cardPool.filter(id=>!ids.includes(id))
 g.offer.ids=ids.map((id,j)=>unavailableCopy(id)
  ?spare.splice(((state.seed>>>0)+j*17+id)%spare.length,1)[0]:id)
}
function cleanLegacyPiles(data){
 if(!Array.isArray(data?.S?.players))return
 retirePendingChoice(data)
 const paid=data.screen==='dispel'
 for(const state of [data.S,...(data.undo||[])]){
  for(const [hero,deck] of Object.entries(state.trimmedGuests||{})){
   if(Array.isArray(deck))state.trimmedGuests[hero]=deck.filter(id=>!unavailableCopy(id))
  }
  for(const [index,g] of state.players.entries()){
   adoptCurses(state,g)
   // Only serial 6 can be the retired starting slot in a Signature run.
   // Acquired copies are removed. Keep upgrades on the starting slot.
   const hero=state.heroes?.[index]
   const old=hero===1?92:hero===7?61:0
   const swap=index===0&&state.deckStyle===1&&old&&g?.deck?.some(c=>c.id===old&&c.serial===6)
   const settle=paid&&state===data.S&&index===state.turn
   for(const pile of [g,g?.lastLie,g?.before]){
    if(!pile)continue
    delete pile.hex
    if(pile.fx)delete pile.fx.bane
    if(swap)for(const key of ['deck','hand','draw','discard','spent','exile']){
     if(Array.isArray(pile[key]))for(const c of pile[key])if(c?.id===old&&c.serial===6)c.id=houseCards[hero][1]
    }
    if(Array.isArray(pile.fx?.faces))pile.fx.faces=pile.fx.faces.filter(id=>!unavailableCopy(id))
    for(const key of ['deck','draw','discard','spent','exile']){
     const list=pile[key]
     if(Array.isArray(list)&&list.some(c=>unavailableCopy(c?.id)))pile[key]=list.filter(c=>!unavailableCopy(c?.id))
    }
    const hand=pile.hand
    if(!Array.isArray(hand))continue
    const bonus=settle&&pile===g
    if(!bonus&&!hand.some(c=>unavailableCopy(c?.id)))continue
    // A replacement is the next real card. If a recycle is necessary use
    // an isolated shuffle so the pending shot and campaign seed stay put.
    function replacement(){
     if(!Array.isArray(pile.draw))return
     if(!pile.draw.length&&Array.isArray(pile.discard)&&pile.discard.length){
      pile.draw=treeShuffle(pile.discard,rng((state.seed^0x213c6107)>>>0))
      pile.discard=[]
     }
     return pile.draw.shift()
    }
    const kept=[],selected=[]
    for(const [i,a] of hand.entries()){
     if(unavailableCopy(a?.id)){
      const next=replacement()
      if(next)kept.push(next)
     }else{
      if(pile.exchange?.includes(i))selected.push(kept.length)
      kept.push(a)
     }
    }
    if(bonus){
     const next=replacement()
     if(next)kept.push(next)
    }
    if(Array.isArray(pile.exchange))pile.exchange=selected
    pile.hand=kept
   }
   cleanSavedOffer(state,g)
   const deal=g.sale?.wood
   if(deal?.done){
    if(unavailableCopy(deal.received)||unavailableCopy(deal.print?.id)){
     deal.retired=true
     delete deal.received;delete deal.print;delete deal.oldPrint
    }
    if(unavailableCopy(deal.given)||unavailableCopy(deal.oldPrint?.id)){
     delete deal.given;delete deal.oldPrint
    }
    if(deal.choices?.some(unavailableCopy))deal.choices=deal.choices.filter(id=>!unavailableCopy(id))
   }
   if(unavailableCopy(g.offer?.pick))g.offer.pick=null
   if(g?.sale)for(const key of ['marshalPick','treePick'])if(unavailableCopy(g.sale[key])){
    if(retiredThisEdition.has(g.sale[key]))g.offer??={done:true,pick:null}
    delete g.sale[key]
   }
  }
 }
 if(paid)data.screen=''
}
function validSnapshot(data){
 const s=data?.S
 if(!s||!Array.isArray(s.players)||!s.players[s.turn]||!Array.isArray(s.heroes)||
  !Number.isInteger(s.hole)||s.hole<0||!Number.isInteger(s.nine??0)||(s.nine??0)<0||s.nine>=9||s.hole>=((s.version||0)<38&&s.nine===2?18:runLength(s))||!holes[layoutIndex(s)]||
  !Number.isFinite(s.seed)||s.practice)return false
 const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const cards=a=>Array.isArray(a)&&a.every(v=>Number.isInteger(v?.id)&&spells[v.id])
 for(const g of s.players){
  if(!g||!cards(g.deck)||!Array.isArray(g.scores)||!Number.isFinite(g.gold))return false
  for(const k of ['draw','hand','discard','exile','spent'])if(g[k]!=null&&!cards(g[k]))return false
 }
 const p=s.players[s.turn]
 if(!point(p.ball)||!p.fx||!Array.isArray(p.hand)||!Array.isArray(p.draw))return false
 if(data.screen==='pick'&&(!Array.isArray(data.choices)||!data.choices.length||!data.choices.every(o=>point(o?.q))))return false
 if(data.undo!=null&&(!Array.isArray(data.undo)||!data.undo.every(u=>u?.players?.[u.turn])))return false
 return !data.screen||['reward','tally','end','pick',...cardDialogs].includes(data.screen)
}
function unpackRun(text){
 if(!text)return null
 try{
  const data=JSON.parse(text)
  if(data?.integrity!=null){
   const raw=text.slice(0,text.lastIndexOf(',"integrity":'))+'}'
   if(runStamp(raw)!==data.integrity)return null
   delete data.integrity
  }
  cleanLegacyPiles(data)
  return validSnapshot(data)?data:null
 }catch{return null}
}
function saveNotice(message,seconds=0){
 journalRun.issue=message
 journalRun.until=seconds?clock+seconds:Infinity
}
function lastRun(d){
 const j=journalRun,k=storageKey('run')
 if(j.pending)return unpackRun(j.pending)||d
 try{
  const text=localStorage.getItem(k),data=unpackRun(text)
  j.last=text
  if(data)return data
  const backup=localStorage.getItem(k+'.backup'),recovered=unpackRun(backup)
  if(recovered){
   j.backup=backup
   saveNotice('Recovered your run from its backup',6)
   commitRun(backup)
   return recovered
  }
  if(text||backup)saveNotice('Could not read the saved run. Starting a run replaces it.')
 }catch{saveNotice('Storage unavailable. Keep this game open.')}
 return d
}
function commitRun(text){
 const j=journalRun,k=storageKey('run')
 if(j.conflict){j.pending=text;return false}
 let saved=false
 try{
  const prior=localStorage.getItem(k)
  if(prior!==j.last&&prior!==text&&j.verified&&unpackRun(prior)){
   j.conflict=true;j.pending=text
   saveNotice('Another window saved a run. Reload to use that save.')
   return false
  }
  if(prior!==text){
   try{localStorage.setItem(k,text)}
   catch(e){
    // Only release our redundant copy if the current primary is intact.
    if(e.name!=='QuotaExceededError'||!unpackRun(prior)||!localStorage.getItem(k+'.backup'))throw e
    localStorage.removeItem(k+'.backup');j.backup=null;localStorage.setItem(k,text)
   }
   if(localStorage.getItem(k)!==text)throw Error('Save verification failed')
  }
  saved=true;j.last=text;j.verified=true
  const wasPending=!!j.pending
  j.pending=null
  if(localStorage.getItem(k+'.backup')!==text){
   localStorage.setItem(k+'.backup',text)
   if(localStorage.getItem(k+'.backup')!==text)throw Error('Backup verification failed')
  }
  j.backup=text
  if(wasPending||j.issue.startsWith('Saved without'))saveNotice('Run saved',2.4)
  return true
 }catch{
  j.retryAt=clock+5
  if(saved){
   j.backup=null;saveNotice('Saved without a backup. Check storage space.',6)
  }else{
   j.pending=text;saveNotice('Save paused. Keep the game open while it retries.')
  }
  return saved
 }
}
function saveSnapshot(data){
 const raw=JSON.stringify(data)
 const text=raw.slice(0,-1)+',"integrity":"'+runStamp(raw)+'"}'
 if(text===journalRun.last&&text===journalRun.backup&&!journalRun.pending)return true
 return commitRun(text)
}
function drawSaveNotice(){
 const j=journalRun
 if(j.pending&&!j.conflict&&clock>=j.retryAt)commitRun(j.pending)
 if(archivePending&&!j.pending&&!flight&&!journey&&clock>j.retryAt)commitArchive()
 if(!j.issue||j.until<clock)return
 const w=min(648,max(220,j.issue.length*9+42)),y=titleOpen&&screen==='title'?84:screen?H-24:119
 box((W-w)/2,y-17,w,34,j.pending?'#722a1bf5':'#142637f2',8)
 txt(j.issue,W/2,y,16,'#ffeab7')
}
function flushRun(){
 if(!titleOpen&&S&&!S.practice&&!flight&&!journey&&!travel&&(down||padDirty||screen==='reward'&&bazaar?.step>=0))checkpoint()
 const j=journalRun
 if(j.pending&&!j.conflict)commitRun(j.pending)
}
window.addEventListener('pagehide',flushRun)
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)flushRun()})
window.addEventListener('storage',e=>{
 if(e.key!==storageKey('run')||e.newValue===journalRun.last)return
 if(titleOpen&&screen==='title'&&!travel&&!journalRun.pending){titleSave=lastRun(null);return}
 if(!S?.practice&&S){
  journalRun.conflict=true
  saveNotice('Another window saved a run. Reload to use that save.')
 }
})
