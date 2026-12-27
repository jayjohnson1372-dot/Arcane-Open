// Carved round deals. A few immutable rims are shared by the entire tree.
// The moving aura, price, selection, and light in the carving are live.
const stoneRadius=162,stoneThroat=131
const stoneCarvings=new Map()
function stoneFern(x,y,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
 const leaf=(dx,dy,t,s,light)=>{
  c.save();c.translate(dx,dy);c.rotate(t);c.scale(s,s)
  tracePiece([0,0,[-14,-10,-9,-25,1,-33],[3,-24,15,-15,0,0]])
  flood(light?'#76ad26':'#398636');brush(2.6,'#112628')
  tracePiece([-1,-2,[-10,-13,-7,-20,1,-31],[-4,-19,4,-15,-1,-2]])
  flood(light?'#dbdf46':'#9aba33')
  ln(-1,-3,1,-19,'#27522e',1.2)
  c.restore()
 }
 leaf(4,2,1.3,.91,false);leaf(3,1,.48,1.13,true)
 leaf(-3,4,-1.25,.79,false);leaf(-1,4,-.53,.92,true);leaf(2,4,1.83,.6,true)
 c.restore()
}
function stoneBlank(tile){
 const id=tile%4
 if(stoneCarvings.has(id))return stoneCarvings.get(id)
 const blank=make(744,744,()=>{
  const roll=rng(51200+id*233907)
  c.scale(2,2);c.translate(186,186);c.lineCap=c.lineJoin='round'
  const n=52,pts=[],rim=[],face=[],front='#12111e'
  for(let j=0;j<n;j++){
   const a=(j+roll()*.49)*TAU/n
   const r=stoneRadius+roll()*3-1-(j%12===8?6:0)
   for(const [seq,radius] of [[pts,r],[rim,r-7-roll()*6],[face,stoneThroat+roll()*5+3]]){
    seq.push([radius*cos(a),radius*sin(a)])
   }
  }
  const shell=pts.flat()
  c.save();c.translate(2,8)
  c.shadowColor='#060718aa';c.shadowBlur=14;c.shadowOffsetY=6
  poly(shell,front);brush(6,front);c.shadowBlur=0;c.shadowColor='#0000'
  poly(shell,grad(-172,25,182,2,['#474359','#2e273c','#513d49','#241c2b','#4a3e58']))
  c.restore()
  // Deep lower lip and angular planes cut across the sunlit bevel.
  poly(shell,'#655867');brush(4.5,front)
  for(let j=0;j<n;j++){
   const i=(j+1)%n,a=j*TAU/n
   const q=clamp(floor((1-cos(a+.92))*2.65+roll()*1.7),0,6)
   const tint=['#f9edc9','#e3d7b4','#bbb8ab','#948f96','#797688','#5a5a70','#413c54']
   const side=['#b3a99e','#aaa7a2','#9593a1','#8b8791','#7a798a','#736c80','#646079']
   poly([...pts[j],...pts[i],...rim[i],...rim[j]],tint[q]);brush(1,tint[q])
   poly([...rim[j],...rim[i],...face[i],...face[j]],side[q]);brush(1,side[q])
   if(roll()>.37)poly([...rim[i],...face[j],...face[i]],roll()>.5?'#3b375c33':'#fff8d821')
   if(q<3)ln(...pts[j],...pts[i],'#fff7d7',2)
   else if(q>4)ln(...pts[j],...pts[i],'#29253c',2.5)
  }
  poly(face.flat(),'#322e46');brush(3,front)
  // Taper the cracks along the chipped rim.
  for(const j of [2,8,14,21,29,34,42,46,49]){
   const a=(j+id*.6)*TAU/n
   c.save();c.rotate(a)
   const k=roll()>.45?1:-1;c.scale(1,k)
   const chip=[163,-5,153,2,147,0,139,6,134,9,146,3,156,6,163,3]
   c.save();c.translate(0,2);poly(chip,'#e5d2b4a0');c.restore()
   poly(chip,'#302839');poly([154,4,149,10,150,18,147,10,151,4],'#302839')
   poly([160,-2,154,2,160,1],'#696276');c.restore()
  }
  for(let j=0;j<170;j++){
   const a=roll()*TAU,r=137+roll()*17,px=r*cos(a),py=r*sin(a)
   const s=roll()*2.5+.55
   poly([px-s,py,px+.3*s,py-.63*s,px+s,py+.26*s,px,py+.57*s],j%3?'#1e192c69':'#ffedc170')
  }
  // A sunken face, worn smooth in the middle, with a few chips around it.
  ring(0,0,stoneThroat+2,stoneThroat+2,'#201723',grad(-60,-140,70,160,['#242238','#4f5368','#33364a','#342d40']),3)
  c.save();c.clip()
  for(let j=0;j<130;j++){
   const a=TAU*roll(),r=132*sqrt(roll()),x=r*cos(a),y=r*sin(a),k=roll()*12
   poly([x-k,y,x+3,y-k*.38,x+k,y-k*.1,x+2,y+k*.48],j%2?'#f5efcf0e':'#08133013')
  }
  c.restore()
  for(const [v,l,s] of [[3.95,.34,.79],[.78,.24,.68],[2.64,.18,.54],[5.22,.20,.42]]){
   const a=v+(id-1)*.043
   c.save();c.rotate(a);c.translate(157,0)
   for(let j=0;j<11;j++){
    const y=(j-5)*5.8,x=roll()*6-.023*y*y,r=(4+roll()*7)*s
    oval(x,y,r+1.9,r*.8+1.5,'#19212b')
    oval(x,y,r,r*.75,j%3?'#436b2f':'#275839')
    oval(x+1,y+1,r*.7,r*.49,'#81a433')
    oval(x+1,y+2,r*.5,r*.23,'#c1d54b')
   }
   stoneFern(0,0,PI*.5+l,s)
   c.restore()
  }
 })
 stoneCarvings.set(id,blank)
 return blank
}
function stoneSetting(kind,lit){
 const [edge,shine]=woodColors[kind],tile=woodStyles[kind].tile
 c.drawImage(stoneBlank(tile),-186,-186,372,372)
 ring(0,0,133,133,'#100e21',null,8)
 ring(0,0,133,133,edge,null,lit?4.5:3.1)
 ring(0,0,133,133,shine,null,1.3)
 for(let j=0;j<16;j++){
  const a=TAU*j/16
  c.save();c.rotate(a);c.translate(146,0)
  if(!(j%4)){
   c.scale(1.16,.82)
   dia(0,0,15,'#241425');dia(0,0,12.4,'#f7cc78');dia(0,0,10,'#24162d')
   dia(0,0,8,edge);poly([-8,0,0,-8,4,-4,0,-1],shine)
   poly([0,8,8,0,0,0],'#35184d82');dia(-3,-3,2,'#fffad7')
  }else if(![2,7,10,13].includes(j)){
   c.rotate(PI/2)
   c.beginPath()
   for(const l of woodMarks[(j+tile)%woodMarks.length]){
    c.moveTo(l[0]*.67,l[1]*.73)
    for(let k=2;k<l.length;k+=2)c.lineTo(l[k]*.67,l[k+1]*.73)
   }
   brush(4,'#31263b');brush(2,lit?shine:'#c4b8a8')
  }
  c.restore()
 }
}
// Only the circular stone's lower carved segment spends gold. Rotate the
// mouse back into local coordinates so the clickable arc matches the art.
const runePayStart=68,runePayRadius=127
function woodPayment(pose,deal,stage){
 const {cx,cy,a}=pose,cs=cos(a),sn=sin(a)
 const w=2*sqrt(runePayRadius**2-runePayStart**2),h=runePayRadius-runePayStart
 const cyLocal=runePayStart+h/2,ax=cx-sn*cyLocal,ay=cy+cs*cyLocal
 const bw=w*cs+h*abs(sn),bh=h*cs+w*abs(sn)
 const inside=(px,py)=>{
  const x=px-cx,y=py-cy
  return y*cs-x*sn>=runePayStart&&x*x+y*y<=runePayRadius**2
 }
 const can=(stage?stage.purse:P.gold)>=deal.price
 const hot=stage?stage.paid:can&&zone(ax-bw/2,ay-bh/2,bw,bh,()=>payTree(deal),'',inside)
 return {can,hot}
}
function stonePayment(kind,price,can,hot,paid){
 const [edge,light]=woodColors[kind]
 function cap(inset,col){
  const s=runePayStart+inset,r=runePayRadius-inset,a=Math.asin(s/r)
  c.beginPath();c.arc(0,0,r,a,PI-a);c.closePath();flood(col)
 }
 c.save()
 cap(0,'#221221');brush(4,'#1b1223')
 cap(1.2,grad(0,69,0,128,can?['#fff9c5','#d18727','#ffeb84']:['#b09c81','#544758']))
 cap(3.7,grad(0,72,0,121,paid?['#206960','#173036','#12232f']:!can?['#514c52','#2e303e']:hot?['#f99b32','#b34816','#731f1d']:['#ab511d','#753013','#4c1f1f']))
 brush(1.7,'#3b1822')
 ln(-97,73.3,97,73.3,can?'#f9ba60':'#a59986',1.2)
 if(hot)glow(0,82,96,paid?edge+'69':'#ffc72857')
 const value=paid?'Paid '+price+' gold':can?'Pay '+price+' gold':price+' gold'
 const color=can?'#fff5cd':'#c4bbac'
 brassType(value,0,91,22,126,color)
 for(const s of [-1,1])dia(72*s,86,3.6,hot?light:can?'#ffcd61':'#978e87')
 c.restore()
}
const stoneVistas=new Map()
function stoneVista(kind){
 if(stoneVistas.has(kind))return stoneVistas.get(kind)
 const spec=woodStyles[kind]
 // A small 2x crop keeps the painted landscape at Retina resolution, so
 // the renderer does not need to resample the full atlas under every seal.
 const frame=make(524,270,()=>{
  c.translate(262,268);c.scale(2,2)
  c.beginPath();c.arc(0,0,129,PI,TAU);c.closePath();c.clip()
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  rect(-131,-134,262,135,grad(0,-130,0,-8,['#090e24',spec.ribbon[2],'#12192a']))
  if(treeCharms[kind])charmLandscape(kind,0,-127,260,132)
  else if(suitStars[kind]){
   c.drawImage(assets[spriteBook.woodGrove],512*spec.tile+4,40,504,342,-131,-132,262,148)
   rect(-132,-131,264,131,'#06122959')
  }else c.drawImage(assets[spriteBook.woodOffer],4,512*(spec.tile-2)+4,1016,504,-130,-133,260,128)
 })
 if(stoneVistas.size>=5)stoneVistas.delete(stoneVistas.keys().next().value)
 stoneVistas.set(kind,frame)
 return frame
}
function stoneWindow(kind,hot,phase){
 const [edge]=woodColors[kind],spec=woodStyles[kind]
 const time=reduceIdle.matches?0:clock
 c.save()
 // The carved lip masks the suit and the wings. Only a bright hover
 // wash can spill beyond the outer stone and needs a live clip.
 if(hot){c.beginPath();c.arc(0,0,129,PI,TAU);c.closePath();c.clip()}
 c.imageSmoothingQuality='low'
 c.drawImage(stoneVista(kind),-131,-134,262,135)
 if(treeCharms[kind])charmPanel(kind,0,-127,132,time+phase,hot)
 else if(suitStars[kind])
  woodSuit(kind,0,-67,kind==='rare'?139:kind==='uncommon'?149:155,time+phase,hot&&!reduceIdle.matches)
 for(let i=0;i<4;i++){
  const px=[66,-71,92,-83][i],py=[-79,-51,-32,-74][i]
  woodLight(px,py,(time+phase)*2.3+5*i,hot?7:4,spec.dust)
 }
 if(hot)glow(0,-62,117,edge+'55')
 c.restore()
}
// One frame for the fixed carving, text, banner and price. Cut out the
// lunette so the suit animation can run underneath. Keep payment hit tests
// live and never store a callback or an offer object in the art cache.
const stoneFaces=new Map()
function carvedFace(kind,price,can,hot,paid){
 const spec=treeDeals[kind],style=woodStyles[kind]
 const key=[kind,price,can,hot,!!paid].join('/')
 let face=stoneFaces.get(key)
 if(face)return face
 if(stoneFaces.size>=7)stoneFaces.delete(stoneFaces.keys().next().value)
 face=make(744,744,()=>{
  c.translate(372,372);c.scale(2,2)
  c.lineJoin=c.lineCap='round'
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.save()
  c.beginPath();c.rect(-186,-186,372,372);c.moveTo(-128.7,0)
  c.arc(0,0,128.7,PI,TAU);c.closePath();c.clip('evenodd')
  stoneSetting(kind,hot)
  c.restore()
  if(!paid)woodRibbon(0,-3,spec,style.ribbon)
  for(let j=0;j<2;j++){
   const y=30+j*22
   ledgerText(spec.lines[j],0,y+1.4,19,'#0f0d19','center',0,700,212)
   ledgerText(spec.lines[j],0,y,19,'#fff1cc','center',0,700,212)
  }
  stonePayment(kind,price,can,hot,paid)
 })
 stoneFaces.set(key,face)
 return face
}
function woodQuote(deal,i,pose,stage=null){
 const {cx,cy,a}=pose
 const kind=deal.kind
 c.save();c.translate(cx,cy);c.rotate(a)
 c.lineJoin=c.lineCap='round'
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(stage)c.scale(stage.scale,stage.scale)
 const {can,hot}=woodPayment(pose,deal,stage)
 if(!stage?.paid)woodAura(kind,i*2.4,hot,can)
 stoneWindow(kind,hot,i*2)
 c.imageSmoothingQuality='low'
 c.drawImage(carvedFace(kind,deal.price,can,hot,stage?.paid),-186,-186,372,372)
 c.restore()
}
