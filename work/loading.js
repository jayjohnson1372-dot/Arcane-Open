// Preview prints are separate from the playable landscape. Only load the
// round the player is viewing.
const gladeSheets=[396,398,417,496,498,502,504,418,427,428,429,432,spriteBook.breeze]
const tradeSheets=[497,499,500,501,503]
const counterSheets=()=>[497,501,503,P.sale?.fox?500:499]
const playerSheets=spriteBook.golfers.map(({driver,iron,putt},h)=>[driver.image,iron.image,putt.image,443+h])
const burrowSheets=[238,239,240]
// Solo saves keep a second hero slot for possible campfire challenges.
// Only decode that golfer's swing sheets on an actual shared hole.
const soloSheets=playerSheets.map(s=>[s,[...s,...burrowSheets]])
function courseSheets(){
 if(S.players.length===1)return soloSheets[heroId()][burrows.length?1:0]
 const cast=S.heroes.flatMap(h=>playerSheets[h]||[])
 if(burrows.length)cast.push(...burrowSheets)
 return [...new Set(cast)]
}
// The lesson shows the wizard, a card and a seated camp guest even
// when the active golfer is someone else or there is no game in progress.
const lightPages={
 settings:[],controller:[],newcomers:[221],
 tutorial:[spriteBook.golfers[2].driver.image,235,87,scenePlate(7,2),470,spriteBook.parchment,spriteBook.golfers[7].seat.image]
}
const printSet=n=>roundOrder(n).map(landscapeId)
let sharedSheets=null,sharedReady=false,loadingPack=null,packStart=0
// Load the shared edition and only the selected golfer's variant scenes.
function editionSheets(h){
 if(h!==0&&h!==2)return []
 return [scenePlate(1,h),scenePlate(8,h),scenePlate(17,h),scenePlate(6,h)]
}
function primeShared(boot){
 if(sharedSheets)return
 const prints=Array.from({length:firstDesign},(_,i)=>landscapeId(i))
 const later=new Set([...prints,...burrowSheets,...witchSheets,...playerSheets.flat(),...gladeSheets,...tradeSheets,...editionSheets(0),...editionSheets(2)])
 sharedSheets=boot.registered.filter(i=>!later.has(i))
 boot.request(sharedSheets,false)
}
function bookPhoto(i=bookPage){
 const rec=journal[specimens[i][0]]
 const index=rec.layout??holes.findIndex(m=>m.name===rec.course)
 return landscapeId(index>=0&&index<firstDesign?index:0)
}
function pageSheets(){
 if(screen==='new')return printSet(startingNine())
 if(screen==='atlas')return printSet(page)
 if(screen==='gallery')return playerSheets[showcase.h]
 if(screen==='nextMap')return [landscapeId(layoutIndex(nextTee()))]
 if(screen==='routes'&&!map.authored)return [landscapeId(layoutIndex())]
 if(screen==='hall'&&hall.tab===3){
  const indices=roundOrder(allRounds[hall.slot])
  return [landscapeId(indices[clamp(hall.filter,0,indices.length-1)])]
 }
 if(screen==='encyclopedia'&&bookPage>=0&&journal[specimens[bookPage]?.[0]])return [bookPhoto()]
 if(screen==='circuit'&&planned.key!=='custom'){
  const shown=fixtureCourses(planned)
  if(shown.length===1)return printSet(shown[0])
 }
 return []
}
function requireSheets(boot,ids){
 if(ids.every(i=>assets[i]))return true
 if(boot.request(ids))return true
 if(!loadingPack)packStart=clock
 loadingPack=ids
 return false
}
// A resume between visits needs only the two card illustrations. Keep
// the witch and her spell atlases deferred until an actual presentation.
function visitSheets(){
 if(witchPass)return witchSheets
 if(P?.fx?.released||P?.deck?.some(a=>isHex(a.id)))return curseSheets
 return null
}
function waitingForArt(){
 const boot=window.arcaneBoot
 // The drawing harness supplies a complete set of decoded images.
 if(!boot?.request)return !!boot
 if(boot.status==='error'||!assets[39]||!assets[322])return true
 if(!travel&&titleOpen&&screen==='title'){loadingPack=null;return false}
 if(travel){
  const cover=[travel.id]
  if(burrowSites[travel.index+1])boot.request(burrowSheets,false)
  if(witchSeals[travel.index])boot.request(witchSheets,false)
  if(holes[travel.index]?.winter&&!holes[travel.index]?.authored){
   cover.push(landscapeId(travel.index))
   if(travel.index>=54)cover.push(soundAtlas[6][0])
  }
  const ok=requireSheets(boot,cover)
  primeShared(boot)
  if(ok)loadingPack=null
  return !ok
 }
 if(Object.prototype.hasOwnProperty.call(lightPages,screen)){
  const ok=requireSheets(boot,lightPages[screen])
  if(ok)loadingPack=null
  return !ok
 }
 if(titleOpen&&(screen==='new'||screen==='golfer')){
  const first=screen==='new'?[158,159,160,...printSet(startingNine())]:[spriteBook.roster]
  const ok=requireSheets(boot,first)
  primeShared(boot)
  if(ok)loadingPack=null
  return !ok
 }
 primeShared(boot)
 if(!sharedReady)sharedReady=requireSheets(boot,sharedSheets)
 if(!sharedReady)return true
 const visit=!titleOpen&&visitSheets()
 if(visit&&!requireSheets(boot,visit))return true
 if(S?.heroes&&!titleOpen&&!requireSheets(boot,[...editionSheets(heroId()),...courseSheets()]))return true
 if(screen==='tally'&&!S.practice)boot.request([...gladeSheets,443+heroId()],false)
 if((screen==='reward'||returnStack.includes('reward'))&&
    !requireSheets(boot,[...gladeSheets,443+heroId()]))return true
 if(screen==='reward'||returnStack.includes('reward')){
  if(P.marketTab===1){if(!requireSheets(boot,counterSheets()))return true}
  else if(P.marketTab<0&&P.sale)boot.request(counterSheets(),false)
 }
 if(screen&&!requireSheets(boot,pageSheets()))return true
 loadingPack=null
 return false
}
function travelArtReady(job){
 const boot=window.arcaneBoot
 if(!boot?.request)return true
 if(!sharedReady)sharedReady=sharedSheets.every(i=>assets[i])
 if(!sharedReady)return false
 if(job.action)return true
 const visit=visitSheets()
 if(visit&&!boot.request(visit))return false
 if(!boot.request([...editionSheets(heroId()),...courseSheets()]))return false
 if(screen==='reward')return boot.request([...gladeSheets,443+heroId(),...(P.marketTab===1?counterSheets():[])])
 return true
}

