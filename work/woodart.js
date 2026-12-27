// The back is a real playing card, drawn above the painted glade. Only the
// number and tier are public before purchase. No need to roll the cards here.
const woodStyles={
 dawn:     {tile:5,ribbon:['#ffba47','#b9541d','#702715'],dust:'#ffef7b'},
 surge:    {tile:6,ribbon:['#ff7760','#b32332','#641432'],dust:'#ffa590'},
 still:    {tile:7,ribbon:['#37cad6','#116fa2','#153469'],dust:'#9effff'},
 well:     {tile:8,ribbon:['#ee90e5','#8e3783','#46154e'],dust:'#ffb5ff'},
 briar:    {tile:9,ribbon:['#93cc37','#3a821c','#155239'],dust:'#cdff7d'},
 common:   {tile:0,ribbon:['#e6a047','#a15324','#683117'],dust:'#ffdf7d'},
 uncommon: {tile:1,ribbon:['#7facc1','#466b82','#193448'],dust:'#cfffff'},
 rare:     {tile:2,ribbon:['#357ee4','#1548ab','#15265c'],dust:'#76ddff'},
 transform:{tile:2,ribbon:['#a778dd','#6d3896','#3d1652'],dust:'#eeb4ff'},
 copy:     {tile:3,ribbon:['#32bbc6','#087488','#073143'],dust:'#7fffff'},
 fresh:    {tile:4,ribbon:['#dd6930','#b02d22','#641f19'],dust:'#ffd45f'}
}
function woodLight(x,y,t,size,tint){
 const r=size*(.52+.48*sin(t))
 if(r<.2)return
 glow(x,y,r*3.3,tint+'9f')
 star(x,y,r,'#fff9ce')
}
// Only the two still camera positions get baked. While a stone moves
// to the centre, keep the original continuous pullback and the same ink.
let grovePanel=null,grovePanelKey=''
function woodView(x,y,fraction){
 c.translate(x+664,y+12)
 c.scale(1.048-.328*fraction,.95-.322*fraction)
 c.translate(-768,0)
}
function paintWood(x,y,fraction){
 const w=1328,h=804,sx=1.048-.328*fraction,sy=.95-.322*fraction
 c.save()
 ledgerFrame(x,y,w,h,false,false,1)
 box(x+8,y+8,w-16,h-16,'#2e170b',12);brush(2,'#e6a049')
 box(x+12,y+12,w-24,h-24,'#163526',10);brush(2,'#ffe092')
 c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 woodView(x,y,fraction)
 const scene=assets[spriteBook.heartwood]
 if(fraction>0){
  // Keep the guardian intact. The illustration's side trees and foreground
  // are the expandable margins of this frame, outside the hero's silhouette.
  const X=[0,401,1135,1536],Y=[0,616,1024]
  const edge=min(0,768-652/sx)
  const dx=[edge,401,1135,1536-edge],dy=[0,616,max(1024,780/sy)]
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   c.drawImage(scene,X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j],
    dx[i]-.5,dy[j]-.5,dx[i+1]-dx[i]+1,dy[j+1]-dy[j]+1)
  }
 }else c.drawImage(scene,0,0,1536,1024)
 // Keep the magic and offer stones luminous over the dusk forest.
 c.globalCompositeOperation='multiply'
 rect(-320,0,2176,1280,grad(271,0,385,1040,['#eeb9ef','#b7abed','#9c92dc','#8984ce']))
 c.globalCompositeOperation='source-over'
 rect(-320,0,2176,1280,grad(768,0,706,1000,['#89244833','#2819491c','#12114657']))
 glow(767,408,334,'#1a889823')
 c.restore()
}
function woodBase(fraction){
 const width=round(1348*canvas.width/W),height=round(824*canvas.height/H)
 const key=width+'x'+height+'/'+fraction
 if(!grovePanel||key!==grovePanelKey){
  grovePanel=make(width,height,()=>{
   c.scale(width/1348,height/824)
   paintWood(10,10,fraction)
  },grovePanel)
  grovePanelKey=key
 }
 return grovePanel
}
function woodScene(x,y,three,t,pullback=0){
 const fraction=three?1:pullback,w=1328
 c.save()
 if(fraction===0||fraction===1){
  c.imageSmoothingEnabled=false
  c.drawImage(woodBase(fraction),x-10,y-10,1348,824)
 }else paintWood(x,y,fraction)
 c.beginPath();c.rect(x+12,y+12,1304,780);c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
 c.save();woodView(x,y,fraction)
 guardianLights(t,!treeHere()?.done||!!woodFinish,false,true)
 for(let j=0;j<24;j++){
  const u=195+j*181%1143+20*sin(t+j),v=141+j*179%600+10*cos(1.5*t+j)
  if(abs(u-766)>107||v<301)woodLight(u,v,t*1.7+j,5.7,'#ffcd51')
 }
 if(!reduceIdle.matches)for(let j=0;j<7;j++){
  const p=(t*(.146+.014*(j%3))+.374*j)%1
  const s=j%2?1:-1
  c.save();c.globalAlpha=sin(PI*p)**.68
  const beat=wingBeat[floor(p*24+j)%6]
  windCel(2,beat,764+s*(116+(j*79%162)+52*sin(6*p+j*2)),179+j*37%132+368*p,19+j%3*3,p*6.7+j)
  c.restore()
 }
 c.restore()
 rect(x+10,y+632,w-20,172,grad(0,y+632,0,y+804,['#06192700','#08172338','#061623a8']))
 c.restore()
}
// Hand-lettered display caps. These contours travel with the game so the
// offer names render identically with or without macOS display fonts.
const woodCaps={
 B:[86,'M0 0Q16 3 41 0C78 -4 89 28 63 45C100 57 81 104 38 100H0L11 89V11ZM33 12V41C63 41 67 8 33 12ZM33 53V88C68 92 73 51 33 53Z'],
 D:[93,'M-1 0H38C104 -1 103 99 38 100H-1L11 88V11ZM33 12V87C76 86 72 10 33 12Z'],
 F:[74,'M0 0H57L66 -4L71 28Q58 10 33 13V45H46L57 34V66L46 56H33V88L48 100H0L11 89V11Z'],
 P:[85,'M0 0H45C96 -2 89 62 39 60H33V89L48 100H0L11 89V11ZM33 12V47C67 51 68 9 33 12Z'],
 S:[78,'M69 -4L71 30C42 -4 5 17 43 35C112 65 54 126 10 96L3 102L1 68C31 102 67 79 35 63C-16 37 4 -12 58 2Z'],
 U:[94,'M-1 0H44L33 11V63C33 94 66 93 66 62V12L54 0H94L82 12V65C82 113 11 114 11 65V12Z'],
 W:[121,'M-2 0H40L30 9L43 61L62 -6L83 62L97 10L86 0H122L111 12L83 104L59 39L36 104L10 12Z'],
 A:[89,'M-3 100Q5 95 11 78L44 -6L80 83Q83 93 92 100L49 100Q63 94 53 74L25 74Q14 97 30 100ZM29 62H49L39 33Z'],
 C:[81,'M74 -4L72 33Q55 0 35 17C13 37 24 88 52 88Q69 88 80 65L75 99L68 95C-12 134 -23 -30 67 3Z'],
 E:[76,'M0 0L59 0L68 -4L71 27Q64 11 32 13V43Q51 44 61 32L59 65Q49 53 32 55V86Q55 94 77 69L69 103Q51 98 0 100L10 91V9Z'],
 G:[90,'M79 -5L76 30C46 -9 16 19 26 62Q32 92 59 88V61L44 50H92L80 60V92Q63 105 38 101C-12 93 -12 6 41 0Q56 -4 71 4Z'],
 H:[96,'M0 0H44L33 11V42H64V11L53 0H96L86 10V90L96 100H53L64 89V55H33V89L44 100H0L11 90V10Z'],
 I:[44,'M22 -7L34 5L22 16L10 5ZM0 19Q23 25 44 19L33 30V89L44 100H0L11 89V30Z'],
 L:[72,'M-2 0H48L33 11V85Q55 95 74 67L65 105C51 96 24 100 -1 100L11 90V11Z'],
 M:[114,'M-1 100Q7 94 8 84L15 11L4 0H37L59 57L82 0H111L101 10L108 89L116 100H73L85 90L80 32L51 104L25 34L20 88L32 100Z'],
 N:[96,'M0 100Q12 93 12 84V14L-1 0H31L71 59V14L59 0H97L86 13V103L26 32V85L38 100Z'],
 O:[89,'M5 48Q5 14 45 -4Q85 10 85 50Q85 83 45 104Q5 89 5 48ZM43 10Q24 24 28 55Q29 79 47 90Q67 75 62 43Q59 18 43 10Z'],
 R:[91,'M0 0Q18 2 44 0C91 -5 91 43 60 52C78 61 71 91 98 106C59 107 57 78 48 65Q44 58 33 58V90L44 100H0L11 90V11ZM33 12V47C65 49 65 7 33 12Z'],
 T:[84,'M5 -5Q33 3 80 -4L84 29Q73 10 53 13V90L65 100H19L31 89V13Q11 11 0 29Z'],
 V:[86,'M-2 0H41L31 9L50 66L69 10L57 0H89L80 10L43 105L7 10Z'],
 Y:[84,'M-3 0H39L30 9L47 42L63 10L53 0H87L77 11L54 55V88L66 100H18L31 88V56L6 10Z']
}
const woodSigns=new Map()
function woodName(title,r){
 if(!woodSigns.has(title)){
  const letters=Array.from(title.toUpperCase())
  const cuts=letters.map((ch,i)=>{
   const [w,d]=woodCaps[ch],scale=i===0?1.32:i===letters.length-1?1.13:1
   return {path:new Path2D(d),w:w*scale,scale}
  })
  const spacing=5,n=cuts.reduce((a,l)=>a+l.w+spacing,-spacing)
  const scale=min(.209,(r*2-37)/n)
  const sign=make(690,126,()=>{
   c.scale(3,3);c.translate(115,19.3)
   c.lineCap=c.lineJoin='round'
   for(let pass=0;pass<3;pass++){
    let x=-n/2
    for(const l of cuts){
     const d=(x+l.w/2)/n,s=scale*l.scale
     c.save();c.translate(x*scale,4.4*d*d+(pass?0:1.35))
     c.scale(s,s);c.translate(0,-50)
     if(pass<2){
      c.lineWidth=(pass?2.05:2.8)/s
      c.strokeStyle=pass?'#351629':'#220a20cc';c.stroke(l.path)
     }else{
      c.fillStyle=grad(0,-4,0,100,['#fff2aa','#fffedf','#ffe693','#ffbd4e'])
      c.fill(l.path,'evenodd')
     }
     c.restore();x+=l.w+spacing
    }
   }
  })
  woodSigns.set(title,sign)
 }
 c.drawImage(woodSigns.get(title),-115,-21,230,42)
}
// A small curved silk banner with twin gold clasps.
function woodRibbon(cx,y,spec,palette){
 const r=spec.title.length>8?101:spec.title.length>5?91:74
 c.save();c.translate(cx,y)
 c.lineJoin='round'
 const [hi,fill,dark]=palette
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  poly([r-17,-10,r+11,-11,r+5,5,r+11,22,r-19,19,r-17,6],dark);brush(2,'#271420')
  poly([r,-8,r+7,-8,r+2,5,r+7,18,r-11,16,r-2,13],fill)
  poly([r-17,10,r,17,r-14,24],dark);brush(1.7,'#30151a')
  c.restore()
 }
 function band(offset){
  const p=r-offset,v=18.5-offset
  c.beginPath()
  c.moveTo(-p,-v+1);c.quadraticCurveTo(0,-v-6,p,-v+1)
  c.lineTo(p,v+1);c.quadraticCurveTo(0,v-4,-p,v+1);c.closePath()
 }
 band(0);flood(grad(0,-22,0,20,['#fff8aa','#ffc54c','#8c4519','#fdb94a']));brush(2.1,'#331612')
 band(2.3);flood(grad(0,-20,0,17,[hi,fill,fill,dark]));brush(1,'#371820')
 for(let i of [-1,1]){
  star((r-11)*i,0,5,'#45160c')
  star((r-11)*i,-.5,4,'#fff1a5')
 }
 woodName(spec.title,r)
 c.restore()
}

