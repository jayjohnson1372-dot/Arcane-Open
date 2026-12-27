// Card choices use the original card object. Two of the same spell may
// have different discounts. Only the final click spends Focus.
let pendingCast=null
function offerPlay(i){
 const card=P.hand[i]
 if(!card||screen||flight||journey||isRival()||overview)return
 if(!preferences.confirm||castBlocker(card))return play(i)
 const info=inspectCast(i)
 if(!info)return
 pendingCast={owner:P,card,info}
 openMenu('confirmCast')
}
function acceptPlay(){
 if(screen!=='confirmCast'||!pendingCast)return
 const {owner,card}=pendingCast
 closeMenu();buttons=[]
 if(P===owner&&P.hand.includes(card))play(P.hand.indexOf(card))
}
function confirmPanel(panel){
 if(!pendingCast)return closeMenu()
 const {card,info}=pendingCast,m=W/2,y=panel(706,668,isHex(card.id)?'Discard this curse?':'Play this card?')
 const pic=cardFace(card,info.price)
 c.save()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.shadowBlur=13;c.shadowOffsetY=4;c.shadowColor='#34111266'
 c.drawImage(pic,m-277,y+114,276,379)
 c.restore()
 drawCheck(info.playRows?{...info,rows:info.playRows}:info,m+33,y+125,242,365)
 if(info.factors){
  ledgerText('Each percentage uses the club’s original Distance or Spread.',m,y+525,16,bookTeal,'center',0,700,602)
 }else if(info.choice)ledgerText('You can undo this play while choosing.',m,y+525,17,bookTeal)
 else ledgerText('Z undoes the last card before you swing.',m,y+525,17,bookTeal)
 btn(m-259,y+565,230,58,'Cancel',closeMenu,false,21,'Esc')
 btn(m+10,y+565,250,58,(isHex(card.id)?'Discard':'Play')+'   ·   '+info.price+' Focus',acceptPlay,true,21,'Enter')
}

