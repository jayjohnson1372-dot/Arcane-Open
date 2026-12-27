// Cut paper, curled edges and painted signs are drawn at layout size. Cached
// sheets avoid repainting the paper grain while a character animates.
let onPaper=false
const bookInk='#391930',bookRed='#9e1f23',bookTeal='#074f64'
function printedColor(col){
 if(!onPaper)return col
 if(col===gold||col==='#ffc178'||col==='#ffb69c'||col==='#e2b8a7')return bookRed
 if(col===fog||col==='#8891ae')return '#67442a'
 if(col===aqua||col==='#99e4d0'||col==='#83eaca')return bookTeal
 if(['#f0bcff','#efbfff','#f2b5ff','#d7adff'].includes(col))return '#743771'
 if(col==='#b6ee80'||col==='#83eaca')return '#2a6134'
 if(col===pale||col===cream||col==='#ffe079')return bookInk
 if(rColor.includes(col))return ['#5f422b','#2b5a41','#723273','#924816'][rColor.indexOf(col)]
 return col
}
function signText(value,x,y,size,maxWidth,fill='#fffcdf',edge='#542019',italic=false){
 c.save();c.translate(round(x),round(y))
 c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
 c.font=(italic?'italic ':'')+'900 '+size+'px "Arial Black","Avenir Next","Trebuchet MS",Arial,sans-serif'
 let scale=min(1,maxWidth/max(1,c.measureText(value).width))
 c.scale(scale,1)
 c.lineWidth=max(2,size*.128);c.strokeStyle=edge
 c.strokeText(value,0,2);c.strokeText(value,0,0)
 c.fillStyle=fill;c.fillText(value,0,0)
 c.restore()
}
function paperHeading(value,x,y,size,maxWidth=1000,align='left',col=bookRed){
 c.save();c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
 c.font='bold '+(size+1)+'px '+heraldFont
 c.fillText(value,x,y,maxWidth);c.restore()
}
function dots(x,y,w,h,col,spacing,flip=false){
 c.save();c.translate(x,y)
 if(flip){c.translate(w,h);c.rotate(PI)}
 for(let i=0;i<h/spacing;i++)for(let j=0;j<w/spacing;j++){
  const f=1-j*spacing/w-i*spacing/h
  if(f>.14)oval((j+(i%2)*.5)*spacing,i*spacing,spacing*.39*f,spacing*.39*f,col)
 }
 c.restore()
}
function scrollPanel(x,y,w,h,title,cap=0){
 ledgerFrame(x,y,w,h,false,true)
 onPaper=true
 const m=x+w/2,bw=min(cap||w-168,max(360,title.length*21+102,w*.50))
 ledgerFrame(m-bw/2,y-6,bw,76,false,false,1)
 for(const dir of [-1,1]){
  const cx=m+dir*(bw/2-27),cy=y+32
  ln(cx,cy-22,cx,cy+22,'#441710',4)
  ln(cx,cy-22,cx,cy+22,'#d4974e',1.8)
  dia(cx,cy,11,'#4c1f0e');dia(cx,cy,9,'#e69c43')
  dia(cx,cy,6,'#184338');dia(cx-1,cy-2,2,'#caffdb')
 }
 brassType(title,m,y+32,35,bw-90)
}
function paperTray(x,y,w,h,hot,active){
 box(x,y+3,w,h,'#75232a70',10)
 box(x,y,w,h,active?'#682033':hot?'#784032':'#ad6532',10)
 box(x+2,y+2,w-4,h-4,active?'#ff6e1e':'#fffcce',8)
 box(x+5,y+5,w-10,h-10,grad(x,y,x,y+h,active?['#ffdc73','#ffc150']:hot?['#ffe5a1','#f6c264']:['#fbe4ac','#efcb87']),6)
 if(active){poly([x+4,y+12,x+11,y+5,x+w-20,y+5,x+w-72,y+10,x+14,y+10,x+4,y+24],'#fffabc')}
}
