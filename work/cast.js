function rowTiles(prefix,first,id,x,top,end){
 for(let j=1;j<x.length;j++)tiles[prefix+(first+j-1)]=[id,x[j-1],top,x[j]-x[j-1],end-top]
}
function gridTiles(prefix,id,cols,rows,width=1774){
 let x=Array.from({length:cols+1},(_,i)=>round(width*i/cols))
 rows.forEach(([top,end],i)=>rowTiles(prefix,i*cols,id,x,top,end))
}
const golfers=[
 ['Dwarf','+15% distance','A short backswing with a long reach.','#ffc178',{distance:1.15}],
 ['Giant','−15% spread','A gentle grip keeps the ball on line.','#b6ee80',{spread:.85}],
 ['Wizard','+1 Focus on the tee','Begin each hole with one extra Focus.','#d7adff',{teeFocus:1}],
 ['Elric Sixhand','1.5× one-putt radius','Elric gets 7.5 yards before ball and card bonuses.','#72edba',{putt:1.5}],
 ['Grum Oakbreaker','+1 Topple every shot','Pass through one obstacle on every shot.','#ff9257',{topple:1}],
 ['Prince Hopper','+1 Hop with drivers and irons','One extra bounce with a driver or iron. Wedges land normally.','#d9b8ff',{hop:1}],
 ['Tor Brasshorn','+30% distance, +20% spread','Longer shots with a wider landing area.','#ffbc55',{distance:1.30,spread:1.20}],
 ['Sir Rowan','No rough penalties','Keep your full distance and accuracy from the rough.','#9acbff',{clearRough:true}]
]
const heroId=()=>S.heroes?.[S.turn]??0
function currentSkill(){
 const innate=golfers[heroId()][4]
 if(!P?.relics?.length||S.turn!==0||S.mode!==0)return innate
 const skill={...innate}
 for(const id of P.relics){
  const bonus=golfers[id][4]
  for(const key of Object.keys(bonus)){
   if(key==='distance'||key==='spread'||key==='wedgeSpread')skill[key]=(skill[key]??1)+(bonus[key]-1)
   else if(key==='putt')skill[key]=(skill[key]||1)*bonus[key]
   else skill[key]=bonus[key]
  }
 }
 return skill
}
// Portraits only. These profiles have no actor IDs, so the draft, the AI
// and saved rounds cannot assign them until they have animation sheets.
const upcomingGolfers=[
 {name:'Tansy Reedfoot',title:'Badger ranger',skill:{cleanLie:true},
  detail:['No penalties from','rough or sand'],crop:[34,546],height:246,
  palette:['#bddf54','#548138','#143c2c'],glow:'#edff98'},
 {name:'Luma Bellwing',title:'Moon moth fairy',skill:{wedgeSpread:.85},
  detail:['−15% spread','with the wedge'],crop:[1200,1760],height:255,
  palette:['#7cd7ed','#4065ad','#36235b'],glow:'#bafaff'}
]
function readyHeroes(ids,mode,duel=false){
 return [0,1].map(i=>{
  const id=ids?.[i]
  if((mode===4||duel)&&i===1)return campRivals.includes(id)?id:3
  return Number.isInteger(id)&&id>=0&&id<golfers.length?id:i
 })
}
gridTiles('reader',207,6,[[0,255],[256,511],[512,767],[768,1024]],1536)
gridTiles('cart',208,8,[[0,221],[222,443],[444,665],[666,887]],1774)
gridTiles('mates',209,8,Array.from({length:6},(_,j)=>[j*181,j*181+181]),1448)
gridTiles('cloud',54,4,[[69,474],[485,890]],1536)
// Atlas rows are measured clockwise from screen down. Project the vector
// before quantizing it so diagonal shots and paths follow the camera.
function heading(dx,dy,rest=0){
 if(hypot(dx,dy)<.001)return rest
 return (round(atan2(-dx,dy)*4/PI)+8)%8
}
function bearing(from,to){
 const a=screenPos(from),b=screenPos(to)
 return heading(b.x-a.x,b.y-a.y)
}
// A shot has a left and a right exposure. Choose that side first, even
// either side of vertical. Never let wind correction reverse the sprite.
function addressRow(to,from=P.ball){
 const dx=to.x-from.x,dy=to.y-from.y
 const up=dy<0&&-dy>abs(dx)*.41
 return dx<0?(up?3:2):(up?5:6)
}
function strikeTarget(st,from=P.ball){
 return st.a?{x:from.x+st.a.x,y:from.y+st.a.y}:st.base
}
function strokeRow(st){
 // Resolve the intended vector itself. Adding a very small horizontal
 // component to a large map coordinate can round it back to zero.
 return st.a?addressRow(st.a,{x:0,y:0}):addressRow(st.base)
}
function golferClip(h,club){
 const g=spriteBook.golfers[h]
 return club==null?g.walk:club===0?g.driver:club===3?g.putt:g.iron
}
function portraitOrigin(h,row,b,height,club=P?.club??0){
 const clip=golferClip(h,club)
 const {feet}=clip,anchor=facePoint(h,club),k=height/clip.height
 return {x:b.x+(feet[0]-anchor[0])*k*figureWidth(h)*(row<4?-1:1),y:b.y+(feet[1]-anchor[1])*k}
}
function easeBetween(x,a,b){
 const q=clamp((x-a)/(b-a),0,1)
 return q*q*(3-2*q)
}
function addressIdle(t){
 // Ease back to the untouched address frame before the backswing.
 if(!flight)return 1
 const p=clamp(t/.16,0,1)
 return 1-p*p*(3-2*p)
}

