// One forecast per hole, drawn from its own seeded stream. Weather never
// rolls during a swing. Lighting changes are an overlay on the course only.
const seasons={
 clear:['Clear',1,'Dry turf','Clear skies leave the bounce and roll to the ground.'],
 cloud:['Overcast',1,'Dry turf','Cloud cover leaves the ground speed unchanged.'],
 mist:['Fog',1,'Shorter view','Mist softens distant terrain when scouting.'],
 drizzle:['Light rain',1.14,'Softer roll','Light rain softens first contact and shortens the roll.'],
 rain:['Rain',1.32,'Short roll','Wet ground cuts the first bounce and slows the ball.'],
 storm:['Thunder',1.4,'Short roll','A soaked fairway absorbs more bounce and roll.'],
 frost:['Frost',1,'Slick ice','Blue ice is faster than dry grass. Snow banks stop the ball.'],
 snow:['Snow',1.21,'Short roll','Fresh snow reduces roll. Watch the blue ice for faster slides.']
}
function courseWeather(seed,i,winter,force){
 const roll=rng((seed^Math.imul(i+734,0x5df71913))>>>0)
 roll();roll()
 const p=roll()
 let kind=winter?(p<.47?'snow':p<.82?'frost':p<.92?'cloud':'mist'):
   p<.45?'clear':p<.61?'cloud':p<.74?'drizzle':p<.84?'mist':p<.94?'rain':'storm'
 if(force&&Object.hasOwn(seasons,force))kind=force
 return {index:i,kind}
}
function prepareSky(i){
 const fixed=S.weatherRule||map.climate
 if(S.sky?.index!==i||!Object.hasOwn(seasons,S.sky?.kind)){
  // Respect weather which was already in effect on the tee at migration.
  const same=!!S.wind&&S.wind.index===i
  S.sky=courseWeather(S.weatherSeed,i,!!map.winter,S.version<56&&same?(map.winter?'frost':'clear'):fixed)
 }
}
function skyKind(){return S.sky?.kind||'clear'}
function wetTurf(){return seasons[skyKind()][1]}
function strongAir(mph,peak){
 if(mph<16||peak<18)return 1
 return 1+min(.28,(mph-15)*.052)*clamp((peak-18)/18,0,1)
}
function skyDetails(st=stats()){
 const [label,,cue,full]=seasons[skyKind()],s=[]
 if(cue!=='Dry turf'&&skyKind()!=='frost')s.push(cue)
 if(iceLane)s.push('Slick ice')
 const high=localAir(st,shotWind()).mph>=16
 if(high)s.push('High drift')
 const weather=s.length?s.join(' · '):map.winter?'Cold air':'Dry weather'
 const charged=skyKind()==='storm'&&linksGround?.id===8&&linksGround.tier>0
 return [charged?'Fey storm':label,weather,full+(charged?' Currents over water pull 25% harder.':high?' High shots drift farther in strong wind.':'')]
}
// Small ink-and-wash weather emblems in the outer margin of the score.
function skyEmblem(x,y,kind){
 c.save();c.translate(x,y);c.lineJoin=c.lineCap='round'
 const outline='#443026',snow=kind==='snow'||kind==='frost'
 if(kind==='clear'||kind==='cloud'||kind==='mist'){
  c.save()
  if(kind!=='clear'){c.translate(-5,-5);c.scale(.71,.71)}
  for(let j=0;j<8;j++){
   c.rotate(TAU/8)
   poly([-2.2,-8,0,-14,2.2,-8],'#ffb738');brush(1.25,'#844014')
  }
  ring(0,0,7.3,7.3,outline,grad(0,-7,0,7,['#fff296','#ffb01c','#d46315']),1.5)
  oval(-1.7,-2.9,3.3,1.7,'#fff8b9');c.restore()
 }
 if(kind==='mist'){
  for(let i=0;i<3;i++){
   const offset=i===1?3:-2
   ln(-9+offset,i*4,11+offset,i*4,'#3a514e',3)
   ln(-9+offset,i*4-.35,11+offset,i*4-.35,'#f4fff6',1.4)
  }
 }else if(kind!=='clear'&&!snow){
  const storm=kind==='storm',dy=kind==='cloud'?4:-1
  c.save();c.translate(0,dy)
  c.beginPath();c.moveTo(-8,4);c.bezierCurveTo(-17,4,-15,-7,-8,-6)
  c.bezierCurveTo(-6,-15,6,-12,7,-6);c.bezierCurveTo(15,-8,17,4,8,4)
  c.closePath()
  flood(grad(0,-10,0,4,storm?['#afacbd','#554668']:['#fffbe3','#99b9bf']));brush(1.9,outline)
  ln(-7,-4,-3,-6,storm?'#e3e2fb':'#fffced',2)
  if(storm){
   poly([-2,0,4,0,1,6,5,6,-4,16,-1,8,-5,8],'#ffcf32');brush(1.4,outline)
  }else if(kind!=='cloud'){
   for(let j=-1;j<=1;j++){
    const bottom=kind==='drizzle'?10:j?11:14
    ln(j*7+1,7,j*7-1,bottom,'#1b5669',2.8)
    ln(j*7+1,7,j*7-1,bottom,'#92ebf8',1.2)
   }
  }
  c.restore()
 }else if(snow){
  for(const [width,tone] of [[3.4,'#21485b'],[1.3,'#c6faff']]){
   for(let j=0;j<6;j++){
    c.rotate(TAU/6)
    ln(0,0,0,-12,tone,width);ln(0,-6,-3,-9,tone,width);ln(0,-6,3,-9,tone,width)
   }
  }
 }
 c.restore()
}
// The original round clock advances a fraction of a hole on each real
// strike. Menu and Glade time never consume daylight. Short custom nines,
// Frostveil's eleven and long saved Highlands rounds keep their own spans.
function daylight(){
 if(!S||!P||!Number.isFinite(S.hole))return .42
 const n=max(1,roundOrder().length)
 return clamp((S.hole+min(.91,.24*(P.shotsTaken||0)+(reduceIdle.matches?0:.12*(1-Math.exp(-courseTime/85)))))/(n-.44),0,1)
}
function sunName(f=daylight()){
 return f<.23?'Dawn':f<.62?'Daylight':f<.78?'Sunset':f<.9?'Twilight':'Moonlight'
}
function sunlight(f=daylight()){
 const dawn=1-easeBetween(f,0,.27),sunset=easeBetween(f,.51,.72)*(1-easeBetween(f,.72,.86))
 const dusk=easeBetween(f,.68,.843)*(1-easeBetween(f,.843,.977))
 const moon=easeBetween(f,.83,.99)
 const gold=min(1,.33*dawn+.658*sunset+dusk)
 return {dawn,sunset,dusk,moon,gold,low:min(1,.32*dawn+sunset*.72+dusk+.54*moon)}
}
// A cooler foreground turns into pale amber in the far, sunward corner.
// The largest warm areas are in the landscape itself, before grass and
// shadows, so dark objects retain their weight under the low sun.
// The sky contains gradients only. Flatten its static washes at a small
// resolution and composite once instead of filling a Retina view up to
// five times per frame. Camera changes never rebuild the scenery to do it.
const skyFilms=new Map()
function eveningCourse(x,y,w,h,atlas=false,f=titleOpen?.42:daylight(),weather=null){
 const level=preferences.environment??2
 if(!level)return
 const cold=weather==='snow'||weather==='frost'
 const gray=weather==='cloud'||weather==='drizzle'||weather==='rain'
 if(f>=.27&&f<=.51&&!cold&&!gray&&weather!=='storm')return
 const light=round(f*1024),width=240,height=clamp(round(width*h/w),64,450)
 const key=[atlas,overview,light,height,weather].join('/')
 let im=skyFilms.get(key)
 if(!im){
  if(skyFilms.size>=10)skyFilms.delete(skyFilms.keys().next().value)
  im=make(width,height,()=>{
   skyWash(0,0,width,height,atlas,light/1024)
   function coat(strength,colors){
    c.globalAlpha=strength*(overview?.51:1)
    rect(0,0,width,height,grad(0,0,width*.62,height,colors))
   }
   if(weather==='storm')coat(.83,['#292a4f3f','#17293822','#2a204a41'])
   else if(gray)coat(.73,['#25375528','#162b431b','#4346721d'])
   if(cold)coat(.77,['#cbe6ff22','#ceecff00','#2456ad24'])
  })
  skyFilms.set(key,im)
 }
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(im,x,y,w,h);c.restore()
}
function skyWash(x,y,w,h,atlas,f){
 const level=preferences.environment??2
 if(!level)return
 const {dawn,sunset,dusk,moon}=sunlight(f)
 if(!(dawn||sunset||dusk||moon))return
 const strength=atlas?.72:overview?.66:1
 c.save()
 const wash=(opacity,colors)=>{
  if(opacity<.001)return
  c.globalAlpha=strength*opacity
  rect(x,y,w,h,grad(x+w*.22,y-h*.035,x+w*.78,y+h*1.035,colors))
 }
 wash(dawn,['#ffe4a330','#ed843e11','#5720671c'])
 wash(sunset,['#ff933740','#ffbc5225','#d5764412','#6e264837'])
 wash(dusk,['#ff953336','#ffad3c1c','#aa4a3221','#47307135','#171a555d'])
 wash(moon,['#23375e34','#1a26633a','#1714495e'])
 if(dusk>.01){
  // Feathered light at the treetops gives way to cool, clear ground
  // around the ball. No cone, hard boundary or tint in the aiming layer.
  c.globalAlpha=strength*dusk
  const r=.79*max(h,w),u=x+.147*w,v=y-.102*h
  const haze=c.createRadialGradient(u,v,0,u,v,r)
  haze.addColorStop(0,'#ffb84242');haze.addColorStop(.51,'#ffa03919');haze.addColorStop(1,'#f7cb9800')
  rect(x,y,w,h,haze)
  // A narrow sunbreak falls across the fairway. Keep the outer margins
  // and the near rough cool so the hazards retain their local colors.
  c.globalAlpha=strength*dusk*(atlas?.45:.87)
  const streak=c.createLinearGradient(x+w*.31,y+h*.8,x+w*.7,y)
  for(const [at,ink] of [[0,'#32195312'],[.32,'#f4831b00'],[.43,'#ffb03116'],[.48,'#ffba381b'],[.59,'#ff9a2800'],[.65,'#ffca520d'],[.74,'#ffbc4800'],[1,'#64255007']])streak.addColorStop(at,ink)
  rect(x,y,w,h,streak)
 }
 c.restore()
}
let cloudBrush
function cloudShadow(t,strength){
 cloudBrush??=make(501,281,()=>{
  const r=rng(36510)
  for(let n=0;n<20;n++){
   const x=108+r()*285,y=76+r()*133,v=44+r()*76
   glow(x,y,v,'#10233633')
  }
 })
 const u=cos(S.wind.angle)*(.55+S.wind.mph*.14)+.34
 c.save();c.imageSmoothingEnabled=true;c.globalAlpha=strength
 for(let i=0;i<5;i++){
  const width=440+92*i,r=width+W
  const x=((i*353.72+t*6*u+ox*.08)%r+r)%r-width
  const y=((i*251.66+t*4.7+oy*.08)%(H+175)+H+175)%(H+175)-150
  c.drawImage(cloudBrush,x,y,width,width*.577)
 }
 c.restore()
}
function skyGrade(){
 const kind=skyKind(),t=reduceIdle.matches?0:courseTime,f=daylight(),level=preferences.environment??2
 c.save()
 if(!overview&&level>1)cloudShadow(t,kind==='clear'?.19:kind==='cloud'?.34:.14)
 eveningCourse(0,0,W,H,false,f,kind)
 if(kind==='mist'){
  // Leave the ball and planning overlays legible. Scouting into the
  // distance thickens the haze, but never hides a hazard boundary.
  const p=screenPos(P.ball),r=clamp(125*sx,220,658)
  const fog=c.createRadialGradient(p.x,p.y,r*.2,p.x,p.y,r*1.79)
  fog.addColorStop(0,'#ebfff900');fog.addColorStop(.47,'#e2f7ff2c')
  fog.addColorStop(1,scouting?'#d3edee76':'#c8e1ee56')
  c.globalAlpha=flight?.7:1;rect(0,0,W,H,fog)
 }
 c.globalAlpha=1
 if(level>0&&!overview&&!screen&&detailAmount()){
  if(['drizzle','rain','storm'].includes(kind))rainCrossing(kind,t)
  if(f>=.65&&!map.winter&&level>1&&!flight)nightLights(t,min(1,(f-.65)*6))
 }
 c.restore()
}
function rainCrossing(kind,t){
 const strength=kind==='drizzle'?.41:kind==='rain'?.81:1
 const count=min(236,round(W*H/7900*strength*detailAmount()))
 const dx=cos(S.wind.angle)*S.wind.mph*6
 c.save()
 c.strokeStyle='#dcf8ff';c.lineCap='round'
 for(let j=0;j<3;j++){
  const speed=279+j*103,len=6+5*j
  c.beginPath()
  for(let n=j;n<count;n+=3){
   const x=((n*351.676+dx*t)%(W+20)+W+20)%(W+20)-10,y=(n*163.36+t*speed)%(H+17)-16
   c.moveTo(x,y);c.lineTo(x+len*(dx-16)/speed,y+len)
  }
  c.globalAlpha=(.23+.067*j)*(flight?.63:1);c.lineWidth=1+j*.19;c.stroke()
 }
 // A slow silver lift behind the clouds rather than a flashing white screen.
 if(kind==='storm'){
  const pulse=((t+layoutIndex()*1.73)%27-6)/.42
  if(abs(pulse)<2){c.globalAlpha=.108*Math.exp(-pulse*pulse);rect(0,0,W,H,'#f2f2ff')}
 }
 c.restore()
}
function nightLights(t,strength){
 c.save()
 for(let i=0;i<min(80,hollows.length);i+=2){
  const p=hollows[i],v=t+p.v,f=sin(v*.49)*.54+.41
  if(f<=0)continue
  const x=p.x*sx+ox+12*sin(v),y=p.y*sy+oy-7+9*cos(v*.78)
  if(x<0||x>W||y<0||y>H)continue
  c.globalAlpha=f*strength*detailAmount()
  glow(x,y,11,'#f8ff447c');oval(x,y,1.56,1.56,'#ffffc3')
 }
 c.restore()
}
