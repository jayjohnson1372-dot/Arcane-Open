// Equipment and the simulation both call these rules. Launch and preview
// never roll a new value for a club or move the deck.
const plainTraits={}
function traits(club,ground,heading=null){
 const f=club.fx
 switch(f.when){
  case undefined:return f
  case 'tee':return teeShot()?f:plainTraits
  case 'bad':return ground==='Sand'||ground==='Rough'?f:plainTraits
  case 'bogey':return P.strokes>=par?f:plainTraits
  case 'quiet':return !P.fx.cast?f:plainTraits
  case 'empty':return !P.focus?f:plainTraits
  case 'five':return par===5?f:plainTraits
  case 'tail':return (S.wind.mph||heldHex(nightwing))&&heading&&(heading.x-P.ball.x)*cos(S.wind.angle)+(heading.y-P.ball.y)*sin(S.wind.angle)>0?f:plainTraits
  default:return f.when===ground?f:plainTraits
 }
}
function addModel(spec){
 const {kind,name,tier=0}=spec,starter=clubBook[kind*8],id=clubBook.length
 const price=[45,70,100,140][tier]
 const obj={...starter,...spec,name,price,id,tier,pic:'club'+id}
 clubBook.push(obj)
 return obj
}
function castGear(){
 return traits(currentClub(),lie(P.ball),P.aim)
}
function usesHand(club){
 const f=club.fx
 return f.draw||f.focus||f.first||f.bigDraw||f.exile||f.firstBig||f.twice||f.hop
}
function allowClub(next){
 if((!P.fx?.cast&&!P.fx?.released)||currentClub()===next||screen==='reward'||inIntermission())return true
 if(!usesHand(currentClub())&&!usesHand(next))return true
 toast('Undo the played cards to change this club.   •   Z');return false
}
// The last cards in hand are the current loadout's bonus. They return
// to the head of the deck on a switch, in the order they arrived.
function refreshEquipment(){
 if(P.fx.cast||P.fx.released||P.puttsLeft)return
 const c=castGear()
 const adjust=extraFocus()+(c.focus||0)
 P.focus+=adjust-(P.equipmentFocus||0)
 P.base+=adjust-(P.equipmentFocus||0)
 P.equipmentFocus=adjust
 const n=(orb().fx.draw||0)+(c.draw||0),diff=n-(P.bonusCards||0),old=P.hand.length
 if(diff>0)draw(diff)
 else if(diff<0)P.draw.unshift(...P.hand.splice(max(0,P.hand.length+diff)))
 P.bonusCards=(P.bonusCards||0)+P.hand.length-old
}
function shotGold(o){
 const f=castGear()
 switch(f.earn){
  case 'tee':return teeShot()&&o.label==='Fairway'?10:0
  case 'topple':return (o.bypassed?.length||0)*5
  case 'close':return o.putts===1||o.holed?10:0
  case 'green':return o.putts||o.holed?5:0
  case 'card':return P.fx.cast*3
  case 'focus':return max(0,P.focus)*3
  default:return 0
 }
}
function clubPower(b){
 return (b.p||0)+(b.per||0)*(P.fx.cast||0)+(b.spare||0)*P.focus+(b.hand||0)*P.hand.length+(b.strokes||0)*P.strokes+(b.random?P.luck||0:0)
}
function clubSpreadChange(b){return (b.s||0)+(b.cast||0)*(P.fx.cast||0)+(b.left||0)*P.focus}
function extraClubHop(){return currentClub().fx.hop||0}

