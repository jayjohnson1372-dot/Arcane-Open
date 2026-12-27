// Each enchantment is tied to a single owned print. It persists through
// shuffles and workshop ranks, and leaves the deck with that print.
const teeCharmLimit=2,treeBuffPercent=15
const treeCharms={
 dawn:{title:'Dawncall',cost:45,lines:['Start each hole with','a card you choose.'],
  tip:'Choose a card for every opening hand.',tag:'Starts in hand',note:'Starts in your hand on the first shot of each hole.'},
 surge:{title:'Sunforge',cost:30,lines:['Give a Distance card','an extra +'+treeBuffPercent+'%.'],
  tip:'Strengthen one card that adds Distance.',tag:'+'+treeBuffPercent+'% Distance',
  note:'Adds '+treeBuffPercent+'% of the club’s original Distance.',power:treeBuffPercent/100},
 still:{title:'Stillwind',cost:30,lines:['Give a Spread card','an extra −'+treeBuffPercent+'%.'],
  tip:'Strengthen one card that reduces Spread.',tag:'−'+treeBuffPercent+'% Spread',
  note:'Subtracts '+treeBuffPercent+'% of the club’s original Spread.',reduce:treeBuffPercent/100},
 well:{title:'Wellspring',cost:40,lines:['Give a card','an extra draw.'],
  tip:'Choose a card that will draw one extra when played.',tag:'Draw 1 more',note:'Draw an extra card when played.',draw:1},
 briar:{title:'Briarfall',cost:25,lines:['Give a card','+1 Topple.'],
  tip:'Choose a card to gain +1 Topple.',tag:'+1 Topple',note:'Pass through one more obstacle on this shot.',ignore:1}
}
function charmStat(kind,card,active=false){
 const spec=groveSpecs[card.id-groveFirst]
 const fx=(spec?.word?woodlandTotal(spec,active):rivalEffect(card.id))||{},ink=gilding(card)
 if(kind==='surge')return (fx.power||0)+(ink?.range||0)/100
 if(kind==='still')return (fx.reduce||0)-(fx.extraSpread||0)+((ink?.aim||0)-(ink?.wide||0))/100
 return 0
}
function charmDetail(kind,card){
 if(kind==='surge'||kind==='still'){
  const before=round(charmStat(kind,card)*100),word=groveSpecs[card.id-groveFirst]?.word
  const withWord=word?round(charmStat(kind,card,true)*100):before
  const percent=n=>(n===0?'':(kind==='still')===(n>0)?'−':'+')+abs(n)+'%'
  const total=n=>percent(n)+' → '+percent(n+treeBuffPercent)
  if(before!==withWord)return 'Base '+total(before)+'   ·   '+word+' '+total(withWord)
  return (kind==='surge'?'Distance':'Spread')+'    '+total(before)
 }
 return treeCharms[kind].note
}
function treeIndices(kind,owner=P){
 const charm=treeCharms[kind],indices=[]
 if(kind==='dawn'&&owner.deck.filter(c=>c.charm==='dawn').length>=teeCharmLimit)return indices
 for(const [i,a] of owner.deck.entries()){
  if(!playablePrint(a.id)||charm&&a.charm)continue
  if((kind==='surge'||kind==='still')&&max(charmStat(kind,a),charmStat(kind,a,true))<=0)continue
  indices.push(i)
 }
 return indices
}
function charmCard(a,kind){return {...a,charm:kind}}
// Partition the shuffled deck on the opening deal only. Keep the relative
// order of all other cards and never add a copy or draw extra RNG.
function arrangeTee(cards){
 if(!cards.some(a=>a.charm==='dawn'))return cards
 return cards.filter(a=>a.charm==='dawn').concat(cards.filter(a=>a.charm!=='dawn'))
}
function applyCharm(card,take,target=P){
 const effect=treeCharms[card.charm]
 if(!effect)return
 if(effect.power)target.fx.power+=effect.power
 if(effect.reduce)target.fx.reduce+=effect.reduce
 if(effect.ignore)target.fx.ignore+=effect.ignore
 if(effect.draw)take(effect.draw)
}

