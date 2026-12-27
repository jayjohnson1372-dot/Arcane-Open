'use strict'
;(()=>{
const $=s=>document.querySelector(s),each=(s,fn)=>document.querySelectorAll(s).forEach(fn)
const {book,art,reference,run}=JSON.parse($('#records').textContent)
$('#records').remove()
const tiers=['common','uncommon','rare','legendary'],groupNames=['Lead','Clutch','Rescue']
const lookup=new Map(book.map(a=>[a.id,a]))
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const amount=n=>n.toLocaleString('en-US')
const total=n=>Math.abs(n)<.005?'0.00':(n>0?'+':'−')+Math.abs(n).toFixed(2)
const token=(type,text,cl)=>{const el=document.createElement(type);if(text!==undefined)el.textContent=text;if(cl)el.className=cl;return el}
function button(text,label,handler,cl){
 const el=token('button',text,cl)
 el.type='button';el.setAttribute('aria-label',label);el.onclick=handler
 return el
}
function icon(key){const img=token('img');img.src=art[key];img.alt='';return img}
for(const key of ['paper','wood','ember','menu'])document.documentElement.style.setProperty('--'+key,'url("'+art[key]+'")')
each('[data-art]',im=>im.src=art[im.dataset.art])
const valid=id=>lookup.has(id)
const state={set:'all',word:'',shown:[],index:0,edition:'shared',compact:false,marked:new Set(),undo:null}
const storage='arcane-87-ledger-cuts'
try{
 const saved=JSON.parse(localStorage.getItem(storage)??localStorage.getItem('arcane-86-ledger-cuts')??localStorage.getItem('arcane-85-ledger-cuts')??localStorage.getItem('arcane-84-ledger-cuts')??localStorage.getItem('arcane-83-ledger-cuts'))
 if(Array.isArray(saved))state.marked=new Set(saved.filter(valid))
}catch{}
for(const q of book)q.search=norm([q.name,q.tier,q.word,q.starter?'starter':'',q.original?'original':'','Focus '+q.price,...q.terms,...q.labels].join(' '))
const qbox=$('#query'),price=$('#price'),rarity=$('#rarity'),sort=$('#sort'),wall=$('#cards')
const big=$('#inspect'),list=$('#cuts'),method=$('#method')
const prefix=n=>n===1?'1 card':n+' cards'
const costOrder=(a,b)=>a.price-b.price
const byId=(a,b)=>a.id-b.id
const byTier=(a,b)=>tiers.indexOf(b.tier)-tiers.indexOf(a.tier)
const orders={id:byId,name:(a,b)=>a.name.localeCompare(b.name,'en'),cost:costOrder,tier:byTier,rank:(a,b)=>(b.result?.saved??-99)-(a.result?.saved??-99),set:(a,b)=>state.set==='new'?groupNames.indexOf(a.word)-groupNames.indexOf(b.word):0}
orders.weak=(a,b)=>-orders.rank(a,b)
orders.gold=(a,b)=>(b.result?.gold||0)-(a.result?.gold||0)||orders.rank(a,b)
const scored=()=>state.compact||['rank','weak','gold'].includes(sort.value)
function updateMarks(){
 $('#quickCopy').hidden=!state.marked.size
 $('#copyStatus').hidden=true
 $('#count').textContent=state.marked.size
 each('[data-id]',node=>{
  const picked=state.marked.has(+node.dataset.id)
  node.classList.toggle('picked',picked)
  node.querySelector('input').checked=picked
 })
 if(big.open){
  const chosen=state.marked.has(state.shown[state.index].id)
  $('#mark').classList.toggle('hot',chosen)
  $('#mark').setAttribute('aria-pressed',String(chosen))
  $('#mark').textContent=chosen?'Unmark cut':'Mark for cut'
 }
}
function save(){
 try{localStorage.setItem(storage,JSON.stringify([...state.marked]))}catch{}
 updateMarks()
}
function toggle(id){
 state.undo=null
 if(state.marked.has(id))state.marked.delete(id)
 else state.marked.add(id)
 save()
 if(list.open)cutView()
}
function cardTile(q,i){
 const article=token('article',undefined,'tile')
 article.dataset.id=q.id
 const preview=button('','View '+q.name+', '+q.price+' Focus. '+q.labels.join(' '),()=>readPage(i),'card')
 const img=token('img')
 img.alt=q.name
 img.width=750;img.height=1050;img.style.height='auto'
 img.loading=i<8?'eager':'lazy'
 img.decoding='async';img.src=art['card'+q.id]
 preview.append(img)
 if(state.compact){
  const text=token('span',undefined,'titleBlock')
  text.append(token('strong',q.name),token('small','#'+q.id+'   ·   '+q.price+' Focus'+(q.starter?'   ·   Starter ×'+q.starter:'')))
  preview.append(text,token('span',q.labels.join(' '),'description'))
 }
 article.append(preview)
 const band=token('div',undefined,'sub')
 const star=token('span')
 star.append(icon(q.tier),document.createTextNode(cap(q.tier)))
 if(!state.compact)star.append(token('small','#'+q.id,'identifier'))
 const label=token('label'),check=token('input')
 check.type='checkbox';check.setAttribute('aria-label','Mark '+q.name+' for cut')
 check.onchange=()=>toggle(q.id);label.append(check,document.createTextNode('Cut'))
 band.append(star,label);article.append(band)
 if(scored()&&q.result){
  const delta=token('span',total(q.result.saved)+' / 9   ± '+q.result.ci.toFixed(2),'delta')
  delta.title='Average strokes saved per nine compared with skipping. The margin is an approximate 95% interval.'
  delta.classList.toggle('gain',q.result.saved>q.result.ci)
  delta.classList.toggle('loss',q.result.saved< -q.result.ci)
  if(q.result.gold>.05)delta.append(token('small','+'+q.result.gold.toFixed(1)+' gold / 9','coins'))
  article.append(delta)
 }
 return article
}
function render(){
 const myth=state.set==='myth'
 const terms=norm(qbox.value).split(' ').filter(Boolean)
 const isNumber=/^#?\d+([\s,]+#?\d+)*$/.test(qbox.value.trim())
 const numbers=new Set(terms.map(Number))
 const setOK=q=>myth?q.tier==='legendary':state.set==='all'||(state.set==='original'?q.original:q.fresh)
 const order=orders[sort.value]
 const located=book.filter(q=>setOK(q)&&(!state.word||q.word===state.word)&&(!price.value||String(q.price)===price.value)
  &&(!rarity.value||cap(q.tier)===rarity.value)&&(isNumber?numbers.has(q.id):terms.every(term=>q.search.includes(term))))
 const cards=located.sort((a,b)=>order(a,b)||byId(a,b))
 state.shown=cards
 const labels={new:'Wildwood',all:'All cards',original:'Originals',myth:'Legendary'}
 $('#status').textContent=prefix(cards.length)+'   ·   '+(state.word||labels[state.set])
 each('[data-set]',el=>el.setAttribute('aria-pressed',String(state.set===el.dataset.set)))
 each('[data-word]',el=>el.setAttribute('aria-pressed',String(state.word===el.dataset.word)))
 $('.placards').hidden=state.set!=='new'
 rarity.hidden=myth
 wall.classList.toggle('compact',state.compact)
 $('#gallery').setAttribute('aria-pressed',String(!state.compact))
 $('#table').setAttribute('aria-pressed',String(state.compact))
 if(run&&scored())$('#status').textContent+='   ·   Strokes saved per 9'
 wall.replaceChildren(...cards.map(cardTile))
 $('#empty').hidden=!!cards.length
 updateMarks()
}
function clearFilters(){
 qbox.value=price.value=rarity.value=state.word=''
 sort.value='set';render()
}
each('[data-set]',el=>el.onclick=()=>{state.set=el.dataset.set;clearFilters()})
each('[data-word]',el=>el.onclick=()=>{state.word=el.dataset.word===state.word?'':el.dataset.word;render()})
$('#gallery').onclick=()=>{state.compact=false;render()}
$('#table').onclick=()=>{state.compact=true;render()}
qbox.oninput=render
price.onchange=rarity.onchange=sort.onchange=render
$('#clear').onclick=$('#restore').onclick=clearFilters
function showEdition(which){
 state.edition=which
 const q=state.shown[state.index]
 const version=q.editions?which:'shared'
 const key='card'+q.id+({shared:'',dwarf:'h0',wizard:'h2'})[version]
 $('#large').src=art[key]
 $('#large').alt=q.name+' · '+cap(version)+'. '+q.labels.join(' ')
 $('#variants').hidden=!q.editions
 for(const id of ['shared','dwarf','wizard'])$('#'+id).setAttribute('aria-pressed',String(id===version))
}
for(const key of ['shared','dwarf','wizard'])$('#'+key).onclick=()=>showEdition(key)
function readPage(i){
 const all=state.shown,n=all.length
 if(!n)return
 state.index=(i+n)%n
 const q=all[state.index]
 $('#name').textContent=q.name
 showEdition(state.edition)
 $('#position').textContent=(state.index+1)+' of '+n
 $('#prev').disabled=$('#next').disabled=n<2
 $('#lineage').replaceChildren(icon(q.tier),document.createTextNode(cap(q.tier)+'   ·   #'+q.id+'   ·   '+q.price+' Focus'))
 const totals=$('#totals')
 totals.replaceChildren()
 totals.hidden=!q.totals
 if(q.totals)for(const [i,total] of q.totals.entries()){
  const col=token('div')
  col.append(token('strong',i?'With '+q.word:'Base'),token('span',total))
  totals.append(col)
 }
 $('#advice').textContent=q.tip
 const output=$('#result')
 output.replaceChildren()
 const r=q.result
 if(r){
  const desc=Math.abs(r.saved)<.005?'Even with skipping':Math.abs(r.saved).toFixed(2)+' '+(r.saved>=0?'fewer':'more')+' strokes per nine'
  output.append(token('b',desc+'   ·   ±'+r.ci.toFixed(2)))
  const info=['Rank '+r.rank+' of '+book.length]
  if(q.id===19&&r.pruned)info.push(amount(r.pruned)+' cards removed across all trials')
  if(q.word&&r.plays)info.push('Bonus on '+Math.round(r.rate*100)+'% of plays')
  if(r.gold>.05)info.push('+'+r.gold.toFixed(1)+' gold per nine')
  info.push(amount(r.plays)+' plays')
  if(q.starter)info.push(q.starter+' in the starter deck')
  output.append(token('small',info.join('   ·   ')))
  if(r.deep){
   const details=token('details',undefined,'checks')
   details.append(token('summary','Compare bot and deck results'))
   const detail=s=>details.append(token('small',s))
   detail('Strokes saved per nine against skipping')
   detail('Full bot   '+total(r.deep.saved)+' ± '+r.deep.ci.toFixed(2)+'   ·   '+amount(run.confirmation)+' holes')
   if(Number.isFinite(r.classic))detail('Main test   ·   Classic '+total(r.classic)+'   ·   Signature '+total(r.signature))
   if(r.golfers&&run.golfers){
    const table=token('table',undefined,'heroResults')
    const caption=token('caption','Main test by golfer   ·   '+amount(run.perCard/8)+' holes each')
    const body=token('tbody')
    table.append(caption,body)
    for(const [h,m] of r.golfers.entries()){
     const row=token('tr'),title=token('th',run.golfers[h])
     title.setAttribute('scope','row')
     row.append(title,token('td',total(m.saved)+' ± '+m.ci.toFixed(2)))
     body.append(row)
    }
    details.append(table)
   }
   detail('The full bot faced different seeds. Each golfer’s estimate uses a smaller sample, so close scores may change order.')
   output.append(details)
  }
 }else if(q.tier==='legendary')output.append(token('b','Earned through play'))
 $('#gloss').replaceChildren(...q.terms.map(t=>{
  const line=token('p')
  if(q.word===t)line.append(icon(t))
  line.append(token('strong',t),document.createTextNode(' '+reference[t]))
  return line
 }))
 $('#ranks').open=false
 $('#ranks div').replaceChildren(...q.ranks.map(([label,detail],idx)=>{
  const row=token('p')
  row.append(token('strong',(idx>1?'IV   ·   ':'')+label+'   '),document.createTextNode(' '+detail))
  return row
 }))
 if(!big.open)big.showModal()
 big.scrollTop=0;updateMarks()
}
$('#prev').onclick=()=>readPage(state.index-1)
$('#next').onclick=()=>readPage(state.index+1)
$('#mark').onclick=()=>toggle(state.shown[state.index].id)
function cutView(){
 const cuts=book.filter(q=>state.marked.has(q.id)).sort(byId)
 $('#cutNote').textContent=cuts.length?prefix(cuts.length)+' selected. Click a name to keep it, or copy the list and paste it into chat. Your save stays unchanged.':'Check Cut on any card to add it here. Your game stays unchanged.'
 const starters=cuts.filter(q=>q.starter),n=starters.reduce((n,q)=>n+q.starter,0)
 $('#caution').hidden=!n
 $('#caution').textContent='Your list includes '+n+' of the 15 starter slots. Remember to replace those slots when making the cuts.'
 $('#chosen').replaceChildren(...cuts.map(q=>button(q.name+'   ×','Keep '+q.name,()=>toggle(q.id),'tag')))
 $('#list').value=cuts.length?'Remove these cards from The Arcane Open\n\n'+cuts.map(q=>'#'+q.id+'  '+q.name).join('\n'):''
 for(const id of ['list','copy','download'])$('#'+id).hidden=!cuts.length
 $('#undoList').hidden=!cuts.length&&!state.undo
 $('#undoList').textContent=state.undo?'Undo clear':'Clear marks'
 $('.feedback').textContent=''
}
$('#review').onclick=()=>{cutView();list.showModal()}
$('#undoList').onclick=()=>{
 if(state.undo){state.marked=state.undo;state.undo=null}
 else{state.undo=state.marked;state.marked=new Set()}
 save();cutView()
}
async function copyList(quick=false){
 if(quick)cutView()
 const text=$('#list'),payload=text.value,length=state.marked.size
 try{
  await navigator.clipboard.writeText(payload)
  if(quick){
   const info=$('#copyStatus')
   info.textContent='Copied '+prefix(length)+'. Paste the list into chat.'
   info.hidden=false
   setTimeout(()=>info.hidden=true,3800)
  }else $('.feedback').textContent='Copied your list. Paste it into chat.'
 }catch{
  if(!list.open)list.showModal()
  text.value=payload;text.focus();text.select()
  let ok=false
  try{ok=document.execCommand('copy')}catch{}
  $('.feedback').textContent=ok?'Copied your list.':'Your list is selected. Use Command+C or Ctrl+C to copy it.'
 }
}
$('#copy').onclick=()=>copyList()
$('#quickCopy').onclick=()=>copyList(true)
$('#download').onclick=()=>{
 const a=token('a')
 a.href=URL.createObjectURL(new Blob([$('#list').value+'\n'],{type:'text/plain;charset=utf-8'}))
 a.download='Arcane-Open-87-Cuts.txt'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
if(run){
 $('#bench').append(
  token('p','Sort strongest or weakest first to compare each added card with skipping it. A positive number means the bot saved strokes. The comparison used the same golfer, weather, starting deck, shuffle and spread samples for each choice.'),
  token('p','Each card faced '+amount(run.perCard)+' holes across all eight golfers and 83 layouts. The test alternated stock and signature decks. Practice Swing removals carried forward through the course. Gold is shown separately because the bot did no shopping.'),
  ...(run.confirmation?[token('p','The main test uses a faster route search. Open a card to compare it with the full in-game bot on '+amount(run.confirmation)+' more holes. The bot spends Focus, plans with visible cards and carries deck cuts to the next tee.')]:[]),
  token('p','The ± value gives an approximate 95% margin for the average difference, grouped by round. Treat close scores as ties. These are bot estimates and a different deck can change the result.'))
}else{
 for(const key of ['rank','weak','gold'])sort.querySelector('[value='+key+']')?.remove()
 $('#bench').append(token('p','Use the keyword seals to see how to trigger the bonuses. Each card opens a larger reading view.'))
}
$('#numbers').onclick=()=>method.showModal()
each('.x',el=>el.onclick=()=>el.closest('dialog').close())
for(const panel of [list,big,method]){
 let outside=false
 const beyond=e=>{const b=panel.getBoundingClientRect();return e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom}
 panel.addEventListener('pointerdown',e=>{outside=beyond(e)})
 panel.addEventListener('click',e=>{if(outside&&e.target===panel&&beyond(e))panel.close();outside=false})
}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
 if(big.open&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
  e.preventDefault();readPage(state.index+(e.key==='ArrowRight'?1:-1))
 }else if(!document.querySelector('dialog[open]')&&e.key==='/'&&e.target!==qbox){
  e.preventDefault();qbox.focus();qbox.select()
 }
})
render()
})()