// Numeric ids 24–83 are attached to old bags and undo snapshots. The shop
// filters retired models only after registration to keep those ids intact.
const retiredClubIds=new Set([39,48,50,51,52,57,61,66,69,70,74,75])
const tourGear=[
 {"name":"Thunderstrike","note":"+10% Distance and +1 Topple.","kind":0,"tier":0,"fx":{"gear":true,"p":0.1,"ignore":1},"cell":0},
 {"name":"Pathfinder","note":"+10% Distance and −10% Spread.","kind":0,"tier":0,"fx":{"gear":true,"p":0.1,"s":-0.1},"cell":1},
 {"name":"Sunwood","note":"+5% Distance for each card remaining in your hand when shooting.","kind":0,"tier":0,"fx":{"gear":true,"hand":0.05},"cell":2},
 {"name":"Redwood","note":"+10% Distance and −15% Spread.","kind":0,"tier":0,"fx":{"gear":true,"s":-0.15,"p":0.1},"cell":3},
 {"name":"Skystaff","note":"+2 Hop.","kind":0,"tier":0,"fx":{"gear":true,"hop":2},"cell":4},
 {"name":"Tempest","note":"Wind effects are doubled. Gain +15% Distance.","kind":0,"tier":0,"fx":{"gear":true,"wind":2,"p":0.15},"cell":5},
 {"name":"Griffin","note":"+15% Distance and ignore headwind penalties.","kind":0,"tier":0,"fx":{"gear":true,"p":0.15,"head":1},"cell":6},
 {"name":"Ironwood","note":"+15% Distance.","kind":0,"tier":0,"fx":{"gear":true,"p":0.15},"cell":7},
 {"name":"Dragonbone","note":"+5% Distance for each card played this shot.","kind":0,"tier":1,"fx":{"gear":true,"per":0.05},"cell":8},
 {"name":"Gambler","note":"Randomly gain between 0% and 40% Distance each shot.","kind":0,"tier":1,"fx":{"gear":true,"random":1},"cell":9},
 {"name":"Firestarter","note":"+20% Distance and +1 Topple, but +15% Spread.","kind":0,"tier":1,"fx":{"gear":true,"p":0.2,"ignore":1,"s":0.15},"cell":10},
 {"name":"Emberwood","note":"+25% Distance if you spend all your Focus before shooting.","kind":0,"tier":1,"fx":{"gear":true,"when":"empty","p":0.25},"cell":11},
 {"name":"Blackwood","note":"+20% Distance.","kind":0,"tier":1,"fx":{"gear":true,"p":0.2},"cell":12},
 {"name":"Longshot","note":"+25% Distance, +15% Spread.","kind":0,"tier":1,"fx":{"gear":true,"p":0.25,"s":0.15},"cell":13},
 {"name":"Worldbreaker","note":"+30% Distance, +3 Topple and +20% Spread.","kind":0,"tier":2,"fx":{"gear":true,"p":0.3,"ignore":3,"s":0.2},"cell":14},
 {"name":"Wildwood","note":"+35% Distance, but −1 Focus.","kind":0,"tier":2,"fx":{"gear":true,"p":0.35,"focus":-1},"cell":15},
 {"name":"Excalibur","note":"+20% Distance, −15% Spread and +1 Topple.","kind":0,"tier":2,"fx":{"gear":true,"p":0.2,"s":-0.15,"ignore":1},"cell":16},
 {"name":"Titan","note":"+40% Distance, +30% Spread.","kind":0,"tier":2,"fx":{"gear":true,"p":0.4,"s":0.3},"cell":17},
 {"name":"Wyrmwood","note":"+20% Distance and +2 Hop, but +15% Spread.","kind":0,"tier":3,"fx":{"gear":true,"p":0.2,"hop":2,"s":0.15},"cell":18},
 {"name":"Dreadwood","note":"+50% Distance, but +40% Spread.","kind":0,"tier":3,"fx":{"gear":true,"p":0.5,"s":0.4},"cell":19},
 {"name":"Riverstone","note":"+2 Hop, but −10% Distance.","kind":1,"tier":0,"fx":{"gear":true,"hop":2,"p":-0.1},"cell":0},
 {"name":"Spellweaver","note":"The first card played costs 1 less Focus.","kind":1,"tier":0,"fx":{"gear":true,"first":1},"cell":1},
 {"name":"Runic Edge","note":"The first card costing 2 or more Focus costs 1 less.","kind":1,"tier":0,"fx":{"gear":true,"firstBig":1},"cell":2},
 {"name":"Reclaimer","note":"Gain 1 Scramble when hitting from the rough or sand.","kind":1,"tier":0,"fx":{"gear":true,"when":"bad","echo":1},"cell":3},
 {"name":"Runeforged","note":"Gain 1 additional Focus.","kind":1,"tier":0,"fx":{"gear":true,"focus":1},"cell":4},
 {"name":"Shepherd","note":"−20% Spread when hitting from the fairway.","kind":1,"tier":0,"fx":{"gear":true,"when":"Fairway","s":-0.2},"cell":5},
 {"name":"Wayfarer","note":"Draw 1 additional card and gain +10% Distance.","kind":1,"tier":0,"fx":{"gear":true,"draw":1,"p":0.1},"cell":6},
 {"name":"Runehammer","note":"+1 Topple and gain 1 additional Focus.","kind":1,"tier":0,"fx":{"gear":true,"ignore":1,"focus":1},"cell":7},
 {"name":"Scout","note":"Draw 2 additional cards.","kind":1,"tier":1,"fx":{"gear":true,"draw":2},"cell":8},
 {"name":"Enchanted Steel","note":"−5% Spread for each card played this shot.","kind":1,"tier":1,"fx":{"gear":true,"cast":-0.05},"cell":9},
 {"name":"Blacksmith","note":"+10% Distance and −10% Spread.","kind":1,"tier":1,"fx":{"gear":true,"p":0.1,"s":-0.1},"cell":10},
 {"name":"Silversteel","note":"−15% Spread.","kind":1,"tier":1,"fx":{"gear":true,"s":-0.15},"cell":11},
 {"name":"Coldsteel","note":"−30% Spread, but −15% Distance.","kind":1,"tier":1,"fx":{"gear":true,"s":-0.3,"p":-0.15},"cell":12},
 {"name":"Squire","note":"−10% Spread and draw 1 additional card.","kind":1,"tier":1,"fx":{"gear":true,"s":-0.1,"draw":1},"cell":13},
 {"name":"Hawkeye","note":"−25% Spread, but −10% Distance.","kind":1,"tier":2,"fx":{"gear":true,"s":-0.25,"p":-0.1},"cell":14},
 {"name":"Frostbrand","note":"−20% Spread and reduce roll distance by 50%.","kind":1,"tier":2,"fx":{"gear":true,"s":-0.2,"roll":0.5},"cell":15},
 {"name":"Mithril","note":"+15% Distance and −15% Spread.","kind":1,"tier":2,"fx":{"gear":true,"p":0.15,"s":-0.15},"cell":16},
 {"name":"Archmage","note":"Gain 2 additional Focus and draw 1 additional card.","kind":1,"tier":2,"fx":{"gear":true,"focus":2,"draw":1},"cell":17},
 {"name":"Lucky Forge","note":"Gain 1 Scramble when landing on the green.","kind":1,"tier":3,"fx":{"gear":true,"greenEcho":1},"cell":18},
 {"name":"King's Blade","note":"+20% Distance, −20% Spread and +1 Topple.","kind":1,"tier":3,"fx":{"gear":true,"p":0.2,"s":-0.2,"ignore":1},"cell":19},
 {"name":"Emerald Touch","note":"−35% Spread when hitting from the rough.","kind":2,"tier":0,"fx":{"gear":true,"when":"Rough","s":-0.35},"cell":0},
 {"name":"Hummingbird","note":"+15% Distance and −15% Spread.","kind":2,"tier":0,"fx":{"gear":true,"p":0.15,"s":-0.15},"cell":1},
 {"name":"Moonveil","note":"Draw 2 additional cards, but −10% Distance.","kind":2,"tier":0,"fx":{"gear":true,"draw":2,"p":-0.1},"cell":2},
 {"name":"Silkweaver","note":"The first card played costs 1 less Focus.","kind":2,"tier":0,"fx":{"gear":true,"first":1},"cell":3},
 {"name":"Copperleaf","note":"−15% Spread.","kind":2,"tier":0,"fx":{"gear":true,"s":-0.15},"cell":4},
 {"name":"Cloverwood","note":"Draw 1 additional card and gain −10% Spread.","kind":2,"tier":0,"fx":{"gear":true,"draw":1,"s":-0.1},"cell":5},
 {"name":"Sagewood","note":"Gain 1 additional Focus.","kind":2,"tier":0,"fx":{"gear":true,"focus":1},"cell":6},
 {"name":"Frostpetal","note":"−20% Spread and ignore wind effects.","kind":2,"tier":0,"fx":{"gear":true,"wind":0,"s":-0.2},"cell":7},
 {"name":"Silver Moon","note":"Increase the one-putt radius by 25% for this shot.","kind":2,"tier":1,"fx":{"gear":true,"putt":1.25},"cell":8},
 {"name":"Silverthorn","note":"−20% Spread and +1 Topple.","kind":2,"tier":1,"fx":{"gear":true,"ignore":1,"s":-0.2},"cell":9},
 {"name":"Oracle","note":"Draw 3 additional cards.","kind":2,"tier":1,"fx":{"gear":true,"draw":3},"cell":10},
 {"name":"Spiritwood","note":"Gain 2 Focus, but −15% Distance.","kind":2,"tier":1,"fx":{"gear":true,"focus":2,"p":-0.15},"cell":11},
 {"name":"Silvertouch","note":"−25% Spread.","kind":2,"tier":1,"fx":{"gear":true,"s":-0.25},"cell":12},
 {"name":"Gentle Oak","note":"−20% Spread and reduce roll distance by 50%.","kind":2,"tier":1,"fx":{"gear":true,"s":-0.2,"roll":0.5},"cell":13},
 {"name":"Soft Willow","note":"−30% Spread, but −10% Distance.","kind":2,"tier":2,"fx":{"gear":true,"p":-0.1,"s":-0.3},"cell":14},
 {"name":"Frostleaf","note":"−40% Spread, but −20% Distance.","kind":2,"tier":2,"fx":{"gear":true,"s":-0.4,"p":-0.2},"cell":15},
 {"name":"Divine Willow","note":"−40% Spread and the ball stops immediately upon landing.","kind":2,"tier":2,"fx":{"gear":true,"s":-0.4,"roll":0},"cell":16},
 {"name":"Saint's Touch","note":"−30% Spread and increase the one-putt radius by 30% for this shot.","kind":2,"tier":2,"fx":{"gear":true,"putt":1.3,"s":-0.3},"cell":17},
 {"name":"Enchanter","note":"Double the one-putt radius for this shot.","kind":2,"tier":3,"fx":{"gear":true,"putt":2},"cell":18},
 {"name":"Cottonwood","note":"−50% Spread, but −30% Distance.","kind":2,"tier":3,"fx":{"gear":true,"s":-0.5,"p":-0.3},"cell":19},
 {"name":"Stormcaller","kind":0,"tier":0,"cell":20,"note":"Ignore wind effects and gain +10% Distance.","fx":{"gear":true,"p":0.1,"wind":0}},
 {"name":"Earthshaker","kind":0,"tier":0,"cell":21,"note":"+2 Topple and +1 Hop.","fx":{"gear":true,"ignore":2,"hop":1}},
 {"name":"Silverbranch","kind":0,"tier":0,"cell":22,"note":"−15% Spread and +1 Hop.","fx":{"gear":true,"s":-0.15,"hop":1}},
 {"name":"Windrunner","kind":0,"tier":0,"cell":23,"note":"+15% Distance and −10% Spread when hitting with a tailwind.","fx":{"gear":true,"when":"tail","p":0.15,"s":-0.1}},
 {"name":"Fortune","kind":0,"tier":0,"cell":24,"note":"Gain 1 Scramble on tee shots.","fx":{"gear":true,"when":"tee","echo":1}},
 {"name":"Conqueror","kind":0,"tier":0,"cell":25,"note":"+25% Distance on par-5 holes.","fx":{"gear":true,"when":"five","p":0.25}},
 {"name":"Sentinel","kind":0,"tier":0,"cell":26,"note":"−15% Spread and +1 Topple.","fx":{"gear":true,"s":-0.15,"ignore":1}},
 {"name":"Ironbark","kind":0,"tier":0,"cell":27,"note":"+2 Topple and −10% Spread.","fx":{"gear":true,"ignore":2,"s":-0.1}},
 {"name":"Steady Oak","kind":0,"tier":0,"cell":28,"note":"−20% Spread.","fx":{"gear":true,"s":-0.2}},
 {"name":"Ancient Oak","kind":0,"tier":0,"cell":29,"note":"The first card played costs 1 less Focus.","fx":{"gear":true,"first":1}},
 {"name":"Bramblewood","kind":0,"tier":0,"cell":30,"note":"Ignore rough penalties.","fx":{"gear":true,"rough":1}},
 {"name":"Siegebreaker","kind":0,"tier":0,"cell":31,"note":"+2 Topple.","fx":{"gear":true,"ignore":2}},
 {"name":"Warlord","kind":0,"tier":0,"cell":32,"note":"Gain +1 Topple for every 2 cards played this shot.","fx":{"gear":true,"per2":1}},
 {"name":"Berserker","kind":0,"tier":0,"cell":33,"note":"+10% Distance for every unspent Focus.","fx":{"gear":true,"spare":0.1}},
 {"name":"Wanderer","kind":0,"tier":0,"cell":34,"note":"+20% Distance when hitting from the rough.","fx":{"gear":true,"when":"Rough","p":0.2}},
 {"name":"Reforged","kind":0,"tier":0,"cell":35,"note":"Gain 1 Focus when you Exile a card.","fx":{"gear":true,"exile":1}},
 {"name":"Oathkeeper","kind":0,"tier":0,"cell":36,"note":"−30% Spread if you play no cards.","fx":{"gear":true,"when":"quiet","s":-0.3}},
 {"name":"Golden Oak","kind":0,"tier":0,"cell":37,"note":"Earn 10 Gold when landing on the fairway from the tee.","fx":{"gear":true,"earn":"tee"}},
 {"name":"Trailbreaker","kind":0,"tier":0,"cell":38,"note":"Earn 5 Gold for each obstacle destroyed.","fx":{"gear":true,"earn":"topple"}},
 {"name":"Dwarven Forge","kind":1,"tier":0,"cell":20,"note":"+15% Distance and +1 Topple.","fx":{"gear":true,"p":0.15,"ignore":1}},
 {"name":"Ashen Iron","kind":1,"tier":0,"cell":21,"note":"+1 Hop and +10% Distance.","fx":{"gear":true,"hop":1,"p":0.1}},
 {"name":"Mossblade","kind":1,"tier":0,"cell":22,"note":"−25% Spread when hitting from the rough.","fx":{"gear":true,"when":"Rough","s":-0.25}},
 {"name":"Copperhead","kind":1,"tier":0,"cell":23,"note":"+20% Distance.","fx":{"gear":true,"p":0.2}},
 {"name":"Briarblade","kind":1,"tier":0,"cell":24,"note":"Ignore rough penalties.","fx":{"gear":true,"rough":1}},
 {"name":"Falcon","kind":1,"tier":0,"cell":25,"note":"+10% Distance and ignore headwind penalties.","fx":{"gear":true,"p":0.1,"head":1}},
 {"name":"Wildfire","kind":1,"tier":0,"cell":26,"note":"+5% Distance for each card played this shot.","fx":{"gear":true,"per":0.05}},
 {"name":"Pilgrim","kind":1,"tier":0,"cell":27,"note":"+10% Distance for every previous stroke taken on this hole.","fx":{"gear":true,"strokes":0.1}},
 {"name":"Vanguard","kind":1,"tier":0,"cell":28,"note":"+15% Distance when hitting from the fairway.","fx":{"gear":true,"when":"Fairway","p":0.15}},
 {"name":"Ironclad","kind":1,"tier":0,"cell":29,"note":"+2 Topple.","fx":{"gear":true,"ignore":2}},
 {"name":"Wraith","kind":1,"tier":0,"cell":30,"note":"The ball passes through the first tree it hits.","fx":{"gear":true,"tree":1}},
 {"name":"Thornbreaker","kind":1,"tier":0,"cell":31,"note":"+2 Topple when hitting from the rough.","fx":{"gear":true,"when":"Rough","ignore":2}},
 {"name":"Steelroot","kind":1,"tier":0,"cell":32,"note":"Ignore rough distance penalties.","fx":{"gear":true,"roughCarry":1}},
 {"name":"Sandsteel","kind":1,"tier":0,"cell":33,"note":"Ignore sand penalties.","fx":{"gear":true,"sand":1}},
 {"name":"Phoenix Blade","kind":1,"tier":0,"cell":34,"note":"Gain 1 Scramble when shooting for bogey or worse.","fx":{"gear":true,"when":"bogey","echo":1}},
 {"name":"Goldsmith","kind":1,"tier":0,"cell":35,"note":"Earn 5 Gold when landing on the green.","fx":{"gear":true,"earn":"green"}},
 {"name":"Merchant","kind":1,"tier":0,"cell":36,"note":"Earn 3 Gold for every card played this shot.","fx":{"gear":true,"earn":"card"}},
 {"name":"Crusader","kind":1,"tier":0,"cell":37,"note":"+25% Distance, but +10% Spread.","fx":{"gear":true,"p":0.25,"s":0.1}},
 {"name":"Gladiator","kind":1,"tier":0,"cell":38,"note":"+20% Distance and +2 Topple, but +20% Spread.","fx":{"gear":true,"p":0.2,"ignore":2,"s":0.2}},
 {"name":"Mosswood","kind":2,"tier":0,"cell":20,"note":"Ignore rough penalties and gain −10% Spread.","fx":{"gear":true,"rough":1,"s":-0.1}},
 {"name":"Moonpetal","kind":2,"tier":0,"cell":21,"note":"−5% Spread for every card played this shot.","fx":{"gear":true,"cast":-0.05}},
 {"name":"Serenity","kind":2,"tier":0,"cell":22,"note":"Gain −10% Spread for every unspent Focus.","fx":{"gear":true,"left":-0.1}},
 {"name":"Sandwalker","kind":2,"tier":0,"cell":23,"note":"−50% Spread when hitting from sand.","fx":{"gear":true,"when":"Sand","s":-0.5}},
 {"name":"Lucky Touch","kind":2,"tier":0,"cell":24,"note":"Gain 1 Scramble when landing within one-putt range.","fx":{"gear":true,"greenEcho":2}},
 {"name":"Sandshaper","kind":2,"tier":0,"cell":25,"note":"Ignore sand penalties.","fx":{"gear":true,"sand":1}},
 {"name":"Desert Rose","kind":2,"tier":0,"cell":26,"note":"+20% Distance and −20% Spread when hitting from sand.","fx":{"gear":true,"when":"Sand","p":0.2,"s":-0.2}},
 {"name":"Hearthstone","kind":2,"tier":0,"cell":27,"note":"Gain 1 Scramble when hitting from sand.","fx":{"gear":true,"when":"Sand","echo":1}},
 {"name":"Hermit","kind":2,"tier":0,"cell":28,"note":"−40% Spread if you play no cards.","fx":{"gear":true,"when":"quiet","s":-0.4}},
 {"name":"Thornpicker","kind":2,"tier":0,"cell":29,"note":"+2 Topple when hitting from the rough.","fx":{"gear":true,"when":"Rough","ignore":2}},
 {"name":"Gravedigger","kind":2,"tier":0,"cell":30,"note":"+25% Distance when hitting from sand.","fx":{"gear":true,"when":"Sand","p":0.25}},
 {"name":"Sandstone","kind":2,"tier":0,"cell":31,"note":"Ignore sand distance penalties.","fx":{"gear":true,"sandCarry":1}},
 {"name":"Goldleaf","kind":2,"tier":0,"cell":32,"note":"Earn 10 Gold when landing within one-putt range.","fx":{"gear":true,"earn":"close"}},
 {"name":"Alchemist","kind":2,"tier":0,"cell":33,"note":"Earn 3 Gold for every unspent Focus when shooting.","fx":{"gear":true,"earn":"focus"}},
 {"name":"Dewdrop","kind":2,"tier":0,"cell":34,"note":"Reduce bounce and roll distance by 75%.","fx":{"gear":true,"roll":0.25}},
 {"name":"Fairy Wing","kind":2,"tier":0,"cell":35,"note":"+1 Hop and −25% Spread.","fx":{"gear":true,"hop":1,"s":-0.25}},
 {"name":"Pebble","kind":2,"tier":0,"cell":36,"note":"+1 Hop and −10% Spread.","fx":{"gear":true,"hop":1,"s":-0.1}},
 {"name":"Toadstool","kind":2,"tier":0,"cell":37,"note":"+2 Hop, but +10% Spread.","fx":{"gear":true,"hop":2,"s":0.1}},
 {"name":"Springwater","kind":2,"tier":0,"cell":38,"note":"+2 Hop.","fx":{"gear":true,"hop":2}}
].map(addModel).filter(club=>!retiredClubIds.has(club.id))
const shopRacks=[0,1,2].map(k=>tourGear.filter(a=>a.kind===k))