// The offer and the mark on the physical print use the same miniature.
// Their coordinates are local to a 100-unit heraldic seal.
function charmMark(kind,x,y,size){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 c.lineJoin=c.lineCap='round'
 const [edge,light]=woodColors[kind],shadow='#271126',cream='#fff4bd'
 const metal=grad(-18,-33,19,35,['#ffffe1','#ffd747','#e6881e','#ffdd61'])
 function shape(path,fill,stroke=shadow,width=3){
  tracePiece(path);flood(fill);brush(width,stroke)
 }
 if(kind==='dawn'){
  for(let i=0;i<12;i++){
   c.save();c.rotate(i*PI/6)
   shape([-7,-22,0,i%2?-39:-48,7,-22,0,-18],metal,shadow,2.2)
   c.restore()
  }
  ring(0,0,29,29,shadow,metal,4)
  ring(0,0,23,23,'#fff9ba','#ff9123',3)
  // A red tournament flag rising with the sun.
  oval(0,15,13,4,'#ad3c20');oval(0,14,9,2.2,cream)
  ln(-5,-18,-5,14,shadow,6);ln(-5,-18,-5,14,cream,3)
  shape([-4,-18,[4,-23,8,-10,19,-15],[15,-3,6,-7,-4,-3]],'#c52c29',shadow,2.4)
  ln(-1,-16,5,-15,'#ffb768',2);star(-6,-19,5,'#ffffde')
 }else if(kind==='surge'){
  c.rotate(-.7)
  shape([-55,10,[-32,11,-20,7,-17,5],[-29,5,-48,-6,-58,0],[-44,-11,-29,-7,-20,-16],[-22,-9,-10,-14,12,-16],35,0,[12,40,-24,13,-55,10]],'#ff501e')
  shape([-45,7,[-22,10,-16,-4,8,-10],6,10,[-6,24,-24,9,-45,7]],'#ffd425','#ff941b',1.7)
  shape([-27,-4,16,-4,6,-20,53,0,6,20,16,4,-27,4],metal)
  poly([9,-17,48,-1,19,-1],cream)
  poly([13,15,48,1,22,2],'#bc401d')
  star(33,-5,6,'#fff')
 }else if(kind==='still'){
  for(const [i,r] of [36,31,24,17,10,5].entries())
   ring(-7,3,r,r,i?i===1?'#9c641f':'#12243b':shadow,[metal,'#164777','#94ffff','#245a81','#ffcf41','#ff6530'][i],i?1.9:4)
  c.save();c.translate(-7,3);c.rotate(-.84)
  ln(3,0,51,0,shadow,8);ln(3,0,50,0,cream,3)
  for(const i of [-1,1]){
   c.save();c.scale(1,i)
   shape([35,0,48,-12,63,-12,54,0],'#55e7fc',shadow,2.5)
   ln(47,-3,55,-9,cream,2);c.restore()
  }
  c.restore();star(-7,3,6,'#fff')
 }else if(kind==='well'){
  for(const i of [-1,1,0]){
   c.save();c.translate(i*23,abs(i)*8-2);c.rotate(i*.42)
   box(-22,-33,44,66,'#341033',5);brush(2.9,shadow)
   box(-19,-30,38,60,metal,4);box(-16,-27,32,54,i?'#683867':'#4e2155',3)
   for(const j of [-1,1])dia(0,j*20,3,cream)
   star(0,0,13,cream);dia(0,0,6,'#ff58d1')
   c.restore()
  }
  star(0,-39,7,cream)
 }else{
  // Briarfall's little silver axe and oak sprig.
  c.save();c.rotate(.54)
  shape([-6,-42,5,-42,6,42,[3,50,-7,47,-6,41]],'#a75a27')
  ln(-2,-35,-2,36,'#fac472',2.5)
  shape([-30,-35,[-11,-32,11,-24,32,-45],[49,-27,44,-6,33,6],[10,-12,-11,-16,-28,-11]],grad(0,-40,0,-6,['#f9fffe','#b4dbde','#518697']))
  shape([29,-42,[48,-29,44,-8,33,4],24,-2,[36,-18,23,-37]],'#fffce1',shadow,1.5)
  shape([-11,-37,8,-37,8,-10,-11,-10],metal);dia(-2,-23,6,'#155337')
  for(const b of [19,25,31,37])ln(-5,b,6,b-4,shadow,2.6)
  c.restore()
  shape([7,36,[9,20,29,20,43,11],[37,34,22,40,7,36]],'#8acb39')
  ln(5,38,30,23,'#295621',2.4)
 }
 c.restore()
}
const charmTokens=new Map()
function charmToken(kind){
 if(!charmTokens.has(kind)){
  const token=make(336,336,()=>{
   c.scale(3,3);c.translate(56,56)
   const [edge,light]=woodColors[kind]
   ring(0,2,46,46,'#2c1128','#130f23b3',3)
   ring(0,0,45,45,'#241329',grad(-30,-36,20,39,['#fffbc7','#e6a63b','#613221','#ffdd6f']),2.5)
   ring(0,0,41,41,'#38152a',grad(-33,-38,0,45,[edge,'#1c1936','#102331']),2.5)
   ring(0,0,36,36,light+'bd',null,1)
   for(let j=0;j<12;j++)dia(cos(j*PI/6)*39,sin(j*PI/6)*39,1.4,light)
   charmMark(kind,0,0,88)
  })
  charmTokens.set(kind,token)
 }
 return charmTokens.get(kind)
}
function charmLandscape(kind,cx,top,w,h){
 const [edge,shine]=woodColors[kind],l=cx-w/2
 const offset={dawn:0,surge:935,still:517,well:784,briar:90}[kind]
 const img=assets[spriteBook.woodGrove]
 if(kind==='still')c.drawImage(img,offset,64,502,324,l,top,w,h)
 else c.drawImage(img,offset,536,588,386,l,top,w,h)
 rect(l,top,w,h,grad(l,top,l+w,top+h,['#06152b73',edge+'41','#100d26a4']))
}
function charmPanel(kind,cx,top,h,t,hot){
 const [edge,shine]=woodColors[kind]
 const cy=top+h*.436+(reduceIdle.matches?0:sin(t*1.67)*2)-(hot?3:0)
 const span=hot?116:110
 glow(cx,cy,93,edge+'ca')
 for(const i of [-1,1]){
  c.save();c.translate(cx,cy);c.scale(i,1)
  const outline='#2e1722'
  for(let j=2;j>=0;j--){
   const y=-25+14*j,x=93-j*10
   tracePiece([33,0,[56,-3,x-11,y+8,x,y],[x-4,y+21,65,22+6*j,31,26-j*5]])
   flood(grad(x,y,50,y+24,[shine,'#efb441','#93501e']));brush(2.7,outline)
   ln(42,8+j*4,x-11,y+12,'#fff5bb',1.3)
  }
  c.restore()
 }
 c.drawImage(charmToken(kind),cx-span/2,cy-span/2,span,span)
}
function etchCharm(card){
 const kind=card.charm,spec=treeCharms[kind]
 if(!spec)return
 const [edge,shine]=woodColors[kind],ribbon=woodStyles[kind].ribbon
 const y=gilding(card)?481:577
 c.save();c.translate(374,y);c.lineJoin='round';c.imageSmoothingEnabled=true
 const contour=[-303,-37,-266,-37,-248,-44,242,-44,258,-37,303,-37,283,0,303,37,258,37,242,44,-248,44,-266,37,-303,37,-283,0]
 poly(contour,grad(0,-43,0,44,[ribbon[1],ribbon[2],'#151327']))
 brush(10,'#29131d');brush(4,'#ffce62')
 ln(-193,-34,241,-34,shine+'af',3)
 dia(259,0,13,shine);dia(259,0,7,edge)
 c.drawImage(charmToken(kind),-295,-60,120,120)
 cardPrint(spec.tag,23,2,52,412,'#fffae2',1.4)
 c.restore()
}