// Apply the Dwarf's size boost only in the world. Gallery and portrait
// framing continue to use the original artwork scale.
const walkHeight=(size,h=heroId())=>size*figureSize[h]*(h===0?1.2:1)
// Store visual state separately from the save and the turn RNG. Each golfer
// has their own stride even while the two follow the same trail.
const poseHistory=new WeakMap()
// Whole drawn exposures, including the turn into the first step. A change
// of destination never blends two sets of boots, or rewinds the gait.
function bodySprite(body,h,x,y,height,next){
 const still=!!reduceIdle?.matches,walking=next.kind==='walk'
 let m=poseHistory.get(body)
 if(!m||m.h!==h||clock-m.last>.45||clock<m.last){
  m={h,state:next,facing:next.row,last:clock,step:0,stood:clock,strength:walking?1:0}
  poseHistory.set(body,m)
 }
 const dt=clamp(clock-m.last,0,.10)
 const starting=walking&&m.state.kind!=='walk'
 if(walking){
  m.pace=next.pace||m.pace||walkPace(h,120,height)
  if(starting)m.origin=next.step<12?0:next.step
  m.step=max(0,next.step-(m.origin||0))
  m.stood=clock;m.landed=null
 }else if(m.state.kind==='walk'){
  m.landed=clock
  m.finish=m.step
  m.plant=settleStride(h,round(m.facing)%8,m.finish,m.pace)
  m.duration=clamp((m.plant-m.finish)/max(1,m.pace.pixels*m.pace.rate),.046,.125)
 }
 const settling=!still&&!walking&&m.landed!=null&&clock-m.landed<m.duration
 if(settling){
  const u=clamp((clock-m.landed)/m.duration,0,1)
  m.step=m.finish+(m.plant-m.finish)*u*(2-u)
 }
 m.strength+=((walking?1:0)-m.strength)*(1-Math.exp(-dt*(walking?23:19)))
 const arc=(next.row-m.facing+12)%8-4
 // A turn on the spot is faster than following a winding path. Stick
 // reversals read as a pivot, even when the course of a walk reverses.
 const span=dt*(abs(arc)>1.4||!walking?30:16)
 m.facing=still?next.row:(8+m.facing+clamp(arc,-span,span))%8
 m.last=clock;m.state=next
 const row=round(m.facing)%8
 if(still||!walking&&!settling||walking&&abs(arc)>2.5)
  return restPose(h,row,x,y,height,clock-m.stood)
 c.save();c.translate(x,y);c.scale(height/200,height/200)
 march(h,row,m.step,m.strength,m.pace)
 c.restore()
}
function actor(x,y,row,step,size=44,h=heroId(),body=P,pose=null,pace=null){
 const height=walkHeight(size,h)
 const walking=step>=0&&pace&&!reduceIdle?.matches
 foothold(x,y,height,walking?walkBeat(h,step,pace):0,walking?1:0,row,true)
 bodySprite(body,h,x,y,height,{kind:step>=0?'walk':'stand',row,step,pose,pace})
}

