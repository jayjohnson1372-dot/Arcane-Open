// Light a single hand-drawn frame. The two inward strips use this drawing's
// own alpha. They preserve its outline, even along small gaps in a club.
const litFigures=new Map(),figureBudget=16*1024*1024
let litBytes=0,figureGround=null,rimMask=null
function lightOnCourse(draw){
 const prior=figureGround
 const sun=preferences.environment===0?sunlight(.42):sunlight()
 const weather=screen==='reward'?'clear':S?.sky?.kind
 const soft=['cloud','rain','mist','drizzle','snow','storm'].includes(weather)?.58:1
 const {moon,dusk,gold,low}=sun
 figureGround={warm:round(gold*soft*6),cool:round((moon+.34*dusk)*4),length:low*soft,shade:soft*(1-.38*moon)}
 try{draw()}finally{figureGround=prior}
}
function modelInk(key,im,x,y,w,h,kind='field',dye=null){
 const env=kind==='field'?figureGround:null
 const indoor=kind==='lamp',fire=kind==='fire',warm=indoor||fire||kind==='brawl'?6:env?.warm||0,cool=env?.cool||0
 const flip=c.getTransform().a<0
 const tag=[key,kind,flip?1:0,warm,cool,dye,!!env].join('|')
 const hit=litFigures.get(tag)
 if(hit){litFigures.delete(tag);litFigures.set(tag,hit);return hit}
 // Use the original detail on the golfers and merchants. Dwarves are
 // seen only at tabletop scale, even on the large tavern medallion.
 const width=kind==='brawl'?min(410,w):w,height=round(width*h/w)
 const cel=make(width,height,()=>{
  c.imageSmoothingEnabled=width!==w;c.imageSmoothingQuality='high'
  c.drawImage(im,x,y,w,h,0,0,width,height)
  if(dye!=null)colourCel(dye,width,height)
 })
 const k=flip?-1:1,p=warm/6,m=cool/4
 const sunward=flip?width:0,away=width-sunward
 const ctx=cel.getContext('2d')
 ctx.save();ctx.globalCompositeOperation='source-atop'
 function veil(col,a){
  ctx.fillStyle=col;ctx.globalAlpha=a;ctx.fillRect(0,0,width,height)
 }
 // Cool reflected light under hems and a narrow warm light over the
 // shoulder. Keep faces and the centres of the painted details clear.
 const wash=ctx.createLinearGradient(sunward,height*.16,away,height*.81)
 wash.addColorStop(0,m>.55?'#90d6ff62':'#ffd47669')
 wash.addColorStop(.42,'#ffeab100')
 wash.addColorStop(.6,'#24154212')
 wash.addColorStop(1,'#1c0f51aa')
 veil(wash,.28+.22*p+.40*m)
 const lower=ctx.createLinearGradient(0,0,0,height)
 lower.addColorStop(0,'#29247600')
 lower.addColorStop(.52,'#22143600')
 lower.addColorStop(.89,'#10092b75')
 lower.addColorStop(1,'#0d0c2a86')
 veil(lower,.32+.14*p+.16*m)
 if(m)veil('#354085',.14*m)
 // A tinted negative of the frame, inset toward the light. One reusable
 // work surface. No full-frame pixel reads or per-tick blur filters.
 function rim(dx,dy,color,a){
  rimMask=make(width,height,()=>{
   rect(0,0,width,height,color)
   c.globalCompositeOperation='destination-out'
   c.drawImage(cel,dx,dy)
   // Leave one dark ink stroke around the lit edge. The outline matters
   // most on the smallest golfer, against snow and bright fairways.
   const line=max(1,round(height*.004))
   c.globalCompositeOperation='destination-in'
   c.drawImage(cel,dx<0?-line:line,dy<0?-line:line)
  },rimMask)
  ctx.globalAlpha=a;ctx.drawImage(rimMask,0,0)
 }
 const unit=max(1,round(height*.009))
 rim(3*k*unit,fire?-2*unit:2*unit,m>.55?'#8eacff':'#ffad3b',.11+.18*p+.12*m)
 rim(k*(unit+1),fire?-unit-1:unit+1,m>.55?'#d3f7ff':'#ffea9a',.19+.21*p+.24*m)
 rim(-k*(unit+1),unit+1,indoor?'#ffbe4f':'#83bfff',indoor?.42:.14+.16*m)
 ctx.restore()
 let shade=null
 if(env){
  const sw=ceil(width*.5),sh=ceil(height*.375)
  shade=make(sw,sh,()=>{
   c.imageSmoothingEnabled=true;c.drawImage(cel,0,0,sw,sh)
   c.globalCompositeOperation='source-in'
   rect(0,0,sw,sh,grad(0,0,0,sh,['#160b3600','#1a103f33','#1d113955','#130c2dc4']))
  })
 }
 const bytes=4*(width*height+(shade?shade.width*shade.height:0))
 const entry={cel,shade,bytes}
 if(bytes>figureBudget)return entry
 while(litBytes+bytes>figureBudget){
  const old=litFigures.keys().next().value
  litBytes-=litFigures.get(old).bytes;litFigures.delete(old)
 }
 litFigures.set(tag,entry);litBytes+=bytes
 return entry
}
function fieldInk(h,id,u,v,w,d,x,y,width,height){
 const {cel,shade}=modelInk([id,u,v,w,d].join('/'),assets[id],u,v,w,d,'field',suited(h)?h:null)
 if(shade){
  // Projection on the ground plane starts at the registered soles.
  // It belongs only to the course and clearing. Portraits have no floor.
  const sign=c.getTransform().a<0?-1:1
  c.save();c.globalAlpha*=.45*figureGround.shade
  c.transform(1,0,-sign*(.16+.42*figureGround.length),-.105-.056*figureGround.length,0,0)
  c.drawImage(shade,x,y,width,height);c.restore()
 }
 c.drawImage(cel,x,y,width,height)
}
function counterFigure(id,i,x,y,w,h){
 const {cel}=modelInk('host'+id+'/'+i,assets[id],i%3*512,[0,341,683][floor(i/3)],512,340,'lamp')
 c.drawImage(cel,x,y,w,h)
}
