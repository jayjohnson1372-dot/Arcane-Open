// Recompute paired differences directly from per-hole strokes, including
// deck splits and the Practice Swing counterfactual. No canvas dependency.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../benchmarks'))
const read=k=>JSON.parse(fs.readFileSync(path.join(root,k+'.json'),'utf8'))
const put=(k,data)=>fs.writeFileSync(path.join(root,k+'.json'),JSON.stringify(data,null,2)+'\n')
const {book}=read('folio'),ids=[0,...book.map(c=>c.id)]
const sum=(a,f=x=>x)=>a.reduce((t,z)=>t+f(z),0)
const key=g=>[g.n,g.h,g.r].join('/')
const labels=new Map(book.map(v=>[v.id,v]))
const near=(a,b)=>assert(Math.abs(a-b)<1e-10,a+' versus '+b)
const courses=['Feywood Glen','Stormcrown','Briarwatch','Moonfall Vale','Frostpine Reach','Rimeglass Pass','Frostveil Sound','Pine Hollow','Foxfire Run']
const golfers=['Dwarf','Giant','Wizard','Elric Sixhand','Grum Oakbreaker','Prince Hopper','Tor Brasshorn','Sir Rowan']
assert.equal(book.length,86)
assert(![15,22,23,27,42,43,44,61,92].some(id=>ids.includes(id)))
assert.equal(new Set(ids).size,ids.length)
assert.equal(sum(book,v=>v.starter),15)
function checkBatch(data,keys,quick,persistent){
 const {agent,groups,stock,noBonus}=data
 assert.equal(data.quick,quick)
 assert.equal(data.persistent,persistent)
 assert(!stock&&!noBonus)
 assert.deepEqual(data.ids,keys)
 assert.equal(agent,keys.length*sum(groups,g=>g.count))
 const mapped=new Map()
 for(const [j,id] of keys.entries()){
  if(!id)continue
  const c=labels.get(id),r=data.prints[j]
  assert.equal(r.name,c.name)
  assert.equal(r.price,c.price)
  assert.equal(r.word,c.word)
  const printed=r.lines.join(' ')
  assert.equal(printed,c.labels.join(' '),'Changed print #'+id)
 }
 for(const g of groups){
  assert.equal(g.count,g.n===6?11:9)
  assert(courses[g.n]&&golfers[g.h]&&Number.isInteger(g.r))
  assert(!mapped.has(key(g)))
  mapped.set(key(g),g)
  assert.deepEqual(g.rows.map(x=>x.id),keys)
  for(const a of g.rows){
   assert.equal(a.first.length,g.count)
   assert(a.first.every(n=>Number.isInteger(n)&&n>0))
   assert.equal(a.strokes,sum(a.first))
   assert.equal(a.front,sum(a.first.slice(0,4)))
   assert.equal(a.back,sum(a.first.slice(4)))
   assert(a.seen<=g.count&&a.qualified<=a.casts&&a.skips<=a.hops)
   assert.equal(sum(Object.values(a.cuts)),a.pruned)
   if(a.id!==19)assert.equal(a.pruned,0)
   if(!a.id)assert(!a.qualified&&!a.casts&&!a.seen&&!a.gold)
   for(const k of ['casts','seen','qualified','gold','hops','skips','pruned','penalties','capped','paid'])
    assert(Number.isInteger(a[k])&&a[k]>=0,k+' on '+a.id)
  }
 }
 return mapped
}
function sample(tag,rounds,start,quick){
 const result=read(tag)
 const map=new Map()
 assert.equal(result.files.length,4)
 const expected=new Set()
 for(let h=0;h<8;h++)for(let n=0;n<9;n++)for(let r=start;r<start+rounds;r++)expected.add(key({h,n,r}))
 for(const file of result.files){
  for(const [k,g] of checkBatch(read(file),ids,quick,true)){
   assert(expected.delete(k),'Duplicate or unexpected test '+k)
   map.set(k,g)
  }
 }
 assert.equal(expected.size,0,'Missing trials')
 const groups=[...map.values()]
 assert.equal(result.perCard,rounds*8*83)
 assert.equal(result.groups,map.size)
 assert.equal(result.count,result.perCard*ids.length)
 assert.equal(result.entries.length,ids.length)
 assert.equal(result.full,!quick)
 assert.deepEqual(result.entries.map(e=>e.id).sort((a,b)=>a-b),ids.slice().sort((a,b)=>a-b))
 assert(result.entries.every((v,i,a)=>!i||a[i-1].saved>=v.saved))
 return {result,map,groups}
}
const fast=sample('ledger',16,84,true)
const deep=sample('full',4,104,false)
const reset=read('reset')
const resetMap=checkBatch(reset,[0,19],true,false)
assert.equal(resetMap.size,fast.map.size)
const memo=read('memo')
const uncached=checkBatch(memo,[0,7,14,16,19,29,35,130,135,137,140],true,true)
assert.equal(uncached.size,8)
assert.equal(memo.agent,792)
for(const [k,g] of uncached)for(const row of g.rows)
 assert.deepEqual(row,fast.map.get(k).rows[ids.indexOf(row.id)],'Route cache changed '+k+' print '+row.id)
