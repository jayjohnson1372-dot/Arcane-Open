// Edits, named snapshots and playtests are all independent of "run".
// A draft can be unfinished. Only a checked survey goes to the tee.
let studio=null,trialBook=null
const myPlot=()=>studio.doc.holes[studio.index]
const mySelection=()=>typeof studio.selected==='number'?myPlot().objects[studio.selected]:myPlot()[studio.selected]
const inStudio=()=>screen==='editor'&&studio
const designMsg=(text,warn=false)=>{studio.notice={text,warn,until:clock+4}}
function activeDraft(k='scratch'){
 const a=read('links.'+k,null)
 if(a)try{
  const doc=decodeDesign(JSON.stringify(a.doc))
  return {doc,index:clamp(Number.isInteger(a.index)?a.index:0,0,doc.holes.length-1),time:a.time}
 }catch{}
 return null
}
function keepDraft(k='scratch'){
 const {doc,index}=studio
 if(doc.holes.some(h=>h.land.length>=20000)||JSON.stringify(doc).length>880000){
  designMsg('Draft is too large. Simplify the terrain.',true);return false
 }
 const ok=storeData('links.'+k,{doc,index,time:Date.now()})
 if(k==='scratch')studio.unsafe=!ok
 if(!ok)designMsg('Storage full. Export your work before leaving.',true)
 return ok
}
function startDesigner(){
 const a=activeDraft()
 studio={doc:a?.doc||samplePlan(),index:a?.index||0,history:[],redo:[],selected:null,tool:'move',group:0,
  size:1,radius:22,angle:0,view:1,pan:{x:0,y:0},page:'',nameField:'',golfer:pickHeroes[0]||0,grid:false,unsafe:false}
 openMenu('editor');refreshDraft(true)
}
function refreshDraft(reset=false){
 const s=studio
 if(reset){
  Object.assign(s,{selected:null,page:'',drag:null,nameField:'',view:1,pan:{x:0,y:0}})
 }
 s.report=inspectPlot(myPlot());s.paint=openGrass(myPlot());s.texture=null
}
function planState(){return JSON.stringify({doc:studio.doc,index:studio.index})}
function limitHistory(stack,data){
 stack.push(data)
 let sum=0
 for(let i=stack.length-1;i>=0;i--){
  sum+=stack[i].length
  if(sum>3400000||stack.length-i>40){stack.splice(0,i+1);break}
 }
}
function commitPlan(old,reset=false){
 if(old===planState()){if(reset)refreshDraft(true);return false}
 const s=studio
 if(myPlot().land.length>=20000||JSON.stringify(s.doc).length>=880000){
  Object.assign(s,JSON.parse(old));refreshDraft(true);designMsg('Too much detail. Split this into two courses.',true);return false
 }
 limitHistory(s.history,old);s.redo.length=0;s.notice=null;s.leave=false
 refreshDraft(reset);keepDraft()
 return true
}
function stepBack(forward=false){
 const s=studio,a=forward?s.redo:s.history
 if(!a.length)return
 limitHistory(forward?s.history:s.redo,planState())
 const next=JSON.parse(a.pop()),reset=next.index!==s.index||s.page
 Object.assign(s,next);s.selected=null;s.nameField='';s.notice=null
 refreshDraft(reset);keepDraft()
}
function changePlan(fn,reset=false){
 const before=planState()
 fn(studio.doc,myPlot())
 commitPlan(before,reset)
}
function setPlot(i){
 const s=studio
 s.index=(i+s.doc.holes.length)%s.doc.holes.length;s.notice=null
 refreshDraft(true);keepDraft()
}
function addPlot(mode){
 const s=studio
 if(s.doc.holes.length>=18)return designMsg('Up to 18 holes per course.',true)
 changePlan((d,h)=>{
  const piece=mode==='copy'?clone(h):newPlot(d.holes.length+1)
  if(mode==='copy')piece.name=h.name.slice(0,20)+' II'
  d.holes.splice(++s.index,0,piece)
 },true)
}
function movePlot(dir){
 const s=studio,i=s.index,j=i+dir
 if(j<0||j>=s.doc.holes.length)return
 changePlan(d=>{d.holes.splice(j,0,...d.holes.splice(i,1));s.index=j},true)
}
function removePlot(){
 changePlan((d,h)=>{
  if(d.holes.length===1)d.holes[0]=newPlot()
  else{d.holes.splice(studio.index,1);studio.index=min(studio.index,d.holes.length-1)}
 },true)
}
function replaceDraft(doc,index=0){
 const before=planState()
 studio.doc=clone(doc);studio.index=index;studio.page=''
 commitPlan(before,true)
}
function combineDraft(doc){
 if(studio.doc.holes.length+doc.holes.length>18)return designMsg('Up to 18 holes fit in one course.',true)
 changePlan(d=>{studio.index=d.holes.length;d.holes.push(...clone(doc.holes))},true)
}
function namedSave(i){
 if(!keepDraft(i))return
 studio.shelf[i]=activeDraft(i);studio.pending=-1;designMsg('Saved in slot '+(i+1)+'.')
}
function chooseShelf(){
 studio.page='files';studio.pending=-1
 studio.shelf=Array.from({length:4},(_,i)=>activeDraft(i))
}
function nameDraft(which){
 const s=studio
 s.nameField=which;s.text=(which==='hole'?myPlot():s.doc).name;s.fresh=true
}
function finishName(accept=true){
 const s=studio,key=s.nameField
 if(!key)return
 s.nameField=''
 if(accept){
  if(!safeDesignName(s.text)){designMsg('Use a name of 1 to 27 letters.',true);return}
  changePlan((doc,h)=>{(key==='hole'?h:doc).name=s.text.trim()})
 }
}
function selectTool(key){
 studio.selected=null;studio.tool=key;studio.notice=null
}
function removePiece(){
 const s=studio,i=s.selected
 if(typeof i!=='number')return designMsg('Select an object to remove.',true)
 changePlan((doc,h)=>h.objects.splice(i,1));s.selected=null
}
function turnPiece(n){
 if(typeof studio.selected==='number')changePlan(()=>{const p=mySelection();p.angle=(360+p.angle+n)%360})
 else studio.angle=(360+studio.angle+n)%360
}
function scalePiece(n){
 const s=studio
 if(typeof s.tool==='number')s.radius=clamp(s.radius+n*3,4,64)
 else if(typeof s.selected==='number')changePlan(()=>{const p=mySelection();p.size=clamp(p.size+n,0,4)})
 else s.size=clamp(s.size+n,0,4)
}
function closestPiece(p){
 const h=myPlot()
 if(dist(h.pin,p)<12||abs(p.x-h.pin.x)<6&&abs(p.y-h.pin.y+14)<11)return 'pin'
 if(dist(h.tee,p)<17)return 'tee'
 let id=null,best=Infinity
 h.objects.forEach((o,i)=>{
  const r=siteDia(o),theta=o.angle*PI/180,dx=p.x-o.x,dy=p.y-o.y
  const u=dx*cos(theta)+dy*sin(theta),v=dy*cos(theta)-dx*sin(theta)
  const tree=o.type==='fir'||o.type==='oak'
  const reach=o.type==='bridge'?hypot(u,v*.32):min(hypot(u,v),hypot(u,v+r*(tree?.65:.3)))
  if(reach<max(9,r*.65)&&reach<=best){best=reach;id=i}
 })
 return id
}
function workshopBounds(){
 const height=750,width=min(W-840,760)
 const z=(height-20)/lotH*studio.view
 const x=W/2-width/2,y=H/2-height/2+8
 return {x,y,w:width,h:height,z,cx:x+width/2+studio.pan.x,cy:y+height/2+studio.pan.y}
}
function planPoint(x=mx,y=my){
 const b=workshopBounds()
 return {x:round((x-b.cx)/b.z+lotW/2),y:round((y-b.cy)/b.z+lotH/2)}
}
function keepInLot(p){
 return {x:clamp(p.x,0,lotW-1),y:clamp(p.y,0,lotH-1)}
}
function steadyView(){
 const p=studio.pan,b=workshopBounds(),a=max(0,(lotW*b.z-b.w+26)/2),v=max(0,(lotH*b.z-b.h+26)/2)
 p.x=clamp(p.x,-a,a);p.y=clamp(p.y,-v,v)
}
function designerZoom(amount,anchor=false){
 const s=studio
 if(s.drag||s.page)return
 const b=workshopBounds(),f=clamp(s.view*amount,1,5)/s.view
 s.view*=f
 const x=anchor?mx:W/2,y=anchor?my:H/2+8
 s.pan.x+=(x-b.cx)*(1-f);s.pan.y+=(y-b.cy)*(1-f);steadyView()
}
function placeDown(e){
 const s=studio,b=workshopBounds(),p=planPoint(),h=myPlot()
 if(s.page||s.drag||!hit(b.x,b.y,b.w,b.h))return
 const key=e.shiftKey?'pan':s.tool
 if(key!=='pan'&&dist(keepInLot(p),p)>0)return
 const g={key,id:e.pointerId,point:p,before:planState(),x:mx,y:my,offset:{x:0,y:0}}
 if(key==='pan')g.origin={...s.pan}
 else if(typeof key==='number'){
  paintSpot(s.paint,p,s.radius,key);s.texture=null
 }else if(key==='move'){
  const i=s.selected=closestPiece(p)
  if(i==null)return
  const o=mySelection();g.offset={x:o.x-p.x,y:o.y-p.y}
 }else if(key==='pin'||key==='tee'){
  s.selected=key;h[key]=p
 }else{
  if(h.objects.length>=150)return designMsg('150 objects fit on this hole.',true)
  s.selected=h.objects.length
  h.objects.push({type:key,...p,size:s.size,angle:s.angle})
 }
 s.drag=g;s.notice=null
 if(e.pointerId!=null)canvas.setPointerCapture?.(e.pointerId)
}
function placeMove(e){
 const s=studio,g=s.drag
 if(!g||g.id!==e.pointerId)return
 if(g.key==='pan'){
  s.pan={x:g.origin.x+mx-g.x,y:g.origin.y+my-g.y};steadyView();return
 }
 const p=planPoint(),a=keepInLot({x:p.x+g.offset.x,y:p.y+g.offset.y})
 if(typeof g.key==='number'){
  if(dist(a,g.point)){paintLine(s.paint,g.point,a,s.radius,g.key);s.texture=null}
 }else Object.assign(mySelection(),a)
 g.point=a
}
function placeUp(e){
 const s=studio,g=s.drag
 if(!g||e&&e.pointerId!==g.id)return
 if(e?.type==='pointerup'){pointer(e);placeMove(e)}
 s.drag=null
 if(g.key==='pan')return
 if(e?.type==='pointercancel'){
  Object.assign(s,JSON.parse(g.before));s.selected=null;refreshDraft();return
 }
 if(typeof g.key==='number')myPlot().land=packGrass(s.paint)
 commitPlan(g.before)
}
function exitDesigner(){
 const s=studio
 if(s.drag){placeUp();return}
 if(s.nameField){finishName(false);return}
 if(s.page){s.page='';return}
 if(s.unsafe&&!s.leave){s.leave=true;designMsg('Unsaved edits. Press close again to leave.',true);return}
 closeMenu();studio=null
}
function designerKey(e){
 const k=e.key.toLowerCase(),s=studio
 const mod=e.ctrlKey||e.metaKey
 if(mod&&!['s','z','y','a'].includes(k)||e.altKey)return
 e.preventDefault()
 if(s.drag){if(k==='escape')placeUp({type:'pointercancel',pointerId:s.drag.id});return}
 if(k==='escape')return exitDesigner()
 if(s.nameField){
  if(k==='enter')finishName(true)
  else if(k==='backspace'||k==='delete'){s.text=s.fresh?'':s.text.slice(0,-1);s.fresh=false}
  else if(k==='a'&&mod)s.fresh=true
  else if(e.key.length===1&&!mod&&(s.fresh||s.text.length<27)){s.text=(s.fresh?'':s.text)+e.key;s.fresh=false}
  return
 }
 if(s.page)return
 if(k==='z')stepBack(e.shiftKey)
 else if(k==='y')stepBack(true)
 else if(k==='r')turnPiece(e.shiftKey?-15:15)
 else if(k==='s'&&mod)chooseShelf()
 else if(k==='delete'||k==='backspace')removePiece()
 else if(k==='+'||k==='=')designerZoom(1.2)
 else if(k==='-')designerZoom(1/1.2)
 else if(k==='0')designerZoom(0)
 else if(k==='['||k===']')scalePiece(k==='['?-1:1)
 else if(k==='v')selectTool('move')
 else if(k==='g')s.grid=!s.grid
 else if(k==='enter')playDesign(false)
 else if(k==='arrowleft'||k==='arrowright'||k==='arrowup'||k==='arrowdown'){
  const dx=+(k==='arrowright')-+(k==='arrowleft'),dy=+(k==='arrowdown')-+(k==='arrowup')
  const q=mySelection(),step=e.shiftKey?5:1
  if(q)changePlan(()=>Object.assign(q,keepInLot({x:q.x+dx*step,y:q.y+dy*step})))
  else{s.pan.x-=dx*26;s.pan.y-=dy*26;steadyView()}
 }
}
function takeDesignFile(text,mode='open'){
 if(!inStudio()||studio.page!=='files')return
 try{
  // Accept incomplete *local* snapshots, but shared files must be playable.
  const doc=decodeDesign(text),survey=surveyPlans(doc)
  if(survey.error)throw Error(survey.error)
  if(mode==='append')combineDraft(doc)
  else replaceDraft(doc)
 }catch(e){designMsg(e.message||'Could not open that file.',true)}
}
function nativeDesign(action,data=''){
 const target=window.webkit?.messageHandlers?.arcaneCourses
 if(!target)return false
 target.postMessage({action,data});return true
}
window.arcaneCourseResult=(action,text,error)=>{
 if(!inStudio())return
 if(error)return designMsg(error,true)
 if(action==='save')designMsg('Course file saved.')
 else takeDesignFile(text,action)
}
function importDesign(append=false){
 const mode=append?'append':'open'
 if(nativeDesign(mode))return
 if(window.webkit?.messageHandlers?.arcanePad){
  designMsg('Use the new Mac app or open the HTML in a browser.',true);return
 }
 const node=document.createElement('input')
 node.type='file';node.accept='.json,application/json'
 const current=studio
 node.onchange=async()=>{
  try{
   const f=node.files[0]
   if(!f||f.size>900000)throw Error('Choose a course file under 900 KB.')
   const text=await f.text()
   if(studio===current)takeDesignFile(text,mode)
  }catch(e){if(inStudio())designMsg(e.message,true)}
 }
 node.click()
}
function outputDesign(one=false){
 const p=one?{...studio.doc,name:myPlot().name,holes:[myPlot()]}:studio.doc
 const report=surveyPlans(p)
 if(report.error)return designMsg(report.error,true)
 const text=JSON.stringify(p)
 if(nativeDesign('save',text))return
 if(window.webkit?.messageHandlers?.arcanePad)return designMsg('Export in the new Mac app or the browser.',true)
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}))
 a.href=url;a.download='Arcane-Links-'+p.name.replace(/[^a-zA-Z0-9-]+/g,'-')+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function clearDesignMaps(){
 holes.length=firstDesign;courseSeals.length=min(courseSeals.length,firstDesign)
 backdrop=-1;turfKey='';smallKey='';stillTag='';navKey='';oddsKey='';lineOdds.clear();previewOdds.clear()
}
function playDesign(all){
 const s=studio,d=all?s.doc:{...s.doc,holes:[myPlot()]}
 const report=surveyPlans(d)
 if(report.error){
  if(all)setPlot(report.invalid)
  designMsg(report.error,true);return
 }
 keepDraft();clearDesignMaps()
 const prepared=d.holes.map((h,i)=>buildDesign(d,i,report.plots[i]))
 holes.push(...prepared)
 trialBook={all,start:s.index,marks:[],names:d.holes.map(h=>h.name)}
 pickHeroes=[s.golfer,1]
 tryHole(firstDesign)
}
function returnToDraft(){
 if(!studio)return showTitle()
 if(trialBook?.all)studio.index=S.hole
 const hero=studio.golfer
 showTitle();clearDesignMaps();parkedRound=null;trialBook=null
 pickHeroes=[hero,1]
 openMenu('editor');refreshDraft();keepDraft()
}
function trialResult(panel,done){
 const scores=trialBook.marks,m=W/2,index=layoutIndex(),next=index+1<holes.length
 const rows=min(5,runLength()),foot=44*(5-rows)
 const y=panel(812,640-foot,done?'Hole complete':'Course test',!done)
 const count=scores.filter(Boolean).length
 const total=scores.reduce((sum,a)=>sum+(a?a.n-a.par:0),0)
 paperHeading(courseName(),m,y+111,31,698,'center')
 ledgerText(count+' of '+runLength()+' played    •    '+(count?signed(total):'Unscored'),m,y+150,19,bookTeal)
 const start=clamp(S.hole-2,0,runLength()-rows)
 for(let j=0;j<rows;j++){
  const i=j+start,a=scores[i],h=holes[firstDesign+i],v=y+200+47*j
  if(i===S.hole)box(m-338,v-20,676,40,'#ffce79',6)
  ledgerText(i+1,m-310,v,18,bookRed)
  ledgerText(h.name,m-274,v,18,bookInk,'left',1,700,315)
  ledgerText('Par '+h.par,m+87,v,18,bookInk)
  ledgerText(a?(a.holed?result(a.n-a.par):'Picked up'):i===S.hole?'Playing':'—',m+292,v,18,bookTeal,'right',0,700,146)
 }
 const f=y-foot
 rule(m-330,f+431,660)
 ledgerText(map.name+'    •    '+strokeCount(P.strokes)+'    •    '+P.autoPuts+(P.autoPuts===1?' putt':' putts'),m,f+466,19,bookInk,'center',0,700,650)
 btn(m-338,f+511,210,59,'Edit hole',returnToDraft,false,20)
 btn(m-106,f+511,210,59,'Restart hole',()=>tryHole(index),false,19)
 if(done&&next)btn(m+126,f+511,210,59,'Next hole',()=>tryHole(index+1),true,20)
 else if(done)btn(m+126,f+511,210,59,'Course library',()=>{returnToDraft();chooseShelf()},true,18)
 else btn(m+126,f+511,210,59,'Back',closeMenu,true,20)
 ledgerText('Playtesting leaves your saved round unchanged.',m,f+602,16,bookTeal)
}
