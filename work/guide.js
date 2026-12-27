// Practice is an isolated round. Its cards, gold and results do not write
// to the round slot, even if the window is reloaded on a practice tee.
let parkedRound=null
function tryHole(i){
 if(!holes[i])return
 if(titleOpen){parkedRound=titleSave}else if(!S.practice){
 checkpoint()
 parkedRound=read('run',null)||clone({S,screen:'',courseTime,choices,undo})
 }
 const golfer=titleOpen?pickHeroes[0]:heroId()
 travelTo(i,()=>newGame(0,0,true,i,[golfer,1]),'',i-firstHole(courseId(i)))
}
function practiceExitName(){return map?.authored?'Back to editor':parkedRound?'Return to saved round':'Title screen'}
function leavePractice(){
 if(map?.authored)return returnToDraft()
 let old=parkedRound||read('run',null)
 parkedRound=null
 if(old)resumeTravel(old);else showTitle()
}
function courseDetails(m,y,id,pad){
 paperHeading(courses[id],m-pad,y,26,368,'left')
 ledgerText(roundOrder(id).length+' holes    •    Par '+roundPar(id)+'    •    '+roundYards(id).toLocaleString('en-US')+' yd',m+pad,y,19,bookTeal,'right')
}
// North-up atlas exports have margins of forest on both sides. Keep the
// entire vertical sweep, using that forest as bleed in the tall windows.
// Pin offset from center, flag height and tee height in thousandths of
// the exported map height. Front-load these alongside the map illustrations
// so opening a menu never regenerates terrain or disturbs the current hole.
const atlasMarks=[[1.1837,248.119,825.3592],[-77.9286,155.6011,850.0052],[108.4382,160.974,852.8755],[-72.5748,142.7049,860.2264],[-103.5871,141.4061,879.5936],[86.0605,135.3259,875.1873],[-62.5039,140.5814,856.399],[-7.6847,233.7826,803.9456],[54.558,171.3152,871.8447],[16.4115,264.2394,776.2471],[60.2115,163.5443,888.7192],[100.278,152.3845,884.837],[63.62,134.0399,878.0706],[-113.9637,146.4187,885.0477],[95.6572,167.8668,857.517],[132.6196,219.2187,774.2545],[50.0624,173.4796,901.7514],[-48.9101,130.577,902.0192],[-42.5092,155.8022,887.2024],[22.5319,208.0035,826.8469],[-45.0522,154.6325,892.2015],[40.7948,212.1326,841.9662],[24.8476,152.7361,891.922],[8.9762,236.6271,774.3488],[-22.9182,152.4523,876.9795],[26.7093,156.2698,888.3473],[-41.6886,148.5115,883.4952],[-32.4401,188.5879,862.2744],[-40.4554,151.807,884.039],[32.9972,186.2376,858.4151],[-26.0516,155.3224,889.9758],[23.7844,145.0437,897.6876],[8.1447,132.8602,895.0227],[-36.6357,362.4324,718.0877],[12.4639,154.3138,894.049],[53.597,142.6566,890.1384],[-9.1392,117.908,894.9933],[11.5659,252.704,777.2485],[-15.2359,88.8376,910.8213],[18.1138,98.7824,906.232],[-15.3627,141.9445,880.2465],[-14.6608,242.2038,779.2427],[15.0931,86.1895,911.8981],[-13.7557,117.2419,902.7545],[11.319,92.3148,907.3683],[14.8018,97.6121,903.3563],[19.0334,275.959,760.8208],[-18.9639,83.6087,912.2916],[-13.9161,163.8245,853.3468],[13.3441,96.1266,906.5644],[-13.0752,89.8479,907.961],[-9.9473,327.1607,799.786],[15.0449,86.8978,913.2376],[-17.5638,107.0338,908.4897],[99.8438,220.5729,841.0938],[135.4688,302.6042,851.8229],[-44.2708,143.9062,873.6979],[89.8438,131.5104,882.8125],[-27.9688,195.3125,814.4792],[119.1667,152.3438,875.0],[-27.9688,180.3646,888.6979],[34.5313,153.0208,873.6979],[-85.2604,180.9896,854.8438],[37.7604,180.3646,862.6563],[111.3542,173.1771,832.0312],[26.7978,129.9366,922.3989],[-43.1446,124.6259,913.9954],[12.7833,131.8312,921.4952],[6.7569,138.2686,922.0873],[18.6197,128.8122,926.8348],[-53.7702,133.6874,930.8568],[-78.7597,129.7893,919.6864],[-7.1614,136.9101,917.0845],[15.6252,120.8048,927.2265],[13.9397,129.9366,922.3989],[-37.2052,113.0862,924.6292],[13.7478,131.8312,921.4952],[4.959,136.2638,921.8003],[9.6491,128.6914,926.8534],[-67.3649,133.716,930.925],[-82.2855,129.7893,919.6864],[-6.3828,136.9101,917.0845],[11.6726,121.0131,927.9199]]
// Match the exact projection used by the map in the atlas, including a
// diagonal tee on Frostveil Sound. Never generate the next hole to scout it.
function printedBounds(i){
 const hole=holes[i]
 if(hole.sound)return hole.box
 const [dx,py,ty]=atlasMarks[i],h=1000*(hole.start.y-hole.finish.y)/(ty-py)
 const w=h/1.65
 return {x:hole.finish.x-w/2-h*dx/1000,y:hole.finish.y-h*py/1000,w,h}
}
function mapPennant(u,v,h=20){
 c.save();c.translate(u,v);c.scale(h/20,h/20)
 oval(0,0,3.2,1.75,'#281c21')
 ln(0,0,0,-20,'#241620',3.8);ln(0,0,0,-20,'#fff3cb',1.75)
 poly([0,-20,14,-15,0,-10],'#ff4325');brush(1.5,'#511321')
 c.restore()
}
function winterButton(x,y,w,h,action){
 const hot=btn(x,y,w,h,'',action)
 const top=y-(hot?2:0)
 box(x+5,top+5,w-10,h-11,grad(x,top,x,top+h,['#3e778a','#245577','#192f4e']),5)
 brush(1.6,hot?'#fff9c7':'#bbdeea')
 c.save();c.imageSmoothingEnabled=true;c.drawImage(sealFor(36),x+10,top+3,h-7,h-7);c.restore()
 brassType('Winter preview',x+w/2+h*.36,top+h/2,20,w-h-16,'#fff8dc')
}
// Give the player a landmark to look for, never the solution to a tee shot.
function holeCharacter(hole){
 if(hole.chasm||hole.ravine?.length)return 'Ravine'
 if(hole.bridges?.length||hole.ravineBridge?.length)return 'Crossing'
 if(hole.streams?.length)return 'Creek'
 if(hole.lakes?.length||hole.shore?.length)return 'Waterside'
 if(hole.traps?.length>=3)return 'Bunkers'
 if(hole.winter)return 'Snowfield'
 return 'Woods'
}
function courseStrip(m,y,id,practice){
 const step=practice?135:112,w=step-9,h=practice?374:263
 const footer=practice?67:51,high=h-footer-5
 let focused
 for(const [k,i] of roundOrder(id).entries()){
  const hole=holes[i],x=m+(k-4)*step-w/2,cx=x+w/2
  const hot=practice?zone(x,y,w,h,()=>tryHole(i)):hit(x,y,w,h)
  const v=hot?y-5:y
  if(hot)focused=hole
  paperTray(x,v,w,h,hot,false)
  const im=assets[landscapeId(i)]
  if(im){
   c.save();box(x+5,v+5,w-10,high,'#1d3c2c',5);c.clip()
   c.imageSmoothingEnabled=true
   const span=(w-10)*im.height/high
   c.drawImage(im,(im.width-span)/2,0,span,im.height,x+5,v+5,w-10,high)
   eveningCourse(x+5,v+5,w-10,high,true)
   rect(x+5,v+5,w-10,high,grad(0,v,0,v+high,['#10203475','#0a240e00','#0a240e00','#06142147']))
   c.restore()
  }
  const [offset,pinV,teeV]=atlasMarks[i],u=cx+high*offset/1000
  const cup=v+5+high*pinV/1000,teeY=v+5+high*teeV/1000
  dia(u,teeY,4,'#3c200e');dia(u,teeY,2.8,'#ffdb65')
  oval(u,cup,2.7,1.7,'#251325')
  ln(u,cup,u,cup-16,'#2b1921',3);ln(u,cup,u,cup-16,'#fffdeb',1.4)
  poly([u,cup-16,u+11,cup-12,u,cup-8],'#ff4225');brush(1,'#511321')
  c.save()
  if(offset<0)c.translate(w-53,0)
  const tint=hot?'#9a321e':'#123f3c'
  poly([x+10,v+4,x+43,v+4,x+43,v+41,x+26.5,v+34,x+10,v+41],tint);brush(1.6,'#ffc769')
  brassType(numberLabel(i),x+26.5,v+19,17,25,'#fff2b0')
  c.restore()
  const foot=v+h-footer
  ln(x+6,foot,x+w-6,foot,'#945521',2)
  if(practice){
   paperHeading(hole.name,cx,foot+19,17,w-14,'center',hot?bookRed:bookInk)
   ledgerText('Par '+hole.par+'  •  '+holeCharacter(hole),cx,foot+43,15,bookTeal,'center',0,700,w-16)
  }else{
   paperHeading('Par '+hole.par,cx,foot+13,16,w-16,'center',bookInk)
   ledgerText(holeCharacter(hole),cx,foot+33,15,bookTeal)
  }
 }
 return focused
}
function practiceKey(k){
 const pages=courseOrder.concat(7,8,4,5,6)
 if(k==='arrowright'||k==='arrowleft')page=pages[(pages.indexOf(page)+(k==='arrowleft'?pages.length-1:1))%pages.length]
 if(k==='w')page=page>=4&&page<=6?courseOrder[0]:6
 if(page===6&&(k==='0'||k==='-'))tryHole(k==='0'?63:64)
 if(/^[1-9]$/.test(k))tryHole(firstHole(page)+Number(k)-1)
}
function wildAtlas(panel){
 const winter=page>=4&&page<=6
 const m=W/2,y=panel(1300,815,winter?'Winter preview':'Practice holes')
 if(winter){
  courseTabs(m+36,y+101,page,id=>page=id,[4,5,6])
  btn(m-599,y+111,225,54,'Campaign courses',()=>page=courseOrder[0],false,19,'W')
  ledgerText('29 holes',m+509,y+138,19,bookTeal)
 }else courseTabs(m,y+101,page,id=>page=id,courseOrder.concat(7,8))
 courseDetails(m,y+218,page,595)
 const focus=page===6?frostStrip(m,y+255):courseStrip(m,y+255,page,true)
 const current=!titleOpen&&courseId(layoutIndex())===page?holes[layoutIndex()]:null
 const spot=focus||current
 rule(m-580,y+654,1160)
 paperHeading(spot?spot.name:'Choose a hole to practice',m,y+681,23,710,'center',bookTeal)
 if(!winter)winterButton(m+359,y+732,236,53,()=>page=6)
 ledgerText(spot?.hint||'Practice leaves your saved round untouched.',m,y+713,18,bookInk,'center',0,600,1176)
 ledgerText(page===6?'Click a hole to play. Use 1–9, 0 and − to select by number.':'← and → switch courses. Click a hole or use keys 1–9 from left to right.',m,y+757,16,bookTeal)
}

