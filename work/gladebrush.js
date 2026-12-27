// All measurements use the 1536 × 1024 ground plate. Keep light on the
// illustrated object and the short shadow on the dirt immediately below it.
function clearingHour(){
 return preferences.environment===0?26:round(64*daylight())
}
function clearingLight(){
 const {gold,dawn,sunset,dusk,moon}=sunlight(clearingHour()/64)
 return {gold,dawn,dusk,moon,night:min(1,.23*dawn+.31*sunset+.66*dusk+moon)}
}
const roadBanks=[
 // Elliptical worn patches. Avoid the feet of the stands, fire and basin.
 [770,658,249,57,.02],[764,750,81,51,0],[516,414,49,109,-.47],
 [422,369,102,36,.45],[322,384,129,23,-.05],[587,366,111,42,-.41],
 [768,300,103,20,0],[946,366,121,46,.37],[1020,296,80,47,-.74],
 [1102,361,141,36,.17],[991,508,37,113,.46],[1047,659,86,55,.48],
 [1153,739,143,37,.19],[568,589,93,57,-.47],[440,716,74,29,-.53],
 [289,775,110,19,-.09],[1262,758,76,21,-.19]
]
const tuftEdges=[
 [53,466,35],[167,460,39],[312,444,44],[423,476,32],[405,560,31],[153,565,30],
 [78,739,32],[239,814,43],[427,800,33],[464,758,39],[560,710,30],
 [595,299,30],[492,219,37],[630,271,33],[942,272,32],[984,241,41],
 [1095,449,39],[1163,425,31],[1392,405,33],[1409,535,34],[1446,698,34],
 [948,737,40],[1054,781,31],[895,706,32],[996,829,51],[1320,813,35],
 [183,833,34],[498,840,45],[1144,847,32]
]
function wornRoads(){
 const rand=rng(5438194)
 c.save();c.lineCap='round'
 for(const [x,y,w,h,a] of roadBanks){
  c.save();c.translate(x,y);c.rotate(a)
  woodlandShade(0,0,w,h,'#fff4b043')
  for(let i=0;i<32;i++){
   const u=rand()*TAU,r=sqrt(rand()),p=w*r*cos(u),q=h*r*sin(u),d=1+rand()*2.4
   if(i%6===0){
    oval(p,q+.8,d*1.5,d*.83,'#95451653')
    oval(p-.36,q,d*1.33,d*.74,'#bd6f3086')
    oval(p-.63,q-.63,d*.9,d*.41,'#fff1b084')
   }else ln(p,q,p+rand()*9+1,q+rand()*2-1,i%3?'#88371527':'#fffbca55',.9+rand()*.9)
  }
  c.restore()
 }
 for(const [x,y,w] of tuftEdges){
  woodlandShade(x+4,y-1,w*.7,w*.17,'#3e50119a')
  for(let j=0;j<13;j++){
   const u=x+(rand()-.5)*w*1.4,v=y+(rand()-.5)*w*.45
   ln(u,v,u+3,v-4*rand(),j%3?'#44551173':'#ffea637d',1.8)
  }
 }
 // The near bank, bottom edges of canvas walls, wheels and steps touch
 // the same soil. Feather the far side of every cast shadow.
 c.globalCompositeOperation='multiply'
 for(const [x,y,w,h,a] of [
  [266,319,232,70,.03],[273,351,153,26,-.12],[137,330,73,17,.36],
  [1271,316,224,62,.08],[1141,321,57,19,.12],[1322,350,52,14,-.15],
  [1216,350,69,15,.08],[1422,325,54,15,.08],[779,500,164,70,.04],
  [769,541,113,20,0],[278,722,160,46,-.07],[276,751,130,12,-.06],
  [1224,633,111,29,.01],[1141,676,58,19,.33],[1310,682,59,19,-.42],[1339,593,49,19,.34],
  [763,833,196,45,0],[582,804,69,20,-.5],[891,807,75,25,.37]
 ])woodlandShade(x,y,w,h,'#5123418c',a)
 c.restore()
}
function clearingAir(v){
 const {padX:p,padY:q}=v,L=clearingLight()
 const {gold,night,dusk,moon}=L
 c.save()
 const wash=ink=>rect(-p,-q,1536+2*p,1024+2*q,ink)
 c.globalCompositeOperation='multiply'
 wash(grad(298,0,608,940,['#f6dcbd','#f9e9ce','#efdfd6','#d3d4e6','#a9b7d5']))
 c.globalAlpha=night
 wash(grad(340,-14,712,1014,['#cb92cf','#b88abe','#a288ca','#9088c1','#777dca']))
 c.globalCompositeOperation='source-over'
 c.globalAlpha=1
 wash(grad(445,202,834,967,['#1d25491a','#4523490b','#35193911','#0c17422b']))
 const vignette=c.createRadialGradient(742,455,182,768,496,923)
 vignette.addColorStop(0,'#1f234500');vignette.addColorStop(.5,'#14223e11')
 vignette.addColorStop(.78,'#0b133c5b');vignette.addColorStop(1,'#040c2bbc')
 wash(vignette)
 if(moon>.01){
  c.globalAlpha=moon
  wash(grad(654,0,718,980,['#4b398226','#2436753a','#0b17567c']))
 }
 c.globalAlpha=.48+.41*night
 for(const [x,y,w,h,a] of [[99,43,151,440,.29],[1444,278,160,423,.15],[766,242,232,108,.14],[788,790,383,96,.23]]){
  woodlandShade(x,y,w,h,'#1220455c',a)
 }
 c.globalAlpha=1
 c.globalCompositeOperation='screen'
 // Broken sun on the exposed roof slopes, tracks, basin and bridge.
 c.globalAlpha=.15+gold*.73
 for(const [x,y,w,h,a] of [[218,132,210,52,-.36],[130,267,77,33,-.27],[1202,112,126,41,-.14],[1276,225,145,33,.13],
   [682,459,90,32,-.41],[501,413,214,49,.44],[484,674,168,40,-.46],
   [890,655,208,32,.46],[639,736,228,57,.48],[734,855,158,48,.34],[208,632,137,41,.1]]){
  woodlandShade(x,y,w,h,'#ffad496e',a)
 }
 woodlandShade(234,116,599,161,'#f97b2d54',.23)
 woodlandShade(1032,308,491,88,'#ffb5323b',.4)
 c.globalAlpha=.35+night*.6
 for(const [x,y,side] of [[202,228,1],[1073,174,-1]]){
  woodlandShade(x+62*side,y+122,249,104,'#ff943c74',.34*side)
  glow(x,y,161,'#ff803353');glow(x,y,71,'#ffc54b8b');glow(x,y,25,'#fffad0b5')
 }
 woodlandShade(1225,604,302,173,'#fd743787')
 woodlandShade(1223,610,172,77,'#ffab4f72')
 glow(1220,560,80,'#ff9d3366')
 woodlandShade(765,481,215,131,'#45b2f34d')
 glow(766,411,128,'#42e7fb65')
 woodlandShade(768,209,186,105,'#279aaf5c')
 woodlandShade(283,635,194,107,'#ff984350')
 woodlandShade(764,836,185,65,'#feb47838')
 c.restore()
}
let bankReel
function bankGrass(){
 return gladeReel(76,42,6,4,(i,a)=>{
  c.translate(38,37);c.lineJoin='round'
  for(let j=0;j<7;j++){
   const x=(j-3)*6.5,h=12+(82*j%17)
   const sway=3.5*sin(a+j*.27)+1.15*sin(a*2+j*.45)
   c.beginPath();c.moveTo(x-5,0)
   c.quadraticCurveTo(x-3,-h*.71,x+x*.56+sway,-h)
   c.quadraticCurveTo(x+6,-h*.48,x+4,-1);c.closePath()
   flood(grad(0,-h,0,0,[j%2?'#f9df59':'#add441','#62951c','#3d6816']))
   brush(2.15,'#203a13')
  }
 })
}
function gladeGrass(t){
 bankReel??=bankGrass()
 const light=clearingLight()
 c.save()
 for(let i=0;i<tuftEdges.length;i++){
  const [x,y,w]=tuftEdges[i],f=(floor(t*(8+i%4))+i*13)%bankReel.length
  c.globalAlpha=.79-.37*light.night
  const h=w*(.47+(i*23%13)*.011)
  c.drawImage(bankReel[f],x-w*.5,y-h*.87,w,h)
 }
 c.restore()
}