// Speeds are in village pixels per second. Base the pace on the same
// distance the foot will cover. Clicking and steering cover identical ground.
function villageSpeed(size,who=heroId()){
 const normal=([151,226,194][who]||200)*sqrt(size/117)
 return min(normal*travelRate,cruisingSpeed(who,walkHeight(size,who)))*(quickPlay()?1.29:1)
}
function gladeGolfer(body,size,who=heroId()){
 const {x,y,dir,step}=body
 const pace=walkPace(who,villageSpeed(size,who),walkHeight(size,who))
 actor(x,y,dir,step,size,who,body,null,pace)
}
const contactTime=.86
// Quantize just the instant of impact to one rendered frame. The inset,
// ball, swing and sound share this clock. Never scrub back across a drop,
// fast-forward or background stall. No change to the resolved trajectory.
function showStrikeOnce(f,elapsed){
 if(reduceIdle?.matches||isRival()||(!f.putting&&!f.takes))return
 const since=clock-f.start
 const key=f.putting&&f.lastAt&&since>=f.lastAt?'lastAt':f.putting&&f.tapAt&&since>=f.tapAt?'tapAt':f.putting?'begin':'stroke'
 const strike=key==='stroke'?contactTime:f[key]
 if(f.seenStrike===key||since<strike)return
 f.seenStrike=key
 const over=since-strike
 if(elapsed<=.12&&over<.071&&over<=elapsed+.00001)
  f.start=clock-strike-.0000001
}
// Body, hands and club use a shared contact clock on the tee and inset.
function drawStroke(who,row,t,x,y,height){
 const st=flight?.st
 const phase=st?t-contactTime:-1
 liveStroke(who,row,phase,x,y,height,st?.club??P.club,st?.effort??1,addressIdle(t))
}

// Course figures are measured in screen pixels. Scale the body, shadow,
// club pivot and walking poses together, independently of the Glade.
function heightOnCourse(h){
 // Retain readable silhouettes even on an extended drive. Keep the
 // swing close-up and the character's proportions in the Glade intact.
 return walkHeight(fieldFigure(sx),h)
}
function golfer(b,st,t){
 if(journey?.moves){drawTravel(journey);return}
 if(sharedHole())drawPartner(b,st)
 if(journey?.mode==='reaction'){drawReaction(journey);return}
 const h=journey?.o?.golfer??heroId(),height=heightOnCourse(h)
 if(flight?.putting)return livePutt(h,t,height)
 const row=strokeRow(st),p=swingOrigin(h,row,b,height,flight?.st?.club??P.club)
 if(sharedHole())rememberFeet(S.turn,p,b,row)
 foothold(p.x,p.y,height)
 linkStroke(h,row,flight?t-contactTime:-1,p.x,p.y,height,flight?.st?.club??P.club,st.effort??1,addressIdle(t))
}

