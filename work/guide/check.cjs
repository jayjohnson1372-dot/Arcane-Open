// Exercise the shipped, inline offline script without a browser profile.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const {loadImage}=require('@napi-rs/canvas')
const html=fs.readFileSync(process.argv[2]||'../../qa/guide/Arcane-Open-87-Cards.html','utf8')
const records=html.split('type="application/json">')[1].split('</script>')[0]
const logic=html.split('<script>')[1].split('</script>')[0]
const {book,reference,art,run}=JSON.parse(records)
assert.equal(book.length,86);assert.equal(Object.keys(art).length,121)
assert(!['Draw','Fade','Foxfire','Loft','Briar Hook'].some(name=>book.some(q=>q.name===name)))
assert.equal(book.filter(c=>c.original).length,22)
assert.equal(book.filter(c=>c.editions).length,12)
assert.equal(book.reduce((n,c)=>n+c.starter,0),15)
assert(!book.some(c=>[15,22,23,27,42,43,44,61,92].includes(c.id)))
assert(!/\bcurse[sd]?\b/i.test(JSON.stringify({book,reference})))
const ids=new Set(book.map(q=>q.id))
assert.equal(ids.size,book.length)
assert(!/Distance Control|Stinger|Dispel|Foot Wedge|Barkskin|Badger Burrow/i.test(JSON.stringify({book,reference})))
const prefs=new Map(),copied=[]
class El{
 constructor(tag='item'){
  this.tag=tag;this.textContent=this.value='';this.children=[];this.handlers={};this.dataset={};this.style={};this.open=false;this.hidden=false
  this.classList={toggle:(k,v)=>this[k]=v}
 }
 append(...v){for(const a of v){this.children.push(a);a.parent=this}}
 replaceChildren(...v){this.children=[];this.append(...v)}
 setAttribute(k,v){this[k]=v}
 all(){return this.children.flatMap(a=>[a,...a.all()])}
 querySelector(s){return this.all().find(a=>a.tag===s||(s==='[value=rank]'&&a.value==='rank'))}
 click(){if(!this.disabled)this.onclick?.({currentTarget:this})}
 change(value){this.value=value;return this.onchange?.()}
 showModal(){this.open=true}
 close(){this.open=false}
 closest(){return this.parent}
 addEventListener(k,f){this.handlers[k]=f}
 focus(){}select(){}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
}
const storage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v)}
function load(clipboard=true){
 const nodes={},many={'[data-set]':[],'[data-word]':[],'[data-art]':[],'.x':[]}
 for(const m of html.split('<script id=')[0].matchAll(/<(\w+)\b([^<>]+)>/g)){
  const e=new El(m[1]),id=m[2].match(/\bid="([^"]+)"/)?.[1]
  if(id)nodes['#'+id]=e
  for(const key of ['set','art','word']){
   const v=m[2].match(new RegExp('data-'+key+'="([^"]+)"'))?.[1]
   if(v){e.dataset[key]=v;many['[data-'+key+']'].push(e)}
  }
  const cls=m[2].match(/class="([^"]+)"/)?.[1]
  if(cls==='x')many['.x'].push(e)
  if(cls==='placards'||cls==='feedback')nodes['.'+cls]=e
 }
 nodes['#records']=new El();nodes['#records'].textContent=records
 nodes['#ranks div']=new El('div')
 const rank=new El('option');rank.value='rank';nodes['#sort'].append(rank)
 nodes['#sort'].value='set'
 const $=s=>{
  if(s==='dialog[open]')return Object.values(nodes).find(n=>n.open)
  assert(s in nodes,'Missing '+s);return nodes[s]
 }
 const find=s=>s==='[data-id]'?$('#cards').children:many[s]
 const document={documentElement:{style:{setProperty(){}}},body:new El(),createElement:s=>new El(s),createTextNode:s=>Object.assign(new El('text'),{textContent:s}),
    querySelector:$,querySelectorAll:find,addEventListener(k,f){this[k]=f}}
 vm.runInNewContext(logic,{document,navigator:{clipboard:clipboard?{writeText:async s=>copied.push(s)}:null},localStorage:storage,URL,Blob,setTimeout},{timeout:30000})
 const rows=()=>find('[data-id]'),sets=find('[data-set]'),words=find('[data-word]')
 const ordered=()=>rows().map(q=>+q.dataset.id)
 return {$,rows,sets,words,ordered,document}
}
;(async()=>{
 const {$,rows,sets,words,ordered,document}=load()
 assert.equal(rows().length,86)
 const tab=name=>sets.find(el=>el.dataset.set===name).click()
 const b=()=>rows()[0].querySelector('button')
 const saved=()=>$('#list').value
 assert($('#quickCopy').hidden)
 tab('original');assert.equal(rows().length,22)
 $('#table').click();assert($('#cards').compact)
 b().click();assert.equal($('#large').src,art.card1);assert(!$('#variants').hidden)
 $('#dwarf').click();assert.equal($('#large').src,art.card1h0)
 $('#wizard').click();assert.equal($('#large').src,art.card1h2)
 $('#shared').click();assert.equal($('#large').src,art.card1)
 $('#mark').click();$('#inspect').close()
 $('#review').click();assert(!$('#caution').hidden);$('#cuts').close()
 rows()[0].querySelector('input').onchange()
 $('#gallery').click();assert(!$('#cards').compact)
 tab('new');assert.equal(rows().length,12)
 for(const [i,w] of ['Lead','Clutch','Rescue'].entries()){
  words[i].click();assert.equal(rows().length,4)
  for(const id of ordered())assert.equal(book.find(a=>a.id===id).word,w)
 }
 words[2].click();assert.equal(rows().length,12)
 b().click();assert.equal($('#name').textContent,'Daybreak');assert.equal($('#large').src,art.card130)
 assert.equal($('#totals').hidden,false)
 assert.deepEqual($('#totals').children.map(el=>el.children[1].textContent),['+10% Distance','+20% Distance'])
 assert.deepEqual(book.find(q=>q.id===19).labels.join(' '),'Permanently Exile a card in your discard. Exile.')
 assert.equal(book.find(q=>q.id===35).labels.join(' '),'Return 1 discard to hand. Exile.')
 assert.equal(book.find(q=>q.id===5).labels.join(' '),'Draw 3 Put a card on top of deck')
 assert.equal(book.filter(q=>q.totals).length,12)
 $('#mark').click();assert.equal($('#count').textContent,1)
 $('#prev').click();assert.equal($('#name').textContent,'Spirit Fox')
 document.keydown({key:'ArrowRight',preventDefault(){}})
 assert.equal($('#name').textContent,'Daybreak')
 $('#inspect').close()
 tab('all');assert.equal(rows().length,86)
 $('#price').change('0');assert(ordered().length>=1&&ordered().includes(9))
 $('#clear').click()
 for(const [key,n] of [['Rare',17],['Uncommon',25],['Common',41],['Legendary',3]]){
  $('#rarity').change(key);assert.equal(rows().length,n)
 }
 $('#clear').click()
 if(run){
  $('#sort').change('rank')
  const values=ordered().map(id=>book.find(c=>c.id===id).result.saved)
  assert.deepEqual(values,values.slice().sort((a,b)=>b-a))
  $('#sort').change('weak')
  assert.deepEqual(ordered().map(id=>book.find(c=>c.id===id).result.saved),values.reverse())
  $('#sort').change('gold')
  const gains=ordered().map(id=>book.find(c=>c.id===id).result.gold)
  assert.deepEqual(gains,gains.slice().sort((a,b)=>b-a))
  assert(gains[0]>0&&gains.at(-1)===0)
  b().click();assert($('#result').children.length>=2)
  if(run.confirmation)assert.equal($('#result').all().filter(v=>v.tag==='details').length,1)
  if(run.golfers)assert.equal($('#result').all().filter(v=>v.tag==='tr').length,8)
  $('#inspect').close()
  $('#clear').click()
 }
 const locate=q=>{$('#query').value=q;$('#query').oninput()}
 locate('#19, 29, #130, 141');assert.deepEqual(ordered(),[19,29,130,141])
 locate('#15,22,#23,27,61,92');assert.deepEqual(ordered(),[])
 locate('Practice swing');assert.deepEqual(ordered(),[19])
 b().click();assert.match($('#large').alt,/Permanently Exile a card in your discard\./);$('#inspect').close()
 locate('#141');assert.deepEqual(ordered(),[141]);rows()[0].querySelector('input').onchange()
 locate('Mulligan');assert.deepEqual(ordered(),[29])
 locate('not-a-card-in-this-set');assert.equal(rows().length,0);assert(!$('#empty').hidden);$('#restore').click()
 tab('myth');assert.deepEqual(ordered(),[127,128,129])
 assert(!$('#quickCopy').hidden)
 $('#quickCopy').click();assert.equal(copied.at(-1),saved())
 assert(!$('#cuts').open)
 $('#review').click();assert.equal(saved(),'Remove these cards from The Arcane Open\n\n#130  Daybreak\n#141  Spirit Fox')
 $('#copy').click();assert.equal(copied.at(-1),saved())
 $('#undoList').click();assert.equal($('#count').textContent,0)
 $('#undoList').click();assert.equal($('#count').textContent,2)
 const reload=load(false)
 assert.equal(reload.$('#count').textContent,2)
 reload.$('#quickCopy').click()
 assert(reload.$('#cuts').open)
 assert.equal(reload.$('#list').value,saved())
 assert.match(reload.$('.feedback').textContent,/Command\+C/)
 $('#chosen').children[0].click();assert.equal($('#count').textContent,1)
 $('#cuts').close()
 $('#numbers').click();assert($('#method').open);$('#method').close()
 tab('all')
 b().click()
 for(const id of ordered()){
  const q=book.find(q=>q.id===id)
  assert.equal($('#name').textContent,q.name)
  assert.equal($('#large').src,art['card'+id])
  assert.equal($('#variants').hidden,!q.editions)
  if(q.editions){
   $('#dwarf').click();assert.equal($('#large').src,art['card'+id+'h0'])
   $('#wizard').click();assert.equal($('#large').src,art['card'+id+'h2'])
   $('#shared').click()
  }
  $('#next').click()
 }
 $('#inspect').close()
 $('#review').click()
 $('#undoList').click()
 $('#cuts').close()
 assert.equal($('#count').textContent,0)
 for(const row of rows())row.querySelector('input').onchange()
 assert.equal($('#count').textContent,86)
 $('#review').click()
 const actual=saved().split('\n').slice(2)
 assert.deepEqual(actual,book.slice().sort((a,b)=>a.id-b.id).map(q=>'#'+q.id+'  '+q.name))
 assert(!$('#caution').hidden)
 $('#download').click()
 $('#undoList').click()
 assert.equal($('#count').textContent,0)
 $('#cuts').close()
 const old=storage.getItem('arcane-87-ledger-cuts')
 prefs.delete('arcane-87-ledger-cuts')
 prefs.set('arcane-83-ledger-cuts','[19,19,20,21,35,42,43,44,125,128,999]')
 prefs.set('arcane-86-ledger-cuts','[19,1,1,144,61]')
 assert.equal(load().$('#count').textContent,2)
 prefs.delete('arcane-86-ledger-cuts')
 prefs.set('arcane-85-ledger-cuts','[19,19,142,143,144,15,22,61]')
 assert.equal(load().$('#count').textContent,1)
 prefs.delete('arcane-85-ledger-cuts')
 prefs.set('arcane-84-ledger-cuts','[15,22,23,27,61,92]')
 assert.equal(load().$('#count').textContent,0)
 prefs.set('arcane-84-ledger-cuts','[15,22,23,27,61,92,19,19,5]')
 assert.equal(load().$('#count').textContent,2)
 prefs.delete('arcane-84-ledger-cuts')
 const inherited=load()
 assert.equal(inherited.$('#count').textContent,4)
 prefs.set('arcane-87-ledger-cuts','invalid')
 assert.equal(load().$('#count').textContent,0)
 prefs.set('arcane-87-ledger-cuts',old)
 for(const [name,src] of Object.entries(art)){
  assert(src.startsWith('data:image/webp;base64,'))
  const t=await loadImage(Buffer.from(src.split(',')[1],'base64'))
  assert(t.width&&t.height)
  if(/^card[0-9]+(h[02])?$/.test(name))assert.deepEqual([t.width,t.height],[750,1050])
 }
 assert(reference.Clutch&&reference.Lead&&reference.Rescue)
 console.log('Ledger checked. All 121 WebP images decode, including 86 prints and 24 variants. Four sets, keyword and rarity filters, search, keyboard, copy, clear, undo and restore passed.',run?'Ranked':'Art only')
})().catch(e=>{console.error(e);process.exitCode=1})