function woodSuit(kind,u,v,size,t,hot){
 const n=treeDeals[kind].n,m=(n-1)/2,wide=n===2?113:n===3?99:84
 const split=n===2?102:n===3?79:59
 c.save();c.translate(u,v);c.scale(size/260,size/260)
 const tremor=reduceIdle.matches?0:sin(t*1.6)*2.4
 oval(0,78,87,8,'#10082230')
 for(let i=0;i<n;i++){
  const d=i-m,angle=d*(n===2?.33:.222)
  c.save();c.translate(d*split,-7+8*d*d+tremor-(hot?4:0))
  c.rotate(angle)
  box(-wide/2,5-wide*.7,wide,wide*1.4,'#1a131778',10)
  dealBack(wide,wide*1.4,kind)
  c.restore()
 }
 c.restore()
}
// The outer runes move separately from the inscribed stone.
const woodColors={
 dawn:['#f6ac16','#fff6ad'],surge:['#ff334a','#ffb584'],still:['#10b0ed','#c2ffff'],
 well:['#e13ebb','#ffcef4'],briar:['#60cb1c','#e5ff90'],
 common:['#ff7812','#ffe37a'],uncommon:['#a8c5f4','#ffffff'],rare:['#1963ff','#65eaff'],
 transform:['#a230ff','#ffadff'],copy:['#00c796','#86fff6'],fresh:['#ff3029','#ffcd70']
}
// Angular strokes in a local -6..6 by -9..9 grid. Forks, compass points,
// leaves and small lozenges repeat the motifs in the gold filigree.
const woodMarks=[
 [[0,9,0,-9],[-6,-6,0,1,6,-6]],
 [[0,-9,6,-2,0,5,-6,-2,0,-9],[-4,9,0,5,4,9]],
 [[-5,9,5,1,-5,-8,-5,9],[4,-7,1,-3]],
 [[-6,-7,6,7],[-6,7,6,-7],[0,-9,0,9]],
 [[-6,8,0,-8,6,8],[0,-1,0,9]],
 [[-5,-8,-5,9,5,-9,5,8]],
 [[-5,-9,5,-2,-5,3,5,9]],
 [[0,9,0,-9],[-6,1,0,-6,6,1],[-4,7,0,1,4,7]],
 [[-6,-3,0,-9,6,-3,0,3,-6,-3],[0,3,0,9]]
]
function woodSigil(id,x,y,slant,sz,edge,shine){
 c.save();c.translate(x,y);c.rotate(slant);c.scale(sz,sz)
 c.beginPath()
 for(const line of woodMarks[id%woodMarks.length]){
  c.moveTo(line[0],line[1])
  for(let i=2;i<line.length;i+=2)c.lineTo(line[i],line[i+1])
 }
 c.lineCap=c.lineJoin='round'
 brush(6,edge+'40');brush(3.7,edge);brush(1.8,shine)
 c.restore()
}
const woodSeals=new Map()
function woodSeal(kind){
 if(woodSeals.has(kind))return woodSeals.get(kind)
 const [edge,shine]=woodColors[kind]
 const plate=make(920,920,()=>{
  c.translate(460,460);c.scale(2,2)
  const r=189
  const fade=c.createRadialGradient(0,0,131,0,0,226)
  for(const [at,a] of [[0,'00'],[.33,'90'],[.52,'d6'],[.69,'c6'],[.83,'52'],[1,'00']])fade.addColorStop(at,edge+a)
  oval(0,0,226,226,fade)
  ring(0,0,r,r,'#02071c93',null,26)
  ring(0,0,r,r,edge+'59',null,23)
  for(const radius of [175,203]){
   ring(0,0,radius,radius,edge+'99',null,9)
   ring(0,0,radius,radius,edge,null,4)
   ring(0,0,radius,radius,shine,null,1.65)
  }
  for(let j=0;j<36;j++){
   const a=j*TAU/36,b=a+PI/36
   const x=r*cos(a),y=r*sin(a)
   glow(x,y,22,edge+'b6')
   if(j%9===0){
    c.save();c.translate(x,y);c.rotate(a)
    poly([-12,0,0,-9,12,0,0,9],'#121837');brush(1.6,shine)
    star(0,0,6.5,shine);c.restore()
   }else woodSigil(j+woodStyles[kind].tile,x,y,a+PI/2,1,edge,shine)
   dia(r*cos(b),r*sin(b),2.1,shine)
  }
  for(let j=0;j<12;j++){
   const a=j*PI/6
   c.beginPath();c.arc(0,0,209,a+.067,a+PI/6-.067);brush(1.35,shine+'b3')
   dia(209*cos(a),209*sin(a),3.1,shine)
  }
 })
 if(woodSeals.size>=5)woodSeals.delete(woodSeals.keys().next().value)
 woodSeals.set(kind,plate)
 return plate
}
function woodAura(kind,phase,focused,affordable,spin=0,speed=0){
 const [edge,shine]=woodColors[kind]
 const t=reduceIdle.matches?0:clock
 const intensity=reduceIdle.matches?.65:.5+.5*sin(t*2.18+phase)
 c.save()
 c.globalAlpha*=affordable?focused?1:.82+.16*intensity:.37
 const dir=phase===2.4?-1:1
 c.rotate(dir*(t*.061+spin)+phase)
 // A 2x sprite only needs bilinear sampling for a rotating light trail.
 c.imageSmoothingQuality='low'
 c.drawImage(woodSeal(kind),-230,-230,460,460)
 if(affordable){
  c.globalCompositeOperation='screen'
  if(focused){
   ring(0,0,190,190,edge+'58',null,33)
   ring(0,0,204,204,shine+'de',null,2.2)
  }
  // Three short light trails make acceleration readable even if the
  // runes pass between display frames. The ink stays sharp at full speed.
  if(speed>0)for(let j=0;j<3;j++)for(let k=0;k<8;k++){
   const a=j*TAU/3+t*.27+phase-dir*(k+1)*.046*speed
   const dx=203*cos(a),dy=203*sin(a)
   glow(dx,dy,21-k*1.6,edge+'aa')
   oval(dx,dy,5-k*.48,5-k*.48,shine+'be')
  }
  for(let j=0;j<12;j++){
   const a=j*PI/6+t*.27+phase
   const u=203*cos(a),v=203*sin(a)
   if(j%4===0){
    glow(u,v,31,edge+'db');star(u,v,focused?10:6+intensity*1.8,shine);star(u,v,3,'#fffafb')
   }else woodLight(u,v,a*4.7+t,focused?7:4,shine)
  }
 }
 c.restore()
}
function woodPose(x,y,n,i){
 const d=i===0?-1:i===n-1?1:0,three=n===3
 return {cx:x+664+d*(three?422:433),cy:y+(d?(three?372:428):575),a:d*.063}
}
function treeInvitation(x,y,offers){
 const three=offers.length===3
 woodScene(x,y,three,reduceIdle.matches?0:clock)
 icon('coin',x+58,y+54,37)
 brassType(P.gold+' gold',x+87,y+54,24,246,'#fff4c8','left')
 brassType('One deal per visit',x+42,y+91,19,244,'#ffe6a6','left')
 ico('close',x+1242,y+29,leaveStall,'Close',48)
 c.save()
 c.beginPath();c.rect(x+13,y+13,1302,778);c.clip()
 for(const [i,deal] of offers.entries()){
  const pose=woodPose(x,y,offers.length,i)
  woodQuote(deal,i,pose)
  // Payment commits the visit. Let the player see how many owned copies
  // qualify before paying without exposing a mystery draft or a replacement.
  if(!treeCharms[deal.kind])continue
  const dx=mx-pose.cx,dy=my-pose.cy
  if(hypot(dx,dy)>stoneRadius)continue
  const count=treeIndices(deal.kind).length
  const eligible=count===1?'1 eligible card':count+' eligible cards'
  const line=deal.kind==='dawn'?P.deck.filter(a=>a.charm==='dawn').length+' of '+teeCharmLimit+' tee cards chosen':
   deal.kind==='surge'?'+'+treeBuffPercent+'% of base Distance':deal.kind==='still'?'−'+treeBuffPercent+'% of base Spread':'One enchantment per card'
  if(pose.a){
   woodCaption(eligible,pose.cx,pose.cy+222,313,20,'#ffe7a5')
   brassType(line,pose.cx,pose.cy+250,17,285,'#ffffe0')
  }else woodCaption(eligible+'    ·    '+line,pose.cx,pose.cy+189,553,19,'#ffedbd')
 }
 c.restore()
}

// Echo the offer's seal after paying without masking a card or the text
// below it. Keep it inside its own gutter even on the grid of eight.
function woodChosen(cx,y,w,h,small,selected){
 const kind=P.sale.wood.kind
 const [edge,shine]=woodColors[kind]
 const t=reduceIdle.matches?0:clock
 const pad=small?5:10
 c.save()
 c.globalAlpha*=selected?.97:.68
 for(let i=pad;i>=0;i--){
  box(cx-w/2-i,y-i,w+2*i,h+2*i,'#00000000',9+i*.5)
  brush(2.2,i===2?shine:i===3?edge:edge+(i<4?'b0':'55'))
 }
 if(!small)for(let s of [-1,1])for(let j=0;j<5;j++){
  const x=cx+(w/2+11)*s,v=y+h*(j+1)/6+sin(t*2+j)*1.6
  glow(x,v,14,edge+'a3')
  woodSigil(j+1,x,v,0,.64,edge,shine)
 }
 c.restore()
}
