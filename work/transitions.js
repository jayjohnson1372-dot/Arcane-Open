// Travel has its own shuffle. Viewing an illustration cannot consume shot,
// shop or daily-challenge randomness. Remember the unused scenes on reload.
let travel=null,lastPostcard=read('postcard',{})
const openingScene=135
const loadingArt=Array.from({length:10},(_,k)=>127+k)
function nextScene(){
 const last=lastPostcard,left=last?.left
 let bag=Array.isArray(left)&&new Set(left).size===left.length&&left.every(i=>loadingArt.includes(i))?[...left]:[]
 if(!bag.length){
  bag=[...loadingArt]
  for(let j=bag.length-1;j>0;j--){
   const k=floor(Math.random()*(j+1))
   ;[bag[j],bag[k]]=[bag[k],bag[j]]
  }
  if(bag.at(-1)===(last?.id??openingScene))bag.unshift(bag.pop())
 }
 const id=bag.pop()
 lastPostcard={id,left:bag}
 storeData('postcard',lastPostcard)
 return id
}
function resumeTravel(data){
 travelTo(layoutIndex(data.S),()=>restoreRun(clone(data)),data.screen,data.S.hole,false)
}
function travelTo(index,action,destination='',slot=index,preview=true){
 if(travel)return
 if(!assets.length){action();return}
 buttons=[];moveKeys.clear();down=false;speedUp=false
 travel={id:holes[index]?.hollow?442:holes[index]?.winter?openingScene:nextScene(),index,slot,action,destination,preview,frames:0,start:clock,skip:false}
}
function paintTravel(id,index,subtitle,t,slot=index){
 const im=assets[id],hole=holes[index]
 c.save()
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=true
 rect(0,0,W,H,'#101827')
 // On narrow screens keep both the foreground character and the left vista.
 const w=clamp(H*im.width/im.height,min(W,2.08*H),W*1.12),h=w*im.height/im.width
 const x=(W-w)/2,y=(H-h)*.5
 if(hole?.winter&&!hole.authored)winterArrival(index,t)
 else{c.drawImage(im,x,y,w,h);scenicMargins(im,x,y,w,h)}
 if(hole)eveningCourse(0,0,W,H,true)
 c.imageSmoothingEnabled=false
 const left=hole?.winter?round(W*.055):round(max(W*.055,x+60)),foot=hole?.winter?H-72:round(min(H-70,y+h-52))
 const width=max(537,min(688,235+23*(hole?.name?.length||11)))
 c.save();c.translate(left-32,foot-182)
 poly([-120,6,width,0,width-75,58,width-19,44,width-98,116,width-66,108,width-145,224,-120,237],hole?.winter?'#0b2646f5':'#21102cee')
 poly([-120,6,width,0,width-62,16,-120,12],'#ffb628')
 poly([35,232,width-143,217,width-66,108,width-129,214],hole?.winter?'#59d3ff':'#f5441b')
 dots(0,22,203,120,'#92446588',9);c.restore()
 const title=hole?hole.name:'Arcane Open'
 c.shadowColor='#0a1020';c.shadowOffsetY=3;c.shadowBlur=5
 caps(hole?hole.region+'   /   HOLE '+numberLabel(index):courseName().toUpperCase(),left,foot-140,2,gold,'left')
 const capWidth=min(width-147,title.length*34)
 c.save();c.textAlign='left';c.textBaseline='middle';c.lineJoin='round'
 c.font='italic 900 52px "Avenir Next","Trebuchet MS",Arial,sans-serif'
 c.strokeStyle='#390f30';c.lineWidth=7;c.strokeText(title,left,foot-92,capWidth)
 c.fillStyle=cream;c.fillText(title,left,foot-92,capWidth);c.restore()
 c.shadowBlur=0;c.shadowOffsetY=0
 const meta=hole?'Par '+hole.par+'     •     '+holeCharacter(hole):'Four courses     •     36 holes'
 txt(meta,left+2,foot-43,22,'#ede0bd','left')
 rect(left+1,foot-12,277,2,grad(left,0,left+279,0,['#e4a652','#ffe5a5','#f0bb5e00']))
 if(!travelLights(left+7,foot+17))for(let i=0;i<3;i++){
  const u=reduceIdle.matches?.5:.5+.5*sin(6*t-i*1.55)
  dia(left+7+17*i,foot+17,3.7+2.3*u,i===1?cream:gold)
 }
 txt(subtitle,left+62,foot+16,18,'#f4d999','left')
 c.restore()
}
// Follow the hole's authored fairway route at a steady speed through bends.
// The preview lives on the loading job, outside the saved round and shot state.
function newFlyover(){
 const path=smoothPath([tee,...map.lanes[0].path])
 const lengths=[0]
 for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+dist(path[i-1],path[i]))
 const length=lengths.at(-1),out=1.60+length/400,still=!!reduceIdle?.matches
 return {path,lengths,length,out,still,start:clock,previous:clock,duration:still?1.25:out+1.79}
}
function flyoverPose(tour,t){
 const {path,lengths,length,out}=tour,b=map.bounds
 const wide={x:(b.left+b.right)/2,y:(b.top+b.bottom)/2,
  z:min((W-124)/(b.right-b.left),(H-100)/(b.bottom-b.top))}
 if(tour.still)return wide
 // Accelerate gently and slow to a stop over the cup.
 const u=clamp(t/out,0,1),progress=u-sin(TAU*u)*.105
 const d=progress*length
 let i=1
 while(i<lengths.length-1&&lengths[i]<d)i++
 const f=(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1)
 const mix=(a,b,k)=>a+(b-a)*k
 const z=min(W/210,H/clamp(length*.51,120,253))*(1+.18*easeBetween(u,.73,1))
 const view={x:mix(path[i-1].x,path[i].x,f),y:mix(path[i-1].y,path[i].y,f)-H*.16*(1-progress)/z,z}
 if(t<out+.34)return view
 // Ease out to show the entire hole before framing the player's opening shot.
 // Blend in screen coordinates so the pin never whips past on a long par 5.
 const between=(a,b,k)=>{
  const z=mix(a.z,b.z,k)
  return {x:mix(a.x*a.z,b.x*b.z,k)/z,y:mix(a.y*a.z,b.y*b.z,k)/z,z}
 }
 return t<out+1.04?between(view,wide,easeBetween(t,out+.34,out+1.04)):
  between(wide,camGoal,easeBetween(t,out+1.16,tour.duration))
}
function flyoverFrame(job){
 const tour=job.tour??=newFlyover(),t=clock-tour.start
 if(t>=tour.duration)return false
 courseTime+=max(0,clock-tour.previous);tour.previous=clock
 cam=flyoverPose(tour,t);cameraStep(0)
 c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=false
 rect(0,0,W,H,'#10162b')
 world(true)
 c.globalAlpha=1-easeBetween(t,tour.duration-.38,tour.duration)
 surveyFlight(tour,t)
 holePlaque(true);windDial(false,true)
 const x=W-221,y=H-77,w=204
 ledgerFrame(x,y,w,54,hit(x,y,w,54),false,1)
 brassType('Skip flyover',x+w/2,y+23,20,w-26)
 rect(x+16,y+39,w-32,3,'#411819')
 rect(x+16,y+39,(w-32)*t/tour.duration,3,'#ffe280')
 c.restore()
 handPointer()
 return true
}
function travelLights(x,y){
 const el=document.getElementById('travel-lights')
 if(!el?.children?.length||reduceIdle.matches)return false
 const sx=parseFloat(canvas.style.width)/W,sy=parseFloat(canvas.style.height)/H
 const transform=(rotated?'rotate(90deg) ':'')+'scale('+sx+','+sy+') translate('+(x-W/2)+'px,'+(y-H/2)+'px)'
 if(el.style.transform!==transform)el.style.transform=transform
 if(el.hidden)el.hidden=false
 return true
}
function travelFrame(){
 const job=travel,t=clock-job.start
 const ready=travelArtReady(job)
 if(!job.action&&!job.paint&&ready&&(job.skip||t>=(quickPlay()?.30:job.preview?.75:1.25))){
  const el=document.getElementById('travel-lights')
  if(el?.children?.length)el.hidden=true
  if(!job.skip&&!quickPlay()&&preferences.intro&&job.preview&&flyoverFrame(job))return true
  if(job.tour)cam={...camGoal}
  if(winterBackdrop){winterBackdrop=null;winterBackdropKey=''}
  travel=null;handStart=clock
  return false
 }
 const msg=job.destination==='reward'?'Returning to the Glade':job.destination==='end'?'Opening results':'Preparing the tee'
 const key=[W,H,canvas.width,canvas.height,rotated].join('/')
 // Only the winter sky and particles need continuous canvas updates.
 if(job.printed!==key||holes[job.index]?.winter){
  paintTravel(job.id,job.index,msg,t,job.slot)
  if(reduceIdle.matches||document.getElementById('travel-lights')?.children?.length)job.printed=key
 }
 // Present the postcard first, then paint the landscape out of view.
 // A skip removes the hold and flyover, never the readiness checks.
 if(++job.frames>=2&&job.action&&ready){
  const action=job.action
  job.action=null;job.building=true
  try{action()}finally{job.building=false}
  travelArtReady(job)
 }else if(job.paint&&ready)paintSlice(job)
 return true
}

