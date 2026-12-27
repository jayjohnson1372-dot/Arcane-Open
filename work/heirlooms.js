// Cosmetics never enter a run snapshot, forecast or challenge seed.
const regalia=(()=>{
 const a=read('regalia',{})
 return {wardrobe:Array.from({length:8},(_,h)=>!!a?.wardrobe?.[h]),trail:Number(a?.trail)||0,foil:a?.foil!==false}
})()
function uncovered(id){
 return !!(career.badges['myth'+id]||career.cards[id]||P?.deck?.some(a=>a.id===id))
}
function foilOn(id){
 return regalia.foil&&(career.master[id]||0)>=3
}
function foilStamp(id,foil){
 const myth=mythic(id)
 if(!myth&&!foil)return
 c.save()
 const light=grad(0,0,700,980,myth?['#ffede4','#ffd34a','#f68c19','#fffcd5','#f1b22f','#fff5cd']:['#fcfff0','#8affec','#806aff','#fcfff0','#31d6e3','#fcfff0'])
 c.beginPath();c.roundRect(31,39,688,967,23)
 brush(14,'#3c1b22');brush(9,light);brush(3,'#fffeca')
 // Seal and side studs sit above the illustration, clear of the effect text.
 medal(myth?14:15,637,252,104)
 for(const y of [615,666,717])for(const x of [37,713]){
  dia(x,y,17,'#32141c');dia(x,y,13,myth?'#ffe667':'#a9fffa');dia(x,y,8,myth?'#e28114':'#685bbc')
 }
 c.restore()
}
// Palette variants are local to the cloth or fur inks in each painted cel.
// Leave transparent coverage, pencil lines, light, anatomy and anchors alone.
const dyeNames=['Sea glass','Evergreen','Fire mage','Wineberry','Bog green','Lapis','Tidehunter','Kingfisher']
const dyeRanges=[
 [36,80,177,.73,1.13],[38,98,142,.75,1.03],[215,303,7,1,1.32],
 [122,216,333,1.11,1.18],[37,88,110,.94,.91],[288,378,219,.92,1.25],
 [347,377,182,.88,1.19],[340,378,207,.97,1.1]
]
const suits=new WeakMap(),dyeCels=new Map()
for(const [h,g] of spriteBook.golfers.entries())for(const k of ['walk','driver','iron','putt']){
 if(g[k])suits.set(g[k],h)
}
function hasDye(h){return !!career.badges['golfer'+h]}
function suited(h){return regalia.wardrobe[h]&&hasDye(h)}
function saveDyes(){
 if(!storeData('regalia',regalia))saveNotice('These colors are temporary. Storage is full.',5)
 tone(639,.07)
}
function suitUp(h){
 if(!hasDye(h))return
 regalia.wardrobe[h]=!regalia.wardrobe[h]
 saveDyes()
}
function colourCel(h,w,v){
 const a=sampleArtwork(w,v)
 if(!a)return
 const data=a.data,[lo,hi,to,sat,lift]=dyeRanges[h]
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<4)continue
  const r=data[i],g=data[i+1],b=data[i+2],top=max(r,g,b),bot=min(r,g,b),d=top-bot
  if(top<25||d<12||d<top*.18)continue
  let hue=60*(top===r?(g-b)/d:top===g?2+(b-r)/d:4+(r-g)/d)
  if(hue<0)hue+=360
  if(hi>=360&&hue<lo)hue+=360
  if(hue<lo||hue>hi)continue
  const t=((to+(hue-(lo+hi)*.5)*.32+360)%360)/60
  const k=min(1,(hi-hue)*.14,(hue-lo)*.14,(d/top-.18)*4)
  const z=top*lift,q=min(z,d*lift*sat),base=z-q
  for(let j=0;j<3;j++){
   const ch=clamp(abs((t+6-2*j)%6-3)-1,0,1)
   data[i+j]=data[i+j]*(1-k)+k*(base+ch*q)
  }
 }
 c.putImageData(a,0,0)
}
function inkCel(h,id,u,v,w,d,x,y,width,height){
 const im=assets[id]
 if(!suited(h))return c.drawImage(im,u,v,w,d,x,y,width,height)
 const key=id+'/'+u+'/'+v
 let pic=dyeCels.get(key)
 if(!pic){
  pic=make(w,d,()=>{c.drawImage(im,u,v,w,d,0,0,w,d);colourCel(h,w,d)})
  if(dyeCels.size>=92)dyeCels.delete(dyeCels.keys().next().value)
  dyeCels.set(key,pic)
 }
 c.drawImage(pic,x,y,width,height)
}
const ribbons=[['House colors',null,null],['Aurora','#66ffdd','cut'],['Sunfire','#ff9824','drive'],['Royal','#d3a3ff','cup']]
function ribbonColor(){
 const t=ribbons[regalia.trail]
 return t&&career.badges[t[2]]?t[1]:null
}
