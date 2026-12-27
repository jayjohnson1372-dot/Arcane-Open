// Woodland cards use the normal marshal, prices, choice screens and shot
// effects. A separate practice catalog lets you try them without a purchase.
const groveFirst=49
const groveChapters=[
 'Trailhead','Long drives','Through the trees','Across the water','At the cup',
 'Around the bend','Open country','Recovery','The caddie’s bag',
 'Scramble','By the fire','Fine control','Frostwood'
]
const groveRules={
 power:['Distance',v=>(v<0?'−':'+')+Math.round(Math.abs(v)*100)+'% distance'],
 reduce:['Spread',v=>'−'+Math.round(v*100)+'% spread'],
 extraSpread:['Spread',v=>'+'+Math.round(v*100)+'% spread'],
 ignore:['Topple',v=>'+'+v+' Topple'],hops:['Hop',v=>'+'+v+' Hop'],
  echo:['Scramble',v=>'+'+v+' Scramble'],bullseye:['Bullseye',v=>'+'+v+' Bullseye'],
 circle:['One-putt radius',v=>'+'+v+' yd one-putt radius'],
 draw:['Draw',v=>'Draw '+v],exile:['Exile','Exile'],focus:['Focus',v=>'+'+v+' Focus'],
 follow:['Prior play','+8% per prior play'],cap:['Distance','Max +24%'],
 double:['Hop','Double Hop'],safe:['Lifeline','Lifeline'],
 right:['Fade','Curve 25 yd right'],left:['Draw shot','Curve 25 yd left'],
 foot:['Foot Wedge','Foot Wedge'],
 rough:['Rough','Ignore rough'],sand:['Sand','Ignore sand'],
 cure:['Poison','Cure poison'],bank:['Bank Focus','Bank up to 2 Focus'],
 gold:['Gold',v=>'Gain '+v+' gold'],lock:['Draw','Put 1 on deck'],
 recall:['Discard','Return 1 discard'],exchange:['Discard|Draw','Discard any, draw as many'],
 discount:['Discount','Hand costs 1 less'],
 warm:['Next swing',v=>'Next shot +'+Math.round(v*100)+'% distance'],
 warmSpread:['Spread',v=>'−'+Math.round(v*100)+'% spread']
}
function groveDesign(name,cost,top,bottom,layout,tip,start='Tee',distance=0){
 const fx={...top,...bottom}
 const labels=row=>Object.entries(row).map(([key,value])=>{
  const label=groveRules[key][1]
  return typeof label==='string'?label:label(value)
 })
 const line=row=>labels(row).join(', ').replace(', Exile',' • Exile')
 // Derive the print from effects, never by breaking a sentence on commas.
 // Both next-shot changes must stay distinct from any immediate Draw.
 const lines=Object.entries(fx).flatMap(([key,v])=>{
  if(key==='exchange')return ['Discard any cards','Draw that many']
  if(key==='warm')return ['+'+Math.round(v*100)+'% Distance next shot']
  if(key==='warmSpread')return ['−'+Math.round(v*100)+'% Spread next shot']
  return labels({[key]:v})
 })
 const terms=[...new Set(Object.keys(fx).flatMap(key=>groveRules[key][0].split('|')))].join('|')
 const tint=fx.echo||fx.bullseye||fx.bank||fx.discount?2:fx.hops||fx.double||fx.foot||fx.safe?4:
  fx.draw||fx.focus||fx.exchange||fx.gold||fx.recall?3:fx.ignore||fx.power>0||fx.low?0:1
 return {print:[name,cost,line(top),line(bottom),tint],lines,fx,terms,layout,tip,start,distance}
}
// These cards have one conditional line in addition to their ordinary rules.
// Record the condition separately so a dormant stat never leaks into
// upgrades, shop offers, the trajectory preview or a rival's forecast.
const wildwoodFirst=130
const wildwoodRules={
 Lead:'Play this card first on the shot to gain its bonus.',
 Clutch:'Spend your last Focus on this card to gain its bonus. Free plays do not count.',
 Rescue:'Gain this bonus when playing from rough or sand.'
}
function wildwoodDesign(name,price,base,word,bonus,layout,tip,start='Tee'){
 const g=groveDesign(name,price,base,{},layout,tip,start)
 const b=groveDesign(name,price,bonus,{},layout,'')
 const effect=word+' '+b.print[2]
 g.print[3]=effect
 g.lines.push(effect)
 g.terms=[...new Set([word,...g.terms.split('|'),...b.terms.split('|')])].join('|')
 g.word=word;g.bonus=bonus
 return g
}
function woodlandReady(word,paid,focus,cast,ball){
 switch(word){
  case 'Lead':return cast===0
  case 'Clutch':return paid>0&&paid===focus
  case 'Rescue':{const ground=lie(ball);return ground==='Sand'||ground==='Rough'}
 }
 return false
}
// Use one resolver for the printed totals, human and rival plays.
function woodlandTotal(g,active){
 if(!g?.word||!active)return g?.fx
 const fx={...g.fx}
 for(const [key,n] of Object.entries(g.bonus))fx[key]=(fx[key]||0)+n
 return fx
}
function woodlandEffect(id,paid,focus=P.focus,cast=P.fx.cast,ball=P.ball){
 const g=groveSpecs[id-groveFirst]
 return woodlandTotal(g,g?.word&&woodlandReady(g.word,paid,focus,cast,ball))
}
function woodlandSummary(g,active){
 // Exile is printed above both columns since it never depends on a bonus.
 const fx=woodlandTotal(g,active)
 return Object.entries(fx).filter(([key])=>key!=='exile').map(([key,value])=>{
  const label=groveRules[key][1]
  return (typeof label==='string'?label:label(value)).replace(/\b(distance|spread|gold)\b/g,v=>v[0].toUpperCase()+v.slice(1))
 }).join(' · ')
}
function activeWord(card,paid){
 const word=groveSpecs[card.id-groveFirst]?.word
 if(!word)return ''
 if(paid==null)paid=cost(card)
 return paid<=P.focus&&woodlandReady(word,paid,P.focus,P.fx.cast,P.ball)?word:''
}
function woodlandNote(card){
 const g=groveSpecs[card.id-groveFirst]
 if(!g?.word)return ''
 const paid=cost(card)
 if(paid>P.focus)return 'Needs '+paid+' Focus'
 if(woodlandReady(g.word,paid,P.focus,P.fx.cast,P.ball))return g.word+' active'
 if(g.word==='Clutch')return paid?'Spend '+(P.focus-paid)+' more Focus first':'Free casts skip Clutch'
 return g.word==='Rescue'?'Rescue inactive on this lie':'Lead already passed'
}
const groveSpecs=[
 // Trailhead
 groveDesign('Oakcleaver',2,{power:.25},{ignore:1},13,
  'Cut through one pine to reach the patch. Check where the extra distance puts your second shot.'),
 groveDesign('Skipstone',1,{hops:1,power:-.10},{reduce:.15},21,
  'Land short of the flag. The first bounce carries the ball another 25 yards, even across water.'),
 groveDesign('Bramble Brew',0,{draw:1,focus:1},{extraSpread:.10,exile:1},26,
  'Take an extra play before a long drive. Punch Shot helps steady the wider landing ring.'),
 groveDesign('Thunderhead',2,{power:.35},{ignore:1,extraSpread:.15},35,
  'Drive through the first tree. Leave room for the wider landing ring beyond it.'),
 groveDesign('Pine Needle',1,{reduce:.15},{draw:1,exile:1},11,
  'Narrow your landing ring and draw a card. Leave Focus for a second play before you swing.'),
 groveDesign('Ram’s Horn',2,{ignore:2},{reduce:.15},22,
  'Look for a short route through two trunks. The tighter spread also helps when the gap is clear.'),
 // Long drives
 groveDesign('Sunhammer',3,{power:.45},{ignore:1,extraSpread:.10},24,
  'Spend a full hand of Focus to cut a corner. Pick a wide landing spot beyond the first tree.'),
 groveDesign('Wildfire',2,{power:.40},{extraSpread:.20,exile:1},42,
  'Save the burst for a long drive. Take the open side of the fairway and leave room for roll.'),
 groveDesign('Windlass',1,{follow:1},{cap:1,draw:1},34,
  'Play other cards first. Three earlier plays on this shot give the full distance bonus.'),
 groveDesign('Timberwolf',2,{power:.15},{echo:1},38,
  'Play the aggressive line with a second ball. Keep the lie with a clear view of the flag.'),
 groveDesign('Ember Arrow',1,{power:.20},{extraSpread:.10},23,
  'Aim beyond the hazard. Trade a wider miss for the distance to reach the bank.'),
 groveDesign('Starfall',3,{power:.30},{hops:1,reduce:.05},54,
  'Plan the first landing on the ridge. The bounce travels another 25 yards in the same direction.'),
 // Through the trees
 groveDesign('Barkskin',1,{rough:1},{ignore:1},2,
  'Take the direct route out of thick grass. You get full distance and can pass through one tree.','Rough',170),
 groveDesign('Iron Acorn',1,{ignore:1},{reduce:.15,power:-.10},28,
  'Thread a shorter shot through a trunk. Check your club after the distance penalty.'),
 groveDesign('Woodpecker',1,{ignore:1},{draw:1,exile:1},18,
  'Open one narrow gap and replace this card in hand. Keep a little Focus for the new card.'),
 groveDesign('Splintershot',2,{ignore:2},{power:.20},32,
  'Break through a pair of trees with a longer drive. Check where the fairway narrows.'),
 groveDesign('Fell Swoop',1,{ignore:2},{extraSpread:.10},55,
  'Take the short route through two obstacles. Save an accuracy card for the wider landing.'),
 groveDesign('Boulder Dash',2,{ignore:1,hops:1},{reduce:.10},31,
  'Cut through one obstacle and hop onto the shelf beyond it. Aim a bounce short of your target.'),
 // Across the water
 groveDesign('Kingfisher',1,{hops:1},{safe:1,exile:1},4,
  'Skip across the lake. If the ball still finishes in water, replay from here without the water penalty.'),
 groveDesign('Ripple',1,{hops:1},{draw:1,exile:1},5,
  'Use the brook for your first landing. Draw into a second play before you commit to the line.'),
 groveDesign('Pebblebrook',2,{hops:3},{power:-.20},57,
  'Trade some distance for three 25-yard hops. Watch the line beyond each landing.'),
 groveDesign('Leapfrog',2,{double:1},{reduce:.20},14,
  'Play Bounce Shot first. Double all current hops, including hops from a ball, club or golfer.'),
 groveDesign('Catapult',2,{hops:1,power:.15},{extraSpread:.10},62,
  'Add distance before the 25-yard bounce. Check that the last bounce stays on the far bank.'),
 groveDesign('Salmon Run',2,{hops:1},{echo:1},15,
  'Send two balls across the river. Each gets a bounce before you choose which lie to keep.'),
 // At the cup
 groveDesign('Foxfire',1,{bullseye:1},{draw:1,extraSpread:.10},9,
  'Double the cup radius on the island. The one-putt boundary moves with the rim.'),
 groveDesign('Dewdrop',0,{circle:1},{power:-.10,exile:1},1,
  'Leave a little extra power in reserve. The extra yard can turn two putts into one.','Fairway',74),
 groveDesign('Honeysuckle',2,{circle:2},{reduce:.20},7,
  'Shrink the landing ring and widen the one-putt circle. Aim to fit one inside the other.'),
 groveDesign('Clover Ring',2,{bullseye:1},{circle:2},19,
  'Double the cup radius and add two more yards of one-putt reach. Try a controlled wedge.','Fairway',81),
 groveDesign('Falcon Eye',3,{bullseye:1},{reduce:.30},41,
  'Double the cup radius and tighten the spread. Aim directly at the flag before you swing.'),
 groveDesign('Thistledown',1,{circle:2},{draw:1,power:-.10},30,
  'Draw before settling on a club. Allow for the shorter shot into the wider one-putt circle.','Fairway',123),
 // Around the bend
 groveDesign('Swiftwing',1,{right:1},{power:.10},3,
  'Bend right around the inside trees. Aim at the landing spot and check the curve in between.'),
 groveDesign('Swallowtail',1,{left:1},{reduce:.15},25,
  'Let the ball drift left around the obstacle and return to your line at the landing spot.'),
 groveDesign('Sidewinder',2,{left:1},{ignore:1,power:.15},64,
  'Arc left over the inlet. Topple gives you one pass through the trees on the opposite bank.'),
 groveDesign('Briar Hook',2,{right:1},{echo:1},39,
  'Play a right bend with a second ball. Keep the angle that opens the approach.'),
 groveDesign('Foxstep',2,{foot:1},{draw:2},10,
  'Move ten yards sideways, then set a fresh line. Your two new cards may open another route.','Rough',182),
 groveDesign('Compass Rose',1,{power:.05},{reduce:.10},33,
  'Take a small distance boost with a tighter aim. Leave a little room to roll.'),
 // Open country
 groveDesign('Gale Rider',2,{power:.25},{reduce:.10,exile:1},60,
  'Use the long strip before the bunkers. Try the longer line with the tighter landing ring.'),
 groveDesign('Grass Snake',1,{rough:1},{hops:1},12,
  'Restore full distance in rough and take one bounce through the gap. Check the last landing.','Rough',154),
 groveDesign('Ground Ivy',1,{circle:3},{power:-.15},6,
  'Trade distance for a wider one-putt circle. Check the longer club before you aim.','Fairway',126),
 groveDesign('Cloudcap',2,{echo:1},{draw:2,exile:1},16,
  'Draw two before you send a pair of balls over the slope. Choose the clearer lie for the next shot.'),
 groveDesign('Heron Wing',1,{safe:1},{power:.10,exile:1},17,
  'Stretch for the far shore. Lifeline covers the extra penalty stroke if you finish in the lake.'),
 groveDesign('Wayward Kite',1,{power:.15},{draw:1,extraSpread:.10},45,
  'Draw for a steadying play on a longer drive. Look for an accuracy play to bring the ring back in.'),
 // Recovery
 groveDesign('Moss Boots',1,{rough:1},{power:.10},36,
  'Get your full club back in the rough, then add ten percent. Try reaching the green with an iron.','Rough',155),
 groveDesign('Badger Burrow',2,{rough:1,sand:1},{draw:1},6,
  'Clear both kinds of lie penalty for this shot and draw a card. Check your new range in the pit.','Sand',119),
 groveDesign('Sandpiper',1,{sand:1},{reduce:.15},20,
  'Take a full swing from the bunker. Try fitting the tighter spread inside the green.','Sand',153),
 groveDesign('Oasis',0,{sand:1},{draw:1,exile:1},24,
  'Restore your distance from sand and draw a card. Keep all your Focus for the follow-up play.','Sand',109),
 groveDesign('Briar Patch',1,{rough:1},{reduce:.10,exile:1},8,
  'Clear the long grass penalty and tighten the shot. Check the new range before you aim.','Rough',140),
 groveDesign('Juniper Tonic',1,{cure:1,rough:1},{draw:1,exile:1},26,
  'Clear spores and the rough penalty together. Draw once before you choose a club.','Poison',173),
 // The caddie’s bag
 groveDesign('Field Notes',1,{draw:3},{exile:1},40,
  'Look three cards deeper for a good line through the snow. Keep enough Focus to play what you find.'),
 groveDesign('Windfall',1,{exchange:1},{focus:1,exile:1},22,
  'Keep your best plays and trade the rest for fresh cards. The Focus refund lets you use them.'),
 groveDesign('Caddie Cache',1,{recall:1},{reduce:.10,exile:1},14,
  'Pick a useful discard from your opening drive. Use the tighter spread to line up your second shot.','Fairway',208),
 groveDesign('Wyrm Ink',1,{draw:2},{bank:1,exile:1},47,
  'Spend your new cards now or bank up to two unused Focus into the next hand.'),
 groveDesign('Open Book',2,{draw:2,lock:1},{reduce:.20},37,
  'Put one card back on top of the deck. Keep the one that helps you reach this green.'),
 groveDesign('Spellbinder',1,{discount:1},{extraSpread:.15,exile:1},48,
  'Play this with several cards still in hand. Each costs one less, even if that takes it to zero.'),
 // Scramble
 groveDesign('Mirror Pool',2,{echo:2},{power:-.15,exile:1},46,
  'Send three balls toward the green. If all reach it, the game keeps the one with the fewest putts.'),
 groveDesign('Twin Comets',3,{echo:2},{power:.25},50,
  'Take a high-risk drive with three attempts. Look beyond distance to the lie each ball leaves.'),
 groveDesign('Brass Bell',1,{echo:1},{draw:1,extraSpread:.10},27,
  'Two chances to clear the chasm. Draw a card and check the wider landing ring before you swing.'),
 groveDesign('Double Axe',2,{echo:1},{ignore:1},63,
  'Each ball can break through one tree. Keep a clean angle for the shot through the next bend.'),
 groveDesign('Hummingbird',2,{echo:1},{bullseye:1},29,
  'Give both shots a cup with twice the usual radius. The one-putt line also follows the rim.'),
 groveDesign('Three Wishes',3,{echo:2},{bullseye:1,extraSpread:.15},51,
  'Send three balls at the larger cup. A little extra spread makes this a choice for open approaches.'),
 // By the fire
 groveDesign('Hazel Tea',0,{focus:1,draw:1},{power:-.10,exile:1},59,
  'Trade some distance for a card and one Focus. Add a distance card or spend it on a safer landing.'),
 groveDesign('Squirrel Stash',1,{gold:10},{draw:1,exile:1},1,
  'Trade one Focus for gold and another card. Practice gold stays on this hole.'),
 groveDesign('Wax Seal',0,{bank:1},{draw:1,exile:1},56,
  'Leave one or two Focus unused to bring them forward. Draw once before you decide.'),
 groveDesign('Bounty',1,{gold:12},{ignore:1,exile:1},2,
  'Break through a tree while earning gold. You can check the gain after the shot in practice.'),
 groveDesign('Fey Bargain',1,{focus:2},{extraSpread:.08,exile:1},31,
  'Spend one Focus to get two back. Decide whether to use the gain on distance or control.'),
 groveDesign('Kindling',1,{warm:.15},{warmSpread:.15,exile:1},44,
  'Set up your next shot with more distance and a tighter spread. Both bonuses start after this swing.'),
 // Fine control
 groveDesign('Needlepoint',2,{reduce:.35},{power:-.10},7,
  'Trade a tenth of your distance for accuracy. Try the longer club and watch the landing ring.'),
 groveDesign('Stillwater',2,{reduce:.20},{safe:1},0,
  'Narrow your miss over the pond. A water finish costs the swing but no extra penalty stroke.'),
 groveDesign('Dandelion',1,{reduce:.10,power:-.10},{draw:1},43,
  'Shorten the approach and draw. A tighter landing ring helps hold the small green.','Fairway',110),
 groveDesign('Pin Oak',2,{ignore:1},{circle:3},9,
  'Break through a tree on the approach and aim for the wider one-putt circle.'),
 groveDesign('Sweet Spot',2,{power:.10},{reduce:.20},58,
  'Add ten percent distance while tightening the landing ring. Check which club leaves the smallest miss.','Fairway',125),
 groveDesign('Arrowroot',1,{reduce:.25},{power:-.15},5,
  'Use the shorter shot to fit a strong club into the gap. Watch the water beyond the landing.','Fairway',131),
 // Frostwood
 groveDesign('Icebreaker',2,{ignore:2},{draw:2},49,
  'Make a lane through two obstacles and draw two cards. Pick your last play after checking the line.'),
 groveDesign('Wintermint',1,{draw:1},{reduce:.10,exile:1},53,
  'Draw a replacement and steady your shot.','Draw'),
 groveDesign('Snowball',1,{double:1},{draw:1,extraSpread:.10},52,
  'Start with Bounce Shot. Double the hops already on your ball and draw one more card.'),
 groveDesign('Hearth Ember',2,{warm:.20},{warmSpread:.20,draw:2},61,
  'Draw two cards now. The extra distance and tighter spread apply together to your next shot.'),
 groveDesign('Aurora',3,{power:.25},{draw:1,reduce:.25},62,
  'Spend three Focus on a long, precise drive. Look for a clean landing across the river.'),
 groveDesign('Stag Crown',3,{ignore:1,echo:1},{bullseye:1},64,
  'Both balls can pass through a tree on their way to a wider cup. Try cutting across the bay.','Fairway',156),
 // Three legendary prints are earned through play. Leave existing IDs alone.
 groveDesign('Sunhart',2,{power:.25,ignore:1},{reduce:.10,exile:1},13,
  'Drive through one obstacle with a tighter landing ring.'),
 groveDesign('Moonwake',2,{hops:1,echo:1},{reduce:.10,exile:1},21,
  'Both balls bounce once. Pick the safer result.'),
 groveDesign('Cometglass',2,{bullseye:1,reduce:.25},{draw:1,exile:1},7,
  'Tighten the shot, widen the cup and draw another card.'),
 // Wildwood • two illustrated sets of six, with stable save identifiers.
 wildwoodDesign('Daybreak',1,{power:.10},'Lead',{power:.10},18,
  'Add 10% Distance. Play it first for 20% total. Both bonuses use the club’s base Distance.'),
 wildwoodDesign('Reed Flute',1,{reduce:.10},'Clutch',{hops:1},21,
  'Tighten your shot by 10%. Spend your last Focus on the flute to add a bounce.'),
 wildwoodDesign('Hedgehog',1,{ignore:1,power:.10,exile:1},'Rescue',{draw:2},2,
  'Drive through an obstacle with 10% more Distance. From rough or sand you also draw two cards.','Rough'),
 wildwoodDesign('Briar Hare',1,{hops:1},'Rescue',{power:.25},12,
  'Hop over a stream. From rough or sand, add 25% of the club’s base Distance before the bounce.','Rough'),
 wildwoodDesign('Lantern Moth',1,{draw:1,reduce:.05},'Lead',{reduce:.15},13,
  'Draw a card and cut Spread by 5%. Lead with the moth for a 20% reduction in total.'),
 wildwoodDesign('Last Penny',1,{gold:8,reduce:.10,exile:1},'Clutch',{reduce:.10},9,
  'Bank eight gold and cut Spread by 10%. Spend your last Focus here for a 20% reduction in total.'),
 wildwoodDesign('Hartwood',2,{power:.20},'Lead',{reduce:.20},35,
  'Lead with the stag to keep your long shot on a narrow fairway. Save one Focus for the next card.'),
 wildwoodDesign('Copperfin',2,{hops:1,reduce:.10},'Clutch',{echo:1},21,
  'Spend one Focus first. Both balls will skip ahead. Choose your landing once they stop.'),
 wildwoodDesign('Sand Drake',1,{power:.15,exile:1},'Rescue',{echo:1},6,
  'Hit a longer shot. In sand or rough, choose between two landings. The drake returns next hole.','Sand'),
 wildwoodDesign('Gloam Owl',1,{draw:2,exile:1},'Lead',{focus:1},45,
  'Play first to draw two cards and gain one Focus. The owl returns on the next hole.'),
 wildwoodDesign('Storm Roc',3,{power:.40,extraSpread:.05},'Clutch',{echo:1},36,
  'Spend exactly your remaining Focus to launch two balls. Extra Spread makes the long drive a gamble.'),
 wildwoodDesign('Spirit Fox',2,{echo:1,reduce:.15},'Rescue',{ignore:1},36,
  'Choose between two tighter landings. From rough or sand both balls can pass through an obstacle.','Rough')
]
const myths=[127,128,129],mythic=id=>myths.includes(id)
const masteryArt={1:3,2:4,6:5}
const lostMerits=[4,2,10]
const grovePrints=groveSpecs.map(card=>card.print)
function groveCard(id){return Number.isInteger(id)&&id>=groveFirst&&id<groveFirst+groveSpecs.length}
function groveFx(id){return groveSpecs[id-groveFirst]?.fx}
// Always use the club being evaluated, including previews of a different club.
function golferHop(skill,club){
 return club===0||club===1?skill.hop||0:0
}
function hopReady(){return !!(P.fx.hops||hopBonus())}
function hopBonus(){
 return golferHop(currentSkill(),P.club)+(orb().fx.hop||0)+extraClubHop()
}
function doubleHop(f=P.fx,bonus=hopBonus()){
 // A doubled Lily Crown bonus still belongs to the driver or iron.
 const innate=golferHop(currentSkill(),P.club)
 f.hops=f.hops*2+bonus-innate
 f.princeDoubles=(f.princeDoubles||0)*2+innate
}
// The bot and the player's real cast share all immediate shot effects.
function woodlandShot(f,fx,bonus){

 for(const key of ['power','ignore','hops','reduce','extraSpread','echo','bullseye','circle'])
  if(fx[key])f[key]=(f[key]||0)+fx[key]
 for(const key of ['rough','sand','bank','safe'])if(fx[key])f[key]=true
 if(fx.left)f.curve-=25
 if(fx.right)f.curve+=25
 if(fx.follow)f.power+=min(3,f.cast-1)*.08
 if(fx.double)doubleHop(f,bonus)
}
function castGroveCard(id,take=draw,choose=k=>screen=k,notify=toast,fx=groveFx(id)){
 woodlandShot(P.fx,fx)
 if(fx.cure)P.spores=false
 if(fx.focus)P.focus+=fx.focus
 if(fx.gold){P.gold+=fx.gold;notify('+'+fx.gold+' gold')}
 if(fx.warm)P.warm+=fx.warm
 if(fx.discount)for(const a of P.hand)if(ordinaryCard(a))a.discount=(a.discount||0)+1
 if(fx.draw)take(fx.draw)
 // Use the original card-choice flow, including its undo and hand animation.
 if(fx.exchange&&P.hand.some(ordinaryCard)){P.exchange=[];choose('exchange')}
 if(fx.lock&&P.hand.some(ordinaryCard))choose('lock')
 if(fx.foot)choose('foot')
 if(fx.recall)choose('recall')
}
