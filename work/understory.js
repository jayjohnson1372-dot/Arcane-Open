// All trunks, including the ones on the far side of a rotated course, use
// the same foot position as the collision model. Planting is visual only.
const groundSplays=new Map(),coverStamps=new Map(),firShapes=new WeakMap()
function sprayIndex(x,y){return abs((round(x*37)^round(y*61))%19)}
function smallCover(n,x,y,w,flip=1){
 const src=assets[451]
 if(!src||w<.002)return
 let a=coverStamps.get(n)
 if(!a){
  const row=floor(n/4),upper=[78,408,739][row],h=[238,212,256][row]
  a=make(132,round(h*.367),()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(src,(n%4)*384+12,upper,360,h,0,0,132,c.canvas.height)
  })
  coverStamps.set(n,a)
 }
 const h=a.height/a.width*w
 c.save();c.translate(x,y);c.scale(flip,1);c.imageSmoothingEnabled=true
 c.drawImage(a,-.5*w,-h*.89,w,h);c.restore()
}
function mossBank(variant,frost){
 const id=variant+(frost?24:0)
 let im=groundSplays.get(id)
 if(im)return im
 im=make(332,162,()=>{
  c.translate(142,64);c.scale(177,177)
  const roll=rng(3991+variant*131)
  function patch(x,y,a,b,d,col){
   c.save();c.translate(x,y);c.rotate(d);c.scale(a,b)
   c.fillStyle=pineRadial(0,0,1,col);c.fillRect(-1,-1,2,2);c.restore()
  }
  patch(.23,.061,.84,.271,.13,frost?['#26417073','#44609255','#34528c00']:['#102a14ab','#123c155d','#17410a00'])
  // Sink the lower edge of the bark into a short bank of grass or snow.
  patch(-.086,.029,.34,.078,-.04,frost?['#31426996','#5375a843','#596ca100']:['#231e11a3','#4a420d6f','#454e1000'])
  patch(-.22,-.046,.27,.079,.27,frost?['#fff3c5a7','#ffeecc00']:['#c7b02b73','#acc42900'])
  // Flared highlights catch the far edge of a snowdrift or raised turf.
  for(let i=0;i<12;i++){
   const s=i%2?1:-1,x=s*roll()*.41,y=roll()*.157-.09,k=.076+roll()*.136
   patch(x,y,k,.29*k,s*.32,frost?['#f4fcffb8','#cff3ff00']:['#7292118f','#40550700'])
  }
  patch(0,.02,.47,.127,.01,frost?['#294479e2','#608db472','#86b5db00']:['#181a08f7','#2e4007b7','#39470400'])
  patch(.009,.015,.237,.06,.04,frost?['#1b315fe5','#45648c00']:['#171706f5','#1d2409aa','#1d240900'])
  for(let i=0;i<31;i++){
   const a=TAU*roll(),r=.12+.39*roll(),x=cos(a)*r,y=sin(a)*r*.26,s=.004+.014*roll()
   c.save();c.translate(x,y);c.rotate((roll()-.5)*1.6)
   c.beginPath();c.ellipse(0,.004,s,s*.5,0,0,TAU);flood(frost?'#58799e5e':'#21280d55')
   c.beginPath();c.ellipse(-.002,-.003,s*.9,s*.34,0,0,TAU);flood(frost?'#fcfaffcb':i%5?'#98bb397f':'#eeae30a9')
   c.restore()
  }
  for(let i=0;i<14;i++){
   const x=(roll()-.5)*.68,y=.012+.044*roll(),h=.011+roll()*.046
   if(frost)oval(x,y,h*.36,h*.12,'#f5fcffc4')
   else{
    poly([x-.009,y,x-.017,y-h*.83,x+.005,y-h*.35,x+.02,y-h,x+.011,y],i%3?'#446810c2':'#29491ccb')
    ln(x+.006,y-h*.48,x+.02,y-h,i%4?'#b9c23da6':'#fae87f9e',.006)
   }
  }
  const fill=[0,2,0,3,3,1,2,4,5,1,0,3,2,6,2,1,7,0,3]
  for(const s of [-1,1]){
   const k=roll(),q=variant+(s>0?1:0)
   if(k<.17)continue
   const n=frost?8+(q*3)%4:fill[q%19],w=.18+roll()*.19
   c.globalAlpha=.92
   smallCover(n,s*(.19+.12*roll()),.024+.045*roll(),w,s)
  }
 })
 groundSplays.set(id,im)
 return im
}
function woodlandFloor(x,y,w,v,icy,shade=0){
 if(!w)return
 const a=mossBank(v,icy)
 c.save();c.translate(x,y);c.scale(w/177,w/177)
 c.imageSmoothingEnabled=true
 if(shade===2)c.globalAlpha*=.61
 const pix=abs(c.getTransform().a)*177
 c.drawImage(sizedCrown(a,pix*1.87),-142,-64,332,162)
 c.restore()
}
// A few foreground blades cross the painted root edge. The anchors stay fixed
// as the top sways. Spring, autumn and snow share the same planting pattern.
function anchorGrass(v,w,icy,shade=0){
 if(!assets[451])return
 const side=v%2?1:-1
 c.save();c.globalAlpha*=shade===2?.58:.92
 const i=icy?(8+v%4):[0,3,2,0,1,0,3,7,0,2,3,0,3,2,6,3,0,4,2][v]
 const spread=(.173+.025*(v%4))*w
 smallCover(i,side*.09*w,(.067-.009*(v%4))*w,spread,side)
 if(v%3!==0)smallCover(icy?9:0,-side*.145*w,.062*w,.142*w,-side)
 c.restore()
}
// Shadow silhouette made from the crown in its original aspect ratio. This
// integrated layer is cached by texture, so a forest does not allocate per tick.
function castCanopy(pic,x,y,w,h){
 if(!pic)return
 let q=firShapes.get(pic)
 if(!q){
  q=make(134,128,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(pic,0,0,134,128)
   c.globalCompositeOperation='source-in'
   rect(0,0,134,128,grad(0,0,0,128,['#16283320','#17232145','#151b1c70']))
  })
  firShapes.set(pic,q)
 }
 c.save();c.transform(.77,.03,-.38,-.21,0,0)
 c.drawImage(q,x,y,w,h);c.restore()
}
const snowBrushes=new Map()
function snowCrown(a){
 const k=a.file+'/'+a.cx+'/'+a.cy
 let im=snowBrushes.get(k)
 if(!im){
  const sheet=assets[a.file],width=min(362,a.sw),height=round(width*a.sh/a.sw)
  im=make(width,height,()=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   c.drawImage(a.file===343?winterCutout(sheet):sheet,a.cx,a.cy,a.sw,a.sh,0,0,width,height)
   c.globalCompositeOperation='source-atop'
   rect(0,0,width,height,grad(0,0,width*.18,height,['#f6f6ff12','#accffc08','#385f9b24']))
  })
  snowBrushes.set(k,im)
 }
 return im
}
function understoryLink(){
 livingGrove.sort((a,b)=>a.y-b.y)
 const byRoot=new Map()
 for(const [i,t] of trees.entries())if(t.landscape)byRoot.set(round(t.x*32)+'/'+round(t.y*32),i)
 for(const p of livingGrove){
  p.vv=sprayIndex(p.x,p.y)
  p.link=p.shrub?undefined:byRoot.get(round(p.x*32)+'/'+round(p.y*32))
 }
}
function collarBank(surface){
 const island=map.name==='Kinglet Isle',lip=clamp(map.scale*10,1.65,3)/map.scale
 c.save();c.lineJoin='round'
 if(island){
  // The beach shares the non-water fringe in the same terrain mask.
  pineCurve(surface);brush(2*lip+7,'#a1fff7ab');brush(2*lip+3,'#103745');brush(2*lip+1,'#97632b')
  brush(2*lip-1,'#ffe3a1')
 }
 pineCurve(surface);brush(2*lip*(island?.76:1),'#305914')
 brush(2*lip*(island?.61:.78),'#73a313')
 const old=rand;rand=rng(map.seed+816)
 edgeDetail(shoreProfile(surface),6,(x,y,nx,ny)=>{
  const d=lip*.64
  oval(x+nx*d,y+ny*d,1.4,1.1,rand()<.48?'#eeff744a':'#33521565')
 })
 rand=old;c.restore()
}
function mowTexture(pts){
 const {x,y,w,h}=shoreProfile(pts)
 c.save()
 const frost=map.winter
 rect(x-36,y-42,w+72,h+84,grad(x,y,x+w*.62,y+h,frost?['#163b542a','#c0fff206','#0a413f2c']:['#7b80242a','#fedb3623','#25450c21']))
 // Soft, clipped edges keep the fairway a continuous playable silhouette.
 pineCurve(pts)
 brush(29,frost?'#efffff17':'#23550c14');brush(13,frost?'#ebffff17':'#16520b19')
 const r=rng(60922+round(pts[0][0]*21))
 const n=min(4000,round(w*h/150))
 for(let i=0;i<n;i++){
  const px=x+r()*w,py=y+r()*h
  ln(px,py,px+1+r()*2,py-r()*1.6,i%3?'#fffed92b':'#09340c1c',.68+r()*.55)
 }
 c.restore()
}
