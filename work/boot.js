// Keep the offline HTML records and the Mac's short file URLs interchangeable.
// Registering a URL does not create an Image or start decoding the artwork.
const startup=window.arcaneBoot
const artSources=new Map(),artQueue=new Set(),inFlight=new Set()
const firstArt=[39,322]
let bookOpen=false,pumping=false,loadedCount=0
Object.defineProperty(window,'arcaneUpdateReady',{get:()=>startup.status==='error'||
 (startup.status==='ready'&&!(typeof journalRun!=='undefined'&&journalRun.pending)&&titleOpen&&screen==='title'&&!travel&&!down)})
function openClubhouse(){
 if(bookOpen||!firstArt.every(i=>assets[i]))return
 bookOpen=true
 try{
  launch()
  requestAnimationFrame(()=>{
   startup.reveal()
   startup.ready()
  })
 }catch(e){startup.fail(e.message)}
}
// Failed file URLs can stay failed in WebKit's resource cache. Scenery
// ships inline as well. Other sheets can be read by ID from the Mac bundle.
function loadPiece(index,attempt=0,source=artSources.get(index)){
 const backup=startup.scenery?.[index]
 if(index===158&&!attempt&&backup)source=backup
 const im=new Image()
 let done=false,timer
 const finish=ok=>{
  if(done)return
  done=true
  clearTimeout(timer)
  im.onload=im.onerror=null
  if(startup.status==='error')return
  if(!ok){
   if(!attempt){
    const original=artSources.get(index)
    const alternate=source===backup?original:backup
    const retry=alternate||(original.startsWith('data:')?original:original+'?retry=1')
    setTimeout(()=>loadPiece(index,1,retry),100)
    return
   }
   const reader=window.webkit?.messageHandlers?.arcaneArtwork
   if(attempt===1&&reader){
    let replied=false
    const answer=data=>{
     if(replied||startup.status==='error')return
     replied=true
     clearTimeout(timeout)
     if(data)loadPiece(index,2,data)
     else startup.fail('Artwork '+index+' could not be read. Please try again.')
    }
    const timeout=setTimeout(()=>answer(null),8000)
    try{Promise.resolve(reader.postMessage(index)).then(answer,()=>answer(null))}
    catch(e){answer(null)}
    return
   }
   startup.fail('Artwork '+index+' failed to load. Please try again.')
   return
  }
  assets[index]=im
  artSources.delete(index)
  if(backup)delete startup.scenery[index]
  inFlight.delete(index)
  if(!bookOpen){
   startup.progress(++loadedCount,firstArt.length)
   openClubhouse()
  }
  pumpArt()
 }
 im.decoding='async'
 im.onload=()=>{
  // WebKit can report load before the first draw is cheap. Wait for
  // decoding as well, falling back to the valid image on older engines.
  if(typeof im.decode!=='function'){finish(true);return}
  const decoded=()=>finish(im.complete&&im.naturalWidth>0)
  try{im.decode().then(decoded,decoded)}catch(e){decoded()}
 }
 im.onerror=()=>finish(false)
 timer=setTimeout(()=>finish(im.complete&&im.naturalWidth>0),12000)
 try{im.src=source}catch(e){finish(false)}
}
function pumpArt(){
 if(pumping||startup.status==='error')return
 pumping=true
 try{
  while(inFlight.size<4&&artQueue.size&&startup.status!=='error'){
   const index=artQueue.values().next().value
   artQueue.delete(index)
   inFlight.add(index)
   loadPiece(index)
  }
 }finally{pumping=false}
}
function requestArt(ids,urgent=true){
 if(startup.status==='error')return false
 const missing=[]
 for(const index of ids){
  if(assets[index])continue
  if(!artSources.has(index)){
   startup.fail('Artwork '+index+' is missing. Please reopen the game.')
   return false
  }
  if(!inFlight.has(index))missing.push(index)
 }
 if(missing.length){
  if(urgent&&artQueue.size){
   const waiting=[...artQueue]
   artQueue.clear()
   for(const index of missing)artQueue.add(index)
   for(const index of waiting)artQueue.add(index)
  }else for(const index of missing)artQueue.add(index)
  pumpArt()
 }
 return ids.every(i=>assets[i])
}
window.arcaneImage=(index,src)=>{
 if(!Number.isInteger(index)||index<0||index>=assets.length||assets[index]!==null||!src){
  startup.fail('The game contains an invalid artwork entry.')
  return
 }
 assets[index]=false
 artSources.set(index,src)
}
window.arcaneFinish=expected=>{
 delete window.arcaneImage
 delete window.arcaneFinish
 if(artSources.size!==expected){startup.fail('The game file is incomplete.');return}
 startup.request=requestArt
 startup.registered=[...artSources.keys()]
 startup.progress(0,firstArt.length)
 requestArt(firstArt)
}
