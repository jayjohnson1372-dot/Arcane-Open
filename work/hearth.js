// One graph per unlocked AudioContext. Soft gain ramps avoid clicks on mute,
// page changes and tab suspension. The embedded recording is decoded lazily.
const volumeDefaults={music:45,effects:80,ambient:45,ui:55}
const mixNames=Object.keys(volumeDefaults)
let orchestra=null
function levelFor(k){return clamp((preferences[k]??volumeDefaults[k])/100,0,1)**1.38}
function targetGain(node,value,now,fade=.045){
 if(abs((node.target??-10)-value)<.002)return
 node.target=value
 if(node.gain.setTargetAtTime)node.gain.setTargetAtTime(value,now,fade)
 else node.gain.value=value
}
function mixer(){
 if(!ac?.createGain)return
 if(orchestra?.context===ac)return orchestra
 const root=ac.createGain()
 root.gain.value=.88
 root.connect(ac.destination)
 const mix=orchestra={root,context:ac,bed:{},nextCue:ac.currentTime+2.2,random:rng(29917),themeAfter:-1,last:-1}
 for(const k of mixNames){
  mix[k]=ac.createGain()
  mix[k].gain.value=levelFor(k)
  mix[k].connect(root)
 }
 return mix
}
function audioRoute(k){return mixer()?.[k]||ac.destination}
function songReady(m){
 if(m.asked||!window.arcaneSong||!ac?.decodeAudioData||!window.atob)return
 m.asked=true
 try{
  const data=window.atob(window.arcaneSong),raw=new Uint8Array(data.length)
  for(let i=0;i<data.length;i++)raw[i]=data.charCodeAt(i)
  ac.decodeAudioData(raw.buffer,b=>{m.song=b},()=>{m.noSong=true})
 }catch{m.noSong=true}
}
function playTheme(m){
 if(m.playing||!m.song||m.themeAfter>ac.currentTime||!levelFor('music'))return
 const src=ac.createBufferSource();src.buffer=m.song;src.connect(m.music)
 src.onended=()=>{m.playing=false;m.themeAfter=m.context.currentTime+48+m.random()*54;src.disconnect()}
 src.start();m.playing=true
}
// Loop filtered noise with copied cyclic lead-in. Sparse crackles belong to
// the campfire track only. Wind, surf and rain mix in different proportions.
const bedSound={
 air:[590,82,941,.019],surf:[1950,124,1379,.016],
 fire:[1950,381,971,.019],shower:[6200,1760,1171,.011]
}
function naturalLoop(k,rate=16000){
 const [hz,low,seed,strength]=bedSound[k],r=rng(seed)
 const length=round(rate*seed/180),samples=new Float32Array(length),lead=400
 const a=1-Math.exp(-TAU*hz/rate),b=1-Math.exp(-TAU*low/rate)
 let bottom=0,top=0,snap=0,slow=0
 for(let i=-lead;i<length;i++){
  const white=r()*2-1
  top+=a*(white-top);bottom+=b*(top-bottom);slow+=.0005*(white-slow)
  if(k==='fire'&&r()<.00037)snap=.27+r()
  else if(k==='shower'&&r()<.004)snap=.48
  const phase=i/length*TAU,wave=.68+.17*sin(phase*2)+.09*sin(phase*5)
  const swell=k==='surf'?wave**2*1.13:k==='air'?wave:.71
  const sample=strength*((top-bottom)*swell*(1+clamp(8*slow,-.23,.23))+snap*white*1.52)
  snap*=k==='fire'?.995:.997
  if(i<0)samples[length+i]=sample
  else{
   const u=clamp((i-length+lead)/lead,0,1)
   samples[i]=sample*(1-u)+samples[i]*u
  }
 }
 return samples
}
function weaveTrack(m,k){
 const rate=16000,data=naturalLoop(k,rate)
 const src=ac.createBufferSource(),g=ac.createGain(),wave=ac.createBuffer(1,data.length,rate)
 wave.getChannelData(0).set(data)
 src.buffer=wave;src.loop=true;g.gain.value=0
 src.connect(g);g.connect(m.ambient);src.start()
 return m.bed[k]=g
}
function callBird(m,daytime=true){
 const r=m.random
 const base=daytime?1920+970*r():404+79*r()
 for(let i=0,n=2+floor(2*r());i<n;i++){
  const a=base*(1+.2*r()),v=(.004+.003*r())*(daytime?1:1.65)
  tone(a,daytime?.10:.25,i*(daytime?.13:.34),'sine',v,a*(i%2?.77:1.21),'ambient')
 }
}
function balanceScene(force=false){
 if(!ac?.createBufferSource||ac.state==='closed')return
 const m=mixer(),now=ac.currentTime
 if(!force&&now-m.last<.14)return
 m.last=now
 const live=audioOn&&!document.hidden
 targetGain(m.root,live?.88:0,now,.019)
 if(!live||ac.state==='suspended')return
 const town=screen==='reward'||returnStack?.includes('reward')
 const weather=titleOpen||town||!S?'clear':skyKind(),cold=!titleOpen&&!!map?.winter
 const waves=town?P?.marketTab===3?.92:.12:!titleOpen&&map?(map.hollow?.86:map.sound?.64:map.ravine?.05:map.lakes?.length?.51:.18):.31
 const storm=weather==='storm'
 const here=!town&&!titleOpen&&S&&P?.ball&&linksGround?P.ball:null
 const sheltered=here&&linksGround.lee?leeAt(here.x,here.y,cos(S.wind.angle),sin(S.wind.angle)):0
 const shore=here&&(map.lakes?.length||map.hollow||map.sound)&&byWater(here.x,here.y)
 const bed={
  air:(cold?1.18:.7)*(.51+min(1,(S?.wind?.mph??8)/22))*(1-.55*sheltered),
  surf:shore?max(waves,1.07):waves,shower:storm?.92:weather==='rain'?.67:weather==='drizzle'?.39:0,
  fire:town?(P?.marketTab===4?1.41:P?.marketTab===2?.84:.55):0
 }
 for(const k of mixNames){
  const scale=k==='music'?(flight?.41:town||titleOpen?.91:.69):k==='ambient'&&flight?.68:1
  targetGain(m[k],levelFor(k)*scale,now,k==='music'?.34:.07)
 }
 if(levelFor('music')){
  if(!m.asked){
   if(!m.pending&&window.setTimeout){
    m.pending=true
    window.setTimeout(()=>{m.pending=false;if(m===orchestra)songReady(m)},175)
   }
  }else playTheme(m)
 }
 if(!levelFor('ambient'))return
 let made=false
 for(const [key,loud] of Object.entries(bed)){
  if(loud>0&&!made&&!m.bed[key]){weaveTrack(m,key);made=true}
  const g=m.bed[key]
  if(g)targetGain(g,loud,now,.74)
 }
 if(now>=m.nextCue){
  m.nextCue=now+9+18*m.random()
  if(storm)fieldSound('oak',.31,.135,-.25,'ambient')
  else if(!flight&&weather!=='rain'&&!travel)callBird(m,!cold&&(!S||titleOpen||daylight()<.80))
 }
}
function cueBell(kind,g=heroId()){
 if(!audioOn||!ac)return
 if(kind==='gear'){
  tone(1037,.17,.015,'sine',.021,1318,'effects')
  fieldSound('iron',.19,1.55)
 }else if(kind==='purse'||kind==='pay'){
  for(let i=0;i<(kind==='purse'?4:2);i++)fieldSound('lid',.49-i*.06,.99+.12*i,-.1+.10*i)
 }else if(kind==='spell'){
  fieldSound('paper',.84,.86)
  tone(390,.12,0,'sine',.021,1280,'effects')
 }else if(kind==='win'||kind==='miss'){
  const pitch=[262,165,330,392,196,440,180,294][g]||294
  tone(pitch,.28,.04,'triangle',.024,kind==='win'?pitch*1.5:pitch*.69,'effects')
  if(kind==='win')fieldSound('lid',.23,1.74)
 }
}
document.addEventListener?.('visibilitychange',()=>balanceScene(true))