const clubFrames=[[[18,8,188,345],[231,7,185,346],[443,7,185,346],[657,7,186,346],[871,7,189,346],[18,358,187,344],[230,357,187,345],[442,359,187,344],[654,357,189,346],[871,357,189,346],[15,706,190,346],[229,706,188,346],[442,706,187,346],[655,706,188,346],[870,706,190,346],[15,1056,190,344],[231,1056,186,344],[442,1056,188,344],[655,1056,188,345],[870,1055,190,345],[15,5,191,350],[225,5,192,350],[437,5,191,351],[648,5,192,350],[862,5,192,352],[15,356,192,350],[225,355,192,351],[437,356,191,350],[652,356,188,350],[861,356,194,350],[14,704,192,351],[225,704,193,351],[436,704,192,352],[649,704,191,352],[862,704,193,351],[14,1055,192,345],[225,1055,192,345],[437,1055,191,345],[651,1055,189,345]],[[15,9,206,344],[233,9,206,344],[452,9,207,344],[671,9,208,345],[892,9,208,344],[14,356,206,345],[232,356,206,345],[451,356,205,345],[668,356,208,345],[891,356,206,345],[12,706,208,344],[231,705,205,345],[450,706,206,344],[670,706,206,344],[891,706,204,344],[12,1053,207,344],[229,1053,208,343],[449,1053,207,343],[667,1053,209,344],[887,1053,211,343],[15,6,207,349],[232,6,208,349],[447,6,211,349],[666,6,210,349],[887,6,211,349],[14,355,208,348],[230,355,210,348],[445,355,212,348],[665,355,211,348],[887,355,211,347],[13,704,209,347],[230,704,209,347],[445,704,212,348],[665,704,211,348],[886,704,212,347],[13,1051,210,346],[226,1051,213,347],[444,1051,214,347],[664,1050,212,348]],[[18,6,207,350],[235,5,205,351],[452,5,206,351],[666,5,207,351],[881,5,211,351],[18,358,207,348],[235,357,204,349],[451,358,208,349],[665,358,208,349],[881,358,209,349],[18,709,207,340],[235,709,203,340],[451,709,208,340],[666,709,208,340],[881,708,210,341],[18,1055,205,340],[235,1055,202,340],[452,1055,204,340],[664,1055,209,340],[881,1055,211,340],[15,3,208,354],[230,3,207,354],[447,3,208,354],[659,4,208,353],[873,3,209,354],[15,355,208,353],[230,355,207,353],[446,355,208,353],[659,355,208,353],[873,354,209,354],[16,706,207,346],[228,705,209,347],[446,705,208,347],[660,705,207,347],[873,705,210,347],[16,1052,207,344],[228,1053,208,343],[446,1051,208,345],[660,1052,207,344]]]