let winterPreview=false,winterTarget=null
let titleOpen=false,titleSave=null,pickHeroes=[0,1],pickingPractice=false
function showTitle(){
 titleHeat.clear();titlePress=titleEntry=null
 highlight=null
 titleOpen=true;screen='title';titleSave=read('run',null);pickHeroes=[0,1]
 returnStack=[];moveKeys.clear();flight=null;journey=null;buttons=[];down=false;parts=[]
}
function resumeTitle(){
 if(titleSave?.S)resumeTravel(titleSave)
 else newRun()
}
function chooseWinter(i=null){
 pickGolfer(true);winterPreview=true;winterTarget=i
}
function pickGolfer(practice){
 winterPreview=false;winterTarget=null
 pickingPractice=practice
 if(practice)pickHeroes=[0,1]
 openMenu('golfer')
}
function confirmHero(){
 if(pickingPractice){
  if(winterPreview&&winterTarget!=null){tryHole(winterTarget);return}
  openMenu('atlas');if(winterPreview)page=6
  return
 }
 const startNine=startingNine()
 travelTo(firstHole(startNine),()=>newGame(0,0,true,-1,pickHeroes,{startNine}),'',0)
}
function titleKey(k){
 if(screen=='encyclopedia'&&bookKey(k))return
 if(screen==='title'&&k==='m'){otherModes();return}
 if(screen=='title'&&k=='i'){openBook();return}
 if(k=='escape'){if(screen!='title')closeMenu();return}
 if(k==='g'&&['title','golfer'].includes(screen)){openMenu('newcomers');return}
 const ok=k=='enter'||k==' '
 if(screen=='title'){
  if(ok)resumeTitle()
  else if(k=='n')newRun()
  else if(k=='w')chooseWinter()
  else if(k=='p')pickGolfer(true)
  else if(k=='h'||k=='?')openMenu('help')
 }else if(screen=='new')courseKey(k)
 else if(screen=='golfer'){
  if(k.startsWith('arrow')||/^[1-8]$/.test(k))mx=my=-100
  if(k==='arrowleft'||k==='arrowright')pickHeroes[0]=(pickHeroes[0]+(k==='arrowleft'?7:1))%8
  if(k==='arrowup'||k==='arrowdown')crewPage(k==='arrowup'?-1:1)
  if(/^[1-8]$/.test(k))pickHeroes[0]=Number(k)-1
  if(k==='d')nextPack()
  if(ok)confirmHero()
 }else if(screen==='atlas')practiceKey(k)
}
// Keep the title and the golfers in the postcard art at their printed
// proportions. Continue the outermost scenery into a shaded page edge.
function scenicMargins(im,x,y,w,h){
 const a=im.width,b=im.height
 if(x>0){
  const edge=a*.062
  for(const side of [-1,1]){
   c.save()
   if(side===1){c.translate(W,0);c.scale(-1,1)}
   c.drawImage(im,side<0?0:a-edge,0,edge,b,0,y,x+1,h)
   rect(0,y,x+1,h,grad(0,0,x,0,['#130b20f8','#200e22e5','#200e22a8']))
   rect(x-1,y,w*.052,h,grad(x,0,x+w*.052,0,['#200e22b9','#200e2200']))
   rect(x-3,y,5,h,'#2d1726')
   rect(x-2,y,2,h,'#cc8b42')
   for(let k=1;k<6;k++){
    dia(x,y+h*k/6,7,'#291329');dia(x,y+h*k/6,5,'#fbc263');dia(x,y+h*k/6,2,'#92355b')
   }
   c.restore()
  }
 }
 for(const above of [true,false]){
  const space=above?y:H-y-h
  if(space<.5)continue
  c.save()
  const strip=min(h*.26,space*.82,176),u=above?y:y+h
  c.translate(0,u);if(above)c.scale(1,-1)
  // Fade the edge itself. Repeating a strip of leaves here shows a seam
  // between the illustration and the controls in a square viewport.
  rect(0,-strip,W,strip+1,grad(0,-strip,0,0,['#170e2c00','#170e2c60','#170e2c']))
  rect(0,0,W,ceil(space)+1,grad(0,0,0,space,['#170e2c','#130c27','#0e0a22']))
  c.restore()
 }
}
// Original broad-nib blackletter. Each entry holds its advance and outline.
const titleLetters={
 T:[79,'M1 29Q4 -3 26 0L60 4Q71 5 77 0Q73 21 56 19L48 18V83Q65 82 76 61Q74 96 43 101Q6 101 4 65Q3 43 28 23L30 25Q12 63 33 79L33 16Q10 11 1 29Z M39 17V82L44 83V18Z'],
 h:[57,'M2 8L24 -3L22 8V40L38 29L51 39V86Q51 107 29 119L27 117Q36 107 35 90V47L29 42L22 47V87L27 92L15 102L1 92L6 87V14Z'],
 A:[90,'M2 102L7 92L34 17Q23 9 7 26Q12 -1 32 0Q43 0 51 6L62 0L80 89L88 92L72 102L56 94L60 89L56 69H23L16 89L25 94L14 102L9 98Z M28 55H53L45 16H41Z M52 15L67 89L71 87L56 13Z'],
 r:[45,'M0 40L13 29L23 40L34 29L46 37L35 51L26 45L22 49V84L33 91L19 102L1 91L6 86V46Z'],
 c:[45,'M4 44L26 29L44 38L34 51L20 42V84L32 91L43 83L45 86L25 102L4 91Z'],
 a:[55,'M3 41L23 29L48 37V85L55 90L42 102L32 93L17 102L2 91V69L30 53V48L13 42L6 47Z M30 59L18 67V86L24 91L30 86Z'],
 n:[58,'M0 40L13 29L22 39L39 29L51 39V85L58 91L44 102L31 92L35 87V47L29 42L22 47V87L27 92L15 102L1 92L6 87V46Z'],
 e:[48,'M4 44L28 29L47 53L20 70V84L33 91L45 82L47 85L26 102L4 91Z M20 42V64L32 56Z'],
 O:[91,'M3 56Q3 18 43 -1Q86 3 86 46Q86 85 45 102Q3 98 3 56Z M27 16Q11 69 36 82V12Z M41 12V85L47 88V13Z M52 16V89L61 85Q78 31 52 16Z'],
 p:[57,'M0 40L13 29L22 39L39 29L52 39V86L30 102L22 99V117L29 122L6 131V46Z M22 47V86L36 91V47L29 42Z']
}
function titleWord(word,x,y,size){
 let offset=-[...word].reduce((sum,key)=>sum+titleLetters[key][0]+3,-3)/2
 c.save();c.translate(x,y);c.scale(size,size);c.fillStyle='#fff1d2'
 c.translate(offset,0)
 for(const key of word){
  const glyph=titleLetters[key]
  glyph[2]??=new Path2D(glyph[1])
  c.fill(glyph[2],'evenodd');c.translate(glyph[0]+3,0)
 }
 c.restore()
}
let titlePress=null,titleEntry=null
const titleHeat=new Map()
function menuState(key,x,y,w,h,action){
 const hot=zone(x,y,w,h,action)
 const button=buttons.at(-1)
 if(button&&button.fn===action)button.menuKey=key
 const held=titlePress?.key===key&&hot
 const old=titleHeat.get(key)||0
 const heat=held||reduceIdle.matches?+hot:old+(+hot-old)*ease
 titleHeat.set(key,heat)
 return {heat,held}
}
function titleLake(x,y,w,h){
 if(reduceIdle.matches)return
 c.save()
 // Small, offset flashes along the painted reflections.
 for(const [u,v,phase] of [[.527,.593,0],[.593,.655,2],[.712,.59,4],[.883,.603,6],[.439,.576,7],[.773,.681,3]]){
  const k=max(0,sin(clock*1.53+phase))**9
  if(k<.02)continue
  const a=x+w*u,b=y+h*v
  c.globalAlpha=.78*k
  glow(a,b,13,'#fff1ad9a')
  poly([a-14*k,b,a-1,b-1,a,b-6*k,a+1,b-1,a+14*k,b,a+1,b+1,a,b+6*k,a-1,b+1],'#fffadd')
 }
 c.restore()
}
// Scene coordinates follow the same cover transform as the illustrated lake.
function titlePennant(x,y,w,h){
 if(reduceIdle.matches)return
 c.save();c.translate(x,y);c.scale(w/1672,h/941)
 // Painted boughs and bark behind the free end of the pennant.
 c.save()
 poly([1301,278,1323,284,1345,295,1374,304,1374,311,1330,323,1301,333], '#00322e')
 c.clip()
 poly([1301,272,1359,267,1355,296,1345,289,1348,299,1335,288,1337,297,1325,293,1319,300,1316,291,1302,302],'#01423c')
 poly([1332,323,1337,294,1339,302,1341,294,1346,315,1350,303,1351,321],'#012625')
 poly([1364,277,1381,278,1385,327,1357,333,1364,314],'#0c1515')
 poly([1367,283,1381,292,1381,320,1365,328,1369,308],'#473429')
 ln(1371,290,1373,316,'#271d16',2)
 c.restore()
 c.translate(1301,305)
 const phase=clock*4.6+.6*sin(clock*1.7),wind=.81+.16*sin(clock*1.25)+.08*sin(clock*2.34)
 const edge=(u,side)=>{
  const wave=phase-u*5.45
  const lift=u*wind*(8.8*sin(wave)+2.4*sin(2*wave+.7)+3*sin(clock*1.8-.9))
  const half=(1-u)*(24+1.65*sin(wave)*u)
  return [u*(68+2.4*sin(phase-3))+2*sin(3.14*u)*cos(wave),u*2+lift+side*half]
 }
 c.beginPath()
 for(let i=0;i<=32;i++)c.lineTo(...edge(i/32,-1))
 for(let i=31;i>=0;i--)c.lineTo(...edge(i/32,1))
 c.closePath();c.lineJoin='round'
 flood('#e61810');brush(2.8,'#1d0d0c')
 c.clip()
 const silk=c.createLinearGradient(0,0,69,-5)
 for(let i=0;i<=16;i++){
  const light=sin(phase-i*5.45/16+.95)
  silk.addColorStop(i/16,'rgb('+round(218+36*light)+','+round(26+19*light)+',12)')
 }
 rect(0,-25,72,51,silk)
 c.beginPath();c.moveTo(0,-21)
 for(let i=1;i<=32;i++)c.lineTo(...edge(i/32,-.86))
 for(let i=32;i>=0;i--)c.lineTo(...edge(i/32,-.66))
 flood('#ff9b4a63')
 c.beginPath();c.moveTo(0,24)
 for(let i=0;i<=32;i++)c.lineTo(...edge(i/32,.56+.19*sin(i*.16-phase)))
 c.lineTo(73,30);c.lineTo(0,30);flood('#8c001655')
 c.beginPath();c.moveTo(0,-24);c.quadraticCurveTo(9+sin(phase)*2,0,0,24);flood('#ffdf9c')
 c.restore()
}
// Cache the enamel, brushed brass and cut edges once at double density.
const menuFaces=new Map()
function menuEdge(w,h,inset=0){
 const a=w/2-inset,b=h/2-inset,d=min(14,b*.48)
 c.beginPath()
 c.moveTo(-a+d,-b);c.lineTo(a-d,-b)
 c.quadraticCurveTo(a-d+2,-b*.42,a,-b*.37)
 c.lineTo(a,b*.37);c.quadraticCurveTo(a-d+2,b*.42,a-d,b)
 c.lineTo(-a+d,b);c.quadraticCurveTo(-a+d-2,b*.42,-a,b*.37)
 c.lineTo(-a,-b*.37);c.quadraticCurveTo(-a+d-2,-b*.42,-a+d,-b);c.closePath()
}
function menuFace(w,h,primary){
 const key=[w,h,primary].join('/')
 if(menuFaces.has(key))return menuFaces.get(key)
 const face=make((w+20)*2,(h+20)*2,()=>{
  c.scale(2,2);c.translate(w/2+10,h/2+9);c.lineJoin='round'
  const b=h/2
  c.save();c.translate(0,4);menuEdge(w,h);flood('#462817');brush(5,'#100f0dd6');c.restore()
  menuEdge(w,h);flood(grad(0,-b,0,b,['#ffeca4','#c5873a','#74431e','#f4bd63']));brush(2.7,'#261709')
  menuEdge(w,h,3);flood('#3b2514')
  menuEdge(w,h,5)
  flood(grad(0,-b,0,b,primary?['#d7963e','#ffe19b','#f7c66e','#e5a24c','#b46a28']:['#102824','#20514b','#153c39','#0b2e2f','#051916']))
  brush(1.2,primary?'#fff4bf':'#ae8544')
  c.save();c.clip()
  const random=rng(93+w)
  for(let j=0;j<260;j++){
   const x=w*(random()-.5),y=h*(random()-.5)
   ln(x,y,x+random()*16,y+.4,j%3?'#2616100b':'#fff5d30f',random()*1.3)
  }
  c.restore()
  for(const dir of [-1,1]){
   c.save();c.scale(dir,1)
   const x=w/2-22,col=primary?'#673418':'#e3b666'
   if(primary){
    poly([x-16,-9,x-5,0,x-16,9,x-10,0],col)
    dia(x+2,0,3,col)
   }else{
    dia(x,0,4,col);ln(x-8,0,x-28,0,'#c8a26580',1)
   }
   c.restore()
  }
 })
 menuFaces.set(key,face);return face
}
function menuPlank(label,action,x,y,w,h,primary,arrival){
 const {heat,held}=menuState(label,x-w/2,y,w,h,action)
 const shift=reduceIdle.matches?0:(1-arrival)*8+(held?3:-2*heat)
 c.save();c.translate(x,y+h/2+shift);c.globalAlpha=.55+.45*arrival
 c.drawImage(menuFace(w,h,primary),-w/2-10,-h/2-9,w+20,h+20)
 if(heat>.01){
  c.save();c.globalAlpha=heat
  menuEdge(w,h,1);brush(2.5,'#fff1a5')
  menuEdge(w,h,5);flood(held?'#35160345':primary?'#fff4c74d':'#6ce5ba2b')
  c.restore()
 }
 if(primary)ledgerText(label,0,-1,31,'#3c200f','center',1)
 else brassType(label,0,0,24,w-110,heat>.5?'#ffdc84':'#fff2d8')
 c.restore()
}
function titleDockIcon(i,x,y,color){
 c.save();c.translate(x,y);c.lineJoin=c.lineCap='round'
 const paths=[
 'M-4 -4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M-9 9Q-9 2 0 2Q9 2 9 9Z',
 'M-6 -6L-10 -5L-6 9L-2 8M-3 -9H9V7H-3Z M3 -5V3M0 -1H6',
 'M-7 -9H8V9H-7ZM-4 -9V9M-9 -5H-6M-9 0H-6M-9 5H-6M0 -4H5',
 'M-9 9L-8 4L5 -9L9 -5L-4 8ZM2 -6L6 -2M-8 4L-4 8',
 'M0 -10V10M-9 -5L9 5M-9 5L9 -5M-3 -8L0 -5L3 -8M-3 8L0 5L3 8M-8 -2L-5 -3L-6 -7M8 2L5 3L6 7M6 -7L5 -3L8 -2M-6 7L-5 3L-8 2',
 'M-9 -6H-5M0 -6H9M-5 -8H0V-4H-5ZM-9 1H1M6 1H9M1 -1H6V3H1ZM-9 8H-4M1 8H9M-4 6H1V10H-4Z'
 ]
 const glyphs=titleDockIcon.glyphs??=paths.map(p=>new Path2D(p))
 c.strokeStyle=color;c.lineWidth=1.8;c.stroke(glyphs[i]);c.restore()
}
function renderTitle(){
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=true
 buttons=[];hover='';hoverCard=-1;showHint=''
 const im=assets[39],scale=max(W/im.width,H/im.height),w=im.width*scale,h=im.height*scale
 c.drawImage(im,(W-w)*.72,(H-h)*.4,w,h)
 const m=min(W*.235,H*.42),y=(H-900)*.5
 rect(0,0,W,H,grad(0,0,m*2.35,0,['#04191afa','#062121ef','#062421d9','#051e1e77','#02181b00']))
 rect(0,H-240,W,240,grad(0,H-240,0,H,['#01171700','#031619e6']))
 if(screen!='title'){titleHeat.clear();titlePress=titleEntry=null;modal();drawKeywords();return}
 titlePennant((W-w)*.72,(H-h)*.4,w,h)
 titleLake((W-w)*.72,(H-h)*.4,w,h)
 const gilt='#efca79',ivory='#fff2d3',saved=titleSave?.S
 titleWord('The',m,y+54,.58)
 titleWord('Arcane',m,y+131,1.24)
 titleWord('Open',m,y+269,1.24)
 const top=y+(saved?482:463)
 titleEntry??=clock
 const progress=delay=>reduceIdle.matches?1:easeBetween(clock-titleEntry,delay,delay+.2)
 if(saved)ledgerText(courseName(saved)+'   ·   Hole '+holeLabel(layoutIndex(saved)),m,top-25,18,ivory)
 menuPlank(saved?(titleSave.screen=='end'?'View results':'Continue'):'New run',saved?resumeTitle:newRun,m,top,348,68,true,progress(0))
 const items=[['Practice',()=>pickGolfer(true)],['Play modes',()=>otherModes()],['Tutorial',()=>openMenu('tutorial')]]
 if(saved)items.unshift(['New run',newRun])
 items.forEach(([label,action],i)=>menuPlank(label,action,m,top+84+i*61,314,50,false,progress(.03+i*.03)))
 const links=[['Golfers',()=>openMenu('newcomers')],['Card trials',visitTrials],['Journal',()=>openHall()],['Course editor',startDesigner],['Winter preview',()=>chooseWinter()],['Settings',()=>openMenu('settings')]]
 rect(0,H-76,W,76,grad(0,H-76,0,H,['#123734fa','#061f20fc','#05191bf8']))
 rect(0,H-76,W,2,'#c59c55')
 const dx=min(218,(W-110)/6),x0=(W-6*dx-70)/2
 links.forEach(([label,action],i)=>{
  const x=x0+i*dx,mid=x+dx/2,{heat,held}=menuState(label,x,H-74,dx,74,action)
  if(i)rect(x,H-54,1,34,'#d3b67c48')
  c.save()
  if(heat>.01){
   c.globalAlpha=heat
   rect(x,H-74,dx,74,grad(0,H-74,0,H,['#f9c45e33','#f9c45e00']))
   rect(mid-heat*dx*.4,H-75,heat*dx*.8,3,'#ffe195')
   c.globalAlpha=1
  }
  const cy=H-38+(reduceIdle.matches?0:held?2:-heat*2)
  c.font='bold 20px '+heraldFont
  const width=min(dx-46,c.measureText(label).width)
  titleDockIcon(i,mid-width/2-6,cy,heat>.55?'#ffebaf':gilt)
  ledgerText(label,mid+16,cy,19,heat>.55?gilt:ivory,'center',1,700,dx-46)
  c.restore()
 })
 const sx=x0+dx*6+8
 const sound=menuState('sound',sx,H-64,54,54,()=>{audioOn=!audioOn;storeData('sound',audioOn);tone(510)})
 c.save();c.translate(sx+27,H-37+(sound.held&&!reduceIdle.matches?2:0))
 oval(0,2,23,23,'#080f12')
 oval(0,0,22,22,grad(0,-22,0,22,['#ffdd94','#936337','#e6b36d']))
 oval(0,0,20,20,sound.held?'#081e1e':sound.heat>.45?'#245c51':'#0b302e')
 icon(audioOn?'sound':'mute',0,0,28)
 c.restore()
}
// Each pennant is a single control, including the portrait, stat and point.
// Crop only the transparent margins of the banner textures.
const bannerWidth=270,bannerHeight=496
function displayGolfer(h,x,y,height,portrait=false){
 if(!portrait)return restPose(h,0,x,y,height,clock+.32*h)
 // A single finished illustration per golfer for the tall pennants.
 const [u,v,w,d]=spriteBook.portraits[h],width=height*w/d
 inkCel(h,spriteBook.roster,u,v,w,d,x-width/2,y-height,width,height)
}
function bannerHit(dx,dy){
 const x=abs(dx)
 return x<=bannerWidth/2&&dy>=0&&dy<=bannerHeight-x*.52
}
// Cache each banner state at double resolution. The full-size
// portraits need filtering only once, even at high display densities.
const bannerCache=[]
function paintBanner(id,x,top,focus,preview=null){
 const key=preview?'preview'+preview.name:id*2+Number(focus)+16*Number(suited(id)),w=bannerWidth+56,h=bannerHeight+58
 const pic=bannerCache[key]??=make(w*2,h*2,()=>{
  c.scale(2,2);c.translate(w/2,22);bannerFace(id,focus,preview)
 })
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(pic,round(x-w/2),round(top-22)-(focus?7:0),w,h)
 c.restore()
}
function bannerFace(id,focus,preview){
 const w=bannerWidth,h=bannerHeight
 const [name,bonus,,color]=preview?[preview.name,preview.title,'',preview.glow]:golfers[id]
 // Sewn pennants share the same outline as their pointer regions.
 const [light,base,shadow]=preview?.palette||[['#fd4f23','#c32a23','#650e25'],['#9edb3d','#348437','#0b4037'],['#be6af8','#8233c8','#3a165f'],['#33dcd0','#157369','#103446'],['#ff9a27','#ac411c','#601923'],['#f47bdd','#852eb4','#310e62'],['#ff9c38','#b4301c','#581533'],['#6d9ffa','#214490','#120e35']][id]
 const shape=p=>[-w/2+p,p,w/2-p,p,w/2-p,h-70-p*.62,0,h-p,-w/2+p,h-70-p*.62]
 c.save()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.save();c.translate(1,6);poly(shape(-3),'#39142485');c.restore()
 poly(shape(-3),'#281126');poly(shape(1),focus?'#fff8bf':'#ee9f29')
 poly(shape(5),'#ffe87a');poly(shape(10),'#462032');poly(shape(13),base)
 c.save();c.clip()
 poly([-130,52,0,165,142,241,137,455,0,487,-140,443],shadow)
 for(let i=0;i<23;i++){
  const a=i*TAU/23,d=330
  poly([0,164,d*cos(a),164+d*sin(a),d*cos(a+.14),164+d*sin(a+.14)],light+'57')
 }
 poly([-127,310,0,328,127,303,127,438,0,498,-127,438],shadow)
 poly([-127,19,-52,13,118,13,-58,23,-98,34,-118,70],light)
 c.setLineDash([6,5]);poly(shape(19),'#ffffff01');brush(1.8,'#ffe59999');c.restore()
 const foot=304,height=preview?.height||[254,275,265,263,269,257,261,271][id]
 glow(0,174,130,color+(focus?'75':'47'))
 const radius=preview?72:[70,77,53,69,84,89,97,76][id]
 oval(1,foot,radius+6,9,'#180b152f')
 oval(1,foot,radius,5,'#140b185e')
 c.save()
 c.shadowColor='#16070b9c';c.shadowOffsetY=3;c.shadowBlur=5
 if(preview){
  const photo=assets[221],[left,right]=preview.crop
  const width=(right-left)*height/photo.height
  c.drawImage(photo,left,0,right-left,photo.height,-width/2,foot-height,width,height)
 }else displayGolfer(id,0,foot,height,true)
 c.restore()
 rect(-94,321,188,2,grad(-94,0,94,0,['#ffcb6000','#ffdf86','#ffcb6000']))
 dia(0,322,5,'#ffe08f')
 c.shadowColor='#1e0912';c.shadowBlur=3;c.shadowOffsetY=2
 signText(name.toUpperCase(),0,351,31,196,'#fff4cb','#240e25',true)
 signText(bonus,0,385,19,194,'#ffedaa','#300e20')
 c.shadowBlur=0;c.shadowOffsetY=0
 const key=435
 ring(0,key,18,18,'#55301c','#301b27',2)
 ring(0,key,16,16,focus?'#fff4ad':'#e8ae52',focus?'#ffce60':'#241829',2)
 if(preview){
  c.beginPath();c.arc(0,key-4,5.2,PI,2*PI);brush(3,'#ffd680')
  box(-8,key-4,16,13,grad(0,key-4,0,key+9,['#fff8b5','#f29d2a']),2)
  oval(0,key+1.5,2,2,'#603022');rect(-1,key+2,2,4,'#603022')
 }else txt(String(id+1),0,key,19,focus?'#58200f':'#ffe4a3','center',1)
 if(focus){
  for(let sign of [-1,1]){
   dia(30*sign,key,5,'#ffda68')
   star(121*sign,15,11,'#fffdcc')
   star(121*sign,15,6,'#ffffff')
  }
 }
 c.restore()
}

// Decorative banners only. Neither the portraits nor the locks are buttons.
function newcomerPanel(panel){
 const m=W/2,y=panel(1012,796,'New golfers')
 for(const [i,profile] of upcomingGolfers.entries()){
  const x=m+(i-(upcomingGolfers.length-1)/2)*309
  paintBanner(null,x,y+99,false,profile)
  for(const [j,line] of profile.detail.entries())paperHeading(line,x,y+627+j*29,21,275,'center',j?bookInk:bookRed)
 }
 rule(m-425,y+689,850)
 txt('These two golfers are preview illustrations.',m-223,y+733,17.5,bookTeal)
 btn(m+17,y+707,242,53,'Golfer gallery',visitGallery,true,19,'A')
 btn(m+272,y+707,161,53,'Back',closeMenu,false,19,'Esc')
}
function chooseGolferPanel(panel){rosterChoice(panel)}
