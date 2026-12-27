// Pine Hollow practice survey. Top-down design units, with the ball at the
// bottom. The video scrolls, so the gaps between landmarks are reconstructed.
function hollowSurvey(){
 const ovalLoop=(x,y,a,b,theta=0,phase=0)=>Array.from({length:16},(_,i)=>{
  const t=i*PI/8,r=1+.067*sin(3*t+phase)+.029*cos(5*t-phase)
  return [round(x+r*(a*cos(t)*cos(theta)-b*sin(t)*sin(theta))),round(y+r*(a*cos(t)*sin(theta)+b*sin(t)*cos(theta)))]
 }).map(p=>p.join(',')).join(' ')
 // Landmarks run north to south. The two edges can diverge independently.
 const ribbon=(...rows)=>rows.map(([y,x,w])=>[x-w,y]).concat(rows.slice().reverse().map(([y,x,w])=>[x+w,y])).map(p=>p.join(',')).join(' ')
 const layouts=[
 // 00:36–04:30. Two opposing pools join at a neck below the paired traps.
 ['Twin Banks',5,478,435,493,'A narrow crossing gives way to a green surrounded by sand.',
 [ribbon([302,450,96],[463,436,183],[654,417,186],[754,407,113]),ribbon([919,436,105],[1034,456,188],[1192,430,178],[1390,435,130],[1471,435,75])],
 [ovalLoop(494,216,192,154),ovalLoop(291,670,67,61),ovalLoop(556,682,70,65),ovalLoop(596,963,71,58)],
 ['-15,804 64,693 173,666 232,756 335,789 457,815 579,762 682,658 817,682 880,821 794,1034 711,1053 643,923 577,875 449,887 301,849 226,899 147,1014 24,953'],
 [[361,495],[531,1152]],[[429,977],[458,506]]],
 // 07:05–09:05. Shoreline dogleg with a diagonal inlet protecting the left pin.
 ['Heron Fork',4,394,553,247,'The last inlet cuts across the direct line to the left bank.',
 [ribbon([143,251,56],[216,235,87],[293,195,52]),ribbon([418,532,95],[567,527,168],[830,616,146],[1068,556,172],[1316,536,155],[1469,553,70])],
 [ovalLoop(477,1000,133,62,.11),ovalLoop(466,530,60,98,.36),ovalLoop(352,85,41,72,.49)],
 ['83,523 175,448 227,403 321,273 418,166 471,54 611,23 799,115 828,301 716,375 585,350 439,319 380,362 302,481 319,665 396,833 334,1118 333,1341 267,1481 105,1414 46,1054 94,781'],
 [[568,1148],[333,108]],[[605,878],[536,508]]],
 // 09:40–10:55. Narrow straight chute with staggered sand and isolated firs.
 ['Needle Gate',4,405,459,453,'Thread the pines before the final ring of sand.',
 [ribbon([312,457,92],[485,432,133],[664,413,142],[850,458,128],[1028,467,173],[1260,451,131],[1462,459,77])],
 [ovalLoop(450,222,188,151,.05,1),ovalLoop(295,651,53,112,.08),ovalLoop(424,989,64,85,-.29),ovalLoop(629,962,54,85)],[],
 [[381,495],[527,742],[312,882],[542,1150]],[[464,829],[479,493]]],
 // 11:16–12:11. Lake with a round upper basin and a hooked eastern tail.
 ['Kinglet Isle',3,191,354,534,'The island gives very little room for roll.',
 [ribbon([685,399,95],[832,334,159],[1030,313,135],[1230,367,122],[1468,354,65])],[],
 ['259,173 335,22 543,-22 744,72 808,306 767,569 689,737 654,929 544,1044 468,1001 499,845 578,678 546,522 387,459 275,370'],
 [[243,1112],[484,614]],[[386,770]]],
 // 12:30–13:48. The water is left. Two lone pines guard a widening landing.
 ['Split Fir',4,413,550,381,'Two firs divide the fairway above the cove.',
 [ribbon([181,404,57],[354,430,149],[581,404,201],[809,458,186],[1031,556,137],[1260,584,160],[1472,550,72])],
 [ovalLoop(288,290,101,148,.26),ovalLoop(542,319,74,115,1.04),ovalLoop(472,222,23,47)],
 ['75,754 215,679 286,769 325,915 417,1084 375,1250 271,1327 65,1269 16,1056'],
 [[317,616],[497,626],[635,902]],[[513,905],[402,530]]],
 // 14:03–15:10. Curl round the lake before turning left at the sand.
 ['Gilded Curl',4,432,291,412,'The inside bank and the outer bunkers pinch the bend.',
 [ribbon([152,453,86],[335,456,161],[525,556,181],[775,607,140],[967,569,128],[1170,483,193],[1340,325,149],[1472,291,76])],
 ['414,100 522,52 615,107 618,266 562,360 446,323 465,249 498,204 440,163',ovalLoop(284,351,59,82,.3),ovalLoop(429,597,107,122,-.35),ovalLoop(389,822,59,135,-.42),ovalLoop(718,1073,47,79)],
 [ovalLoop(238,942,157,220,-.39)],[[672,892],[436,895]],[[582,964],[573,501]]],
 // 15:26–16:22. Double dogleg round an elbow of water and a broad sand lip.
 ['Otter Bend',4,399,319,292,'A right turn opens a route back toward the pine hollow.',
 [ribbon([142,304,65],[254,321,117],[462,390,134],[614,501,233],[762,630,158],[966,593,120],[1163,488,135],[1342,369,145],[1476,319,62])],
 [ovalLoop(350,711,145,58,.36),ovalLoop(699,565,63,82,-.49),ovalLoop(764,880,45,66)],
 [ovalLoop(229,1028,188,217,.31)],[[473,725],[304,313],[595,548]],[[601,908],[489,602]]],
 // 16:39–17:20. Short crooked approach with water at the foot of the grove.
 ['Foxglove',3,158,389,460,'Find the pocket between the pool and the back bunker.',
 [ribbon([178,454,67],[330,434,133],[471,479,118]),ribbon([851,541,80],[1000,505,147],[1168,400,124],[1302,386,111],[1470,389,68])],
 [ovalLoop(610,164,56,103,-.65),ovalLoop(330,351,67,43,-.18),ovalLoop(585,880,94,68,-.17),ovalLoop(679,447,31,72)],
 [ovalLoop(435,648,149,155,-.12)],[[301,186],[557,337],[352,901]],[[517,966]]],
 // 17:34–20:50. A long rough meadow skirts a pond. Horseshoe bunker at the end.
 ['Dusk Crown',5,532,334,585,'The far green sits behind a deep crescent of sand.',
 [ribbon([133,593,58],[211,574,85],[278,560,41])],
 ['341,242 380,157 439,189 481,291 580,325 653,288 732,225 760,323 700,437 529,465 383,418'],
 [ovalLoop(522,930,193,229,-.33)],[[475,113],[709,169],[339,658],[217,1011],[625,1233]],[[303,978],[388,627]]]
 ]
 return layouts.map(([name,par,distance,tx,gx,hint,fields,traps,lakes,pines,route],k)=>{
  const radius=par===3?87:par===5?43:54
  const edges='70,259,635 275,167,735 606,131,759 992,112,753 1342,193,714 1525,251,641'
  const cart=[32,'896,-105 891,345 879,848 890,1278 837,1739']
  return {hollow:true,name,par,distance,hint,rule:name,emblem:'ridgePine',size:[900,1660],
   tee:[tx,1470],pin:[gx,210],pads:[[tx,1470,94,54]],green:ovalLoop(gx,210,radius,radius*.89,0,k),
   fields,traps,lakes,edges,cart,paths:[],guard:pines.map(([x,y])=>['ridgePine',x,y,par===3?53:38,15]),
   lines:[['Fairway',hint,...route],['Direct','Take the straight line to the flag.']]}
 })
}
// Restore the physical size of the older greens. Keep the original survey
// for the outer boundary. Never rescale a hazard, route or yard conversion.
function gradeHollow(h,scale,shape){
 const target=({3:29.05,4:37.08,5:35.98})[h.par]
 const [x,y]=h.pin
 const area=shape.reduce((a,[u,v],i)=>{
  const [w,z]=shape[(i+1)%shape.length]
  return a+((u-x)*(z-y)-(w-x)*(v-y))*.5
 },0)
 // 16 control points are smoothed for both painting and the terrain mask.
 const k=max(1,target/(2*sqrt(abs(area)*1.025/PI)*scale))
 h.surveyGreen=shape.map(p=>p.slice())
 for(const p of shape){p[0]=x+(p[0]-x)*k;p[1]=y+(p[1]-y)*k}
 h.greenFactor=k
 const pad=h.pads[0],s=max(1,13.1/(sqrt(pad[2]*pad[3])*scale))
 pad[2]*=s;pad[3]*=s
}
// Crop empty outer woodland in printed maps, retaining every landing site.
// Also used for Full Hole and the small live map. The yard grid is unchanged.
function playingFrame(){
 const b=map.bounds
 return map.hollow?map.playFrame:b
}
function hollowFrame(b){
 const x=(b.left+b.right)*.5,y=(b.top+b.bottom)*.5
 const w=(b.right-b.left)*.464,h=(b.bottom-b.top)*.458
 const a=map.atlas,k=min(1,max((h*2+5)/a.h,(w*1.85+4)/a.w))
 a.w*=k;a.h*=k;a.x=x-a.w*.5;a.y=y-a.h*.5
 return {left:x-w,right:x+w,top:y-h,bottom:y+h}
}
// Draw from a separate seed so tree placement never consumes a shot roll.
function hollowPines(){
 const roll=rng(map.seed*127),list=[]
 for(let i=0;i<770;i++){
  const x=roll()*998-49,y=roll()*1800-70,w=54+roll()*57
  const p=map.point([x,y])
  if(ground(p.x,p.y)!==0||dist(p,pin)<43||dist(p,tee)<38)continue
  if([[0,-.64],[.56,0],[-.56,0],[0,.57]].some(([a,b])=>{
    const v=map.point([x+w*a,y+w*b]);return ground(v.x,v.y)!==0
  }))continue
  if(list.some(o=>hypot(x-o.x,y-o.y)<(o.w+w)*.36))continue
  if(map.name==='Dusk Crown'&&x>207&&x<705&&y>471)continue
  const v=floor(roll()*7)
  list.push({x,y,w,v,kind:roll()<.12?'s':roll()<.87?'f':'o'})
 }
 return list.sort((a,b)=>a.y-b.y)
}
