// Each row starts with the standard club. Full carry, spread radius and apex are in yards.
// Specialty gear changes carry and dispersion. The apex belongs to the club family.
const apexByClub=[37,30,23]
const clubBook=[
 ['Oakwood',200,30,0,50],['Dwarven Forge',211,30,1,84],['Magmacore',225,36,2,113],
 ['Frostbite',189,25,1,72],['Elven Antler',195,28,2,105,{rough:1}],['Arcane',199,31,2,118,{ignore:1}],
 ['Dragonheart',232,34,3,150],['Thunderstrike',212,28,3,155,{hops:1}],
 ['Blacksmith',150,22,0,44],['Bronzehammer',128,20,0,48],['Emberblade',158,23,1,70],
 ['Glacial',145,18,1,87],['Wildroot',131,19,1,85,{rough:1}],['Soulreaper',144,20,2,99,{ignore:1}],
 ['Royal Knight',166,22,2,114],['Clockwork',131,14,3,135],
 ['Stonebreaker',80,12,0,34],['Sunstone',70,10.5,0,42],['Overgrowth',63,10,1,64,{rough:1}],
 ['Permafrost',60,8.9,1,73],['Amethyst',49,8.2,2,89,{ignore:1}],['Dragonhide',81,12,2,98,{sand:1}],
 ['Bonecarver',38,7.5,2,86,{sand:1}],['Moonlight',75,8,3,134,{hops:1}]
].map(([name,carry,spread,tier,price,fx={}],id)=>({name,carry:round(carry*11)/10,spread:spread*1.2,tier,price,fx,id,kind:floor(id/8),apex:apexByClub[floor(id/8)],pic:'club'+id}))
const rarities=['Common','Uncommon','Rare','Legendary'],rColor=['#e3ddcb','#89ecad','#70d8ff','#ffd069']
// A sheet cell gives the face, the rarity band and its shop price.
// Keep numeric IDs in the order of the golf ball rules, independent of art order.
const ballPrice=[15,20,25,35],maxBallHits=3
const ballBook=[
 ['Ivory','Standard flight. Always available.',{},-1],
 ['Ironheart','+1 Topple on tee shots.',{teeIgnore:1},0],
 ['Featherlight','+15% Distance and +10% Spread.',{power:.15,tight:-.10},1],
 ['Trueflight','−15% Spread.',{tight:.15},2],
 ['Bullfrog','+1 Hop on every shot.',{hop:1},8],
 ['Mudcrawler','Ignore all rough penalties.',{rough:1},9],
 ['Sandstone','−50% Spread from sand.',{sandTight:.5},3],
 ['Goldvein','Earn 15 gold once per hole you use it.',{gold:15},15],
 ['Second Wind','+1 Focus from rough or sand.',{lieFocus:1},16],
 ['Lucky Clover','Draw an extra card each shot.',{draw:1},21],
 ['Firebrand','+25% Distance with a driver. −10% with other clubs.',{byClub:[.25,-.10,-.10]},10],
 ['Moonstone','+20% one-putt radius.',{putt:1.2},11],
 ['Dwarven Steel','+20% Distance from rough.',{roughPower:.2},4],
 ['Stonebreaker','+1 Topple with an iron.',{ironIgnore:1},5],
 ['Windwalker','Ignore the wind on your shot.',{windless:true},17],
 ['Frostbite','−25% Spread and −10% Distance.',{tight:.25,power:-.10},7],
 ['Phoenix','+1 Scramble on tee shots.',{teeEcho:1},22],
 ['Wellspring','+1 Focus on tee shots.',{teeFocus:1},18],
 ["Giant's Pearl",'+10% Distance, +1 Topple and +15% Spread.',{power:.1,topple:1,tight:-.15},19],
 ['Silkstone','−30% Spread with a wedge.',{wedgeTight:.3},6],
 ['Dragon Egg','+30% Distance on tee shots. +20% Spread.',{tee:.30,tight:-.20},20],
 ['Skipper','+2 Hop and −15% Distance.',{hop:2,power:-.15},12],
 ['Arcane Eye','The first card each shot costs 1 less Focus.',{discount:1},23],
 ['Deadeye','−30% Spread on tee shots.',{teeTight:.30},13],
 ['Obsidian','+20% Distance with an iron.',{byClub:[0,.2,0]},14]
].map(([name,note,fx,cell],id)=>{
 const tier=id===0?-1:cell<8?0:cell<15?1:cell<21?2:3
 return {name,note,fx,id,cell,tier,price:ballPrice[tier]||0,pic:'orb'+id}
})
// Only old saves can hold a retired model. Keep its art and rules for three hits.
const oldBalls=[
 ['Ivory','Standard flight.',{}],
 ['Celtic Knot','−3% spread.',{tight:.03}],
 ['Ironwood','+2% distance.',{power:.02}],
 ['Dwarven Steel','−5% distance and −5% spread.',{power:-.05,tight:.05}],
 ['Gilded Crest','Earn 4 gold for finishing a hole.',{pay:4}],
 ['Lionheart','+4% distance off the tee.',{tee:.04}],
 ['Elven Blessing','Halve rough penalties.',{rough:.5}],
 ['Silverveil','−6% spread.',{tight:.06}],
 ["Dragon's Mark",'+5% distance.',{power:.05}],
 ['Royal Sapphire','−7% spread on the tee.',{teeTight:.07}],
 ['Lunar Silver','+0.5 yd to one-putt radius.',{circle:.5}],
 ['Clockwork','−8% distance and −9% spread.',{power:-.08,tight:.09}],
 ['Amethyst Crown','+1 Focus on the tee.',{teeFocus:1}],
 ['Starweaver','−10% spread.',{tight:.10}],
 ['Bloodstone','+9% distance and +4% spread.',{power:.09,tight:-.04}],
 ['Jade Covenant','Halve sand and rough penalties.',{rough:.5,sand:.5}],
 ['Opalescence','+1 yd to one-putt radius.',{circle:1}],
 ['Ancient Relic','+1 Topple on the tee.',{teeIgnore:1}],
 ['Inferno','+10% distance and −3% spread.',{power:.10,tight:.03}],
 ["Winter's Grasp",'−6% spread and 1 water skip.',{tight:.06,hops:1}],
 ['Stormcaller','+5% distance and +1 tee Topple.',{power:.05,teeIgnore:1}],
 ['Runebound','+1 tee Focus and −5% spread.',{teeFocus:1,tight:.05}],
 ["Nature's Wrath",'Halve lie penalties. −6% spread.',{rough:.5,sand:.5,tight:.06}],
 ['Cosmic Rift','Two tee landings. +5% spread.',{teeEcho:1,tight:-.05}]
].map(([name,note,fx],i)=>({name,note,fx,id:i+24,tier:floor(i/6),pic:'orb'+(i+24),legacy:true}))
function ballInfo(id){return id>24?oldBalls[id-24]:ballBook[id]}
function activeBallId(p=P){return p.balls[p.slot]||0}
function hitsLeft(id,p=P){return id?(p.ballHits[id]??maxBallHits):Infinity}
function readyBalls(g){
 // Ivory is an extra, permanent slot. Versioned separately so that old
 // mid-shot undo snapshots and an unstarted second player upgrade once.
 if(!g.ballHits){
  const old=g.balls||[],kept=id=>id>=1&&id<=23?id+24:0
  const equipped=kept(old[g.slot||0])
  g.balls=[...new Set([0,...old.map(kept)])].slice(0,4)
  g.slot=max(0,g.balls.indexOf(equipped))
  g.ballHits=Object.fromEntries(g.balls.slice(1).map(id=>[id,maxBallHits]))
  if(g.sale){delete g.sale.caseVersion;g.sale.stock?.splice(0,1,[])}
  g.replaceBall=false;g.loss=''
 }
 g.slot=clamp(g.slot||0,0,g.balls.length-1)
}
function clubTrait(item){
 const a=item.fx
 if(item.note)return item.note
 return a.rough?'Ignore rough':a.sand?'Ignore sand':a.hops?'Skip over water once':a.ignore?'Bypass 1 obstacle':''
}
function bagFor(g){
 if(!g.racks){
 const bought=g.clubKit||[],legacy=[0,7,8,10]
 g.racks=[[0],[8],[16,17]]
 g.selected=[0,8,16]
 for(let k of bought){let id=[1,11,18][k];if(id!=null){g.racks[k].push(id);g.selected[k]=id}}
 let vals=[...new Set([g.ballType||0,...(g.balls||[]),0])].map(i=>legacy[i]??0).slice(0,3)
 g.balls=vals;g.slot=0;delete g.clubKit;delete g.ballType
 }
 readyBalls(g)
}
function orb(){return ballInfo(activeBallId())}
function currentClub(k=P.club){return clubBook[P.selected[k]]}
function extraFocus(){
 const a=orb().fx
 return (teeShot()?a.teeFocus||0:0)+(a.lieFocus&&['Rough','Sand'].includes(lie(P.ball))?1:0)
}
function canSwitch(){return !flight&&!journey&&!(P.fx?.cast>0)&&!P.fx?.released&&!P.puttsLeft}
function fitClub(id){
 let k=clubBook[id].kind
 if(flight||journey||!P.racks[k].includes(id)||!allowClub(clubBook[id]))return
 P.selected[k]=id;changeClub(k);if(!inIntermission())setPulse()
}
function fitBall(i){
 if(i===P.slot||!Number.isInteger(i)||P.balls[i]==null||flight||journey)return
 const town=inIntermission()||screen==='reward'
 if(!town&&!canSwitch())return
 if(town){P.slot=i;tone(660);checkpoint();return}
 P.slot=i;P.loss='';refreshEquipment();setPulse()
 if(P.approach&&!stats().canCheck)P.approach=false
 updateView();tone(660);checkpoint()
}
// A shortcut for the same in-bag action. It never changes aim or spends
// durability. A card action must be undone first to refund any equipment bonus.
function swapBall(step=1){
 if(screen||flight||journey||P.puttsLeft||isRival())return
 if(P.balls.length<2){toast('Ivory is always available. Find more balls at the Pro Shop.');return}
 if(!canSwitch()){toast('Undo played cards with Z to swap balls.');return}
 fitBall((P.slot+step+P.balls.length)%P.balls.length)
 const a=orb(),uses=hitsLeft(a.id)
 toast(a.name+'   •   '+(a.id?uses+' hit'+(uses===1?'':'s')+' left':'Unlimited')+'   •   '+a.note,2)
}
function useBallHit(){
 const a=orb(),id=a.id
 P.puttBall=id
 if(!id)return
 if(a.fx.gold)P.goldvein=a.fx.gold
 if(a.fx.pay)P.finishBonus=a.fx.pay
 const n=hitsLeft(id)-1
 if(n>0){P.ballHits[id]=n;return}
 delete P.ballHits[id]
 P.balls.splice(P.slot,1);P.slot=0
 P.loss=a.name+' spent   •   Ivory equipped'
}
// Isolated artwork is keyed by cell, independently of inventory IDs.
// Only use the sprite for the ball. Names, tier, and durability come from the save.
const ballFrames=[[16,14,411,413],[457,15,412,412],[902,15,412,412],[1346,15,412,413],[14,458,417,413],[457,458,412,413],[900,460,412,411],[1344,460,413,411],[16,15,412,414],[459,15,412,413],[903,15,411,414],[1346,15,412,414],[17,458,411,414],[459,458,412,415],[903,458,411,414],[1346,458,411,415],[19,21,404,404],[463,21,405,404],[906,21,405,404],[1350,20,405,405],[19,465,405,404],[463,465,405,404],[906,465,405,404],[1350,465,404,404]]
function ballSpriteTile(a){
 return make(360,360,()=>{
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(assets[[312,319,320][floor(a.cell/8)]],...ballFrames[a.cell],3,3,354,354)
  c.restore()
 })
}
function ballTextLines(note,width,size){
 const lines=[]
 c.save();c.font='700 '+size+'px "Trebuchet MS",Arial,sans-serif'
 for(const word of note.split(' ')){
  const i=lines.length-1
  if(i<0||c.measureText(lines[i]+' '+word).width>width)lines.push(word)
  else lines[i]+=' '+word
 }
 c.restore();return lines
}
function bagOpen(){openMenu('equipment')}
function bagKey(k){
 if(k==='s'){openCrests();return true}
 if(['b','enter',' '].includes(k)){closeMenu();return true}
 if(/^[1-4]$/.test(k)){fitBall(Number(k)-1);return true}
 if(k==='arrowleft'||k==='arrowright'){
  fitBall((P.slot+(k==='arrowleft'?-1:1)+P.balls.length)%P.balls.length);return true
 }
 if(k==='z'&&undo.length&&!inIntermission()){revert();return true}
 return false
}
function nextType(k){changeClub(k)}
function switchVariant(step=1){
 if(flight||journey||screen)return
 const rack=P.racks[P.club]
 if(rack.length<2)return
 fitClub(rack[(rack.indexOf(P.selected[P.club])+step+rack.length)%rack.length])
 toast(currentClub().name+'   •   '+fmt(stats().range)+' yd   •   ±'+spreadYards(stats().radius)+' yd')
}
function activeMark(x,y){dia(x,y,7,gold);dia(x,y,4,'#98511a');dot(x-1,y-1,'#fff4a2',3)}
function bagPanel(panel){
 let m=W/2,x=m-484,y=panel(1054,794,'Golf bag'),v=P.club
 let town=inIntermission(),locked=!town&&!canSwitch(),candidate=null
 btn(x+4,y+30,185,51,'Sets   ·   S',()=>openCrests(),false,19)
 txt(town?'Choose equipment for your next tee shot.':P.loss||'Choose your club and ball before playing cards.',m,y+119,18,P.loss&&!town?'#ffb69c':fog)
 const width=312
 for(let i=0;i<3;i++){
 let u=x+i*328,st=statisticsAt(i)
 btn(u,y+151,width,66,'',()=>nextType(i),i==v,18)
 itemArt(currentClub(i).pic,u+34,y+184,51)
 txt(clubs[i],u+70,y+183,22,'#fffbea','left',1)
 txt((town?spreadYards(clubBaseline(currentClub(i)).reach):fmt(st.range))+' yd',u+width-26,y+184,18,'#fff1b7','right')
 }
 for(let i=0;i<3;i++){
 let u=x+i*328,id=P.racks[v][i],a=clubBook[id],active=id===P.selected[v],b=y+232
 if(!a){emptySlot(u,b,width,118,'Open '+clubs[v].toLowerCase()+' slot');continue}
 let hot=zone(u,b,width,118,()=>fitClub(id),a.note||'')
 if(hot&&!active)candidate=a
 tray(u,b,width,118,hot||active,active)
 itemArt(a.pic,u+47,b+57,93)
 paperHeading(a.name,u+89,b+23,18,191,'left',bookInk)
 const base=clubBaseline(a)
 const badge=(a.note?rarities[a.tier]+'   •   ':'')+spreadYards(base.reach)+' yd   •   ±'+spreadYards(base.radius)+' yd'
 ledgerText(badge,u+89,b+47,15,bookRed,'left',0,700,216)
 const lines=ballTextLines(clubTrait(a)||rarities[a.tier],204,15)
 lines.forEach((line,j)=>ledgerText(line,u+89,b+82+(j-(lines.length-1)/2)*17,15,bookTeal,'left',0,700,211))
 if(active)activeMark(u+width-20,b+20)
 }
 rule(x,y+363,968)
 paperHeading('Golf balls',x,y+389,21,184)
 if(locked){
  txt('Undo played cards to swap balls.',m-11,y+389,16,bookTeal)
  if(undo.length)btn(x+783,y+367,184,42,'Undo card   •   Z',revert,false,16)
 }else txt('Select a ball or press 1–4. Putts use no hits.',x+968,y+389,16,bookTeal,'right')
 for(let i=0;i<4;i++){
  const u=x+i*246,b=y+418,w=230,h=242,id=P.balls[i],cx=u+w/2
  if(id==null){
   tray(u,b,w,h,false)
   cardPrint('Open slot',cx,b+105,21,194,'#77522f',0)
   ledgerText('Visit the Pro Shop',cx,b+133,16,fog,'center',0,700,202)
   continue
  }
  const a=ballInfo(id),active=i===P.slot,hot=!locked&&zone(u,b,w,h,()=>fitBall(i),a.note)
  if(hot&&!active)candidate=a
  tray(u,b,w,h,hot||active,active)
  oval(cx,b+105,40,7,'#62311643')
  itemArt(a.pic,cx,b+62,96)
  paperHeading(a.name,cx,b+132,19,208,'center',bookInk)
  cardPrint(String(i+1),u+18,b+21,18,24,bookInk,0)
  if(active)activeMark(u+w-18,b+21)
  const lines=ballTextLines(a.note,207,15)
  lines.forEach((line,j)=>ledgerText(line,cx,b+181+(j-(lines.length-1)/2)*17,15,bookInk,'center',0,700,212))
  const charge=id?hitsLeft(id)+' / 3 hits':'Unlimited'
  cardPrint((active?'Equipped   •   ':'')+charge,cx,b+221,16,212,active?bookTeal:bookRed,0)
 }
 const st=stats()
 const summary=town?orb().name+' on the next tee':currentClub().name+'   •   '+fmt(st.range)+' yd max   •   ±'+spreadYards(st.radius)+' yd spread'
 ledgerText(candidate?attunement(candidate):summary,x,y+697,18,bookTeal,'left',0,700,648)
 if(candidate)ledgerText(appraiseGear(candidate),x,y+731,15,bookInk,'left',0,700,644)
 else if(P.contract!=null){
  let wager=contractAt(P.contract)
  ledgerText(wager[0]+'   •   '+wagerStake(P.contract)+'g bet / '+betTotal(P.contract)+'g return',x,y+722,16,bookRed,'left',0,700,641)
  ledgerText(town?wager[1]:wagerProgress(),x,y+743,15,bookInk,'left',0,700,641)
 }else ledgerText(attunement(),x,y+731,16,fog,'left',0,700,644)
 btn(x+666,y+680,300,66,town?'Done':'Return to shot',closeMenu,true,21)
}
function tray(x,y,w,h,hot,active=false){
 if(onPaper)return paperTray(x,y,w,h,hot,active)
 box(x,y,w,h,active?'#ffe489':hot?'#d39c5a':'#665365',9)
 box(x+2,y+2,w-4,h-4,active?'#38334a':hot?'#28344b':'#151a30',8)
 if(active)rect(x+7,y+12,2,h-24,'#ffd06a')
}
function emptySlot(x,y,w,h,label){
 box(x,y,w,h,onPaper?'#ac773e3e':'#161b2f',8);txt(label,x+w/2,y+h/2,16,'#8891ae')
}