// The active canvas and seeded brush stream belong to the course only while
// a slice is running. The postcard is free to draw between slices, even on
// winter holes where the postcard uses its own procedural forest.
function* courseSurface(width,height,draw,reuse){
 const sheet=make(width,height,()=>{},reuse),prev=c
 c=sheet.getContext('2d')
 c.save()
 try{
  c.imageSmoothingEnabled=false
  yield* draw()
 }finally{c.restore();c=prev}
 return sheet
}
function* paintHole(){
 yield* buildPineglass()
 yield
 placeFauna()
 // Deal from prepared faces. A cold hand can need five new 750px prints,
 // so prepare them with the other loading slices, out of the animation.
 if(travel?.paint&&P?.hand?.length&&!screen&&!isRival()){
  const w=handWidth()
  for(const card of P.hand){
   yield
   handTexture(cardFace(card,cost(card)),w)
  }
  if(witchPass)for(const id of witchPass.ids){
   yield
   cardFace({id},spells[id][1])
  }
  yield
  warmTeeGround()
 }
}
function scheduleCourse(){
 turfKey=smallKey=''
 const paint=paintHole()
 if(travel?.building){
  travel.paint={paint,brush:rand,context:c}
 }else{
  // Preview tools, Undo, and direct restores still expect a complete
  // surface before returning to their caller.
  while(!paint.next().done){}
 }
}
function paintSlice(job){
 const pending=job.paint
 if(pending.waiting)return
 const savedRand=rand,savedContext=c
 const end=performance.now()+8
 try{
  rand=pending.brush;c=pending.context
  do{
   const result=pending.paint.next()
   if(result.value){
    // The compositor can keep showing the loading card during the copy.
    pending.waiting=true
    result.value.finally(()=>{pending.waiting=false})
   }
   if(result.done){
    job.paint=null
    return
   }
  }while(!pending.waiting&&performance.now()<end)
  pending.brush=rand;pending.context=c
 }finally{rand=savedRand;c=savedContext}
}

// Snapshot the large fairway into a smaller bitmap outside the animation
// loop. Keep the original draw path for direct restores and older browsers.
function* makeMiniature(overlay){
 const width=round(field.width/4),height=round(field.height/4)
 let snapshot=null
 if(travel?.paint&&typeof createImageBitmap==='function'){
  yield new Promise(resolve=>{
   let expired=false
   const timeout=setTimeout(()=>{expired=true;resolve()},1800)
   function finish(bitmap){
    clearTimeout(timeout)
    if(expired){bitmap?.close();return}
    snapshot=bitmap
    resolve()
   }
   // Some implementations support canvas snapshots but reject resize
   // options. Share one deadline and dispose either kind of late result.
   const source=field
   function plain(){
    if(expired)return
    try{createImageBitmap(source).then(finish,()=>finish(null))}
    catch{finish(null)}
   }
   try{
    createImageBitmap(source,{resizeWidth:width,resizeHeight:height,resizeQuality:'medium'})
     .then(finish,plain)
   }catch{plain()}
  })
 }
 try{
  miniField=make(width,height,()=>{
   c.imageSmoothingEnabled=true
   if(overlay)c.imageSmoothingQuality='medium'
   c.drawImage(snapshot||field,0,0,width,height)
   if(overlay)overlay()
  },miniField)
 }finally{snapshot?.close()}
}
