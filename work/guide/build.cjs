// From work/, render ART=1 OUT=../../../qa/guide node tests/run.cjs folio
// first. A complete simulation ledger is optional for an art-only guide.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||'../../qa/guide')
const read=f=>fs.readFileSync(path.join(root,f))
const source=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const {book,reference}=JSON.parse(read('folio.json'))
const data={book,reference,art:{},run:null}
const extra=['common','uncommon','rare','legendary','paper','menu','wood','ember','Lead','Clutch','Rescue']
const base=book
assert.equal(book.length,86)
if(process.argv[3]){
 const dir=path.dirname(path.resolve(process.argv[3]))
 const optional=key=>{const f=path.join(dir,key+'.json');return fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):null}
 const raw=JSON.parse(fs.readFileSync(process.argv[3])),deep=optional('full'),audit=optional('audit')
 assert.equal(raw.entries.length,base.length+1)
 if(deep)assert(deep.full&&deep.entries.length===raw.entries.length)
 for(const q of base){
  const r=raw.entries.find(v=>v.id===q.id)
  assert(r&&r.name===q.name&&r.price===q.price&&q.tier===r.tier,q.name)
  const {saved,ci,plays,rate,gold,pruned,seen}=r
  assert([saved,ci,plays,rate,gold].every(Number.isFinite))
  q.result={saved,ci,plays,rate,gold,pruned,seen,rank:raw.entries.filter(v=>v.id&&v.saved>saved).length+1}
  if(deep){
   const match=deep.entries.find(v=>v.id===q.id)
   assert(match&&q.name===match.name&&q.price===match.price)
   q.result.deep={saved:match.saved,ci:match.ci}
  }
  if(audit){
   const delta=audit.cards[q.id]
   assert(delta&&Math.abs(saved-delta.total.saved)<1e-9)
   q.result.classic=delta.classic.saved
   q.result.signature=delta.signature.saved
   q.result.golfers=delta.perHero
   assert.equal(q.result.golfers.length,8)
   assert(q.result.golfers.every((p,i)=>Math.abs(r.perHero[i]-p.saved)<1e-9&&p.ci>=0))
  }
 }
 data.run={perCard:raw.perCard,count:raw.count,groups:raw.groups,full:raw.full,confirmation:deep?.perCard||0,golfers:audit?.golfers}
}
for(const key of extra.concat(book.flatMap(q=>q.editions?['card'+q.id,'card'+q.id+'h0','card'+q.id+'h2']:['card'+q.id]))){
 const b=read(key+'.webp')
 assert.equal(b.toString('ascii',8,12),'WEBP')
 data.art[key]='data:image/webp;base64,'+b.toString('base64')
}
let page=source('ledger.html').replace('/*LOGIC*/',()=>source('ledger.js')).replace('/*STYLES*/',()=>source('ledger.css'))
page=page.replace('/*DATA*/',()=>JSON.stringify(data).replace(/</g,'\\u003c'))
const output=process.argv[4]||path.join(root,'Arcane-Open-87-Cards.html')
fs.writeFileSync(output,page)
console.log(output,page.length,'bytes',Object.keys(data.art).length,'images',data.run||'art preview')