let libraryTab=0,libraryIndex=0,libraryMouse=null,libraryLens=''
function libraryLenses(pile){
 const hues=['common','uncommon','rare','legendary'].filter(h=>pile.some(card=>treeTier(card.id)===h))
 return ['',...hues,...(pile.some(c=>c.id>=wildwoodFirst)?['new']:[])]
}
function focusShelf(k){
 libraryLens=k;page=libraryIndex=0;libraryMouse={x:mx,y:my}
}
function shelfRibbon(x,y,pile,count){
 const kinds=libraryLenses(pile)
 let u=x
 for(const key of kinds){
  const name=starNames[key]||(key?'New':'All')
  const w=({common:118,uncommon:130,rare:90,legendary:126,new:78})[key]||70
  const action=()=>focusShelf(key),hot=zone(u,y-17,w,34,action,'F   •   Filter cards')
  const active=libraryLens===key
  if(hot||active){
   box(u,y-15,w,30,active?'#214546':'#d49b5266',6)
   brush(1.6,active?'#b87429':'#96551d')
  }
  if(starNames[key])tierStar(u+18,y,key,11.2)
  ledgerText(name,u+w/2+(starNames[key]?12:0),y,16,active?'#fff3c2':oakInk,'center',1,700,w-(starNames[key]?39:10))
  u+=w+6
 }
 ledgerText(count+' cards',x+736,y,15,bookTeal,'right',0,700,min(90,x+734-u))
}
const activeLibrary=cardPool.map(id=>({id}))
function libraryLists(){
 // A draw pile is a multiset. Disclosing its shuffle order would change
 // tactical play. Group by print in all piles except the current hand.
 const lists=[['Deck',P.deck]]
 if(!returnStack.includes('reward')&&!returnStack.includes('tally')){
  lists.push(['Hand',P.hand],['Draw',P.draw],['Discard',P.discard],['Spent',P.spent],['Exile',P.exile])
 }
 lists.push(['All cards',activeLibrary.concat(myths.filter(uncovered).map(id=>({id})))])
 return lists
}
function libraryItems(){
 const [label,cards]=libraryLists()[libraryTab]
 if(label==='Hand')return cards.map(card=>({card,count:1}))
 const byPrint=new Map()
 for(const card of cards){
  if(label==='All cards'&&libraryLens&&(libraryLens==='new'?card.id<wildwoodFirst:treeTier(card.id)!==libraryLens))continue
  const key=printId(card)
  if(!byPrint.has(key))byPrint.set(key,{card,count:0})
  byPrint.get(key).count++
 }
 return [...byPrint.values()].sort(({card:a},{card:b})=>spells[a.id][1]-spells[b.id][1]||spells[a.id][0].localeCompare(spells[b.id][0]))
}
function selectPile(n){
 const count=libraryLists().length
 libraryTab=(n+count)%count;libraryLens=''
 page=libraryIndex=0;libraryMouse={x:mx,y:my}
}
function libraryKey(k){
 if(k==='escape'||k==='d')return closeMenu()
 if(k==='q'||k==='e'||k==='tab')return selectPile(libraryTab+(k==='q'?-1:1))
 if(k==='b')return openMenu('equipment')
 if(k==='f'&&libraryLists()[libraryTab]?.[0]==='All cards'){
  const tabs=libraryLenses(libraryLists()[libraryTab][1])
  return focusShelf(tabs[(tabs.indexOf(libraryLens)+1)%tabs.length])
 }
 const delta={arrowleft:-1,arrowright:1,arrowup:-5,arrowdown:5,pageup:-10,pagedown:10}[k]
 if(!delta)return
 const n=libraryItems().length
 libraryIndex=clamp(libraryIndex+delta,0,max(0,n-1))
 page=floor(libraryIndex/10);libraryMouse={x:mx,y:my}
}
// A count can coexist with four full lines after multiple draws. Pin
// it to the lower frame, including on the large inspection copy.
function libraryBadge(card,count,catalog,u,v,w,h){
 if(catalog&&w<200)tierStar(u+w-11,v+h-2,treeTier(card.id),11.5)
 if(count>1){
  const cx=u+w/2,cy=v+h-(w<200?1:7),width=count>9?49:39
  enamel(cx-width/2,cy-11,width,22,'slate',true)
  fieldText('×'+count,cx,cy,15,width-9)
 }
}
function deckLibrary(panel){
 const m=W/2,y=panel(1200,812,'Your deck'),x=m-533,lists=libraryLists()
 if(libraryTab>=lists.length)selectPile(0)
 const [label,pile]=lists[libraryTab],items=libraryItems(),n=items.length,pages=max(1,ceil(n/10))
 page=clamp(page,0,pages-1)
 libraryIndex=clamp(libraryIndex,page*10,max(page*10,min(n-1,page*10+9)))
 if(lists.length>1){
  for(const [i,[name,cards]] of lists.entries()){
   btn(x+i*154,y+99,143,47,name+'   '+cards.length,()=>selectPile(i),libraryTab===i,18,'Q / E   •   Switch piles')
  }
 }else ledgerText(pile.length+' cards for the next hole    •    '+golfers[heroId()][0],m,y+123,21,bookTeal)
 const hint=[
  pile.some(a=>isHex(a.id))?'Spend Focus to discard. Remove permanently at the fountain.':'Matching cards stack together. Select a card to inspect it.',
  'Your current hand, including discounts.',
  pile.some(a=>isHex(a.id))?'Curses only affect a shot while you hold them.':'Shown by cost. The next draw stays hidden.',
  'Cards return when the draw pile runs out.',
  'Cards spent on this shot move to discard after the swing.',
  'Exiled cards return at the next tee.'
 ][libraryTab]
 if(label==='All cards')shelfRibbon(x,y+173,pile,n)
 else ledgerText(hint,x+3,y+174,16,bookTeal,'left',0,700,734)
 const cells=items.slice(page*10,page*10+10)
 if(libraryMouse&&(libraryMouse.x!==mx||libraryMouse.y!==my))libraryMouse=null
 for(const [i,item] of cells.entries()){
  const u=x+(i%5)*150,v=y+200+floor(i/5)*209,k=10*page+i
  if(zone(u,v,136,200,()=>{libraryIndex=k})&&!libraryMouse)libraryIndex=k
 }
 function print(item,u,v,w,hot){
  const {card,count}=item,pic=cardFace(card,label==='Hand'?cost(card):spells[card.id][1])
  const h=w*1.374
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  if(hot){
   c.shadowColor='#0b65748a';c.shadowBlur=9
   box(u-5,v-5,w+10,h+10,'#124f53',10)
   box(u-3,v-3,w+6,h+6,'#90fdec',8)
  }
  c.shadowBlur=5;c.shadowColor='#33141961';c.shadowOffsetY=3
  c.drawImage(pic,u,v,w,h)
  c.restore()
  libraryBadge(card,count,label==='All cards',u,v,w,h)
 }
 for(const [i,item] of cells.entries()){
  const hot=libraryIndex===10*page+i
  print(item,x+i%5*150,y+200+floor(i/5)*209-(hot?3:0),136,hot)
 }
 const item=items[libraryIndex]
 if(item){
  const u=x+914,id=item.card.id
  rect(x+751,y+164,1.5,485,grad(0,y+164,0,y+649,['#a0552000','#804620a9','#a0552000']))
  print(item,u-121,y+174,242,false)
  const charm=treeCharms[item.card.charm]
  if(charm)ledgerText(charm.title+'   ·   '+charm.tag,u,y+(item.card.level>1?637:662),16,bookRed,'center',0,800,290)
  if(item.card.level>1)ledgerText(printTitle(item.card)+'   ·   '+bonusText(item.card),u,y+662,16,bookTeal,'center',0,700,291)
  if(label==='All cards')ledgerText(mythic(id)?'Legendary   •   Earned in play':'#'+id+'   •   '+(treeRares.has(id)?'Rare':treeUncommons.has(id)?'Uncommon':'Common')+' at the tree',u,y+657,16,bookTeal,'center',0,700,290)
  const terms=[...new Set((spellTerms[id]||'').split('|'))].filter(t=>cardTerms[t])
  const copy=isHex(id)?curseNotes[id-firstHex]:charm?charm.note:terms.length?cardTerms[terms[0]]:spells[id].slice(2,4).join(' ')
  paperHeading(charm?'Tree enchantment':terms[0]||spells[id][0],u,y+536,21,290,'center')
  c.save();c.font='600 16px "Trebuchet MS",Arial,sans-serif'
  const lines=keyLines(copy,266)
  lines.forEach((s,i)=>ledgerText(s,u,y+563+i*19,16,bookInk,'center',0,600,282))
  c.restore()
 }else{
  guideSeal(m,y+325,57,'deck')
  paperHeading('No cards here',m,y+423,28,480,'center',bookTeal)
 }
 if(pages>1){
  if(page)ico('left',x+223,y+616,()=>{libraryIndex=--page*10},'Previous page',43)
  if(page<pages-1)ico('right',x+457,y+616,()=>{libraryIndex=++page*10},'Next page',43)
  ledgerText((page+1)+' / '+pages,x+362,y+638,20,bookInk)
 }else if(n)ledgerText(label==='All cards'?n+' in this selection':n+' '+(n===1?'entry':'entries')+'    •    '+pile.length+' '+(pile.length===1?'card':'cards'),x+365,y+640,16,bookTeal)
 rule(x,y+677,1066)
 if(S.mode===0&&!S.practice)btn(m-439,y+702,261,59,'Relics   ·   '+P.relics.length,()=>openMenu('relics'),false,20)
 btn(m+(S.mode===0&&!S.practice?-128:-285),y+702,262,59,'Equipment',()=>openMenu('equipment'),false,21,'B')
 btn(m+(S.mode===0&&!S.practice?182:26),y+702,261,59,'Done',closeMenu,true,21,'D   •   Esc')
}

