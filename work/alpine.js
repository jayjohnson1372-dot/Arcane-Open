// Winter practice. The drawings, club targets and the one-yard lie grid all
// use the same survey. Points give east offset and carry from the tee in yards.
// The third value of a fairway cross section is its half-width.
function winterHole(d,i){
 const {name,par,yd,hint,side,grass,aim,alt}=d
 const height=par===3?1590:2170,ty=height-173,py=d.back?382:190,k=(ty-py)/yd
 const reach=d.road??(par===3?59:par===4?99:124)
 const width=round(max(826,2*(reach+11)*k)),mx=round(width/2)
 const xy=([x,y])=>[round(mx+x*k),round(ty-y*k)]
 const line=a=>a.map(q=>q.join(',')).join(' ')
 const loop=a=>line(a.map(xy))
 const island=([x,y,a,b,rot=0],j)=>{
  const t=rot*PI/180,phase=i*5.8+2.47*j
  return loop(Array.from({length:22},(_,n)=>{
   const v=TAU*n/22
   const r=1+.089*sin(v*3+phase)+.055*cos(v*5+phase*.6)+.035*sin(2*v)
   const u=a*cos(v)*r,w=b*sin(v)*r
   return [x+u*cos(t)-w*sin(t),y+w*cos(t)+u*sin(t)]
  }))
 }
 const ribbon=a=>{
  const [x,y,w]=a[0],[u,v,r]=a.at(-1)
  return loop([[x,y-w*.38],...a.map(([x,y,w])=>[x-w,y]),[u,v+r*.39],...a.slice().reverse().map(([x,y,w])=>[x+w,y])])
 }
 const green=island([0,yd-1,...d.green],1)
 const fields=grass.map(ribbon)
 const traps=(d.sand||[]).map((p,n)=>island(p,3+n))
 const lakes=(d.pools||[]).map((p,n)=>island(p,12+n)).concat((d.water||[]).map(loop))
 const streams=(d.creeks||[]).map(a=>line(a.map(([x,y,r])=>[...xy([x,y]),round(r*k)])))
 const ravine=d.voids?.map(([shape,x,y,w,h,rotation,mirror=1])=>[shape,...xy([x,y]),round(k*w),round(k*h),rotation,mirror])||null
 const guard=(d.trees||[]).map(([x,y,w,h,kind='ridgePine'])=>[kind,...xy([x,y+.63*w]),round(w*k/2.21),h])
 const pads=[[mx,ty-11,72,92]]
 const road=[],banks=[]
 for(let j=-2;j<=14;j++){
  const f=j/12,y=yd*(1-f)
  const x=side*(reach+(sin(6*f+i*3.4)+.47*cos(12*f-i))*(par==3?5:9))
  const [u,v]=xy([x,y])
  road.push([u,j===-2?-410:j===14?height+410:v])
  if(j<0||j>12)continue
  const w=(.69+.24*sin(f*PI)+.10*cos(i+f*10))*reach*k
  banks.push([v,round(min(u-24,mx-w)),round(max(u+24,mx+w))])
 }
 if(d.back)banks.unshift([round(py-d.back*k),round(mx-reach*k*.68),round(mx+reach*k*.68)])
 const lane=(name,tip,pts)=>[name,tip,...pts.map(xy)]
 return {name,par,distance:yd,tee:[mx,ty],pin:[mx,py],size:[width,height],pads,
  green,fields,traps,lakes,streams,bridges:[],guard,ravine,paths:[line(road.slice(2,-2))],
  edges:line(banks),cart:[par===3?44:48,line(road)],osu:true,winter:true,
  winterSite:d.site,emblem:['ridgePine','tower','broad'][i%3],rule:name,hint,
  lines:[lane(aim.length?'Fairway line':'Flag line',hint,aim),lane(alt[0],alt[1],alt.slice(2))]}
}
const winterSurvey=[
 {name:'First Tracks',par:4,yd:388,side:1,green:[18,14,-28],
  grass:[[[-8,107,13],[-18,139,25],[-28,192,29],[-32,239,22],[-22,284,20],[-5,322,26],[3,370,13]]],
  pools:[[28,205,33,49,-17]],sand:[[-51,245,11,19,23],[20,364,10,19,36],[-16,400,11,6,-15]],trees:[[-2,268,22,18]],
  hint:'Use the left bend. A straight drive can run off the bank of the tarn.',aim:[[-29,206],[-7,317]],alt:['Long carry','Fly the pond to the far elbow.',[-24,275]],site:[-78,303,4]},
 {name:'Bell Hollow',par:3,yd:186,side:-1,road:66,green:[16,13,24],
  grass:[[[12,62,9],[21,88,15],[16,105,12]],[[4,156,13],[2,179,12]]],
  water:[[[-48,117],[-31,105],[-14,115],[9,127],[32,114],[52,123],[40,151],[11,145],[-14,151],[-39,145]]],
  sand:[[18,176,6,13,15],[-14,199,9,5,-34]],trees:[[-28,156,11,16]],
  hint:'Carry the brook and land short of the pin. Leave room for the ball to roll.',aim:[],alt:['Right shelf','Stop on the near patch, then pitch across.',[21,93]],site:[43,181,5]},
 {name:'Wolf Run',par:5,yd:531,side:1,green:[17,15,-36],
  grass:[[[13,106,14],[28,163,25],[47,214,32],[45,256,21],[9,322,24],[-34,382,29],[-42,423,21],[-28,471,17],[-4,516,14]], [[-36,223,11],[-31,250,16],[-24,271,9]]],
  voids:[['slope',-6,196,68,98,7]],sand:[[33,281,22,10,26],[-64,399,10,14,12],[12,503,10,21,40]],pools:[[17,425,36,52,30]],
  trees:[[2,273,20,20],[9,301,16,22],[-16,453,17,19]],
  hint:'Bend right then cross left. The high patch across the ravine shortens the second shot.',aim:[[49,208],[-31,388]],alt:['Wolf trail','Carry left of the split to the small shelf.',[-32,252],[-42,411]],site:[-91,333,4]},
 {name:'Rimegate',par:4,yd:418,side:-1,green:[15,17,19],
  grass:[[[1,106,15],[4,146,26],[-5,175,16]],[[-12,234,18],[-21,271,31],[-23,320,20],[0,368,24],[5,404,9]]],
  creeks:[[[-78,185,5],[-49,190,7],[-22,200,9],[2,217,8],[32,202,7],[68,214,5]]],
  sand:[[14,163,18,7,14],[-44,298,13,13,25],[18,418,7,14,3],[-20,399,9,16,25]],trees:[[17,337,19,21]],
  hint:'Carry the left end of the diagonal stream, or stop short and play a longer approach.',aim:[[-18,249],[0,361]],alt:['Below the ford','Leave the drive short of the stream.',[-6,152],[-19,312]],site:[56,263,5]},
 {name:'Snowshoe',par:4,yd:356,side:1,green:[16,13,-27],
  grass:[[[-7,86,15],[-38,131,26],[-48,181,22],[-31,251,21],[-3,300,18],[0,341,13]],[[34,131,11],[37,172,15],[31,206,18],[22,242,14],[14,273,11]]],
  pools:[[-5,188,23,65,8]],sand:[[-57,229,8,13,-25],[35,213,8,17,-18],[-18,349,6,13,13],[7,372,17,6,2]],trees:[[7,276,17,23]],
  hint:'The wide left path leaves a clear approach. The narrow right side saves distance.',aim:[[-43,196],[-14,280]],alt:['East fork','Thread the shelf past the lake.',[26,227]],site:[-76,284,4]},
 {name:'Blue Ledge',par:3,yd:204,side:1,road:73,green:[18,12,-8],
  grass:[[[-12,68,14],[-25,98,19],[-24,129,13]], [[-10,167,11],[-4,182,18],[1,201,10]]],
  voids:[['crescent',23,117,71,88,19]],sand:[[-16,187,10,6,37],[20,207,6,14,-10]],trees:[[-39,157,12,15]],
  hint:'The green is wide and shallow. Carry the last prong of rock or stay on the left shelf.',aim:[],alt:['Left shelf','A stock wedge from the left can clear the last spur.',[-24,116]],site:[-49,196,5]},
 {name:'Silverpine',par:5,yd:567,side:-1,green:[17,14,36],
  grass:[[[-16,101,12],[-22,142,26],[-33,199,28],[-36,236,28],[-18,285,16]],[[22,326,18],[48,369,26],[40,411,27],[12,458,22],[-10,493,26],[-9,535,18],[0,555,10]]],
  water:[[[-82,281],[-44,301],[-13,311],[23,271],[67,275],[90,289],[52,306],[19,313],[-9,352],[-57,342],[-80,318]]],
  sand:[[-11,242,12,21,-41],[35,411,20,9,32],[-26,538,9,16,28],[18,559,6,13,5]],trees:[[-69,259,27,23],[0,390,30,30],[-20,411,23,22]],
  hint:'Land on the left. Cross the inlet toward the right shoulder before turning for home.',aim:[[-38,214],[53,381],[-5,478]],alt:['Long first leg','Aim for the point just before the inlet.',[-22,269],[24,440]],site:[87,210,4]},
 {name:'Lantern Isle',par:4,yd:401,side:1,green:[15,16,31],
  grass:[[[4,83,12],[9,119,24],[19,143,17]],[[17,275,23],[11,317,26],[0,372,15],[1,392,11]]],
  voids:[['saddle',-3,204,145,120,-9]],sand:[[-20,306,12,16,-33],[23,376,14,10,31],[-11,416,10,7,7]],
  hint:'Aim down the length of the slanted island. A longer drive can clear both banks.',aim:[[-3,203],[12,317]],alt:['Across the gap','A long drive can carry to the far fairway.',[14,289]],site:[-76,324,5]},
 {name:'Hearthside',par:4,yd:449,side:-1,green:[17,14,8],
  grass:[[[5,101,15],[21,165,28],[27,218,25],[28,253,24],[11,282,14]],[[-11,319,16],[-23,362,27],[-14,403,24],[1,440,10]]],
  pools:[[-38,179,34,47,-24],[25,393,21,34,12]],sand:[[32,264,21,9,31],[-36,372,9,23,-30],[-19,438,8,12,6]],
  creeks:[[[-58,277,4],[-30,282,5],[-1,300,7],[36,287,6],[68,302,4]]],trees:[[-12,245,20,21],[5,340,15,16]],
  hint:'Keep the tee shot right. The narrow entrance to the green opens from the left.',aim:[[27,204],[-19,365]],alt:['Front porch','Lay up below the creek for a third shot.',[12,182],[13,277],[-19,375]],site:[57,443,4]},

 {name:'White Hart',par:4,yd:411,side:-1,green:[16,15,-16],
  grass:[[[2,107,18],[-19,153,25],[-35,200,28],[-46,238,23],[-47,274,24],[-34,322,18],[-13,371,21],[-2,403,12]]],
  voids:[['caldera',20,250,88,93,12]],sand:[[-52,196,10,17,9],[-30,338,19,7,18],[17,398,7,13,-32]],trees:[[11,175,21,17],[-9,320,23,24]],
  hint:'Take the elbow on the left. The inner corner drops straight into the caldera.',aim:[[-36,217],[-39,316]],alt:['Carry the hart','Fly the inside corner and land beyond the rim.',[-21,302]],site:[57,343,4]},
 {name:'Mirror Tarn',par:3,yd:172,side:-1,road:69,green:[14.5,14,-20],
  grass:[[[3,51,10],[16,75,18],[20,91,11]],[[5,141,11],[5,151,14],[0,165,11]]],
  water:[[[-44,85],[-20,82],[3,106],[32,103],[49,119],[41,158],[25,145],[11,134],[-10,143],[-17,164],[-30,183],[-49,166],[-43,130]]],
  sand:[[18,172,6,12,12],[-6,188,9,5,-5]],
  hint:'A left miss finds the tarn. Use the tongue of grass just right of the pin.',aim:[],alt:['Two wedges','Aim at the short right ledge and pitch over the water.',[19,84]],site:[47,177,5]},
 {name:'Icefall',par:5,yd:586,side:1,green:[16,15,19],
  grass:[[[-4,101,14],[6,161,23],[0,228,26],[-18,269,23],[-10,304,15]],[[11,353,13],[27,381,25],[29,416,26],[13,452,18]], [[-34,436,11],[-44,464,21],[-32,508,22],[-9,553,21],[-3,572,13]]],
  creeks:[[[-98,338,7],[-67,312,10],[-21,337,9],[9,320,9],[48,333,6],[88,313,8]]],
  voids:[['switch',57,501,84,112,22]],sand:[[18,245,13,21,40],[-23,304,19,9,-18],[22,403,12,8,6],[10,568,10,6,14],[-17,579,8,12,-17]],trees:[[-23,387,25,22],[-16,478,18,18]],
  hint:'Judge the carry across the creek. The left ledge gives the safest view of the flag.',aim:[[-9,213],[33,387],[-41,475]],alt:['Across early','Press on from the far tip of the first fairway.',[-17,272],[-42,457]],site:[-93,211,5]},
 {name:'The Spindle',par:4,yd:334,side:1,green:[13,13,31],
  grass:[[[4,73,11],[18,117,21],[28,151,23],[16,186,20],[9,215,15]], [[-25,244,8],[-31,261,12],[-18,282,11],[-4,310,17],[-2,324,12]]],
  pools:[[-31,163,27,49,-11],[-7,257,10,23,-21]],sand:[[23,206,18,8,30],[-43,280,8,13,27],[-23,301,9,12,-5],[18,338,5,14,17]],trees:[[2,230,21,28],[15,266,18,19],[11,249,15,17]],
  hint:'Play short to the right for height over the pines or try the narrow patch behind them.',aim:[[26,150],[-27,260]],alt:['Over the pines','Cut left to land on the small second fairway.',[-29,267]],site:[-66,253,4]},
 {name:'Crown Rift',par:4,yd:428,side:-1,green:[16,14,-37],
  grass:[[[0,74,14],[7,104,21],[8,134,10]], [[-2,307,18],[-6,339,23],[13,379,16],[0,417,10]],[[65,152,9],[75,209,17],[65,260,11]]],
  voids:[['shield',-12,217,139,157,9]],sand:[[-15,334,11,10,-10],[27,393,7,14,-30],[-14,414,8,10,21]],
  hint:'The island widens toward its far edge. The slim right fairway avoids the chasm.',aim:[[-15,223],[4,361]],alt:['The ridge','Aim right of the chasm for an angled second shot.',[75,203],[-1,342]],site:[-67,356,5]},
 {name:'Duskwater',par:4,yd:465,side:1,road:109,green:[18,13,37],
  grass:[[[-9,111,16],[-36,162,29],[-47,217,23],[-29,254,23],[-6,291,15]],[[32,304,12],[49,332,24],[41,374,21],[12,423,21],[0,453,12]]],
  water:[[[17,143],[53,137],[71,164],[60,206],[74,240],[41,279],[23,269],[8,237],[-12,212],[5,187]]],
  sand:[[-48,251,14,8,16],[8,307,12,17,4],[54,390,14,7,33],[-17,450,7,12,22]],
  trees:[[-23,331,22,21],[1,355,22,24],[-3,378,21,19]],
  hint:'Aim left of the dark water. The next landing opens beyond the pines on the right.',aim:[[-45,208],[44,357]],alt:['Elbow','Reach the upper bend and play across the trees.',[-23,265],[25,403]],site:[-78,370,4]},
 {name:'Fell Star',back:59,par:3,yd:212,side:1,road:85,green:[16.5,14,8],
  grass:[[[9,61,12],[16,93,19],[9,122,18],[1,134,10]]],
  voids:[['isle',1,200,119,122,-4]],sand:[[-16,117,7,11,20],[31,103,5,14,-37]],
  hint:'Aim for the island’s near shoulder. One Hop adds 25 yards toward the pin.',aim:[],alt:['Short grass','Leave a wedge from the center of the landing area.',[12,108]],site:[-54,124,5]},
 {name:'The Narwhal',par:5,yd:606,side:-1,road:133,green:[17,15,-18],
  grass:[[[6,108,13],[23,152,25],[43,194,29],[20,255,28],[3,291,18],[-25,345,25],[-50,382,26],[-48,423,22]],[[19,338,12],[45,369,19],[49,422,22],[40,470,19],[29,520,23],[11,562,17],[-2,594,12]]],
  pools:[[-36,203,40,61,-5],[-1,411,22,48,-8]],voids:[['fork',-57,511,102,102,26]],
  sand:[[50,247,17,9,34],[-53,358,18,9,8],[57,454,13,15,-14],[47,530,11,13,0],[-17,580,12,10,24],[14,615,7,10,17]],
  trees:[[-10,308,22,18],[8,323,23,20],[16,486,17,19]],
  hint:'The left fork gives more room. The far right line sets up the last shot without the gorge.',aim:[[38,200],[-47,391],[29,514]],alt:['East fork','Carry the right edge of the high pond.',[23,236],[48,421]],site:[91,320,4]},
 {name:'Starfall Gate',par:4,yd:442,side:1,road:106,green:[16,14,15],
  grass:[[[-5,91,11],[-24,138,25],[-38,188,24],[-34,223,24],[-19,265,15]],[[13,292,11],[33,319,25],[28,355,21],[12,370,13]], [[2,414,14],[0,435,12]]],
  voids:[['narrows',24,200,71,101,17]],sand:[[-52,236,10,17,14],[31,339,13,6,-21],[17,445,8,13,13],[-11,459,11,5,-12]],
  water:[[[-69,402],[-32,375],[-13,385],[9,376],[44,390],[63,415],[47,446],[27,420],[5,407],[-17,417],[-30,443],[-56,435]]],
  trees:[[-35,316,23,26],[-16,334,18,21]],
  hint:'Favor the left, then play right. Leave a clean final pitch over the crescent lake.',aim:[[-36,199],[24,358]],alt:['The saddle','Reach the left shoulder for a chance to go for the green.',[-19,261],[17,357]],site:[-73,292,5]}
]

