// Reels in the two paintings' own coordinates. Build one small set of
// frames per effect, shared by every stop. No gameplay random numbers,
// scene-sized frame copies or per-frame texture reads.
let mistReel,lidReel,sunReel,pollenCel
function gladeReel(w,h,cols,rows,draw){
 // Store short independent cels. A software canvas can copy a source
 // surface in full even when asked for one tiny crop of a large sheet.
 return Array.from({length:cols*rows},(_,i)=>make(w,h,()=>{
  c.beginPath();c.rect(1,1,w-2,h-2);c.clip()
  draw(i,TAU*i/(cols*rows))
 }))
}
// Wisps wrap around the low mossy banks, leaving clear space down the
// centre for the face and the open diamond. Filaments run on two timings.
function mistSheet(){
 return gladeReel(232,80,6,8,(_,a)=>{
  for(let j=0;j<3;j++){
   const phase=a*(j===2?2:1)+j*2.25
   const x=23+17*cos(phase),y=53-11*j+4*cos(phase+1.1)
   const high=13*sin(phase),low=7*cos(phase-1.2)
   c.save();c.translate(x,y);c.scale(1-.07*j,1)
   const color=j===1?'#58d5bc':j===2?'#98eccc':'#69b8ab'
   const taper=grad(0,0,184,0,[color+'00',color+'45',color+'61',color+'35',color+'00'])
   c.beginPath();c.moveTo(0,4)
   c.bezierCurveTo(32,high-12,55,low+8,83,low-4)
   c.bezierCurveTo(112,low-16,157,6+high,184,-1)
   c.bezierCurveTo(145,2+high,131,10,89,low+6)
   c.bezierCurveTo(37,14+low,53,high-8,0,4)
   c.closePath()
   c.globalAlpha=.43+.17*cos(phase+.5)
   flood(taper)
   c.beginPath();c.moveTo(8,5)
   c.bezierCurveTo(36,high-8,57,low+11,89,low-1)
   c.bezierCurveTo(113,low-11,153,8+high,180,1)
   brush(.95,taper)
   c.restore()
  }
 })
}
function rootMist(t,strength,portrait){
 if(strength<.015)return
 mistReel??=mistSheet()
 c.save()
 c.globalAlpha*=strength
 c.globalCompositeOperation='screen'
 for(const side of [-1,1]){
  const i=(floor(t*9)+(side<0?0:19))%48
  c.save()
  c.translate(portrait?768:960,portrait?462:471)
  c.scale(side,1)
  if(portrait)c.drawImage(mistReel[i],13,-40,401,151)
  else c.drawImage(mistReel[i],-22,-87,603,281)
  c.restore()
 }
 c.restore()
}
// The lip of each hollow is stationary. Twelve small ink drawings drop
// across the lit area, so a blink never warps the face or the painting.
function lidSheet(){
 return gladeReel(64,42,6,2,i=>{
  const d=i/11
  c.beginPath();c.moveTo(3,1);c.lineTo(61,25);c.lineTo(61,26+6*d)
  c.bezierCurveTo(32,15+30*d,20,8+35*d,4,4+6*d)
  c.closePath();flood('#091811')
 })
}
function guardianShade(t,quiet,portrait){
 const u=t%8.7
 const blink=reduceIdle.matches?0:easeBetween(u,4.86,5.06)*(1-easeBetween(u,5.23,5.60))
 const shut=max(blink,quiet)
 if(shut<.001)return 1
 lidReel??=lidSheet()
 const i=round(shut*11)
 c.save()
 for(const side of [-1,1]){
  c.save()
  c.translate(portrait?(side<0?714:819):(side<0?884:1055),portrait?323:262)
  c.scale(-side*(portrait?.58:1),portrait?.62:1)
  c.drawImage(lidReel[i],0,0,64,42)
  c.restore()
 }
 if(quiet){
  // Let a trace of the rune remain after the exchange.
  c.globalAlpha*=quiet*.7
  c.translate(portrait?767:960,portrait?462:471)
  if(portrait)c.scale(.63,.63)
  oval(0,0,33,50,'#071d19')
 }
 c.restore()
 return 1-shut
}
// Projected leaf shade on the margins of the clearing. A single soft
// footprint underneath the painted leaves prevents a confetti effect.
function sunSheet(){
 return gladeReel(164,100,6,6,(_,a)=>{
  c.save();c.translate(82,47);c.scale(1,.57)
  glow(0,0,77,'#112f3157')
  c.restore()
  for(let j=0;j<12;j++){
   const x=23+(j*89%116),y=19+((j*41)%55)
   const phase=a+j*1.32,lean=sin(phase)*4+sin(phase*2)*1.5
   c.save()
   c.translate(x+lean,y+2.5*cos(phase));c.rotate(j*.75+.17*sin(phase))
   c.scale(.77+.36*(j%3)/2,.62)
   c.globalAlpha=.62+.26*sin(phase)
   for(let k=0;k<3;k++){
    c.rotate(1.66)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(0,-5,-4,-14,5,-18)
    c.bezierCurveTo(13,-10,6,-2,0,0)
    flood('#0b302857')
   }
   c.restore()
  }
 })
}
const groveEdges=[
 [447,221,254,113,-.27,.26,9],[955,224,165,102,.21,.20,32],
 [44,334,207,131,.38,.25,19],[1338,429,216,120,-.57,.32,21],
 [10,697,153,121,-.44,.26,0],[357,778,264,126,-.64,.23,33],
 [865,763,230,111,.45,.18,25],[1287,682,225,133,-.22,.29,2]
]
function canopyFlecks(t){
 sunReel??=sunSheet()
 for(const [x,y,w,h,a,alpha,offset] of groveEdges){
  const i=(floor(t*7)+offset)%36
  c.save();c.translate(x+w/2,y+h/2);c.rotate(a);c.globalAlpha*=alpha
  c.drawImage(sunReel[i],-w/2,-h/2,w,h)
  c.restore()
 }
}
function pollen(x,y){
 pollenCel??=make(24,24,()=>{
  glow(12,12,8,'#fff6aa9f');oval(12,12,1.3,1.6,'#ffffc7')
 })
 c.drawImage(pollenCel,x-12,y-12)
}

