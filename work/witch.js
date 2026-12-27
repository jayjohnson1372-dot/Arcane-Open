const firstHex=142,leadroot=142,wispwind=143,thorncup=144
const fetter=145,nightwing=146,cindercoil=147,gravesand=148,mirrorbane=149,evilEye=150,rimekiss=151,bloodmoon=152,hush=153
// Each row is also the source for the live Focus seal and the deck inspector.
const witchDesigns=[
 ['Leadroot',   '#cd8aff','#462261','−25% Distance'],
 ['Wispwind',   '#6bfff5','#09404b','+25% Spread'],
 ['Thorncup',   '#ff79b0','#5f1437','No one-putt ring'],
 ['Fetter',     '#ffb560','#592b19','Full power only'],
 ['Nightwing',  '#db90ff','#4e1a62','+20 mph Wind','+10% Spread'],
 ['Cindercoil', '#ff836d','#651c29','−15% Distance','+10% Spread'],
 ['Gravesand',  '#ffcc67','#7a4617','Apply sand penalty'],
 ['Mirrorbane', '#82beff','#183f70','+1 Scramble','Farthest ball counts'],
 ['Evil Eye',   '#ffe269','#594018','+35% Driver Spread','+15% other clubs'],
 ['Rimekiss',   '#8eeaff','#124867','Slide 25 yd','NW to NE at random'],
 ['Blood Moon', '#ff7894','#64152d','+20% Spread','3 putts beyond 10 yd'],
 ['Hush',       '#ff8ae9','#611556','Spells cost','1 extra Focus']
]
const curseCosts=[1,1,1,1,2,1,1,1,1,1,1,1]
const witchColor=witchDesigns.map(d=>d[1])
const witchPrints=witchDesigns.map(([name,,, ...effects],i)=>[name,curseCosts[i],effects.join(' • '),'While in hand',4])
const curseNotes=[
 'The roots steal a quarter of your club’s printed distance. Bonus yards stay intact.',
 'A crosswind widens your shot by a quarter of the club’s printed spread.',
 'The one-putt ring vanishes. Direct hits still drop in. Blood Moon can still add a third putt.',
 'Your power bar is locked at full strength. You can change clubs or lock the wedge to a reachable cup.',
 'Wind blows 20 mph harder in the same direction. Wind protection still works. Gusts also add 10% spread.',
 'The coils shorten your shot and widen its spread. Both use the club’s printed stats.',
 'Play with the usual sand penalty, even on the tee. Sand protection works and the penalty only applies once.',
 'An extra ball flies. You must take the lie farthest from the cup, even if another ball went in.',
 'The eye widens your driver’s spread most. Switch to an iron or wedge for the smaller penalty.',
 'After rolling or hopping, slide 25 yards on a random curve between northwest and northeast. The cup and hazards can stop it.',
 'Outside the red 10-yard ring, the green takes three putts. A larger one-putt ring still wins inside its edge.',
 'Ordinary cards cost 1 extra Focus. Curses keep their printed discard costs.'
]
const curseFamilies=[
 [leadroot,fetter,gravesand,cindercoil],
 [wispwind,nightwing,mirrorbane,evilEye],
 [thorncup,rimekiss,bloodmoon,hush]
]
// The original orders are needed to migrate an unfinished Build 87 deal.
const witchSeals={
 22:[leadroot,wispwind,thorncup], // Briarwatch 5 · Watchtower
 14:[leadroot,wispwind,thorncup], // Stormcrown 6 · Longwater
  2:[wispwind,leadroot,thorncup], // Feywood Glen 3 · Hookwood
 35:[leadroot,wispwind,thorncup]  // Moonfall Vale 9 · Scarlet Pass
}
const curseSheets=[490,492,494],witchSheets=[489,491,493,...curseSheets]
const isHex=id=>id>=firstHex&&id<firstHex+witchPrints.length
const ordinaryCard=card=>!isHex(card.id)
// Sample independently of hand order, terrain, wind and all future shots.
// Once a mark is dealt it cannot return, even after a fountain removal.
function curseOrder(seed,prior=[]){
 const sample=rng((seed^0xf56c32d7)>>>0),result={}
 const sites=[22,14,2,35].filter(i=>!prior.includes(i))
 for(const k of prior)if(witchSeals[k])result[k]=witchSeals[k].slice()
 for(const group of curseFamilies){
  // Older runs received the original trio on every previous visit.
  const pool=group.slice(prior.length?1:0)
  for(const k of sites){
   const i=floor(sample()*pool.length)
   ;(result[k]??=[]).push(pool.splice(i,1)[0])
  }
 }
 return result
}
function visitation(run=S,commit=false){
 if(!run||run.practice||run.format||run.trial||run.legacyHighlands)return null
 const k=layoutIndex(run)
 if(!witchSeals[k])return null
 const plan=run.vesperOrder??curseOrder(run.weatherSeed??run.seed,run.players?.[0]?.vesperVisits)
 if(commit)run.vesperOrder=plan
 return plan[k]
}
// Each campaign tee grants its set once per player. The deck owns the
// prints, while the shuffled piles receive independent shot copies.
function seedCurses(cards){
 const ids=visitation(S,true)
 if(!ids||P.vesperVisits?.includes(layoutIndex()))return cards
 const pick=rng((S.seed^Math.imul(layoutIndex()+1,0x65fc343b)^0x847abc91)>>>0)
 for(const id of ids){
  const print=newPrint(P,id)
  P.deck.push(print)
  cards.splice(floor(pick()*(cards.length+1)),0,{...print})
 }
 ;(P.vesperVisits??=[]).push(layoutIndex())
 return cards
}
// Build 87 put temporary, unnumbered curses in the live deal. Adopt only
// that active visit. Never recreate a past set from the course schedule.
function adoptCurses(state,g){
 const ids=visitation(state)&&witchSeals[layoutIndex(state)]
 if(!ids||!g?.deck||g.vesperVisits||g.holed)return
 const piles=['hand','draw','discard','spent','exile'].flatMap(k=>g[k]||[])
 const loose=piles.filter(c=>isHex(c.id)&&!c.serial)
 if(!loose.length&&!g.fx?.released)return
 bindPrints(g)
 for(const id of ids){
  const print=newPrint(g,id)
  g.deck.push(print)
  const live=loose.find(c=>c.id===id)
  if(live)live.serial=print.serial
  else (g.discard??=[]).push({...print})
 }
 g.vesperVisits=[layoutIndex(state)]
}
// The physical hand is the only source of a penalty. Previewing a draw
// may show the number drawn, but cannot expose the next card by its stats.
function heldHex(id,hand=P?.hand){
 return !!hand?.some(a=>a.id===id&&!a.unknown)
}
function hexMask(hand){
 let mask=0
 for(const a of hand)if(!a.unknown&&isHex(a.id))mask|=hexBit(a.id)
 return mask
}
// Collapse duplicate copies to a single penalty. Unknown draws in the card
// inspector must never change the preview. Each lost percentage is taken
// from the printed club stat, not from a previously modified shot.
const hexBit=id=>1<<(id-firstHex)
function curseStats(k,hand=P?.hand){
 const mask=hexMask(hand||[])
 if(!mask)return noCurseStats
 const hasMark=id=>!!(mask&hexBit(id))
 const distance=(hasMark(leadroot)?25:0)+(hasMark(cindercoil)?15:0)
 const spread=(hasMark(wispwind)?25:0)+(hasMark(cindercoil)?10:0)+(hasMark(nightwing)?10:0)+
   (hasMark(evilEye)?k===0?35:15:0)+(hasMark(bloodmoon)?20:0)
 return {distance:distance/100,spread:spread/100,full:hasMark(fetter),sand:hasMark(gravesand),
  wind:hasMark(nightwing)?20:0,slide:hasMark(rimekiss)?25:0,far:hasMark(mirrorbane),
  blood:hasMark(bloodmoon),noRing:hasMark(thorncup),tax:hasMark(hush)}
}
const noCurseStats={distance:0,spread:0,full:false,sand:false,wind:0,slide:0,far:false,blood:false,noRing:false,tax:false}
function farthestLie(opts){
 return opts.reduce((a,b)=>dist(b.q,pin)>dist(a.q,pin)?b:a)
}
function recycleHand(trial){
 if(P.draw.length)return true
 if(!P.discard.length)return false
 if(trial){
  P.draw=P.discard
  for(let j=P.draw.length-1;j>0;j--){
   trial.cursor=(Math.imul(trial.cursor,1664525)+1013904223)>>>0
   const k=floor(trial.cursor/4294967296*(j+1))
   ;[P.draw[k],P.draw[j]]=[P.draw[j],P.draw[k]]
  }
 }else{
  beginShuffle(true)
  P.draw=shuffle(P.discard)
 }
 P.discard=[]
 return true
}
function endCurses(){
 if(P.fx){delete P.fx.bane;delete P.fx.released}
 for(const key of ['hand','draw','discard','spent','exile']){
  if(P[key]?.some(a=>isHex(a.id)))P[key]=P[key].filter(ordinaryCard)
 }
}
// Keep the old one-ward save readable. Each entry records its visual
// position in the rack, independent of the first-spell and combo counters.
function wards(){
 const log=P.fx.released
 return !log?[]:Array.isArray(log)?log:[log]
}
function rackHistory(){
 const list=castHistory().slice()
 for(const ward of wards())list.splice(ward.slot,0,ward.id)
 return list
}
function releaseCurse(i,v){
 const id=P.hand[i].id
 P.discard.push(...P.hand.splice(i,1))
 P.focus-=v
 P.fx.released=[...wards(),{id,slot:rackHistory().length}]
}
// Cut silver, dark enamel and briars. The price, curse name and effect
// are all live type, so the print stays readable at different hand sizes.
function witchFront(id){
 c.imageSmoothingEnabled=true
 const i=id-firstHex,ink=witchColor[i],shade=witchDesigns[i][2]
 const silver=grad(0,13,0,1027,['#f1deff','#776098','#cbbed9','#493851','#f0cfed','#73628b'])
 const edge=[15,62,58,16,692,16,735,62,735,987,695,1029,55,1029,15,987]
 c.save();c.lineJoin='round'
 poly(edge,'#100b1c');brush(17,'#100a16');brush(7,silver)
 c.clip()
 const frame=[36,73,75,36,675,36,714,73,714,971,677,1007,73,1007,36,971]
 poly(frame,shade);brush(10,'#060615');brush(4,ink)
 c.save()
 poly([49,112,701,112,701,636,647,675,103,675,49,636],'#12091e');c.clip()
 if(i<3){
  const l=[0,729,1444][i],r=[729,1444,2172][i]
  c.drawImage(assets[490],l+1,0,r-l-2,690,49,112,652,562)
 }else if([nightwing,gravesand,rimekiss,hush].includes(id)){
  const tile=[nightwing,gravesand,rimekiss,hush].indexOf(id),d=assets[494].width/2
  c.drawImage(assets[494],tile%2*d+4,floor(tile/2)*d+36,d-8,d-74,49,112,652,562)
 }else{
  const tile=i-3,d=assets[492].width/3
  c.drawImage(assets[492],tile%3*d+3,floor(tile/3)*d+26,d-6,d-63,49,112,652,562)
 }
 c.restore()
 const face=[49,654,129,672,375,651,621,672,701,654,701,959,660,994,90,994,49,959]
 poly(face,grad(0,652,0,995,[shade,'#120e22','#100b1c','#201528']))
 brush(13,'#0b0614');brush(4,ink)
 // Fluted nameplate, faceted cost seal and mirrored hooks.
 poly([53,87,88,40,661,40,709,87,677,132,375,149,75,130],grad(0,40,0,144,[shade,'#211529','#0c0714']))
 brush(12,'#0b0614');brush(4,silver)
 for(const side of [1,-1]){
  c.save()
  if(side<0){c.translate(750,0);c.scale(-1,1)}
  for(const [y,sign,k] of [[136,1,1],[665,-1,1],[663,1,.68],[990,-1,.71]]){
   c.save();c.translate(34,y);c.scale(k,sign*k)
   c.beginPath();c.moveTo(-8,0);c.lineTo(119,-8)
   c.quadraticCurveTo(47,8,21,87);c.lineTo(64,56)
   c.quadraticCurveTo(12,118,10,185);c.lineTo(-4,147)
   c.lineTo(0,81);c.lineTo(-11,60);c.closePath()
   flood('#130b1c');brush(5,'#080412')
   poly([1,4,82,0,21,29,7,64],silver)
   poly([5,95,34,77,9,136],ink)
   c.restore()
  }
  for(const y of [287,486,838]){
   dia(37,y,19,'#120a1e');brush(3,silver);dia(37,y,10,ink)
  }
  c.restore()
 }
 poly([25,46,84,15,145,46,135,124,84,169,33,124],shade);brush(14,'#0a0714');brush(5,ink)
 brassType(String(spells[id][1]),84,87,91,78,'#fff9e9')
 brassType(spells[id][0],391,87,73,433,'#fff6d9')
 dia(645,87,22,'#0e0814');brush(3,silver);star(645,87,18,ink)
 // A skull at the join identifies a curse even without its color.
 c.save();c.translate(375,660)
 poly([-66,-8,-34,-42,34,-42,66,-8,0,53],shade);brush(9,'#12091b');brush(3,ink)
 oval(0,-9,32,26,'#f4e5d3');box(-18,-7,36,28,'#f4e5d3',6)
 for(const s of [-1,1]){
  poly([5*s,-7,24*s,-17,21*s,-2,10*s,2],'#12091b')
  ln(6*s,14,6*s,22,shade,4)
 }
 poly([-5,10,0,1,5,10],shade);c.restore()
 c.textAlign='center';c.textBaseline='alphabetic'
 const sheet=measureEffects(cardEffects(id))
 sheet.rows.forEach((row,j)=>{
  c.fillStyle=j===1?'#fff6e3':j===0?ink:'#e0cfe3'
  c.fillText(row.text,row.x,row.y)
 })
 c.restore()
}