// Paint a short reflected edge on the dirt under the object under the
// pointer. The walking target, navigation keys and hit areas stay separate.
const welcomeEdges=[
 [137,715,262,822,396,711],[123,327,259,398,420,324],
 [1097,311,1218,394,1370,320],[648,489,757,617,888,491],
 [1102,662,1222,779,1367,653],[578,238,764,313,952,235]
]
let welcomeCels
function welcomeSpark(){
 return gladeReel(56,56,6,4,(n,a)=>{
  const k=.5-.5*cos(a)
  glow(28,28,26,'#ffc34f93')
  star(28,28,3+5*k,'#fff7ba')
  star(28,28,1.9+k,'#ffffff')
 })
}
function answerStand(v,id,chosen){
 const [x,y,m,n,u,z]=welcomeEdges[id]
 const magic=id===3||id===5
 const t=reduceIdle.matches?0:clock
 const step=t?floor(t*14)%24:12
 c.save()
 c.translate(v.x,v.y);c.scale(v.r,v.r)
 c.globalAlpha=chosen?.83:.96
 const color=magic?'#65ffee':'#ffdc73'
 woodlandShade((x+u)/2,(y+2*n+z)/4-28,(u-x)*.68,75,magic?'#5af3fd63':'#ffc1386e')
 const curve=c.createLinearGradient(x,y,u,z)
 curve.addColorStop(0,color+'00');curve.addColorStop(.32,color+'eb');curve.addColorStop(.55,'#fff9bf')
 curve.addColorStop(.73,color+'e3');curve.addColorStop(1,color+'00')
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,z)
 c.globalAlpha*=.21;brush(8,curve);c.globalAlpha=.95;brush(2.7,curve)
 welcomeCels??=welcomeSpark()
 for(const sign of [-1,1]){
  const a=.5+.285*sign,b=1-a
  const px=b*b*x+2*b*a*m+a*a*u,py=b*b*y+2*b*a*n+a*a*z
  c.drawImage(welcomeCels[(step+(sign<0?10:0))%24],px-20,py-20,40,40)
 }
 c.restore()
}