// Only paint art for the current stop. The scorecard does not own a sale
// yet. Never open one, advance a random stream, or draw hidden cards here.
function* gladeLayers(floorReady,offers,gold){
 if(floorReady){
  prepareClearing(gladeView());yield 'Glade'
  if(!marshalCounter){counterCrop();yield 'counter'}
 }
 if(!silkFrames){silkFrames=silkReel();yield 'pennant'}
 if(!sprayReel){sprayReel=fountainReel();yield 'water'}
 if(!sunReel){sunReel=sunSheet();yield 'shade'}
 if(!bankReel){bankReel=bankGrass();yield 'grass'}
 if(!welcomeCels){welcomeCels=welcomeSpark();yield 'welcome'}
 if(!mistReel){mistReel=mistSheet();yield 'mist'}
 if(!lidReel){lidReel=lidSheet();yield 'eyes'}
 if(!offers)return
 woodBase(offers.length===3?1:0);yield 'portrait'
 for(const {kind,price} of offers){
  if(!woodStyles[kind]||!treeDeals[kind])continue
  const tile=woodStyles[kind].tile
  woodSeal(kind);yield 'runes'
  stoneBlank(tile);yield 'carving'
  stoneVista(kind);yield 'window'
  if(treeCharms[kind]){charmToken(kind);yield 'charm'}
  carvedFace(kind,price,gold>=price,false,false);yield 'stone'
 }
}
let clearingPrep=null,clearingQueued=false
function gladeWork(){
 if(titleOpen||travel||document.hidden||!P||S.practice||
    !(screen==='tally'||(screen==='reward'&&P.marketTab<0)))return null
 // Do not spend a movement frame painting a future shop.
 if(screen==='reward'&&(bazaar?.goal||bazaar?.step>=0||bazaar?.crossing))return null
 const floorReady=!!(assets[spriteBook.fair]&&assets[spriteBook.weirwood])
 const offers=screen==='reward'&&assets[spriteBook.heartwood]&&assets[spriteBook.woodGrove]&&
  assets[spriteBook.woodOffer]&&P.sale?.wood?.offers||null
 const gold=offers?P.gold:0,q=clearingPrep,hour=clearingHour()
 if(!q||q.hour!==hour||q.offers!==offers||q.gold!==gold||q.floorReady!==floorReady||
    q.w!==canvas.width||q.h!==canvas.height||q.W!==W||q.H!==H){
  clearingPrep={offers,gold,hour,floorReady,w:canvas.width,h:canvas.height,W,H,steps:gladeLayers(floorReady,offers,gold)}
 }
 return clearingPrep.steps
}
// Yield to input and presentation between layers. Check the screen again
// inside the callback so a quick skip or a resumed save cancels stale work.
function warmGladeSlice(){
 const steps=gladeWork()
 if(!steps)return
 const step=steps.next()
 if(step.done)clearingPrep.steps=null
 return step.value
}
function preheatGlade(){
 if(clearingQueued||!gladeWork())return
 const resume=idle=>{
  clearingQueued=false
  if(!idle||idle.didTimeout||idle.timeRemaining()>=4)warmGladeSlice()
 }
 if(typeof window.requestIdleCallback==='function'){
  clearingQueued=true;window.requestIdleCallback(resume,{timeout:105})
 }else if(typeof window.setTimeout==='function'){
  clearingQueued=true;window.setTimeout(resume,1)
 }
}