function practiceDone(panel){
 if(map.authored)return trialResult(panel,true)
 let y=panel(640,531,'Practice complete',false),m=W/2
 txt(course[0]+'    •    Par '+par,m,y+124,22,gold,'center',1)
 txt(P.holed?(P.strokes===1?'Hole in one':result(P.strokes-par)):'Picked up',m,y+198,45,pale,'center',1)
 txt(strokeCount(P.strokes)+'    •    '+signed(P.score)+'    •    '+P.autoPuts+' automatic putt'+(P.autoPuts==1?'':'s'),m,y+254,18,fog)
 if(groveCard(S.trial))return trialFinish(y,m)
 btn(m-255,y+305,245,64,'Play again',()=>tryHole(layoutIndex()))
 if(map.winter||map.hollow){
  const next=layoutIndex()+1,limit=map.foxfire?83:map.hollow?74:map.sound?65:54
  btn(m+10,y+305,245,64,'Choose a hole',()=>openMenu('atlas'),next===limit)
  if(next<limit){
   btn(m-255,y+386,245,61,practiceExitName(),leavePractice,false,16)
   btn(m+10,y+386,245,61,'Next hole',()=>tryHole(next),true)
   txt('Practice results stay out of your round.',m,y+481,16,fog)
   return
  }
 }else btn(m+10,y+305,245,64,'Choose a hole',()=>openMenu('atlas'),true)
 btn(m-255,y+386,510,61,practiceExitName(),leavePractice)
 txt('Practice results stay out of your round.',m,y+481,16,fog)
}
let keyPulse=null

