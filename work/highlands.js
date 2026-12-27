// OSU artwork survey. Axes go from the flag down the fairway. Each
// cross section is height, center and half-width in reference pixels.
const scarletSurvey=[
 ['Laurel Bend',4,426,[356,2056],[286,215],[720,2160],[[300,275,69],[450,303,84],[634,347,85],[829,394,93],[1010,402,104],[1190,363,114],[1355,353,92],[1457,358,37]],[[392,214,30,43,-.2]],1,'Favor the left half on the approach.'],
 ['Buttercup',4,354,[412,1690],[296,291],[823,1920],[[382,319,70],[503,375,94],[645,395,110],[780,422,79],[895,432,47]],[[180,414,56,39,.72]],-1,'Keep right of the tall pine as you cut the corner.'],
 ['Twin Lanterns',4,451,[362,2066],[286,215],[724,2160],[[298,280,62],[430,277,65],[601,332,81],[810,395,97],[1050,413,105],[1202,371,112],[1400,364,93],[1477,358,45]],[[394,206,32,45,.2],[187,333,25,39,.21]],1,'Aim to the right of the hollow between the lanterns.'],
 ['The Bell',3,182,[412,1812],[420,273],[820,1960],[[365,428,86],[472,432,84],[573,422,47]],[[247,476,46,83,-.25]],-1,'Lay up on the islands of cut grass. Water curls behind the pin.'],
 ['Watchtower',5,549,[360,2054],[356,213],[716,2160],[[314,360,58],[597,357,71],[850,366,74],[1185,352,85],[1509,349,79],[1646,356,53]],[[248,826,41,26,-.36]],-1,'Stay left of the crescent, then watch for the bunker on the approach.'],
 ['Floodgate',3,255,[569,1311],[580,106],[1130,1410],[[173,566,56],[339,568,62],[575,546,62],[684,543,40]],[[460,133,33,26,-.2],[692,148,25,47,.35]],-1,'Carry the lake to the near apron, or fly the diagonal bunker.'],
 ['West Wind',5,564,[330,2015],[332,214],[706,2160],[[296,340,58],[485,303,77],[650,256,76],[890,307,97],[1144,354,116],[1403,343,111],[1610,330,80],[1687,328,40]],[[221,207,29,41,.3],[440,228,32,39,-.45]],1,'Play left of center for a clear second shot.'],
 ['The Switchback',4,438,[365,2055],[361,213],[720,2160],[[295,351,62],[436,291,69],[626,282,80],[813,338,91],[1032,362,110],[1280,355,110],[1440,352,96],[1499,351,53]],[[269,143,27,37,.76],[473,274,27,48,.4],[444,802,31,23,.49],[484,874,29,35,-.6]],-1,'Turn left before the paired sand traps.'],
 ['Old North',5,581,[360,2033],[285,209],[718,2160],[[303,261,59],[453,288,81],[700,341,83],[930,368,100],[1252,359,88],[1514,347,92],[1674,361,54]],[[387,216,32,47,-.41],[501,1029,36,26,.7],[484,1087,39,22,.45]],1,'Keep right of the rift and land short of the twin bunkers.'],
 ['The Gauntlet',3,191,[357,2047],[332,247],[710,2160],[[355,318,70],[509,336,71],[599,327,71],[649,374,28]],[[192,131,38,24,-.86],[161,341,52,37,.62],[512,346,35,51,.42]],1,'Carry the chasm to the far bank. Favor the right shoulder of the green.'],
 ['Hazel Hook',4,462,[354,2043],[293,208],[715,2160],[[287,301,68],[508,344,77],[801,357,73],[1060,431,78],[1256,463,76],[1412,442,91],[1552,383,81],[1625,357,47]],[[395,214,29,43,-.22],[181,215,26,34,.4],[178,291,26,34,.54],[208,416,22,41,-.19]],1,'Follow the rightward bend and attack from the middle.'],
 ['Wren Hollow',3,167,[369,2049],[305,223],[720,2160],[[320,314,73],[456,320,76],[586,320,77],[653,331,51]],[[505,201,44,56,-.45],[129,327,37,57,.16]],-1,'Clear the chasm and use the wide apron below the green.'],
 ['Sundial',4,408,[361,2063],[368,207],[718,2160],[[280,344,65],[497,352,82],[721,360,89],[933,352,97],[1177,359,104],[1278,361,91],[1334,362,49]],[[232,641,32,45,.55]],1,'Lay up on the triangular island or carry the entire split.'],
 ['The Spire',5,598,[363,2065],[344,196],[710,2160],[[312,353,64],[603,364,72],[807,359,73],[1055,358,91],[1374,363,72],[1654,349,84],[1787,357,47]],[[242,247,35,32,-.8],[427,205,27,26,-.45],[420,263,23,21,.3]],-1,'Favor the left on the drive, then approach from the right.'],
 ['Red Kite',4,453,[373,2068],[476,154],[720,2160],[[245,459,66],[419,427,66],[682,311,79],[876,254,80],[1055,301,99],[1300,355,101],[1458,352,80],[1526,346,45]],[],1,'Aim for the island at the bend or lay up on the near bank.'],
 ['Silver Run',3,198,[603,1207],[595,371],[1146,1405],[[439,560,73],[563,548,80],[644,573,65],[673,610,22]],[[496,311,31,44,.68],[643,254,56,29,.24]],1,'The creek waits behind the sand. Take enough club to reach the apron.'],
 ['The Narrows',4,476,[373,2063],[290,210],[720,2160],[[274,268,68],[411,281,74],[659,358,86],[911,405,85],[1139,365,99],[1322,326,92],[1513,348,83],[1557,363,45]],[[392,210,31,42,-.53],[389,329,23,39,-.16]],-1,'Open the angle from the right side of the fairway.'],
 ['Scarlet Pass',5,592,[448,2046],[555,190],[736,2160],[[262,546,58],[443,478,70],[684,372,87],[872,258,108],[1073,187,103],[1253,209,94],[1452,312,117],[1575,369,91],[1628,383,50]],[[463,204,25,37,.31],[648,217,23,38,.3]],1,'Work around the long left bend. Leave room for a final shot to the right.']
]
// Leave one side of each landing area open. These six fairways had
// the lowest starter scores relative to par before the extra hazards.
const highlandGuards={
 2:[['ridgePine',330,628,62,34],['stone',459,528,20,5]],
 5:[['ridgePine',306,1211,39,27],['stone',401,681,25,7]],
 7:[['stone',394,1136,34,8],['broad',207,609,39,24]],
 9:[['ridgePine',403,1186,42,27],['stone',290,593,24,6]],
 14:[['broad',312,1217,40,23],['ridgePine',397,653,36,28]],
 18:[['stone',244,1152,32,7],['broad',384,592,43,25]]
}
function highlandLayout([name,par,distance,tee,pin,size,sections,bunkers,side,hint],i){
 const [w,h]=size,[px,py]=pin,[tx,ty]=tee
 const unit=distance/hypot(tx-px,ty-py)
 const line=pts=>pts.map(p=>p.map(round).join(',')).join(' ')
 const random=rng(7306+251*i),r=(a,b)=>a+(b-a)*random()
 const axis=[[py,px,43],...sections],path=axis.slice(1).map(([y,x,b])=>[x-b,y])
 const last=sections.at(-1)
 path.push([last[1],last[0]+25],...axis.slice(1).reverse().map(([y,x,b])=>[x+b,y]),[px+38,py],[px-38,py])
 const contour=(x,y,a,b,tilt,seed,n)=>{
  return line(Array.from({length:n},(_,k)=>{
   const t=k*TAU/n,m=1+.114*sin(3*t+seed)+.078*cos(4*t+seed*.7)+.045*sin(5*t-seed)
   const u=a*m*cos(t),v=b*m*sin(t)
   return [x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt)]
  }))
 }
 const rx=clamp((19+2.2*sin(i*1.9))/unit,64,i===15?68:i===5?88:153)
 const green=contour(px,py+min(19,rx*.11),rx,rx*(.8+.14*sin(i+2)),r(-.53,.55),i*1.67,20)
 const traps=bunkers.map(([x,y,a,b,t],j)=>contour(x,y,a,b,t,2*i+j,13))
 const fields=[line(path)],bridges=[],lakes=[]
 if(i===3){
  // Leave a slim collar between the horseshoe and the green. The two
  // staggered landing areas are about 85 and 120 yards from the tee.
  lakes.push('160,330 112,229 137,92 231,28 369,19 506,-20 629,19 724,122 703,252 755,373 702,487 598,506 567,457 595,386 615,298 575,217 531,153 456,136 366,180 265,219 236,298 214,355')
  fields.push('342,719 384,672 461,661 519,692 577,768 570,844 499,909 410,923 347,884 361,816',
    '278,1113 314,1058 399,1047 470,1002 531,1054 524,1142 464,1194 417,1260 331,1252 273,1201')
 }
 if(i===5){
  lakes.push('10,817 56,697 170,649 294,552 399,577 468,688 552,737 624,671 688,545 839,488 1002,503 1097,630 1089,811 1029,1008 921,1130 767,1214 654,1252 545,1212 445,1167 333,1120 208,1091 64,1031 28,931')
  traps.push('504,406 509,389 538,378 558,352 575,349 595,317 612,323 608,355 589,370 568,375 549,400 525,404 513,421')
  bridges.push([272,842,72,614,0])
 }
 const streams=i===15?['133,245,24 161,352,27 239,378,25 366,280,25 471,208,21 593,166,20 749,94,21 840,179,22 925,226,23 1024,230,20']:[]
 const pads=[[tx,ty-21,74,98]]
 if(i===6)pads.push([259,1857,35,50,-22])
 if(i===15)pads.push([461,1110,69,76,18])
 if(i===16)pads.push([301,2042,42,48])
 if(i===17)pads.push([367,1991,43,61])
 // The causeway follows the west bank, straight through both abutments.
 const rw=max(57,ceil(9.2/unit))
 const road=Array.from({length:13},(_,k)=>{
  let y=(k-1)*h/10
  let x=side<0?47: w-33
  x+=side*35*sin(k*.76+i*.82)+side*(rw-60)*.4
  if(i===5)x=[142,149,181,245,272,272,272,272,272,272,380,440,490][k]
  if(i===15)x=[1134,1144,1149,1149,1110,1013,967,982,949,885,923,1035,1074][k]
  if(i===17)x=[775,797,792,745,693,617,535,460,530,585,619,672,666][k]
  if(i===11)x-=56
  if(k===0)y=-390
  if(k===12)y=h+390
  return [x,y]
 })
 const banks=Array.from({length:13},(_,j)=>{
  const y=(j+.1)*(h-40)/12,section=axis.concat([[ty,tx]]).reduce((a,b)=>abs(a[0]-y)<abs(b[0]-y)?a:b)
  const u=section[1],pad=i===5||i===15?360:232
  return [y,min(u-pad+r(-20,20),road[j][0]-34),max(u+pad+r(-23,23),road[j][0]+34)]
 })
 const lane=sections.slice(1,-1).reverse().filter((_,k)=>k%2===0).map(([y,x])=>[x,y])
 const lines=i===3?[['Short grass','Stop on the near patch for a short approach.',[411,1121]],['Attack the flag','Carry to the front half. Long shots find water.']]:
  i===5?[['Near apron','Clear the lake and stop short of the diagonal sand.',[546,559]],['Far apron','Carry the diagonal and stay below the pin.',[568,261]]]:
  i===12?[['Far shoulder','Carry the opening to the right half of the fairway.',[416,900]],['Left bank','A shorter drive can reach the rough to the left of the far lip.',[215,1032]]]:
  [['Fairway line',hint,...lane],['Flag line','Take the direct line to the flag.']]
 // Outline, center, width, height, rotation and optional reflection.
 // Leave a shoulder of rough along both walls of the valley.
 // The breaks have distinct landing lines. Keep the long cart trails intact.
 const faults={
  'Twin Lanterns':[['caldera',221,1114,290,327,8]],
  'Watchtower':[['crescent',496,1059,336,396,9,-1]],
  'Old North':[['slope',177,1221,308,388,-6]],
  'Sundial':[['shield',348,1196,570,747,-3]],
  'The Spire':[['switch',511,1171,340,400,-4],['narrows',222,500,230,331,10]],
  'Red Kite':[['saddle',265,1004,490,458,7]]
 }
 if(name==='Sundial'){
  lines[0]=['Island','Carry to the middle of the island.',[352,1184]]
  lines[1]=['Far shoulder','Clear the far lip with a long drive.',[369,778]]
 }
 if(name==='The Spire')lines[0][3]=[321,1024]
 if(name==='Red Kite'){
  lines[0]=['Near bank','Lay up on the near fairway.',[352,1340],[311,682]]
  lines[1]=['Island','Take the long diagonal to the middle of the island.',[265,1004],[311,682]]
 }
 const ravine=i===9?[
  ['bowl',410,1172,760,908,2,-1],
  ['split',136,681,255,96,-19,-1],
  ['fork',151,1686,235,199,14],
  ['rift',515,1722,224,154,1]
 ]:i===11?[
  ['cleft',249,1130,880,1050,-3,-1],
  ['fork',556,683,191,134,-13,-1],
  ['rift',550,1648,285,182,9],
  ['split',186,1743,296,98,21]
 ]:faults[name]||null
 return {name,par,distance,tee,pin,size,pads,green,traps,fields,lakes,streams,bridges,lines,outpost:i<9,ravine,ravineBridge:i===9||i===11,

  paths:[line(road.slice(2,-2))],cart:[rw,line(road)],edges:line(banks),guard:highlandGuards[i+1]||[],osu:true,
  emblem:['broad','ridgePine','fig','broad','ridgePine'][i%5],hint,rule:name}
}
const openTees=new Set([4,5,8,10,11,12,13,15,16,17,18])
// Keep edge woods, clear the full sightline to the first strip of cut grass,
// and check the width of the crown so no low branches reach back into it.
function crossesTeeLane(p){
 if(!map.osu||p.kind==='s'||!openTees.has(holeLabel()))return false
 const [tx,ty]=map.tee
 const [fx,fy]=map.fields[0].reduce((a,b)=>b[1]>a[1]?b:a)
 const reach=.58*p.w
 if(p.y+reach<fy-16||p.y-reach>ty)return false
 const u=clamp((ty-p.y)/(ty-fy),0,1)
 const mid=tx+(fx-tx)*u
 const half=max(156,26/map.scale)+27*u
 return abs(p.x-mid)<half+reach
}
function highlandGrove(){
 const [w,h]=map.size,random=rng(map.seed*4829),plants=[]
 const pick=(a,b)=>a+random()*(b-a)
 // Group trees along the bends, leaving the apron, tees and trail clear.
 for(let k=0;k<360;k++){
  const shrub=k>185,x=pick(-105,w+105),y=pick(28,h-10),width=shrub?pick(30,65):pick(78,152)
  const q=map.point([x,y]),d=width*map.scale*(shrub?.37:.6)
  if(outside(q.x,q.y)||touchesTrack(x,y,width*.55,width*.7))continue
  if(plants.some(p=>hypot(p.x-x,p.y-y)<(p.w+width)*(shrub?.51:.43)))continue
  if([0,.5,1].some(scale=>Array.from({length:12},(_,j)=>j*TAU/12).some(a=>
    // Reserve the original growing sites before overlaying the bridge.
    baseGround(q.x+scale*d*cos(a+map.yaw),q.y+scale*d*sin(a+map.yaw))!==0)))continue
  plants.push({x,y,w:width,v:k%7,kind:shrub?'s':random()>.48?'o':'f'})
 }
 return plants
}
function highlandRelief(m,i){
 const [w,h]=m.size,side=i%2===0?-1:1,random=rng(43259+i*451)
 const ridge=(s,n)=>[['slate','moss','ice','table'][n%4],...Array.from({length:7},(_,k)=>{
  const y=h*(k-.72+random()*.36)/4.8,x=(s<0?0:w)+s*(73+random()*365)
  return [x,y,k===0||k===6?0:75+random()*178+68*cos(n+k*3)]
 })]
 return i%3===0?[ridge(side,i),ridge(-side,i+1)]:[ridge(side,i)]
}

