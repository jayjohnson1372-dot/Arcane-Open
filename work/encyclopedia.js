// The Encyclopedia belongs to the local player, independent of the current
// tournament. Entries are written by encounters, never by landing forecasts.
const specimens=[
 ['water','Water hazard','waterfall','The fish have started a collection of their own. You are a generous patron.','Water adds one penalty stroke. The swing uses one hit.','A water skip travels '+hopYards+' yd and peaks at '+hopFeet+' ft.'],
 ['sand','Sand bunker','bunker','The marshal rakes the bunkers each morning. By noon they are full of little round dents.','Sand cuts carry by 40% and widens spread by 40%.','A sand club can remove these penalties.'],
 ['ridgePine','Ridge pine','ridgePine','The marshal planted this pine for shade. It has since taken up ball collecting.','A low shot can catch the branches.','Look for a clear angle past the trunk.'],
 ['bankWillow','River willow','bankWillow','The tips of its branches have been fishing longer than the keeper has.','Low shots can deflect from a trunk.','Aim away from the roots on the inside bend.'],
 ['great','Great oak','great','Three caddies once linked arms around this trunk. They needed four more caddies.','A wide trunk can block the direct line.','Try an iron or use a bypass spell.'],
 ['broad','Broadleaf','broad','Its shade attracts every spectator in the valley, including the ones with terrible advice.','Low shots can deflect from a trunk.','Watch the obstacle odds as you change your aim.'],
]
let journal=read('encyclopedia',{}),bookPage=-1,bookNews=[],newsUntil=0
if(!journal||typeof journal!=='object'||Array.isArray(journal))journal={}
const seenPage=i=>!!journal[specimens[i][0]]
const seenCount=()=>specimens.filter(([id])=>journal[id]).length
function discover(id){
 if(map?.authored)return
 const i=specimens.findIndex(s=>s[0]===id)
 if(i<0||seenPage(i))return
 journal[id]={layout:layoutIndex(),course:course[0],hole:S.hole,order:seenCount()+1}
 storeData('encyclopedia',journal)
 bookNews.push(i)
}
function recordLie(o){
 if(o.waterContact||o.label=='Water')discover('water')
 if(P.spores)discover('spore')
 if(!o.penalty&&lie(o.q)=='Sand')discover('sand')
 for(let idx of [o.block,...o.broken,...(o.bypassed||[])])if(trees[idx])discover(trees[idx].pic)
}
function openBook(){
 bookPage=specimens.reduce((latest,[id],i)=>journal[id]&&(latest<0||journal[id].order>journal[specimens[latest][0]].order)?i:latest,-1)
 openMenu('encyclopedia')
}
function bookNotice(){
 if(!bookNews.length||flight||screen||overview)return
 if(!newsUntil)newsUntil=clock+3.7
 if(clock>newsUntil){bookNews.shift();newsUntil=0;return}
 let i=bookNews[0],w=244,y=14
 box(W/2-w/2,y,w,49,'#23130bea',8)
 bookImage(specimens[i][0],specimens[i][2],W/2-104,y+24,37)
 txt('Added to Encyclopedia',W/2+12,y+14,13,gold)
 txt(specimens[i][1],W/2+12,y+33,16,pale,'center',1)
 zone(W/2-w/2,y,w,49,()=>{openBook();bookPage=i;bookNews.shift();newsUntil=0})
}
function turnPage(delta){
 if(!seenCount())return
 let i=bookPage<0&&delta<0?0:bookPage
 do{i=(i+delta+specimens.length)%specimens.length}while(!seenPage(i)&&i!==bookPage)
 bookPage=i;tone(288,.07)
}
function bookKey(k){
 if(k=='i'||k=='escape'){if(bookPage>=0&&k=='escape')bookPage=-1;else closeMenu();return true}
 if(k=='arrowleft'||k=='arrowright'){
  if(seenCount())turnPage(k=='arrowright'?1:-1)
  return true
 }
 if(k=='enter'||k==' '){if(bookPage<0&&seenCount())turnPage(1);else closeMenu();return true}
 return false
}
function bookImage(id,pic,x,y,w){
 if(pic=='bunker'){
  c.save();c.translate(x,y);c.rotate(-.42)
  for(let [k,col] of [[1,'#392a1a'],[.94,'#8f562a'],[.84,'#f2bd6b'],[.73,'#ffe098']]){
   oval(-w*.18,0,w*.28*k,w*.25*k,col);oval(w*.17,w*.046,w*.29*k,w*.20*k,col)
  }
  for(let i=0;i<36;i++)dot(w*.28*sin(i*13),w*.115*cos(i*7),i%3?'#bd8039':'#ffffc1',w*.014)
  c.restore()
 }else if(w<100)itemArt(pic,x,y,w)
 else{
  c.save();c.shadowColor='#2611278c';c.shadowOffsetY=7;c.shadowBlur=8
  itemArt(pic,x,y,w)
  c.restore()
 }
}
function specimenPrint(i,x,y){
 let [id,,pic]=specimens[i],im=assets[bookPhoto(i)]
 c.save();c.translate(x,y);c.rotate(-.053)
 rect(-175,-167,355,355,'#55260f60')
 rect(-181,-181,362,362,'#b88043')
 rect(-179,-179,358,358,'#ffefbe')
 c.save();c.beginPath();c.rect(-163,-163,326,326);c.clip()
 let size=min(284,im.width-4,im.height-4)
 c.drawImage(im,round((im.width-size)/2),round((im.height-size)*.51),size,size,-164,-164,328,328)
 let vignette=c.createRadialGradient(0,0,56,0,0,231)
 vignette.addColorStop(0,'#17163808');vignette.addColorStop(1,'#150c24bc');c.fillStyle=vignette;c.fillRect(-164,-164,328,328)
 oval(0,103,100,21,'#19232a60')
 bookImage(id,pic,0,0,264)
 pix('fern',-147,138,98,67);pix('daisy',144,136,79,68)
 c.restore()
 for(let z of [-1,1]){
  c.save();c.translate(z*147,z*149);c.rotate(-PI/4)
  rect(-54,-15,108,31,'#c1904a97');rect(-53,-13,105,27,'#f6d48783');c.restore()
 }
 c.restore()
}
function showBook(panel){
 const y=panel(1120,bookPage<0?406:698,'Encyclopedia'),m=W/2,x=m-560,n=seenCount()
 if(bookPage<0){
  txt(n+' of '+specimens.length+' discoveries',m,y+111,22,gold,'center',1)
  txt(n?'Select a discovery to read the field notes.':'Meet a hazard on the course or in practice to add its picture here.',m,y+144,18)
  for(let [i,[id,name,pic]] of specimens.entries()){
   let u=m+(i-2.5)*153-67,v=y+181,unlocked=seenPage(i)
   let hot=unlocked&&zone(u,v,134,94,()=>bookPage=i)
   if(unlocked){
    paperTray(u,v,134,94,hot,false)
    bookImage(id,pic,u+67,v+37,63)
    txt(name,u+67,v+78,name.length>14?12:14,hot?gold:pale,'center',1)
   }else{
    box(u,v,134,94,'#9e69342b',8);box(u+2,v+2,130,90,'#f8dfad86',7)
    paperHeading('?',u+67,v+39,36,70,'center','#97633b')
    txt('No. '+String(i+1).padStart(2,'0'),u+67,v+74,14,fog)
   }
  }
  btn(m-110,y+301,220,55,'OK',closeMenu,true,21)
  return
 }
 let [id,name,pic,lore,rule1,rule2]=specimens[bookPage],u=x+482
 specimenPrint(bookPage,x+248,y+321)
 paperHeading(name.toUpperCase(),u,y+160,36,568)
 txt('First seen at '+journal[id].course,u,y+204,18,bookTeal,'left')
 let lines=(copy,start,size,col,bullet=false)=>{
  c.save();c.font='italic 700 '+size+'px "Avenir Next","Trebuchet MS",Arial,sans-serif'
  c.textAlign='left';c.textBaseline='middle';c.fillStyle=col
  let line='',x0=u+(bullet?25:0),v=start
  if(bullet)dia(u+6,start,6,col)
  for(let word of copy.split(' ')){
   if(c.measureText(line+word).width>520){c.fillText(line.trim(),x0,v);line='';v+=size*1.34}
   line+=word+' '
  }
  c.fillText(line.trim(),x0,v);c.restore()
  return v+size*1.34+16
 }
 let v=lines(lore,y+264,23,bookInk)
 v=lines(rule1,max(v+17,y+393),21,bookRed,true)
 lines(rule2,v,21,bookRed,true)
 rule(x+74,y+553,972)
 btn(x+60,y+585,195,68,'All entries',()=>bookPage=-1,false,19)
 if(n>1){
  btn(x+320,y+590,74,59,'‹',()=>turnPage(-1),false,30)
  btn(x+648,y+590,74,59,'›',()=>turnPage(1),false,30)
 }
 txt('No. '+String(bookPage+1).padStart(2,'0')+'    •    '+n+' / '+specimens.length,x+520,y+619,18,fog)
 btn(x+797,y+577,262,81,'OK',closeMenu,true,29)
}