// A pencil mark belongs to the open map, never to a scorecard or the shot RNG.
// The exported atlas is north-up. Recover its scale from the two surveyed
// marks without loading terrain or touching the hole being scored.
let nextLine=0,nextMark=null
function scoutTee(){
 if(!['tally','reward'].includes(screen)||P.departing||trade||finalStop()&&S.mode!==3||!holes[layoutIndex(nextTee())])return
 nextLine=0;nextMark=null;moveKeys.clear();openMenu('nextMap')
}
function traceNextLine(i){nextLine=i;nextMark=null}
function nextMapKey(k){
 if(['escape','m','enter',' '].includes(k))closeMenu()
 if(k==='1'||k==='2')traceNextLine(+k-1)
 if(k==='arrowleft'||k==='arrowright')traceNextLine(1-nextLine)
 if(k==='backspace'||k==='delete')nextMark=null
}
function nextMapPanel(panel){
 const run=nextTee(),i=layoutIndex(run),hole=holes[i]
 const top=panel(1120,800,'Next hole map'),mid=W/2
 const b0=printedBounds(i),scale=min(407/b0.w,627/b0.h)
 const w=b0.w*scale,h=b0.h*scale,x=mid-298-w/2,y=top+420.5-h/2
 const plot=p=>({x:x+(p.x-b0.x)*scale,y:y+(p.y-b0.y)*scale})
 const point=()=>({x:b0.x+(mx-x)/scale,y:b0.y+(my-y)/scale})
 const hot=zone(x,y,w,h,()=>{nextMark=nextMark?null:point()})
 const route=hole.lanes[nextLine]||hole.lanes[0]
 const mark=nextMark||(hot?point():null)
 const path=mark?[mark,hole.finish]:route.path
 const art=assets[landscapeId(i)]
 ledgerFrame(x-9,y-9,w+18,h+18,false,false,1)
 c.save();box(x,y,w,h,'#243525',4);c.clip()
 c.imageSmoothingEnabled=true
 c.drawImage(art,x,y,w,h)
 eveningCourse(x,y,w,h,true)
 rect(x,y,w,h,grad(0,y,0,y+h,['#07162a4a','#07162a00','#07162a00','#07162a3d']))
 const tee=plot(hole.start),cup=plot(hole.finish)
 c.beginPath();c.moveTo(tee.x,tee.y)
 for(const p of path){const pt=plot(p);c.lineTo(pt.x,pt.y)}
 c.lineJoin='round';c.strokeStyle='#142231b3';c.lineWidth=5.5;c.stroke()
 c.setLineDash([7,6]);c.lineWidth=3;c.strokeStyle=mark?'#fff785':'#fff9d9';c.stroke();c.setLineDash([])
 for(const p of path.slice(0,-1)){
  const a=plot(p)
  ring(a.x,a.y,8,8,'#142127',nextMark?'#ffb743':'#fffed4',3)
  ring(a.x,a.y,3,3,'#215751','#215751',1)
 }
 ring(tee.x,tee.y,7,7,'#372420','#fffcbc',2.8)
 ring(cup.x,cup.y,7,4,'#fff6ca','#211921',2)
 ln(cup.x,cup.y,cup.x,cup.y-34,'#21162a',4);ln(cup.x,cup.y,cup.x,cup.y-34,'#fff2c0',2)
 poly([cup.x,cup.y-34,cup.x+26,cup.y-26,cup.x,cup.y-18],'#ff412a');brush(1.6,'#511321')
 c.restore()
 const a=mid-52,b=mid+501,wide=b-a,m=(a+b)/2
 ledgerText(courseName(run)+'    •    Hole '+(run.hole+1),a,top+117,19,bookTeal,'left',0,800,wide)
 paperHeading(hole.name,a,top+158,35,wide-183)
 ledgerText('Par '+hole.par+'   ·   '+holeCharacter(hole),b,top+160,21,bookInk,'right',0,800,170)
 rule(a,top+192,wide)
 const lines=ballTextLines(hole.hint,wide-6,18)
 lines.forEach((s,j)=>ledgerText(s,a,top+218+j*23,18,bookInk,'left',0,700,wide))
 for(const [j,line] of hole.lanes.slice(0,2).entries()){
  btn(a+j*(wide+14)/2,top+286,(wide-14)/2,52,(j+1)+'   '+line.name,()=>traceNextLine(j),!mark&&j===nextLine,18)
 }
 const help='Follow the line to scout the terrain before you tee off.'
 const advice=mark?(nextMark?'Click the map again to release your mark.':'Click to hold this landing spot.'):route.tip===hole.hint?help:route.tip
 ballTextLines(advice,wide-14,17).forEach((s,j)=>ledgerText(s,m,top+364+j*21,17,bookTeal,'center',0,700,wide))
 paperTray(a,top+408,wide,79,false,false)
 const bends=max(0,path.length-1)
 for(const [j,value] of [mark?'Custom':route.name,bends===0?'Direct':bends+' turn'+(bends===1?'':'s')].entries()){
  const cx=a+wide*(j?.75:.25)
  ledgerText(j?'Path':'Line',cx,top+431,15,bookInk)
  paperHeading(value,cx,top+461,23,241,'center',bookTeal)
 }
 ln(m,top+421,m,top+476,'#9058268a',1.5)
 paperHeading('Equipped clubs',a,top+525,23,244)
 ledgerText('Club distance   /   Spread',b,top+525,16,bookTeal,'right')
 for(const [j,kind] of ['Driver','Iron','Wedge'].entries()){
  const club=clubBook[P.selected[j]],cy=top+563+j*34
  const base=clubBaseline(club)
  itemArt(club.pic,a+16,cy,34)
  ledgerText(club.name+' '+kind,a+45,cy,18,bookInk,'left',0,700,310)
  ledgerText(spreadYards(base.reach)+' yd   /   '+spreadYards(base.radius)+' yd',b,cy,18,bookTeal,'right',0,800,182)
 }
 rule(a,top+662,wide)
 ledgerText(padUsing?'Point with either stick  ·  A to mark':'Move over the map to plan a line',a,top+707,17,bookInk,'left',0,700,310)
 btn(b-199,top+680,199,54,'Back',closeMenu,true,19,'M')
}