const pick=(g,id)=>g.rows[ids.indexOf(id)]
for(const [k,g] of resetMap){
 const main=fast.map.get(k)
 assert.deepEqual(g.rows[0],main.rows[0],'Control mismatch for '+k)
 assert.equal(g.rows[1].first[0],pick(main,19).first[0])
}
function paired(groups,difference){
 const holes=sum(groups,g=>g.count)
 const gains=groups.map(difference)
 const saved=sum(gains)*9/holes
 const residuals=gains.map((v,i)=>v-groups[i].count*saved/9)
 const ci=1.96*9/holes*Math.sqrt(groups.length/(groups.length-1)*sum(residuals,r=>r*r))
 return {saved,ci}
}
function analyze(sample,id){
 const {groups,result}=sample
 const e=result.entries.find(r=>r.id===id)
 const get=g=>pick(g,id),gain=g=>g.rows[0].strokes-get(g).strokes
 const total=paired(groups,gain)
 near(total.saved,e.saved)
 near(total.ci,e.ci)
 assert.equal(e.name,labels.get(id).name)
 assert.equal(e.price,labels.get(id).price)
 assert.equal(e.tier,labels.get(id).tier)
 assert.equal(e.plays,sum(groups,g=>get(g).casts))
 assert.equal(e.seen,sum(groups,g=>get(g).seen))
 assert.equal(e.activations,sum(groups,g=>get(g).qualified))
 assert.equal(e.skips,sum(groups,g=>get(g).skips))
 assert.equal(e.pruned,sum(groups,g=>get(g).pruned))
 near(e.gold,sum(groups,g=>get(g).gold)*9/result.perCard)
 near(e.pen,sum(groups,g=>get(g).penalties)*9/result.perCard)
 assert(e.plays>0&&e.seen>0)
 const perHero=golfers.map((_,h)=>paired(groups.filter(g=>g.h===h),gain))
 for(const [h,stat] of perHero.entries())near(e.perHero[h],stat.saved)
 const perCourse=courses.map((_,n)=>paired(groups.filter(g=>g.n===n),gain))
 const classic=paired(groups.filter(g=>g.r%2===0),gain)
 const signature=paired(groups.filter(g=>g.r%2===1),gain)
 near((classic.saved+signature.saved)/2,total.saved)
 const ranks=result.entries.filter(v=>v.id&&v.saved>e.saved).length+1
 const tally=[0,0,0]
 for(const g of groups){
  const base=g.rows[0],option=get(g)
  base.first.forEach((s,j)=>tally[1+Math.sign(s-option.first[j])]++)
 }
 return {rank:ranks,total,classic,signature,perCourse,perHero,better:tally[2],equal:tally[1],worse:tally[0]}
}
const cards=Object.fromEntries(book.map(q=>[q.id,{...analyze(fast,q.id),deep:analyze(deep,q.id)}]))
const score=r=>r.entries.filter(e=>e.id)
const a=score(fast.result)[0],b=score(fast.result)[1]
const headToHead=paired(fast.groups,g=>pick(g,b.id).strokes-pick(g,a.id).strokes)
const persist=paired(fast.groups,g=>resetMap.get(key(g)).rows[1].strokes-pick(g,19).strokes)
const noCarry=paired(fast.groups,g=>g.rows[0].strokes-resetMap.get(key(g)).rows[1].strokes)
near(noCarry.saved+persist.saved,cards[19].total.saved)
const trimmed=fast.groups.filter(g=>pick(g,19).pruned>0)
const mean=(a,f)=>sum(a,f)/a.length
const avgSize=16-mean(fast.groups,g=>pick(g,19).pruned)
const gold=score(fast.result).filter(e=>e.gold>.05).sort((a,b)=>b.gold-a.gold).map(e=>e.id)
const baseline=fast.result.entries.find(e=>!e.id)
const report={
 version:87,courses,golfers,heroChecks:golfers.length,layouts:83,
 scored:fast.result.count+deep.result.count,controlReplayHoles:reset.agent,uncachedHoles:memo.agent,
 leader:[a.id,b.id],headToHead,topFive:score(fast.result).slice(0,5).map(x=>x.id),
 fullTopFive:score(deep.result).slice(0,5).map(x=>x.id),
 gold,baseline:{hops:baseline.hops,skips:baseline.skips,pen:baseline.pen},
 thin:{persist,noCarry,trimmed:trimmed.length,avgSize,first:sum(fast.groups,g=>pick(g,19).pruned)},
 cards
}
put('audit',report)
console.log(report.scored+' scored holes, '+report.uncachedHoles+' uncached holes and '+report.controlReplayHoles+' replay holes. All controls, hole scores, group counts and margins verified.')
console.log('Main',report.topFive,'Full',report.fullTopFive,'Gold',gold,'Practice Swing',report.thin)

