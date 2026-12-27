// A single signed slip travels from the Roaming Tap to the tee.
// Only the paper, piping and wax are cached. Terms and scores stay live.
const deedHeight=266,deedStock=new Map(),deedType=new Map()
function slipTop(){return H-234-deedHeight}
function tavernSeal(x,y,r){
 c.save();c.translate(x,y);c.scale(r/20,r/20);c.rotate(-.16)
 for(const i of [-1,1]){
  c.save();c.scale(i,1)
  poly([0,9,13,9,19,31,12,27,7,34],'#882023');brush(1.6,'#501314')
  poly([4,16,11,15,15,27,11,25,8,29],'#c8362a')
  ln(12.5,17,16,27,'#f77b48',1.25)
  c.restore()
 }
 const rim=[]
 for(let i=0;i<52;i++){
  const a=TAU*i/52,k=20+.9*cos(5*a)+.76*sin(7*a)+.55*sin(12*a)
  rim.push(k*cos(a),k*sin(a))
 }
 oval(.5,3,21,21,'#4c1a1299')
 poly(rim,grad(0,-20,0,20,['#ff7748','#cf3021','#75141c','#a6221e']));brush(1.8,'#591814')
 ring(0,0,16.7,16.7,'#801015',null,1.7)
 ring(0,0,14.5,14.5,'#ee6040',grad(0,-14,0,14,['#79101c','#bb2422','#df362a']),1.4)
 c.beginPath();c.arc(0,0,18.3,3.57,4.92);brush(1.65,'#ffb771')
 // A tiny tankard impressed in the publican's wax.
 for(const rear of [true,false]){
  c.save();c.translate(-1,rear?1.55:0)
  const col=rear?'#630f19':'#ffcf74'
  ring(6.5,0,4.4,4.7,col,null,2.2)
  poly([-6,-5,6,-5,6,8,-6,8],col)
  for(let i=0;i<4;i++)oval(-5+i*3.4,-5.6-(i%2)*1.3,2.8,2.7,col)
  ln(-6.5,8,6.5,8,col,1.8)
  if(!rear)for(let i=-3;i<=3;i+=3)ln(i,-1,i,5,'#ad3622',1.3)
  c.restore()
 }
 c.restore()
}
function deedRoll(w,lower){
 c.save();if(lower){c.translate(w,0);c.scale(-1,-1)}
 const colors=['#a05217','#f0bd63','#ffe6a2','#fff3bc','#f6ce79','#c0762e','#874315']
 tracePiece([6,1,[w*.42,3,w-9,-.4],[w+2,-1,w+2,13,w-5,14],[w*.35,17,6,14], [0,14,-1,2,6,1]])
 flood(grad(0,lower?16:0,0,lower?0:16,colors));brush(1.85,'#47200e')
 ring(6,7.5,5.4,6.6,'#5a2b0a','#eeb15a',1.2)
 ring(6,7.7,3.2,4.4,'#7b3a11','#7c3a15',1)
 c.beginPath();c.moveTo(6,13);c.bezierCurveTo(0,11,4,1,7,5);c.quadraticCurveTo(9,8,6,8);brush(1.5,'#ffe3a2')
 for(let i=0;i<4;i++)ln(w-10-3*i,2,w-9-3*i,5+i%2*2,'#9f501460',1.1)
 c.restore()
}
function deedPaper(w,h,town){
 const key=w+'x'+h
 if(!deedStock.has(key)){
  const art=make((w+16)*2,(h+20)*2,()=>{
   c.scale(2,2);c.translate(8,7);c.lineJoin=c.lineCap='round'
   box(4,12,w-8,h-9,'#1c0b0ba6',6)
   box(0,h-11,w,17,'#210f0b80',7)
   cutPaper(w,h,rng(80343+w*71+h))
   const mid=w/2
   for(const i of [-1,1]){
    c.save();c.translate(i<0?0:w,0);c.scale(-i,1)
    ln(13,13,13,h-13,'#a358258c',1);ln(15,13,15,h-13,'#ab632c6d',.65)
    for(let v of [30,h-30])poly([13,v-5,16,v,13,v+5,10,v],'#8b411db5')
    if(!town){
     ln(21,32,mid-78,32,'#9b4a1d',1.2)
     poly([mid-84,32,mid-78,29,mid-74,32,mid-78,35],'#953615')
     ln(23,147,mid-4,147,'#86381799',1.1)
     ln(23,201,mid-4,201,'#86381799',1.1)
    }
    c.restore()
   }
   if(!town){
    for(const v of [147,201])poly([mid-5,v,mid,v-3,mid+5,v,mid,v+3],'#803016')
    ln(mid,154,mid,194,'#86381787',1)
   }
   rect(9,13,w-18,13,grad(0,13,0,26,['#7c340e77','#7c340e00']))
   rect(9,h-28,w-18,15,grad(0,h-28,0,h-13,['#7c340e00','#7c340e55']))
   deedRoll(w,false);c.translate(0,h);deedRoll(w,true);c.translate(0,-h)
   tavernSeal(w-45,h-(town?38:40),town?18:21)
  })
  deedStock.set(key,art)
 }
 return deedStock.get(key)
}
function signDeed(name,x,y,width){
 c.save();c.translate(x,y);c.rotate(-.055)
 const ink='#42202a'
 c.beginPath();c.moveTo(-width*.48,12);c.bezierCurveTo(-width*.12,7,width*.56,7,width*.47,11);c.quadraticCurveTo(width*.44,12,width*.26,13)
 brush(1.1,ink)
 c.font='bold 21px "Snell Roundhand","Apple Chancery","Brush Script MT",cursive';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=ink;c.fillText(name,0,0,width)
 c.restore()
}
function deedLines(goal,width,rows){
 const key=goal+'|'+width+'|'+rows
 if(deedType.has(key))return deedType.get(key)
 c.save()
 // Keep units with numbers and distribute words across lines. A short
 // last line defeats the purpose of centering the written terms.
 const words=goal.split(' '),count=words.length
 let size=15,lines
 for(;size>=12;size--){
  c.font='600 '+size+'px "Trebuchet MS",Arial,sans-serif'
  const best=[{penalty:0,lines:[]}]
  for(let j=1;j<=count;j++){
   for(let i=j-1;i>=0;i--){
    const line=words.slice(i,j).join(' '),gap=width-c.measureText(line).width
    if(gap<0)break
    if(!best[i])continue
    const split=i&&/^\d+$/.test(words[i-1])&&/^(yards|shot|club|stroke)/.test(words[i])
    const penalty=best[i].penalty+gap*gap+(split?width*width:0)
    if(!best[j]||best[j].penalty>penalty)best[j]={lines:best[i].lines.concat(line),penalty}
   }
  }
  lines=best[count]?.lines||keyLines(goal,width)
  if(lines.length<=rows&&(lines.length-1)*(size+2)+size<=(rows===3?43:56))break
 }
 c.restore()
 const result={size:max(12,size),lines}
 if(deedType.size>=32)deedType.delete(deedType.keys().next().value)
 deedType.set(key,result)
 return result
}
function purseEntry(i,amount,u,town){
 const value=String(amount),s=town?16:20,r=town?8:10,y=town?113:181
 const amountWidth=min(town?34:43,value.length*s*.66)
 ledgerText(i?'Payout':'Stake',u,town?94:159,town?13:14,rustInk,'center',1)
 icon('coin',u-amountWidth/2-2,y+1,r*2)
 ledgerText(value,u+r+2,y,s,oakInk,'center',1,700,amountWidth)
}
function witnessMark(x,y,state){
 // The ribbon stays under the wax. The device impressed in it changes.
 c.save();c.translate(x,y);c.rotate(-.16);c.lineJoin=c.lineCap='round'
 const met=state===1
 const shades=met?['#c1ee85','#569b56','#11544e','#246649']:['#fb9463','#d0321e','#6c1021','#9a1819']
 const dark=met?'#173d32':'#610c19',shine=met?'#edffab':'#ffdf98'
 const edge=[]
 for(let i=0;i<52;i++){
  const a=TAU*i/52,k=21+.92*cos(5*a)+.8*sin(7*a)+.62*sin(12*a)
  edge.push(k*cos(a),k*sin(a))
 }
 poly(edge,grad(0,-21,0,21,shades));brush(1.9,dark)
 ring(0,0,16.4,16.4,dark,grad(0,-15,0,15,[shades[2],shades[1]]),2)
 ring(0,0,14.7,14.7,shades[0],null,1)
 c.beginPath();c.arc(0,0,18.4,3.66,5.1);brush(1.8,shine)
 for(const e of [1.9,0]){
  c.beginPath()
  if(met){c.moveTo(-8,-.1+e);c.lineTo(-2,6+e);c.lineTo(9,-6.2+e)}
  else{c.moveTo(-6,-6+e);c.lineTo(6,6+e);c.moveTo(-6,6+e);c.lineTo(6,-6+e)}
  brush(4.1,e?dark:shine)
 }
 c.restore()
}
function wagerSlip(x,y,w,town=false,interactive=true){
 const id=P.contract,[name,goal,tier]=contractAt(id)
 const dwarf=patrons[tier-1]?.[0]||'The Roaming Tap'
 const h=town?142:deedHeight,mid=w/2,inside=w-44
 const hot=interactive&&zone(x,y,w,h,()=>openMenu('equipment'),dwarf+'  •  '+goal)
 c.save();c.translate(x,y-(hot?2:0));c.imageSmoothingEnabled=true
 c.drawImage(deedPaper(w,h,town),-8,-7,w+16,h+20)
 const {size,lines}=deedLines(goal,inside,town?3:4)
 const mark=town?0:wagerMark()
 if(mark)witnessMark(w-45,h-40,mark)
 const statusInk=mark>0?'#146141':mark<0?'#a62a21':rustInk
 if(!town)ledgerText(mark>0?'GOAL MET':mark<0?'GOAL MISSED':'WAGER CONTRACT',mid,31,mark?14:12,statusInk,'center',1)
 ledgerText(name,mid,town?29:53,town?17:19,oakInk,'center',1,700,w-36)
 for(const [i,line] of lines.entries())ledgerText(line,mid,(town?62:93)+(size+2)*(i-(lines.length-1)/2),size,oakInk,'center',0,600,inside)
 if(town){
  signDeed(dwarf,(w-56)/2,106,min(136,w-220))
 }else{
  const ink=mark?statusInk:fernInk
  box(20,121,w-40,22,mark<0?'#b329161a':mark?'#3884521f':'#9e61171a',3)
  dia(24,132,2.4,ink);dia(w-24,132,2.4,ink)
  ledgerText(wagerProgress(),mid,132,15,ink,'center',0,800,inside-15)
  signDeed(dwarf,90,225,132)
 }
 for(const [i,amount] of [wagerStake(id),betTotal(id)].entries()){
  purseEntry(i,amount,town?(i?w-101:47):mid+(i?1:-1)*48,town)
 }
 c.restore()
}
