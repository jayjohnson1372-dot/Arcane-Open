// Short, dry physical sounds in the existing game mixer. Each instrument
// is a transient, a few damped resonances and a filtered noise envelope.
// Build once per sound. Never use a roll from the player's random stream.
const clubTimbers=['driver','iron','wedge']
const clubVoices={
 driver:[[184,.043,.49],[482,.025,.36],[1317,.036,.31],[2564,.033,.25],[3729,.071,.14],[6154,.021,.19]],
 iron:[[242,.04,.35],[713,.021,.37],[1589,.033,.32],[3295,.095,.21],[5112,.044,.13],[6185,.018,.13]],
 wedge:[[225,.036,.44],[557,.032,.32],[1271,.026,.41],[2086,.032,.23],[4199,.045,.14]],
 putter:[[478,.031,.41],[949,.018,.28],[2559,.029,.19],[3761,.065,.11]],
 oak:[[148,.064,.42],[341,.061,.39],[617,.081,.17],[987,.035,.21],[2265,.017,.21]],
 stone:[[396,.064,.24],[1183,.039,.24],[2711,.064,.32],[4762,.093,.17]],
 land:[[119,.052,.38],[189,.035,.19],[314,.022,.09]],
 lid:[[417,.075,.36],[840,.038,.27],[1129,.14,.24],[2188,.042,.11]]
}
const turfNoises={
 paper:[.103,6300,490,.036], windup:[.212,3600,275,.035],grass:[.175,6800,1530,.056],sand:[.31,6500,950,.079],
 leaves:[.33,5500,1280,.067],water:[.42,3900,389,.093],skip:[.176,5700,750,.075],
 chime:[.48,7350,1560,.044],mud:[.185,2170,305,.081],ice:[.29,7340,1810,.055],
 roll:[.59,2080,403,.012],snow:[.18,3490,350,.052]
}
function courseWave(key,rate){
 const modes=clubVoices[key],texture=turfNoises[key]
 const span=texture?.[0]??(key==='lid'?.39:.29),n=ceil(span*rate)
 const out=new Float32Array(n)
 const rnd=rng(98147+key.charCodeAt(0)*7+n)
 const low=1-Math.exp(-TAU*(texture?.[1]||7200)/rate)
 const high=1-Math.exp(-TAU*(texture?.[2]||920)/rate)
 const wet=key==='water'||key==='skip'
 let a=0,b=0,crack=0,layer=0
 for(let i=0;i<n;i++){
  const t=i/rate,u=i/n,v=rnd()*2-1
  a+=low*(v-a);b+=high*(a-b)
  let wave=0
  if(modes){
   const rush=key==='land'||key==='oak'?.023:.006
   for(const [freq,decay,strength] of modes){
    wave+=strength*Math.exp(-t/decay)*sin(TAU*freq*(t+.00042*(1-Math.exp(-t/.008))))
   }
   wave+=(a-b)*(.94*Math.exp(-t/rush)+.25*Math.exp(-t/.024))
   wave*=.23
  }else{
   // The downswing has a rising edge and a brief fabric-like tail.
   const wind=key==='windup'
   const envelope=wind?sin(PI*u**1.68)**2:
    key==='roll'?sin(PI*sqrt(u))**.51:(1-Math.exp(-u*190))*Math.exp(-u*(wet?4:5.8))
   layer+=.002*(v-layer)
   if(rnd()<.004)crack=rnd()
   crack*=.985
   const bed=wind?1.42*b+.68*(a-b):a-b
   if(key==='paper'){
    const sweep=sin(PI*sqrt(u))**2
    const flick=Math.exp(-((u-.23)**2)*1000)+.47*Math.exp(-((u-.70)**2)*460)
    wave=(a-b)*(.53*sweep+.86*flick)+.21*b*sweep
   }else wave=bed*(.9+clamp(layer*8,-.37,.56)+crack)*envelope
  }
  out[i]=wave*min(t/.00061,1,(1-u)*22)
 }
 // Several short contacts with the cup liner, followed by the low
 // resonance at the bottom. This single buffer avoids timers on replay.
 if(key==='lid'||key==='mud'){
  const taps=key==='lid'?[[.029,279,.066,.28],[.094,693,.03,.15],[.165,556,.025,.084],[.21,331,.015,.055]]:
   [[.005,125,.041,.23],[.042,204,.025,.055]]
  for(const [delay,pitch,decay,amount] of taps){
   for(let i=floor(delay*rate);i<n;i++){
    const t=max(0,i/rate-delay),phase=TAU*pitch*(t+.005*(1-Math.exp(-t/.008)))
    out[i]+=amount*Math.exp(-t/decay)*min(t*2100,1,(n-i)/60)*
     (sin(phase)+.44*sin(phase*1.81)+.34*(2*rnd()-1)*Math.exp(-t/.009))
   }
  }
 }
 if(key==='chime'||key==='ice'){
  // Inharmonic, scattered flecks of glass, no score or pitched sequence.
  const spell=key==='chime'
  for(let j=0;j<(spell?18:9);j++){
   const start=floor(n*rnd()**2*.51),hz=1700+3670*rnd(),decay=spell?.064:.017
   for(let i=start;i<n;i++){
    const t=(i-start)/rate
    out[i]+=sin(TAU*hz*t*(1+(spell?.16:-.46)*t))*.49*Math.exp(-t/decay)*min(1,t*880,(n-i)/84)
   }
  }
 }
 if(wet||key==='sand'||key==='leaves'){
  // Scattered grains or small bubbles just behind the leading splash.
  for(let j=0;j<(wet?19:36);j++){
   const start=floor(n*rnd()**2*.81),pitch=wet?490+1830*rnd():2030+4050*rnd()
   const size=wet?.087:.042,fall=wet?.010:.003
   for(let i=start;i<n&&i<start+rate*fall*6;i++){
    const t=(i-start)/rate
    out[i]+=size*sin(TAU*pitch*t*(1+5*t))*Math.exp(-t/fall)*min(1,t*1000)
   }
  }
 }
 const gain=texture?.[3]??(key==='land'?.085:key==='lid'?.124:.19)
 let peak=.002
 for(let i=0;i<n;i++)peak=max(peak,abs(out[i]))
 for(let i=0;i<n;i++)out[i]*=gain/peak
 return out
}
const waveBank=new Map()
let warming=false
function fieldBuffer(key){
 if(!waveBank.has(key)){
  const data=courseWave(key,44100)
  const wave=ac.createBuffer(1,data.length,44100)
  wave.getChannelData(0).set(data)
  waveBank.set(key,wave)
 }
 return waveBank.get(key)
}
// Prepare a sound between frames on the first interaction. No audio
// starts here. A cue used early can still fill its own buffer immediately.
function warmFieldSounds(){
 if(!audioOn||!ac?.createBuffer||warming||!window.setTimeout)return
 const pending=['paper','windup','driver','land','roll','iron','wedge','putter','lid',...Object.keys(turfNoises),'stone','oak']
 if(waveBank.size>=Object.keys(clubVoices).length+Object.keys(turfNoises).length)return
 warming=true
 const later=()=>window.requestIdleCallback?window.requestIdleCallback(step,{timeout:180}):window.setTimeout(step,36)
 const step=()=>{
  while(pending.length&&waveBank.has(pending[0]))pending.shift()
  if(!pending.length||!audioOn||!ac){warming=false;return}
  fieldBuffer(pending.shift())
  later()
 }
 later()
}
function fieldSound(key,volume=1,rate=1,pan=0,channel='effects'){
 if(!audioOn||!ac?.createBufferSource||volume<=0)return
 const wave=fieldBuffer(key)
 const source=ac.createBufferSource(),level=ac.createGain()
 source.buffer=wave;source.playbackRate.value=rate
 level.gain.value=volume
 source.connect(level)
 if(ac.createStereoPanner&&abs(pan)>.03){
  const side=ac.createStereoPanner()
  side.pan.value=clamp(pan,-.67,.67)
  level.connect(side);side.connect(audioRoute(channel))
 }else level.connect(audioRoute(channel))
 source.start()
}
function soundSide(p){return (screenPos(p).x-W/2)*1.36/W}
function playTurf(leg,take,k,weight,pan){
 const terminal=k===take.legs.length-1
 const rate=1+sin(leg.p.x*18.53+leg.p.y*11.24)*.048
 const {arc,land}=leg
 if(arc.water){fieldSound(terminal?'water':'skip',weight,rate,pan);return}
 if(arc.hit!=null){
  const timber=materialOf(trees[arc.hit])!=='stone'
  fieldSound(timber?'oak':'stone',weight*.88,rate,pan)
  if(materialOf(trees[arc.hit])==='leaf')fieldSound('leaves',weight,rate,pan)
  return
 }
 if(land==='Beyond'||land==='In the cup')return
 if(arc.phase==='roll'){
  if(land==='Sand')fieldSound('sand',weight*.52,rate,pan)
  return
 }
 const rough=land==='Rough',sand=land==='Sand'
 const wet=linksGround?.id===7&&!sand&&byWater(leg.p.x,leg.p.y)
 const icy=frozenHere(leg.p.x,leg.p.y)
 if(wet)fieldSound('mud',weight,.93*rate,pan)
 if(icy)fieldSound('ice',weight,1.06*rate,pan)
 fieldSound('land',weight*(sand?.51:rough?.82:1),rate*(land==='Green'?1.24:rough?.88:1),pan)
 if(sand||rough)fieldSound(sand?'sand':map.winter?'snow':'grass',weight,rate,pan)
 if(take.legs[k+1]?.arc.phase==='roll'){
  const roll=take.legs[k+1]
  if(roll.arc.seconds>.22)fieldSound('roll',weight*(wet?.4:rough?.63:1),clamp(.59/roll.arc.seconds,.66,1.9),pan)
 }
}
// Cues are clocked off rendered club contact and the actual solved legs.
// Stepping past a frame cannot replay contact or sound discarded forecasts.
function fieldSounds(f,t){
 const st=f.st
 if(!st||!f.takes)return
 const strength=.32+.68*sqrt(st.effort)*(.48+.52*st.effort)
 if(!f.swept&&t>=-.146){
  f.swept=true
  if(t<-.037)fieldSound('windup',strength,1+st.club*.06,soundSide(P.ball))
 }
 if(!f.hit&&t>=0){
  f.hit=true
  if(t<.19){
   const pan=soundSide(P.ball)
   fieldSound(clubTimbers[st.club],strength,1+(st.effort-1)*.22,pan)
   if(st.club===0&&st.effort>.72)fieldSound('land',.78*strength**3,.8,pan)
   if(st.trail?.energy)fieldSound('chime',(.49+.26*st.trail.energy)*strength,
    st.trail.id==='hop'?1.23:st.trail.id==='ember'?.73:.96,pan)
   if(st.l==='Sand')fieldSound('sand',1,.87,pan)
   else if(st.l!=='Tee')fieldSound(map.winter&&st.l==='Rough'?'snow':'grass',st.l==='Rough'?1:.63,1,pan)
  }
 }
 if(t<0)return
 if(f.touches?.size)for(const [ob,hits] of f.touches)for(const hit of hits){
  if(!hit.pass||hit.heard||t<hit.time)continue
  hit.heard=true
  if(t-hit.time<.17){
   const kind=materialOf(ob)
   fieldSound(kind==='leaf'?'leaves':kind==='log'?'oak':'stone',.56*strength/sqrt(f.takes.length),1.36,soundSide(hit.p))
  }
 }
 for(const take of f.takes){
  let cursor=take.sounded??0
  while(cursor<take.legs.length&&take.legs[cursor].time<=t){
   const leg=take.legs[cursor]
   if(t-leg.time<.2){
    const weight=(cursor?.69:1)*strength/sqrt(f.takes.length)
    playTurf(leg,take,cursor,weight,soundSide(leg.p))
   }
   cursor++
  }
  take.sounded=cursor
  const leg=take.legs[cursor]
  if(leg?.arc.phase==='roll'&&!leg.tapped){
   const touch=firstReboundTime(leg.arc)
   if(touch>.064&&t-leg.start>=touch){
    leg.tapped=true
    const p=leg.arc.track?.[0]
    if(p&&t-leg.start-touch<.09){
     const mass=clamp(touch/.18,.28,1)*strength/sqrt(f.takes.length)
     fieldSound('land',.45*mass,1.3,soundSide(rollPosition(leg.arc,touch)))
    }
   }
  }
 }
}
