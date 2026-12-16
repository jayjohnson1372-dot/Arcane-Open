(()=>{
'use strict'
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),PI=Math.PI,TAU=PI*2,{sin,cos,abs,sqrt,floor,ceil,round,min,max,hypot,atan2,pow}=Math
let c=ctx,rand=Math.random
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function R(a,b){return a+rand()*(b-a)}
function I(a,b){return floor(R(a,b+1))}
function pick(a){return a[floor(rand()*a.length)]}
function clamp(v,l,h){return max(l,min(v,h))}
function make(w,h,paint){
 let a=document.createElement('canvas');a.width=w;a.height=h
 let t=c
 try{c=a.getContext('2d');c.imageSmoothingEnabled=false;paint();return a}
 finally{c=t}
}
function rect(x,y,w,h,col){if(pixels)return fill(round(x),round(y),round(w),round(h),col);c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,col,s=1){rect(x,y,s,s,col)}
function oval(x,y,w,h,col){x=round(x);y=round(y);h=max(.1,round(h));if(!pixels)c.fillStyle=col;for(let i=-floor(h);i<=h;i++){let d=round(w*sqrt(1-(i/(h+.32))**2));if(pixels)fill(x-d,y+i,d*2+1,1,col);else c.fillRect(x-d,y+i,d*2+1,1)}}
function ln(x,y,u,v,col,w=1){let n=ceil(max(abs(u-x),abs(v-y)))||1;for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,col,w)}
function poly(pts,col){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function grad(x,y,u,v,colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function glow(x,y,r,col){if(pixels){for(let i=4;i>=1;i--)oval(x,y,i*r/4,i*r/4,col.slice(0,7)+"22");return}let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function star(x,y,s,col){rect(x,y-s,1,s*2+1,col);rect(x-s,y,2*s+1,1,col);if(s>2)dot(x-1,y-1,col,3)}
function sprite(x,y,rows,colors,s=1){rows.forEach((row,i)=>[...row].forEach((ch,j)=>{if(colors[ch])rect(x+j*s,y+i*s,s,s,colors[ch])}))}
const ink='#201734',cream='#fff4cf',gold='#ffcf68',aqua='#73eeff'
let buf,pixels,palette={}
function beginPixels(){buf=c.createImageData(1080,620);pixels=new Uint32Array(buf.data.buffer)}
function endPixels(){c.putImageData(buf,0,0);pixels=buf=null}
function fill(x,y,w,h,col){
 let n=palette[col]
 if(!n){let a=parseInt(col.slice(1,7),16),b=col.length>7?parseInt(col.slice(7),16):255;n=palette[col]=((b<<24)|((a&255)<<16)|(a&65280)|(a>>16))>>>0}
 x+=180;y+=90
 let right=min(x+w,1080),bottom=min(y+h,620),alpha=n>>>24
 for(let j=max(0,y);j<bottom;j++){
 let i=j*1080+max(x,0),end=j*1080+right
 if(alpha==255){while(i<end)pixels[i++]=n}
 else for(;i<end;i++){let a=pixels[i],t=256-alpha;pixels[i]=0xff000000|((((n&0xff00ff)*alpha+(a&0xff00ff)*t)>>>8)&0xff00ff)|((((n&0xff00)*alpha+(a&0xff00)*t)>>>8)&0xff00)}
 }
}

const iconCache={}
function icon(name,x,y,size=32){
 if(!iconCache[name])iconCache[name]=make(24,24,()=>{
 let a=cream,b=gold,d='#9e5227',e='#7e90b0',f='#47385f',h='#ffd773'
 switch(name){
 case 'coin':oval(12,12,10,10,d);oval(12,11,10,10,h);oval(12,11,8,8,'#e28a21');oval(13,12,7,7,'#ffb323');ln(5,7,9,3,a,2);poly([12,5,16,11,12,17,8,11],d);ln(12,6,9,11,a);ln(15,12,12,16,a);break
 case 'gem':for(let [i,color] of ['#122044','#87e9ff','#1877d3','#36c7fe'].entries()){let k=[0,2,4,6][i];poly([12,k,22-k,9,20-k,17,12,24-k,4+k,17,2+k,9],color)}poly([12,3,18,10,12,9,6,10],'#e6ffff');poly([6,10,12,9,12,21],'#56ecff');ln(7,9,11,4,'#fff');break
 case 'deck':for(let j=4;j>=0;j-=2){rect(2+j,1+j,15,19,ink);rect(3+j,2+j,13,17,b);rect(4+j,3+j,11,15,'#695393');rect(5+j,4+j,9,13,'#392c63')}star(9,10,4,a);break
 case 'sound':case 'mute':rect(3,9,5,7,a);for(let j=0;j<6;j++)rect(7+j,9-j,1,7+j*2,a);if(name=='mute'){ln(16,9,22,15,b,2);ln(16,15,22,9,b,2)}else for(let i of [16,20]){let k=i==16?3:6;for(let j=-k;j<=k;j++)rect(i-j*j/k*.5,12+j,2,1,b)}break
 case 'menu':for(let i of [5,11,17])rect(3,i,18,2,a);break
 case 'left':case 'right':for(let j=-5;j<=5;j++)rect(11+(abs(j)-2)*(name=='left'?1:-1),12+j,3,1,b);break
 case 'driver':case 'iron':case 'wedge':case 'putter':
 ln(5,18,19,1,ink,3);ln(6,19,20,2,e,2);ln(6,18,20,1,a);ln(15,6,19,1,'#985735',3);ln(15,6,19,1,b)
 if(name=='driver'){oval(7,18,6,4,ink);oval(7,17,5,4,'#ad5c39');oval(7,16,5,2,'#f59438');rect(5,14,5,1,a);rect(2,18,10,2,'#6d4050');rect(10,15,2,5,'#dae1ea')}
 else {rect(2,16,10,6,e);rect(2,16,10,2,a);rect(9,15,3,7,b);if(name=='putter')rect(2,16,8,3,ink);if(name=='wedge')ln(2,16,6,13,a,2)}break
 case 'ball':for(let j=0;j<3;j++)ln(1+j*3,12+j*4,9+j*3,7+j*4,b,2);oval(15,9,7,7,'#a79db1');oval(14,8,6,6,'#fffefa');dot(14,11,'#c8c5cb',2);dot(18,8,'#c8c5cb',2);break
 case 'range':for(let i=0;i<17;i++)dot(3+i,17-sin(i/17*PI)*10,a,2);rect(4,20,16,1,b);dot(18,15,b,4);break
 case 'spread':for(let r of [10,6,2]){oval(12,12,r,r,a);if(r>2)oval(12,12,r-2,r-2,'#24304a')}break
 case 'undo':for(let i=0;i<26;i++)dot(12+cos(i/5-2)*8,12+sin(i/5-2)*8,a,2);for(let i=0;i<8;i++)rect(2+i,4+i,2,8-i,a);break
 case 'flag':rect(6,3,2,17,a);for(let i=0;i<12;i++)rect(8+i,4+floor(i/3),1,9-floor(i/1.5),'#ff7768');oval(7,20,5,1,b);break
 case 'sun':oval(12,12,9,9,h);star(12,12,11,a);oval(12,12,5,5,'#ffaf39');break
 case 'close':ln(5,5,18,18,a,2);ln(18,5,5,18,a,2);break
 case 'plus':rect(4,11,16,2,a);rect(11,4,2,16,a);break
 }
 })
 c.drawImage(iconCache[name],round(x-size/2),round(y-size/2),size,size)
}

// The planar course grid is in yards. All routes run north from a rectangular tee.
const Y=1,yd=1,tee={x:500,y:700},dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),yards=dist
let field,water=[],blooms=[],pin,course,day,boss,par,trees=[],map,terrain,backdrop=-1,features=[],courseTime=0,journey=null
let courses
const classicCourses=[
 ["King's Mill",436,150,5],["The Grey Tor",545,150,5],["Briar Gate",425,150,6],
 ["Witches Hollow",568,150,4],["Twin Fords",476,150,5],["Abbey Ruins",544,150,6],
 ["Northwatch",458,150,5],["Stillwater",539,150,5],["Queen's Keep",478,150,6]
]
// Position pairs are lateral offset and distance along the hole. The bends, banks,
// sight lines and shortcuts are authored together for each individual layout.
const classicLayouts=[
 // A generous centre off the tee. Cutting the mill corner brings the oak into play.
 {len:545,line:[0,3,-9,-34,1,-64],w:45,biome:0,
 sand:[[-61,192,16,23,-.6],[13,375,14,25,.34],[-91,520,10,16,-.36]],
 ponds:[[113,325,60,162,-.26],[98,238,43,76,.42]],banks:[],
 guard:[['great',-41,127,15,20]],
 events:[['burrow',17,216,11]],props:[['mill',-121,183,91],['hay',-95,171,24],['fence',-127,161,52],['cart',-161,171,34]]},
 // Two granite teeth mark the right edge of the turn. A short club stays clear of the cave.
 {len:515,line:[0,-26,-38,18,49,45],w:43,biome:1,
 sand:[[34,102,14,26,.54],[-70,281,15,28,.15],[75,480,12,16,.32]],
 ponds:[[-148,351,65,111,.15]],banks:[],
 guard:[['tor',-32,104,10,13],['crag',-49,98,8,7],['pile',53,365,11,9]],
 events:[['cave',62,220,98],['springwell',-39,207,20],['springwell',27,349,18]],
 props:[['crystal',-125,112,49],['pile',-102,104,32],['crystal',143,409,56],['cart',119,127,37]]},
 // The eastern fairway circles the lake. The sleeping golem on the west launches the ball across the bend.
 {len:620,line:[0,22,31,61,47,-12,-75],w:42,biome:2,
 sand:[[74,179,14,27,-.4],[104,318,14,24,.2],[-15,576,12,20,.4]],
 ponds:[[-111,396,107,150,-.10],[167,407,55,91,.6]],banks:[],
 guard:[['thorn',-6,129,10,21],['broad',19,340,14,20],['thorn',63,470,10,21]],
 split:[[6,142,21],[-29,177,21],[-48,204,23]],
 events:[['golem',-48,204,19,55,394]],props:[['castle',161,178,53],['wall',176,171,43],['arch',-189,553,53]]},
 // A hollow enclosed by a granite escarpment. The witch guards the high marsh.
 {len:424,line:[0,5,-37,-41,21,68],w:39,biome:3,
 sand:[[-48,110,12,19,.12],[-74,249,12,26,-.44],[63,359,12,18,.45]],
 ponds:[[-122,86,59,78,.25],[96,162,83,124,.24],[-112,377,79,80,.08],[162,354,48,93,-.18]],
 banks:[],guard:[['will',-43,159,12,17],['dead',49,288,10,14]],
 events:[['cave',-147,216,0],['spore',-11,241,7],['spore',-27,70,7]],
 props:[['weep',-104,154,55],['will',137,283,62],['will',-29,431,50],['fire',-184,206,18],['fire',-110,206,18]]},
 // Two water crossings. The staggered bridges are on the fairway side of each bank.
 {len:575,line:[0,21,8,-32,14,15,-24],w:46,biome:4,
 sand:[[-39,95,13,24,.21],[45,252,14,21,.22],[-44,477,17,15,-.48]],
 ponds:[],banks:[[161,.14,12,49],[376,-.12,14,-41]],
 guard:[['will',-36,228,12,15]],
 events:[['spring',5,110,13],['spring',-23,302,13]],props:[['millB',-120,202,72],['watch',128,433,41]]},
 // The central aisle between the two abbey ruins rewards a precise drive.
 {len:614,line:[0,19,13,53,36,-10,44],w:44,biome:5,
 sand:[[-41,142,15,20,-.5],[89,336,17,27,.53],[59,568,17,12,-.3]],
 ponds:[[-117,339,76,151,.13],[160,441,64,81,.1]],banks:[],
 guard:[['obelisk',-8,155,10,21],['obelisk',55,155,10,21],['tor',46,431,10,12]],
 events:[],props:[['arch',-116,132,74],['pillar',-157,129,26],['pillar',-75,128,26],['statue',145,252,57],['tower',132,160,61],['pillar',106,154,21],['pillar',-42,514,26],['pillar',72,514,26],['arch',-27,640,54]]},
 // A sheltered pine ravine. A long tee shot clears the witch's territory.
 {len:540,line:[0,-21,-19,34,-19,-42],w:42,biome:6,
 sand:[[31,129,15,24,.1],[-26,301,13,25,-.3],[5,476,15,21,-.32]],
 ponds:[[132,168,69,108,.01],[-143,413,72,102,.24]],banks:[],
 guard:[['pine7',-34,139,12,18],['pine7',-55,145,9,15],['pile',-34,392,9,8]],
 events:[['burrow',34,291,11]],props:[['watch',113,337,54],['wall',144,337,54],['log',-157,185,40],['banner',-99,105,21],['tower',-145,156,59],['banner',39,477,21]]},
 // A thin strip of dry land across the lake, with one central jet.
 {len:578,line:[0,33,9,-25,18,41,39],w:41,biome:7,
 sand:[[-20,121,15,23,-.42],[61,225,13,20,-.3],[4,519,16,19,.25]],
 ponds:[[-125,211,84,146,.33],[123,357,65,140,.14],[-118,465,80,126,-.34]],banks:[],
 guard:[['will',56,144,13,19],['old',64,457,13,16]],
 events:[['spore',-23,235,7]],props:[['statue',-82,75,49],['statue',97,75,49],['arch',158,144,55]]},
 // Play the west bridge, or power a 273 yd drive to the keeper above the east moat.
 {len:640,line:[0,-16,-17,-51,-49,-40,-22],w:43,biome:8,
 sand:[[-58,170,14,23,.23],[-78,270,16,26,-.28],[-1,425,14,23,.25],[-53,590,11,19,.44]],
 ponds:[[156,90,66,90,.14],[120,440,103,148,.01]],banks:[[337,-.12,16,-48]],
 guard:[['queen',3,142,11,21],['great',-83,410,13,20],['queen',-8,524,10,22]],
 split:[[-2,185,21],[24,226,19],[58,267,24]],
 events:[['cave',-104,211,113],['golem',58,267,19,-48,447]],props:[['castle',-166,407,60],['wall',-148,398,55],['tower',-119,412,45],['castle',173,597,56],['tower',-99,653,55],['tower',55,653,55],['wall',-57,650,50],['wall',15,650,50],['banner',-80,624,18],['banner',36,624,18]]}
]
const types=['Rough','Fairway','Green','Tee','Fringe','Water','Water','Rough','Sand','Sand','Bridge']
function route(y){
 let line=map.line,at=clamp((tee.y-y)/map.len,0,1)*(line.length-1),j=min(floor(at),line.length-2),t=at-j
 let a=line[max(0,j-1)],b=line[j],d=line[j+1],e=line[min(j+2,line.length-1)]
 return 500+b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)))
}
function bank(r,x){return tee.y-r[0]+r[1]*x+11*sin(x/61+r[0])}
function shape([u,s,w,h,a]){
 let cs=cos(a),sn=sin(a)
 if(S.wild)return (x,y)=>{
 let dx=x-u,dy=y-s,b=(dy*cs+dx*sn)/h
 let f=(dx*cs-dy*sn)/w+.32*(b*b-.28)*(u%2==0?1:-1)
 return f*f*(1.2-.44*min(1,b*b*3))+b*b
 }
 return (x,y)=>{let dx=x-u,dy=y-s;return ((dx*cs-dy*sn)/w)**2+((dy*cs+dx*sn)/h)**2}
}
const TW=600,TH=900
// Fairway branches are specified as [east of centre, yards from tee, half-width].
// Rasterize once so the walk map, odds, shots and art all use the same footprint.
let stoneGolem=null
function stripDistance(line){
 let range=new Float32Array(TW*TH).fill(999)
 for(let i=1;i<line.length;i++){
 let [a,b,r]=line[i-1],[x,y,w]=line[i]
 let dx=x-a,dy=y-b,dd=dx*dx+dy*dy,pad=max(r,w)+9
 for(let s=floor(min(b,y)-pad);s<=max(b,y)+pad;s++){
 for(let u=floor(min(a,x)-pad);u<=max(a,x)+pad;u++){
 let t=clamp(((u-a)*dx+(s-b)*dy)/dd,0,1),index=(tee.y-s)*TW+u+300
 let edge=sqrt((a+t*dx-u)**2+(b+t*dy-s)**2)-r-(w-r)*t
 range[index]=min(range[index],edge)
 }}
 }
 return range
}
function buildLand(){
 const inlet=map.split?stripDistance(map.split):null
 let data=new Uint8Array(TW*TH),sand=map.sand.map(shape),ponds=map.ponds.map(shape)
 let lanes=map.banks.map(a=>Array.from({length:TW},(_,i)=>bank(a,i-300)))
 for(let y=0;y<TH;y++){
 let s=tee.y-y,t=s/map.len,mid=route(y),w=map.w+5*sin(13*t+S.hole)+3*cos(y/25)
 if(S.wild)w=widthAt(map,t)+sin(s/31)*2+cos(s/23)*1.4
 w*=.33+.67*(.5-.5*cos(PI*clamp((s-12)/88,0,1)))
 w*=.35+.65*(.5-.5*cos(PI*clamp((map.len-s-13)/76,0,1)))
 for(let j=0;j<TW;j++){
 let x=j+200,u=x-500,g=(x-pin.x)**2+(y-pin.y)**2,d=abs(x-mid),v=0,index=y*TW+j
 if(g<18*18){data[index]=2;continue}
 if(g<21*21){data[index]=4;continue}
 if(abs(u)<18&&abs(s)<10&&max(abs(u)-14,0)**2+max(abs(s)-6,0)**2<14){data[index]=3;continue}
 if(s>(map.gap?map.gap[1]:12)&&s<map.len-15&&d<w+2.5)v=d<w?1:4
 if(inlet&&inlet[index]<2.5&&v!=1)v=inlet[index]<0?1:4
 let edge=2*sin(x/18+y/24)+1.3*sin(x/7-y/10)
 let shore=Infinity
 for(let i=0;i<ponds.length;i++)shore=min(shore,(ponds[i](u,s)-1)*37+edge)
 if(shore<4)v=shore< -7?6:shore<0?5:7
 for(let i=0;i<lanes.length;i++){
 let r=map.banks[i],dy=abs(y-lanes[i][j])
 if(r.length>4&&(u<r[4]||u>r[5]))continue
 if(abs(u-r[3])<=13&&dy<=r[2]+9){v=10;break}
 let e=dy-r[2]+edge
 if(e<4){v=e< -7?6:e<0?5:7;break}
 }
 if(v<5)for(let fn of sand){
 let z=fn(u,s)+edge*.065
 if(z<1.02){v=z<.83?8:9;break}
 }
 data[index]=v
 }}
 return data
}
function ground(x,y){
 let u=round(x)-200,v=round(y)
 return u>=0&&u<TW&&v>=0&&v<TH?terrain[v*TW+u]:0
}
function lie(p){return p.x<232||p.x>768||p.y<64||p.y>tee.y+63?'Beyond':types[ground(p.x,p.y)]}
const baseLands=[[],[]];let geomCache=baseLands[0]
function loadCourse(){
 let i=S.hole
 courses=S.wild?wildCourses:classicCourses
 geomCache=baseLands[Number(!!S.wild)]
 course=courses[i];map=(S.wild?wildLayouts:classicLayouts)[i];day=floor(i/3);boss=i%3==2;par=course[3];pin={x:course[1],y:course[2]}
 tee.x=500;tee.y=150+map.len
 trees=map.guard.map(([pic,x,s,r,height])=>({pic,x:x+500,y:tee.y-s,r,height,kind:pic=='mosslog'?'log':['queen','thorn','obelisk'].includes(pic)?'ward':['rock','crag','boulder','tor','relic','pile','granite'].includes(pic)?'stone':'tree'}))
 features=map.events.map(([type,x,s,r,u,a],i)=>({i,type,height:44,x:x+500,y:tee.y-s,r,exit:u==null?null:{x:u+500,y:tee.y-a}}))
 terrain=geomCache[i]??=buildLand()
 for(let ob of trees)if(ob.kind=='log'){
 ob.segments=Array.from({length:7},(_,k)=>({x:ob.x+(k-3)*ob.r*.92,y:ob.y-(k-3)*ob.r*.255,r:ob.r,height:ob.height}))
 }
 let fieldId=(S.wild?9:0)+i
 if(backdrop!==fieldId&&typeof assets!='undefined'&&assets.length){if(S.wild)wildField(i);else paintField(i);backdrop=fieldId}
 setRune();stoneGolem=features.find(e=>e.type=='golem')
 navKey='';oddsKey='';courseTime=0;journey=null
}

// Sprite rectangles use the pixel coordinates in the original supplied sheets.
const tiles={
 great:[8,55,17,1164,1169],broad:[9,7,22,300,306],elm:[9,316,48,217,277],tall:[9,543,15,241,310],cedar:[9,791,20,253,304],pine7:[9,1062,4,220,321],fir:[9,1330,45,188,269],
 aspen:[9,8,344,249,303],maple:[9,271,360,229,280],sakura:[9,507,375,235,275],will:[9,758,352,250,296],old:[9,1012,346,302,309],dead:[9,1319,361,214,287],
 berries:[9,14,680,240,285],apple:[9,264,686,239,285],grove:[9,509,684,235,280],cypress:[9,775,666,134,301],umbrella:[9,922,688,334,280],weep:[9,1254,686,280,283],
 
 oak:[3,777,0,175,175],ash:[3,445,14,120,146],bush:[3,569,41,95,119],copper:[3,953,0,179,166],gold:[3,1133,0,139,162],blossom:[3,1279,0,216,173],
 pine:[3,527,172,85,126],spruce:[3,731,158,132,154],snow:[3,875,151,117,159],bare:[3,996,163,153,137],willow:[3,1156,165,190,145],
 rock:[3,138,40,78,63],boulder:[3,324,9,107,89],tor:[3,131,112,76,98],crag:[3,292,108,145,102],
 stump:[3,168,220,99,77],log:[3,381,216,133,76],hedge:[3,643,325,140,56],fern:[3,12,313,77,66],daisy:[3,367,306,89,75],roses:[3,265,314,95,68],rushes:[3,9,389,78,64],
 waterfall:[3,978,465,161,150],bridge:[3,1143,486,178,116],woodBridge:[3,1332,487,193,120],mine:[3,1300,272,231,190],
 mill:[3,350,593,223,218],millB:[3,176,615,171,206],arch:[3,573,629,201,173],pillar:[3,772,667,71,135],relic:[3,844,626,122,178],castle:[3,975,615,121,190],watch:[3,1114,609,135,196],statue:[3,1264,610,128,191],crystal:[3,1401,657,128,137],
 fence:[3,3,842,163,72],wall:[3,175,828,167,91],banner:[3,349,809,72,154],flag:[3,432,815,76,133],sign:[3,516,816,97,134],fire:[3,620,816,77,139],barrel:[3,699,811,90,98],cart:[3,901,809,147,113],hay:[3,1045,810,127,105],tent:[3,1174,808,234,120],target:[3,1412,808,118,121],
 pile:[4,591,11,137,96],granite:[4,337,11,96,96],birch:[4,527,207,129,148],shrub:[4,137,366,82,69],camp:[4,1042,875,176,125],minecart:[4,800,885,129,105],stone:[4,386,104,124,92],tower:[4,912,690,103,171],idol:[4,1209,689,112,174],thorns:[4,238,362,72,70],ruin:[4,542,697,142,160],
 mage:[1,128,524,114,205],sage:[1,1243,317,118,193],cast:[1,1370,315,165,198]
}
const tileCache={}
const setPieces=['amaranth','lilac','web','slate','palm','fig','hibiscus','mosslog','firgreen','bluefir','basalt','spiral','cascade','bracken','azure','vinearch']
;[[5,5,308,305],[345,7,257,303],[627,4,312,306],[942,6,310,306],
[8,314,283,308],[313,313,313,307],[629,357,306,237],[943,403,305,158],
[7,625,305,312],[316,625,300,312],[626,633,302,301],[941,625,303,315],
[3,940,303,313],[313,966,312,271],[640,985,275,248],[938,949,306,295]]
.forEach((r,i)=>tiles[setPieces[i]]=[24,...r])
function tile(name){
 if(tileCache[name])return tileCache[name]
 let [id,x,y,w,h]=tiles[name]
 return tileCache[name]=make(w,h,()=>{
 c.drawImage(assets[id],x,y,w,h,0,0,w,h)
 if(id>=37&&id!=39){
 // These sheets have a faint translucent wash in their gutters.
 const raw=c.getImageData(0,0,w,h),d=raw.data
 let floorAlpha=id==37||id==42?183:45
 for(let j=3;j<d.length;j+=4)d[j]=d[j]<floorAlpha?0:min(255,(d[j]-floorAlpha)*255/(255-floorAlpha))
 c.putImageData(raw,0,0)
 }
 // Exclude the adjacent hand or boot when two poses share a cell.
 if(id==52||id==45||id==46||id==43||id==40){
  const cuts={
   toss9:[[223,0,42,136]],toss10:[[0,0,41,204]],toss11:[[0,0,11,179]],
   toss12:[[0,0,9,183]],toss13:[[0,0,17,179]],
   toss16:[[0,0,12,216],[228,192,40,61]],toss17:[[0,73,26,142],[235,189,24,68]],
   toss18:[[0,150,26,100],[235,150,40,103]],toss19:[[0,25,22,135],[0,164,20,90],[223,178,40,76]],
   tipple16:[[267,12,32,247]],party1:[[0,0,13,160]],party4:[[144,77,11,67]],party5:[[0,0,19,103]],
   party7:[[0,156,9,46]],party11:[[0,0,8,178]],swing0_2:[[337,0,20,278]],swing0_7:[[343,0,12,140]],
   swing0_8:[[365,0,10,274]],giant14:[[165,0,10,108]]
  }
  for(let a of cuts[name]||[])c.clearRect(...a)
 }
 if(id==24){
 const raw=c.getImageData(0,0,w,h),d=raw.data
 for(let j=3;j<d.length;j+=4)d[j]=d[j]<161?0:min(255,(d[j]-155)*3.25)
 c.putImageData(raw,0,0)
 }
 if(id==17){
  // Diagonal grips overlap the bounding box of the previous club head.
  c.clearRect(0,142,53,h-142)
  c.clearRect(220,0,w-220,140)
 }
 if(id==11||id==12||id==9){
 const raw=c.getImageData(0,0,w,h),d=raw.data
 for(let i=0;i<d.length;i+=4){
 if(d[i+3]<(id==9?135:190)||((id==11||id==12)&&d[i+1]>=d[i]&&d[i+2]<d[i]*.86&&d[i+1]<128))d[i+3]=0
 }
 c.putImageData(raw,0,0)
 }
 if(name=='oak'){c.clearRect(0,146,48,30);c.clearRect(115,146,65,30)}
 if(name=='ash'){c.clearRect(0,142,37,11);c.clearRect(92,142,28,11)}
 if(name=='willow'){c.clearRect(139,115,62,41)}
 // Key only contiguous background connected to the outside of nontransparent sprite sheets.
 if(id==4||id==1||id==13){
 let raw=c.getImageData(0,0,w,h),p=raw.data,seen=new Uint8Array(w*h),stack=[]
 function expose(i){
 if(i<0||i>=w*h||seen[i])return
 seen[i]=1
 let r=p[i*4],g=p[i*4+1],b=p[i*4+2]
 let outside=id==13?(r<57&&b<57&&g<41&&b>g&&r-g<24):id==4?(g>r-1&&g>b+4&&g-r<36&&g<133&&g>34&&r-b<41):(r>=g&&g>=b&&r-b<39&&r-g<22&&r<106&&r>32)
 if(outside){p[i*4+3]=0;stack.push(i)}
 }
 for(let i=0;i<w;i++){expose(i);expose(i+w*(h-1))}
 for(let j=0;j<h;j++){expose(j*w);expose(j*w+w-1)}
 while(stack.length){let t=stack.pop();expose(t-1);expose(t+1);expose(t+w);expose(t-w)}
 c.putImageData(raw,0,0)
 }
 })
}
function prop(pic,x,y,w,squash=.86,shade=true){
 let ob=tile(pic),h=w*ob.height/ob.width*squash
 if(shade)ring(x+2,y-h*.10,w*.44,h*.12,null,'#0b21194a')
 c.drawImage(ob,round(x-w/2),round(y-h),round(w),round(h))
}
const zoneWoods=[
 ['broad','elm','old','tall','aspen','broad'],['pine7','fir','cedar','fir','granite'],['tall','berries','broad','dead','old'],
 ['pine7','fir','dead','weep','will','fir'],['will','broad','aspen','grove','umbrella'],['dead','fir','maple','cypress'],
 ['fir','snow','snow','pine7','spruce'],['sakura','aspen','weep','elm','sakura'],['cypress','maple','copper','old','fir']
]
const pixCache={}
function pixelTile(name,w,h){
 let key=name+'/'+w+'/'+h
 if(pixCache[key])return pixCache[key]
 let ob=tile(name)
 return pixCache[key]=make(w,h,()=>{
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(ob,0,0,w,h)
 })
}
function pix(pic,x,y,w,h=0,anchor=.5){
 let ob=tile(pic)
 h=h||w*ob.height/ob.width
 let n=clamp(round(w*(pic=="great"?1.42:1.10)),16,min(145,ob.width)),m=round(n*h/w)
 let scaled=pixelTile(pic,n,m)
 c.drawImage(scaled,round(x-w/2),round(y-h*anchor),round(w),round(h))
}
function decor(pic,x,y,w,ratio=1){
 let ob=tile(pic),h=w*ob.height/ob.width*ratio
 oval(x+2,y-1,w*.44,min(14,w*.21),'#1229104d')
 pix(pic,x,y+4,w,h,.89)
}
const zoneTones=[
 ['#486e26','#8cae27','#a1bd32','#aecc3a'],['#465c41','#80a54d','#89ae53','#b6ce60'],['#315b33','#6fa136','#84b33c','#acd355'],
 ['#414928','#91a82d','#9eb532','#c9da45'],['#4f7329','#87ad29','#9dbf30','#b4d649'],['#7d6230','#98a734','#a7ae39','#d5d648'],
 ['#a4bcc2','#699886','#79ac97','#b3d98a'],['#354c50','#738444','#889d53','#bbce76'],['#3f5a2f','#749335','#86a337','#a6c74f']
]
function paintField(index){
 let woods=zoneWoods[index],tones=zoneTones[index]
 rand=rng(8653+index*73);water=[];blooms=[];routeDecor.length=0
 let base=make(1840,1640,()=>{
 let data=c.createImageData(1840,1640),p=data.data,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
 let pal=[tones[0],tones[1],tones[3],'#a1be35','#507b20','#167295','#135485','#855428','#f0bd60','#ae752d','#aa6936',tones[2],'#293f18','#47751b','#fbd586','#6bc9e1','#1b659c','#334b1b','#23391a','#814e32','#728c1d','#5e381c'].map(rgb)
 const colorSet={
 1:['#217684','#173c56','#71685a','#9aeee1','#235c6b'],
 3:['#20444d','#142f3e','#4c4432','#537681','#1c3943'],
 5:['#427c76','#275b5f','#866240','#c0d28a','#366765'],
 6:['#548aa8','#41618e','#d8ebe8','#e7ffff','#4c7e9c'],
 7:['#355984','#2f386d','#675066','#9dd5ff','#3d5182']
 }[index]
 if(colorSet)[5,6,7,15,16].forEach((id,i)=>pal[id]=rgb(colorSet[i]))
 if(index==3){pal[4]=rgb('#565929');pal[8]=rgb('#c89d54');pal[3]=rgb('#b2c64a')}
 if(index==6){pal[4]=rgb('#366361');pal[3]=rgb('#88b99e');pal[12]=rgb('#273d4e')}
 for(let iy=0;iy<1640;iy++)for(let ix=0;ix<1840;ix++){
 let x=ix-420,y=iy-300,g=ground(x,y),col=g
 let shade=floor((sin(x/35)+cos(y/21)+sin((x+y)*.083))*2)+(rand()<.07?I(-12,8):0)
 if(!g){
 shade+=floor(4*sin((x-y)/60)+6*cos(x*.035+y*.02)+I(-3,3))
 if(index==6&&shade>5){shade+=19}
 }else{
 let left=ground(x-1,y),up=ground(x,y-1),side=ground(x+1,y),under=ground(x,y+1)
 if(g==1){
 let stripe=index==3?x*.52+y*.82:index==5?y*.94:index==7?y*.69-x*.66:x*.66+y*.81
 col=(floor(stripe/(index==3?25:15))&1)?1:11
 }
 if(g==2){shade+=floor(4*sin(x/42));if(left!=2||up!=2)col=13}
 if(g==3){if(left!=3||up!=3||side!=3||under!=3)col=12;else if(ground(x-2,y)!=3||ground(x,y-2)!=3)col=20}
 if(g==4&&(left==0||up==0||side==0||under==0))col=17
 if(g==5||g==6){
 if(up==7||left==7||side==7||under==7)col=15
 else if(g==6&&sin(iy*.84+sin(ix/8))+sin(ix/10+iy*.34)>.43)col=16
 if(g==6&&rand()<.007)water.push([x,y,rand()*6])
 shade+=I(-6,5)
 }
 if(g==7&&(up!=7&&up!=5&&up!=6||left==0||side==0))col=21
 if(g==8){if(rand()<.14)shade+=I(-19,18);if(up==9||left==9)col=9;if(under==9||side==9)col=14}
 if(g==9&&(up<8||left<8||side<8||under<8))col=21
 if(g==10)shade+=iy%4==0?-46:4
 }
 let off=(iy*1840+ix)*4,a=pal[col]
 p[off]=a[0]+shade;p[off+1]=a[1]+shade;p[off+2]=a[2]+shade;p[off+3]=255
 }
 c.putImageData(data,0,0);c.scale(2,2)
 for(let i=0;i<23500;i++){
 let x=I(30,866),y=I(60,700),g=ground(x*2-420,y*2-300)
 if(g==0){
 let k=pick(['#d6e15830','#18361239','#27391848','#d1e85938'])
 rect(x,y,I(1,4),1,k);if(rand()<.35){dot(x+1,y-1,k);dot(x+3,y-1,k)}
 }else if(g==5||g==6)rect(x,y,I(2,5),1,pick(['#62c8df4a','#0b38554d','#6bc6ee33']))
 else if((g==1||g==2)&&rand()<.34)rect(x,y,I(1,2),1,pick(['#ddfe6321','#143d121c']))
 }
 })
 field=make(1840,1640,()=>{
 c.drawImage(base,0,0,1840,1640)
 c.scale(2,2)
 let layer=[]
 function free(x,y,w){
 if(abs(x-500)<42&&abs(y-tee.y)<46||dist({x,y},pin)<38+w*.42)return false
 if(map.props.some(a=>abs(x-500-a[1])<(a[3]+w)*.5&&abs(tee.y-a[2]-y)<w*.57+20))return false
 return !trees.concat(features).some(e=>dist(e,{x,y})<max(38,e.type=='cave'?72:e.type=='golem'?66:24)+w*.64||e.exit&&dist(e.exit,{x,y})<54+w*.42)
 }
 // Banks of woodland follow the outside of each bend. Leave the short grass open.
 for(let v=-286;v<1400;v+=45){
 for(let u=-435;u<1450;u+=49){
 let x=u+I(-19,19),y=v+I(-12,17),w=I(57,89),off=abs(x-route(y))
 let deep=abs(x-500)>275||y<45||y>tee.y+134
 if(!deep){
 let edge=148+sin((y+index*6)/53)*35+cos(x/57+y/36)*31
 if(off<edge&&y<tee.y+85&&y>92||ground(x,y)||ground(x,y-42)||ground(x+31,y-29)||ground(x-31,y-29)||!free(x,y,w))continue
 if(off<196&&rand()<.36)continue
 w=I(43,78)
 }
 layer.push([pick(woods),x,y,w,1.03])
 if(!deep)routeDecor.push({x,y:y-3,r:w*.18,forest:true})
 }}
 // Clumps of reeds along the water and understory at the wood line.
 for(let i=0;i<360;i++){
 let x=I(155,840),y=I(54,tee.y+80),g=ground(x,y)
 if(g||!free(x,y,10)||abs(x-route(y))<74||sin(y/43+x/75)>.45)continue
 for(let j=0;j<I(2,5);j++){
 let u=x+I(-11,11),v=y+I(-8,8)
 if(!ground(u,v))layer.push([pick(['daisy','rushes','fern','fern','shrub']),u,v,I(6,14)])
 }
 }
 for(let i=0;i<2100;i++){
 let x=I(257,753),y=I(75,tee.y),g=ground(x,y)
 if(g==7&&rand()<.85)layer.push([pick(['rock','pile','rushes']),x,y,I(5,14)])
 }
 for(let r of map.banks){
 let x=r[3]+500,y=bank(r,r[3])
 for(let dy=-r[2]-6;dy<=r[2]+6;dy+=4){
 let u=(x+420)/2,v=(y+dy+300)/2;rect(u-7,v,15,2,'#623f22');rect(u-7,v,15,1,pick(['#eeae55','#d79952','#cb8247']))
 for(let side of [-1,1]){rect(u-1+side*7,v,2,2,'#543123');dot(u+side*7,v,'#f5bd60')}
 }}
 for(let [pic,x,s,w] of map.props)layer.push([pic,x+500,tee.y-s,w])
 layer.sort((a,b)=>a[2]-b[2])
 c.save();c.scale(.5,.5)
 for(let [pic,x,y,w,h] of layer)decor(pic,x+420,y+300,w,h)
 c.restore()
 for(let d of [-1,1]){
 let x=460+d*6,y=(tee.y+300)/2
 oval(x,y+1,2,1,'#344c15');rect(x-1.5,y-1.5,3,3,'#512822');rect(x-1,y-1,2,2,'#df6450');dot(x-1,y-1,'#fff3c1')
 }
 c.scale(.5,.5);paintLocalScene(index)
 })
 for(let i=0;i<28;i++)blooms.push([I(148,850),I(80,tee.y+40),R(0,6),R(.1,.9)])
}
function face(dx,dy){return abs(dy)>abs(dx)?dy<0?0:2:dx<0?3:1}

// The 24 clubs are grouped by type, the 24 balls by rarity. The flame frames
// use the centre of the ball as their pivot, even when a long trail is visible.
for(let id=0;id<24;id++){
 let k=floor(id/8),u=id%8
 let x=[0,220,442,662,884,1106,1328,1550][u]
 tiles['club'+id]=[17,x,[0,324,600][k],min(k?236:272,1774-x),[312,273,287][k]]
 let ballX=[144,397,643,891,1137,1386][id%6],ballY=[135,382,628,878][floor(id/6)]
 tiles['orb'+id]=[18,ballX-122,ballY-121,244,242]
}
tiles.lodge=[19,0,0,1374,1145]
for(let i=0;i<12;i++){
 let k=floor(i/4),j=i%4
 tiles['wheel'+i]=[20,45+j*362,k*362+4,290,353]
 if(i<6){
 tiles['marshal'+i]=[22,(i%3)*512,floor(i/3)*512+1,510,493]
 }
}
const trailColors=[['#ff9216','#ffe26c'],['#65caff','#eaffff'],['#406dff','#cbf7ff'],['#ba41ff','#ffceff'],['#58e04e','#dcff9c'],['#9c5bff','#5bffff']]
function legendaryTrail(id,b,r,angle,fly){
 let [a,z]=trailColors[id-18],t=clock*9
 glow(0,0,3.35*r,a+'b0')
 // Each legendary has a different signature behind the ball, oriented along the shot.
 for(let i=0;i<19;i++){
  let f=(i+clock*16)%19/19,x=-f*r*9,d=r*(1.38-f*.87),y=d*sin(f*19+t)
  if(!fly){x=cos(t*.34+i*2.4)*r*(1.3+.45*f);y=sin(t*.34+i*2.4)*r*(1.3+.45*f)}
  c.globalAlpha=1-f*.82
  if(fly&&id==20&&i<15){let u=-i*r*.47;ln(u,cos(i*21+floor(t*2))*d,u-r*.48,cos((i+1)*21+floor(t*2))*d,z,2)}
  else if(fly&&id==23){
   oval(x,y,1.5,1.5,z);oval(x,-y,1.5,1.5,a);if(i%5==0)star(x,0,3,'#fcdeff')
  }else if(id==22){if(i%2==0)poly([x,y,x+5,y-3,x+6,y,x+1,y+2],i%4?a:z)}
  else if(id==21){if(i%4==0){dia(x,y,4,z);dia(x,y,2,'#7318be')}}
  else if(id==19){if(i%2==0)star(x,y,2+i%3,z)}
  else if(id==18){oval(x,y,r*.51*(1-f),2.6,i%2?a:z)}
  else dot(x,y,i%2?a:z,2)
 }
 c.globalAlpha=1
}
function fireAnim(heat,frame,r){
 let row=floor(frame/4),i=frame%4
 let cx=(heat==2?[[242,559,882,1200],[285,636,960,1303],[241,559,883,1203]]:[[246,558,883,1204],[257,583,905,1222],[246,558,883,1203]])[row][i]
 let cy=(heat==2?[249,555,844]:[246,543,844])[row]
 let w=heat==2?[158,265,164][row]:[123,168,117][row],left=max(0,cx-w)
 let top=cy-(heat==2?155:117),h=heat==2?295:232,right=cx+(row==1?(heat==2?76:87):w)
 let scale=r/44
 c.drawImage(assets[14+heat],left,top,right-left,h,(left-cx)*scale,(top-cy)*scale,(right-left)*scale,h*scale)
}
function magicBall(p,st,mode='',angle=0,r=6,echo=false){
 let b=screenPos(p),id=st.ballId,fire=st.heat
 c.save();c.translate(round(b.x),round(b.y))
 if(echo)ring(0,0,r+4,r+4,aqua,null,1.8)
 c.save()
 if(mode=='fly')c.rotate(angle)
 if(id>=18)legendaryTrail(id,b,r,angle,mode=='fly')
 if(fire){
 let i=floor(clock*(fire==2?14:10))%4
 if(mode=='fly')i+=4
 if(mode=='hit')i+=8
 fireAnim(fire,i,r*1.18)
 }
 c.restore()
 if(!fire||id>0){
 oval(0,0,r+1,r+1,echo?'#8ffaff':'#131d28')
 c.drawImage(pixelTile('orb'+id,36,36),-r,-r,2*r,2*r)
 }
 if(!fire&&id==0)dot(-r*.48,-r*.55,'#fff',2)
 c.restore()
}

// Index by row in the club sheet, then left to right. Each club has a single full carry.
const clubBook=[
 ['Oakwood',210,13,0,50],['Dwarven Forge',225,11,1,110],['Magmacore',255,16,2,155],
 ['Frostbite',193,9,1,95],['Elven Antler',204,10,2,145,{rough:1}],['Arcane',217,11,2,175,{ignore:1}],
 ['Dragonheart',268,13,3,245],['Thunderstrike',239,10,3,255,{hops:1}],
 ['Blacksmith',138,9,0,44],['Bronzehammer',116,8,0,62],['Emberblade',168,10,1,92],
 ['Glacial',150,6.5,1,115],['Wildroot',124,7,1,108,{rough:1}],['Soulreaper',159,7,2,148,{ignore:1}],
 ['Royal Knight',181,8,2,165],['Clockwork',104,4,3,181],
 ['Stonebreaker',35,7,0,34],['Sunstone',74,7.5,0,48],['Overgrowth',53,6,1,73,{rough:1}],
 ['Permafrost',62,4,1,89],['Amethyst',43,4,2,112,{ignore:1}],['Dragonhide',91,6,2,125,{sand:1}],
 ['Bonecarver',24,5,2,89,{sand:1}],['Moonlight',82,3,3,153,{hops:1}]
].map(([name,carry,spread,tier,price,fx={}],id)=>({name,carry,spread,tier,price,fx,id,kind:floor(id/8),pic:'club'+id}))
const rarities=['Common','Uncommon','Rare','Legendary'],rColor=['#e3ddcb','#89ecad','#70d8ff','#ffd069']
const ballBook=[
 ['Ivory','Standard flight.',{}],
 ['Celtic Knot','−7% spread.',{tight:.07}],
 ['Ironwood','+5% range.',{power:.05}],
 ['Dwarven Steel','−8% range and −10% spread.',{power:-.08,tight:.1}],
 ['Gilded Crest','Earn 15 gold for finishing a hole.',{pay:15}],
 ['Lionheart','+10% range on the tee.',{tee:.1}],
 ['Elven Blessing','Ignore the effects of rough.',{rough:1}],
 ['Silverveil','−16% spread.',{tight:.16}],
 ["Dragon's Mark",'+12% range.',{power:.12}],
 ['Royal Sapphire','Gain 1 extra Focus on the tee.',{teeFocus:1}],
 ['Lunar Silver','Add 1 yard to the one-putt circle.',{circle:1}],
 ['Clockwork','−15% range and −24% spread.',{power:-.15,tight:.24}],
 ['Amethyst Crown','Gain 1 extra Focus each stroke.',{focus:1}],
 ['Starweaver','−26% spread.',{tight:.26}],
 ['Bloodstone','+22% range and +5% spread.',{power:.22,tight:-.05}],
 ['Jade Covenant','Ignore sand and rough.',{rough:1,sand:1}],
 ['Opalescence','Add 2 yards to the one-putt circle.',{circle:2}],
 ['Ancient Relic','Bypass the first obstacle.',{ignore:1}],
 ['Inferno','+30% range and −10% spread.',{power:.3,tight:.1}],
 ["Winter's Grasp",'−38% spread and 2 water skips.',{tight:.38,hops:2}],
 ['Stormcaller','+18% range and bypass 1 obstacle.',{power:.18,ignore:1}],
 ['Runebound','+1 Focus each stroke and −20% spread.',{focus:1,tight:.2}],
 ["Nature's Wrath",'Ignore sand and rough. −25% spread.',{rough:1,sand:1,tight:.25}],
 ['Cosmic Rift','Choose from 2 landings. −12% spread.',{echo:1,tight:.12}]
].map(([name,note,fx],id)=>({name,note,fx,id,tier:floor(id/6),price:id==0?8:[24,49,88,147][floor(id/6)],pic:'orb'+id}))
function clubTrait(item){
 const a=item.fx
 return a.rough?'Ignore rough':a.sand?'Ignore sand':a.hops?'Skip over water once':a.ignore?'Bypass 1 obstacle':''
}
function bagFor(g){
 if(!g.racks){
 const bought=g.clubKit||[],legacy=[0,7,8,10]
 g.racks=[[0],[8],[16,17]]
 g.selected=[0,8,16]
 for(let k of bought){let id=[1,11,18][k];if(id!=null){g.racks[k].push(id);g.selected[k]=id}}
 let vals=[...new Set([g.ballType||0,...(g.balls||[]),0])].map(i=>legacy[i]??0).slice(0,3)
 g.balls=vals;g.slot=0;delete g.clubKit;delete g.ballType
 }
 g.slot=clamp(g.slot||0,0,g.balls.length-1)
}
function orb(){return ballBook[P.balls[P.slot]]}
function currentClub(k=P.club){return clubBook[P.selected[k]]}
function extraFocus(){let a=orb().fx;return (a.focus||0)+(P.strokes?0:a.teeFocus||0)}
function canSwitch(){return !S.side&&(!P.strokes||P.replaceBall)&&!P.spent.length&&!P.exile.some(a=>a.used)}
function fitClub(id){
 let k=clubBook[id].kind
 if(!P.racks[k].includes(id))return
 P.selected[k]=id;changeClub(k)
}
function fitBall(i){
 if(i==P.slot||!canSwitch()||P.balls[i]==null)return
 let old=extraFocus();P.slot=i
 let delta=extraFocus()-old
 P.focus+=delta;P.base+=delta
 updateView();tone(660);checkpoint()
}
function lostInWater(){
 let lost=orb().name
 P.balls.splice(P.slot,1)
 let empty=!P.balls.length
 if(empty)P.balls.push(0)
 P.slot=0;P.replaceBall=true
 P.loss=lost+' lost in water. '+(empty?'The marshal issued a new Ivory.':'Choose a replacement.')
}
function bagOpen(){openMenu('equipment')}
function nextType(k){changeClub(k)}
function activeMark(x,y){dia(x,y,7,gold);dia(x,y,4,'#98511a');dot(x-1,y-1,'#fff4a2',3)}
function bagPanel(panel){
 let m=W/2,x=m-484,y=panel(1054,794,'Golf bag'),v=P.club
 let town=returnStack.includes('reward'),locked=town||!canSwitch()
 txt(town?'Set a club for each type. Choose a ball on the next tee.':P.loss||'Aim on the green to shorten a shot. Press F to switch to full carry.',m,y+119,18,P.loss&&!town?'#ffb69c':fog)
 const width=312
 for(let i=0;i<3;i++){
 let u=x+i*328,st=statisticsAt(i)
 btn(u,y+151,width,66,'',()=>nextType(i),i==v,18)
 itemArt(currentClub(i).pic,u+34,y+184,51)
 txt(clubs[i],u+70,y+183,22,'#fffbea','left',1)
 txt((town?currentClub(i).carry:fmt(st.range))+' yd',u+width-26,y+184,18,'#fff1b7','right')
 }
 for(let i=0;i<3;i++){
 let u=x+i*328,id=P.racks[v][i],a=clubBook[id],active=id===P.selected[v],b=y+232
 if(!a){emptySlot(u,b,width,118,'Open '+clubs[v].toLowerCase()+' slot');continue}
 let hot=zone(u,b,width,118,()=>fitClub(id))
 tray(u,b,width,118,hot||active,active)
 itemArt(a.pic,u+49,b+57,81)
 txt(a.name,u+101,b+28,18,pale,'left',1)
 txt(a.carry+' yd   •   ±'+fmt(a.carry*a.spread/100)+' yd',u+101,b+57,16,gold,'left')
 txt(clubTrait(a)||rarities[a.tier],u+101,b+86,15,rColor[a.tier],'left')
 if(active)activeMark(u+width-20,b+20)
 }
 txt('Golf balls     '+P.balls.length+' / 3',x,y+391,23,gold,'left',1)
 txt(town?'Water costs you the ball.':locked?'Locked until the next tee or a water loss.':'Select before playing a card. A water landing costs the ball.',x+968,y+391,16,locked?fog:aqua,'right')
 for(let i=0;i<3;i++){
 let u=x+i*328,a=ballBook[P.balls[i]],b=y+421,active=i==P.slot
 if(!a){emptySlot(u,b,width,128,'Open ball slot');continue}
 let hot=!locked&&zone(u,b,width,128,()=>fitBall(i))
 tray(u,b,width,128,hot||active,active)
 itemArt(a.pic,u+48,b+47,70)
 txt(a.name,u+96,b+34,19,pale,'left',1);txt(rarities[a.tier],u+96,b+62,15,rColor[a.tier],'left')
 txt(a.note,u+width/2,b+101,15,fog)
 if(active)activeMark(u+width-20,b+20)
 }
 rule(x,y+576,968)
 txt('Relics',x,y+606,20,gold,'left',1)
 if(!P.items.length)txt('Available in the Pro Shop.',x+88,y+606,16,fog,'left')
 else P.items.forEach((id,i)=>{let a=x+100+i*75;itemArt(relicPics[id],a,y+608,54);zone(a-30,y+576,61,60,()=>{},gear[id][0]+'   •   '+gear[id][1])})
 let st=stats()
 txt(town?'Changes apply from the next tee.':currentClub().name+'   •   '+fmt(st.travel)+' yd carry   •   ±'+fmt(st.radius)+' yd spread',x,y+661,19,aqua,'left')
 if(P.contract!=null)txt(contracts[P.contract][0]+'   •   '+contracts[P.contract][1],x,y+704,16,cream,'left')
 else txt('Carry up to three of each club type and three balls.',x,y+704,16,fog,'left')
 btn(x+685,y+664,279,73,town?'Done':'Equip & return',closeMenu,true,21)
}
function tray(x,y,w,h,hot,active=false){
 if(onPaper)return paperTray(x,y,w,h,hot,active)
 box(x,y,w,h,active?'#ffe489':hot?'#d39c5a':'#665365',9)
 box(x+2,y+2,w-4,h-4,active?'#38334a':hot?'#28344b':'#151a30',8)
 if(active)rect(x+7,y+12,2,h-24,'#ffd06a')
}
function emptySlot(x,y,w,h,label){
 box(x,y,w,h,onPaper?'#ac773e3e':'#161b2f',8);txt(label,x+w/2,y+h/2,16,'#8891ae')
}

const spells=[
 ['Firebolt',1,'+30%','distance',0],['True Sight',1,'−45%','spread',1],['Featherfall',1,'Ignore lie','penalties',2],['Sun Gift',0,'Draw 2','cards',3],['Frostbind',2,'−65%','spread',4],
 ['Echo',1,'Choose from','2 landings',2],['Tailwind',1,'+15% range','all hole',1],['Stone Skip',1,'+2 hops','over water',4],['Starfall',2,'Break wards','+25% range',0],['Moonwell',0,'+1 Focus','Exile',4],['Gild',1,'+18 gold','Exile',3],['Night Eye',2,'−22% spread','all hole',2],
 ['Bramble',9,'+24% spread','while held',1],['Ash',9,'−15% range','while held',0],['Gloom',9,'+30% spread','while held',2],['Relay',0,'+1 Focus','for partner',3],['Hex',1,'Curse rival','next hole',2]
]
spells.push(
 ['Full Swing',1,'+10%','distance',0],['Punch Shot',1,'−10%','spread',1],
 ['Caddie',1,'Draw 2','put 1 on deck',3],['Missile',1,'Ignore first','obstacle',4],
 ['Follow Through',2,'+30% distance','+10% spread',0],['Illusionist',1,'Choose from 2','landings • Exile',2],
 ['Gust',2,'Move landing','10 yd left/right',4],['Focus',0,'+1 Focus','Exile',3],
 ['Steady Hands',1,'−20%','spread',1],['Long Drive',2,'+40%','distance',0],
 ['Measured Stroke',1,'−20% distance','−30% spread',1],['Clear Path',2,'Ignore 2','obstacles',4],
 ['High Arc',2,'Skip 1 obstacle','+10% distance',0],['Tailwind',2,'+20% distance','all hole',3],
 ['Keen Eye',2,'−15% spread','all hole',1],['Wayfinder',1,'Draw 3','cards',3],
 ['Second Chance',2,'Choose from 2','landings',2],['River Skip',1,'+2 water skips','this shot',4],
 ['Sand Wedge',1,'Ignore sand','penalties',3],['Forest Lore',1,'Ignore rough','penalties',1],
 ['Golden Touch',1,'Gain 20 gold','Exile',3],['Concentration',2,'−40% spread','this shot',1],
 ['Heavy Swing',1,'+20% distance','+20% spread',0],['Soft Landing',1,'−15% spread','−10% distance',1],
 ['War Banner',2,'+30% distance','this shot',0],['Stonebreaker',2,'Ignore 3','obstacles',4],
 ['Scout Ahead',1,'Draw 1','+10% distance',3],['Fleet Foot',0,'Gain 1 Focus','Exile',3]
)
const gear=[['Dewdrop','Reduce spread by 18%.'],['Cloud Boots','Rough has no effect.'],['Pearl Shell','Skip over water up to 3 times.'],['Goldfinch','Gain 24 gold after each hole.'],['Rune Ring','Your first spell costs 1 less each stroke.'],['Glass Lens','Draw an extra card each stroke.'],['Sandglass','Ignore sand penalties.'],['Bright Star','Gain 1 Focus each stroke.']]
const guides=[['Pip','Balanced clubs and three Focus.'],['Finch','Two tee drives to choose from. No water skips.'],['Mira','25% tighter spread. 12% shorter range.'],['Ash','20% more range. 22% wider spread.']]
const clubs=['Driver','Iron','Wedge'],cuts=[3,2,0],modes=['Tournament','Daily challenge','Co-op scramble','Local versus']
const curse=['Bramble raises spread','Ash shortens range','Gloom raises spread']
let scouting=false,handMotion=[],hoverLift=[],S,P,undo=[],screen='',flight=null,choices=[],clock=0,tip='',tipUntil=0,audioOn=read('sound',true),ac,handStart=0,activeGuide=0,sub='',page=0,parts=[],shopPage=0,prevScreen='',cam={x:360,y:225,z:1},camGoal={x:360,y:225,z:1},overview=false
function read(k,d){try{return JSON.parse(localStorage.getItem('swg5'+k))??d}catch{return d}}
function storeData(k,v){try{localStorage.setItem('swg5'+k,JSON.stringify(v))}catch{}}
function checkpoint(){if(!flight&&!journey&&!S.practice)storeData('run',{S,undo,courseTime,screen:[screen,...returnStack].find(t=>['reward','end','pick','caddie','gust'].includes(t))||'',choices})}
function clone(a){return JSON.parse(JSON.stringify(a))}
function tone(freq,len=.13,delay=0,type='sine',vol=.06,end=freq){
 if(!audioOn||!ac)return
 let a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 a.type=type;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(g);g.connect(ac.destination);a.start(t);a.stop(t+len+.02)
}
function chord(seq){seq.forEach((n,i)=>tone(n,.36,i*.09,'triangle',.08))}
function toast(s,t=2.4){tip=s;tipUntil=clock+t}
function nextRand(){S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0;return S.seed/4294967296}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=floor(nextRand()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
function player(guide){return {guide,score:0,scores:[],deck:[17,17,17,17,17,18,18,18,18,19,20,21,22,23,24].map(id=>({id})),gold:75,items:[],clubKit:[],balls:[],ballType:0,contract:null,hex:0}}
function newGame(mode=0,guide=0,wild=true,practice=-1,heroes=[0,1]){
 bookNews=[];newsUntil=0
 titleOpen=false;parkedRound=practice<0?null:parkedRound
 let date=new Date().toISOString().slice(0,10)
 S={version:14,heroes:heroes.slice(),mode,wild,practice:practice>=0,seed:mode==1?Number(date.replaceAll('-','')):Math.random()*4294967296>>>0,date,hole:max(0,practice),turn:0,players:[player(mode==1?0:guide)]}
 if(mode==3)S.players.push(player(guide))
 if(mode>=2)S.players.forEach(p=>p.deck.push({id:mode==2?15:16}))
 startHole()
}
function startHole(){
 speedUp=false;keyPulse=null;moveKeys.clear()
 origin='';returnStack=[];
 setHoleWind(S)
 P=S.players[S.turn];P.roundStats=emptyStats();loadCourse()
 bagFor(P);P.replaceBall=false;P.loss='';scouting=false;P.hazards=0;P.riverCount=0;P.played=0;P.bountyResult=''
 P.spores=false;P.awake=false;P.hexShot=false;P.witchPending=false;P.sale=null;P.marketTab=-1;P.blockedCount=0
 Object.assign(P,{ball:{...tee},strokes:0,hand:[],spent:[],discard:[],exile:[],distance:0,tight:0,broken:[],autoPuts:0,available:[],purchased:false})
 prepareSpecial()
 P.draw=clone(P.deck)
 shuffle(P.draw)
 if(S.hole==3)interleaveHexes()
 if(!S.hole&&!S.mode){
 let front=[17,18,19,20,21].map(id=>P.draw.splice(P.draw.findIndex(a=>a.id==id),1)[0])
 P.draw=front.concat(P.draw)
 }
 while(P.hex>0){P.draw.unshift({id:12});P.hex--}
 if(boss&&S.hole!=5)P.draw.unshift({id:12+day})
 S.side=0;S.relay=0;S.pending=[]
 overview=false;flight=null;choices=[];tipUntil=0;parts=[]
 beginTurn();cam={...camGoal};startTee()
}
function has(i){return P.items.includes(i)}
function draw(n,cap=7){while(n--&&P.hand.length<cap){
 if(!P.draw.length){P.draw=shuffle(P.discard);P.discard=[];if(S.hole==3)interleaveHexes()}
 if(!P.draw.length)break
 P.hand.push(P.draw.shift())
}}
function beginTurn(){
 screen='';undo=[];handMotion=[];hoverLift=[];for(let ex of P.exile)ex.used=false;P.discard.push(...P.hand,...P.spent);P.hand=[];P.spent=[]
 if(boss&&S.hole!=5&&P.strokes>0&&P.strokes%2==0)P.draw.unshift({id:12+day})
 draw(5+Number(heroId()==2)+Number(has(5)))
 P.quartz=!!P.nextQuartz;P.nextQuartz=false
 P.focus=3+Number(has(7))+S.relay+extraFocus()+Number(P.quartz);S.relay=0;P.base=P.focus;applyRune(P)
 P.fx={power:0,reduce:0,clean:false,echo:0,hops:0,break:false,ignore:0,gust:0,extraSpread:0}
 autoClub();handStart=clock;checkpoint()
}
function autoClub(){
 P.approach=true;P.aim={...pin};let d=dist(P.ball,pin)
 // Prefer a club that can reach the pin, then the shortest excess carry.
 let k=0,err=1e9
 for(let i=0;i<3;i++){
  let r=statisticsAt(i).range,v=r>=d?(r-d)*.2:abs(d-r)+12
  if(v<err){k=i;err=v}
 }
 {
 let closest=P.selected[2]
 for(let id of P.racks[2]){
 let r=statisticsAt(2,clubBook[id]).range,v=r>=d?(r-d)*.2:abs(d-r)+12
 if(v<err-.001){k=2;closest=id;err=v}
 }
 P.selected[2]=closest
 }
 P.club=k;resetAim()
 if(P.strokes==0&&!S.side&&k==0&&stats().range<d-18){
 let at=clamp(tee.y-statisticsAt(k).range,pin.y,tee.y)
 if(abs(route(at)-stats().goal.x)>map.w*.72){P.aim={x:route(at),y:at};P.full=false;updateView()}
 }
}
function resetAim(){P.approach=true;P.aim={...pin};P.full=true;scouting=false;updateView()}
function changeClub(i){P.club=(i+3)%3;scouting=false;updateView();tone(360,.12);checkpoint()}
function cost(card){
 let price=spells[card.id][1]
 if(price>=9)return price
 let free=firstSpell()
 return Number(!!P.hexShot)+(bellTurn()&&free?0:max(0,price-Number(has(4)&&free)))
}
function play(i){
 let card=P.hand[i];if(!card)return
 let id=card.id,v=cost(card),up=!!card.up
 if(id>=12&&id<=14)return toast('A curse stays in your hand until you swing.')
 if(P.focus<v)return toast('You need '+v+' Focus for '+spells[id][0]+'.')
 if((id==7||id==34)&&P.guide==1)return toast('Finch prevents water skips.')
 undo.push(clone(S));P.focus-=v;P.hand.splice(i,1);handMotion.splice(i,1);hoverLift.splice(i,1);parts.push({type:'spell',start:clock,col:theme[spells[id][4]],x:W/2+(i-P.hand.length/2)*151,y:H-154})
 P.played=(P.played||0)+1;let f=P.fx;f.cast=(f.cast||0)+1
 if([9,10,15,16,22,24,37,44].includes(id)){P.exile.push({...card,used:true})}else P.spent.push(card)
 switch(id){
 case 0:f.power+=up?.45:.3;break
 case 1:f.reduce+=up?.6:.45;break
 case 2:f.clean=true;if(up)f.reduce+=.2;break
 case 3:draw(up?3:2);break
 case 4:f.reduce+=up?.8:.65;break
 case 5:f.echo+=up?2:1;break
 case 6:P.distance+=up?.24:.15;break
 case 7:f.hops+=up?4:2;break
 case 8:f.break=true;f.power+=up?.4:.25;break
 case 9:P.focus+=up?2:1;break
 case 10:P.gold+=up?30:18;break
 case 11:P.tight+=up?.35:.22;break
 case 15:S.relay+=up?2:1;break
 case 16:S.players[1-S.turn].hex+=up?2:1;break
 case 17:f.power+=up?.15:.10;break
 case 18:f.reduce+=up?.15:.10;break
 case 19:draw(2,max(8,P.hand.length+2));screen='caddie';break
 case 20:f.ignore+=up?2:1;break
 case 21:f.power+=up?.4:.3;f.extraSpread+=.1;break
 case 22:f.echo++;break
 case 23:screen='gust';break
 case 24:P.focus+=up?2:1;break
 case 25:f.reduce+=up?.3:.2;break
 case 26:f.power+=up?.5:.4;break
 case 27:f.power-=.2;f.reduce+=.3;break
 case 28:f.ignore+=up?3:2;break
 case 29:f.ignore++;f.power+=.1;break
 case 30:P.distance+=up?.3:.2;break
 case 31:P.tight+=up?.25:.15;break
 case 32:draw(up?4:3);break
 case 33:f.echo++;break
 case 34:f.hops+=up?3:2;break
 case 35:f.sand=true;break
 case 36:f.rough=true;break
 case 37:P.gold+=up?30:20;break
 case 38:f.reduce+=up?.5:.4;break
 case 39:f.power+=.2;f.extraSpread+=.2;break
 case 40:f.power-=.1;f.reduce+=.15;break
 case 41:f.power+=up?.4:.3;break
 case 42:f.ignore+=up?4:3;break
 case 43:draw(1);f.power+=.1;break
 case 44:P.focus+=up?2:1;break
 }
 if(P.full)resetAim();else updateView()
 chord([540,810,1080]);checkpoint()
}
function revert(){
 if(!undo.length)return
 let old=P
 S=undo.pop();P=S.players[S.turn]
 for(let k of ['selected','club','aim','full','approach'])P[k]=old[k]
 tone(360);updateView();checkpoint()
}
function updateView(){
 if(overview){
 let z=(H-448)/map.len
 if(S.wild){z=(H-382)/(map.len+74);camGoal={x:500+(min(...map.line)+max(...map.line))*.5-102/z,y:(tee.y+pin.y)/2+67/z,z};return}
 camGoal={x:500,y:(tee.y+pin.y)/2+77/z,z};return
 }
 if(scouting)return
 if(flight?.roll){
  camGoal={x:pin.x,y:pin.y+5,z:10.8};return
 }
 let st=flight?.st||stats(),dx=st.goal.x-P.ball.x,dy=st.goal.y-P.ball.y,r=st.radius
 let z=min(5.4,(H-457)/(abs(dy)+r*1.06+4),(W-610)/(abs(dx)+r*2+46))
 let center=(H-237)/2+56
 camGoal={x:P.ball.x+dx*.46,y:P.ball.y+dy*.5+(H*.5-center)/z,z}
}
function scrollHole(delta){
 if(screen||flight||journey||!delta)return
 if(overview){overview=false;updateView()}
 if(!scouting){scouting=true;camGoal={...camGoal,z:clamp(camGoal.z,2.2,3.4)}}
 let z=camGoal.z,y=clamp(camGoal.y+delta/z,pin.y+44/z,tee.y+34/z)
 camGoal={x:route(y),y,z}
}
function returnView(){scouting=false;overview=false;updateView()}
function aim(p){
 if(abs(p.x-pin.x)<9/cam.z&&p.y<=pin.y&&p.y>pin.y-20/cam.z)p={...pin}
 if(dist(p,P.ball)<.2)return
 P.aim=dist(p,pin)<6/cam.z?{...pin}:p;P.approach=lie(P.aim)=="Green";P.full=false
}
function swing(){
 if(screen||flight||journey)return
 if(scouting){returnView();return}
 let e=witchNear(P.club)
 if(e)discover('cave')
 if(e&&assets.length){startScene('witch',2.12,{e});trackPoint(e,2.55);tone(156,.38,.08,'triangle',.12,96);return}
 if(e){P.awake=true;P.witchPending=true}
 launchShot()
}
function launchShot(){
 let st=stats()
 if(!st.travel)return
 trackSwing(st)
 let opts=st.mirror?mirrorShot(st):[calcLanding(st)]
 for(let i=0;i<st.echo;i++)opts.push(calcLanding(st))
 flight={start:clock,opts,st,len:max(...opts.map(o=>shotDuration(o,st))),hit:false}
 updateView();P.hexShot=false;if(S.mode!=2||S.side)P.spores=false;P.loss='';P.replaceBall=false
 tipUntil=0;undo=[];tone(190,.25,0,'triangle',.08,75)
}
function flightDuration(o,st){return max(.1,airtime(st)*(o.frac??1))+.22*(o.points.length-1)}
function shotDuration(o,st){return flightDuration(o,st)+(o.rollTime||0)}
function finishFlight(){
 let opts=flight.opts;flight=null
 if(S.mode==2&&!S.side&&!opts.some(o=>o.holed)){
 S.pending=opts;S.side=1;if(P.witchPending){P.witchPending=false;P.hexShot=true}beginTurn();toast('Player 2  •  Try for a better landing');return
 }
 choices=S.pending.concat(opts);S.pending=[];S.side=0
 let win=choices.find(o=>o.holed)
 if(win||choices.length==1)settle(win||choices[0])
 else {screen='pick';checkpoint()}
}
function settle(o){
 choices=[];screen='';beginResult(o)
}
function commitStroke(o){
 recordLie(o);trackLie(o);P.shotsTaken=(P.shotsTaken||0)+1
 P.nextQuartz=!!o.quartz
 if(P.nextQuartz)chord([523,659,784,1047])
 P.ball=o.q;P.strokes+=1+o.penalty;P.broken.push(...o.broken)
 if(o.penalty)P.hazards++
 if(o.penalty&&o.label=='Water')lostInWater()
 if(o.block>=0)P.blockedCount++
 if(o.putts){let puts=o.putts;P.strokes+=puts;P.autoPuts=puts
 if(typeof assets=='undefined'||!assets.length){endHole(true);return}
 let middle={x:pin.x*.79+P.ball.x*.21+1,y:pin.y*.79+P.ball.y*.21-1}
 flight={roll:true,start:clock,from:P.ball,first:puts==1?pin:middle,len:puts==1?1.06:1.76,chimed:false}
 tipUntil=0;overview=false;updateView();tone(524,.16);return}
 if(o.holed||P.strokes>=par+5){if(!o.holed)P.strokes=par+5;endHole(o.holed);return}
 if(o.curseHit)P.draw.unshift({id:12+day})
 if(o.penalty){if(o.curseHit)toast('The ward caught your shot.');toast((o.label=='Water'?'Water':'Out of bounds')+'  •  +1 penalty stroke');tone(140,.32,0,'triangle',.14,44)}
 else if(o.curseHit)toast('Ward struck! A curse enters your hand.')
 else {tone(410,.11)}
 for(let e of P.exile)e.used=false
 overview=false;beginTurn()
 if(P.replaceBall){if(assets.length&&P.balls.length>1)bagOpen();else toast(P.loss+'   +1 stroke',3.3)}
 if(P.rune&&!o.penalty){
  tone(390,.44,0,'triangle',.048,117)
  toast('Cursed rune   •   −1 Focus for this shot',2.35)
 }
 else if(P.quartz)toast('Quartz spring   •   +1 Focus this turn')
 else if(!o.penalty&&!o.curseHit&&!P.spores&&!P.hexShot)toast((o.block>=0?o.label+' stopped the ball':lie(P.ball))+'  •  '+fmt(yards(P.ball,pin))+' yd to go',1.7)
}
function fmt(n){return n<10?n.toFixed(1):String(round(n))}
function signed(n){return n>0?'+'+n:n==0?'E':String(n).replace('-','−')}
function result(d){return d< -3?'Condor':(['Albatross','Eagle','Birdie','Par','Bogey','Double bogey','Triple bogey'][d+3]||signed(d))}
const payouts=[['Eagle or better',100],['Birdie',75],['Par',50],['Bogey',25],['Double or worse',10]]
function baseGold(d){return payouts[clamp(2+d,0,4)][1]}
function endHole(holed){
 purgeHollow(P)
 let d=P.strokes-par
 if(holed)parts.push({type:'win',start:clock,col:gold,x:W/2,y:H/2});P.score+=d;P.scores.push(d);P.holed=holed
 P.gain=baseGold(holed?d:5)
 P.gearBonus=(has(3)?24:0)+(holed?(orb().fx.pay||0):0)
 P.paid=false;completeContract(d)
 if(S.practice){payMarshal();screen='practiceDone';undo=[];chord([440,554,660,880]);return}
 let failed=boss&&S.mode<2&&P.score>cuts[day]
 if(failed||S.hole==8&&(S.mode!=3||S.turn)){
 payMarshal();screen='end';S.failed=failed;saveScore();chord(failed?[380,302,225]:[440,554,660,880,1108]);checkpoint();return
 }
 screen='reward';shopPage=0;undo=[]
 P.available=shuffle(Array.from({length:28},(_,i)=>i+17)).slice(0,3)
 P.shop=shuffle(gear.map((g,i)=>i).filter(i=>!has(i))).slice(0,3);P.boon=false;openStock()
 chord([523,659,784,1047]);checkpoint()
}
function nextHole(){
 payMarshal()
 if(S.mode==3)S.turn=1-S.turn
 if(!S.turn)S.hole++
 startHole()
}
function saveScore(){
 let rows=read('scores',[])
 for(let [i,p] of S.players.entries())rows.push({wild:!!S.wild,mode:S.mode,date:S.date,score:p.score,holes:p.scores.length,failed:S.failed,player:i+1})
 storeData('scores',rows.slice(-200))
}
function upgradeText(card){
 let [n,v,a,b]=spells[card.id]
 if(card.up&&card.id>=17){let upgraded={17:['+15%','distance'],18:['−15%','spread'],20:['Ignore first 2','obstacles'],21:['+40% distance','+10% spread'],24:['+2 Focus','Exile'],25:['−30%','spread'],26:['+50%','distance'],28:['Ignore first 3','obstacles'],30:['+30% distance','all hole'],31:['−25% spread','all hole'],32:['Draw 4','cards'],34:['+3 water skips','this shot'],37:['Gain 30 gold','Exile'],38:['−50% spread','this shot'],41:['+40% distance','this shot'],42:['Ignore 4','obstacles'],44:['Gain 2 Focus','Exile']};[a,b]=upgraded[card.id]||[a,b]}
 if(card.up&&card.id<17){a=['+45%','−60%','Ignore lie','Draw 3','−80%','Choose from','+24% range','+4 hops','Break wards','+2 Focus','+30 gold','−35% spread','','','', '+2 Focus','2 curses'][card.id];b=({2:'−20% spread',5:'3 landings',8:'+40% range'})[card.id]||b}
 return [a,b]
}

function restoreRun(data){
 bookNews=[];newsUntil=0
 titleOpen=false;S=data.S;P=S.players[S.turn];screen=data.screen;overview=false;flight=null;scouting=false;speedUp=false;returnStack=[];moveKeys.clear();tipUntil=0;parts=[];choices=data.choices||[];undo=data.undo||[]
 loadCourse();courseTime=data.courseTime||0
 if(!S.version||S.version<7){
 const old=[[116,264,520,125],[100,147,502,218],[87,269,554,111],[128,243,453,165],[91,155,537,232],[90,261,558,130],[102,258,506,118],[89,188,547,192],[78,142,567,234]][S.hole]
 let [x,y,u,v]=old
 function convert(p){
 if(!p)return
 let t=clamp(((p.x-x)*(u-x)+(p.y-y)*(v-y))/((u-x)**2+(v-y)**2),0,1)
 p.y=tee.y-t*map.len;p.x=route(p.y)
 for(let d=0;d<85&&lie(p)=='Water';d++)p.y+=1
 }
 function adapt(o){convert(o.q);o.points=[{...o.q}];o.frac=1;o.final=o.q;o.initial=null;o.event=null}
 for(let state of [S,...undo]){
 state.version=7
 for(let g of state.players){
 g.clubKit??=[];g.balls??=[];g.ballType??=0;g.marketTab=-1;g.awake=false;g.lit=false;g.spores=false;g.hexShot=false;g.played??=0;g.hazards??=0;g.blockedCount??=0
 }
 let a=state.players[state.turn];convert(a.ball);a.aim={...pin};a.full=true
 state.pending?.forEach(adapt)
 }
 choices.forEach(adapt)
 }
 for(let state of [S,...undo]){
 for(let g of state.players)bagFor(g)
 if(state.version<8){
   state.version=8
   for(let g of state.players){g.visit=null;g.marketTab=-1;g.paid=true;g.loss='';g.replaceBall=false}
 }
 }
 if(S.version<9)for(let state of [S,...undo])state.version=9
 if(S.version<10){
  for(let state of [S,...undo]){
   state.version=10
   let g=state.players[state.turn]
   g.shotsTaken=g.strokes||0
   if(screen=='reward'&&!g.paid){
    g.gain=baseGold(g.holed?g.strokes-par:5)
    const ball=ballBook[g.balls[g.slot]]
    g.gearBonus=(g.items.includes(3)?24:0)+(g.holed?(ball.fx.pay||0):0)
   }
   if(S.hole==3&&screen!='reward'&&screen!='end'){
    g.awake=true
    // Preserve the old hand and its order. Mix the incoming curses into
    // upcoming draws even when this player was almost done with the deck.
    for(let id of hollowCards)g.deck.push({id,hollow:true})
    let keep=min(hollowCards.length,ceil(g.draw.length/2))
    for(let [i,id] of hollowCards.entries())(i<keep?g.draw:g.discard).push({id,hollow:true})
    interleaveHexes(g,rng(state.seed))
    if(lie(g.ball)=='Water'){g.ball.x=route(g.ball.y);g.aim={...pin}}
    if(g.full)g.aim={...pin}
    g.introPending=!g.strokes&&!g.played&&!screen&&!state.side
   }
  }
 }
 for(let state of [S,...undo])if(state.version<11){state.wild=false;state.version=11}
 for(let state of [S,...undo])if(state.version<12){
  state.version=12
  if(screen!='reward'&&screen!='end')applyRune(state.players[state.turn])
 }
 for(let state of [S,...undo])if(state.version<13){
  state.version=13;state.heroes=[0,0]
  for(let g of state.players){g.roundStats=emptyStats();g.approach=true;delete g.lit}
  // Older rounds may be standing on a former crossing, now open water.
  let g=state.players[state.turn]
  if(stoneGolem&&lie(g.ball)=='Water'){g.ball={...stoneGolem.exit};g.aim={...pin};g.full=true}
 }
 for(let o of [...choices,...(S.pending||[])])if(stoneGolem&&!o.penalty&&(o.event?.type=='gate'||lie(o.q)=='Water')){
   if(o.event?.type=='gate')o.event=stoneGolem
   o.q=o.final={...stoneGolem.exit};o.label='Fairway'
 }
 setHoleWind(S)
 for(let state of [S,...undo]){
  state.version=14;state.climate=S.climate;state.wind={...S.wind}
 }
 if(screen=='reward'&&!P.sale)openStock()
 if(screen=='reward'){stockForStop();arriveMarket()}
 updateView();cam={...camGoal};checkpoint()
 if(P.introPending&&!screen&&S.hole==3)startTee()
}

function onePutt(){return 4+(orb().fx.circle||0)}
function statisticsAt(k,club=currentClub(k)){
 const l=lie(P.ball),f=P.fx,a=orb().fx,b=club.fx
 const sand=l=='Sand'&&!has(6)&&!f.clean&&!f.sand&&!a.sand&&!b.sand
 const rough=l=='Rough'&&!has(1)&&!f.clean&&!f.rough&&!a.rough&&!b.rough
 const boost=(a.power||0)+(P.strokes?0:a.tee||0)
 const spell=P.distance+f.power
 let power=(1+spell-P.hand.filter(c=>c.id==13).length*.15)*(1+boost)*[1,1,.88,1.2][P.guide]
 let spread=club.spread*.01*(1-(a.tight||0))*[1,1,.75,1.22][P.guide]*(has(0)?.82:1)*(1+day*.07)
 const hero=heroId(),strength=hero===1?1.20:1
 const normalRange=club.carry*max(.18,power)*strength
 const range=normalRange*(sand?.60:rough?.80:1)*(P.spores?.70:1)
 // The pattern grows relative to a clean lie, even as the carry shrinks.
 const spreadMod=(sand?1.40:rough?1.20:1)*(hero===0?.80:1)*(P.spores?1.30:1)
 let debuff=P.hand.reduce((n,c)=>n+(c.id==12?.24:c.id==14?.30:0),0)
 spread*=max(.045,(1-f.reduce)*(1-P.tight))*(1+debuff+f.extraSpread)
 // Only a target on the putting surface unlocks a partial swing.
 // An off-green direction still takes the full carry. Wind and Gust apply after aiming.
 let d=dist(P.ball,P.aim),travel=range,dir=d>.0001?{x:(P.aim.x-P.ball.x)/d,y:(P.aim.y-P.ball.y)/d}:{x:0,y:-1}
 const canCheck=range>=dist(P.ball,pin)-18
 if(P.approach!==false&&canCheck&&lie(P.aim)=='Green'&&d>.0001)travel=min(range,d)
 const base={x:P.ball.x+dir.x*travel,y:P.ball.y+dir.y*travel}
 const drift=windDrift(travel,k)
 const goal={x:base.x-dir.y*f.gust+drift.x,y:base.y+dir.x*f.gust+drift.y}
 // Poison widens the pattern independently of its loss of carry.
 const reference=P.approach!==false&&lie(P.aim)=='Green'&&d>.0001?min(d,normalRange):normalRange
 const radius=max(.18,reference*spread)*spreadMod
 spread*=spreadMod
 let hops=P.guide==1?0:f.hops+Number(S.hole==4)+(has(2)?3:0)+(a.hops||0)+(b.hops||0)
 let ignore=f.ignore+(a.ignore||0)+(b.ignore||0)
 let echo=f.echo+(a.echo||0)+Number(P.guide==1&&!P.strokes&&!k)
 let active=P.distance>0||P.spent.some(c=>[0,8,17,21,26,29,39,41,43].includes(c.id))
 let heat=(1+spell)*(1+boost)>=1.4-1e-8||power>=1.4-1e-8?2:active||boost>0||spell>0?1:0
 return {drift,sand,rough,canCheck,short:travel<range-.01,mirror:S.hole==7,range,spread,travel,goal,base,radius,a:dir,hops,club:k,peak:[10,23,31][k]*clamp(travel/[150,113,42][k],.4,1),now:courseTime+(witchNear(k)?2.12:0),ignore,echo,l,heat,ballId:orb().id}
}
function stats(){return statisticsAt(P.club)}
const sprayAt=t=>((t%15)+15)%15>=12
const eventNames={golem:'Golem toss',burrow:'Gopher',spring:'Geyser',spore:'Spores',cave:'Witch'}
function witchNear(k){return S.hole!=3&&k===0&&!P.awake&&features.find(e=>e.type=='cave'&&dist(P.ball,e)<=e.r)}
function airtime(st){return .54+min(1.65,st.travel*.0055)}
// Entry and exit parameters for a circular footprint. The arc is concave, so it
// clears the cylinder if both ends of the intersection clear it.
function contact(from,to,ob,apex,when,duration,jet,t0=0,t1=1){
 const dx=to.x-from.x,dy=to.y-from.y,x=ob.x-from.x,y=ob.y-from.y
 let dd=dx*dx+dy*dy,b=x*dx+y*dy,s=x*x+y*y-ob.r*ob.r
 if(dd<.0001||(!jet&&!t0&&s<.05))return Infinity
 const disc=b*b-dd*s
 if(disc<0)return Infinity
 let r=sqrt(disc),a=max(0,(b-r)/dd),z=min(1,(b+r)/dd)
 if(a>z)return Infinity
 a=t0+a*(t1-t0);z=t0+z*(t1-t0)
 if(jet){
 let aTime=when+a*duration,phase=aTime%15
 if(phase<12)a+=(12-phase)/duration
 if(a>z+1e-9)return Infinity
 }
 if(4*apex*a*(1-a)<=ob.height)return a
 if(4*apex*z*(1-z)>ob.height)return Infinity
 let meet=(1+sqrt(max(0,1-ob.height/apex)))/2
 if(jet&&!sprayAt(when+meet*duration))return Infinity
 return meet
}
// Subdivide the same wind curve that the renderer uses. Map every hit back
// to its time in the whole arc, including loft and timed geysers.
function arcContact(from,to,ob,apex,when,duration,jet,drift){
 if(!drift||(!drift.x&&!drift.y))return contact(from,to,ob,apex,when,duration,jet)
 const pad=ob.r+.25*(abs(drift.x)+abs(drift.y))
 if(ob.x<min(from.x,to.x)-pad||ob.x>max(from.x,to.x)+pad||ob.y<min(from.y,to.y)-pad||ob.y>max(from.y,to.y)+pad)return Infinity
 if(!jet&&dist(from,ob)<=ob.r+.001)return Infinity
 const n=ceil(sqrt(hypot(drift.x,drift.y)*3))
 let a=from
 for(let j=1;j<=n;j++){
  let b=airPoint(from,to,j/n,drift)
  let hit=contact(a,b,ob,apex,when,duration,jet,(j-1)/n,j/n)
  if(hit<=1)return hit
  a=b
 }
 return Infinity
}
function landing(st,u,v,force=.5,side=.5,rollSample=.5){
 let start=P.ball,point={x:st.goal.x+u*st.radius,y:st.goal.y+v*st.radius},points=[],ignored=st.ignore,spent=[],hops=st.hops,label,block=-1,event=null,initial=null
 let dx=point.x-start.x,dy=point.y-start.y,len=hypot(dx,dy)||1
 let dir={x:dx/len,y:dy/len},frac=1,rollEnd=null,rollYards=0,skipped=false
 for(;;){
 let hits=[],skip=points.length>0,peak=skip?3:st.peak,dur=skip?.22:airtime(st)
 let curve=skip?null:st.drift
 let when=st.now+contactTime+(skip?airtime(st)+(points.length-1)*.22:0)
 for(let i=0;i<trees.length;i++){
 if(P.broken.includes(i)||spent.includes(i))continue
 let ob=trees[i],t=Infinity
 if(ob.segments){
 if(!ob.segments.some(q=>dist(q,start)<=q.r+.02))for(let q of ob.segments)t=min(t,arcContact(start,point,q,peak,when,dur,false,curve))
 }else t=arcContact(start,point,ob,peak,when,dur,false,curve)
 if(t<=1)hits.push([t,i])
 }
 for(let e of features)if(e.type=='spring'){
 let t=arcContact(start,point,e,peak,when,dur,true,curve)
 if(t<=1)hits.push([t,-1,e])
 }
 hits.sort((a,b)=>a[0]-b[0])
 for(let [k,i,jet] of hits){
 if(i>=0&&P.fx.break&&trees[i].kind=="ward"){spent.push(i);continue}
 if(ignored>0){ignored--;spent.push(i);continue}
 if(!skip)frac=k
 point=curve?airPoint(start,point,k,curve):{x:start.x+k*(point.x-start.x),y:start.y+k*(point.y-start.y)}
 if(jet)event=jet
 else{block=i;label={stone:'Rock',tree:'Tree',ward:'Ward',log:'Log'}[trees[i].kind]}
 break
 }
 points.push(point)
 if(block>=0||event)break
 label=lie(point)
 if(label!='Water'||hops--<=0)break
 skipped=true
 start=point;point={x:start.x+st.a.x*30,y:start.y+st.a.y*30}
 }
 if(!event&&block<0&&label!='Water'&&label!='Beyond'){
  // Roll in the direction of the incoming ball. Test the cup and obstacles
  // along the segment, not just at its end, and stop at the first contact.
  const impact=point,drive=skipped?st.a:{x:dx+st.drift.x,y:dy+st.drift.y}
  const m=hypot(drive.x,drive.y)||1,rx=drive.x/m,ry=drive.y/m
  const run=8*clamp(rollSample,0,1),steps=ceil(run*3)
  const cupX=pin.x-impact.x,cupY=pin.y-impact.y
  const cupD=clamp(cupX*rx+cupY*ry,0,run)
  const cups=(cupX-rx*cupD)**2+(cupY-ry*cupD)**2<.42**2
  let candidates=[]
  for(let i=0;i<trees.length;i++){
   let ob=trees[i]
   if(abs(ob.x-impact.x)<=run+ob.r*4&&abs(ob.y-impact.y)<=run+ob.r*2&&!P.broken.includes(i)&&!spent.includes(i))candidates.push(i)
  }
  for(let j=0;j<=steps;j++){
   let d=steps?j*run/steps:0
   if(cups&&d>=cupD){point={...pin};label='Green';break}
   point={x:impact.x+d*rx,y:impact.y+d*ry}
   label=lie(point)
   if(label=='Water'||label=='Beyond')break
   event=features.find(e=>(e.type=='burrow'||e.type=='golem')&&(point.x-e.x)**2+(point.y-e.y)**2<=e.r**2)
   if(event)break
   for(let i of candidates){
    const ob=trees[i]
    if(spent.includes(i)||!(ob.segments||[ob]).some(q=>(q.x-point.x)**2+(q.y-point.y)**2<=q.r**2))continue
    if(P.fx.break&&ob.kind=='ward'){spent.push(i);continue}
    if(ignored){ignored--;spent.push(i);continue}
    block=i;label={stone:'Rock',tree:'Tree',ward:'Ward',log:'Log'}[ob.kind];break
   }
   if(block>=0)break
  }
  rollEnd=point;rollYards=dist(impact,point)
 }
 if(event){
 initial=point
 if(event.type=='golem')point={...event.exit}
 else{
 let move=event.type=='burrow'?25+15*force:10+5*force
 let sign=side<1/3?-1:1
 let back=event.type=='burrow'||side>=2/3
 point={x:initial.x+move*(back?-dir.x:sign*dir.y),y:initial.y+move*(back?-dir.y:-sign*dir.x)}
 }
 label=lie(point)
 }
 let penalty=Number(label=='Water'||label=='Beyond'),q=penalty?{...P.ball}:point,putts=0,holed=false
 if(!penalty&&block<0&&label=='Green'){
 if(yards(point,pin)<.42){holed=true;q={...pin};label='In the cup';if(!event)rollEnd=q}
 else putts=yards(point,pin)<=onePutt()?1:2
 }
 return {bypassed:spent,rollEnd,rollYards,rollTime:rollYards>.01?.20+rollYards*.082:0,skipped,quartz:!penalty&&block<0&&crystalAt(q),q,points,penalty,putts,holed,label,block,curseHit:block>=0&&trees[block].kind=='ward',broken:spent.filter(i=>i>=0&&P.fx.break&&trees[i].kind=="ward"),event,initial,final:point,frac}
}
function calcLanding(st){
 const a=nextRand()*TAU,r=sqrt(nextRand())
 return landing(st,r*cos(a),r*sin(a),nextRand(),nextRand(),nextRand())
}
let oddsKey='',forecast=null,collapsedOdds=false
function category(o){return o.quartz?'Quartz':o.event?eventNames[o.event.type]:o.putts?o.putts+' putt'+(o.putts==1?'':'s'):o.label=='Beyond'?'Out of bounds':o.label}
const colors={'Cursed rune':'#f09aff',Log:'#ffc178',Quartz:'#83e5ff',Geyser:'#6adfff','Golem toss':'#c7a1ff',Gopher:'#ffb388',Spores:'#c1f87d',Witch:'#ffaaff','Water':'#71cfff','Out of bounds':'#ff9b75','Fairway':'#aade75','1 putt':'#97ffe2','2 putts':'#c0d973','Tree':'#f79268','Rock':'#ebaaaa','Ward':'#dba5ff','Rough':'#85ba76','Sand':'#ffe297','In the cup':'#fcdb72','Bridge':'#e8b288','Fringe':'#b4d771',Tee:'#9ee37c'}
function predict(st){
 let jet=features.some(e=>e.type=="spring"),timed=jet&&courseTime%15>8.6
 let key=[st.peak,st.drift.x,st.drift.y,down,timed?floor(courseTime*18):0,st.club,P.awake,S.wild,S.hole,P.ball.x,P.ball.y,st.goal.x,st.goal.y,st.radius,st.hops,st.ignore,P.fx.break,st.a.x,st.a.y,onePutt(),P.broken].join(',')
 if(key===oddsKey&&forecast)return forecast
 let n=down?384:timed?1152:2304,spores=0,cursed=0,bins={},targets=[],hits=new Uint16Array(trees.length),locus=[]
 for(let i=0;i<n;i++){
 let t=i*2.399963229728653,r=sqrt((i+.5)/n),u=r*cos(t),v=r*sin(t)
 let o=landing(st,u,v,(i*.754877666)%1,(i*.569840296)%1,(i*.41421356237+.25)%1),name=category(o);bins[name]=(bins[name]||0)+1
 if(groundRune&&runeOutcome(o))cursed++
 if(!o.penalty&&!o.holed&&!o.putts&&sporeRisk(P.ball,o.q))spores++
 if(o.block>=0){hits[o.block]++;if(i%3==0)targets.push([u,v])}
 if(!o.penalty)locus.push(o.q.x,o.q.y)
 }
 let rows=Object.entries(bins).map(([s,k])=>[s,k/n*100]).sort((a,b)=>b[1]-a[1])
 let remain=100-rows.reduce((a,b)=>a+floor(b[1]),0)
 let order=rows.slice().sort((a,b)=>b[1]%1-a[1]%1)
 for(let row of order)row.push(floor(row[1])+Number(remain-->0))
 oddsKey=key
 let extra=[]
 if(cursed)extra.push(['Cursed rune',100*cursed/n,round(100*cursed/n)])
 if(spores)extra.push(['Spores',100*spores/n,round(100*spores/n)])
 if(witchNear(st.club))extra.push(['Witch',100,100])
 return forecast={rows,extra,hits,targets,locus,n}
}
function oddsPanel(){
 let st=stats(),data=predict(st),x=W-238,y=S.practice?135:95,w=212
 let spot=worldPos(mx,my),near=!scouting&&dist(spot,st.goal)<=st.radius&&my<H-253&&!flight&&!screen&&!hit(x,y,w,40+data.rows.length*29)
 let h=collapsedOdds?43:60+data.rows.length*29+(near?40:0)+(data.extra.length?32+data.extra.length*29:0)
 frame(x,y,w,h,false,true)
 txt('Landing odds',x+17,y+24,19,gold,'left',1)
 txt(collapsedOdds?'+':'−',x+w-22,y+24,20,pale)
 zone(x,y,w,43,()=>{collapsedOdds=!collapsedOdds},'Includes wind, obstacles and 0–8 yd of roll')
 if(collapsedOdds)return
 if(data.extra.length)txt('NEXT SHOT',x+17,y+56+data.rows.length*29,13,gold,'left')
 for(let [i,row] of data.rows.concat(data.extra).entries()){
 let [s,p,q]=row,col=colors[s]||cream,b=y+54+i*29+(i>=data.rows.length?32:0)
 dia(x+21,b,5,col);txt(s,x+35,b,16,pale,'left')
 txt((q==0?'<1':q==100&&p<100?'>99':q)+'%',x+w-16,b,17,col,'right')
 }
 if(near){
 let count=0
 for(let i=0;i<data.locus.length;i+=2)if(((data.locus[i]-spot.x)**2+((data.locus[i+1]-spot.y)/Y)**2)*yd*yd<=100)count++
 let p=100*count/data.n
 rule(x+12,y+h-46,w-24)
 txt('Within 10 yd',x+16,y+h-25,15,aqua,'left')
 txt((p>0&&p<1?'<1':round(p))+'%',x+w-16,y+h-25,17,aqua,'right')
 ring(mx,my,10/yd*sx,10/yd*sy*Y,'#fff6bb','#fff7bd3f',1.6)
 }
}

let ease=1,hoverCardLast=-1,W=1440,H=900,scale=1,rotated=false,mx=-150,my=-100,buttons=[],hover='',hoverCard=-1,down=false,showHint='',lastFrame=0
const pale='#fff4d6',fog='#c7d2e1',lineGold='#d99c49',deep='#131831',rim='#835434',theme=['#ff9656','#71e59c','#ca9bff','#ffcf63','#75deff']
function txt(s,x,y,size=18,col=pale,align='center',face=0,weight=700){
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=printedColor(col)
 c.font=weight+' '+size+'px '+(face==1?'Georgia,serif':face==2?'Menlo,monospace':'"Trebuchet MS",Arial,sans-serif')
 c.fillText(s,round(x),round(y)+1)
}
function box(x,y,w,h,col,k=9){
 x=round(x);y=round(y);w=round(w);h=round(h);let q=round(k/2)
 c.beginPath();let points=[x+k,y,x+w-k,y,x+w-k,y+q,x+w-q,y+q,x+w-q,y+k,x+w,y+k,x+w,y+h-k,x+w-q,y+h-k,x+w-q,y+h-q,x+w-k,y+h-q,x+w-k,y+h,x+k,y+h,x+k,y+h-q,x+q,y+h-q,x+q,y+h-k,x,y+h-k,x,y+k,x+q,y+k,x+q,y+q,x+k,y+q]
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.closePath();c.fillStyle=col;c.fill()
}
function frame(x,y,w,h,hot=false,trim=false){
 box(x-3,y+2,w+6,h+6,'#09102688',12)
 box(x-3,y-3,w+6,h+6,'#101122',12)
 box(x,y,w,h,grad(x,y,x,y+h,hot?['#fff2a8','#ffc75b','#ffa938']:['#ffe49b','#b9783e','#e3b566']),10)
 box(x+2.5,y+2.5,w-5,h-5,'#4c2f33',9)
 box(x+4,y+4,w-8,h-8,grad(x,y,x,y+h,hot?['#404567','#222b4b']:['#252841','#14182e']),8)
 if(trim){box(x+7,y+7,w-14,h-14,'#94724f',7);box(x+8,y+8,w-16,h-16,grad(x,y,x,y+h,['#272b47','#11172c']),6)
 for(let u of [x+8,x+w-9])for(let v of [y+8,y+h-9]){dot(u-2,v-2,'#af713a',5);dot(u-1,v-1,'#ffe8a4',3)}}
}
function dia(x,y,s=5,col=gold){poly([x,y-s,x+s,y,x,y+s,x-s,y],col)}
function rule(x,y,w){if(onPaper){rect(x,y,w,1.6,grad(x,y,x+w,y,['#79370e00','#904d22b0','#79370e00']));dia(x+w/2,y,4,'#a15d29');return}rect(x,y,w,1,grad(x,y,x+w,y,['#c79a5200','#c79a52cc','#c79a5200']));dia(x+w/2,y,3)}
function hit(x,y,w,h){return mx>=x&&my>=y&&mx<=x+w&&my<=y+h}
function zone(x,y,w,h,fn,tip=''){
 let hot=hit(x,y,w,h)
 if(!flight&&!journey){buttons.push({x,y,w,h,fn,tip});if(hot){hover='pointer';showHint=tip}}
 return hot&&!flight&&!journey
}
function ico(name,x,y,fn,tip,w=54){
 let hot=zone(x,y,w,w,fn,tip)
 if(onPaper||name=='close')paintedButton(x,y,w,w,hot,false,name=='close');else frame(x,y,w,w,hot)
 icon(name,x+w/2,y+w/2,w*.57)
}
function btn(x,y,w,h,s,fn,shine=false,small=19,tip=''){
 let hot=zone(x,y,w,h,fn,tip)
 paintedButton(x,y,w,h,hot,shine)
 if(s)signText(s,x+w/2,y+h/2-(hot?1:0),small,w-(shine&&w>=146?40:21),'#fffbea','#17354b')
 return hot
}
const badge=make(40,40,()=>{
 rand=rng(692)
 oval(20,20,19,19,'#e4ad5a');oval(20,20,17,17,'#1b1831')
 oval(20,20,16,16,grad(0,4,0,36,['#e0684d','#ffbb51','#ffdf86','#2a9573']))
 oval(18,16,7,7,'#fff89b')
 for(let x=5;x<36;x++){let a=abs(x-20),y=24+sqrt(256-a*a)-4
 let h=20+sin(x/4)*3+I(-1,1);rect(x,h,1,y-h,'#b04b48');h=23+sin(x/4+3)*3;rect(x,h,1,y-h,'#355663');h=27+sin(x/4+3)*2;if(y>h)rect(x,h,1,y-h,'#172845')}
 for(let x of [9,13,26,30]){let h=I(9,14);for(let i=0;i<h;i++)rect(x-floor(i/4),29-h+i,floor(i/4)*2+1,1,'#172640')}
})
const originalSeals=[badge],wildSeals=[]
function sealFor(i){
 const courseSeals=S.wild?wildSeals:originalSeals
 if(courseSeals[i])return courseSeals[i]
 const emblem=S.wild?map.emblem:['','crystal','arch','witch12','waterfall','statue','snow','sakura','castle'][i]
 const light=['#419e94','#56d6f5','#80c54d','#d96ee6','#4989f0','#efad56','#78b3e8','#ec9eb6','#f3883d'][i]
 return courseSeals[i]=make(80,80,()=>{
  oval(40,40,38,38,'#6f412a');oval(40,39,37,37,'#ffc968')
  oval(40,39,34,34,'#17132b');oval(40,39,32,32,grad(0,7,0,73,['#241f39',light,'#343052']))
  c.save();c.beginPath();c.arc(40,39,32,0,TAU);c.clip()
  for(let k=0;k<10;k++)star(40+28*sin(k*2.2),39+24*cos(k*2.2),k%3?1:2,'#fffcbb')
  itemArt(emblem,40,40,i==3?87:59)
  c.restore()
  for(let k=0;k<4;k++)dia(40+cos(k*PI/2)*36,39+sin(k*PI/2)*36,3,'#fff1bb')
 })
}
function top(){
 let x=26,y=24
 frame(x,y,324,112,false,true)
 c.drawImage(sealFor(S.hole),x+12,y+15,82,82)
 pixelText('DAY '+(day+1)+'   HOLE '+(S.hole%3+1)+'/3',x+105,y+25,2,gold,'left')
 txt(course[0],x+105,y+56,course[0].length>=14?21:25,pale,'left',1)
 txt('Par '+par+'    •    '+round(yards(P.ball,pin))+(P.strokes?' yd left':' yd'),x+105,y+86,17,fog,'left')
 zone(x,y,324,112,()=>openMenu('score'),'Scorecard')
 x=W/2-175
 frame(x,y,350,82,false,true)
 ;['STROKE','SCORE',S.practice?'PAR':S.mode>=2?'PLAYER':'CUT'].forEach((s,i)=>{
 let u=x+65+110*i;pixelText(s,u,y+24,2,gold);txt([P.strokes+1,signed(P.score),S.practice?par:S.mode>=2?(S.mode==2?S.side:S.turn)+1:signed(cuts[day])][i],u,y+55,28,pale,'center',1)
 if(i<2){rect(u+55,y+18,1,46,'#88684e');dia(u+55,y+41,4)}
 })
 zone(x,y,350,82,()=>openMenu('score'),'Scorecard')
 bookBadge();windGauge(flight?.st||stats())
 x=W-340
 frame(x,y,111,54);icon('coin',x+29,y+26,32);txt(P.gold,x+72,y+27,21)
 ico('deck',x+125,y,()=>openMenu('deck'),'Deck & equipment  •  D')
 ico(audioOn?'sound':'mute',x+192,y,()=>{audioOn=!audioOn;storeData('sound',audioOn);if(audioOn)tone(620)},audioOn?'Mute':'Sound on')
 ico('menu',x+259,y,()=>openMenu('menu'),'Menu  •  Esc')
 if(S.practice){btn(W-239,81,213,42,'Practice   •   Holes',()=>openMenu('atlas'),false,17,'Choose a different hole   •   P')}
 if(P.contract!=null){
 let ctr=contracts[P.contract],xx=26,v=H-323
 box(xx,v,253,42,'#17203aee',8);dia(xx+17,v+21,5,gold)
 txt(ctr[0],xx+33,v+21,16,cream,'left',1);txt('+'+ctr[3]+'g',xx+235,v+21,16,gold,'right')
 zone(xx,v,253,42,()=>openMenu('equipment'),ctr[1])
 }
 
}
function bottom(){
 let s=stats(),x=26,y=H-222
 rect(0,H-320,W,320,grad(0,H-320,0,H,['#090d2300','#0c102758','#0c1027da','#0b0e24']))
 frame(x,y-7,253,207,false,true)
 for(let i of [0,1]){
 let a=x+8+194*i
 let hot=zone(a,y+2,43,59,()=>changeClub(P.club+(i?1:-1)),i?'Next club  •  E':'Previous club  •  Q')
 if(hot)box(a+3,y+2,37,58,'#ffe08d1d')
 icon(i?'right':'left',a+21,y+32,31)
 }
 itemArt(currentClub().pic,x+71,y+33,54)
 txt(clubs[P.club],x+152,y+22,23,pale,'center',1)
 txt(currentClub().name,x+152,y+48,15,gold)
 zone(x+46,y+1,153,65,bagOpen,'Choose club & ball  •  B')
 rule(x+9,y+68,235)
 ;[[s.short?'Approach':'Carry',fmt(s.travel)+' yd','range'],['Spread','±'+fmt(s.radius)+' yd','spread']].forEach(([label,value,ic],i)=>{
 let v=y+88+27*i;icon(ic,x+31,v,22);txt(label,x+51,v,16,fog,'left',0,500);txt(value,x+230,v,17,i?cream:gold,'right')
 })
 if(!flight&&s.canCheck){
 let hot=zone(x+9,y+72,235,31,toggleApproach,s.short?'Full carry   •   '+fmt(s.range)+' yd   •   F':'Aim at the pin   •   R')
 if(hot)box(x+8,y+73,237,28,'#ffe08d26',5)
 }
 let hotBag=zone(x+13,y+134,226,53,bagOpen,'Open golf bag  •  B')
 tray(x+13,y+134,226,53,hotBag);itemArt(orb().pic,x+41,y+160,42)
 txt(orb().name,x+69,y+150,15,pale,'left',1)
 txt('Golf bag   •   B',x+69,y+171,14,aqua,'left');icon('right',x+217,y+160,26)
 if(!flight){
 let text=s.rough?'Rough   −20% / +20%':s.sand?'Sand   −40% / +40%':(s.l=='Tee'?'Tee box':s.l)+(P.distance>0?'  •  +'+round(P.distance*100)+'%':'')
 if(s.canCheck)btn(x,y-49,249,38,s.short?'Full carry   •   '+fmt(s.range)+' yd':'Aim at pin   •   '+fmt(dist(P.ball,pin))+' yd',toggleApproach,false,16,'Toggle approach   •   F')
 else {
 let width=max(97,text.length*9+27)
 box(x+251-width,y-40,width,28,'#0c1f21ee',7);txt(text,x+251-width/2,y-26,15,'#bce898')
 }
 }
 x=W-275
 frame(x,y+9,248,82,false,true)
 txt('Focus',x+22,y+38,21,pale,'left',1);txt(P.focus+' / '+P.base,x+22,y+62,16,aqua,'left')
 let slots=max(3,min(5,P.focus,P.base+1),P.base);for(let i=0;i<slots;i++){let u=x+93+(i+.5)*139/slots,v=y+51;c.globalAlpha=P.focus>i?1:.2;if(P.focus>i)glow(u,v,37,'#149eff85');icon('gem',u,v,min(43,130/slots));c.globalAlpha=1}
 if(P.rune&&!flight)runeNotice(x,y-36)
 if(undo.length)ico('undo',x+194,y-54,revert,'Undo card  •  Z',48)
 let hot=btn(x,y+105,248,89,'',scouting?returnView:swing,true)
 if(scouting)signText('Back to ball',x+124,y+149,25,185,'#fffbea','#143049');else{let active=flight?.st||s
 if(active.heat||active.ballId>=18)magicBall(worldPos(x+52,y+148),active,'ready',0,10)
 else icon('ball',x+52,y+148,49)
 signText('Swing',x+148,y+149,35,139,'#fffbea','#143049')}
 if(hot)txt('SPACE',x+125,y+211,13,gold)
 let n=P.hand.length,w=min(179,(W-593)/(n+.085)),h=w*1.374,gap=min(10,(W-599-w*n)/(n-1||1)),arr=[]
 for(let i=0;i<n;i++){
 let d=i-(n-1)/2,a=d*.032,u=W/2-w/2+d*(w+gap),v=H-23-h+2*d*d
 let hot=zone(u-3,v-2-(hoverCardLast==i?27:0),w+6,h+5+(hoverCardLast==i?27:0),()=>play(i))
 if(hot&&!screen)hoverCard=i
 let dest=handMotion[i]??(u+25);handMotion[i]=dest+(u-dest)*ease
 hoverLift[i]=(hoverLift[i]||0)+((hot?1:0)-(hoverLift[i]||0))*ease
 let deal=clamp(1-(clock-handStart-.02*i)/.28,0,1)
 arr.push([P.hand[i],handMotion[i],v+deal**3*210-hoverLift[i]*27,w,h,false,true,a*(1-hoverLift[i])])
 }
 arr.forEach((a,i)=>{if(i!=hoverCard)cardDraw(...a)})
 if(hoverCard>=0&&arr[hoverCard]){
 let a=arr[hoverCard],grow=hoverLift[hoverCard]||0,ww=a[3]+(249-a[3])*grow
 a[1]-=(ww-a[3])/2;a[2]-=(ww-a[3])*1.374;a[3]=ww;a[4]=ww*1.374;a[5]=true;cardDraw(...a)
 }
 hoverCardLast=hoverCard
 let buffs=[s.echo||s.mirror?'Echo ×'+(s.echo+1+Number(s.mirror)):'',s.hops?s.hops+(s.hops==1?' skip':' skips'):'',s.ignore?'Bypass ×'+s.ignore:'',P.fx.gust?(P.fx.gust<0?'Wind left':'Wind right'):'',P.fx.clean?'Safe lie':'',P.tight?'Keen eye':''].filter(Boolean)
 if(buffs.length&&!flight&&tipUntil<clock&&hoverCard<0){let t=buffs.join('   •   '),ww=t.length*9+48;box(W/2-ww/2,H-304,ww,37,'#151b32e6',6);txt(t,W/2,H-286,16,aqua)}
 if(!n)txt('No spells left this stroke',W/2,H-116,22)
 
}
const pixelGlyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','/':'01010204081010','+':'0004041f040400','-':'0000001f000000',"'":'04040800000000','!':'04040404040004',':':'00040000000400'
}
const typeCache={}
function pixelText(s,x,y,k,col=pale,align='center'){
 col=printedColor(col)
 let value=s.toUpperCase(),key=value+col
 let a=typeCache[key]??=make(value.length*6-1,7,()=>{
 for(let i=0;i<value.length;i++){
 let data=pixelGlyphs[value[i]];if(!data)continue
 for(let j=0;j<7;j++){let n=parseInt(data.slice(j*2,j*2+2),16);for(let b=0;b<5;b++)if(n&(16>>b))dot(i*6+b,j,col)}
 }
 })
 c.save();c.imageSmoothingEnabled=false;c.drawImage(a,round(x-a.width*k*(align=='center'?.5:align=='left'?0:1)),round(y-3.5*k),a.width*k,7*k);c.restore()
}

// The supplied card is the master frame. Card art and type are laid out in its own coordinates.
const cardFaces=new Map()
function cardPrint(text,x,y,sz,width,color='#311c1a',family='Georgia,serif'){
 c.textBaseline='middle';c.textAlign='center';c.fillStyle=color
 c.font='bold '+sz+'px '+family
 c.fillText(text,x,y,width)
}
function cardFace(card,v){
 const id=card.id,key=[id,v,!!card.up].join('/')
 if(cardFaces.has(key))return cardFaces.get(key)
 let pic=make(428,588,()=>{
 c.save();c.scale(.4,.4)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.beginPath();c.moveTo(20,51);c.lineTo(65,50);c.lineTo(119,7);c.lineTo(171,45);c.lineTo(211,50);c.lineTo(220,73)
 c.lineTo(386,34);c.quadraticCurveTo(536,-19,750,42);c.lineTo(928,66);c.lineTo(965,40);c.lineTo(1020,40)
 c.lineTo(1054,77);c.lineTo(1054,1390);c.lineTo(1019,1430);c.lineTo(812,1430);c.lineTo(799,1453);c.lineTo(715,1430)
 c.lineTo(605,1442);c.lineTo(534,1465);c.lineTo(444,1435);c.lineTo(359,1427);c.lineTo(277,1453);c.lineTo(264,1434);c.lineTo(53,1432);c.lineTo(12,1394);c.lineTo(20,51);c.closePath();c.clip()
 c.drawImage(assets[2],0,0,1070,1470)
 if(id!=17){
 let idx=id>=18?id-18:id>=15?id+12:id+17,img=assets[5+floor(idx/16)],col=idx%4,row=floor(idx/4)%4
 let tw=img.width/4,th=img.height/4
 c.save();c.beginPath();c.moveTo(52,441);c.lineTo(100,362);c.lineTo(257,306);c.lineTo(256,277)
 c.quadraticCurveTo(510,205,830,273);c.lineTo(831,308);c.lineTo(941,332);c.lineTo(1017,435)
 c.lineTo(1017,932);c.quadraticCurveTo(1017,1045,899,1048);c.lineTo(553,1048);c.lineTo(535,1029);c.lineTo(516,1048);c.lineTo(166,1048);c.quadraticCurveTo(57,1041,52,950);c.closePath();c.clip()
 c.drawImage(img,col*tw+3,row*th+3,tw-6,th-6,48,233,976,822);c.restore()
 }
 if(id!=17||card.up){
 // Parchment between the small gilt studs, leaving the crest and ribbon ends intact.
 c.beginPath();c.moveTo(285,120);c.quadraticCurveTo(556,78,863,132);c.lineTo(870,247);c.quadraticCurveTo(588,192,286,232);c.closePath()
 c.fillStyle=grad(270,163,886,163,['#f5cb99','#f8d6ab','#ffe4bf','#f8d5ab','#edc094']);c.fill()
 let title=spells[id][0]+(card.up?'+':'')
 cardPrint(title,579,172,111,554)
 c.fillStyle=grad(111,0,960,0,['#e9b883','#f5ce9e','#f8d4a9','#f5cfa1','#e9b783'])
 c.fillRect(123,1098,824,153)
 let [a,b]=upgradeText(card)
 let combined=b=='distance'||b=='spread'
 if(combined)cardPrint(a+' '+b[0].toUpperCase()+b.slice(1),535,1176,113,786)
 else{
 cardPrint(a,535,1134,87,792)
 cardPrint(b,535,1214,79,790)
 }
 }
 if(v!==1){
 c.fillStyle=grad(60,0,170,0,['#28355b','#1c2647','#2c3657']);c.fillRect(68,134,99,101)
 cardPrint(v>7?'×':v,118,195,124,100,'#10152a','Arial,sans-serif')
 cardPrint(v>7?'×':v,115,189,122,100,v==0?'#9af6ff':'#fff9ef','Arial,sans-serif')
 }
 c.restore()
 })
 cardFaces.set(key,pic);return pic
}
function cardDraw(card,x,y,w,h,hot=false,hand=false,a=0){
 let v=hand?cost(card):spells[card.id][1],pic=cardFace(card,v)
 c.save();c.translate(round(x+w/2),round(y+h/2));c.rotate(a)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 if(hot){c.shadowColor='#ffea84';c.shadowBlur=18}
 else {c.shadowColor='#080915ae';c.shadowBlur=4;c.shadowOffsetY=4}
 c.drawImage(pic,-w/2,-h/2,w,h)
 if(hand&&v>P.focus&&!hot&&v<8){c.shadowBlur=0;box(5-w/2,6-h/2,w-10,h-12,'#151a3444',10)}
 c.restore()
}

let origin='',selectMode=0,returnStack=[]
function openMenu(k){if(flight)return;returnStack.push(screen);screen=k;page=0;tone(420)}
function closeMenu(){if(screen=='reward'&&P.marketTab>=0){leaveStall();return}if(['reward','end','pick','practiceDone'].includes(screen))return
 if(['caddie','gust'].includes(screen)){screen='';revert();return}
 screen=returnStack.pop()||'';page=0;tipUntil=0
}
function chooseMode(k){returnStack.push(screen);selectMode=k;selectWild=true;activeGuide=0;pickHeroes=[0,1];screen='new'}
function modal(){
 onPaper=false
 try{drawMenu()}finally{onPaper=false}
}
function drawMenu(){
 let m=W/2,n=H/2
 function panel(w,h,title,closable=true){
 let x=m-w/2,y=n-h/2
 rect(0,0,W,H,'#171019a8');scrollPanel(x,y,w,h,title)
 if(closable)ico('close',x+w-67,y+20,closeMenu,'',44)

 return y
 }
 if(screen=='modes'||screen=='golfer'){chooseGolferPanel(panel);return}
 if(screen=='weather'){conditions(panel);return}
 if(screen=='encyclopedia'){showBook(panel);return}
 if(screen=='atlas'){wildAtlas(panel);return}
 if(screen=='practiceDone'){practiceDone(panel);return}
 if(screen=='gust'){
 let y=panel(580,320,'Choose the wind',false)
 txt('The landing shifts 10 yards relative to your shot.',m,y+126,18)
 btn(m-234,y+190,220,65,'Left',()=>{P.fx.gust=-10;screen='';checkpoint()},false,22)
 btn(m+14,y+190,220,65,'Right',()=>{P.fx.gust=10;screen='';checkpoint()},false,22)
 return
 }
 if(screen=='caddie'){
 let y=panel(1130,465,'Caddie',false);itemArt('mage',m-430,y+67,91)
 txt('Choose one card from your hand to put on top of the draw pile.',m,y+120,18)
 let n=P.hand.length
 P.hand.forEach((card,i)=>{let w=min(166,1030/n),x=m-(n*(w+6))/2+i*(w+6),v=y+165,hot=zone(x,v,w,w*1.374,()=>{P.draw.unshift(P.hand.splice(i,1)[0]);screen='';checkpoint()});cardDraw(card,x,v-(hot?7:0),w,w*1.374,hot)})
 if(!n)btn(m-100,y+220,200,60,'Continue',()=>{screen='';checkpoint()})
 return
 }
 if(screen=='pick'){
 let groups=ceil(choices.length/4),y=H-40-groups*81
 frame(m-549,y-54,1098,groups*81+70,false,true)
 txt('Choose a landing',m,y-25,24,gold,'center',1)
 choices.forEach((o,i)=>{
 let v=screenPos(o.final||o.points.at(-1)),x=m+((i%4)-(min(4,choices.length-floor(i/4)*4)-1)/2)*261-125,b=y+floor(i/4)*81
 let hot=btn(x,b,250,69,'',()=>settle(o))
 let hex=runeOutcome(o),color=o.penalty||o.curseHit?'#ff9595':hex?'#f1a1ff':aqua
 txt((i+1)+'   '+category(o)+(hex?'   •   −1 Focus':''),x+125,b+23,hex?16:18,color)
 txt(o.putts?'Automatic finish':(o.penalty?'+1 stroke   •   ':'')+fmt(yards(o.q,pin))+' yd left',x+125,b+47,16)
 if(v.y>0&&v.y<y-55){ring(v.x,v.y,15,15,hot?'#fff':gold,hot?'#874c2e':deep);txt(i+1,v.x,v.y,19,hot?'#fff':gold)}
 })
 return
 }
 if(screen=='menu'){
 let y=panel(584,758,'Arcane Open')
 txt((S.practice?'Practice':courseName())+'   •   '+course[0],m,y+117,19,gold)
 btn(m-232,y+156,464,62,returnStack.at(-1)=='end'?'View results':'Resume',closeMenu,true,23)
 for(let [i,k] of ['How to play','Scorecard','Deck & gear','Local records'].entries())btn(m-232+(i%2)*239,y+239+floor(i/2)*71,225,57,k,()=>openMenu(['help','score','deck','records'][i]))
 btn(m-232,y+387,225,56,'Practice Wildwood',()=>openMenu('atlas'),false,18,'P')
 btn(m+7,y+387,225,56,'Encyclopedia',openBook,false,18,'I')
 if(S.practice){
 btn(m-232,y+462,464,59,practiceExitName(),leavePractice,true,20)
 itemArt(map.emblem,m,y+613,113)
 txt('Your tournament save is unchanged.',m,y+710,17,fog)
 return
 }
 rule(m-220,y+473,440)
 txt('START A NEW RUN',m,y+501,16,gold)
 modes.forEach((a,i)=>btn(m-232+i%2*239,y+534+floor(i/2)*73,225,59,a,()=>chooseMode(i),false,18))
 btn(m-232,y+688,464,45,'Title screen',showTitle,false,17)
 }else if(screen=='new'){
 let y=panel(766,733,modes[selectMode])
 txt(['Three days, nine holes. Stay at or below the daily cut.','A shared UTC seed. Compare scores on this device.','Two players take turns shooting from the same spot.','Pass the device after each hole. Lowest total wins.'][selectMode],m,y+124,19)
 txt(['Finish at even par or better to win the tournament.','Every golfer starts with Pip and the same shuffled deck.','Choose the better ball and share a deck. No cuts.','Separate decks and shops. No cuts.'][selectMode],m,y+157,18,fog)
 btn(m-298,y+203,290,56,'Wildwood',()=>selectWild=true,selectWild,20)
 btn(m+8,y+203,290,56,'Original',()=>selectWild=false,!selectWild,20)
 txt(selectWild?'High pines, violet willows and the rainforest':'King’s Mill, Briar Gate and Queen’s Keep',m,y+294,18,cream)
 txt('CHOOSE A CADDIE',m,y+350,16,gold)
 guides.forEach(([a],i)=>{if(!i||selectMode!=1)btn(m-298+i*152+(selectMode==1?226:0),y+381,140,58,a,()=>activeGuide=i,activeGuide==i)})
 txt(guides[activeGuide][1],m,y+483,19,aqua)
 rule(m-270,y+525,540)
 txt('Starting a new run replaces your current round.',m,y+569,17,fog)
 btn(m-161,y+610,322,69,'Choose golfer',()=>pickGolfer(false),true,24)
 }else if(screen=='help'){
 let y=panel(936,752,'Field Guide')
 ;[
 ['Aim your shot','Aim on a reachable green to shorten your shot. Press R for the pin or F for full carry.','Drag or use ← / → to turn. Scroll to scout, Home to return, M for the map.'],
 ['Build a spell','Click cards or use 1–8. The number under the flame is the Focus cost.','Z undoes a spell. Focus refills each stroke. Exiled spells return next hole.'],
 ['Pick a club','Q / E changes type. Press B to equip a club or pick a ball before your first card.','Space swings. Within 4 yd, take one automatic putt. Elsewhere on the green, take two.'],
 ['Read the ground','Rough costs 20% carry and adds 20% spread. Sand costs 40% and adds 40%.','Water costs a stroke and the ball. An empty bag gets a new Ivory. Out of bounds costs a stroke.'],
 ['Wind and roll','Check the wind arrow for drift. The wind holds for the hole. Allow 0–8 yd of roll.','Hover over hazards for tips. Press I for your Encyclopedia and Space to walk faster.'],
 ['Make the cut','Stay at or below the daily cut. Press P on the course to practice any Wildwood hole.','In town, click a destination or use WASD and press E to interact.']
 ].forEach(([a,b,d],i)=>{
 let v=y+120+i*101;txt(a,m-382,v,21,gold,'left',1);txt(b,m-382,v+30,18,pale,'left',0,500);txt(d,m-382,v+55,18,fog,'left',0,500)
 })
 }else if(screen=='score'){
 let y=panel(950,792,'Arcane Open')
 txt((S.practice?'Practice':modes[S.mode])+'   •   '+courseName()+'   •   Scorecard',m,y+120,20,gold)
 let opp=S.mode==3
 ;['Course','Local rule', 'Par',opp?'P1':'Score',opp?'P2':'Cut'].forEach((a,i)=>txt(a,m+[-394,-153,145,255,365][i],y+174,17,gold,i<2?'left':'center'))
 courses.forEach(([name,,,par],i)=>{
 let u=y+215+40*i
 if(S.hole==i)box(m-425,u-18,850,36,'#d79a4466',6)
 txt(i+1+'    '+name,m-394,u,18,i==S.hole?aqua:pale,'left')
 txt(i===4&&P.guide===1?'Finch blocks water skips':S.wild?wildLayouts[i].rule:holesGuide[i],m-153,u,16,i===S.hole?cream:fog,'left',0,500)
 txt(par,m+145,u,18,fog)
 for(let j=0;j<(opp?2:1);j++){let v=S.players[j].scores[i];txt(v==null?'–':signed(v),m+255+110*j,u,19,v<0?'#83eaca':pale)}
 if(!opp&&i%3==2)txt(S.mode==2?'–':signed(cuts[floor(i/3)]),m+365,u,19,gold)
 })
 rule(m-414,y+572,828)
 txt('Total',m-394,y+613,23,gold,'left',1);S.players.forEach((p,i)=>txt(signed(p.score),m+255+i*110,y+614,25,gold))
 rule(m-414,y+648,828)
 pixelText('MARSHAL PAYOUTS',m,y+677,2,gold)
 payouts.forEach(([label,value],i)=>{
 let x=m+(i-2)*163
 txt(label,x,y+712,15,cream);icon('coin',x-24,y+745,23);txt(value,x+11,y+745,20,gold)
 })
 }else if(screen=='equipment'){
 bagPanel(panel)
 }else if(['deck','upgrade','remove'].includes(screen)){
 let up=screen=='upgrade',remove=screen=='remove',y=panel(1060,802,up?'Upgrade a card':remove?'Remove a card':'Your deck')
 let deck=P.deck.map((a,i)=>({...a,index:i})).filter(a=>!up||canImprove(a))
 let pages=ceil(deck.length/12)
 txt(up?'Choose a card to improve for the rest of the run.':remove?'Select a card to remove from your deck for 35 gold.':P.deck.length+' cards    •    Draw '+P.draw.length+'    •    Hand '+P.hand.length+'    •    Discard '+(P.discard.length+P.spent.length)+'    •    Exile '+P.exile.length+'    •    '+golfers[heroId()][0]+' with '+guides[P.guide][0],m,y+120,18,gold)
 let preview=null
 deck.slice(page*12,page*12+12).forEach((card,i)=>{
 let x=m-460+i%6*156,v=y+155+floor(i/6)*218
 let fn=()=>{
 if(up){screen='reward';returnStack=[];claim(()=>P.deck[card.index].up=true,spells[card.id][0]+' upgraded.')}
 if(remove){screen='reward';returnStack=[];checkout(35,()=>{P.deck.splice(card.index,1);P.sale.trimmed=true},spells[card.id][0]+' removed.')}
 }
 let hot=(up||remove)?zone(x,v,140,193,fn):hit(x,v,140,193)
 if(hot)preview=[up?{...card,up:true}:card,x,v]
 else cardDraw(card,x,v,140,193)
 })
 if(pages>1){if(page)ico('left',m-154,y+601,()=>page--,'',44);if(page<pages-1)ico('right',m+110,y+601,()=>page++,'',44);txt((page+1)+' / '+pages,m,y+623,18)}
 rule(m-425,y+665,850)
 if(up||remove)txt(up?'Hover to preview the upgrade. Click to claim it.':'Click a card to remove it for this run.',m,y+722,18,fog)
 else btn(m-142,y+697,284,60,'View equipment',()=>openMenu('equipment'),true)
 if(preview)cardDraw(preview[0],preview[1]-54,preview[2]-68,248,341,true)
 }else if(screen=='reward'){
 shop()
 }else if(screen=='end'){
 let vs=S.mode==3,d=vs?S.players[0].score-P.score:0
 let y=panel(690,605,S.failed?'Missed the cut':vs?d?'Player '+(d<0?1:2)+' wins!':'A tie!':S.mode==2?'Round complete':'Tournament won!',false)
 txt(course[0]+'   •   '+(P.holed?result(P.strokes-par):'Picked up'),m,y+122,21,gold)
 if(P.bountyResult)txt(P.bountyResult,m,y+155,17,aqua)
 txt(vs?signed(S.players[0].score)+'   /   '+signed(P.score):signed(P.score),m,y+220,62,pale,'center',1)
 txt(vs?'Player 1   /   Player 2':P.scores.length+' holes    •    '+(S.mode==2?'Co-op scramble':'Cut '+signed(cuts[day])),m,y+288,20,fog)
 btn(m-232,y+338,225,60,'Scorecard',()=>openMenu('score'))
 btn(m+7,y+338,225,60,'Local records',()=>openMenu('records'))
 btn(m-232,y+425,464,67,'Play again',()=>chooseMode(S.mode),true,23)
 btn(m-232,y+514,464,55,'Other modes',()=>openMenu('menu'))
 }else if(screen=='records'){
 let y=panel(760,649,'Local records')
 let rows=read('scores',[]).filter(r=>!!r.wild==!!S.wild&&r.mode==S.mode&&(S.mode!=1||r.date==S.date)).sort((a,b)=>b.holes-a.holes||a.score-b.score).slice(0,9)
 txt(modes[S.mode]+'   •   '+courseName()+'   •   '+(S.mode==1?S.date+' UTC':'On this device'),m,y+125,19,gold)
 if(!rows.length)txt('Finish a run to record a score.',m,y+302,21,fog)
 rows.forEach((r,i)=>{let u=y+180+i*48;txt(i+1,m-303,u,19,gold);txt(r.date,m-181,u,19);txt(r.holes+' holes',m-12,u,18,fog);txt(r.failed?'Missed cut':S.mode==3?'Player '+r.player:'Finished',m+141,u,18,fog);txt(signed(r.score),m+298,u,21,gold)})
 }
}

const relicPics=Array.from({length:8},(_,i)=>{
 let key='relicItem'+i
 tiles[key]=[36,round(i%4*443.5)+8,i<4?14:450,427,422]
 return key
})
const canImprove=a=>!a.up&&[17,18,20,21,24,25,26,28,30,31,32,34,37,38,41,42,44].includes(a.id)
let shopMessage='',receiptTime=0
function openStock(){
 P.visit=null;arriveMarket();shopMessage=""
 P.sale={bounties:dealBets(),trimmed:false}
 stockForStop()
}
// Draw stock just once. The Pro Shop and marshal refer to the same three cards.
function stockForStop(){
 const sale=P.sale
 if(!sale)return
 if(!sale.stock){
 const types=[0,1,2].map(kind=>{
  let ids=clubBook.filter(a=>a.kind==kind&&!P.racks[kind].includes(a.id))
  return shuffle(ids)[0].id
 })
 const pickBall=(lo,hi)=>shuffle(ballBook.filter(a=>a.tier>=lo&&a.tier<=hi&&!P.balls.includes(a.id)))[0].id
 sale.stock=[[pickBall(0,0),pickBall(1,1),pickBall(2,3)],types,P.shop.slice(0,3),P.available.slice(0,3)]
 sale.sold=[[],[],[],[]]
 }
}
function soldAt(i,id){return P.sale.sold[i].includes(id)}
function markSold(i,id){if(!soldAt(i,id))P.sale.sold[i].push(id)}
function freeCard(id){
 if(P.boon||!P.sale.stock[3].includes(id)||soldAt(3,id))return
 claim(()=>{P.deck.push({id});markSold(3,id)},spells[id][0]+' joined your deck.')
}
function completeContract(d){
 if(P.contract==null)return
 const id=P.contract,k=contracts[id],won=P.holed&&k[5](d,P.roundStats)
 if(won){P.gold+=k[3]}
 P.bountyResult=k[0]+(won?'   •   +'+k[3]+' gold':'   •   Bounty missed')
 P.contract=null
}
function shopNote(t){shopMessage=t;receiptTime=clock+2.5}
function checkout(price,fn,msg){
 if(P.gold<price){shopNote('You need '+(price-P.gold)+' more gold.');tone(155);return}
 P.gold-=price;fn();shopNote(msg);chord([645,810,965]);checkpoint()
}
function claim(fn,msg){
 if(P.boon)return
 P.boon=true;fn();shopNote(msg);P.marketTab=0;chord([440,660,880]);checkpoint()
}
function itemArt(pic,x,y,size){
 if(['driver','iron','wedge','ball','deck'].includes(pic)){icon(pic,x,y,size*.84);return}
 let im=tile(pic),s=size/max(im.width,im.height)
 let w=round(im.width*s),h=round(im.height*s)
 c.drawImage(pixelTile(pic,w,h),round(x-w/2),round(y-h/2),w,h)
}
let shelf=-1,selection=0,trade=null,shopSince=0
function payMarshal(){
 if(P.paid)return
 P.paid=true;P.gold+=P.gain+(P.gearBonus||0);chord([558,694,831,1116])
}
function shop(){
 if(!P.sale)openStock();stockForStop()
 if(P.marketTab<0){marketWalk();return}
 if(P.marketTab==0)marshal()
 else if(P.marketTab==1){interior();if(shelf>=0)catalog()}
 else tavern()
}
function notice(x,y,defaultText=''){
 let s=clock<receiptTime&&shopMessage
 txt(s||defaultText,x,y,17,s?aqua:fog)
}
function counter(title){
 let m=W/2,x=m-534,y=H/2-377
 scrollPanel(x,y,1068,754,title,527)
 icon('coin',x+897,y+53,33);txt(P.gold,x+971,y+53,23,gold,'right')
 ico('close',x+991,y+30,leaveStall,'Back',45)
 rule(x+35,y+100,998)
 return {x,m,y}
}
function marshal(){
 const {x,m,y}=counter('Course marshal'),dt=clock-shopSince
 let f=min(5,floor(max(0,dt)*3.4))
 let pic=dt<1.9?'marshal'+f:marshalPose(dt-1.9)
 itemArt(pic,x+190,y+295,247)
 if(dt>.95&&dt<1.94)for(let k=0;k<6;k++){
 let t=clamp((dt-.95-k*.045)/.63,0,1)
 if(t>0&&t<1)icon('coin',x+232+665*t,y+302-249*t-112*sin(PI*t),29)
 }
 txt(course[0],x+190,y+479,24,gold,'center',1)
 txt((P.holed?result(P.strokes-par):'Picked up')+'   •   '+P.strokes+' strokes',x+190,y+513,18,fog)
 icon('coin',x+105,y+561,36)
 txt('+'+P.gain+' gold paid',x+213,y+560,21,cream)
 if(P.gearBonus)txt('Equipment bonus   +'+P.gearBonus+' gold',x+190,y+591,15,aqua)
 let mid=x+693
 if(!P.boon){
 let ids=P.sale.stock[3],left=ids.filter(id=>!soldAt(3,id))
 txt(left.length?'Choose a card':'Choose a reward',mid,y+148,26,gold,'center',1)
 txt(left.length?'Take one of this stop’s three cards for free.':'All three cards are gone. Take gold or an upgrade.',mid,y+186,17,fog)
 ids.forEach((id,i)=>{
 let u=mid-218+i*218,used=soldAt(3,id)
 let hot=!used&&zone(u-103,y+227,206,290,()=>freeCard(id))
 let w=hot?217:199
 c.save();if(used)c.globalAlpha=.38
 cardDraw({id},u-w/2,y+506-w*1.374,w,w*1.374,hot)
 c.restore()
 if(used){box(u-70,y+352,140,39,'#ffedbbee',6);txt('Sold',u,y+371,18,gold)}
 })
 if(P.deck.some(canImprove))btn(mid-249,y+535,236,58,'Upgrade a card',()=>openMenu('upgrade'),false,20)
 btn(mid+13,y+535,236,58,'Take 30 gold',()=>claim(()=>P.gold+=30,'30 gold added.'),false,20)
 }else{
 pixelText('REWARD CLAIMED',mid,y+200,3,gold)
 rule(mid-220,y+257,440)
 txt('“Good. Keep those boots dry.”',mid,y+323,26,pale,'center',1)
 btn(mid-148,y+391,296,66,'Visit the Pro Shop',()=>{leaveStall();goStand(stands[1])},true,21)
 }
 notice(m,y+627,P.bountyResult||'Your score sets the gold payout. The card, upgrade or extra gold is your choice.')
 rule(x+29,y+651,1010)
 btn(x+37,y+673,183,50,'View deck',()=>openMenu('deck'),false,17)
 if(P.deck.length>7&&!P.sale.trimmed)btn(x+235,y+673,273,50,'Remove a card   •   35 gold',()=>P.gold<35?shopNote('You need 35 gold.'):openMenu('remove'),false,16)
 btn(x+755,y+670,277,54,'Back to the glade',leaveStall,true,19)
}
const patrons=[['Old Bram','green'],['Rory Redbeard','red'],['Hugh the Bold','blue']]
let cheerStart=-20
function marshalPose(time){
 let slow=floor(time/.85)%10
 let moods=[[4,4,5,5,6,6,7,0,0,3],[0,1,1,2,2,3,3,3,0,7],[7,4,4,5,6,0,0,1,2,3]]
 return 'umpire'+moods[(S.hole+(P.strokes>par?1:0))%3][slow]
}
function tavernScene(x,y,w){
 // The keeper pours, notices the singing, and eventually loses his patience.
 let t=(clock+S.hole*5)%28,cheer=clock-cheerStart,won=cheer>=0&&cheer<6.6
 let chorus=t>10&&t<21,scold=t>=15
 let key=won?'scold'+[0,1,2,3,5,6,7,7,11][min(8,floor(cheer/.69))]:
   scold?'scold'+[1,2,3,4,5,6,6,7,8,9,10,11,11][floor(t-15)]:
   'pour'+[0,1,2,3,4,5,6,7,8,8,9,10,11,11,0][floor(t)]
 c.save();c.translate(round(x),round(y));c.scale(w/360,w/360)
 oval(0,106,165,26,'#0f0a2159')
 c.drawImage(pixelTile(key,359,238),-180,-143,360,238)
 if(won||chorus){
  let f=won?min(7,floor(cheer/.76)):floor((t-10)/1.25)%8
  let group='chorus'+f
  c.drawImage(pixelTile(group,207,133),-104,12,207,133)
 }else for(let i=0;i<3;i++){
  let d=(t+2.9*i)%10
  let f=[0,0,1,2,2,3,4,5,5,0][floor(d)]
  let name=t<10?'tipple'+(i*6+f):'party'+(i*4+floor(d/1.33)%4)
  let sx=i*81-81,sy=146-(i==1?0:12)
  oval(sx,sy-3,38,8,'#100b1c5e')
  pix(name,sx,sy,t<10?93:75,95,1)
 }
 c.restore()
}
function clerkPose(){
 let t=(max(0,clock-shopSince)+S.hole%2*8.5)%18
 if(t<8.5)return 'clerk'+[0,0,1,2,3,4,5,6,7,7][floor(t/.85)]
 return 'snack'+[0,1,2,3,4,4,5,6,7,7][min(9,floor((t-8.5)/.95))]
}
function drawClerk(){
 // A cloth hanging covers the old portrait behind the animated counter.
 rect(523,212,305,227,'#21151e');rect(531,218,289,214,'#835037')
 rect(538,222,275,204,'#223826');rect(546,225,259,196,'#bf8b36')
 rect(550,225,251,196,'#2a3d28')
 for(let i=0;i<4;i++)dia(568+(i%2)*216,248+floor(i/2)*93,7,'#c98c3c')
 rect(367,411,610,127,'#281722')
 // Floorboards behind the lip of the counter on the snack sequence.
 if(clerkPose().startsWith('snack')){
 c.drawImage(assets[23],982,360,151,69,819,361,151,69)
 c.drawImage(assets[23],982,360,132,69,375,361,132,69)
 }
 let name=clerkPose(),key=tile(name)
 let tall=name.startsWith('clerk')?506:499
 c.drawImage(key,345,552-tall,662,tall)
}
function tavern(){
 let {x,m,y}=counter('Bounty board'),ids=P.sale.bounties
 tavernScene(x+215,y+327,355)
 txt('The Roaming Tap',x+215,y+551,26,gold,'center',1)
 txt('One wager on the next hole.',x+215,y+587,17,fog)
 ids.forEach((id,i)=>{
 let [name,note,price,payout,quip]=contracts[id],u=x+407,v=y+131+164*i,active=id==P.contract
 tray(u,v,628,148,false,active)
 let pic=tile('tipple'+[6,0,12][i])
 c.save();c.beginPath();c.arc(u+45,v+43,27,0,TAU);c.fillStyle='#da9c47';c.fill()
 c.beginPath();c.arc(u+45,v+43,25,0,TAU);c.clip()
 c.imageSmoothingEnabled=true;c.drawImage(pic,68,28,164,164,u+18,v+17,54,54)
 c.restore()
 txt(patrons[i][0],u+87,v+27,19,gold,'left',1)
 txt('“'+quip+'”',u+87,v+56,16,cream,'left',0,500)
 txt(name+'   •   Pays '+payout+' gold',u+25,v+94,17,aqua,'left')
 txt(note,u+25,v+122,16,fog,'left',0,500)
 if(P.contract!=null)txt(active?'Bet on!':'Closed',u+518,v+46,19,active?gold:fog)
 else btn(u+429,v+20,178,50,'Stake '+price+' gold',()=>acceptWager(id,i),P.gold>=price,16)
 })
 notice(m,y+639,P.contract!=null?'Win the bet to collect the payout at the end of the next hole.':'Your stake is paid now. The payout includes your stake.')
 rule(x+33,y+663,1000)
 btn(m-146,y+678,292,51,'Back to the glade',leaveStall,true,19)
}
// The counter is the only point of sale. All four stock lists stay visible
// while the selection changes. The stock IDs remain attached to this stop.
const departments=['Balls','Clubs','Relics','Cards']
function openShelf(i,j=0){
 shelf=i;selection=j;trade=null;shopMessage='';tone(565)
}
function talkToKeeper(){
 if(screen!='reward'||P.marketTab!==1||shelf>=0)return
 let first=0,k=0
 for(let d=0;d<4;d++){
  let j=shelfItems(d).findIndex(a=>!owned(a,d))
  if(j>=0){first=d;k=j;break}
 }
 openShelf(first,k)
}
function keeperKey(k){
 if(k=='escape')return false
 const select=['e','enter',' '].includes(k)
 if(shelf<0){if(select)talkToKeeper();return select}
 if(trade){
  if(['1','2','3'].includes(k))buyStock(trade,Number(k)-1)
  return true
 }
 if(k=='b'){bagOpen();return true}
 if(k=='enter'){buyStock(shelfItems()[selection]);return true}
 if(select)return true
 if(!k.startsWith('arrow'))return false
 let d=shelf,j=selection
 if(k=='arrowleft'||k=='arrowright'){
  do{d=(d+(k=='arrowleft'?3:1))%4}while(!shelfItems(d).length)
  j=min(j,shelfItems(d).length-1)
 }else{
  let n=shelfItems(d).length
  j=(j+(k=='arrowup'?-1:1)+n)%n
 }
 openShelf(d,j);return true
}
function interior(){
 let m=W/2,n=H/2,ratio=min((H-14)/1024,(W-20)/1536)
 let tx=u=>m+(u-768)*ratio,ty=v=>n+(v-512)*ratio
 rect(0,0,W,H,'#08070c')
 let hot=shelf<0&&zone(tx(365),ty(235),615*ratio,320*ratio,talkToKeeper)
 c.save();c.translate(tx(0),ty(0));c.scale(ratio,ratio)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(assets[23],0,0,1536,1024);drawClerk()
 for(let [x,y,r] of [[152,260,105],[1227,317,111],[1367,512,157],[1366,543,103]]){
 glow(x,y,r+sin(clock*5+x)*7+sin(clock*9+y)*4,'#ff961b42')
 }
 for(let i=0;i<12;i++){
 let t=(clock*.56+i*.71)%1
 c.globalAlpha=.93*(1-t);dot(1364+sin(5*i+4*t)*35,536-76*t,i%3?'#ff9140':'#ffe778',i%2?3:4)
 }
 c.globalAlpha=1
 if(hot)glow(685,354,179,'#ffcf6030')
 c.restore()
 if(shelf>=0){rect(0,0,W,H,'#0b0916b9');return}
 frame(24,21,163,56);icon('coin',60,48,33);txt(P.gold,123,48,24,gold)
 btn(W-212,21,185,56,'Leave shop',leaveStall,false,19)
 let x=tx(677),y=ty(537)
 // Place the nameplate on the counter apron, clear of the keeper and rug.
 let bob=round(2*sin(clock*2.8))
 poly([x-12,y-34+bob,x,y-46+bob,x+12,y-34+bob],'#281828')
 poly([x-9,y-34+bob,x,y-43+bob,x+9,y-34+bob],'#ffda7a')
 let lit=zone(x-156,y-30,312,60,talkToKeeper)||hot
 frame(x-153,y-27,306,54,lit)
 box(x-136,y-16,34,32,lit?'#fff6ba':'#ffd471',5)
 pixelText('E',x-119,y,2,ink)
 txt('Talk to the keeper',x+19,y,20,lit?gold:pale,'center',1)
}
function shelfItems(d=shelf){
 stockForStop()
 return P.sale.stock[d].slice(0,3).map(id=>{
 if(d===0)return ballBook[id]
 if(d===1)return clubBook[id]
 if(d===2)return {id,pic:relicPics[id],name:gear[id][0],note:gear[id][1],price:75+id*4,tier:2}
 return {id,name:spells[id][0],note:upgradeText({id}).join(' '),price:28+spells[id][1]*12,tier:0}
 })
}
function owned(item,d=shelf){return soldAt(d,item.id)||(d===1?P.racks[item.kind].includes(item.id):d===2?has(item.id):false)}
function holder(a){return !shelf?P.balls:shelf==1?P.racks[a.kind]:P.items}
function buyStock(a,index=-1){
 if(!a||!P.sale.stock[shelf]?.includes(a.id)||owned(a))return
 a=shelfItems().find(v=>v.id===a.id)
 if(P.gold<a.price){shopNote('You need '+(a.price-P.gold)+' more gold.');return}
 let slots=holder(a)
 if(shelf<2&&slots.length>=3&&index<0){trade=a;return}
 if(index>=slots.length)return
 checkout(a.price,()=>{
 markSold(shelf,a.id)
 if(shelf==3)P.deck.push({id:a.id})
 else if(index>=0)slots[index]=a.id
 else slots.push(a.id)
 if(!shelf)P.slot=index<0?P.balls.length-1:index
 if(shelf==1)P.selected[a.kind]=a.id
 trade=null
 },a.name+[' packed for the next tee.',' equipped.',' acquired.',' joined your deck.'][shelf])
}
function keeperPortrait(x,y){
 ring(x,y,34,34,'#bc8340','#190e1c',3)
 c.save();c.beginPath();c.arc(x,y,31,0,TAU);c.clip()
 c.imageSmoothingEnabled=true
 c.drawImage(tile(clerkPose()),119,43,209,209,x-32,y-32,64,64)
 c.restore()
}
function keeperItem(a,d,j,x,y){
 let selected=d===shelf&&selection===j,sold=owned(a,d)
 let hot=zone(x,y,208,161,()=>openShelf(d,j))
 let cx=x+104
 tray(x,y,208,161,hot,selected)
 if(selected)activeMark(x+191,y+18)
 c.save()
 if(sold)c.globalAlpha=.49
 let col=d===3?aqua:d===2?'#f0bcff':rColor[a.tier]
 glow(cx,y+49,76,col+(hot||selected?'48':'23'))
 if(d===3){
  let w=hot?63:59
  cardDraw({id:a.id},cx-w/2,y+51-w*.687,w,w*1.374,false)
 }else itemArt(a.pic,cx,y+51,hot?83:75)
 txt(a.name,cx,y+105,a.name.length>15?16:18,selected?gold:pale,'center',1)
 c.restore()
 if(sold)txt('Sold out',cx,y+137,16,fog)
 else{
 let note=d===1?clubs[a.kind]:d===0?rarities[a.tier]:d===3?spells[a.id][1]+' Focus':'Relic'
 txt(note,x+15,y+137,15,col,'left')
 icon('coin',x+136,y+137,20)
 txt(a.price,x+188,y+137,17,P.gold>=a.price?gold:'#e2b8a7','right')
 }
}
function keeperDetail(x,y,a){
 let cx=x+163,cards=shelf===3
 paperTray(x,y,326,540,false,false)
 if(!a)return
 const title=cards?spells[a.id][1]+' Focus':shelf==2?'Tournament relic':rarities[a.tier]+(shelf?'   •   '+clubs[a.kind]:' ball')
 let col=cards?aqua:shelf===2?'#efbfff':rColor[a.tier]
 txt(title,cx,y+33,17,col)
 rule(x+20,y+60,286)
 glow(cx,y+171,145,col+'40')
 if(cards)cardDraw({id:a.id},cx-80,y+70,160,220,false)
 else itemArt(a.pic,cx,y+178,176)
 txt(a.name,cx,y+315,a.name.length>15?22:25,pale,'center',1)
 if(shelf===1){
  txt(a.carry+' yd carry   •   ±'+fmt(a.carry*a.spread/100)+' yd',cx,y+353,17,gold)
  txt(clubTrait(a)||'Standard flight',cx,y+380,16,fog)
 }else{
  let words=a.note.split(' '),str='',lines=[]
  c.font='600 17px "Trebuchet MS",Arial,sans-serif'
  for(let s of words){
   if(str&&c.measureText(str+' '+s).width>285){lines.push(str);str=s}
   else str+=(str?' ':'')+s
  }
  lines.push(str)
  lines.forEach((line,i)=>txt(line,cx,y+365+(i-(lines.length-1)/2)*22,17,cream,'center',0,600))
 }
 let full=shelf<2&&holder(a).length>=3,sold=owned(a)
 let note=shelf<2?holder(a).length+' / 3 '+(shelf==1?clubs[a.kind].toLowerCase()+'s':'balls')+' in bag':cards?(!P.boon&&!sold?'Free pick at the marshal':'Adds one card to your deck'):'Equips automatically'
 txt(note,cx,y+422,16,cards&&!P.boon&&!sold?aqua:fog)
 if(sold){rule(x+22,y+448,282);txt('Sold out',cx,y+483,23,aqua,'center',1)}
 else btn(cx-137,y+453,274,61,(full?'Replace':'Buy')+'   •   '+a.price+' gold',()=>buyStock(a),P.gold>=a.price,20)
}
function catalog(){
 const m=W/2,x=m-631,y=H/2-397
 scrollPanel(x,y,1262,794,'Pro Shop',446)
 keeperPortrait(x+70,y+55)
 txt('Keeper’s stock',x+122,y+40,24,pale,'left',1)
 txt('Hole '+(S.hole+1)+'   •   '+course[0],x+123,y+73,17,gold,'left')

 icon('coin',x+1059,y+53,35);txt(P.gold,x+1150,y+54,25,gold,'right')
 ico('close',x+1189,y+30,leaveStall,'Back to the keeper',45)
 rule(x+28,y+103,1206)
 departments.forEach((name,d)=>{
 let u=x+30+d*218,items=shelfItems(d)
 pixelText(name,u+104,y+137,2,d===shelf?gold:cream)
 items.forEach((v,j)=>keeperItem(v,d,j,u,y+165+169*j))
 if(!items.length)txt('All relics owned',u+104,y+245,17,fog)
 })
 keeperDetail(x+905,y+122,shelfItems()[selection])
 rule(x+26,y+688,1210)
 btn(x+32,y+710,178,56,'Golf bag',bagOpen,false,19)
 notice(m-50,y+738,'Select an item to inspect it. Use the arrow keys to browse or Enter to buy.')
 btn(x+958,y+710,272,56,'Back to the keeper',leaveStall,false,19)
 if(trade)swapPanel(m,y)
}
function swapPanel(m,y){
 buttons=[];rect(0,0,W,H,'#090c20db')
 let q=trade,slots=holder(q)
 scrollPanel(m-406,y+179,812,405,'Trade equipment')
 txt('Replace a '+(shelf?'club':'ball')+'?',m,y+264,21,cream,'center',1)
 txt('Choose one to give up for '+q.name+' and pay '+q.price+' gold.',m,y+296,17,fog)
 slots.forEach((id,i)=>{
 let u=m-240+240*i,it=(shelf?clubBook:ballBook)[id]
 btn(u-109,y+321,218,141,'',()=>buyStock(q,i),false)
 itemArt(it.pic,u,y+376,87);txt(it.name,u,y+431,18,pale,'center',1)
 })
 btn(m-122,y+492,244,54,'Keep my gear',()=>trade=null,false,18)
 }


// A distance field gives fairways and bridges priority. Forecasting spore clouds
// and the walking animation consult the same path, including the stance at the ball.
let nav=null,navKey='',speedUp=false
const cell=6,cols=91,nodes=cols*154,tileN=(x,y)=>clamp(round((x-230)/cell),0,cols-1)+cols*clamp(round(y/cell),0,153)
function foot(i){return {x:230+i%cols*cell,y:floor(i/cols)*cell}}
// Rasterize the trunk, stone or wall at each sprite's feet. Keep a little
// clearance for the golfer, and allow a ball to rest closer than a walk node.
function walkObstacles(){
 let shapes=[]
 for(let [i,a] of trees.entries())if(!P.broken.includes(i))for(let b of a.segments||[a])shapes.push({x:b.x,y:b.y,r:b.r+4})
 for(let e of features){
 let r={cave:32,burrow:12,spring:20,golem:16}[e.type]
 if(!r)continue
 if(e.type=='golem'){
 shapes.push({x:e.x,y:e.y-8,r:17})
 }else shapes.push({x:e.x,y:e.y-(e.type=='cave'?14:0),r})
 }
 for(let [pic,x,s,w] of map.props){
 if(['fire','banner'].includes(pic))continue
 let n=ceil(w/15)
 for(let k=0;k<n;k++)shapes.push({x:500+x+w*.64*((k+.5)/n-.5),y:tee.y-s-w*.12,r:max(5,w*.185)})
 }
 return shapes.concat(routeDecor)
}
function markWalkMask(objects){
 let blocked=new Uint8Array(nodes)
 for(let ob of objects){
 let a=max(0,floor((ob.x-230-ob.r)/cell)),b=min(cols-1,ceil((ob.x-230+ob.r)/cell))
 for(let y=max(0,floor((ob.y-ob.r)/cell));y<=min(153,ceil((ob.y+ob.r)/cell));y++){
 for(let x=a;x<=b;x++){
 if((230+cell*x-ob.x)**2+(cell*y-ob.y)**2<=ob.r**2)blocked[x+cols*y]=1
 }}
 }
 return blocked
}
function wetGround(x,y){
 let n=ground(x,y)
 return n==5||n==6
}
function dryFoot(v,avoid){
 return !wetGround(v.x,v.y)&&!avoid.some(ob=>(v.x-ob.x)**2+(v.y-ob.y)**2<ob.r**2)
}
// Stand next to the ball, switching sides if a rock or bank blocks the stance.
function stancePoint(q,dir,avoid=walkObstacles()){
 let h=dir==3?1:-1,v=dir==0?1.4:dir==2?-1.8:.35
 for(let sign of [h,-h]){
  let p={x:q.x+sign*6,y:q.y+v}
  if(dryFoot(p,avoid))return p
 }
 for(let r of [6.5,9,12])for(let a of [1,-1,2,-2,3,-3,0,4]){
  let p={x:q.x+h*r*cos(a*PI/4),y:q.y+r*sin(a*PI/4)}
  if(dryFoot(p,avoid))return p
 }
 return q
}
function walkSeconds(path){return clamp(.28+path.length/87,.68,5.9)}
function trail(origin){
 const key=[S.hole,S.wild,P.broken,origin.x,origin.y].join('|')
 if(navKey==key)return nav
 const parent=new Int32Array(nodes).fill(-2),hazard=new Int16Array(nodes).fill(-1)
 const pathCost=new Float32Array(nodes),d=new Float64Array(nodes).fill(Infinity)
 const visited=new Uint8Array(nodes),queue=[],where=new Int32Array(nodes).fill(-1)
 const caps=features.filter(e=>e.type=='spore')
 const avoid=walkObstacles(),blocked=markWalkMask(avoid)
 let first=tileN(origin.x,origin.y),nearest=Infinity
 for(let i=0;i<nodes;i++){
 let p=foot(i),n=ground(p.x,p.y)
 if(p.x<232||p.x>768||p.y<64||p.y>tee.y+63||n==5||n==6)continue
 if(blocked[i])continue
 let cost=[1.85,1,1,1,1.17,0,0,1.9,2.1,2.1,.85][n]
 if(S.wild&&wildRoad&&n==0&&wildRoad[p.y*TW+p.x-200]<1.8)cost=.82
 if(n!=10&&(wetGround(p.x+3,p.y)||wetGround(p.x-3,p.y)||wetGround(p.x,p.y+3)||wetGround(p.x,p.y-3)))cost*=3.5
 if(blocked[i+1]||blocked[i-1]||blocked[i-cols]||blocked[i+cols])cost*=1.25
 pathCost[i]=cost
 let m=(origin.x-p.x)**2+(origin.y-p.y)**2
 if(m<nearest){nearest=m;first=i}
 }
 function swapAt(a,b){
 let q=queue[a];queue[a]=queue[b];queue[b]=q;where[q]=b;where[queue[a]]=a
 }
 function push(i){
 let a=where[i]
 if(a<0){where[i]=a=queue.length;queue.push(i)}
 while(a>0){let b=(a-1)>>1;if(d[queue[b]]<=d[i])break;swapAt(a,b);a=b}
 }
 function pop(){
 let i=queue[0],last=queue.pop()
 where[i]=-1
 if(!queue.length)return i
 queue[0]=last;where[last]=0
 let a=0
 while(true){
 let b=a*2+1
 if(b>=queue.length)break
 if(b+1<queue.length&&d[queue[b+1]]<d[queue[b]])b++
 if(d[queue[b]]>=d[queue[a]])break
 swapAt(a,b);a=b
 }
 return i
 }
 parent[first]=-1;d[first]=0;push(first)
 const dirs=[-cols,cols,-1,1,-cols+1,-cols-1,cols+1,cols-1]
 while(queue.length){
 let i=pop();visited[i]=1
 for(let step of dirs){
 let j=i+step
 if(!pathCost[j]||visited[j]||abs(j%cols-i%cols)>1)continue
 let diagonal=abs(step)!=1&&abs(step)!=cols
 if(diagonal){
 let side=j%cols-i%cols
 if(!pathCost[i+side]||!pathCost[j-side])continue
 }
 let midX=230+((j%cols)+(i%cols))*cell*.5,midY=(floor(i/cols)+floor(j/cols))*cell*.5
 if(wetGround(midX,midY))continue
 let alt=d[i]+(pathCost[i]+pathCost[j])*(diagonal?.70710678:.5)
 if(alt>=d[j])continue
 d[j]=alt;parent[j]=i;push(j)
 hazard[j]=hazard[i]
 if(hazard[j]<0)for(let e of caps)if(dist(foot(j),e)<=e.r+5){hazard[j]=e.i;break}
 }
 }
 navKey=key;return nav={parent,hazard,first,avoid}
}
function walkNode(t,q){
 let at=tileN(q.x,q.y)
 if(t.parent[at]>=-1)return at
 let best=t.first,d=1e9
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
 let k=at+i+j*cols
 if(t.parent[k]>=-1){let v=dist(q,foot(k));if(v<d){best=k;d=v}}
 }
 return best
}
// Intersect the smoothed walking route, including each short step between
// samples. A long frame or a sped-up walk must not skip the 7-yard circle.
function sporeEntry(path,p,q){
 let entry=null
 for(let cap of features){
  if(cap.type!='spore')continue
  let route=path.route,outside=dist(p,cap)>cap.r
  for(let i=1;i<route.length;i++){
   let a=route[i-1],b=route[i],len=b.d-a.d,x=cap.x-a.x,y=cap.y-a.y
   if(!outside){outside=dist(b,cap)>cap.r;continue}
   let u=(x*(b.x-a.x)+y*(b.y-a.y))/len
   let det=cap.r**2-(x*x+y*y-u*u)
   if(det< -1e-8)continue
   let delta=sqrt(max(0,det))
   if(u+delta<0||u-delta>len)continue
   let d=a.d+max(0,u-delta)
   if(!entry||d<entry.d)entry={cap,d}
   break
  }
  // The final reach to the ball counts even when standing on the far side.
  if(!entry&&dist(q,cap)<=cap.r&&dist(p,cap)>cap.r)entry={cap,d:path.length}
 }
 return entry
}
function sporeRisk(p,q){
 if(!features.some(f=>f.type=='spore')||dist(p,q)<.2)return null
 let t=trail(p),k=walkNode(t,q)
 // Reconstruct only routes that can approach a cap. The field is padded
 // for corner rounding and the first and last stance adjustments.
 if(t.hazard[k]<0&&!features.some(f=>f.type=='spore'&&(dist(q,f)<=30||dist(p,f)<=30)))return null
 return sporeEntry(planWalk(p,q),p,q)?.cap
}
function planWalk(p,q){
 let t=trail(p),j=walkNode(t,q),points=[]
 while(j!=t.first&&j>=0){points.push(foot(j));j=t.parent[j]}
 points.push(foot(t.first));points.reverse()
 // Keep the final step on the near side of a stone or tree if the shot struck it.
 const safe=v=>dryFoot(v,t.avoid)
 // Join the first and last few yards to the planted pose without cutting a corner.
 function joinPose(atStart,pose){
  if(!safe(pose))return
  for(let k=min(points.length-2,2);k>=0;k--){
   let a=points[atStart?k:points.length-1-k],d=dist(pose,a)
   if(d>16)continue
   let ok=true
   for(let i=1;i<d;i++){
    if(!safe({x:a.x+(pose.x-a.x)*i/d,y:a.y+(pose.y-a.y)*i/d})){ok=false;break}
   }
   if(!ok)continue
   let join=[pose]
   if(d>9)join.push({x:(pose.x+a.x)*.5,y:(pose.y+a.y)*.5})
   if(atStart)points.splice(0,k,...join)
   else points.splice(points.length-k,k,...join.reverse())
   return
  }
 }
 let from=stancePoint(p,face(P.aim.x-p.x,P.aim.y-p.y),t.avoid)
 let to=lie(q)=='Green'?q:stancePoint(q,face(pin.x-q.x,pin.y-q.y),t.avoid)
 joinPose(true,from);joinPose(false,to)
 let route=[],length=0
 function add(v){
 if(route.length){let d=dist(route.at(-1),v);if(d<.16)return;length+=d}
 route.push({x:v.x,y:v.y,d:length})
 }
 // Round only safe corners. Keep the original waypoint along water edges.
 for(let i=0;i<points.length;i++){
 let v=points[i],prev=points[i-1],next=points[i+1]
 if(!prev||!next){add(v);continue}
 let a={x:v.x*.78+prev.x*.22,y:v.y*.78+prev.y*.22},b={x:v.x*.78+next.x*.22,y:v.y*.78+next.y*.22}
 if(safe(a)&&safe(b)&&safe({x:(a.x+b.x)/2,y:(a.y+b.y)/2})){add(a);add(b)}
 else add(v)
 }
 return {route,length}
}
function along(plan,d){
 let pts=plan.route
 for(let i=1;i<pts.length;i++)if(d<=pts[i].d||i==pts.length-1){
 let a=pts[i-1],b=pts[i],k=clamp((d-a.d)/(b.d-a.d),0,1)
 return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}
 }
 return pts[0]
}
function walkPosition(){
 let j=journey,p=clamp(j.t/j.len,0,1),d=(p-.32*sin(TAU*p)/TAU)*j.path.length,here=along(j.path,d),a=along(j.path,max(0,d-6)),b=along(j.path,d+12)
 return {...here,d,dir:face(b.x-a.x,b.y-a.y),step:d/9}
}
function startScene(mode,len,props){
 journey={mode,len,t:0,...props};tipUntil=0;buttons=[]
}
function beginResult(o){
 let e=o.event
 if(e&&assets.length){
  startScene(e.type,({golem:3.58,burrow:1.55,spring:.74})[e.type],{e,o})
  trackPoint(e,e.type=='golem'?3.85:2.5)
  tone(e.type=='golem'?187:317,.24,0,'triangle',.09,113)
 }else approach(o)
}
function approach(o){
 let p=P.ball,q=o.q
 if(P.witchPending){P.hexShot=true;P.witchPending=false}
 if(!o.penalty&&dist(p,q)>.2){
  let path=planWalk(p,q),entry=sporeEntry(path,p,q)
  if(assets.length){
   startScene('walk',walkSeconds(path),{o,path,cap:entry?.cap,trigger:entry?.d,puff:-1})
   return
  }
  P.spores=!!entry
 }
 commitStroke(o)
}
const releaseTime=2.21
function thrownBall(j){
 let a=j.e,b=j.o.final,sign=b.x<a.x?-1:1
 let t=clamp((j.t-releaseTime)/1.13,0,1),x=a.x+sign*32,y=a.y-48
 return {x:x+(b.x-x)*t,y:y+(b.y-y)*t-46*4*t*(1-t)}
}
function advanceScene(dt){
 if(!journey)return
 let j=journey,old=j.t
 j.t+=dt*(speedUp?4:1)
 if(j.mode=='hollow'){
 if(old<1.28&&j.t>=1.28)chord([415,330,247,165])
 for(let i=0;i<5;i++){
 let t=1.44+.186*i
 if(old<t&&j.t>=t)tone(493.88*2**(-i/6),.22,0,'triangle',.06,178)
 }
 if(j.t>4.05)updateView()
 }else if(j.mode=='witch'){
 if(old<1.34&&j.t>=1.34)chord([480,342,228])
 }else if(j.mode=='walk'){
 let at=walkPosition()
 trackPoint(at,clamp(sx,2.6,4.4))
 if(j.cap&&j.puff<0&&at.d+1e-7>=j.trigger){
 discover('spore');j.puff=j.t;tone(175,.41,0,'sine',.05,580)
 }
 if(j.puff>=0&&j.t-j.puff<1.1)trackPoint(at,4.7)
 if(floor(old*4)!=floor(j.t*4)&&j.t<j.len)tone(98,.055,0,'triangle',.035,46)
 }else if(j.mode=='golem'){
 if(old<.71&&j.t>=.71)tone(116,.41,0,'triangle',.15,48)
 if(old<releaseTime&&j.t>=releaseTime)tone(214,.41,0,'triangle',.14,884)
 if(j.t>=releaseTime)trackPoint(thrownBall(j),3.25)
 }else if(j.mode=='burrow'){
 if(old<.64&&j.t>=.64)tone(350,.16,0,'triangle',.1,820)
 if(old<1.02&&j.t>=1.02)tone(630,.15,0,'triangle',.09,185)
 }
 if(j.t<j.len||j.mode=='walk'&&j.puff>=0&&j.t<j.puff+1.27)return
 journey=null;speedUp=false
 if(j.mode=='hollow'){openTee();return}
 if(j.mode=='witch'){P.awake=true;P.witchPending=true;launchShot();return}
 if(j.mode=='walk'){P.spores=!!j.cap;commitStroke(j.o);return}
 approach(j.o)
}
function trackPoint(p,zoom){camGoal={x:p.x,y:p.y+42/zoom,z:zoom}}
function eventPoint(){
 let j=journey
 if(!j)return P.ball
 if(j.mode=='hollow'||j.mode=='witch')return P.ball
 if(j.mode=='walk')return j.o.q
 if(j.mode=='golem')return j.t>=releaseTime?thrownBall(j):null
 if(j.mode=='burrow'&&j.t>.82&&j.t<1.02)return null
 let t=clamp((j.t-(j.mode=='burrow'?1.02:0))/.5,0,1)
 let a=j.o.initial,b=j.o.final
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
}
function sceneCaption(){
 let j=journey;if(!j||j.mode=='hollow')return ''
 if(j.mode=='walk')return j.puff>=0?'Poisoned!   −30% carry   •   +30% spread next shot':''
 if(j.mode=='witch')return 'The witch wakes!   +1 Focus per card next shot'
 if(j.mode=='golem')return j.t<1.42?'The golem wakes up…':'Free throw!   '+round(dist(j.o.initial,j.o.final))+' yd forward'
 return ({burrow:'Gopher!   '+round(dist(j.o.initial,j.o.final))+' yd back',spring:'Geyser!   '+round(dist(j.o.initial,j.o.final))+' yd deflection'})[j.mode]
}
function springFrame(t){
 let p=t%15
 if(p<10.5)return 0
 if(p<12)return 1+min(3,floor((p-10.5)*2.7))
 if(p<12.54)return 5+floor((p-12)*5.5)
 if(p<14.32)return 8+floor(p*8)%2
 return min(14,10+floor((p-14.32)*7.3))
}
function sliceSets(){
 const gx=[228,589,946,1305],gy=[285,586,951]
 for(let j=0;j<12;j++){
 let i=j%4,r=floor(j/4),w=j==8?375:342
 tiles['gopher'+j]=[11,gx[i]-floor(w/2)+(j==8?16:0),gy[r]-(r==2?322:279),w,r==2?322:279]
 }
 const xx=[182,471,757,1046,1341]
 for(let j=0;j<15;j++){
 let i=j%5,r=floor(j/5),bottom=[297,645,967][r],height=[295,345,315][r]
 tiles['burst'+j]=[12,xx[i]-143,bottom-height,286,height]
 tiles['witch'+j]=[13,round(i*289.6)+2,r*362+1,285,358]
 }
}
sliceSets()
function foldGolem(t){return clamp(floor((releaseTime+.83-t)*20),0,7)}
function drawFeature(e){
 let j=journey,active=j?.e?.i==e.i,t=active?j.t:0,x=e.x,y=e.y
 if(e.type=='rune'){drawCurse(e)
 }else if(e.type=='springwell'){quartzWell(e)
 }else if(e.type=='spore'){
 let age=j?.mode=='walk'&&j.cap===e&&j.puff>=0?j.t-j.puff:-1
 if(age>=0&&age<1.34){
  let f=min(7,floor(age*7.3))
  c.save();c.globalAlpha=clamp((1.34-age)*3.75,0,1)
  pix('cloud'+f,x,y,31,32,.51);c.restore()
  if(age>1.07)pix('poisonCap',x,y,16,16)
 }else{
  pix('poisonCap',x,y,16,16)
  ring(x,y,e.r,e.r,'#bef26bdb',null,clamp(1.35/sx,.43,1.1),true)
 }
 }else if(e.type=='burrow'){
 let f=active?[1,2,4,5,6,7,7,9,8,6,6,4,0][min(12,floor(t*8.8))]:0
 let w=active?63:29
 pix('gopher'+f,x,y+(active?10:7),w,w*(f>=8?.93:.81),.93)
 }else if(e.type=='spring'){
 let f=springFrame(courseTime),w=54
 pix('burst'+f,x,y+16,w,tiles['burst'+f][4]*w/286,1)
 if(f>=4&&f<13)for(let k=0;k<12;k++){let a=k*2.4+clock*.6;dot(x+cos(a)*22,y+sin(a)*10-32*((clock*2+.31*k)%1),'#baffff',2)}
 }else if(e.type=='cave'){
 let hex=active&&j.mode=='hollow'
 let f=hex?(t<.24?0:t<2.10?min(12,floor((t-.24)*7)):t<3.54?12:t<3.82?13:t<4.15?14:0):active?min(14,floor(t*8.3)):0
 let w=active?120:S.hole==3?95:76
 if(hex)c.drawImage(tile('witch'+f),round(x-w/2),round(y+12-w*1.245),w,round(w*1.245))
 else pix('witch'+f,x,y+12,w,w*1.245,1)
 if(!P.awake&&!active){for(let a=0;a<3;a++)if((clock*.77+a/3)%1<.72){let k=(clock*.77+a/3)%1;ln(x+10+k*23,y-45-k*41,x+16+k*23,y-45-k*41,'#ffebb6',1.4);ln(x+16+k*23,y-45-k*41,x+10+k*23,y-39-k*41,'#ffebb6',1.4);ln(x+10+k*23,y-39-k*41,x+16+k*23,y-39-k*41,'#ffebb6',1.4)}}
 if(active&&!hex&&t>1.48){let a=clamp((t-1.48)/.55,0,1);for(let k=0;k<24;k++){let u=max(0,a-k*.013),v=x+u*(P.ball.x-x),b=y-27+u*(P.ball.y-y+27);dot(v+sin(k)*3,b+cos(k)*3,'#ee72ff',3)}}
 }else if(e.type=='golem'){
  c.save();c.translate(x,y)
  if(e.exit.x<x)c.scale(-1,1)
  if(active){
   let f=t>releaseTime+.45?foldGolem(t):min(19,floor(t*19/releaseTime))
   let w=77
   if(t>releaseTime+.83)pix('sleeper',0,8,76,41,1)
   else pix('toss'+f,0,9,w*tiles['toss'+f][3]/253,w,1)
  }else{
   pix('sleeper',0,8,76,41,1)
   ring(0,0,e.r,e.r,'#fff4aecc',null,1.05,true)
  }
  c.restore()
 }
}

let bazaar=null,marketArt=null,moveKeys=new Set(),lastDirection=0
const stands=[
 {id:0,x:139,y:176,w:108,h:106,door:[140,203],title:'Course marshal'},
 {id:1,x:540,y:263,w:251,h:234,door:[522,249],title:'Pro Shop'},
 {id:2,x:193,y:390,w:157,h:155,door:[281,348],title:'Tavern cart'}
]
function arriveMarket(){
 P.marketTab=-1;shopMessage='';moveKeys.clear()
 let home=snapRoad(P.visit?.x??350,P.visit?.y??294)
 bazaar={x:home.x,y:home.y,dir:0,goal:null,step:-1,moved:0,route:[]}
 shelf=-1;trade=null
}
function brook(y){return 593+47*Math.exp(-((y-259)**2)/1800)+10*sin((y-246)*.051)+.08*(y-320)}
function bankWidth(y){return 24+3*sin(y/17)+sin(y/4)}
function paintMarket(){
 villageFore=make(746,332,()=>{rand=rng(2410);lodgeSurrounds()})
 rand=rng(414920)
 marketArt=make(1040,590,()=>{
 c.translate(160,70)
 rect(-160,-70,1040,590,'#234131')
 oval(359,211,393,254,'#39552b');oval(350,219,367,210,'#55712f')
 let paths=roads.map(([i,j,w])=>[roadPoints[i].x,roadPoints[i].y,roadPoints[j].x,roadPoints[j].y,w])
 paths.push([345,400,342,458,25],[281,348,215,359,27],[140,203,141,165,26],[686,315,730,295,16])
 for(let i=0;i<15100;i++){
 let x=I(-36,759),y=I(0,450)
 rect(x,y,I(1,4),1,pick(['#23492265','#b2c65360','#38702770','#798435']))
 }
 for(let [ax,ay,bx,by,width] of paths){
 let n=hypot(ax-bx,ay-by)
 for(let i=0;i<n;i++){
 let t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t
 oval(x,y,width+sin(i/12)*1.5,width*.77,'#977037')
 }
 }
 for(let [ax,ay,bx,by,width] of paths){
 for(let i=0;i<295;i++){
 let t=rand(),x=ax+(bx-ax)*t,y=ay+(by-ay)*t,ang=R(0,TAU),r=R(0,width)
 let u=x+cos(ang)*r,v=y+sin(ang)*r*.76
 oval(u,v,I(3,9),I(2,5),pick(['#b08848','#b2864b','#b28b49','#ae8346']))
 }
 }
 for(let i=0;i<1950;i++){
 let [ax,ay,bx,by,w]=pick(paths),t=rand(),x=ax+(bx-ax)*t+R(-w*.7,w*.7),y=ay+(by-ay)*t+R(-w*.5,w*.5)
 rect(x,y,I(1,4),1,pick(['#77593376','#f3d08188','#63392055','#f8ce7987']))
 }
 for(let j=0;j<40;j++){
 let x=I(62,685),y=I(100,388)
 if(paths.some(([a,b,u,v])=>abs(x-(a+u)/2)+abs(y-(b+v)/2)<64))continue
 for(let i=0;i<I(3,7);i++)decor(pick(['roses','daisy','fern','rushes','fern']),x+I(-14,14),y+I(-5,6),I(7,16))
 }
 for(let y=219;y<468;y++){
 let x=round(brook(y)),w=round(bankWidth(y))
 for(let [pad,col] of [[7,'#3b501d'],[5,'#5e452b'],[3,'#352c24'],[1,'#59b6ad'],[0,'#257882'],[-5,'#175666']])rect(x-w-pad,y,2*(w+pad),1,col)
 for(let i=0;i<2;i++)rect(x+I(-w+5,w-8),y,I(1,5),1,pick(['#6fccbc55','#0d2c4955']))
 if(y>262&&rand()<.17)for(let a of [-1,1])decor(pick(['rock','rushes','pile']),x+w*a,y,I(9,18))
 }
 for(let y=-18;y<586;y+=25)for(let x=-155;x<888;x+=28){
 let u=x+I(-11,12),v=y+I(-7,7)
 if(v>287&&v<421&&u>415&&u<710)continue
 let inner=(u-353)**2/328**2+(v-222)**2/204**2
 if(inner<1&&v>54&&v<397&&u>44&&u<646&&!(v<164&&u>233&&u<339&&v<168-abs(u-286)*.66))continue
 if(v>286&&v<366&&u>622||abs(u-347)<47&&v>323||v>190&&abs(u-brook(v))<39||u>84&&u<247&&v>259&&v<403)continue
 decor(pick(['old','broad','maple','broad','fir','elm','pine7','cedar']),u,v,I(40,71))
 }
 ridge()
 let bridgeX=brook(331)
 for(let u=bridgeX-38;u<bridgeX+39;u+=5){
 rect(u,310,6,42,'#49302d');rect(u,312,4,36,pick(['#c98942','#b57737','#b48546']));rect(u,313,1,35,'#e3ac68')
 }
 for(let y of [312,348]){
 rect(bridgeX-40,y-4,82,4,'#352222');rect(bridgeX-39,y-4,80,2,'#c68a40')
 for(let i=-2;i<=2;i++){let x=bridgeX+i*19;rect(x-2,y-8,6,10,'#4c3125');rect(x-1,y-8,4,8,'#906130');oval(x,y-8,3,2,'#f9c276')}
 }
 for(let [p,x,y,w] of [['fence',228,163,56],['fence',274,163,49],['fence',469,378,63],['sign',499,315,28],['banner',76,168,24],['barrel',103,352,32],['cart',391,392,47],['hay',430,389,36],['fern',78,191,23],['roses',290,172,22],['daisy',455,391,22],['stump',265,190,25],['fire',210,195,19],['fire',291,382,19],['fire',522,363,20]])decor(p,x,y,w)
 for(let o of stands)if(o.id!=1){oval(o.x+3,o.y-6,o.w*.49,o.w*.12,'#1813185c');oval(o.x,o.y-7,o.w*.4,o.w*.1,'#1d181860')}
 })
}
function marketNear(b=bazaar){return stands.find(o=>hypot(o.door[0]-b.x,o.door[1]-b.y)<(o.id==1?16:25))}
function visit(i){
 P.marketTab=i;bazaar.goal=null;bazaar.route=[];bazaar.step=-1;moveKeys.clear();shopMessage=''
 shelf=-1;trade=null;shopSince=clock
 if(i==0)payMarshal()
 tone(532);checkpoint()
}
function leaveStall(){
 if(P.marketTab==1&&trade){trade=null;return}
 if(P.marketTab==1&&shelf>=0){shelf=-1;shopMessage='';return}
 P.marketTab=-1;moveKeys.clear();shopMessage='';checkpoint()
}
// World-space centre lines drive the cobbles, dirt, stairs, click routes and keys.
const roadPoints=[
 [350,294],[326,269],[243,226],[140,203],[342,313],[281,348],[355,349],[345,400],
 [408,285],[471,287],[521,280],[522,249],[472,334],[547,332],[635,332],[661,329],[686,315]
].map(([x,y])=>({x,y}))
const roads=[[0,1,29],[1,2,24],[2,3,23],[0,4,28],[4,5,23],[4,6,29],[6,7,26],
 [0,8,22],[8,9,18],[9,10,17],[10,11,18],[0,12,17],[12,13,16],[13,14,15],[14,15,16],[15,16,15]]
function snapRoad(x,y){
 let best
 for(let [i,j,width] of roads){
 let a=roadPoints[i],b=roadPoints[j],dx=b.x-a.x,dy=b.y-a.y
 let t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1)
 let u=a.x+dx*t,v=a.y+dy*t,d=hypot(u-x,v-y)
 if(!best||d<best.d)best={i,j,x:u,y:v,d,width}
 }
 return best
}
function passable(x,y){let a=snapRoad(x,y);return a.d<=a.width*.49}
function walkToMarket(x,y,id){
 let b=bazaar,start=snapRoad(b.x,b.y),end=snapRoad(x,y)
 let points=[...roadPoints,start,end],from=points.length-2,to=from+1
 let edges=[...roads,[from,start.i],[from,start.j],[to,end.i],[to,end.j]]
 if(start.i==end.i&&start.j==end.j)edges.push([from,to])
 let cost=points.map(()=>Infinity),prev=[],used=[]
 cost[from]=0
 for(let k=0;k<points.length;k++){
 let n=-1
 for(let j=0;j<points.length;j++)if(!used[j]&&(n==-1||cost[j]<cost[n]))n=j
 if(n<0||n==to)break
 used[n]=true
 for(let [i,j] of edges){
 if(i!=n&&j!=n)continue
 let next=i==n?j:i,d=cost[n]+dist(points[n],points[next])
 if(d<cost[next]){cost[next]=d;prev[next]=n}
 }
 }
 b.route=[]
 for(let i=to;i!=null;i=prev[i]){
 let p=points[i]
 if(!b.route.length||dist(p,b.route.at(-1))>.05)b.route.push({x:p.x,y:p.y})
 }
 b.goal={x:end.x,y:end.y,id}
}
function moveOnRoad(b,dx,dy,travel,step){
 let length=hypot(dx,dy),x=b.x+dx*travel/length,y=b.y+dy*travel/length,a=snapRoad(x,y)
 // Slide around bends and up stairs instead of sticking on a collision box.
 let limit=a.width*.42
 if(a.d>limit){x=a.x+(x-a.x)*limit/a.d;y=a.y+(y-a.y)*limit/a.d}
 if(hypot(x-b.x,y-b.y)<.08)return false
 step(x,y);return true
}
// Staggered stone shelves built in the same pixel grid as the paths and pines.
function rockWall(x0,x1,top,depth){
 let colors=['#362e35','#4d4143','#675653','#887260','#ab9674','#bca980']
 for(let x=x0;x<x1;){
 let w=I(10,25),y=round(top(x+w*.5))+I(-3,3),d=depth+I(-4,5),bevel=I(3,6),q=I(0,1)
 poly([x-3,y,x+w,y-3,x+w+2,y+d-5,x+w-3,y+d,x+2,y+d+2,x-3,y+d-5],'#221e27')
 poly([x-2,y+3,x+w-3,y,x+w,y+d-6,x+w-6,y+d-1,x+4,y+d,x-2,y+d-7],colors[1+q])
 poly([x+1,y+2,x+w*.6,y,x+w*.5-1,y+d*.46,x+4,y+d*.71,x+1,y+d*.58],colors[2+q])
 poly([x+w*.67,y+2,x+w-2,y+1,x+w-1,y+d-7,x+w-6,y+d-3,x+w*.57,y+d-3],colors[0])
 poly([x-2,y+4,x+bevel,y-5,x+w-5,y-5,x+w-1,y+1,x+w*.52,y+7,x+4,y+7],colors[3+q])
 ln(x,y+4,x+bevel,y-4,colors[5])
 let k=I(7,round(d*.7))
 ln(x+1,y+k,x+5,y+k-3,colors[1]);ln(x+5,y+k-3,x+7,y+k+3,colors[1])
 for(let n=0;n<10;n++)rect(x+I(1,w-3),y+I(3,d-4),1,I(1,4),pick(['#e3bd8b33','#1a12293d']))
 if(rand()<.62){
 let a=x+I(1,4)
 for(let z=0;z<w-3;z+=2){
 let h=I(2,6)+(rand()<.2?I(4,10):0)
 rect(a+z,y-4,3,h,'#384124');rect(a+z,y-5,2,max(1,h-3),'#64772b');dot(a+z,y-5,'#9cae48',2)
 }
 }
 x+=w-1
 }
}
// The lodge, porch, steps and mountain are one drawing. Place all attachments
// in the same source coordinate system so the stair landing stays on the path.
const lodgeBox={x:340,y:-30,w:392,h:327}
const lx=x=>lodgeBox.x+x*lodgeBox.w/1374,ly=y=>lodgeBox.y+y*lodgeBox.h/1145
function ridge(){
 // Shared shadow at the treeline, shoals below the wheel and a cobbled apron.
 for(let [x,y,w,h] of [[542,162,164,99],[574,226,143,54],[532,245,109,44],[451,238,100,25]]){
 oval(x,y,w,h,'#19222046')
 }
 for(let x=392;x<750;x+=25){
 if(x<414||x>600)decor(pick(['fir','pine7','spruce']),x,I(27,68),I(51,85))
 }
 for(let [x,y,w] of [[377,170,37],[365,190,31],[691,261,52],[657,281,36],[600,292,35],[626,280,21],[409,268,29]])decor('crag',x,y,w)
 for(let j=0;j<105;j++){
 let t=rand(),x=386+t*130+I(-8,8),y=280-6*t+8*sin(t*PI)+I(-10,11)
 let w=I(1,6),h=I(1,3)
 oval(x,y,w,h,'#765538');oval(x,y-1,w,h,pick(['#a4784d','#b48655','#c99865']))
 }
 for(let j=0;j<9;j++){
 let x=430+j*11,y=282-3*sin(j*.8)
 for(let i=-1;i<=1;i++){
 let u=x+I(-2,2),v=y+6*i+I(-1,1)
 let w=I(3,5)
 oval(u,v,w,2,'#634a32');oval(u,v-1,w,2,pick(['#986e49','#ae865a','#b79771']));rect(u-2,v-3,4,1,'#cfb083')
 }}
}
function lodgeSurrounds(){
 // A single contact edge running out into the meadow.
 for(let [pic,x,y,w] of [['pine7',377,202,49],['fir',358,212,35],['fern',384,237,22],
 ['rushes',353,226,18],['rock',367,248,14],['fern',393,259,20],['daisy',404,266,12],
 ['rock',416,266,13],['rushes',437,276,19],['fern',453,307,17],['rock',465,304,14],
 ['daisy',478,303,13],['pile',555,295,20],['fern',568,293,19],['rushes',575,288,14],
 ['rock',589,293,12],['rushes',600,282,12],['pile',660,278,20],['fern',672,269,20],['fir',699,273,59],
 ['pine7',719,234,49],['rock',688,273,11],['daisy',679,282,12]]){
  decor(pic,x,y,w)
 }
}
function lodgeLights(){
 const {x,y,w,h}=lodgeBox
 drawVillageSprite('lodge',x,y,w,h)
 // Wheel at the outlet, lantern and window flicker, foam below the split falls.
 drawVillageSprite('wheel'+floor(clock*5.5)%12,lx(1036),ly(677),59,78)
 for(let [x,y,size] of [[627,769,13],[787,766,13],[476,996,14],[138,877,13],[752,564,26],[525,747,17],[909,741,15]]){
 glow(lx(x),ly(y),size+sin(clock*3+x)*1.3,'#ff972b4b')
 }
 for(let [x,y,r] of [[1131,926,65],[344,746,35],[441,539,48],[539,379,39],[274,820,43]]){
 for(let j=0;j<13;j++){
 let t=(clock*1.45+.37*j)%1
 let u=lx(x+cos(j*2.8)*r),v=ly(y+sin(j*2)*10-38*t*(1-t))
 dot(u,v,j%2?'#a8f7ff95':'#ffffff94',j%3==0?1.5:1)
 }}
 for(let [x,y] of [[531,268],[428,434],[385,601],[306,701]]){
 for(let j=0;j<5;j++){
 let t=(clock*1.24+j*.452)%1
 let u=lx(x+sin(j*5)*19-17*t),v=ly(y+t*72)
 rect(u,v,1,2,'#c6fbff6e')
 }}
 // The player passes in front of these rocks and shrubs.
 c.drawImage(villageFore,0,0)
}
let villageFore
function goStand(o){
 if(hypot(bazaar.x-o.door[0],bazaar.y-o.door[1])<3){visit(o.id);return}
 walkToMarket(...o.door,o.id)
}
function marketClick(){
 let x=(mx-W/2)/2+360,y=(my-H/2)/2+225
 if(P.marketTab<0)walkToMarket(x,y)
}
function marketMotion(dt){
 let b=bazaar,travel=dt*126
 const held=(a,t)=>Number(moveKeys.has(a)||moveKeys.has(t))
 let dx=held('d','arrowright')-held('a','arrowleft'),dy=held('s','arrowdown')-held('w','arrowup')
 if(dx||dy){b.goal=null;b.route=[]}
 function step(tx,ty){
 let dx=tx-b.x,dy=ty-b.y,n=hypot(dx,dy)
 if(n<.01)return
 b.x=tx;b.y=ty;b.dir=face(dx,dy);b.moved+=n;travel-=n;b.step=b.moved/11;P.visit={x:tx,y:ty}
 }
 if(b.goal){
 while(b.route.length&&travel>.01){
 let a=b.route.at(-1),dx=a.x-b.x,dy=a.y-b.y,n=hypot(dx,dy)
 if(n<=travel){b.route.pop();step(a.x,a.y)}
 else{step(b.x+travel*dx/n,b.y+travel*dy/n);break}
 }
 if(!b.route.length){
 let g=b.goal;b.goal=null;b.step=-1
 if(g.id!=null&&marketNear()?.id==g.id){b.dir=g.id==2?3:0;visit(g.id)}
 else checkpoint()
 }
 return
 }
 if((dx||dy)&&moveOnRoad(b,dx,dy,travel,step))return
 if(b.step>=0)checkpoint()
 b.step=-1
}
function drawVillageSprite(name,x,y,w,h){
 let pic=pixelTile(name,round(w*1.26),round(h*1.26))
 c.drawImage(pic,round(x),round(y),round(w),round(h))
}
function shopScenery(dt){
 if(screen=='reward'&&P.marketTab===1)return
 if(!bazaar)arriveMarket()
 if(!marketArt)paintMarket()
 if(screen=='reward'&&P.marketTab<0)marketMotion(dt)
 c.save();c.translate(W/2-720,H/2-450);c.scale(2,2);c.imageSmoothingEnabled=false
 c.drawImage(marketArt,-160,-70)
 for(let i=0;i<72;i++){
 let y=290+(i*47+clock*16)%150
 if(y>307&&y<353)continue
 rect(brook(y)+sin(i*2.77)*17,y,3+(i%5),1,'#6edcde90')
 }
 lodgeLights()
 drawVillageSprite(marshalPose(clock),91,72,96,105)
 tavernScene(193,310,165)
 for(let [x,y] of [[210,179],[291,366],[522,347],[125,295],[102,110],[176,110]])glow(x,y,26+sin(clock*3+x)*3,'#ffc44b69')
 for(let k=0;k<35;k++){
 let x=350+sin(k*78)*311+sin(clock*.7+k*2)*11,y=220+sin(k*9)*156+cos(clock*.7+k*5)*9
 if(sin(clock*2+k)>.3){glow(x,y,6,'#fff7656c');dot(x,y,'#fff3a5',1.3)}
 }
 if(bazaar.goal){
 ring(bazaar.goal.x,bazaar.goal.y,10+2*sin(clock*8),4,cream,null,1)
 let pos=bazaar
 for(let i=bazaar.route.length-1;i>=0;i--){
 let a=bazaar.route[i],len=dist(a,pos)
 for(let j=5;j<len;j+=11)dot(pos.x+(a.x-pos.x)*j/len,pos.y+(a.y-pos.y)*j/len,'#fff5bba8',2)
 pos=a
 }
 }
 actor(bazaar.x,bazaar.y,bazaar.dir,bazaar.step,36)
 c.restore()
 if(P.marketTab>=0||screen!='reward')rect(0,0,W,H,'#070c1ab8')
}
function marketWalk(){
 let tx=W/2-720,ty=H/2-450,near=marketNear()
 rect(0,0,W,128,grad(0,0,0,128,['#0d162acc','#0c122400']))
 frame(24,20,350,79,false,true)
 txt((P.holed?result(P.strokes-par):'Picked up')+'   •   '+course[0],45,46,19,cream,'left',1)
 txt(P.strokes+' strokes   •   Total '+signed(P.score)+'   •   '+(P.paid?'+':'')+P.gain+' gold',45,75,16,gold,'left')
 frame(W-245,21,146,56);icon('coin',W-211,49,36);txt(P.gold,W-153,49,24)
 ico('deck',W-81,22,()=>openMenu('deck'),'Deck & equipment')
 for(let o of stands){
 let x=tx+o.x*2,y=ty+o.y*2,v=y+(o.id==2?-o.h*2+1:o.id==1?-o.h*2+42:-o.h*2+10),width=o.title.length*12+65
 let hot=zone(x-o.w,v-25,2*o.w,y-v+44,()=>goStand(o)),lit=hot||near==o||bazaar.goal?.id==o.id
 box(x-width/2-2,v-22,width+4,46,ink,7);box(x-width/2,v-20,width,42,lit?'#ffed99':'#dfa856',6)
 box(x-width/2+2,v-18,width-4,38,lit?'#743d26':'#171c32',5)
 pixelText(o.title,x,v+1,2,lit?'#fff0ab':pale)
 for(let sign of [-1,1])dia(x+sign*(width/2-15),v,4,gold)
 if(o.id==0&&!P.boon){
 box(x-85,y+2,170,32,'#192138eb',6)
 txt(P.paid?'Choose a card':'+'+P.gain+' gold  &  card',x,y+17,16,gold)
 }
 }
 let prompt=near?'E   •   Visit '+near.title:'Click a destination   •   WASD to walk   •   E to enter'
 box(W/2-243,H-77,486,55,'#0e182cf5',7);txt(prompt,W/2,H-50,17,pale)
 if(near)zone(W/2-243,H-77,486,55,()=>visit(near.id))
 if(P.bountyResult||!P.boon){
 box(24,H-77,362,55,'#10152df5',7)
 txt(P.bountyResult||'Visit the marshal for your reward',205,H-50,16,gold)
 }
 btn(W-291,H-88,264,65,S.mode==3?'Pass to Player '+(2-S.turn):boss?'Begin day '+(day+2):'Next hole',nextHole,true,23)
}

// Local rules for the nine holes. All distance and collision decisions still go
// through statisticsAt and landing, including each reflection on Stillwater.
const hollowCards=[12,13,14,12,13]
const holesGuide=[
 'Avoid the gopher by the mill',
 'Quartz pools grant 1 Focus',
 'Golem toss across the bend',
 'Start with five curses',
 'Skip once over water for free',
 'Free spell on alternate turns',
 'Watch for the gopher',
 'Pick from mirrored landings',
 'Golem toss over the moat'
]
function bellTurn(){return S.hole==5&&(P.shotsTaken||0)%2==0}
function firstSpell(){return !P.spent.length&&!P.exile.some(v=>v.used)}
function crystalAt(q){return S.hole==1&&features.some(e=>e.type=='springwell'&&dist(e,q)<=e.r)}
function specialRows(ls){
 switch(S.hole){
 case 1:ls.push(['Quartz springs',P.quartz?'Extra Focus this turn':'Blue pools give +1 Focus',aqua]);break
 case 3:ls.push(['Witch’s hex','5 curses for this hole','#eeb6ff']);break
 case 4:ls.push(['Skipping stones',P.guide==1?'Finch blocks water skips':'1 free water skip',aqua]);break
 case 5:ls.push(['Abbey bells',bellTurn()?(firstSpell()?'First spell is free':'Free spell used'):'Bell rings next turn',gold]);break
 case 6:if(S.wild)ls.push(['Geyser',sprayAt(courseTime)?'Erupting now':'Erupts in '+ceil(12-courseTime%15)+' sec',aqua]);break
 case 7:ls.push(['Reflection','Pick a mirrored landing','#c8b5ff']);break
 }
}
function purgeHollow(p){
 for(let name of ['deck','draw','spent','discard','hand','exile'])if(p[name])p[name]=p[name].filter(c=>!c.hollow)
}
function prepareSpecial(){
 purgeHollow(P)
 P.quartz=false;P.nextQuartz=false;P.shotsTaken=0;P.introPending=S.hole===3
 if(S.hole==3){
  P.awake=true
  P.deck.push(...hollowCards.map(id=>({id,hollow:true})))
 }
}
function interleaveHexes(g=P,random=nextRand){
 // Spread the five curses over the deck, leaving playable cards in every hand.
 let curses=g.draw.filter(c=>c.hollow)
 g.draw=g.draw.filter(c=>!c.hollow)
 const n=g.draw.length
 for(let j=0;j<curses.length;j++){
 let slot=j+floor((j+.18+random()*.67)*n/curses.length)
 g.draw.splice(slot,0,curses[j])
 }
}
function openTee(){
 P.introPending=false;handStart=clock;overview=false;updateView();checkpoint()
 if(assets.length&&P.balls.length>1)bagOpen()
 if(stoneGolem)toast('Land beside the sleeping golem for a free throw down the fairway.',3.5)
 else if(S.hole==1)toast('Finish a shot inside a quartz pool to gain 1 Focus next turn.',3.4)
 else if(S.hole==4&&P.guide!=1)toast('Skip once across the river for free on every shot.',3.2)
 else if(S.hole==5)toast('The abbey bell makes your first spell free every other turn.',3.5)
 else if(S.hole==6&&S.wild)toast('The geyser erupts for three seconds every fifteen seconds.',3.5)
 else if(S.hole==7)toast('Each shot has a reflection. Choose which landing to keep.',3.4)
}
function startTee(){
 if(P.introPending)discover('cave')
 if(!assets.length){P.introPending=false;return}
 if(P.introPending){
 let e=features.find(f=>f.type=='cave')
 startScene('hollow',4.65,{e})
 camGoal={x:e.x+77,y:e.y-34,z:3.54};cam={...camGoal}
 tone(165,.87,0,'sine',.075,69);chord([293.66,349.23,440,554.37])
 }else openTee()
}
function mirrorShot(st){
 let a=nextRand()*TAU,d=sqrt(nextRand()),x=d*cos(a),y=d*sin(a)
 return [landing(st,x,y,nextRand(),nextRand(),nextRand()),landing(st,-x,-y,nextRand(),nextRand(),nextRand())]
}

function quartzWell(e){
 let x=e.x,y=e.y
 glow(x,y,e.r+6,'#44e9f943')
 ring(x,y,e.r,e.r,'#134661','#20849876',2)
 ring(x,y,e.r-1,e.r-1,'#97fffd',null,1)
 ring(x,y,e.r-3,e.r-3,'#c7fff8a5',null,.8,true)
 for(let i=0;i<8;i++){
 let a=TAU*i/8
 dia(x+cos(a)*e.r,y+sin(a)*e.r,2.35,'#21304c')
 dia(x+cos(a)*e.r,y+sin(a)*e.r,1.55,'#91faff')
 }
 icon('gem',x,y,13)
 for(let i=0;i<8;i++){
 let v=(clock*.4+i*.63)%1
 star(x+cos(i*4.75)*15,y-20*v,1.4*sin(v*PI),'#93ffff')
 }
}
function hexOverlay(j){
 let t=j.t,m=W/2,y=H*.5,alpha=clamp((j.len-t)*2.7,0,1)
 c.save();c.globalAlpha=alpha
 rect(0,0,W,H,grad(0,0,0,H,['#070817b5','#15132b05','#13102335','#070817bf']))
 let left=m-282,up=36
 box(left-5,up-5,574,128,'#17101f',18)
 box(left,up,564,118,'#866044',16)
 box(left+3,up+3,558,111,'#372032',14)
 box(left+6,up+6,552,106,grad(0,up,0,up+112,['#502f3b','#27182b']),13)
 for(let sign of [-1,1]){
 let x=m+sign*250
 for(let a of [-1,1]){
 for(let k=0;k<9;k++){
 let xx=x-sign*k*10,v=up+(a<0?4:111)+sin(k*.83)*5
 ln(xx,v,xx-10*sign,up+(a<0?4:111)+sin((k+1)*.83)*5,'#170e21',4)
 if(k%2)poly([xx,v,xx+4*sign,v-10*a,xx-4*sign,v],'#b77a37')
 }}
 glow(x,up+58,47,'#ffa7516f');pix('fire',x-sign*7,up+57,39,64)
 }
 pixelText('ARCANE OPEN',m,up+28,2,'#dcac70')
 txt('Witches Hollow',m,up+73,45,'#ffe0a7','center',1)
 box(m-125,up+103,250,41,'#40262c',7);box(m-122,up+106,244,35,'#ecc78e',5)
 txt('Hole 4   •   Par 4',m,up+123,20,'#331d29','center',1)
 let source=screenPos({x:j.e.x+11,y:j.e.y-45}),to=m+304
 for(let i=0;i<5;i++){
 let d=i-2,a=clamp((t-1.44-i*.186)/.74,0,1),b=clamp((t-3.58-.08*i)/.66,0,1)
 if(!a||b>=1)continue
 let w=136*(.2+.8*a)*(1-.77*b),h=w*1.374
 let k=1-(1-a)**3,u=source.x*(1-k)+(to+d*138)*k,v=source.y*(1-k)+(y+5+d*d*11)*k-105*sin(a*PI)
 u+=(W-198-u)*b*b;v+=(42-v)*b*b
 glow(u,v,145*a,'#c02eff77')
 c.globalAlpha=alpha*min(1,a*3)*(1-b)
 cardDraw({id:hollowCards[i]},u-w/2,v-h/2,w,h,false,false,d*.045*a)
 star(u-w*.41,v-h*.41,6,'#f6c7ff')
 }
 c.globalAlpha=alpha
 let progress=clamp(floor((t-1.44)/.186)+1,0,5)
 frame(m-338,H-207,676,130,false,true)
 txt(progress?'The witch casts five curses':'The witch awakens',m,H-171,27,'#f3c7ff','center',1)
 txt('The curses stay in your deck until you finish this hole.',m,H-132,18,cream)
 for(let i=-2;i<=2;i++){dia(m+i*25,H-101,6,'#703889');dia(m+i*25,H-101,4,progress>i+2?'#f9b8ff':'#392444')}
 txt('Space to hurry',m,H-40,15,fog)
 c.restore()
}
// A few hand-placed details at the water's edge. Decorative objects with a
// footprint are also recorded for the walk planner.
const routeDecor=[]
function solidProp(pic,x,y,w,ratio=1){
 decor(pic,x,y,w,ratio)
 routeDecor.push({x,y:y-w*.11,r:max(3,w*.26)})
}
function marshJetty(x,y,sign){
 for(let i=0;i<=11;i++){
 let u=x+i*3*sign
 rect(u-2,y-8,4,18,'#221e21');rect(u-1,y-8,3,16,i%3?'#965931':'#764737')
 rect(u-1,y-7,1,14,'#cca16b')
 }
 for(let i of [0,5,11])for(let j of [-1,1]){
 let u=x+3*i*sign,v=y+7*j
 rect(u-2,v-5,5,8,'#35232a');rect(u-1,v-4,3,6,'#875237');oval(u,v-5,2,2,'#d99d63')
 }
}
function lily(x,y,petals){
 oval(x+1,y+2,4,2,'#071c2ba2')
 oval(x,y,4,2,'#38502d');oval(x,y-1,3,2,'#749331')
 rect(x-1,y-3,3,1,'#9ca944');dot(x+1,y-1,'#29504a',2)
 if(petals){
 for(let i=0;i<7;i++){
 let a=i*TAU/7
 oval(x+cos(a)*2,y-3+sin(a)*1.7,1,1,i%2?'#d3629b':'#f69ec8')
 }
 dot(x-1,y-4,'#ffdc6c',2)
 }
}
function paintLocalScene(i){
 c.save();c.translate(420,300)
 let ty=tee.y
 if(i==3||i==7){
 for(let k=0;k<265;k++){
 let a=pick(map.ponds),x=round(500+a[0]+R(-a[2],a[2])),y=round(ty-a[1]+R(-a[3],a[3]))
 if(ground(x,y)!=6||rand()>.62)continue
 lily(x,y,k%7==1)
 if(k%3==0&&ground(x+7,y+4)==6)lily(x+7,y+4,false)
 }
 }
 if(i==3){
 for(let [x,y] of [[315,ty-64],[251,ty-174],[300,ty-264],[395,ty-469],[658,ty-64],[710,ty-224],[711,ty-402]]){
 for(let z=0;z<6;z++){
 let a=x+sin(z*2.1)*16,b=y+z*13
 if(ground(a,b))continue
 solidProp(z%3?'crag':'tor',a,b,I(42,73),1.17)
 }}
 let wx=370,wy=ty-420
 for(let j=0;j<5;j++)solidProp('crag',wx-57+j*27,wy-13+6*cos(j*2),60,1.16)
 pix('waterfall',wx,wy+17,69,64,1)
 marshJetty(437,ty-95,-1)
 marshJetty(516,ty-198,1)
 for(let [x,s,w,p] of [[-164,136,71,'weep'],[153,41,79,'will'],[182,178,86,'weep'],[-167,320,68,'will'],[-44,13,32,'dead'],[122,317,69,'will'],[91,237,38,'dead'],[-93,-7,60,'fir'],[-207,232,68,'pine7'],[-45,307,38,'dead']]){
 let y=ty-s
 if(ground(x+500,y)==0)solidProp(p,x+500,y,w)
 }
 for(let a of [-1,1]){
  for(let j=0;j<9;j++)decor(j%4?'rock':'granite',500+a*21,ty-9+3*j,I(3,6))
  solidProp('fire',500+a*23,ty-10,15)
 }
 for(let k=0;k<9;k++)decor('rock',484+4*k,ty+13,5)
 c.fillStyle='#1a0a323b';c.fillRect(-420,-300,1840,1640)
 }
 if(i==1){
 for(let [x,s] of [[-120,60],[115,260],[-135,490]]){
 for(let j=0;j<4;j++)solidProp('crag',500+x+15*j,ty-s-5*sin(j),I(26,45))
 solidProp('crystal',500+x+22,ty-s-10,37)
 }
 }
 if(i==5){
 for(let [x,s] of [[-80,169],[94,208],[-44,416],[98,423],[-39,563],[76,559]]){
 for(let k=0;k<8;k++)rect(500+x+I(-12,11),ty-s+I(-9,9),I(2,7),2,'#d9c4885b')
 solidProp('pillar',500+x,ty-s,27)
 }
 }
 if(i==6){
 for(let [x,s] of [[-116,228],[149,327],[120,492],[-122,86]]){
 for(let j=0;j<3;j++)solidProp('snow',500+x+j*22,ty-s+I(-12,12),I(32,50))
 }
 }
 if(i==7){
 for(let [x,s] of [[-64,53],[73,142],[-93,371],[123,529]])solidProp('sakura',500+x,ty-s,60)
 rect(-420,-300,1840,1640,'#27184838')
 }
 if(i==8)for(let a of [-1,1])for(let k=0;k<3;k++)solidProp('banner',500+a*(48+k*8),ty-52-k*35,18)
 c.restore()
}
function bronzeBell(x,y){
 c.save()
 c.translate(x,y);let active=bellTurn()
 c.rotate(active?sin(clock*2.3)*.15:0)
 if(active)glow(0,14,38,'#ffc329a1')
 oval(0,20,4,4,'#543828');oval(0,19,3,3,gold)
 for(let k=0;k<18;k++){
 let w=round(5+sqrt(k)*.88+(k>14?(k-14)*1.5:0))
 rect(-w-1,k,w*2+2,2,'#412535');rect(-w,k,w*2,1,k%8==0?'#ffcb58':'#a96820')
 rect(2-w,k,4,1,'#eed174')
 }
 rect(-12,17,25,2,gold);c.restore()
}
function ambientWorld(){
 if(S.wild){wildAir();return}
 let ty=tee.y,i=S.hole
 if(!i){
 for(let k=0;k<10;k++){
 let x=292+k*23,y=ty-186+sin(clock+k)*13
 if(k<4){ln(x,y,x-4,y-2+sin(clock*11)*3,'#fff5ba');ln(x,y,x+4,y-2+sin(clock*11)*3,'#fff5ba')}
 }
 }
 if(i==3){
 let e=features[0],x=e.x,y=e.y
 for(let [a,b] of [[477,ty-20],[523,ty-20],[316,ty-218],[390,ty-218]]){
 glow(a,b,20+2*sin(a+clock*4),'#ffb63acd');star(a,b,2,'#fff397')
 }
 if(journey?.mode!='hollow'){
 glow(x,y-12,32+sin(clock*3)*5,'#ca2dffbd')
 for(let k=0;k<15;k++){
 let t=(k/15+clock*.35)%1
 star(x+cos(k*2.4)*11,y-6-20*t,1+sin(PI*t),'#ff9df0')
 }
 }
 for(let k=0;k<19;k++){
 let t=(clock*1.9+.17*k)%1
 let u=370+sin(k*7.45)*13
 rect(u,ty-444+42*t,1,4,'#dcfffc68')
 }
 }
 if(i==5){
 let x=384,y=ty-132
 bronzeBell(x,y-36)
 if(bellTurn())for(let k=0;k<3;k++){
 let a=(clock*.55+k/3)%1
 c.globalAlpha=.6*(1-a);ring(x,y-25,18+24*a,11+17*a,'#fff5a0',null,1.7)
 }
 c.globalAlpha=1
 }
 if(i==6){
 let east=Math.sign(windVector().x)||1
 for(let j=0;j<2;j++){
 let x=500+(j?39:-99),y=ty-(j?477:105)-31
 for(let k=0;k<21;k++){
 let u=x+east*k
 rect(u,y+sin(k*.4-clock*4)*1.4,1,6-k*.22,k%4?'#db443c':'#ffe1a5')
 }
 }}
}
function weather(){
 if(S.wild){wildWeather();return}
 let i=S.hole
 if(i==3||i==7||i==5){
 let glowCol=i==3?'#c9e954':i==7?'#e093fe':'#ffdb78'
 for(let n=0;n<44;n++){
 let x=W*((n*.622741)%1)+sin(n+clock*.42)*14,y=H*(((n*.479-.012*clock)%1+1)%1)
 if(i==7){
 let t=n*2.13+clock
 c.globalAlpha=.68;c.save();c.translate(x+18*sin(t*.5),H-y);c.rotate(t);oval(0,0,3,1,n%2?'#ffe2ff':'#f4addc');c.restore();c.globalAlpha=1
 }else if(sin(n+clock*1.5)>.15){glow(x,y,9,glowCol+'6a');dot(x,y,glowCol,2)}
 }
 }
 if(i==6){
 const w=windVector()
 for(let k=0;k<117;k++){
 let x=(k*.631272*W+clock*w.x*(6+k%5))%W,y=(k*71+clock*(19+w.y*6))%H
 rect((x+W)%W,(y+H)%H,k%4==0?6:2,2,k%3?'#e6f7ff8c':'#fefefe55')
 }
 }
}

// Distances in yards from the tee. Each day has its own vegetation, turf,
// hazard placement and bridge treatment. Narrow creeks have actual ends.
const wildLayouts=[
 // Day 1. The highland trail.
 {name:'Rune Falls',par:5,emblem:'spiral',rule:'Cross beyond the falls',hint:'Carry the stream or lay up by the log.',
  len:510,line:[0,-8,-20,14,60,37,-12,34,73],w:42,profile:[.74,1.02,.85,1.07,.83,.99,1.12,.86,1],
  sand:[[31,104,13,22,.49],[95,241,12,21,-.49],[-53,342,12,22,-.48],[36,342,13,20,.57],[36,477,13,18,.60],[106,489,12,20,-.67]],
  ponds:[[-92,190,24,18,-.21],[147,163,40,19,.39],[-60,451,22,17,.1]],
  banks:[[178,.12,9,3,-103,168]],bridges:['stone'],
  guard:[['mosslog',25,136,5,3],['granite',14,289,10,9]],
  events:[['burrow',-9,224,12]],
  props:[['spiral',-61,11,43],['spiral',-98,356,53],['sign',-33,184,16],['azure',-70,32,21],['azure',-32,412,24]],
  falls:[[-93,194,58],[-60,455,54],[151,169,39]],trail:[[-23,-24],[-42,17],[-57,82],[-71,132],[-44,157],[2,159],[4,197],[-31,220],[-34,256],[-79,313],[-87,348],[-63,393],[4,455],[9,491]]},
 {name:'Stonepine Ford',par:3,emblem:'bluefir',rule:'Quartz grants 1 Focus',hint:'A boosted iron can reach the flag.',
  len:152,line:[0,1,-7,-14,6],w:44,profile:[.6,.58,.73,1,1.14],gap:[12,82],
  sand:[[-35,152,12,15,-.42],[39,125,15,21,.75]],
  ponds:[[-68,75,24,15,-.24],[77,67,24,14,0]],banks:[[66,.07,9,-9,-87,89]],bridges:['wood'],
  guard:[['mosslog',-44,35,4.6,3.7],['tor',30,49,7,9]],
  events:[['springwell',-13,97,12]],
  props:[['spiral',66,48,38],['wall',-45,-6,37],['wall',48,5,35],['azure',45,33,18],['azure',-44,94,22]],
  falls:[[-72,80,50]],trail:[[1,-37],[0,-18],[-4,12],[-8,53],[-9,86]],step:true},
 {name:'Elder Pass',par:5,emblem:'vinearch',rule:'Wake the stone giant',hint:'Land by the golem for a long toss.',
  len:548,line:[0,-32,-57,-68,-48,-22,20,77,115],w:45,profile:[.75,.91,.8,1.12,1.22,.80,.95,1,1.06],
  sand:[[-112,216,14,21,-.6],[32,362,13,24,.66],[132,507,13,23,-.51]],
  ponds:[[92,350,86,140,.09],[-171,289,31,60,.37]],banks:[],
  guard:[['mosslog',-1,114,5,3],['thorn',-28,148,9,20],['firgreen',-57,328,11,16],['tor',27,459,10,11]],
  split:[[-24,75,18],[22,123,19],[49,203,26]],
  events:[['golem',49,203,20,1,383]],props:[['vinearch',34,63,50],['azure',30,64,16],['spiral',-46,-15,35],['azure',-138,181,27],['mosslog',-99,49,46]],
  falls:[[-172,324,58]],trail:[[-25,-25],[-62,16],[-97,93],[-124,130],[-135,222],[-113,267]]},
 // Day 2. Violet willows and the old abbey.
 {name:'Witches Hollow',par:4,emblem:'witch12',rule:'Start with five curses',hint:'Choose a side of the great willow.',
  len:424,line:[0,2,16,8,-21,7,-7,3],w:41,profile:[.75,.95,1.03,1.65,1.28,.95,.87,1],
  sand:[[57,133,12,18,.29],[-35,396,13,22,.38],[37,380,10,15,-.33]],
  ponds:[[-94,192,46,58,.18],[100,192,23,22,.13]],
  banks:[[167,-.06,7,-18,-108,105]],bridges:['wood'],
  guard:[['amaranth',1,211,16,23]],
  events:[['cave',107,261,0],['burrow',49,134,11],['spore',-51,269,7],['spore',44,337,7]],
  props:[['fire',70,258,15],['fire',143,258,15],['lilac',-76,64,54],['amaranth',103,64,67],['web',-86,319,46],['amaranth',-60,457,76],['lilac',-95,378,59]],
  falls:[[103,195,51]],trail:[[20,-25],[38,0],[65,41],[78,87],[88,119],[82,139],[36,155],[-19,151],[-18,185]]},
 {name:'Lilywater Fork',par:5,emblem:'amaranth',rule:'First water skip is free',hint:'Skirt the lily pond on either side.',
  len:478,line:[0,12,16,-22,-44,-21,51,40,10],w:40,profile:[.88,1.2,1.09,.88,.84,.76,.81,.83,.88],
  sand:[[-36,109,12,18,-.55],[-65,378,15,25,.91],[52,460,13,23,.27],[-24,449,10,18,-.34]],
  ponds:[[-106,252,35,76,-.19],[17,268,36,68,.12],[143,244,26,19,.13]],banks:[[207,-.04,8,-30,-120,146]],bridges:['wood'],
  split:[[8,123,21],[61,189,25],[80,257,24],[66,324,19],[53,363,18]],
  guard:[['lilac',12,175,12,21],['web',-12,329,10,16]],
  events:[['cave',141,314,82],['spore',-68,291,7],['burrow',62,171,12]],
  props:[['fire',110,310,17],['fire',171,310,17],['amaranth',-69,59,69],['lilac',65,86,60],['amaranth',-81,426,68],['web',92,392,58]],
  falls:[[144,246,49]],trail:[[-12,-23],[-36,18],[-55,76],[-61,152],[-31,188],[-30,222]]},
 {name:'Thorn Abbey',par:5,emblem:'web',rule:'Free spell on alternate turns',hint:'Thread the two wards by the abbey.',
  len:529,line:[0,-45,-61,-46,-35,5,0,-24,-27],w:43,profile:[.76,.88,.87,.85,1.06,1.08,.94,.75,.98],
  sand:[[-102,91,14,24,.5],[-1,248,12,21,.66],[-42,342,13,20,-.46],[44,420,14,21,.22],[8,497,11,21,-.49],[17,521,8,10,.3]],
  ponds:[[-141,248,47,41,.02],[-121,442,42,48,-.32]],banks:[[195,.13,8,-51,-154,64]],bridges:['stone'],
  guard:[['web',-89,121,10,16],['obelisk',-65,247,9,22],['obelisk',-8,302,9,20]],
  events:[['burrow',-11,108,12],['spore',10,213,7],['spore',-73,475,7],['cave',82,415,84]],
  props:[['vinearch',-154,113,65],['pillar',-193,116,24],['pillar',-118,115,21],['lilac',-178,155,62],['maple',49,143,70],['lilac',67,283,68],['maple',-121,357,65],['amaranth',-79,561,68],['fire',52,413,14],['fire',112,413,14]],
  falls:[[-135,463,59],[60,190,43]],bell:[-154,113],trail:[[-11,-21],[-38,0],[-89,23],[-122,59],[-137,93],[-101,154],[-52,182],[-51,217]]},
 // Day 3. The rainforest and the sunken palace.
 {name:'Jungle Bend',par:5,emblem:'palm',rule:'Time the geyser',hint:'Read the wind before crossing the jet.',
  len:503,line:[0,-32,-20,7,29,34,6,-40,-77],w:46,profile:[.81,.86,.87,.97,1.22,1.24,.79,.89,.9],
  sand:[[25,132,17,27,.42],[-108,472,13,19,.52],[-43,473,13,21,-.37]],
  ponds:[[-86,194,24,21,.2],[124,159,18,25,.1]],banks:[[179,.14,10,-12,-98,132]],bridges:['wood'],
  guard:[['mosslog',-14,301,5.5,4.6],['mosslog',43,388,5,4],['fig',-82,336,12,21]],
  events:[['spring',35,202,13],['spore',-68,134,7]],
  props:[['fig',-111,78,91],['hibiscus',-79,91,24],['palm',37,48,47],['fig',-103,365,84],['palm',-131,447,60],['banner',58,87,20],['banner',-3,450,22]],
  falls:[[-86,198,49]],trail:[[0,-24],[34,-7],[51,21],[38,91],[67,135],[82,145],[62,154],[-11,157],[-11,207],[85,253],[106,316],[93,365],[46,426],[-3,483],[-85,550]]},
 {name:'Jungle Reach',par:4,emblem:'fig',rule:'Choose a mirrored landing',hint:'Play the wide edge around the logs.',
  len:401,line:[0,-13,-37,-45,-35,-23,13,50],w:45,profile:[.64,.68,.72,1.24,1.38,1.12,.80,.86],
  sand:[[-95,291,12,25,.44],[0,278,10,12,.63],[-5,307,13,10,.37],[45,321,11,22,-1.03],[11,382,11,27,.49]],
  ponds:[],banks:[],guard:[['mosslog',-72,204,6,4],['mosslog',6,251,5,4],['fig',-74,350,11,20]],
  events:[['burrow',-5,186,12],['spore',-87,246,7]],
  props:[['palm',-67,13,55],['fig',52,84,73],['palm',60,156,50],['fig',92,264,79],['hibiscus',74,245,30],['palm',100,366,62],['fig',-153,252,61]],
  falls:[],trail:[[12,-23],[-30,-19],[-44,27],[-58,46],[-86,82],[-102,143],[-131,198]]},
 {name:'Sunken Crown',par:6,emblem:'vinearch',rule:'Fly over the moat',hint:'Reach the golem east of the fairway.',
  len:618,line:[0,-31,-47,-42,-82,-71,-28,19,34],w:44,profile:[.79,1,.86,1.09,.83,.93,.85,.87,.9],
  sand:[[-84,151,13,22,-.3],[-9,219,12,20,.44],[-123,373,16,26,-.5],[17,492,11,18,.34],[1,585,13,21,-.5],[69,571,13,22,.52]],
  ponds:[[128,404,91,124,.17],[-169,307,39,23,.5]],banks:[[315,-.08,12,-76,-190,172]],bridges:['stone'],
  split:[[-23,129,24],[19,187,21],[64,267,30]],
  guard:[['queen',-9,120,10,21],['fig',-36,366,12,19],['queen',-26,517,9,20]],
  events:[['spring',-109,334,13],['golem',64,267,19,-32,457]],
  props:[['vinearch',-85,64,52],['pillar',-119,61,25],['palm',61,99,65],['vinearch',-136,425,67],['tower',-14,647,60],['castle',87,649,61],['wall',20,657,57],['wall',59,657,52],['banner',-15,605,20],['banner',86,604,20]],
  falls:[[-175,312,50],[171,449,53]],trail:[[19,-25],[30,37],[10,93],[-78,101],[-114,164],[-126,246],[-76,298],[-76,338],[-54,386]]}
]
const wildCourses=wildLayouts.map((m,i)=>{
 m.biome=floor(i/3)
 return [m.name,500+m.line.at(-1),150,m.par]
})
const courseName=()=>S.wild?'Wildwood':'Original'
function widthAt(m,t){
 let p=clamp(t,0,1)*(m.profile.length-1),k=min(floor(p),m.profile.length-2)
 return m.w*(m.profile[k]+(m.profile[k+1]-m.profile[k])*(.5-.5*cos(PI*(p-k))))
}

// The camera, collision grid and these brush strokes use the same yard coordinates.
let woodLights=[],fallSpots=[],wildRoad=null,leafDrift=[]
const wildPalette=[
 ['#425f23','#83ad28','#b2d342','#90b637','#689523','#1285a0','#0e5075','#694d34','#ecc276','#c49150','#95602c','#99bd36','#1b381f','#5c8e25','#ffde96','#aaeee8','#1c6787','#243e1d','#294220','#805329','#729d22','#372a21'],
 ['#354825','#80a325','#b4cb3a','#88a92c','#556e22','#166381','#0d3659','#594437','#e7b866','#b2874a','#805236','#8eae2c','#1d3321','#708622','#f7d287','#75d2e8','#124868','#22351b','#2a3920','#69452b','#6a8625','#342126'],
 ['#316125','#88af20','#bbd544','#8db833','#618921','#159195','#0a5671','#734934','#f1c476','#bd8842','#b97837','#99c125','#15391c','#678720','#ffdb95','#9dedce','#116a85','#254413','#223d13','#975922','#7d962c','#432919']
]
function wildBase(i){
 let ty=tee.y,b=map.biome,pal=wildPalette[b].map(hex=>[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)))
 wildRoad=stripDistance(map.trail.map(([x,s])=>[x,s,map.step?4:3.6]))
 let data=c.createImageData(1840,1640),p=data.data
 const turf=terrain,randTile=()=>rand()-.5
 // Textured rough falls into shadow under the tree line. The bands follow the bend.
 for(let j=0;j<1640;j++){
 let y=j-300,mid=route(y),height=ty-y,v=cos(y*.099)*2+sin(y*.043)*4,curve=sin(y*.023)*6,py=j*1840*4
 for(let q=0;q<1840;q++){
 let x=q-420,k=y*TW+x-200,bounds=x>=200&&x<800&&y>=0&&y<TH,g=bounds?turf[k]:0,col=g,off=py+4*q
 let shade=0
 if(!g){
 let gap=max(abs(x-mid)-map.w-12,0,max(-height-5,height-map.len-42))
 shade=-min(30,gap*.35)+v+randTile()*8+cos(floor(x/5)*.37+floor(y/4)*.55)*3.4
 if(gap<130)shade+=4*sin(x*.16+y*.041)+4*cos(x*.07-y*.076)
 shade+=rand()<.16?randTile()*28:0
 }else{
 let n=turf[k-TW],w=turf[k-1],e=turf[k+1],s=turf[k+TW]
 shade=v*.45+randTile()*(g>=5?11:4.2)
 if(g==1){
 let stripe=y*(i==1?.93:.86)+(x-500)*(i==4||i==6||i==2?-.51:.46)+curve-.16*(mid-500)
 col=floor(stripe/(i==1?13:18))&1?1:11
 if(w==4||n==4)shade-=13
 if(s==4||e==4)shade+=8
 if(rand()<.043)shade+=randTile()*16
 }else if(g==2){
 shade+=((floor((x+y)*.057)+floor((x-y)*.057))&1)*7
 if(w!=2||n!=2)col=13;else if(e!=2||s!=2)shade+=15
 }else if(g==3){
 if(w!=3||n!=3||e!=3||s!=3)col=12
 else if(turf[k-2]!=3||turf[k-2*TW]!=3)col=20
 else shade+=((y>>2)&1)*6
 }else if(g==4){
 if(!w||!n||!e||!s)col=17
 else if(n==2||s==2||w==2||e==2)shade+=8
 }else if(g==5||g==6){
 if(n==7||w==7||s==7||e==7)col=15
 else if(n==5&&g==6)shade-=8
 else if(g==6&&sin(y*.73+cos(x*.13))+cos(x*.1+y*.53)>.46)col=16
 shade+=cos(floor(x/5)*.56+floor(y/2)*.19)*5
 if(rand()<.009)water.push([x,y,rand()*6])
 }else if(g==7){
 if(n<5||e<5||s<5||w<5)col=21;else shade+=randTile()*28
 }else if(g===8||g===9){
 if(g==8){
 if(n==9||w==9)col=9;else if(s==9||e==9)col=14
 if(rand()<.11)shade+=randTile()*38
 }else if(w<8||n<8||s<8||e<8)col=21
 else if(n==8||w==8)col=14
 }else if(g===10)shade+=(y%4==0?-37:6)
 }
 let a=pal[col]
 if(!g&&bounds){
 let edge=wildRoad[k]+.37*cos(x/3)+.52*sin(y*.89)
 if(edge<1.7&&(!map.step||floor(height/8)%2==0)){
 a=edge>0?[75,56,33]:edge>-.85?[145,105,57]:b==1?[156,126,90]:[192,148,83]
 shade=randTile()*25+7*cos(floor(x/4)*.69+floor(y/3)*2.1)
 }
 }
 p[off]=a[0]+shade;p[off+1]=a[1]+shade;p[off+2]=a[2]+shade;p[off+3]=255
 }}
 c.putImageData(data,0,0)
}
function wildBridge(r,stone){
 let x=500+r[3],y=round(bank(r,r[3])),h=r[2]+7
 c.save();c.translate(x,y)
 rect(-14,-h-1,29,h*2+3,stone?'#795c47':'#493023')
 if(stone){
 for(let k=0;k<2*h;k+=4)for(let j=-1;j<4;j++){
 let a=clamp(j*8-12+(k%8?4:0),-12,12),b=clamp(j*8-4+(k%8?4:0),-12,12)
 if(a>=b)continue
 rect(a,k-h,b-a,3,pick(['#d0b089','#a68c6c','#bba282','#ac9273']))
 rect(a,k-h,b-a-1,1,'#ebd4a2');dot(a,k-h+2,'#886a52')
 if(abs(k-h)<6)rect(a,k-h,b-a-1,3,'#f5d4953a')
 }
 for(let t=-h;t<=h;t++)for(let sign of [-1,1]){
 let offset=round(2*cos(t/h*PI/2))
 rect(sign==1?8:-10,t,3,1,'#54341966')
 rect(sign*(12+offset)-2,t,5,1,'#514035')
 rect(sign*(12+offset)-1,t,4,1,t%6?'#bb9c81':'#795f49')
 dot(sign*(12+offset),t,'#f1d699')
 }
 }else{
 for(let k=-h;k<h;k+=4){
 rect(-12,k,25,3,pick(['#c5873f','#a36730','#b47639']))
 rect(-12,k,24,1,'#efb669');rect(I(-9,3),k+1,I(2,6),1,'#865432')
 for(let a of [-9,9])dot(a,k+1,'#463431')
 }}
 for(let a of [-1,1]){
 let u=12*a
 if(!stone)rect(u-2,-h-1,5,h*2+3,'#342620')
 if(stone){
 rect(u-2,-h-1,5,1,'#eed093')
 }else{
 rect(u-1,-h,3,2*h,'#8e4c23');rect(u-1,-h,1,2*h,'#dea15a')
 }
 for(let k of stone?[-h,h]:[-h,0,h]){
 rect(u-3,k-5,7,9,'#2f231e');rect(u-2,k-4,5,7,stone?'#766759':'#965330')
 rect(u-2,k-5,5,4,stone?'#d7c49d':'#f2b454');dot(u-1,k-4,'#5c4235',2)
 }}
 c.restore()
}
const forestSets=[
 ['firgreen','firgreen','bluefir','firgreen','cedar','pine7','old','firgreen'],
 ['firgreen','fir','tall','old','web','birch','pine7','cedar'],
 ['palm','palm','fig','broad','palm','grove','fig','umbrella']
]
function wildField(i){
 if(assets[25+i]&&typeof wildScenes!='undefined'){
  // The static ground is baked from the same course data as the shot grid.
  // Keep live water, characters, bridges, paths and hit zones in world space.
  let scene=wildScenes[i],im=assets[25+i],h=im.height
  routeDecor.length=0
  for(let [x,y,r] of scene.a)routeDecor.push({x,y,r})
  wildRoad=stripDistance(map.trail.map(([x,s])=>[x,s,map.step?4:3.6]))
  woodLights=scene.l;fallSpots=scene.f;water=scene.w;leafDrift=scene.d;blooms=[]
  field=make(1840,1640,()=>{
   c.translate(320,300)
   for(let a of [-1,0,1])for(let d of [-1,0,1]){
    c.save();c.translate(a>0?2400:0,d>0?2*h:0);c.scale(a?-1:1,d?-1:1)
    c.drawImage(im,0,0)
    if(a||d)rect(0,0,1200,h,'#0a17253f')
    c.restore()
   }
  })
  return
 }
 let b=map.biome,ty=tee.y,woods=forestSets[b],layer=[],lamps=[],skyRocks=[]
 rand=rng(4081+i*403);water=[];blooms=[];routeDecor.length=0;fallSpots=[];leafDrift=[]
 let props=map.props.map(([pic,x,s,w])=>({pic,x:x+500,y:ty-s,w}))
 const near=(a,x,y,r)=>(x-a.x)**2+(y-a.y)**2<r*r
 function add(pic,x,y,w,solid=false,shade=1){
 layer.push({pic,x:round(x),y:round(y),w:round(w),shade})
 if(solid&&x>=208&&x<=792&&y>=45&&y<=ty+105){
 let off=pic=='palm'?-.19*w:0
 routeDecor.push({x:x+off,y:y-w*.045,r:solid===true?max(3,w*.18):solid})
 }}
 function clear(x,y,r=6){
 if(x<=208||x>=792||y<36||y>ty+109)return true
 if(ground(x,y)||wildRoad[round(y)*TW+round(x)-200]<r+2)return false
 if(near(pin,x,y,36+r)||near(tee,x,y,32+r)||abs(x-500)<34&&y>ty&&y-ty<103)return false
 for(let ob of trees)if(near(ob,x,y,r+ob.r*1.95))return false
 for(let a of features)if(near(a,x,y,r+({cave:53,golem:55,spore:18,springwell:23,spring:26,burrow:16}[a.type]))||a.exit&&near(a.exit,x,y,r+43))return false
 if(props.some(p=>near(p,x,y,r+p.w*.43)))return false
 for(let [fx,fs,w] of map.falls)if(near({x:500+fx,y:ty-fs},x,y,r+w*.46))return false
 return true
 }
 field=make(1840,1640,()=>{
 wildBase(i)
 c.save();c.translate(420,300)
 // Banks, shoals, lily pads and foam.
 for(let y=70;y<ty+30;y+=2)for(let x=233;x<768;x+=3){
 let g=ground(x,y)
 if(g==7&&rand()<.22){
 let r=I(1,4)
 oval(x+1,y+1,r+1,r*.67+1,'#152629')
 oval(x,y,r+1,r*.67+1,pick(['#564335','#4c4640','#645950']))
 oval(x,y-1,r,.67*r,pick(['#98846b','#766d56','#737363','#999074']))
 rect(x-r*.56,y-r*.6-1,r,1,'#d4be92')
 if(rand()<.14)add('rushes',x,y,I(7,12))
 }
 if(g==6&&ground(x-5,y)==6&&ground(x+5,y)==6&&rand()<(b==1?.015:.004)){
 lily(x,y,rand()<.23)
 if(ground(x+7,y+4)==6)lily(x+7,y+4,false)
 }
 }
 for(let [j,r] of map.banks.entries())wildBridge(r,map.bridges[j]=='stone')
 // A loose cut of long grass, dark ground cover and little points of colour.
 for(let count=0;count<25500;count++){
 let x=I(180,820),y=I(42,ty+108)
 if(ground(x,y)||x<201||x>=799||wildRoad[y*TW+x-200]<1)continue
 let yr=(ty-y)/map.len,edge=abs(x-route(y))-widthAt(map,yr),big=edge>14&&rand()<.08
 let q=rand()
 if(big&&clear(x,y,3)){
 let pic=b===2?(q<.28?'hibiscus':q<.59?'bracken':'fern'):q<.69?'fern':q<.87?'bracken':b==1?'roses':'shrub'
 add(pic,x,y,I(8,b==2?24:16),false,.84)
 continue
 }
 let s=rand(),shade=s<.4?'#2235158e':s<.65?'#9ab82d61':'#adc54b47'
 rect(x,y,2,1,shade);if(q<.45){dot(x-1,y-1,shade);dot(x+2,y-2,shade)}
 if(q>.98&&edge<38){
 for(let k=0;k<5;k++){let u=x+I(-5,5),v=y+I(-4,4);if(ground(u,v))continue
 rect(u,v,2,2,'#223916');dot(u,v-1,b==1?pick(['#bd80d5','#e9a0b7','#eba24e']):b==2?pick(['#ef5234','#ff9842']):pick(['#efca40','#ecdfaf']))}
 }
 }
 for(let [x,s,w] of map.falls){
 x+=500
 let y=ty-s
 for(let j=-2;j<=2;j++){
  let xx=x+j*w*.38,yy=y-15-I(1,10),ww=I(29,55)
  if(!ground(xx,yy)&&!ground(xx,yy-ww*.6)&&!ground(xx+ww*.28,yy-ww*.39)&&!ground(xx-ww*.28,yy-ww*.39))
   add(b==1?'slate':'basalt',xx,yy,ww,true,.78)
 }
 add('cascade',x,y+5,w,w*.36)
 fallSpots.push({x,y,w})
 }
 for(let e of features)if(e.type=='cave'){
 for(let k=-3;k<=3;k++)add('slate',e.x+k*19,e.y-29-I(4,20),I(59,87),true,.8)
 for(let d of [-1,1])add('slate',e.x+d*52,e.y+3,41,true,.84)
 }
 // Exposed ridges alternate with groups of tall trees. Preserve fairway shoulders.
 for(let sign of [-1,1]){
 for(let j=-30;j<map.len+68;j+=I(75,149)){
 let n=I(3,6)
 for(let m=0;m<n;m++){
 let y=ty-j-m*16,u=route(y),r=widthAt(map,(ty-y)/map.len),x=u+sign*(r+I(33,53)+sin(m*1.3)*7)
 let pic=b==1?'slate':b==2?'crag':'basalt',w=I(34,59)
 if(clear(x,y,w*.36)&&!ground(x-sign*w*.4,y-19)&&!ground(x,y-24)&&!ground(x-sign*w*.33,y-32)){
 add(pic,x,y,w,true,.91);add('bracken',x+8*sign,y+7,I(11,21))
 }
 }}
 }
 // Depth is painted into the forest floor, leaving full-size hazards unobscured.
 for(let yy=-260;yy<=1385;yy+=41)for(let xx=-426;xx<1450;xx+=46){
 let x=xx+I(-15,15),y=yy+I(-13,13),delta=abs(x-route(y)),deep=x<200||x>800||y<45||y>ty+95
 let w=I(57,94),gap=max(delta-widthAt(map,(ty-y)/map.len),y-ty,150-y)
 if(!deep){
 if(gap<40||!clear(x,y,20)||ground(x,y-34)||ground(x-23,y-25)||ground(x+23,y-25))continue
 if(gap<80&&rand()<.36)continue
 if(gap<98)w=I(47,72)
 }
 let pic=pick(woods)
 if(b==1&&i==5&&rand()<.21)pic='maple'
 if(b==1&&gap>110&&rand()<.1)pic='lilac'
 let dark=deep?.50:clamp(1.08-gap*.0029,.51,1)
 add(pic,x,y,w,!deep,dark)
 if(!deep){
 let dx=x+I(-21,21)
 if(clear(dx,y+6,5))add(b==2&&rand()<.28?'hibiscus':rand()<.6?'bracken':'shrub',dx,y+6,I(15,28),false,dark)
 }
 }
 // A few signature landmarks are hand placed.
 for(let p of props){
 add(p.pic,p.x,p.y,p.w)
 if(p.pic=='fire')lamps.push({x:p.x,y:p.y-p.w*1.02})
 }
 for(let a of [-1,1]){
 for(let k=0;k<7;k++)add(k%3?'rock':'granite',500+a*22,ty-8+k*3,I(4,6))
 add('fire',500+a*24,ty-6,14,3);lamps.push({x:500+a*24,y:ty-20})
 let x=500+a*12
 oval(x,ty+1,2.3,2.1,'#493019');rect(x-2,ty-2,4,4,a==1?'#eb542e':'#fcf1c2');rect(x-2,ty-2,4,1,'#ffdb85')
 }
 for(let k=0;k<13;k++)add('rock',482+3*k,ty+12,I(4,6))
 for(let k=0;k<4;k++){
 rect(488+k,ty+13+k*3,25-k*2,3,'#453c32');rect(488+k,ty+13+k*3,25-k*2,2,k%2?'#9f8256':'#b99b6e')
 }
 for(let k=2;k<map.trail.length-1;k+=5){
 let [u,s]=map.trail[k],x=500+u+(u>0?10:-10),y=ty-s
 if(!clear(x,y,3))continue
 add('fire',x,y,15,3);lamps.push({x,y:y-15})
 }
 layer.sort((a,b)=>a.y-b.y)
 for(let a of layer){
 let {pic,x,y,w,shade}=a,h=w*tile(pic).height/tile(pic).width
 if(w>17){
 oval(x+3,y,w*.42,w*.13,'#09251c53')
 oval(x+1,y,w*.32,w*.074,'#0619267c')
 }
 let sw=round(w*1.28),sh=round(h*1.28)
 let sprite=pixelTile(pic,sw,sh)
 if(shade<.98){
 let step=round(shade*6),key='sun'+pic+sw+'_'+step
 let orig=sprite
 sprite=pixCache[key]??=make(sw,sh,()=>{c.drawImage(orig,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(7,20,29,'+(1-step/6)+')';c.fillRect(0,0,sw,sh)})
 }
 c.drawImage(sprite,round(x-w*.5),round(y-h+2),w,round(h))
 }
 woodLights=lamps
 if(b==1)rect(-420,-300,1840,1640,'#23113025')
 // Turning leaves and fireflies follow the sunny side of the trail.
 for(let k=0;k<64;k++){
 let y=I(122,ty+61),x=route(y)+pick([-1,1])*R(43,135)
 leafDrift.push([x,y,R(0,TAU),R(.31,.87)])
 }
 c.restore()
 })
}
function wildAir(){
 for(let a of woodLights){
 glow(a.x,a.y,22+1.6*sin(clock*4+a.y),'#ffb22299');star(a.x,a.y,1.55,'#fff9b3')
 }
 for(let {x,y,w} of fallSpots){
 for(let j=0;j<22;j++){
 let v=(clock*1.87+j*.73)%1,u=x+w*sin(4.26*j)*.16
 if(j<8)rect(u,y-w*.72+w*.61*v,1,w*.1,'#d4ffff95')
 else dot(u+4*sin(j),y-w*.07-16*v*(1-v),j%2?'#fffceebd':'#b1fcffca',j%3?1:2)
 }
 }
 for(let e of features)if(e.type=='cave'){
 let active=journey?.e===e
 for(let side of [-1,1]){
  let lx=e.x+side*(active?45:S.hole==3?35:29),ly=e.y+6
  pix('fire',lx,ly,14,24,1);glow(lx,ly-14,13,'#ffb62db0')
 }
 if(active)continue
 let x=e.x,y=e.y-16
 glow(x,y,34+3*cos(clock*2),'#aa36ffab')
 for(let k=0;k<13;k++){
 let t=(clock*.45+k*.39)%1
 star(x+sin(k*4.44)*13,y+5-24*t,1+sin(t*PI),'#f7baff')
 }
 }
 if(map.bell){
 let [dx,s]=map.bell,x=500+dx,y=tee.y-s-35
 bronzeBell(x,y)
 if(bellTurn())ring(x,y+10,15+(clock%1)*10,9+(clock%1)*8,'#fff1949f',null,1)
 }
 if(S.hole==6)for(let [pic,u,s] of map.props)if(pic=='banner'){
 let dx=Math.sign(windVector().x)||1
 for(let k=0;k<23;k++)rect(500+u+dx*k,tee.y-s-33+sin(k*.36-4*clock),1,6-k*.21,k%4?'#cf3e21':'#fada94')
 }
}
function wildWeather(){
 if(overview)return
 const breeze=windVector()
 for(let [x,y,h,r] of leafDrift){
 const phase=((clock*r*.24+h)%1)-.5
 let p=screenPos({x:x+phase*breeze.x*5+5*cos(clock*r+h),y:y+phase*breeze.y*5+6*sin(clock*r+h)})
 if(p.x<0||p.x>W||p.y<0||p.y>H)continue
 let l=sin(clock*1.45+h)
 if(l<-.26)continue
 if(map.biome==1){
 glow(p.x,p.y,6+4*l,'#e7fb5562');dot(p.x,p.y,'#f9ee7c',2)
 }else{
 let col=map.biome==2?'#ffd348':'#ffe79f'
 if(S.hole==6){rect(p.x,p.y,6,2,col);rect(p.x,p.y+2,3,1,'#a67420')}
 else{dot(p.x,p.y,col,2);dot(p.x+2,p.y-1,col,1)}
 }
 }
}

// Practice is an isolated round. Its cards, gold and results do not write
// to the tournament slot, even if the window is reloaded on a practice tee.
let parkedRound=null,selectWild=true
function tryHole(i){
 if(titleOpen){parkedRound=titleSave}else if(!S.practice){
 checkpoint()
 parkedRound=read('run',null)||clone({S,screen:'',courseTime,choices,undo})
 }
 newGame(0,0,true,i,[titleOpen?pickHeroes[0]:heroId(),1])
}
function practiceExitName(){return parkedRound?'Return to saved round':'Title screen'}
function leavePractice(){
 let old=parkedRound||read('run',null)
 parkedRound=null
 if(old)restoreRun(clone(old));else showTitle()
}
function wildAtlas(panel){
 let y=panel(1230,796,'Wildwood   •   Practice'),m=W/2
 txt('Pick a hole to play with the starter deck. Your saved round stays where you left it.',m,y+118,18,cream)
 const chapters=['THE HIGH PINES','THE WITCHWOOD','THE RAINFOREST'],hues=['#99e4d0','#f2b5ff','#ffe079']
 for(let j=0;j<3;j++){
 let l=m-579+j*389
 pixelText(chapters[j],l+189,y+169,2,hues[j])
 for(let k=0;k<3;k++){
 let i=j*3+k,a=wildLayouts[i],t=y+195+178*k,hot=zone(l,t,378,166,()=>tryHole(i))
 paperTray(l,t,378,166,hot,false)
 let bw=106,bh=148
 box(l+8,t+8,bw+3,bh+2,hot?'#ffe59c':'#9c7747',5)
 if(assets[34]){
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(assets[34],i%3*300,floor(i/3)*420,300,420,l+10,t+9,bw,bh)
 c.restore()
 }else itemArt(a.emblem,l+62,t+82,78)
 let u=l+131
 txt('0'+(i+1)+'    '+a.name,u,t+29,20,hot?gold:pale,'left',1)
 txt('Par '+a.par+'    •    '+round(hypot(a.len,a.line.at(-1)))+' yd',u,t+58,16,hues[j],'left')
 rule(u,t+78,225)
 let words=a.hint.split(' '),str='',line=0
 for(let s of words){
 let next=str?str+' '+s:s
 if(next.length>27){txt(str,u,t+101+21*line++,15,cream,'left',0,500);str=s}
 else str=next
 }
 txt(str,u,t+101+21*line,15,cream,'left',0,500)
 txt(hot?'Play hole   ›':a.rule,u,t+144,14,hot?gold:fog,'left')
 }
 }
 txt('Select any map to tee off   •   Esc to go back',m,y+757,16,fog)
}
function practiceDone(panel){
 let y=panel(640,531,'Practice complete',false),m=W/2
 txt(course[0]+'    •    Par '+par,m,y+124,22,gold,'center',1)
 txt(P.holed?result(P.strokes-par):'Picked up',m,y+198,45,pale,'center',1)
 txt(P.strokes+' strokes    •    '+signed(P.score)+'    •    '+P.autoPuts+' automatic putt'+(P.autoPuts==1?'':'s'),m,y+254,18,fog)
 btn(m-255,y+305,245,64,'Play again',()=>tryHole(S.hole))
 btn(m+10,y+305,245,64,'Choose a hole',()=>openMenu('atlas'),true)
 btn(m-255,y+386,510,61,practiceExitName(),leavePractice)
 txt('Practice results stay out of your tournament.',m,y+481,16,fog)
}
function hazardKey(){
 let ls=[],wood=trees.filter((a,i)=>!P.broken.includes(i))
 const focuses=points=>points.map(q=>({x:q[0]+500,y:tee.y-q[1],r:max(q[2]||0,q[3]||0)}))
 let waterSpots=focuses(map.ponds)
 for(let r of map.banks)for(let side of [-1,1]){
  let u=r[3]+side*27
  waterSpots.push({x:u+500,y:bank(r,u),r:r[2]+3})
 }
 if(waterSpots.length)ls.push(['waterfall','Water','Lose the ball and take +1',waterSpots])
 if(map.sand.length)ls.push(['bunker','Sand','−40% carry, +40% spread',focuses(map.sand)])
 for(let type of new Set(features.map(e=>e.type))){
 let item={
 rune:['cursedStone','Cursed rune','−1 Focus within 20 yd'],
 cave:['witch12','Witch',S.hole==3?'Five curses this hole':'A driver wakes the witch'],
 golem:['sleeper','Sleeping golem','Throws the ball forward'],
 burrow:['gopher5','Gopher','Hits the ball 25–40 yd back'],
 spore:['poisonCap','Poison mushroom','7 yd • −30% carry, +30% spread'],
 spring:['burst8','Geyser','Sprays every 15 seconds'],
 springwell:['crystal','Quartz','+1 Focus next shot']
 }[type]
 if(item)ls.push([...item,features.filter(a=>a.type===type)])
 }
 for(let kind of new Set(wood.map(t=>t.kind))){
 let group=wood.filter(o=>o.kind===kind),a=group[0]
 let name=kind=='stone'?'Rock':kind=='ward'?'Ward':kind=='log'?'Fallen log':['amaranth','lilac'].includes(a.pic)?'Willow tree':'Tree'
 let effect=kind=='ward'?'Adds a curse on impact':kind=='log'?'Loft clears the trunk':'Can stop a low shot'
 ls.push([({queen:'statue',thorn:'dead',obelisk:'relic'})[a.pic]||a.pic,name,effect,group])
 }
 let x=282,y=153,w=296,h=min(65,floor((H-491)/ls.length))
 frame(x,y,w,72+ls.length*h,false,true)
 txt('Hazard key',x+w/2,y+32,22,gold,'center',1)
 rule(x+18,y+55,w-36)
 for(let [i,[pic,name,effect,objects]] of ls.entries()){
 let v=y+60+h*(i+.5)
 let hot=hit(x+9,v-h*.5,w-18,h)
 function mark(){
 for(let ob of objects){
 let p=screenPos(ob),r=ob.pic=='mosslog'?ob.r*4:ob.type=='cave'&&!ob.r?42:ob.r
 ring(p.x,p.y,max(9,sx*r)+4,max(9,sx*r)+4,'#fff4a4','#fff97038',2,true)
 }
 }
 if(hot){box(x+10,v-h*.5,w-20,h,'#4c4351',5);mark()}
 // Click or tap a row to locate it without changing the aim.
 zone(x+9,v-h*.5,w-18,h,()=>{keyPulse={mark,until:clock+1.55,hole:S.hole}})
 if(pic=='bunker'){
  oval(x+38,v+1,21,13,'#25192a');oval(x+38,v,19,12,'#ac6f33');oval(x+38,v+1,17,10,'#f2ca7d')
  for(let d=0;d<14;d++)dot(x+38+12*sin(3.7*d),v+cos(d)*6,'#cfa159',2)
 }else itemArt(pic,x+39,v,min(48,h-6))
 txt(name,x+73,v-11,17,hot?gold:cream,'left',1)
 txt(effect,x+73,v+11,15,fog,'left',0,500)
 }
 if(keyPulse?.hole===S.hole&&clock<keyPulse.until)keyPulse.mark()
}
let keyPulse=null

// Ground wards share the game's yard coordinates. A resting lie triggers the
// effect once per stroke. Passing through a circle has no collision or cost.
const runeRadius=20
const runeSites={
 wild:{0:[69,207],2:[-40,226],4:[73,261],5:[25,362],8:[-65,427]},
 original:{1:[60,417],2:[55,219],5:[25,206],8:[-48,231]}
}
tiles.cursedStone=[35,312,8,898,911]
let groundRune=null
function setRune(){
 const spot=runeSites[S.wild?'wild':'original'][S.hole]
 groundRune=spot?{type:'rune',i:features.length,x:500+spot[0],y:tee.y-spot[1],r:runeRadius}:null
 if(groundRune)features.push(groundRune)
}
function withinRune(point){
 if(!groundRune||!point)return false
 let dx=point.x-groundRune.x,dy=point.y-groundRune.y
 return dx*dx+dy*dy<=runeRadius*runeRadius+1e-9
}
function runeOutcome(o){
 return !o.putts&&!o.holed&&P.strokes+1+o.penalty<par+5&&withinRune(o.q)
}
function applyRune(p){
 p.rune=withinRune(p.ball)
 if(p.rune){
  p.focus=max(0,p.focus-1)
  p.base=max(0,p.base-1)
 }
}
function drawCurse(e){
 const x=e.x,y=e.y,r=e.r,pulse=.5+.5*sin(clock*2.8),lit=P.rune&&!journey&&!flight
 c.save()
 let thick=clamp(1.8/sx,.45,1.5)
 ring(x,y,r,r,'#341330ce',lit?'#720c8b5f':'#8211a344',thick*2.4)
 ring(x,y,r,r,lit?'#ffbef8':'#f798ff',null,thick)
 ring(x,y,r-1.9,r-1.9,'#ffc2ff97',null,thick*.65,true)
 for(let n=0;n<8;n++){
  let a=n*PI/4+clock*.13
  let u=x+r*cos(a),v=y+r*sin(a)
  dia(u,v,1.74,'#602369');dia(u,v,1.05,'#ffe3ff')
 }
 glow(x,y,16+3*pulse,'#cf51fc84')
 if(lit&&dist(P.ball,e)<12)c.globalAlpha=.58
 pix('cursedStone',x,y,25,25,.54)
 c.globalAlpha=1
 for(let k=0;k<7;k++){
  let f=(clock*.57+.36*k)%1
  c.globalAlpha=sin(f*PI)*.92
  let u=x+cos(k*2.8+f*2.3)*8,v=y-2-14*f
  if(k%2)star(u,v,1.14,'#ffcafb')
  else dot(u,v,'#f275ff',1)
 }
 c.restore()
}
function runeNotice(x,y){
 box(x,y,173,34,'#23112fef',7)
 itemArt('cursedStone',x+19,y+16,26)
 txt('Rune   −1 Focus',x+98,y+16,16,'#f6b1ff')
 zone(x,y,173,34,()=>{},'Move beyond 20 yd to regain normal Focus.')
}

// Each sequence keeps a common foot line. The labeled margins and hero
// illustrations on the walk sheets are outside the animation cells.
function rowTiles(prefix,first,id,x,top,end){
 for(let j=1;j<x.length;j++)tiles[prefix+(first+j-1)]=[id,x[j-1],top,x[j]-x[j-1],end-top]
}
function gridTiles(prefix,id,cols,rows,width=1774){
 let x=Array.from({length:cols+1},(_,i)=>round(width*i/cols))
 rows.forEach(([top,end],i)=>rowTiles(prefix,i*cols,id,x,top,end))
}
const golfers=[
 ['Dwarf','−20% spread','A steady hand, even after the tavern.','#ffc178'],
 ['Giant','+20% distance','The bird does the aiming.','#b6ee80'],
 ['Wizard','6 cards per shot','The sleeve has room for one more.','#d7adff']
]
const heroId=()=>S.heroes?.[S.mode==2?S.side:S.turn]??0
const contactTime=.53
const walks=[
 [[150,325,520,699,887,1061,1245,1435],16,259],
 [[145,331,520,711,903,1094,1290,1489],269,499],
 [[158,338,534,725,911,1101,1298,1493],508,741],
 [[159,341,522,701,894,1070,1260,1436],751,982]
]
for(let r=0;r<4;r++){
 rowTiles('giant',7*r,40,...walks[r])
 rowTiles('dwarf',7*r,42,[144,329,509,701,881,1064,1260,1462],[6,255,498,725][r],[255,498,725,999][r])
 rowTiles('wizard',4*r,38,[546,765,1000,1246,1512],[5,249,469,680][r],[249,469,680,971][r])
 rowTiles('swing2_',4*r,37,[568,790,1025,1261,1515],[9,265,513,739][r],[265,513,739,980][r])
}
gridTiles('swing1_',41,5,[[5,421],[439,852]])
gridTiles('swing0_',43,5,[[5,421],[439,852]])
tiles.wizardPortrait=[37,0,25,552,939]
tiles.wizardToast=[38,0,5,544,966]
gridTiles('pour',44,4,[[0,292],[297,587],[593,885]])
gridTiles('scold',48,4,[[0,292],[297,587],[593,885]])
gridTiles('tipple',45,6,[[0,295],[307,584],[600,875]])
gridTiles('chorus',47,4,[[0,345],[355,707]],2172)
for(let i=0;i<3;i++)rowTiles('party',i*4,46,[1186,1343,1484,1620,1774],[5,302,598][i],[217,502,788][i])
gridTiles('clerk',49,4,[[0,390],[443,833]])
gridTiles('snack',50,4,[[0,415],[443,858]])
gridTiles('umpire',51,4,[[0,430],[512,942]],1536)
// Hands of consecutive throws overlap the nominal grid in the last row.
rowTiles('toss',0,52,[0,264,519,766,1017,1268,1517,1774],0,245)
rowTiles('toss',7,52,[0,262,511,752,995,1246,1496,1774],287,541)
rowTiles('toss',14,52,[0,254,522,770,1025,1279,1530,1774],590,843)
tiles.toss16=[52,527,590,264,253];tiles.toss18=[52,1024,590,272,253];tiles.toss19=[52,1280,590,252,253]
tiles.party4=[46,1201,302,153,200];tiles.party6=[46,1484,302,137,200]
tiles.party7=[46,1629,302,145,200];tiles.party8=[46,1207,598,136,190]
tiles.party10=[46,1488,598,131,190]
tiles.tipple17=[45,1457,600,311,275]
tiles.swing0_8=[43,1062,439,368,413];tiles.swing0_9=[43,1433,439,341,413]
tiles.giant14=[40,158,508,169,233]
tiles.sleeper=[53,12,106,1510,820]
tiles.poisonCap=[55,361,99,814,787]
gridTiles('cloud',54,4,[[69,474],[485,890]],1536)

function actor(x,y,dir,step,size=44){
 const h=heroId(),row=[3,1,0,2][dir],moving=step>=0
 let i=moving?floor(step)%(h==2?4:7):0
 if(h==2&&row==0)i=moving?0:[0,0,0,1,2,2,3,1,0][floor(clock*1.2)%9]
 const key=['dwarf','giant','wizard'][h]+(row*(h==2?4:7)+i)
 let height=size*[.92,1.2,1][h],w=height*tiles[key][3]/tiles[key][4]
 if(h==2&&row==0&&moving)y-=abs(sin(step*PI*.5))*size*.047
 oval(x,y-1,height*.25,height*.07,'#1716265c')
 pix(key,x,y+height*.049,w,height,1)
}
function golfer(b,st,t){
 const size=overview?clamp(sx*16,19,33):clamp(sx*17,38,70)
 if(journey?.mode=='walk'){
  let at=walkPosition(),p=screenPos(at)
  actor(p.x,p.y,at.dir,at.step,size);return
 }
 const h=heroId(),dir=face(st.a.x,st.a.y)
 let {x}=screenPos(stancePoint(P.ball,dir))
 const idle=[0,0,1,1,0,0,0,0][floor(clock*1.23)%8]
 let i=h==2?2:idle
 if(flight){
  const pre=[[0,1,2,3,4,5,6],[0,1,2,3,4,4,5],[2,3,4,5,6,7,8,9]][h]
  const post=[[7,8,9],[7,8,9],[10,11,12,13,14,15]][h]
  i=t<contactTime?pre[floor(t/contactTime*pre.length)]:post[min(post.length-1,floor((t-contactTime)*11))]
 }
 let key='swing'+h+'_'+i
 let height=size*[.98,1.23,1.03][h],width=height*(h==2?tiles[key][3]/tiles[key][4]:.855)
 let sign=b.x<x?-1:1
 // Anchor the club head to the live ball, including a mirrored stance on the bank.
 let offset=h===2?.32:h===1?.245:.292
 let base=b.x-sign*width*offset
 let feet=b.y+height*(h==2?.09:.08)
 oval(base,b.y+1,height*.29,height*.058,'#151a2255')
 c.save();c.translate(round(base),round(feet));c.scale(sign,1)
 pix(key,0,0,width,height,1);c.restore()
}

let titleOpen=false,titleSave=null,pickHeroes=[0,1],pickingPractice=false,pickIndex=0
function showTitle(){
 titleOpen=true;screen='title';titleSave=read('run',null);pickHeroes=[0,1]
 returnStack=[];moveKeys.clear();flight=null;journey=null;buttons=[];down=false;parts=[]
}
function resumeTitle(){
 if(titleSave?.S)restoreRun(clone(titleSave))
 else openMenu('modes')
}
function pickGolfer(practice){
 pickingPractice=practice;pickIndex=0
 if(practice)pickHeroes=[0,1]
 openMenu('golfer')
}
function confirmHero(){
 if(pickingPractice){openMenu('atlas');return}
 if(selectMode>=2&&pickIndex==0){pickIndex=1;return}
 newGame(selectMode,activeGuide,selectWild,-1,pickHeroes)
}
function titleKey(k){
 if(screen=='encyclopedia'&&bookKey(k))return
 if(screen=='title'&&k=='i'){openBook();return}
 if(k=='escape'){if(screen!='title')closeMenu();return}
 const ok=k=='enter'||k==' '
 if(screen=='title'){
  if(ok)resumeTitle()
  else if(k=='n')openMenu('modes')
  else if(k=='p')pickGolfer(true)
  else if(k=='h'||k=='?')openMenu('help')
 }else if(screen=='modes'){
  if(ok||k>=1&&k<=4)chooseMode(ok?0:Number(k)-1)
 }else if(screen=='new'&&ok)pickGolfer(false)
 else if(screen=='golfer'){
  if(k=='arrowleft'||k=='arrowright')pickHeroes[pickIndex]=(pickHeroes[pickIndex]+(k=='arrowleft'?2:1))%3
  if(k>=1&&k<=3)pickHeroes[pickIndex]=Number(k)-1
  if(ok)confirmHero()
 }else if(screen=='atlas'&&k>=1&&k<=9)tryHole(Number(k)-1)
}
function renderTitle(){
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 c.imageSmoothingEnabled=true
 buttons=[];hover='';hoverCard=-1;showHint=''
 // Keep the lettering inside even the narrowest window. Trim only the edges.
 let w=clamp(H*1671/941,W,W*1.245),h=max(H,w*941/1671)
 c.drawImage(assets[39],(W-w)/2,-(h-H)*.17,w,h)
 c.imageSmoothingEnabled=false
 let m=W/2
 for(let i=0;i<40;i++){
  let t=(clock*(.037+.009*(i%5))+i*.618)%1,u=W*((i*.38197+.12)%1)+18*sin(i+4*t),v=H*(.99-.46*t)
  c.globalAlpha=sin(t*PI)**2*(.69+.29*sin(clock*3+i))
  glow(u,v,12,'#ffc04e9a');star(u,v,2+i%3,i%4?'#ffe88c':'#f3b9ff')
 }
 c.globalAlpha=1
 if(screen=='title'){
  let saved=titleSave?.S,yy=H-222
  rect(0,H-284,W,284,grad(0,H-284,0,H,['#170d2900','#120c2980','#0b0924bf']))
  if(saved){
   let caption=(titleSave.screen=='end'?'Results':modes[saved.mode])+'    •    '+(saved.wild?'Wildwood':'Original')+'    •    Hole '+(saved.hole+1)
   box(m-216,yy-48,432,35,'#141127e8',6);txt(caption,m,yy-30,17,cream)
   btn(m-221,yy,442,78,titleSave.screen=='end'?'View results':'Continue',resumeTitle,true,31)
   btn(m-267,yy+99,170,56,'New round',()=>openMenu('modes'),false,20)
  }else btn(m-193,yy,386,78,'New round',()=>openMenu('modes'),true,31)
  btn(m+(saved?-85:-176),yy+99,170,56,'Practice',()=>pickGolfer(true),false,20)
  btn(m+(saved?97:6),yy+99,170,56,'How to play',()=>openMenu('help'),false,20)
  btn(32,H-88,208,54,'Encyclopedia',openBook,false,19,'I')
  ico(audioOn?'sound':'mute',W-84,H-86,()=>{audioOn=!audioOn;storeData('sound',audioOn);tone(510)},audioOn?'Mute':'Sound on')
 }else modal()
 canvas.style.cursor=hover||'default'
}
function chooseGolferPanel(panel){
 let m=W/2
 if(screen=='modes'){
  let y=panel(730,584,'New round')
  let notes=['Nine holes with a cut every third hole','Today’s shuffled deck, shared by every player','Two golfers, one deck, choose the better shot','Separate decks, lowest score wins']
  modes.forEach((v,i)=>{
   let yy=y+115+i*111,hot=zone(m-313,yy,626,93,()=>chooseMode(i))
   tray(m-313,yy,626,93,hot,false)
   itemArt(['flag','crystal','bridge','castle'][i],m-254,yy+46,71)
   txt(v,m-190,yy+30,23,hot?gold:pale,'left',1)
   txt(notes[i],m-190,yy+63,17,fog,'left')
   icon('right',m+269,yy+47,28)
  })
  return
 }
 let multi=!pickingPractice&&selectMode>=2
 let y=panel(1034,676,(multi?'Player '+(pickIndex+1)+'   •   ':'')+'Choose your golfer')
 let selected=pickHeroes[pickIndex]
 for(let [i,[name,bonus,aside,color]] of golfers.entries()){
  let x=m+(i-1)*317,v=y+122
  let hot=zone(x-148,v,296,363,()=>{pickHeroes[pickIndex]=i;tone(329+i*82)})
  tray(x-148,v,296,363,hot,selected==i)
  let pose=floor(clock*1.4)%11
  let pic=i==2?(pose>7&&hot?'wizardToast':'wizardPortrait'):('swing'+i+'_'+(hot?[0,1,2,3,4,4,5,7,8,9,9][pose]:0))
  glow(x,v+132,144,color+(selected==i?'66':'35'))
  itemArt(pic,x,v+135,232)
  txt(name,x,v+283,29,selected==i?gold:pale,'center',1)
  txt(bonus,x,v+325,20,color)
  if(selected==i)activeMark(x+120,v+25)
 }
 txt(golfers[selected][2],m,y+524,19,cream,'center',1)
 if(multi&&pickIndex)btn(m-408,y+568,195,62,'Player 1',()=>pickIndex=0,false,19)
 btn(m-160,y+565,320,68,pickingPractice?'Choose a hole':multi&&!pickIndex?'Player 2':'Tee off',confirmHero,true,24)
}

// A wager is for the next hole. Count committed swings and the selected lie,
// never a preview sample, an Echo alternative, or a discarded scramble ball.
function emptyStats(){
 return {clubs:0,first:-1,last:-1,drives:0,longest:0,maxCast:0,maxRange:0,
   sand:0,rough:0,teeLie:'',short:0,hasPrecision:false,shots:0,finishFocus:0,near:Infinity}
}
function trackSwing(st){
 const a=P.roundStats
 if(!a.shots)a.first=st.club
 a.shots++
 a.last=st.club;a.clubs|=1<<st.club
 if(!st.club)a.drives++
 a.maxCast=max(a.maxCast,P.fx.cast||0)
 a.maxRange=max(a.maxRange,st.travel)
 if(st.short)a.short++
 if(st.travel>=100&&st.radius<=10)a.hasPrecision=true
 a.finishFocus=P.focus
}
function trackLie(o){
 const a=P.roundStats
 if(!P.shotsTaken)a.teeLie=o.label
 if(o.label=='Sand')a.sand++
 if(o.label=='Rough')a.rough++
 if(!o.penalty){
  a.near=min(a.near,dist(o.q,pin))
  a.longest=max(a.longest,dist(o.initial||o.q,P.ball))
 }
}
// IDs 0–5 also identify wagers in pre-13 saves. A payout includes the stake.
const contracts=[
 ['Dry Boots','Avoid water and out-of-bounds penalties.',15,45,'Keep it dry? I doubt it.',()=>!P.hazards],
 ['True Line','Avoid trees, logs, rocks and wards.',20,65,'Bet you clip a tree.',()=>!P.blockedCount],
 ['The Inner Ring','Chip in or earn a one-putt finish.',25,80,'One putt or better. Deal?',()=>P.autoPuts<=1],
 ['Par or Better','Finish at par or under.',25,85,'The pencil is watching.',d=>d<=0],
 ['High Stakes','Finish at least one stroke under par.',30,120,'Show me a birdie.',d=>d<0],
 ['Scholar','Play at least five cards.',15,50,'Five spells. Let’s see it.',()=>P.played>=5],
 ['Old Irons','Take your first swing with an iron.',8,19,'Drivers are too loud.',(d,a)=>a.first===1],
 ['All Three','Swing a driver, an iron and a wedge.',20,60,'You paid for the whole bag.',(d,a)=>a.clubs===7],
 ['No Driver','Complete the hole without a driver.',25,95,'Leave the big stick here.',(d,a)=>a.drives===0],
 ['Tall Order','Land a shot at least 250 yd away before any toss.',22,74,'Past my cousin’s farm, please.',(d,a)=>a.longest>=250],
 ['Clean Socks','Finish without landing in sand or rough.',20,84,'Those socks were white once.',(d,a)=>!a.sand&&!a.rough],
 ['Dune Digger','Land in a bunker and finish at bogey or better.',25,105,'Bring me a bucket of sand.',(d,a)=>a.sand>0&&d<=1],
 ['No Magic','Finish without playing a card.',28,96,'Sleeves up. Both of them.',()=>P.played===0],
 ['Triple Cast','Play three or more cards on a single swing.',12,31,'I can count to three. Usually.',(d,a)=>a.maxCast>=3],
 ['Last Drop','Spend all your Focus on the final swing.',14,42,'Empty glass, empty mind.',(d,a)=>a.finishFocus===0],
 ['Steady Hand','Hit a 100+ yd shot with at most ±10 yd spread.',12,39,'Hold still. The room is moving.',(d,a)=>a.hasPrecision],
 ['Soft Touch','Use a shortened approach and make par or better.',20,72,'Easy now. It’s a tiny flag.',(d,a)=>a.short>0&&d<=0],
 ['Opening Act','Land your tee shot on the fairway or green.',10,28,'Give the crowd a good start.',(d,a)=>['Fairway','Green','In the cup'].includes(a.teeLie)],
 ['Wedge Work','Play your last swing with a wedge.',15,48,'Short clubs for short folk.',(d,a)=>a.last===2],
 ['Bullseye','Stop within 2 yd of the pin before putting.',32,145,'Close enough to smell the cup.',(d,a)=>a.near<=2],
 ['The Eagle','Score an eagle or better.',40,205,'Two under. I’ll buy the barrel.',d=>d<=-2],
 ['Barely Legal','Finish exactly one stroke over par.',18,70,'I like a little suspense.',d=>d===1],
 ['One Club','Use only one club type for the entire hole.',25,100,'The rest are just luggage.',(d,a)=>[1,2,4].includes(a.clubs)],
 ['Quiet Round','Make par or better using at most two cards.',29,115,'Two spells. Save your breath.',d=>d<=0&&P.played<=2],
 ['No Putter','Hole out directly, without an automatic putt.',45,320,'I want to hear the cup sing.',()=>P.autoPuts===0]
]
function dealBets(){
 // One inexpensive option and two different wagers at every stop.
 let pool=contracts.map((_,i)=>i)
 let light=shuffle(pool.filter(i=>contracts[i][2]<=15))[0]
 return shuffle([light,...shuffle(pool.filter(i=>i!==light)).slice(0,2)])
}
function acceptWager(id,patron){
 if(P.contract!=null||!P.sale.bounties.includes(id))return
 checkout(contracts[id][2],()=>{P.contract=id;cheerStart=clock},patrons[patron][0]+' takes your bet.')
}
function toggleApproach(){
 if(flight||journey||screen||!stats().canCheck)return
 if(stats().short){P.approach=false;P.full=false;scouting=false;updateView()}
 else resetAim()
 checkpoint();tone(485,.11)
}

// Wind has its own random stream. Club, card and wager choices therefore do
// not change the weather on later holes, even on a daily challenge.
const bearings=['E','ENE','NE','NNE','N','NNW','NW','WNW','W','WSW','SW','SSW','S','SSE','SE','ESE']
function drawWind(hole,random){
 const roll=random()
 const [lo,hi]=roll<.5?[0,4]:roll<.8?[5,8]:roll<.95?[9,12]:[13,20]
 const mph=lo+floor(random()*(hi-lo+1))
 const bearing=floor(random()*16)
 return {hole,mph,bearing}
}
function setHoleWind(state){
 if(state.wind?.hole===state.hole)return
 state.climate??=state.mode===1?Number(state.date.replaceAll('-','')):state.seed
 const random=rng(state.climate^Math.imul(state.hole+3,0x9e3779b1))
 random();random()
 state.wind=drawWind(state.hole,random)
}
function windVector(w=S.wind){
 const a=w.bearing*TAU/16
 return {x:w.mph*cos(a),y:-w.mph*sin(a)}
}
function windDrift(travel,k){
 // A full 210 yd drive drifts about one yard per mph. The high clubs
 // hang in the air longer relative to their distance. Chips stay short.
 const w=windVector(),exposure=pow(travel/210,1.12)*[1,1.09,1.18][k]
 return {x:w.x*exposure,y:w.y*exposure}
}
function airPoint(a,b,t,bend,scale=1){
 const curve=t*(1-t)*scale
 return {x:a.x+t*(b.x-a.x)-bend.x*curve,y:a.y+t*(b.y-a.y)-bend.y*curve}
}
function windGauge(st){
 const w=S.wind,dx=W-534,y=24,x=dx+42,v=y+40
 const dir=w.mph?bearings[w.bearing]:'Calm'
 const amount=hypot(st.drift.x,st.drift.y)
 const col=w.mph>=13?'#ff946d':w.mph>=9?'#ffcd6a':'#9eecff'
 frame(dx,y,180,80,false,true)
 ring(x,v,26,26,'#996839','#121e30',2)
 ring(x,v,23,23,'#f3c98255',null,1)
 for(let i=0;i<16;i++){
  let a=i*TAU/16
  dot(x+cos(a)*22-1,v+sin(a)*22-1,i%4?'#ae9877':'#ffe8a7',i%4?1:3)
 }
 if(w.mph){
  c.save();c.translate(x,v);c.rotate(-w.bearing*TAU/16)
  poly([-18,-4,1,-4,0,-10,20,0,0,10,1,4,-18,4,-12,0],col)
  poly([-18,4,1,4,0,10,20,0,-12,0],'#32394f65')
  c.restore()
 }else ring(x,v,7,7,col,null,3)
 txt(w.mph+' MPH',dx+82,y+27,19,cream,'left',1)
 txt(w.mph?dir+'  '+amount.toFixed(1)+' yd':dir,dx+82,y+53,15,col,'left')
 zone(dx,y,180,80,()=>openMenu('weather'),w.mph?'Wind blows '+dir+' • '+amount.toFixed(1)+' yd drift for this shot':'Calm air for this hole')
}
function conditions(panel){
 const y=panel(914,705,'Playing conditions'),x=W/2,st=stats()
 const w=S.wind
 txt(course[0]+'     •     '+(w.mph?w.mph+' MPH toward '+bearings[w.bearing]:'Calm')+'     •     '+hypot(st.drift.x,st.drift.y).toFixed(1)+' yd drift',x,y+128,23,gold,'center',1)
 txt('The wind holds for the hole. The arrow points where the ball drifts.',x,y+170,19)
 txt('The aiming ring shows impact. A ball that lands clear can roll 0–8 yards.',x,y+202,18,fog)
 rule(x-383,y+238,766)
 for(let [i,row] of [['LIE','CARRY','SPREAD'],['Tee box','Normal','Normal'],['Fairway','Normal','Normal'],['Rough','−20%','+20%'],['Sand bunker','−40%','+40%']].entries()){
  const yy=y+279+45*i
  if(i&&st.l==['','Tee','Fairway','Rough','Sand'][i])box(x-350,yy-19,700,38,'#ba812531',6)
  for(let j=0;j<3;j++)txt(row[j],x+[-310,12,233][j],yy,i?20:17,i?pale:gold,j?'center':'left',1)
 }
 rule(x-383,y+496,766)
 txt('Cards and equipment that ignore a lie remove both of its penalties.',x,y+533,18,fog)
 btn(x-117,y+588,234,63,'OK',closeMenu,true,23)
}

// Cut paper, curled edges and painted signs are drawn at layout size. Cached
// sheets avoid repainting the paper grain while a character animates.
let onPaper=false
const bookInk='#49291b',bookRed='#902d1e',bookTeal='#115765'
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
 c.font='italic 900 '+size+'px "Avenir Next","Trebuchet MS",Arial,sans-serif'
 c.fillText(value,x,y,maxWidth);c.restore()
}
function paintedButton(x,y,w,h,hot,primary,red=false){
 let a=primary?['#aeebff','#57c0ec','#2788c0','#17669b','#103756']:['#8fc6cf','#478ca2','#2c687f','#214860','#132c40']
 if(red)a=['#ffb373','#e4613f','#b23326','#8a211b','#571812']
 c.save();c.translate(round(x),round(y)+(hot?-1:0))
 const fold=min(6,h*.086),r=min(w*.035,9,h*.14)
 function chip(p,offset){
  c.beginPath();c.moveTo(p,p)
  c.quadraticCurveTo(w*.22,p+fold,w*.37,p+fold*.8)
  c.lineTo(w*.38,p+fold*.8+r*.62);c.lineTo(w*.40,p+fold*.8)
  c.quadraticCurveTo(w*.72,p+fold,w-p,p)
  c.lineTo(w-p-1,h*.26);c.lineTo(w-p-r*.9,h*.32);c.lineTo(w-p-1,h*.33)
  c.lineTo(w-p-1,h*.69);c.quadraticCurveTo(w-p-r*1.5,h*.72,w-p-1,h*.80)
  c.lineTo(w-p,h-p+offset)
  c.quadraticCurveTo(w*.65,h-fold-p+offset,w*.28,h-fold*.83-p+offset)
  c.lineTo(w*.257,h-p-fold*1.42+offset);c.lineTo(w*.25,h-p-fold*.8+offset)
  c.lineTo(p,h-p+offset);c.lineTo(p+2,h*.53)
  c.lineTo(p+r,h*.48);c.lineTo(p+2,h*.46);c.closePath()
 }
 chip(-1,4);c.fillStyle='#361d18';c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#271517';c.stroke();c.fill()
 chip(0,3);c.fillStyle=a[4];c.fill()
 chip(0,0);c.fillStyle=hot?'#fff9be':a[0];c.fill()
 chip(2,0);c.fillStyle=grad(0,0,0,h,[a[1],a[2],a[3]]);c.fill();c.clip()
 poly([0,0,w,0,w*.91,h*.18,w*.99,h*.15,w*.89,h*.24,w*.29,h*.18,w*.23,h*.23,0,h*.16],'#ffffff22')
 poly([0,h*.59,w*.16,h*.73,w*.10,h*.72,w*.15,h*.78,w*.87,h*.82,w,h*.7,w,h,0,h],'#12233533')
 for(let j of [.12,.71,.84])rect(w*j,h*(j<.6?.18:.74),min(24,w*.07),2,'#f0fcff2e')
 if(primary&&w>=146)for(let u of [14,w-14]){dia(u,h*.5,4,'#103856');dia(u,h*.5-1,3,'#ffe1a1')}
 if(hot)rect(0,0,w,h,'#ffffe021')
 c.restore()
}
function sheetBody(w,h){
 let noise=rng((w*913+h)*53)
 c.save();c.translate(36,32)
 function outline(){
  c.beginPath();c.moveTo(1,17);c.lineTo(w-1,17)
  c.lineTo(w-7,h*.19);c.quadraticCurveTo(w-26,h*.208,w-6,h*.23)
  c.lineTo(w-2,h*.48);c.lineTo(w-19,h*.49);c.lineTo(w-2,h*.493)
  c.lineTo(w-8,h*.67);c.lineTo(w-3,h*.77);c.quadraticCurveTo(w-25,h*.79,w-7,h*.81)
  c.lineTo(w-3,h-17);c.lineTo(6,h-17)
  c.lineTo(7,h*.85);c.lineTo(21,h*.843);c.lineTo(6,h*.835)
  c.lineTo(8,h*.68);c.quadraticCurveTo(26,h*.66,6,h*.635)
  c.lineTo(3,h*.42);c.lineTo(13,h*.411);c.lineTo(2,h*.41)
  c.lineTo(9,h*.23);c.quadraticCurveTo(28,h*.201,4,h*.18)
  c.closePath()
 }
 c.save();c.translate(0,9);outline();c.fillStyle='#180e13ae';c.lineWidth=12;c.lineJoin='round';c.strokeStyle='#24131593';c.stroke();c.fill();c.restore()
 outline();c.fillStyle=grad(0,15,0,h-15,['#9e6831','#e7bd71','#f4d59a','#f8dda7','#f6dcaa','#edc981','#985e32'])
 c.strokeStyle='#402518';c.lineWidth=6;c.lineJoin='round';c.stroke();c.fill()
 c.save();c.clip()
 c.strokeStyle='#fff1b79e';c.lineWidth=8;c.stroke()
 c.fillStyle=grad(0,0,w,0,['#7e481e33','#da893805','#fff6cd32','#deb86904','#87451e33'])
 c.fillRect(0,0,w,h)
 for(let j=0;j<650;j++){
  let x=noise()*w,y=noise()*h,size=1+noise()*4
  oval(x,y,size,.67*size,noise()<.5?'#9656220d':'#ffffff19')
 }
 for(let j=0;j<74;j++){
  let x=noise()*w,y=(noise()>.5?h-31-noise()*36:31+noise()*45)
  oval(x,y,noise()*7+1,noise()*2+1,'#7c491523')
 }
 for(let j=0;j<38;j++){
  let x=noise()<.5?noise()*25:w-noise()*25,y=noise()*h
  oval(x,y,noise()*11,noise()*5,'#7b411526')
 }
 c.restore()
 for(let bottom of [false,true]){
  c.save();if(bottom){c.translate(0,h);c.scale(1,-1)}
  c.beginPath();c.moveTo(-19,37)
  c.quadraticCurveTo(-13,-4,9,0)
  c.quadraticCurveTo(w*.49,10,w-9,0)
  c.quadraticCurveTo(w+12,-5,w+20,37)
  c.quadraticCurveTo(w*.52,22,-19,37)
  c.closePath();c.fillStyle=grad(0,0,0,37,bottom?['#654121','#946336','#c99750','#ffe192']:['#ffdc89','#bc8343','#815833','#563317'])
  c.strokeStyle='#472416';c.lineWidth=4;c.stroke();c.fill()
  c.beginPath();c.moveTo(-11,31);c.quadraticCurveTo(-7,5,7,5);c.quadraticCurveTo(w*.52,14,w-8,5);c.quadraticCurveTo(w+6,6,w+12,29)
  c.strokeStyle='#fff3ac62';c.lineWidth=3;c.stroke()
  for(let i=0;i<18;i++)rect(noise()*w,10+noise()*13,noise()*28+6,2,'#643a2230')
  c.restore()
 }
 c.restore()
}
const paperSheets=new Map()
function scrollPanel(x,y,w,h,title,cap=0){
 const id=w+'/'+h
 if(!paperSheets.has(id)){
  if(paperSheets.size>=5)paperSheets.delete(paperSheets.keys().next().value)
  paperSheets.set(id,make(w+72,h+64,()=>sheetBody(w,h)))
 }
 c.drawImage(paperSheets.get(id),round(x-36),round(y-32))
 onPaper=true
 let m=x+w/2,bw=min(cap||w-168,max(360,title.length*19+100,w*.47)),bh=80
 c.save();c.translate(round(m-bw/2),round(y-8))
 poly([-32,22,25,25,22,76,-38,80,-23,53],'#691b18')
 poly([bw+32,22,bw-25,25,bw-22,76,bw+38,80,bw+23,53],'#691b18')
 function path(){
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(bw*.35,8,bw*.69,4)
  c.quadraticCurveTo(bw*.705,16,bw*.72,4);c.lineTo(bw,0);c.lineTo(bw-4,19)
  c.quadraticCurveTo(bw-21,24,bw-6,37);c.lineTo(bw-9,bh)
  c.quadraticCurveTo(bw*.5,bh-12,11,bh)
  c.lineTo(5,50);c.lineTo(16,46);c.lineTo(4,45);c.closePath()
 }
 c.save();c.translate(0,6);path();c.fillStyle='#5a210f80';c.fill();c.restore()
 path();c.strokeStyle='#481713';c.lineWidth=4;c.lineJoin='round';c.stroke()
 c.fillStyle=grad(0,0,0,bh,['#ce4a31','#ad2f22','#941f1b','#721c1b']);c.fill()
 c.clip();poly([0,0,bw,1,bw*.91,12,39,9,10,21],'#ff957650')
 poly([3,52,bw*.32,61,bw*.28,57,bw-5,65,bw,bh,0,bh],'#58161444')
 for(let side of [20,bw-20]){
  dia(side,38,6,'#53201a');dia(side,37,4,'#f4bf60');dia(side-1,36,2,'#ffecae')
 }
 signText(title.toUpperCase(),bw/2,40,34,bw-72,'#fff6dd','#60181b')
 c.restore()
}
function paperTray(x,y,w,h,hot,active){
 const color=active?'#9b3a21':hot?'#835127':'#bc8e50'
 box(x,y+2,w,h,'#65361229',8)
 box(x,y,w,h,color,8)
 box(x+2,y+2,w-4,h-4,active?'#ffefa9':hot?'#fff1b7':'#ffedbf',7)
 box(x+4,y+4,w-8,h-8,grad(0,y,0,y+h,active?['#ffedaf','#f2bf60']:hot?['#fff5ce','#f2d192']:['#ecd099','#e7c18a']),6)
 if(active){rect(x+5,y+9,3,h-18,'#a83820');dia(x+6,y+h*.5,6,'#a83820')}
}

// The Encyclopedia belongs to the local player, independent of the current
// tournament. Entries are written by encounters, never by landing forecasts.
const specimens=[
 ['burrow','Gopher','gopher5','He watched one tournament and decided he could do a better job with his paws.','Sends the ball back 25–40 yd.','Leave room around the burrow for your roll.'],
 ['rune','Cursed rune','cursedStone','The letters are easy to read. Remembering what you meant to cast is the hard part.','Start within 20 yd and lose 1 Focus for that shot.','Fly over the circle and finish outside it.'],
 ['golem','Stone golem','toss7','He has slept through six royal visits. A golf ball in the gravel wakes him every time.','Land in his circle for a free throw down the fairway.','The gold diamond on the map marks his target.'],
 ['spore','Poison mushroom','poisonCap','The cap looks harmless until a boot lands nearby. The cloud smells like yesterday’s stew.','Walk within 7 yd to release its spores.','Next shot has 30% less carry and 30% more spread.'],
 ['cave','Hollow witch','witch12','She takes a dim view of visitors. She takes an even dimmer view of drivers.','Witches Hollow adds five curses for one hole.','Elsewhere a nearby drive makes the next hand cost 1 more Focus per card.'],
 ['springwell','Quartz spring','crystal','A clear spring with a soft hum. The water tastes like lightning.','Rest in the blue circle for 1 extra Focus next shot.','A passing shot leaves the spring undisturbed.'],
 ['spring','Geyser','burst9','Every fifteen seconds the ground has something important to say.','The jet erupts for 3 seconds and deflects a hit 10–15 yd.','Time the crossing for a quiet stretch.'],
 ['water','Water hazard','waterfall','The fish have started a collection of their own. You are a generous patron.','Water takes your ball and adds a penalty stroke.','A water skip can carry you another 30 yd.'],
 ['sand','Sand bunker','bunker','The marshal rakes the bunkers each morning. By noon they are full of little round dents.','Sand cuts carry by 40% and widens spread by 40%.','Sand Wedge or Sandglass cancels both penalties.'],
 ['mosslog','Fallen log','mosslog','The grounds crew calls it a bench. It makes a very poor ramp.','A low shot or a rolling ball can hit the trunk.','An iron or wedge gives you loft to clear it.'],
 ['amaranth','Violet willow','amaranth','The witch hung a hundred purple ribbons here. The willow grew a thousand more.','The trunk guards the split in Witches Hollow.','Aim down either side of the tree.'],
 ['lilac','Lilac willow','lilac','A favorite hiding place of the hollow’s gophers, at least until the blossoms fall.','The trunk can cut a low shot short.','Keep the landing pattern clear of its roots.'],
 ['web','Spinner’s oak','web','A very patient spider has been waiting all season for a hole in one.','The webbed tree catches shots like a solid obstacle.','Missile lets you pass one obstacle.'],
 ['thorn','Briar ward','dead','A tangle of thorns grows out of an old boundary spell. Even the birds walk around it.','A strike stops the ball and adds a curse.','Starfall can break a ward for the rest of the hole.'],
 ['obelisk','Abbey obelisk','relic','Nine names are carved on the stone. The tenth space is the exact size of your scorecard.','A hit puts a curse on top of the draw pile.','Clear Path can bypass two obstacles.'],
 ['queen','Crown sentinel','statue','The queen ordered the guards to hold their ground. That was three centuries ago.','This ward stops a shot and adds a curse.','Use a bypass spell or choose another line.'],
 ['tor','Granite tor','tor','The tallest stone in a field of shorter stones. A local landmark for unfortunate reasons.','A direct hit stops the ball.','Loft the shot or leave the tor to one side.'],
 ['granite','River granite','granite','The falls rounded every edge except the one facing the tee.','The rocks can stop a low flight or a roll.','Allow for the wind when you aim past the edge.'],
 ['crag','Broken crag','crag','A giant once tried to use it as a tee. The top has never been quite the same.','The ledge interrupts a low shot.','Give the rock room on your approach.'],
 ['pile','Scree pile','pile','Count the stones before and after a round. There is always one more.','A rolling ball stops among the rocks.','Leave space for as much as 8 yd of roll.'],
 ['great','Great oak','great','Three caddies once linked arms around this trunk. They needed four more caddies.','A wide trunk can block the direct line.','Try an iron or use a bypass spell.'],
 ['broad','Broadleaf','broad','Its shade attracts every spectator in the valley, including the ones with terrible advice.','A strike ends the flight at the tree.','Watch the obstacle odds as you change your aim.'],
 ['will','River willow','will','The tips of its branches have been fishing longer than the keeper has.','Low shots can strike the trunk.','Choose a line that misses the tree and the bank.'],
 ['dead','Hollow snag','dead','It lost its leaves years ago. It has yet to lose an argument with a golf ball.','This snag stops a shot without adding a curse.','Look for a glowing ring to tell a ward from a snag.'],
 ['pine7','Ridge pine','pine7','An old pine with a very good view of the next tee and a very poor sense of courtesy.','High branches can intercept a low drive.','Use the projected odds to find a clear line.'],
 ['old','Elder tree','old','Nobody agrees on its age. Everybody agrees it was closer to the rough last year.','The trunk can block a low shot.','Check each reflected landing before choosing.'],
 ['firgreen','Pass fir','firgreen','The oldest fir in the pass has seen a thousand drives and stopped a fair few of them.','A direct strike ends your flight early.','Aim around the tree or over it with a lofted club.'],
 ['fig','Strangler fig','fig','Vines have swallowed the old course markers. The marshal keeps putting up new ones.','The jungle canopy can interrupt a drive.','A higher shot helps clear the tree.']
]
let journal=read('encyclopedia',{}),bookPage=-1,bookNews=[],newsUntil=0
if(!journal||typeof journal!=='object'||Array.isArray(journal))journal={}
const seenPage=i=>!!journal[specimens[i][0]]
const seenCount=()=>specimens.filter(([id])=>journal[id]).length
function discover(id){
 const i=specimens.findIndex(s=>s[0]===id)
 if(i<0||seenPage(i))return
 journal[id]={course:course[0],hole:S.hole,wild:!!S.wild,order:seenCount()+1}
 storeData('encyclopedia',journal)
 bookNews.push(i)
}
function recordLie(o){
 if(o.skipped||o.label=='Water')discover('water')
 if(o.event)discover(o.event.type)
 if(o.quartz)discover('springwell')
 if(P.spores)discover('spore')
 if(!o.penalty&&lie(o.q)=='Sand')discover('sand')
 if(!o.penalty&&withinRune(o.q))discover('rune')
 for(let idx of [o.block,...o.broken,...(o.bypassed||[])])if(trees[idx])discover(trees[idx].pic)
}
function openBook(){
 bookPage=specimens.reduce((latest,[id],i)=>journal[id]&&(latest<0||journal[id].order>journal[specimens[latest][0]].order)?i:latest,-1)
 openMenu('encyclopedia')
}
function bookBadge(){
 const x=round(350+(W/2-175-350-168)/2)
 btn(x,27,168,54,'Encyclopedia',openBook,false,17,'Obstacle discoveries   •   I')
 if(!bookNews.length||flight||screen||overview)return
 if(!newsUntil)newsUntil=clock+3.7
 if(clock>newsUntil){bookNews.shift();newsUntil=0;return}
 let i=bookNews[0],w=260,y=122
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
  if(id=='rune'||id=='springwell')glow(x,y,145,id=='rune'?'#a741ffed':'#59fff7eb')
  c.save();c.shadowColor='#2611278c';c.shadowOffsetY=7;c.shadowBlur=8
  itemArt(pic,x,y,w)
  c.restore()
 }
}
function specimenPrint(i,x,y){
 let [id,,pic]=specimens[i],rec=journal[id],im=assets[25+rec.hole]
 c.save();c.translate(x,y);c.rotate(-.053)
 rect(-175,-167,355,355,'#55260f60')
 rect(-181,-181,362,362,'#b88043')
 rect(-179,-179,358,358,'#ffefbe')
 c.save();c.beginPath();c.rect(-163,-163,326,326);c.clip()
 let size=min(284,im.height-4)
 c.drawImage(im,round(600-size/2),round((im.height-size)*.51),size,size,-164,-164,328,328)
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
 const y=panel(1120,698,'Encyclopedia'),m=W/2,x=m-560,n=seenCount()
 if(bookPage<0){
  txt(n+' of '+specimens.length+' discoveries',m,y+111,22,gold,'center',1)
  txt(n?'Select a discovery to read the field notes.':'Meet a hazard on the course or in practice to add its picture here.',m,y+144,18)
  for(let [i,[id,name,pic]] of specimens.entries()){
   let u=x+64+i%7*143,v=y+176+floor(i/7)*103,unlocked=seenPage(i)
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
  btn(m-110,y+598,220,55,'OK',closeMenu,true,21)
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

let sx=2,sy=2,ox=0,oy=0
function screenPos(p){return {x:ox+p.x*sx,y:oy+p.y*sy}}
function worldPos(x,y){return {x:(x-ox)/sx,y:(y-oy)/sy}}
function ring(x,y,w,h,stroke,fill,thick=2,dashed=false){
 c.beginPath();c.ellipse(x,y,max(1,w),max(1,h),0,0,TAU)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=thick;c.strokeStyle=stroke;if(dashed){c.setLineDash([9,7]);c.lineDashOffset=-clock*10}c.stroke();c.setLineDash([])}
}
function label(s,x,y,w=92,col=pale){
 x=clamp(x,w/2+5,W-w/2-5);y=clamp(y,101,H-271)
 box(x-w/2-2,y-19,w+4,39,'#121427',7)
 box(x-w/2,y-17,w,35,'#d39b59',6)
 box(x-w/2+1.5,y-15.5,w-3,32,'#151b32',5)
 txt(s,x,y,18,col)
}
function flag(x,y){
 oval(x+4,y+1,10,3,'#316f394c');oval(x,y,6,2,'#214732');oval(x,y-1,4,1,'#16243a')
 rect(x-1,y-40,3,40,'#55283a');rect(x,y-40,1,40,cream)
 let breeze=windVector(),side=breeze.x<-.01?-1:1
 c.save();c.translate(x,0);c.scale(side,1)
 for(let i=0;i<25;i++){
 let v=y-39+round((.6+S.wind.mph*.12)*sin(i*.29-clock*(2+S.wind.mph*.4))+i*(.23+.012*breeze.y)),h=16-floor(i*.61)
 rect(1+i,v,1,h+1,'#a31c3d');rect(1+i,v,1,max(1,h-2),i<9?'#ff4349':'#ed243e');dot(1+i,v,'#ff9f62')
 }
 c.restore()
 oval(x,y-41,2,2,'#8f483a');oval(x,y-42,2,2,gold);dot(x,y-43,pale)
}
// Twelve angular runes drawn from a common line grid. No dependence on an installed font.
const runes=[
 [[0,5,0,-5,4,-1,0,2]], [[-3,4,-3,-4,3,4,3,-4]],[[0,5,0,-5],[-4,0,0,-5,4,0]],
 [[-3,-4,3,0,-3,4,-3,-4]], [[0,-5,3,0,0,5,-3,0,0,-5]], [[0,5,0,-1,-4,-5],[0,-1,4,-5]],
 [[-3,-5,3,5],[-3,5,3,-5]], [[-3,5,-3,-4,3,0,-3,1,3,5]], [[-3,-4,3,-4,-2,4,3,4]],
 [[0,-5,0,5],[-4,-3,4,2]], [[-3,-5,0,0,-3,5],[3,-5,0,0,3,5]], [[0,4,-3,-2,3,-2,0,4],[0,4,0,-5]]
]
function spellRing(g,r,data){
 c.save();c.translate(g.x,g.y);c.scale(1,Y)
 let size=clamp(r/82,.45,1.13),within=r
 ring(0,0,r,r,'#1a385e91','#14536e38',4)
 if(r<10){ring(0,0,r,r,'#e3ffff',null,2);c.restore();return}
 for(let [u,v] of data.targets)dot(u*r,v*r,'#ff6041a3',max(2.4,r*.036))
 r+=16*size
 c.beginPath();c.arc(0,0,r,0,TAU);c.arc(0,0,within,0,TAU,true);c.fillStyle='#14304cce';c.fill()
 c.shadowBlur=8;c.shadowColor='#00ffff'
 ring(0,0,r,r,'#affeef',null,2.3)
 ring(0,0,within,within,'#83ffff',null,1.4)
 c.shadowBlur=0
 ring(0,0,within-3,within-3,'#e4fffcaa',null,1)
 let n=r<40?12:r<72?20:28
 for(let i=0;i<n;i++){
 c.save();c.rotate(i*TAU/n+clock*.079);c.translate(0,-r+8*size);c.scale(size,size)
 if(i%(n/4)==0){dia(0,0,6,'#ffcc68');dia(0,0,3,'#fff9cc')}
 else{c.strokeStyle=i%3?'#b1fffc':'#fff6ba';c.lineWidth=1.48;c.lineCap='round'
 for(let pen of runes[i%12]){c.beginPath();for(let j=0;j<pen.length;j+=2)c.lineTo(pen[j],pen[j+1]);c.stroke()}}
 c.restore()
 }
 for(let i=0;i<4;i++){
 c.rotate(PI/2);c.save();c.translate(0,-r);c.scale(size,size)
 poly([-9,1,0,-12,9,1,0,12],'#432949');poly([-7,0,0,-10,7,0,0,10],'#ffde7c')
 dia(0,0,5,'#15bfdc');dia(0,-1,2,'#fffde3');c.restore()
 }
 for(let j=0;j<12;j++){let t=(clock*.3+j*2.4),d=r+6+5*sin(t*5);star(cos(t)*d,sin(t)*d,1.5+sin(j+clock*4),'#defbff')}
 c.restore()
}
function cameraStep(dt){
 let a=1-Math.exp(-dt*(journey?8.7:9.8))
 for(let k of ['x','y','z']){cam[k]+=(camGoal[k]-cam[k])*a;if(abs(camGoal[k]-cam[k])<.001)cam[k]=camGoal[k]}
 sx=sy=cam.z;ox=round(W/2-cam.x*sx);oy=round(H/2-cam.y*sy)
}
function boardPos(o,t,st){
 let airborne=flightDuration(o,st)
 if(t>=airborne&&o.rollEnd){
  const k=o.rollTime?1-(1-clamp((t-airborne)/o.rollTime,0,1))**2:1
  const last=o.points.at(-1)
  return {x:last.x+(o.rollEnd.x-last.x)*k,y:last.y+(o.rollEnd.y-last.y)*k}
 }
 const main=max(.1,airtime(st)*o.frac),i=t<=main?0:min(o.points.length-1,1+floor((t-main)/.22))
 const u=clamp(i?(t-main-(i-1)*.22)/.22:t/main,0,1)
 const a=i?o.points[i-1]:P.ball,b=o.points[i]
 return !i?airPoint(a,b,u,st.drift,o.frac*o.frac):{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
}
function ballSprite(p,r=3){magicBall(p,{ballId:orb().id,heat:0},'',0,r)}
function overviewBox(){
 let h=min(345,H-539),w=min(237,round(h*(S.wild?364:310)/(map.len+123))),x=27,y=154
 return {x,y,w,h,scale:(h-16)/(map.len+120)}
}
function minimap(st){
 let {x,y,w,h,scale:l}=overviewBox()
 frame(x,y,w,h)
 c.save();c.beginPath();c.rect(x+6,y+6,w-12,h-12);c.clip()
 c.translate(x+w/2,y+8+l*60);c.scale(l,l);c.translate(-500,-pin.y)
 c.imageSmoothingEnabled=true
 c.drawImage(field,-420,-300,1840,1640)
 c.imageSmoothingEnabled=false

 for(let [index,u] of trees.entries()){
 if(P.broken.includes(index))continue
 if(u.kind=='log'){ln(u.x-u.r*3,u.y+u.r*.5,u.x+u.r*3,u.y-u.r,'#552d1c',9);ln(u.x-u.r*3,u.y,u.x+u.r*3,u.y-u.r*1.5,'#e6ab54',6);continue}
 if(u.pic=='amaranth'||u.pic=='lilac'){oval(u.x,u.y,u.r+3,u.r+3,'#271136');oval(u.x,u.y,u.r,u.r,'#df84ed');continue}
 oval(u.x,u.y,u.r+2,u.r+2,'#24310e');oval(u.x,u.y,u.r,u.r,u.kind=='stone'?'#958b76':u.kind=='ward'?'#a64093':'#31570e');oval(u.x-3,u.y-3,u.r*.72,u.r*.62,u.kind=='tree'?'#75a62f':u.kind=='ward'?'#dc88ff':'#d5c399')}
 for(let e of features){
 if(e.type=='rune'){
  ring(e.x,e.y,e.r,e.r,'#feb0ff','#5f0c7fa8',3)
  dia(e.x,e.y,10,'#41114c');dia(e.x,e.y,7,'#fd9fff');dia(e.x,e.y,3,'#8a1ea1')
  continue
 }
 let col=({springwell:'#8affff',burrow:'#a76b42',spore:'#daff29',spring:'#5eeaff',golem:'#e795ff',cave:'#cb68fe'})[e.type]
 oval(e.x,e.y,9,9,'#302023');oval(e.x,e.y,6,6,col)
 if(e.type=='golem'){
  c.save();c.strokeStyle='#ffd67acc';c.lineWidth=2.5;c.setLineDash([5,6]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.exit.x,e.exit.y);c.stroke()
  c.restore();dia(e.exit.x,e.exit.y,9,'#402521');dia(e.exit.x,e.exit.y,6,gold)
 }
 }
 rect(pin.x-2,pin.y-38,4,40,cream);poly([pin.x,pin.y-40,pin.x+31,pin.y-32,pin.x,pin.y-21],'#f22f26')
 let q=P.ball
 if(!flight&&!journey){
 ln(q.x,q.y,st.goal.x,st.goal.y,'#ffffffbb',2)
 ring(st.goal.x,st.goal.y,st.radius,st.radius,'#cdffff','#0c697a66',3)
 }
 if(scouting){
 let yy=cam.y-(H/2-100)/sx,hh=(H-340)/sx
 rect(365,yy,270,hh,'#edffec20');rect(365,yy,270,3,cream);rect(365,yy+hh,270,3,cream)
 }
 oval(q.x,q.y,10,10,ink);oval(q.x,q.y,7,7,cream)
 c.restore()
 zone(x,y,w,h,()=>{scouting=false;aim({x:500+(mx-x-w*.5)/l,y:pin.y+(my-y-8)/l-60});updateView();checkpoint()},'Aim on the map')
 btn(x,y+h+10,w,40,overview?'Close map':'Full hole',toggleMap,false,16,'M')
 btn(x,y+h+61,w,40,scouting?'Back to ball':'Scout ahead',()=>scouting?returnView():scrollHole(-252),scouting,16,'Scroll or use Page Up / Down')
 if(scouting){
 btn(x+w+11,y+1,58,49,'Up',()=>scrollHole(-235),false,16)
 btn(x+w+11,y+60,58,49,'Down',()=>scrollHole(235),false,15)
 }
}
function toggleMap(){keyPulse=null;scouting=false;overview=!overview;updateView()}
function drawAim(st){
 let b=screenPos(P.ball),g=screenPos(st.goal),dx=g.x-b.x,dy=g.y-b.y,r=st.radius*sx
 let n=max(4,ceil(hypot(dx,dy)/16)),data=predict(st)
 for(let i=0;i<n;i++){
 let t=(i+(clock*.87)%1)/n,{x,y}=screenPos(airPoint(P.ball,st.goal,t,st.drift))
 if(t*hypot(dx,dy)>13&&(1-t)*hypot(dx,dy)>r+8){oval(x,y+1,3,3,'#16412099');dot(x-2,y-2,'#ffffd9',5)}
 }
 if(!overview&&st.travel>=120){
 for(let d=100;d<st.travel-st.radius-8;d+=100){
 let x=b.x+dx*d/st.travel,y=b.y+dy*d/st.travel
 let side=dx<0?1:-1
 box(x+side*35-23,y-11,46,22,'#15341ee3',4);txt(d,x+side*35,y,13,'#fff5ba')
 dia(x,y,5,'#382b18');dia(x,y,3,'#ffda69')
 }}
 spellRing(g,r,data)
 if(dist(st.goal,pin)>6){
 ring(g.x,g.y,10,10,'#25384c',null,4);ring(g.x,g.y,10,10,'#fffffa',null,2)
 rect(g.x-16,g.y-1,32,2,cream);rect(g.x-1,g.y-16,2,32,cream)
 let side=g.x>W*.61?-1:1
 let labelY=max(143,g.y+20)
 if(S.wild||groundRune){
  // Keep the carry label clear of a spray, burrow, landing pool or golem.
  let room=sign=>{
   let u=g.x+sign*(r+84),h=0
   if(u<(overview?637:314)||u>W-300)h+=6
   for(let e of [...features,...trees]){
    let p=screenPos(e),size=({golem:58,cave:45,spring:24,spore:14,burrow:15})[e.type]||e.r*1.55
    if(abs(u-p.x)<54+size*sx&&labelY>p.y-23-size*sx*(e.type=='spring'?2:1.45)&&labelY<p.y+20+size*sx*.46)h++
   }
   return h
  }
  if(room(side)>room(-side))side=-side
 }
 label(fmt(st.travel)+' yd',g.x+side*(r+84),labelY,98,gold)
 }
 let p=screenPos(pin)
 if(p.y>70&&p.y<H-260&&p.x>0&&p.x<W){
 let u=p.x>W*.61?1:-1
 label(fmt(dist(P.ball,pin))+' yd',p.x+u*max(124,onePutt()*sx+65),max(139,p.y-34),98)
 }
}
function statusInfo(){
 let y=(S.practice?197:157)+60+forecast.rows.length*29+(forecast.extra.length?32+forecast.extra.length*29:0)
 if(collapsedOdds)y=S.practice?195:155
 let ls=[]
 if(P.spores)ls.push(['Spores','−30% carry   +30% spread','#c5f875'])
 if(P.hexShot)ls.push(['Witch’s curse','+1 Focus per card','#efbcff'])
 specialRows(ls)
 if(boss&&S.hole!=5)ls.push(['Curse',curse[day],'#e4b9ff'])
 if(stoneGolem&&P.ball.y>stoneGolem.y)ls.push(['Sleeping golem','Land here for a free toss',gold])
 for(let [a,b,col] of ls){
 box(W-243,y,217,60,'#12192ef5',6);txt(a,W-134,y+17,17,col);txt(b,W-134,y+41,15,cream);y+=65
 }
 if(flight||screen)return
 for(let e of features){
 let b=screenPos(e)
 if(b.x<0||b.x>W||b.y<85||b.y>H-249)continue
 let active=hypot(mx-b.x,my-b.y)<max(19,min(59,sx*(e.type=='cave'?48:e.type=='golem'?40:22)))
 if(e.type=='golem'||e.type=='cave')active||=abs(mx-b.x-(e.type=='golem'?13:0)*sx)<sx*39&&my>b.y-55*sx&&my<b.y+9*sx
 if(active){
 let t=({rune:'Cursed rune   •   Start a shot within 20 yd and lose 1 Focus',springwell:'Quartz spring   •   Land here for 1 extra Focus next shot',spore:'Poison within 7 yd   •   −30% carry and +30% spread next shot',golem:'Sleeping golem   •   Land within '+e.r+' yd for a free throw forward',burrow:'Gopher   •   Knocks the ball back 25–40 yd',spring:'Geyser   •   Deflects the ball during an eruption',cave:S.hole==3?'Witches Hollow   •   All five curses fade after this hole':P.awake?'The witch has returned to her cave':'Driver nearby   •   +1 Focus per card next shot'})[e.type]
 let w=t.length*8.7+37,u=clamp(b.x,w/2+20,W-w/2-20),v=clamp(b.y-82,115,H-300)
 ring(b.x,b.y,e.r*sx,e.r*sx,'#ffdd8faa','#ffdc6921',1.5,true)
 box(u-w/2,v-17,w,36,'#141932fa',6);txt(t,u,v,16,pale)
 }
 }
}
function world(){
 let st=stats(),b=screenPos(P.ball),t=flight?clock-flight.start:0
 let marker=journey?eventPoint():P.ball
 c.save();c.translate(ox,oy);c.scale(sx,sy);c.imageSmoothingEnabled=false
 c.drawImage(field,-420,-300,1840,1640)
 if(overview||sx<1.2||W/sx>1620){
 for(let u of [-1840,1840])c.drawImage(field,-420+u,-300,1840,1640)
 }
 for(let [x,y,v] of water){if(y*sy+oy>H||y*sy+oy<0)continue;let a=sin(clock*1.7+v+y);if(a>.77)rect(x+2*sin(clock+v),y,4,1.4,a>.96?'#a4e7f1':'#52b9dc')}

 for(let [i,u] of trees.entries()){
 if(P.broken.includes(i))continue
 let pic=({queen:'statue',thorn:'dead',obelisk:'relic'})[u.pic]||u.pic
 if(u.kind=='log'){
 let near=marker&&dist(marker,u)<24||dist(P.ball,u)<24
 c.globalAlpha=near?.5:1
 oval(u.x,u.y+2,3.45*u.r,1.15*u.r,'#20240d6e');pix('mosslog',u.x,u.y,u.r*7.5,u.r*3.48,.52);c.globalAlpha=1;continue
 }
 let width=u.r*(u.kind=='stone'?3.40:u.kind=='ward'?3.65:3.18),h=width*tile(pic).height/tile(pic).width
 let close=marker&&dist(marker,u)<1.9*u.r||dist(P.ball,u)<1.8*u.r
 if(close)c.globalAlpha=.44
 oval(u.x+3,u.y+4,u.r*1.26,u.r*.95,'#1f351652')
 if(u.kind=='ward')ring(u.x,u.y,u.r+1,u.r+1,'#ea8cff','#742d7655',1.5)
 pix(pic,u.x,u.y,width,h,S.wild?(u.kind=='tree'?.76:.61):.6)
 if(u.kind=='ward'){star(u.x,u.y-7+sin(clock*3+i)*2,4,'#fcadff')}
 c.globalAlpha=1
 }
 for(let e of features){
 if(e.type!='rune'&&!journey&&!flight&&dist(P.ball,e)<26)c.globalAlpha=.54
 drawFeature(e);c.globalAlpha=1
 }
 ambientWorld()
 let pr=onePutt()
 ring(pin.x,pin.y,pr,pr,'#39581a','#edff9148',3/sx)
 ring(pin.x,pin.y,pr,pr,'#fff8cb',null,1.6/sx)
 c.save();c.translate(pin.x,pin.y);let factor=clamp(.27,25/sx/43,58/sx/43);c.scale(factor,factor);flag(0,0);c.restore()
 c.restore()
 weather()
 if(!flight&&!journey&&screen!='pick'){
 if(!scouting)drawAim(st)
 else{
  let pt=screenPos(pin)
  if(pt.y>98&&pt.y<H-260)label(fmt(dist(P.ball,pin))+' yd',pt.x+91,pt.y,96)
  let h=H*.425,pt2=worldPos(W*.5,h)
  let ahead=round(dist(pt2,P.ball))
  ln(W/2-18,h,W/2+18,h,cream,1);ln(W/2,h-18,W/2,h+18,cream,1)
  label(ahead+' yd',W/2+93,h,104,gold)
 }
}
 if(!flight?.roll)golfer(b,flight?.st||st,t,sx)
 if(flight?.roll){
 let a=clamp((t-.15)/.65,0,1),from=flight.from,to=flight.first
 if(t>.91&&P.autoPuts==2){from=flight.first;to=pin;a=clamp((t-.96)/.54,0,1)}
 let k=1-(1-a)**2
 if(a==1&&to==pin){if(!flight.chimed){chord([784,988]);flight.chimed=true}}
 else ballSprite({x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k})
 }else if(flight&&t>contactTime){
 let dt=t-contactTime
 for(let [i,o] of flight.opts.entries()){
 let at=boardPos(o,dt,flight.st),q=screenPos(at)
 if(dt<flightDuration(o,flight.st))for(let j=8;j>=1;j--){let u=screenPos(boardPos(o,max(0,dt-j*.009),flight.st));c.globalAlpha=(9-j)/12;oval(u.x,u.y,max(.7,3.5-j*.33),max(.7,3.5-j*.33),i?aqua:'#fff9c7')}
 c.globalAlpha=1
 let dir=atan2(o.points[0].y-P.ball.y,o.points[0].x-P.ball.x)
 let hit=dt>=flightDuration(o,flight.st)
 if(hit&&o.rollTime){
  let q=screenPos(o.points.at(-1)),u=clamp((dt-flightDuration(o,flight.st))/o.rollTime,0,1)
  ring(q.x,q.y,3+u*9,2+u*5,'#fff1ae9c',null,1)
  ballSprite(at,3.1)
  if(flight.opts.length===1&&!overview){
   const v=screenPos(at)
   const msg='Roll  '+o.rollYards.toFixed(1)+' yd'
   label(msg,v.x+84,v.y+29,123,'#ffedb1')
  }
  continue
 }
 if(hit&&dt-shotDuration(o,flight.st)>.26)magicBall(at,{ballId:flight.st.ballId,heat:0},'',0,3,i>0)
 else magicBall(at,flight.st,hit?'hit':'fly',dir,3.85+1.3*sin(PI*clamp(dt/shotDuration(o,flight.st),0,1)),i>0)
 }
 if(!flight.hit){flight.hit=true;tone(820,.11,0,'triangle',.13,100);tone(1860,.23,.012,'sine',.055,970)}
 }else if(marker&&screen!='pick'){
 if(journey?.mode=='golem'){
  let p=screenPos(marker),k=clamp((journey.t-releaseTime)/1.13,0,1)
  let q=screenPos({x:marker.x,y:marker.y+46*4*k*(1-k)})
  oval(q.x,q.y,5,2,'#20192972')
  for(let i=1;i<=7;i++){
   let a=screenPos(thrownBall({...journey,t:max(releaseTime,journey.t-i*.011)}))
   if(k<1)oval(a.x,a.y,max(1,4-i*.5),max(1,4-i*.5),'#ffefaa99')
  }
  glow(p.x,p.y,16,'#ffe7a888');ballSprite(marker,4.2)
 }
 else if(journey)ballSprite(marker,3)
 else magicBall(marker,flight?.st||st,'ready',0,overview?2.15:clamp(sx*.92,2.3,3.15))
 }
 if(flight&&!flight.roll&&t>contactTime&&t<contactTime+.3){let a=(t-contactTime)/.3;for(let j=0;j<16;j++){let u=j*4.4;c.globalAlpha=1-a;star(b.x+cos(u)*a*50,b.y+sin(u)*a*35,3,gold)}c.globalAlpha=1}
 rect(0,0,W,126,grad(0,0,0,126,['#07112863','#07112800']))
}
let lastTimestamp=0
function render(now){
 let elapsed=lastTimestamp?max(0,(now-lastTimestamp)/1000):0,dt=min(.06,elapsed);lastTimestamp=now;clock=now/1000;ease=1-Math.exp(-dt*22)
 if(titleOpen){renderTitle();requestAnimationFrame(render);return}
 if(!screen)courseTime+=elapsed
 if(!screen&&journey)advanceScene(elapsed)
 if(flight?.roll){
 if(clock-flight.start>=flight.len){flight=null;endHole(true)}
 }else if(flight&&clock-flight.start>flight.len+contactTime+.20)finishFlight()
 cameraStep(dt)
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.imageSmoothingEnabled=false
 buttons=[];hover='';hoverCard=-1;showHint=''
 rect(0,0,W,H,'#10162b')
 let atShop=screen=='reward'||returnStack.includes('reward')
 if(!atShop)world();else shopScenery(dt)
 if(screen!='pick'&&!atShop){
 let old=mx;if(screen||flight||journey)mx=-1000
 if(flight?.roll){
 frame(W/2-206,H-185,412,97,false,true)
 txt(P.autoPuts+' automatic putt'+(P.autoPuts==2?'s':''),W/2,H-150,27,pale,'center',1)
 txt(fmt(yards(P.ball,pin))+' yd from the cup   •   '+onePutt()+' yd circle',W/2,H-114,17,gold)
 }else if(journey){
 if(journey.mode=='hollow')hexOverlay(journey)
 let s=sceneCaption()
 if(s){let w=s.length*11+68;frame((W-w)/2,H-133,w,60);txt(s,W/2,H-103,19,pale)}
 }else{
 top();bottom()
 if(!screen){minimap(stats());if(!flight){oddsPanel();statusInfo();if((S.wild||groundRune)&&overview)hazardKey()}}
 }
 mx=old
 }
 if(screen){buttons=[];hover='';showHint='';modal()}
 if(!screen&&tipUntil>clock&&!journey&&!flight){let w=min(W-40,tip.length*9+64),y=S.wild?H-298:H-320;box(W/2-w/2,y,w,41,'#10152df5',8);txt(tip,W/2,y+20,17,pale)}
 if(showHint){let w=showHint.length*9+40,x=clamp(mx,15+w/2,W-w/2-15),y=my>H-85?my-61:my+35;box(x-w/2,y,w,38,'#10142df5',6);txt(showHint,x,y+18,16)}
 parts=parts.filter(a=>clock-a.start<(a.type=='win'?1.5:.55))
 for(let a of parts){
 let win=a.type=='win',p=(clock-a.start)/(win?1.5:.55)
 for(let j=0;j<(win?100:22);j++){
 let v=j*2.39,r=win?420+150*cos(v*3):74+38*sin(v*4)
 let x=a.x+cos(v)*r*(1-(1-p)**3),y=a.y+(win?355*p*p-170:-90*p)+sin(v)*r*p
 c.globalAlpha=1-p;star(x,y,win?4:3,j%3?a.col:pale)
 }
 c.globalAlpha=1
 }
 canvas.style.cursor=hover||(flight||journey?'wait':screen?'default':'crosshair')
 requestAnimationFrame(render)
}
function resize(){
 let a=window.innerWidth,b=window.innerHeight
 rotated=b>a;if(rotated)[a,b]=[b,a]
 let aspect=clamp(a/b,1.3,2.2)
 W=round(max(1440,900*aspect));H=round(max(900,1440/aspect))
 let d=min(2,window.devicePixelRatio||1)
 canvas.width=round(a*d);canvas.height=round(b*d);canvas.style.width=a+'px';canvas.style.height=b+'px';canvas.style.transform='translate(-50%,-50%)'+(rotated?' rotate(90deg)':'');if(P&&!journey)updateView()
}
function launch(){
 resize()
 showTitle()
 requestAnimationFrame(render)
}

function pointer(e){
 let a=window.innerWidth,b=window.innerHeight
 mx=W*(rotated?e.clientY/b:e.clientX/a);my=H*(rotated?1-e.clientX/a:e.clientY/b)
}
function unlock(){
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume()}catch{}
}
canvas.addEventListener('pointermove',e=>{pointer(e);if(down&&!screen&&!flight&&!journey&&my<H-240)aim(worldPos(mx,my))})
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();if(journey){speedUp=true;return}if(flight||e.button>0||!e.isPrimary)return;unlock();pointer(e)
 let b=buttons.slice().reverse().find(r=>hit(r.x,r.y,r.w,r.h))
 if(b){tone(440,.055,0,'sine',.025);buttons=[];b.fn();return}
 if(screen=='reward'&&P.marketTab<0){marketClick();return}
 if(!screen&&my<H-237){down=true;aim(worldPos(mx,my));canvas.setPointerCapture(e.pointerId)}
})
function release(e){if(down){down=false;scouting=false;updateView();checkpoint()}if(e.pointerType=='touch')mx=my=-999}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
canvas.addEventListener('pointerleave',()=>{if(!down)mx=my=-999})
canvas.addEventListener('wheel',e=>{
 if(screen||flight||journey||e.ctrlKey)return
 e.preventDefault();scrollHole(clamp(e.deltaY*(e.deltaMode==1?29:e.deltaMode==2?350:1)*1.32,-400,400))
},{passive:false})
window.addEventListener('resize',resize)
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||flight)return
 let k=e.key.toLowerCase()
 if(titleOpen){if(!e.repeat){unlock();titleKey(k)}e.preventDefault();return}
 if(journey){if(k==' '||k=='enter'){e.preventDefault();speedUp=true}return}
 if(screen=='encyclopedia'&&e.repeat&&!k.startsWith('arrow'))return
 if(screen=='encyclopedia'&&bookKey(k)){e.preventDefault();return}
 if(k=='i'&&(!screen||screen=='menu'||screen=='reward'&&P.marketTab<0)){if(!e.repeat)openBook();return}
 if(screen=='reward'&&P.marketTab===1){
  if(e.repeat&&!k.startsWith('arrow'))return
  if(keeperKey(k)){e.preventDefault();return}
 }
 if(screen=='reward'&&P.marketTab<0){
 if(['a','w','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){moveKeys.add(k);e.preventDefault();return}
 if(e.repeat)return
 if(['e',' ','enter'].includes(k)){e.preventDefault();let ob=marketNear();if(ob)visit(ob.id);else if(bazaar.x>645)nextHole();return}
 if(k=='n'){nextHole();return}
 }
 if(e.repeat&&!k.startsWith('arrow'))return
 unlock()
 if(k=='p'&&(!screen||screen=='menu')){openMenu('atlas');return}
 if(k=='escape'){if(!screen&&scouting)return returnView();screen?closeMenu():openMenu('menu');return}
 if(screen){if(screen=='pick'&&choices[+k-1])settle(choices[+k-1]);return}
 if(k==' '||k=='enter'){e.preventDefault();swing()}
 else if(k=='q'||k=='e')changeClub(P.club+(k=='e'?1:-1))
 else if(k=='z')revert()
 else if(k=='m')toggleMap()
 else if(k=='d')openMenu('deck')
 else if(k=='b')bagOpen()
 else if(k=='pageup'||k=='pagedown'){e.preventDefault();scrollHole(k=='pageup'?-275:275)}
 else if(k=='home'){e.preventDefault();returnView()}
 else if(k=='h'||k=='?')openMenu('help')
 else if(k=='r'){resetAim();checkpoint()}
 else if(k=='f')toggleApproach()
 else if(+k>=1&&+k<=8)play(+k-1)
 else if(k.startsWith('arrow')){
 e.preventDefault()
 if(k=='arrowup'||k=='arrowdown'){scrollHole(k=='arrowup'?-142:142);return}
 let a=stats().a,v=atan2(a.y,a.x)+(k=='arrowright'?1:-1)*(e.shiftKey?.002:.01745)
 let d=stats().short?stats().travel:dist(P.ball,pin);P.aim={x:P.ball.x+cos(v)*d,y:P.ball.y+sin(v)*d};P.full=false;scouting=false;updateView();checkpoint()
 }
})

window.addEventListener('keyup',e=>moveKeys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{moveKeys.clear();down=false})

const wildScenes=[{"a":[[362.92,440.34,6.66],[384.96,439.2,7.2],[407,441.61,5.58],[429.04,447.65,5.4],[451.08,440.57,9.72],[407,468.39,20.88],[398.96,178.38,6.48],[419.48,182.38,6.48],[440,178.02,7.92],[460.52,179.16,7.38],[481.04,182.7,5.22],[440,207.57,19.44],[621.36,468.75,9],[636.18,464.34,6.66],[651,464.56,5.76],[665.82,467.65,5.4],[680.64,466.75,9],[651,494.25,14.04],[417.92,688.47,6.12],[399.09,607.35,10.62],[402.8,567.71,9.18],[402.52,551.57,9.72],[403.95,535.39,10.44],[448.08,443.84,8.64],[477.96,377.11,7.56],[479.63,155.25,7.02],[480.26,139.11,7.56],[486.39,122.62,9.54],[485.81,106.75,9],[500.18,90.57,9.72],[581.08,687.62,9.54],[579.82,671.48,10.08],[578.59,656.02,7.92],[579.71,604.35,10.62],[593.47,589.42,6.3],[572.26,572.79,8.82],[548.45,556.57,9.72],[647.61,396.44,10.26],[648.58,380.8,8.82],[637.34,365.16,7.38],[621.01,348.35,10.62],[614.35,333.34,6.66],[614.62,317.25,7.02],[584.34,248.34,6.66],[607,231.57,9.72],[648,129.2,7.2],[670.74,112.62,9.54],[659.61,96.62,9.54],[223,61.12,11.52],[265,61.81,12.78],[306,61.26,10.98],[349,65.44,10.26],[402,51.04,15.84],[461,57.84,8.64],[547,59.85,12.6],[575,63.75,9],[617,52.3,10.8],[710,54.12,11.52],[784,77.72,13.14],[217,98.85,12.6],[251,96.77,16.92],[313,115.95,16.2],[358,97.22,15.12],[405,118.36,14.58],[492,100.99,12.06],[672,96.9,12.42],[732,104.63,13.5],[762,109.44,10.26],[219,153.03,11.88],[264,144.45,14.22],[323,154.04,15.84],[369,154.82,16.74],[412,144.26,14.94],[685,159.75,9],[726,138.81,12.78],[766,145.49,14.04],[229,187.49,14.04],[253,199.21,11.16],[309,180.03,11.88],[344,191.04,15.84],[395,185.21,11.16],[680,186.12,11.52],[729,186.91,16.38],[776,180.31,14.76],[232,217.09,15.66],[272,229.45,14.22],[300,227.76,12.96],[362,236.13,15.48],[646,219.21,11.16],[675,227.39,10.44],[732,218.76,12.96],[771,234.76,12.96],[229,258.82,16.74],[269,279.45,14.22],[306,256.31,14.76],[358,263.76,12.96],[619,277.8,8.82],[674,263.35,10.62],[737,282.31,14.76],[779,258.17,11.34],[222,305.08,15.66],[255,301.94,12.24],[315,307.44,10.26],[343,299.3,10.8],[626,302.71,9.18],[676,318.03,11.88],[715,311.35,10.62],[755,300.44,10.26],[219,363.94,12.24],[262,344.76,12.96],[295,349.27,14.94],[346,347.08,11.7],[647,359.9,12.42],[683,345.04,15.84],[729,355.63,13.5],[761,349.63,13.5],[228,387.18,15.3],[256,389.63,13.5],[302,386.91,16.38],[366,382.17,11.34],[403,397.58,13.68],[713,393.44,10.26],[783,402.36,14.58],[231,423.27,14.94],[254,441.91,16.38],[321,442.03,11.88],[341,443,16.02],[634,421.3,10.8],[685,421.85,12.6],[734,446.85,12.6],[785,446.3,10.8],[232,474.09,15.66],[269,471.13,15.48],[310,461.49,14.04],[354,481.04,15.84],[715,470.94,12.24],[778,469.77,16.92],[211,511.04,15.84],[260,515.4,14.4],[304,512.58,13.68],[360,506.85,12.6],[737,525.58,13.68],[764,513.8,12.78],[214,560.21,11.16],[262,563.12,11.52],[317,556.45,14.22],[347,551.08,11.7],[626,546.8,12.78],[672,569.12,11.52],[729,553.72,13.14],[762,549.77,16.92],[211,585.91,16.38],[278,592.09,15.66],[295,603.45,14.22],[369,602.08,11.7],[640,604.13,15.48],[664,593.9,12.42],[727,607.82,16.74],[764,589.26,10.98],[222,631.86,16.56],[273,633.13,15.48],[309,635.95,16.2],[366,641.86,16.56],[620,643.75,9],[677,637.21,11.16],[736,639.95,16.2],[772,651.13,15.48],[208,674,16.02],[267,675.04,15.84],[302,686,16.02],[352,675.85,12.6],[617,673.12,11.52],[690,686.45,14.22],[720,685.13,15.48],[762,665.82,16.74],[254,730.49,14.04],[305,726.31,14.76],[341,723.36,14.58],[545,710.44,10.26],[578,716.8,8.82],[643,719.17,11.34],[677,731.36,14.58],[721,715.95,16.2],[760,717.95,16.2],[447,752.66,9.36],[717,751,16.02],[476,653.37,3],[524,653.37,3],[433,577.33,3],[459,439.33,3]],"l":[{"x":476,"y":640},{"x":524,"y":640},{"x":433,"y":563},{"x":459,"y":425}],"f":[{"x":407,"y":466,"w":58},{"x":440,"y":205,"w":54},{"x":651,"y":491,"w":39}],"d":[[401.8,600,3.68,0.5],[621.76,452,4.76,0.56],[459.85,153,5.82,0.81],[598.55,660,0.4,0.67],[564.85,480,4.58,0.46],[544.81,524,0.66,0.85],[424.44,323,6.15,0.73],[588.81,609,0.02,0.67],[562.34,277,6.19,0.62],[599.94,339,3.14,0.75],[443.9,721,5.08,0.38],[417.34,460,0.72,0.78],[430.29,703,1.84,0.79],[632.52,205,1.44,0.7],[635.81,354,0.84,0.64],[622.29,180,4,0.86],[595.98,702,5,0.4],[439.14,582,4.4,0.73],[434.82,502,2.9,0.41],[457.79,202,0.26,0.4],[452.12,185,4,0.47],[402.22,457,4.77,0.42],[432.43,280,3.02,0.59],[450.16,153,6.17,0.77],[404.45,717,4.46,0.37],[581.89,265,2.49,0.79],[458.94,133,4.4,0.46],[613.57,231,3.19,0.5],[662.05,449,4.69,0.84],[490.6,365,0.91,0.86],[652,335,5.26,0.44],[391.49,539,3.01,0.33],[636.1,151,2.46,0.83],[554.55,644,4.64,0.39],[580.82,310,4.59,0.55],[426.39,390,2.41,0.68],[483.67,130,0.85,0.57],[406.03,338,5.64,0.87],[357.25,559,4.93,0.7],[672.08,380,0.12,0.74],[486.2,401,1.74,0.4],[671.66,348,1.72,0.83],[439.37,695,1.38,0.53],[530.16,558,4.65,0.8],[459.65,379,1.79,0.67],[433.97,250,5.75,0.71],[618.28,479,3.99,0.59],[623.28,179,1.35,0.76],[431.87,563,1.18,0.48],[646.34,364,5.08,0.85],[554.99,665,4.17,0.56],[415.82,473,5.73,0.84],[478.74,404,5.82,0.79],[642.62,180,2.24,0.72],[605.29,625,4.5,0.69],[381.14,617,4.67,0.39],[587.68,488,4.72,0.46],[468.66,220,5.14,0.77],[543.84,693,0.57,0.55],[563.56,643,3.81,0.66],[365.26,556,0.7,0.44],[439.36,124,0.63,0.59],[425.98,477,6.08,0.57],[578.59,560,4.64,0.36]],"w":[[434,192,2.63],[436,195,0.31],[424,196,1.08],[435,205,4.33],[461,209,4.32],[437,212,2.8],[437,214,2.76],[443,215,1.51],[425,222,3.24],[452,222,4.68],[400,453,0.01],[414,453,5.67],[396,455,4],[395,456,3.67],[401,459,0.26],[407,465,4.3],[404,472,1.57],[419,472,3.29],[397,476,0.61],[428,477,0.5],[634,478,3.64],[411,479,4.87],[412,479,1.6],[609,480,4.21],[614,480,5.35],[616,481,4.17],[408,482,0.74],[446,482,3.93],[640,482,0.6],[389,483,0.04],[644,483,0.05],[647,483,4.77],[474,485,3.54],[540,485,0.51],[620,485,0.41],[637,485,4.79],[642,485,0.48],[447,486,1.91],[454,486,2.13],[533,486,4.08],[603,486,2.48],[626,486,1.21],[550,487,5.15],[609,488,0.07],[526,489,4.82],[426,490,4.41],[488,490,4],[579,490,4.33],[475,491,1.35],[532,491,5.41],[613,491,3.59],[553,492,3.52],[568,492,6],[636,493,0.8],[656,493,5.77],[562,495,5.92],[587,495,5.46],[601,495,2.3],[662,496,2.05],[669,496,0.03],[599,498,5.95],[609,498,4.79],[475,500,3.26],[665,502,5.39],[676,505,1.62],[668,506,2.72],[650,508,1.84],[648,512,4.26],[657,519,0.6],[665,519,3.29],[667,523,3.52]]},{"a":[[390,196.89,8.46],[409,196.34,6.66],[428,199.43,6.3],[447,200.52,5.94],[428,224.75,18],[423.6,329.71,9.18],[416.86,314.38,6.48],[406.26,152.62,9.54],[404.1,136.44,10.26],[405.23,120.93,8.28],[416.65,104.75,9],[412.02,89.2,7.2],[411.33,73.25,7.02],[564.4,329.84,8.64],[581.04,298.2,7.2],[571.61,210.2,7.2],[583.04,194.38,6.48],[591.16,82.93,8.28],[614.9,66.89,8.46],[602.77,51.07,7.74],[222,72.3,10.8],[271,62.49,14.04],[307,73.22,15.12],[342,55.18,15.3],[388,62.76,12.96],[553,74.89,8.46],[599,78.3,10.8],[669,55.26,10.98],[731,63.04,15.84],[775,73.72,13.14],[228,118.04,15.84],[274,100.49,14.04],[316,93.67,13.32],[351,98.85,12.6],[436,101.17,11.34],[482,95.39,10.44],[546,93.39,10.44],[579,97.08,11.7],[646,100.99,12.06],[693,95.99,12.06],[728,114.94,12.24],[757,109.54,13.86],[212,145.81,12.78],[264,152.04,15.84],[324,139.09,15.66],[369,135.21,11.16],[403,153.62,9.54],[620,147.71,9.18],[678,158.58,13.68],[731,139.13,15.48],[768,152,16.02],[218,184.82,16.74],[276,180.82,16.74],[317,185.95,16.2],[347,194.53,9.9],[630,187.22,15.12],[691,186.76,12.96],[720,193.58,13.68],[781,188.82,16.74],[216,223.12,11.52],[250,237.63,13.5],[311,222.76,12.96],[361,239.85,12.6],[629,230.03,11.88],[685,241.35,10.62],[723,220.26,10.98],[763,217.91,16.38],[220,256.81,12.78],[266,265.21,11.16],[299,262.03,11.88],[357,257.21,11.16],[395,280.89,8.46],[687,278.26,10.98],[711,277.4,14.4],[766,271.36,14.58],[224,312.36,14.58],[278,301.3,10.8],[324,307.76,12.96],[354,298.17,11.34],[402,314.21,11.16],[581,315.66,9.36],[624,307.57,9.72],[677,302.35,10.62],[710,310.31,14.76],[768,304.85,12.6],[227,339.77,16.92],[269,349.3,10.8],[317,354.4,14.4],[348,353.63,13.5],[391,360.35,10.62],[437,352.71,9.18],[581,364.57,9.72],[623,348.81,12.78],[671,355.58,13.68],[709,365.12,11.52],[783,342.49,14.04],[268,391.86,16.56],[298,383.03,11.88],[544,383.89,8.46],[586,389.26,10.98],[725,388.76,12.96],[756,388.22,15.12],[476,295.37,3],[524,295.37,3]],"l":[{"x":476,"y":282},{"x":524,"y":282}],"f":[{"x":428,"y":222,"w":50}],"d":[[627.01,338,1.1,0.38],[384.29,146,5.45,0.44],[431.4,271,0.23,0.66],[554.73,268,4.75,0.81],[395.74,347,3.59,0.43],[570.83,357,5.38,0.76],[441.66,133,4.18,0.79],[452.63,127,1.35,0.81],[429.47,290,2.73,0.38],[377.8,143,3.34,0.73],[371.76,322,3.35,0.33],[585.74,229,4.11,0.67],[573.57,234,0.35,0.45],[583.59,154,0.3,0.55],[594.17,278,4.79,0.79],[429.47,244,1.15,0.62],[415.51,149,5.18,0.59],[380.51,333,4.89,0.79],[400.42,308,2.76,0.75],[635.77,262,6.09,0.43],[629.54,344,1.87,0.59],[434,203,2.42,0.75],[580.52,207,5.53,0.55],[425.84,177,1.4,0.51],[630.3,339,4.39,0.75],[365.08,164,2.92,0.86],[600.61,330,3.55,0.38],[385.55,214,4.86,0.76],[407.34,187,5.72,0.78],[386.75,195,0.4,0.52],[439.38,260,2.78,0.32],[390.44,141,3.74,0.64],[359.97,170,1.74,0.53],[601.9,218,3.69,0.63],[579.11,190,3.67,0.78],[365.71,314,6.03,0.48],[586.54,125,5.15,0.46],[611.43,329,5.23,0.71],[611.42,265,2.13,0.34],[595.79,295,0.37,0.6],[358.57,220,4.17,0.78],[420.58,181,1.24,0.32],[580.32,229,3.17,0.56],[424.16,262,1.85,0.83],[614.83,229,4.98,0.78],[445.44,210,1.97,0.49],[391.66,301,1.05,0.32],[633.07,316,3.59,0.56],[364.62,198,2.61,0.34],[545.29,232,3.87,0.53],[575.92,193,1.18,0.79],[620.63,146,1.75,0.53],[552,169,3.47,0.36],[448.63,173,3.95,0.84],[402.38,204,3.41,0.55],[555.03,324,5.12,0.61],[616.16,266,4.23,0.47],[451.36,257,6.08,0.59],[395.17,227,5.93,0.41],[596.55,289,5.18,0.7],[594.63,153,2.72,0.67],[591.45,216,2.12,0.73],[607.16,235,2.97,0.72],[624.34,253,3.26,0.35]],"w":[[434,213,0.8],[424,221,3.51],[411,222,4.66],[594,223,2.48],[577,224,3.08],[449,226,1.46],[506,226,1.09],[589,226,2.58],[582,227,0.08],[576,228,1.62],[584,231,3.28],[469,232,0.58],[509,232,5.71],[530,232,3.17],[472,234,0.16],[462,235,3.71],[471,238,2.07],[517,238,2.12],[537,238,1.89],[441,239,0.02],[541,239,3.35],[567,239,3],[469,240,5.33],[512,240,0.78],[419,243,0.8],[571,245,2.77],[584,247,1.6],[449,248,4.49],[427,250,1.72],[461,250,5.59]]},{"a":[[283.92,347.75,9],[305.96,349.57,9.72],[328,348.71,9.18],[350.04,346.53,9.9],[372.08,346.75,9],[328,376.39,20.88],[416.25,725.39,10.44],[420.51,710.2,7.2],[412.13,694.47,6.12],[372.34,618.02,7.92],[358.38,601.71,9.18],[363.24,586.38,6.48],[342.22,486.43,6.3],[352.39,454.47,6.12],[403.45,348.62,9.54],[398.93,332.8,8.82],[412.55,317.02,7.92],[433.13,301.38,6.48],[446.09,259.44,10.26],[468.8,243.48,10.08],[483.9,228.29,6.84],[524.3,122.44,10.26],[507.56,106.84,8.64],[527.69,91.38,6.48],[536.11,75.07,7.74],[573.75,726.43,6.3],[585.49,709.89,8.46],[586.88,694.07,7.74],[563.79,678.2,7.2],[569.82,661.71,9.18],[682.02,190.98,8.1],[697.2,174.62,9.54],[712.39,158.98,8.1],[699.7,95.38,6.48],[708.44,79.07,7.74],[707.31,62.57,9.72],[700.89,46.84,8.64],[213,58.08,11.7],[269,65.03,11.88],[313,72.35,10.62],[355,73.44,14.22],[409,67.03,11.88],[458,64.08,15.66],[482,70.44,10.26],[555,52.21,11.16],[580,75.89,8.46],[633,72.17,11.34],[664,59.03,11.88],[719,77.21,11.16],[782,51.86,16.56],[226,102.18,15.3],[259,101.44,10.26],[305,95.85,12.6],[360,112.76,12.96],[402,108.17,11.34],[444,103.27,14.94],[543,100.12,11.52],[779,108.94,12.24],[224,146.3,10.8],[263,142.09,15.66],[305,148.3,10.8],[342,157.4,14.4],[410,147.44,10.26],[435,149.76,12.96],[509,140.35,10.62],[728,159.66,9.36],[772,138.58,13.68],[221,197.26,10.98],[276,191.03,11.88],[296,192.17,11.34],[346,200.13,15.48],[406,175.45,14.22],[449,187.4,14.4],[496,178.62,9.54],[731,175.71,9.18],[781,180.22,15.12],[210,215.95,16.2],[277,228.26,10.98],[298,229.94,12.24],[355,235.9,12.42],[411,239.77,16.92],[451,222.75,9],[674,226.84,8.64],[736,223.63,13.5],[758,223.72,13.14],[211,257.85,12.6],[255,274.76,12.96],[299,276.26,10.98],[360,280.17,11.34],[408,279.52,9.9],[739,255.95,16.2],[784,272.45,14.22],[218,314.67,13.32],[269,313.39,10.44],[321,314.95,16.2],[352,312,16.02],[397,302.84,8.64],[719,313.99,12.06],[773,305.67,13.32],[231,359.36,14.58],[269,339.85,12.6],[730,350.99,12.06],[784,353.21,11.16],[229,402.72,13.14],[257,387.44,10.26],[731,386.26,10.98],[781,402.77,16.92],[214,426.63,13.5],[265,429.45,14.22],[720,420.58,13.68],[763,424.95,16.2],[232,485.77,16.92],[249,464.36,14.58],[686,470,16.02],[731,471.21,11.16],[775,473.26,10.98],[229,525.26,10.98],[249,503.9,12.42],[308,528.35,10.62],[619,526.8,12.78],[678,524.49,14.04],[723,507.99,12.06],[759,503.18,15.3],[215,565.39,10.44],[261,555.36,14.58],[305,550.17,15.3],[347,562.89,8.46],[645,555.09,15.66],[663,568.21,11.16],[732,558.27,14.94],[783,564.94,12.24],[210,602.54,13.86],[265,595.82,16.74],[297,601.8,12.78],[341,606.75,9],[571,602.21,11.16],[638,605.76,12.96],[688,596.4,14.4],[734,605.58,13.68],[771,598.17,11.34],[221,645.27,14.94],[256,650.94,12.24],[318,625.95,16.2],[345,643.08,11.7],[643,625.91,16.38],[679,635.35,10.62],[709,648.22,15.12],[784,647.3,10.8],[222,685.35,10.62],[275,688.91,16.38],[299,670.4,14.4],[342,674.45,14.22],[592,683.8,8.82],[624,679.35,10.62],[678,669.72,13.14],[712,687.91,16.38],[783,669.91,16.38],[232,708.49,14.04],[262,725.13,15.48],[307,725.13,15.48],[350,709.44,10.26],[396,716.66,9.36],[625,725.26,10.98],[668,729.49,14.04],[727,713.18,15.3],[768,732.36,14.58],[211,767,16.02],[256,749.12,11.52],[298,771.54,13.86],[367,760.72,13.14],[440,756.89,8.46],[589,767.8,8.82],[638,775.3,10.8],[668,762.49,14.04],[730,771.17,11.34],[758,752.08,11.7],[541,790.39,10.44],[476,691.37,3],[524,691.37,3]],"l":[{"x":476,"y":678},{"x":524,"y":678}],"f":[{"x":328,"y":374,"w":58}],"d":[[456.55,708,2.84,0.69],[560.85,401,4.69,0.68],[504.88,232,2.37,0.54],[527.32,577,2.19,0.81],[304.38,526,6.27,0.82],[563.99,316,5.28,0.83],[446.07,745,2.01,0.72],[373.56,752,0.05,0.42],[360.49,406,6.27,0.6],[580.33,570,1.91,0.85],[477.49,511,0.36,0.36],[387.37,521,2.5,0.82],[368.93,583,0.48,0.5],[407.86,312,5.66,0.85],[546.28,410,6.02,0.52],[627.26,693,2.88,0.45],[379.05,350,3.29,0.61],[669.54,155,0.27,0.58],[535.75,338,2.49,0.43],[643.65,206,2.29,0.72],[581.17,265,1.62,0.36],[481.14,277,5.26,0.74],[361.81,534,2.74,0.79],[654.73,198,1.82,0.48],[720.32,126,0.84,0.61],[353.16,586,1.75,0.58],[555.03,516,2.69,0.42],[369.54,633,2.69,0.77],[322.79,579,3.15,0.45],[605.55,727,2.61,0.68],[556.92,704,3.22,0.35],[382.32,742,4.8,0.53],[581.42,431,1.01,0.53],[508.93,430,3.7,0.78],[550.92,468,1.84,0.61],[581.87,665,1.75,0.35],[358.24,418,0.49,0.55],[642.48,190,0.17,0.72],[333.14,555,1.31,0.55],[353.69,543,3.42,0.36],[604.11,700,3.36,0.66],[563.55,545,2.69,0.8],[747.89,141,2.28,0.6],[514.39,505,5.77,0.47],[385.97,596,3.68,0.86],[453.29,292,2.02,0.34],[353.03,580,5.2,0.48],[365.95,692,4.92,0.72],[465.25,293,5.99,0.7],[331.77,484,1.83,0.59],[451.77,689,4.29,0.79],[500.32,590,3.35,0.6],[542.27,580,4.93,0.77],[701.57,201,2.57,0.41],[388.44,434,1.96,0.62],[369.13,328,1.73,0.5],[623.01,672,5.44,0.81],[688.46,214,2.73,0.67],[455.66,711,4.54,0.6],[544.04,367,2.67,0.4],[616.34,693,1.47,0.73],[666.37,187,3.86,0.39],[530.68,465,5.63,0.34],[530.29,607,4.22,0.5]],"w":[[606,209,1.96],[584,210,3.74],[603,210,5.44],[608,212,2.01],[614,213,4.46],[556,218,3.63],[574,220,5.13],[553,222,4.41],[579,223,0.1],[595,223,1.16],[608,223,0.97],[619,223,5.5],[630,223,2.52],[592,226,2.56],[635,228,3.14],[583,229,4.07],[609,229,1.65],[578,230,2.56],[585,230,3.66],[581,232,4.05],[616,232,1.26],[551,233,1.03],[560,233,2.54],[587,233,2.14],[591,233,2.79],[629,233,3.85],[544,234,5.93],[602,235,1.62],[544,238,3.14],[576,238,4.89],[585,238,4.16],[586,239,0.07],[583,240,4.67],[646,240,2.17],[556,241,5.95],[547,242,5.15],[570,242,5.17],[578,243,3.36],[644,244,1.61],[609,245,1.49],[603,246,2.17],[613,246,2.55],[619,246,3.9],[608,247,3.86],[649,248,1.41],[602,249,2.87],[604,249,1.12],[580,250,3.09],[651,250,4.33],[562,251,0.7],[595,251,4.76],[538,252,0.61],[540,252,1.6],[558,253,3.27],[654,254,3.18],[572,255,3.43],[595,256,3.9],[553,257,0.52],[605,257,0.01],[572,258,2.46],[585,258,4.85],[643,258,5.3],[611,259,0.84],[641,260,5.99],[520,261,5.29],[530,261,4.59],[647,262,0.64],[660,262,4.52],[601,264,0.14],[622,264,2.02],[598,265,3.9],[601,265,2.08],[603,266,3.79],[627,267,5.31],[574,268,5.58],[647,268,1.85],[525,269,2.85],[544,269,1.54],[577,269,2.38],[629,269,5.53],[530,270,2.87],[549,270,2.42],[575,270,4.74],[595,270,2.02],[645,270,0.41],[632,271,0.91],[534,272,4.77],[651,272,1.61],[631,273,4.42],[574,274,2.74],[544,275,4.95],[619,275,2.36],[569,277,0.82],[674,277,5.41],[541,279,5.41],[545,279,3.33],[584,280,3.51],[642,280,5.6],[547,282,1.27],[658,282,1.1],[679,282,2.33],[662,283,3.57],[670,283,0.85],[543,284,2.42],[645,284,5.49],[574,285,2.01],[565,286,3.43],[613,286,0.05],[589,287,5.46],[674,287,2.94],[642,288,0.3],[628,289,0.37],[524,290,2.91],[528,290,4.9],[570,290,1.21],[652,290,1.8],[657,290,5.38],[616,291,2.56],[618,291,3.27],[638,291,4.84],[648,291,2.83],[635,293,0.96],[551,295,0.31],[555,295,5.13],[589,295,1.33],[604,296,4.29],[668,296,5.45],[605,297,1.12],[635,297,5.99],[658,298,2.82],[603,299,4.67],[642,299,5.46],[545,300,5.6],[643,300,5.53],[540,303,1.1],[648,303,2.94],[661,303,5.94],[662,303,3.6],[565,304,3.15],[529,305,0.85],[643,305,4.26],[654,305,5.71],[555,307,1.57],[649,309,5.77],[534,310,2.17],[534,312,0.89],[670,313,1.31],[536,314,2.07],[537,315,4.38],[574,315,2.05],[673,315,0.37],[573,316,2.43],[635,316,4.43],[543,317,0.34],[565,317,1.99],[580,317,4.5],[628,317,2.32],[656,317,2.97],[576,318,1.97],[583,318,4.48],[585,318,5.44],[668,321,3.2],[541,322,4.29],[548,322,0.1],[590,323,4.75],[611,325,3.25],[612,326,0.13],[557,327,4.09],[572,327,3.79],[653,327,1.84],[609,328,5.98],[631,328,3.29],[637,328,5.11],[648,328,1.68],[582,330,3.03],[660,332,3.48],[562,334,4.25],[631,334,0],[541,335,3.04],[613,335,3.92],[635,336,1.87],[534,337,5.74],[556,337,3.02],[549,338,1.22],[605,339,5.73],[603,340,4.27],[612,340,0.9],[524,341,0.57],[562,341,0.59],[576,341,4.31],[616,341,2.74],[602,344,0.79],[653,344,4.92],[523,345,3.44],[568,346,5.54],[577,346,5.91],[586,346,3.29],[634,346,2.16],[586,347,4.34],[634,347,4.04],[599,348,0.45],[522,350,0.07],[592,350,1.35],[590,351,0.79],[677,351,5.85],[540,352,3.08],[600,353,5.85],[346,356,1.4],[578,356,4.06],[358,357,2.11],[543,357,2.34],[557,357,5.17],[568,357,0.08],[650,358,5.31],[354,359,5.17],[590,359,1.63],[357,360,3.73],[581,360,3.11],[552,361,5.24],[623,362,3.84],[326,363,1.46],[616,363,2.46],[567,364,1.75],[347,365,2.09],[533,365,3.44],[658,365,1.41],[524,366,3.92],[649,366,0.71],[526,367,1.5],[341,368,3.34],[565,368,2.86],[606,368,2.14],[618,368,3.61],[340,369,2.08],[358,369,4.94],[325,370,5.92],[327,370,5.38],[632,370,0.24],[315,371,0.26],[334,371,1.7],[647,371,2.53],[658,371,1.27],[351,374,4.65],[321,375,4.71],[544,375,0.03],[559,375,1.32],[596,375,3.68],[349,376,4.45],[319,377,4.8],[344,377,2.29],[569,377,4.87],[606,377,2.59],[671,378,5.67],[545,380,0.91],[310,381,1.93],[338,381,4.02],[549,381,3.44],[643,381,1.85],[662,382,2.82],[666,382,2.13],[660,383,0.47],[339,384,5.78],[361,385,4.63],[321,387,0.11],[359,387,4.21],[338,388,5.37],[339,388,3.45],[360,388,0.02],[587,388,1.81],[626,388,1.27],[644,388,2.06],[672,388,4.09],[322,389,1.78],[581,389,1.52],[597,389,4.95],[336,391,1.87],[536,391,1.74],[564,391,4.12],[627,391,2.01],[304,392,3.24],[587,392,4.25],[660,392,3.21],[322,393,2.28],[573,393,5.9],[574,393,2.65],[569,394,3.9],[634,394,4.47],[342,395,5.07],[320,397,4.79],[600,397,5.19],[571,398,3.5],[351,399,1.3],[361,400,3.61],[656,400,4.59],[570,401,0.44],[634,401,3.73],[339,402,2.26],[523,402,4.85],[528,402,0.77],[630,402,5.99],[315,403,3.72],[552,403,1.51],[608,403,4.3],[300,404,2.43],[538,404,5.55],[305,405,5.13],[328,406,3.91],[518,406,2.25],[644,406,5.44],[659,406,1.3],[666,406,4.29],[672,406,5.22],[327,407,2.24],[302,408,1.92],[332,408,3.83],[358,408,3.17],[320,409,1.13],[533,409,2.75],[660,409,0.3],[661,409,4.62],[307,411,0.42],[570,411,4.5],[582,412,2.8],[625,412,3.62],[654,412,2.2],[546,416,0.43],[629,416,1.29],[552,417,5.24],[511,418,4.86],[589,418,2.7],[319,419,3.25],[556,420,4.88],[631,420,3.56],[657,420,1.2],[532,421,0.19],[591,421,5.12],[346,422,0.93],[509,422,1.22],[514,422,3.28],[594,422,0.01],[622,423,4.9],[301,424,2.12],[336,424,0.62],[312,425,0.88],[514,425,1.38],[593,425,1.32],[295,426,3.89],[544,426,5.97],[581,426,1.51],[295,428,0.3],[548,428,2.64],[553,428,2.09],[628,428,5.3],[295,429,5.11],[558,429,1.2],[512,430,5.99],[621,430,3.06],[530,431,4.7],[325,432,3.23],[628,433,0.24],[588,435,4.73],[541,436,3.11],[537,437,3.34],[575,437,1.07],[535,438,1.2],[550,438,3.65],[300,439,5.44],[576,439,5.93],[587,439,4.12],[637,439,5.72],[293,440,2.83],[294,440,0.15],[311,440,3.04],[597,440,1.35],[641,440,1.97],[297,441,0.08],[520,441,0.68],[561,441,4.87],[624,441,5.41],[644,441,4.46],[295,442,2.14],[642,442,0.73],[330,443,3.38],[555,443,1.73],[587,443,1.79],[305,445,1.68],[591,445,0.99],[298,446,3.4],[308,446,1.53],[533,447,5.07],[652,447,2.66],[327,449,3.5],[597,449,3.49],[618,449,5.15],[313,450,1.43],[529,450,2.43],[535,450,4.38],[616,450,2.25],[564,451,0.3],[591,452,2.24],[621,452,3.33],[630,452,3.41],[571,453,2.7],[594,453,2.86],[314,455,1.07],[332,455,0.53],[336,455,2.61],[570,455,0],[573,455,3.07],[527,456,4.61],[612,457,2.01],[618,457,5.87],[335,458,4.39],[635,459,0.88],[312,460,1.23],[329,460,5.46],[620,461,3.63],[556,462,4.09],[522,465,2.49],[609,465,0.5],[326,466,2.48],[611,466,0.35],[318,467,4.42],[554,467,1.14],[564,468,0.32],[593,469,3.45],[624,470,4.58],[543,471,4.88],[564,471,0.9],[578,471,1.33],[563,472,0.34],[530,474,1.97],[566,474,4.49],[539,476,1.11],[575,477,5.14],[566,480,5.89],[593,480,5.36],[550,483,2.64]]},{"a":[[564.24,356.02,7.92],[603,354.38,6.48],[622.38,359.71,9.18],[641.76,357.47,6.12],[603,381.71,18.36],[550,273.4,14.4],[569,260.54,13.86],[588,274.45,14.22],[607,274.94,12.24],[626,266.76,12.96],[645,261.3,10.8],[664,266.9,12.42],[555,314.15,7.38],[659,314.15,7.38],[421.25,602.11,7.56],[414.51,585.43,10.26],[428.65,569.71,9.18],[578.75,602.07,7.74],[588.49,585.39,10.44],[586.41,569.57,9.72],[606.35,452.47,6.12],[571.7,205.07,7.74],[580.48,188.39,10.44],[582.05,173.43,6.3],[583,124.07,7.74],[591.74,107.35,10.62],[582.61,91.53,9.9],[572.19,76.16,7.38],[211,57.91,16.38],[250,59.13,15.48],[322,60.04,15.84],[349,76.39,10.44],[499,69.66,9.36],[546,66.44,10.26],[599,56.08,11.7],[646,53.85,12.6],[686,76.86,16.56],[729,76.17,11.34],[767,78.03,11.88],[227,111.54,13.86],[263,111.63,13.5],[306,96.4,14.4],[354,93.27,14.94],[621,114.9,12.42],[667,103.22,15.12],[736,94.44,10.26],[771,110.04,15.84],[269,157.72,13.14],[319,158.45,14.22],[356,150.9,12.42],[584,144.21,11.16],[645,149.03,11.88],[684,137,16.02],[725,153.99,12.06],[759,158.12,11.52],[228,193.44,10.26],[253,197.12,11.52],[313,178.44,10.26],[623,177.35,10.62],[692,198.04,15.84],[715,178.17,11.34],[776,178.58,13.68],[227,240.91,16.38],[258,234.58,13.68],[319,218.31,14.76],[348,222.44,10.26],[631,226.71,9.18],[679,239.36,14.58],[726,237.08,11.7],[759,241.13,15.48],[231,272.17,11.34],[272,279.45,14.22],[319,263.04,15.84],[364,268.12,11.52],[682,256.36,14.58],[732,275.26,10.98],[755,282.76,12.96],[212,304.58,13.68],[262,302.17,11.34],[319,306.94,12.24],[344,322.71,9.18],[725,311.95,16.2],[760,303.36,14.58],[213,358.4,14.4],[252,363.08,11.7],[296,359.85,12.6],[720,346.22,15.12],[770,341.95,16.2],[216,379.76,12.96],[253,402.22,15.12],[322,394.21,11.16],[669,392.35,10.62],[724,387.21,11.16],[768,389.22,15.12],[216,436.63,13.5],[275,426.08,11.7],[310,426.58,13.68],[683,423.18,15.3],[723,428.91,16.38],[771,432.04,15.84],[254,475.91,16.38],[322,468.36,14.58],[357,479.09,15.66],[666,466.35,10.62],[732,463.63,13.5],[778,463.58,13.68],[218,515.8,12.78],[267,511.45,14.22],[307,520.77,16.92],[352,517.21,11.16],[664,528.72,13.14],[739,507.39,10.44],[784,518.82,16.74],[233,562.3,10.8],[264,556.03,11.88],[324,563.35,10.62],[362,565.27,14.94],[408,556.62,9.54],[646,565.72,13.14],[691,543.8,12.78],[726,557.43,10.26],[764,544.99,12.06],[217,606.21,11.16],[259,602.36,14.58],[307,594.72,13.14],[353,597.72,13.14],[389,591.89,8.46],[591,608.89,8.46],[641,604.94,12.24],[676,593.76,12.96],[716,601.72,13.14],[785,606.95,16.2],[222,627.82,16.74],[252,647.4,14.4],[305,647.72,13.14],[345,641.12,11.52],[460,638.76,12.96],[620,632.53,9.9],[684,641,16.02],[730,632.85,12.6],[765,632.86,16.56],[476,567.37,3],[524,567.37,3],[575,532.33,3]],"l":[{"x":570,"y":300.7},{"x":643,"y":300.7},{"x":476,"y":554},{"x":524,"y":554},{"x":575,"y":518}],"f":[{"x":603,"y":379,"w":51}],"d":[[584.01,279,1.32,0.72],[429.24,420,5.36,0.53],[360.25,215,0.88,0.33],[546.73,129,1.22,0.33],[387.18,359,0.64,0.33],[556.75,243,6.01,0.64],[584.79,520,1.6,0.4],[382.64,461,6.06,0.75],[637.38,395,4.21,0.43],[588.09,410,4.08,0.48],[346.72,338,6.16,0.84],[446.69,237,0.74,0.7],[367.06,210,5.14,0.52],[380.35,395,1.03,0.85],[554.02,315,5.59,0.47],[386.77,122,2.99,0.56],[608.01,141,4.88,0.86],[610.47,548,0.87,0.77],[628.83,423,0.78,0.66],[380.73,246,5.46,0.57],[614.16,288,4.34,0.64],[548.89,187,1.54,0.7],[399.57,366,5.35,0.82],[550.94,598,0.57,0.76],[411.03,594,5.22,0.44],[630.86,570,1.3,0.57],[574.24,240,5.49,0.7],[592.44,179,2.38,0.48],[574.82,379,1.82,0.58],[406.11,151,0.3,0.86],[627.95,401,2.47,0.34],[445.95,385,5.58,0.47],[379.37,201,2.01,0.62],[377.45,522,4.08,0.65],[430.51,126,1.32,0.52],[605.22,237,5.33,0.6],[622.45,306,4.42,0.33],[450.2,415,5.88,0.46],[470.92,449,5.36,0.34],[449.82,471,2.29,0.37],[527.02,319,4.9,0.36],[565.83,531,1.72,0.84],[393.07,209,2.7,0.7],[571.15,264,0.39,0.77],[570.23,356,0.32,0.38],[595.96,431,5.78,0.35],[590.85,212,1.18,0.57],[461,279,0.16,0.8],[614.35,260,2.93,0.51],[371.8,229,3.57,0.33],[576.12,177,0.49,0.65],[411.85,142,4.71,0.36],[411.42,448,5.13,0.76],[431.4,405,2.28,0.86],[370.78,524,5.11,0.37],[545.78,207,0.2,0.37],[612.03,332,5.3,0.6],[394.57,394,5.8,0.51],[393.75,631,1.28,0.51],[561.01,600,0.16,0.31],[447.92,617,6.19,0.4],[389.74,322,1.45,0.38],[600.63,216,4.84,0.35],[583.62,453,5.73,0.57]],"w":[[406,327,4.89],[387,328,4.68],[426,332,4.22],[388,334,2.36],[414,337,5.36],[394,338,0.13],[423,338,5.56],[386,340,2],[398,343,4.92],[438,347,3.23],[397,349,3.51],[404,349,2.29],[436,350,3.54],[413,353,3.57],[418,353,5.91],[394,357,0.16],[409,359,3.29],[391,360,3.53],[419,360,1.21],[596,360,3.3],[384,363,3.5],[606,363,1.43],[413,368,5.35],[599,370,0.56],[433,371,5.64],[389,372,4.75],[432,373,4.42],[381,374,0.4],[386,374,4.86],[450,374,5.42],[603,375,1.84],[611,377,0.02],[446,378,0.5],[445,380,2.69],[450,383,0.68],[604,383,1.44],[427,384,3.24],[376,385,3.28],[398,385,0.87],[382,387,2.73],[434,387,3.87],[594,387,3.43],[405,388,5.22],[579,388,3.71],[412,389,1.54],[448,389,3.99],[378,390,5.64],[414,390,0.56],[422,390,1.5],[530,390,1.89],[540,390,0.63],[580,390,0.97],[569,393,0.67],[403,394,2.92],[419,394,0.38],[531,394,5.74],[543,394,4.68],[613,394,3.7],[526,395,3.27],[521,396,0.66],[401,397,5.6],[414,397,3.21],[435,397,4.79],[531,397,2.27],[375,398,2.76],[384,398,0.38],[604,398,1.3],[434,399,0.22],[410,400,5.76],[518,400,3.43],[363,401,2.79],[374,401,4.27],[388,401,2.07],[412,405,2.71],[397,406,2.75],[427,407,5.29],[412,408,1.88],[454,410,2.38],[451,412,1.79],[465,412,0.17],[442,413,2.94],[429,414,2.72],[387,415,2.48],[384,417,2.5],[364,419,5.97],[369,426,2.13],[391,427,0.22],[401,427,5.78],[377,430,4.01],[382,430,5.64],[380,431,2.65],[403,433,4.44]]},{"a":[[625.38,358.98,8.1],[662.62,357.11,7.56],[681.24,358.8,8.82],[644,384.8,17.64],[584,274.08,11.7],[603,267.71,13.14],[622,268.03,11.88],[641,265.08,15.66],[660,276.26,10.98],[679,264.94,12.24],[698,274.35,10.62],[589,315.15,7.38],[693,315.15,7.38],[418.8,655.93,8.28],[407.06,640.47,6.12],[409.37,623.57,9.72],[471.39,252.38,6.48],[438.39,151.44,10.26],[428.61,136.25,7.02],[444.98,119.62,9.54],[433.29,104.25,7.02],[428.8,93.11,7.56],[422.06,77.47,6.12],[420.19,60.53,9.9],[445.61,44.48,10.08],[569.2,655.53,9.9],[588.94,640.42,6.3],[588.06,623.79,8.82],[613.87,504.8,8.82],[621.45,196.89,8.46],[597.85,180.44,10.26],[579.91,165.02,7.92],[589.28,148.44,10.26],[590.71,132.35,10.62],[592.2,108.62,9.54],[592.94,92.75,9],[591.81,77.16,7.38],[217,66.72,13.14],[260,64.4,14.4],[300,57.72,13.14],[367,78.35,10.62],[393,68.89,8.46],[434,72.39,10.44],[581,62.9,12.42],[646,71.44,10.26],[671,54.03,11.88],[713,51.13,15.48],[768,58.91,16.38],[222,114.85,12.6],[251,106.39,10.44],[319,113.77,16.92],[354,103.72,13.14],[451,94.39,10.44],[622,108.99,12.06],[664,99.22,15.12],[726,112.13,15.48],[759,93.22,15.12],[218,158.31,14.76],[274,148.72,13.14],[319,144.44,10.26],[356,159.03,11.88],[411,137.75,9],[641,149.39,10.44],[667,154.22,15.12],[739,136.13,15.48],[763,152.9,12.42],[226,184.72,13.14],[254,185.85,12.6],[309,174.67,13.32],[362,193.72,13.14],[639,183.12,11.52],[663,200.39,10.44],[714,178.17,11.34],[770,174.04,15.84],[213,217.03,11.88],[265,227,16.02],[312,221.18,15.3],[370,234.3,10.8],[690,228.58,13.68],[712,217,16.02],[783,216.77,16.92],[226,268.54,13.86],[269,270.45,14.22],[325,280.58,13.68],[364,270.94,12.24],[725,267.03,11.88],[762,261.35,10.62],[209,306.71,13.14],[260,319.21,11.16],[314,297.58,13.68],[343,303.94,12.24],[715,299.18,15.3],[780,310.03,11.88],[217,354.09,15.66],[263,357.82,16.74],[295,353.35,10.62],[722,356.82,16.74],[762,342.86,16.56],[279,389.35,10.62],[297,384.27,14.94],[713,392.4,14.4],[776,397.82,16.74],[216,445.27,14.94],[258,431,16.02],[303,422.72,13.14],[684,426.22,15.12],[737,428.91,16.38],[767,437.03,11.88],[231,462.09,15.66],[251,463.31,14.76],[301,479.09,15.66],[350,483.31,14.76],[672,486.31,14.76],[729,464.31,14.76],[780,485.17,11.34],[222,509.03,11.88],[264,520.3,10.8],[317,507.35,10.62],[370,508.04,15.84],[669,514.76,12.96],[737,513.03,11.88],[765,522.04,15.84],[221,549.76,12.96],[276,562.17,11.34],[317,552.17,15.3],[357,550.77,16.92],[619,555.35,10.62],[666,558.35,10.62],[737,543.94,12.24],[758,556.82,16.74],[209,602.82,16.74],[264,583.91,16.38],[313,584.09,15.66],[358,592.86,16.56],[620,594.99,12.06],[672,596.8,12.78],[721,610.27,14.94],[778,586.03,11.88],[213,632.04,15.84],[257,637,16.02],[320,626.58,13.68],[342,626.58,13.68],[389,651.26,10.98],[627,644.53,9.9],[670,625,16.02],[724,643.99,12.06],[767,625.85,12.6],[218,682.91,16.38],[267,688.58,13.68],[322,684.35,10.62],[367,676.57,9.72],[550,693.89,8.46],[597,684.35,10.62],[636,676.77,16.92],[666,669.4,14.4],[724,693.39,10.44],[769,684.21,11.16],[276,713.85,12.6],[319,718.17,11.34],[440,710.48,10.08],[672,709.26,10.98],[767,715.99,12.06],[476,621.37,3],[524,621.37,3]],"l":[{"x":610,"y":300.66},{"x":671,"y":300.66},{"x":476,"y":608},{"x":524,"y":608}],"f":[{"x":644,"y":382,"w":49}],"d":[[386.1,602,1.82,0.69],[635.78,506,3.33,0.46],[339.15,397,2.16,0.76],[631.88,513,0.31,0.46],[662.95,273,2.6,0.82],[419.34,600,0.28,0.61],[587.5,558,5.68,0.4],[342.06,392,2.89,0.53],[436.36,546,0.76,0.37],[391.24,467,3.82,0.48],[431.51,329,5.5,0.49],[396.01,487,5.13,0.54],[549.15,320,1.77,0.62],[512.05,414,5.18,0.45],[401.92,355,6,0.61],[606.06,137,4.73,0.48],[368.22,368,1.67,0.31],[464.12,126,2.92,0.76],[387.6,411,4.62,0.53],[496.23,249,4.25,0.8],[543.79,336,6.21,0.63],[536.4,336,0.06,0.82],[591.35,358,0.85,0.58],[575.92,411,1.43,0.58],[620.42,292,5.84,0.82],[476.7,271,4.52,0.68],[440.3,295,4.79,0.75],[593.4,309,0.66,0.8],[556.27,130,2.5,0.79],[593.05,452,6.18,0.65],[507.53,379,4.02,0.36],[558.38,342,3.68,0.73],[400.18,488,3.42,0.63],[422.03,140,5.33,0.43],[384.1,355,5.59,0.63],[570.33,465,2.01,0.47],[581.63,484,5.62,0.72],[411.66,448,6.06,0.39],[441.43,123,1.94,0.48],[395.52,379,1.39,0.59],[410.69,163,2.69,0.56],[395.03,401,2.52,0.41],[408.3,531,5.95,0.53],[511.71,370,3.52,0.58],[421.5,425,2.79,0.78],[401.47,682,6.28,0.84],[357.87,324,0.55,0.78],[441.75,541,3.34,0.73],[634.15,663,4.76,0.54],[533.91,334,1.73,0.34],[370.63,644,1.74,0.59],[450.48,280,5.95,0.46],[626.42,200,6.1,0.86],[571.36,314,0.1,0.73],[434.16,238,1.79,0.69],[417.61,540,5.08,0.73],[394.22,663,5.32,0.5],[602.86,595,0.37,0.68],[432.72,447,0.93,0.43],[477.81,271,5.64,0.58],[428.89,313,0.31,0.4],[523.66,439,5.97,0.41],[565.2,552,4.16,0.37],[634.37,648,4.28,0.74]],"w":[[545,299,1.22],[534,302,4.39],[375,305,1.55],[377,305,1.25],[520,309,2.23],[515,310,1.2],[526,310,3.18],[542,310,5.08],[397,313,3.35],[394,314,3.71],[393,315,5.15],[551,315,0.63],[363,316,0.92],[514,317,1.6],[492,319,4.17],[529,319,5.06],[553,319,4.94],[547,320,2.4],[403,322,0.35],[488,322,0.69],[529,323,0.33],[413,324,5.12],[374,327,3.64],[488,328,3.33],[399,331,0.24],[367,332,1.44],[392,332,1.08],[415,332,3.61],[356,333,2.76],[375,333,0.02],[542,334,5.65],[534,336,1.55],[547,336,0.33],[519,337,3.72],[378,338,5.16],[402,338,0.3],[403,338,3.9],[410,338,3.21],[415,338,5.61],[506,339,0.2],[383,340,2.93],[401,340,5.46],[414,340,4.77],[526,340,3.37],[368,341,0.39],[361,344,3.07],[368,344,2.06],[518,345,2.78],[535,345,1.31],[364,346,1.51],[416,346,2.85],[525,347,4.33],[536,348,0.9],[539,349,1.2],[365,351,2.16],[540,351,3.68],[548,351,1.21],[377,354,0.46],[384,355,3.56],[387,355,5.7],[386,357,0.36],[422,357,5.7],[378,358,1.43],[481,359,4.82],[387,360,4.59],[412,360,4.13],[423,362,4.03],[542,362,4.64],[379,363,3.59],[375,364,5.75],[485,365,0.04],[507,366,3.72],[644,366,0.14],[493,367,5.15],[508,368,4],[545,368,3.19],[413,369,3.02],[500,369,1.09],[378,370,3.03],[366,371,2.97],[536,371,4.91],[660,372,5.09],[664,372,2.34],[501,373,3.58],[537,373,4.18],[622,373,5.76],[665,374,2.87],[377,375,5.46],[400,375,1.16],[510,375,4.71],[524,375,4.82],[405,377,2.05],[532,377,4.1],[391,378,1.8],[409,378,5.12],[508,378,1.41],[519,378,4.83],[416,379,4.44],[389,380,1.63],[420,380,3.54],[414,381,2.07],[414,382,5.98],[425,384,4.68],[653,384,2.3],[509,385,5.46],[643,385,0.38],[383,386,3.93],[634,388,3.24],[378,389,5.92],[643,390,1.9],[496,391,1.62],[424,392,1.51],[479,392,2.79],[642,392,4.06],[648,392,5.85],[533,393,4.16],[412,394,3.79],[427,395,1.91],[487,395,0.31],[383,397,5.54],[401,397,1.05],[520,397,5.5],[650,398,0.87],[663,398,4.96],[651,399,0.42],[395,400,3.49],[489,401,4.79],[380,402,2.91],[540,402,4.33],[501,403,4.3],[456,405,1.33],[528,405,3.65],[536,405,1.88],[531,406,1.79],[383,407,5.91],[447,407,5.59],[544,409,4.42],[500,414,5.25],[378,416,4.96],[415,416,1.58],[502,416,4.64],[406,418,5.03],[388,419,4.26],[429,419,5.11],[437,419,2.27],[570,419,2.98],[586,422,0.2],[590,422,4.77],[599,422,1.1],[596,423,2.08],[535,424,3.05],[550,424,5.31],[550,425,4.49],[630,425,4.91],[511,426,3.63],[539,426,1.57],[411,427,4.21],[556,427,3.43],[605,427,4.25],[372,428,0.94],[401,428,5.79],[542,428,1.46],[605,428,3.23],[627,428,2.67],[644,428,4.41],[546,429,2.22],[627,429,2.6],[391,430,1.85],[395,430,1.08],[568,431,2.33],[398,435,0.78],[558,435,0.34],[406,437,5.58],[385,439,0.09],[389,439,0.47],[399,442,3.98],[403,444,0.27],[402,445,5.61]]},{"a":[[320.16,191.62,9.54],[342.58,197.25,7.02],[365,218.35,21.24],[527.32,466.34,6.66],[543.66,462.38,6.48],[560,470.11,7.56],[576.34,468.56,5.76],[592.68,468.98,8.1],[560,492.07,15.48],[525,211.67,13.32],[544,221.49,14.04],[563,226.03,11.88],[582,221.18,15.3],[601,221.9,12.42],[620,224.13,15.48],[639,214.27,14.94],[530,265.15,7.38],[634,265.15,7.38],[414.32,706.57,9.72],[421.58,691.34,6.66],[368.91,525.42,6.3],[376.87,509.38,6.48],[391.84,380.11,7.56],[403.9,363.62,9.54],[381.38,163.07,7.74],[383.25,146.84,8.64],[567.68,706.93,8.28],[592.42,691.25,7.02],[568.57,675.47,6.12],[593.45,346.66,9.36],[595.8,330.84,8.64],[543.38,200.71,9.18],[556.16,184.75,9],[557.14,134.34,6.66],[565.88,118.16,7.38],[569.75,101.35,10.62],[561.33,85.48,10.08],[544.96,69.93,8.28],[230,72.13,15.48],[249,63.76,12.96],[321,63.12,11.52],[365,76.99,12.06],[389,59.8,8.82],[463,76.17,11.34],[487,67.44,10.26],[533,63.17,11.34],[594,65.85,12.6],[644,51.13,15.48],[679,54.09,15.66],[721,77.22,15.12],[782,64.35,10.62],[210,101.21,11.16],[263,106.63,13.5],[321,117.58,13.68],[365,97.81,12.78],[580,103.35,10.62],[645,107.08,11.7],[669,94,16.02],[738,102.49,14.04],[775,112.31,14.76],[218,155.44,10.26],[254,141.26,14.94],[324,142.99,12.06],[600,147.17,11.34],[644,135.82,16.74],[674,145.82,16.74],[721,142.91,16.38],[783,149.45,14.22],[228,190.94,12.24],[270,179.44,10.26],[315,194,16.02],[636,177.81,12.78],[672,185.58,13.68],[724,195.13,15.48],[779,195.91,16.38],[212,220.4,14.4],[271,230.31,14.76],[673,241.85,12.6],[711,220.85,12.6],[780,231.85,12.6],[217,276.95,16.2],[262,261.03,11.88],[674,265.13,15.48],[735,271.58,13.68],[761,267.82,16.74],[224,306.86,16.56],[279,315.03,11.88],[308,315.26,10.98],[665,314.9,12.42],[728,316.67,13.32],[770,306.85,12.6],[208,339.17,11.34],[271,344.26,10.98],[298,339,16.02],[646,352.39,10.44],[692,357.82,16.74],[715,347.58,13.68],[784,350.99,12.06],[262,406.26,10.98],[322,382.67,13.32],[645,404.08,11.7],[666,391.18,15.3],[725,387.54,13.86],[774,392.91,16.38],[226,435,16.02],[278,421.45,14.22],[624,421.27,14.94],[692,444.67,13.32],[732,438,16.02],[778,433.44,10.26],[231,473.9,12.42],[264,469.03,11.88],[643,475.77,16.92],[676,463.95,16.2],[713,478.4,14.4],[774,471.9,12.42],[233,523.36,14.58],[262,515.95,16.2],[626,521.9,12.42],[691,524.86,16.56],[730,523.09,15.66],[785,502.49,14.04],[229,562.58,13.68],[264,562.13,15.48],[626,566.26,10.98],[682,564.31,14.76],[736,555.72,13.14],[759,569.39,10.44],[232,596.03,11.88],[251,586.09,15.66],[311,611.39,10.44],[531,597.53,9.9],[580,605.21,11.16],[636,605.08,11.7],[670,586,16.02],[734,590.54,13.86],[767,606.12,11.52],[212,644.86,16.56],[255,633.22,15.12],[295,649.72,13.14],[591,636.21,11.16],[638,631.36,14.58],[684,642.4,14.4],[729,636.12,11.52],[759,630.58,13.68],[232,677.03,11.88],[275,689.36,14.58],[310,691.86,16.56],[359,675.44,10.26],[395,688.12,11.52],[588,678.8,8.82],[619,693.08,11.7],[683,688.72,13.14],[713,675.58,13.68],[755,672.9,12.42],[216,719.85,12.6],[255,733.22,15.12],[309,733.49,14.04],[361,730.08,11.7],[400,717.84,8.64],[449,721.94,12.24],[621,715.39,10.44],[692,714.4,14.4],[734,718.3,10.8],[764,707.99,12.06],[254,767.36,14.58],[317,767.67,13.32],[408,763.3,10.8],[448,769.3,10.8],[540,757.8,8.82],[574,749.44,10.26],[637,754.12,11.52],[693,770.58,13.68],[738,754.26,10.98],[774,758.67,13.32],[476,672.37,3],[524,672.37,3]],"l":[{"x":552,"y":251.72},{"x":612,"y":251.72},{"x":476,"y":659},{"x":524,"y":659}],"f":[{"x":365,"y":216,"w":59},{"x":560,"y":489,"w":43}],"d":[[612.88,654,1.65,0.81],[417.03,205,5.57,0.8],[347.92,520,3.26,0.58],[498.82,562,0,0.65],[538.9,582,0.67,0.36],[364.47,207,3.21,0.46],[569.43,684,5.61,0.61],[383.47,240,3.76,0.72],[343.3,205,4.12,0.69],[420.22,373,2.11,0.47],[395.3,614,1.57,0.82],[388.96,444,5.51,0.71],[384.82,538,1.46,0.41],[410.02,206,4.26,0.84],[540.57,266,0.8,0.53],[596.49,399,4.58,0.74],[566.96,363,1.62,0.5],[552.86,528,6.12,0.57],[342.44,574,4.46,0.61],[594.2,253,3.6,0.75],[550.38,701,3.15,0.65],[565.35,539,1.77,0.38],[589.3,696,6.01,0.54],[442.91,672,1.13,0.42],[346.65,216,4.81,0.78],[616.98,708,1.74,0.33],[366.16,401,4.34,0.36],[387.19,122,1.39,0.7],[456.53,286,3.83,0.75],[535.24,171,3.29,0.33],[398.28,427,5.28,0.77],[308.21,536,2.84,0.73],[551.36,246,5.75,0.48],[413.13,362,0.2,0.74],[501.74,594,1.83,0.64],[425.59,711,4.07,0.47],[356.63,620,2.45,0.85],[414,165,2.29,0.56],[395.79,528,0.34,0.44],[387.22,198,4.37,0.36],[606.52,722,1.99,0.72],[523.6,174,5.08,0.8],[543.82,639,4.35,0.6],[390.75,140,3.05,0.8],[584.82,700,1.03,0.8],[516.2,427,2.45,0.34],[337.53,480,1.49,0.81],[388.63,636,2.98,0.74],[622.82,296,5.21,0.33],[377.49,229,4.59,0.33],[527.58,464,6.26,0.67],[509.79,549,0.59,0.41],[556.26,363,4.13,0.63],[521.51,208,0.08,0.85],[416.3,669,0.13,0.73],[594.74,284,2.19,0.71],[625.48,348,3.2,0.45],[602.67,682,3.69,0.71],[369.18,553,0.79,0.74],[521.25,154,1.88,0.84],[307.99,558,3.04,0.74],[529.5,495,6.07,0.41],[592.31,415,4.44,0.48],[629.44,719,1.67,0.51]],"w":[[386,188,4.25],[377,191,2.41],[401,193,1.43],[370,195,5.48],[368,197,2.23],[368,198,1.1],[356,200,3.25],[372,200,4.12],[373,201,0.79],[366,203,1.44],[391,206,4.19],[380,207,5.33],[391,208,1.27],[371,210,3.51],[356,214,0.86],[394,215,5.97],[396,218,4.57],[349,219,3.03],[364,219,1.07],[365,220,4.44],[371,220,2.24],[394,220,5.63],[358,223,0.73],[378,226,0.6],[386,226,1.3],[335,233,1.69],[363,234,2.69],[336,236,2.9],[384,236,2.31],[390,236,0.18],[394,236,2.78],[381,238,3.59],[345,240,2.27],[372,240,3.67],[388,240,2.55],[345,242,0.07],[417,242,3.59],[343,243,4.67],[376,245,5.13],[378,245,4.06],[338,246,1.94],[418,246,3.77],[414,248,1.83],[402,252,5.42],[424,252,1.72],[380,253,3.87],[390,254,4.51],[382,256,1.41],[411,256,4.99],[365,259,2.65],[417,262,3.09],[422,263,1.89],[345,264,3.04],[400,267,5.21],[365,269,0.7],[400,272,4.35],[389,275,1.43],[361,276,2.95],[362,276,3.52],[370,280,4.57],[351,393,1.82],[348,394,2.28],[383,394,1.91],[381,400,3],[384,400,5.87],[363,401,5.48],[351,406,1.64],[318,409,1.25],[388,409,3.75],[402,410,5.11],[316,414,4.49],[365,414,1.87],[397,415,5.44],[374,416,1.03],[341,417,5.56],[349,417,4.9],[371,417,0.23],[345,419,1.53],[338,424,5.3],[371,425,4.45],[394,426,3.09],[370,428,2.35],[378,428,5.94],[335,429,4.15],[344,429,3.65],[352,429,0.03],[393,432,5.48],[381,433,0.59],[334,434,4.94],[345,434,2.54],[363,435,4.48],[376,437,4.71],[387,439,2.18],[345,440,2.13],[312,442,4.81],[338,442,4.34],[371,442,4.81],[397,442,4.02],[335,444,2.6],[375,444,4.85],[361,446,3.37],[313,448,4.03],[318,448,2.14],[330,448,2.36],[363,453,4.14],[316,454,5.68],[366,455,1.77],[341,456,4.93],[366,456,2.32],[361,458,4.66],[380,459,4.49],[356,460,0.33],[386,460,2.01],[337,464,1.49],[414,464,1.08],[472,475,5.57],[466,476,5.6],[463,479,1.24],[469,479,3.28],[519,484,0.24],[489,485,4.52],[501,488,0.68],[491,490,5.07],[520,491,5.74],[498,492,0.79],[528,493,4.8],[548,493,3.95],[512,494,1.51],[558,505,3.47],[563,507,0.65]]},{"a":[[376.76,434.34,6.66],[395.38,431.43,6.3],[414,433.57,9.72],[432.62,427.93,8.28],[451.24,433.84,8.64],[414,457.8,17.64],[412.74,680.39,10.44],[417,664.57,9.72],[424.56,649.16,7.38],[420.01,633.34,6.66],[352.72,162.11,7.56],[342.56,150.44,10.26],[338.86,134.39,10.44],[338.99,119.2,7.2],[345.41,103.29,6.84],[354.78,87.34,6.66],[580.26,680.75,9],[591,664.75,9],[578.31,648.66,9.36],[564.77,633.11,7.56],[619.83,422.98,8.1],[638.66,406.35,10.62],[637.57,390.71,9.18],[638.29,348.07,7.74],[637.54,331.53,9.9],[512.02,149.89,8.46],[519.14,133.84,8.64],[506.01,117.57,9.72],[500.59,101.39,10.44],[509.22,86.34,6.66],[212.14,69.77,16.92],[267,58.77,16.92],[307.07,65.89,8.46],[336.7,69.85,12.6],[409,58.94,12.24],[449,65.12,11.52],[506,68.61,9.54],[540.93,55.62,9.54],[562.17,59.44,10.26],[613.04,75.22,15.12],[670.84,70.12,11.52],[717,53.27,14.94],[745.46,76.03,11.88],[220,101.95,16.2],[266,103.03,11.88],[303,118.85,12.6],[392,100.48,10.08],[448.08,101.94,12.24],[525,108.48,10.08],[591,92,16.02],[646,112.26,10.98],[671,114.91,16.38],[720.41,119.26,10.98],[779,101.26,10.98],[199.41,147.26,10.98],[247.03,136.17,11.34],[305.03,154.17,11.34],[553,147.35,10.62],[555.42,154.31,14.76],[632.13,142.72,13.14],[686,139.26,14.94],[737,157.44,10.26],[747.66,158.13,15.48],[221,178.54,13.86],[243.98,175.39,10.44],[598,200.17,11.34],[609.61,198.36,14.58],[666.27,177.99,12.06],[728,200.9,12.42],[784,184.39,10.44],[233,225.31,14.76],[263,230.81,12.78],[320,240.63,13.5],[597,222.17,11.34],[620,217.9,12.42],[653.09,225,16.02],[702.8,222.4,14.4],[762,234.91,16.38],[209,257.67,13.32],[254,259.77,16.92],[303.13,278.71,13.14],[631.75,274.63,13.5],[664.14,259.77,16.92],[696.13,257.71,13.14],[763,281.44,10.26],[212,315.03,11.88],[253,307.27,14.94],[301,320,16.02],[631,298.76,12.96],[672.09,304,16.02],[716.56,318.58,13.68],[768,306.99,12.06],[203.09,355,16.02],[269,355.94,12.24],[308,349.27,14.94],[350,350.95,16.2],[633,344.62,9.54],[674,352.26,10.98],[739,348,16.02],[762.28,339.04,15.84],[215.8,384.4,14.4],[253.08,386.94,12.24],[295,388.35,10.62],[346,395.81,12.78],[691,380.17,11.34],[734,379.04,15.84],[776,395.17,11.34],[216,434.44,10.26],[256.51,426.81,12.78],[300.52,440.86,16.56],[370,442.26,10.98],[636,430.03,11.88],[660.08,432.94,12.24],[711,436.31,14.76],[770,428.85,12.6],[240.71,462.91,16.38],[297.13,473.72,13.14],[345,464.91,16.38],[664,484.67,13.32],[716,476.9,12.42],[778,471.4,14.4],[216,511.82,16.74],[253.41,504.26,10.98],[323,514.95,16.2],[365,507.26,10.98],[656.6,524.3,10.8],[703.23,502.27,14.94],[751.47,513.09,15.66],[252.89,552.9,12.42],[299.9,568.95,16.2],[588.6,562.3,10.8],[678,567.12,11.52],[709,568.17,15.3],[767,562.76,12.96],[200.66,595.13,15.48],[268,598.09,15.66],[287.99,595.45,14.22],[592,598.17,11.34],[615.13,586.72,13.14],[679,586.91,16.38],[717,583.95,16.2],[769,608.4,14.4],[218,633.45,14.22],[245.89,638.9,12.42],[290.41,632.26,10.98],[336.52,637.86,16.56],[394,647.3,10.8],[627,630.99,12.06],[657.52,648.86,16.56],[712.32,638.76,12.96],[777,651.08,11.7],[216,667.58,13.68],[238.14,686.77,16.92],[311,684.54,13.86],[355,686.99,12.06],[614.07,670.89,8.46],[677,672.81,12.78],[706.47,686.09,15.66],[765,673.04,15.84],[213.23,717.27,14.94],[256,708.27,14.94],[306,717.86,16.56],[331.7,729.85,12.6],[397.46,721.03,11.88],[452,724.35,10.62],[637,718.22,15.12],[681,716.17,11.34],[707.52,722.86,16.56],[756.75,716.63,13.5],[476,646.37,3],[524,646.37,3],[561,631.33,3]],"l":[{"x":476,"y":633},{"x":524,"y":633},{"x":561,"y":617}],"f":[{"x":414,"y":455,"w":49}],"d":[[550.63,268,1.46,0.83],[336.04,589,4.16,0.86],[471.26,409,2.03,0.6],[441.42,313,1.75,0.32],[583.22,448,3.45,0.31],[305.52,180,3.2,0.53],[386.33,605,3.22,0.66],[308.76,132,6.25,0.38],[409.59,341,5.05,0.66],[525.23,161,1.52,0.73],[531.08,610,2.38,0.64],[543.66,691,1.65,0.45],[397.16,446,4.63,0.45],[649.71,304,5.29,0.39],[446.8,673,4.34,0.68],[443,511,5.78,0.51],[398.99,333,4.58,0.68],[396.57,234,0.45,0.34],[312.62,162,2.39,0.42],[354.49,187,5.97,0.39],[604.59,289,4.84,0.51],[403.98,372,4.07,0.45],[502.18,194,5.2,0.8],[452.93,406,0.25,0.67],[440.58,357,1.24,0.61],[592.37,626,0.45,0.62],[483.54,386,1.52,0.84],[607.07,337,3.12,0.73],[473.53,320,1.37,0.74],[503.05,191,3.7,0.67],[338.96,131,2.1,0.46],[624.78,412,3.7,0.84],[371.72,144,3.09,0.76],[472.36,159,5.9,0.81],[306.88,170,3.89,0.63],[355.65,602,4.06,0.51],[341.5,566,1.7,0.47],[318.4,134,5.56,0.71],[610.43,329,0.15,0.82],[428.19,281,3.18,0.64],[451.1,672,5.49,0.52],[415.59,345,4.46,0.83],[352.8,164,4.25,0.84],[354.97,578,0.7,0.55],[384.47,165,3.28,0.41],[327.65,163,0.86,0.46],[616.19,463,0.17,0.37],[325.48,179,2.25,0.32],[568.67,492,4.82,0.32],[568.32,646,2.36,0.78],[307.4,186,4.21,0.59],[401.96,605,3.28,0.32],[462.07,379,0.45,0.57],[577.55,533,1.52,0.45],[319.66,138,3.37,0.81],[477.74,359,5.12,0.41],[395.58,396,1.66,0.83],[540.49,157,3.57,0.8],[425.13,534,2.09,0.56],[511.08,197,5.91,0.45],[360.9,536,5.82,0.43],[394.08,591,2.17,0.41],[440.12,508,2.22,0.37],[649.79,413,4.32,0.83]],"w":[[423,445,5.44],[417,452,1.16],[529,461,1.3],[409,462,5.95],[539,462,1.29],[442,465,2.97],[434,466,5.57],[451,466,1.43],[515,466,5.88],[571,467,0.62],[458,468,2.07],[518,468,4.58],[439,470,2.51],[442,470,1.8],[474,470,3.83],[548,470,1.73],[431,472,4.72],[515,472,5.2],[568,472,0.56],[590,472,1.45],[555,473,3.69],[567,473,2.04],[607,473,2.4],[606,476,3.14],[454,477,5.86],[515,477,3.23],[531,477,4.46],[521,479,4.15],[553,480,5.86],[561,480,2.34],[594,480,1.37],[409,481,3.63],[453,481,2.53],[622,482,0.98],[434,483,1.6],[415,485,1.33],[420,485,3.84],[596,486,2.32],[602,486,1.52],[629,486,4.31],[641,498,3.37],[609,502,1.36],[617,503,0.32],[615,505,2.85],[618,505,5.97],[626,506,3.47],[621,511,3.76],[622,514,3.58]]},{"a":[[418.2,578.89,8.46],[368.32,423.57,9.72],[361.92,407.48,10.08],[357.08,392.07,7.74],[347.55,357.35,10.62],[381.36,256.25,7.02],[469.46,152.84,8.64],[455.56,137.25,7.02],[459.69,120.75,9],[561.8,578.93,8.28],[579.54,563.16,7.38],[572.18,547.16,7.38],[554.64,530.43,10.26],[557.49,515.25,7.02],[557.25,349.34,6.66],[569.13,333.02,7.92],[631.51,153.07,7.74],[642.31,137.2,7.2],[635.89,120.84,8.64],[623.52,104.8,8.82],[637.21,89.11,7.56],[211,55.09,15.66],[256,68.85,12.6],[282.33,57.82,16.74],[369,72.81,12.78],[379.28,74.04,15.84],[434.51,71.81,12.78],[480,62.8,8.82],[533,59.85,12.6],[574,77.99,12.06],[691,72.49,14.04],[730,65.85,12.6],[774,58.22,15.12],[212,94.12,11.52],[270,113.58,13.68],[315,95.95,16.2],[350,94.99,12.06],[414,96.44,10.26],[487,95.17,11.34],[576.74,103.57,9.72],[621,98.48,10.08],[664,98.8,8.82],[702.22,103.21,11.16],[748.79,119.35,10.62],[202.41,142.26,10.98],[256.56,147.58,13.68],[290.41,148.26,10.98],[341.94,148.67,13.32],[371.8,148.4,14.4],[436,156.76,12.96],[678,141.99,12.06],[711.61,150.35,14.58],[780,139.94,12.24],[210.47,183.09,15.66],[251,200.9,12.42],[291.23,193.27,14.94],[351.22,190.21,11.16],[689,192.27,14.94],[731,185.94,12.24],[784,194.63,13.5],[246.17,241.44,10.26],[316,234.26,10.98],[637,225.67,13.32],[687,230.81,12.78],[737,214.95,16.2],[774,237.54,13.86],[212,264.45,14.22],[249,259.49,14.04],[296,264.03,11.88],[691,274.49,14.04],[705.09,273,16.02],[754.61,272.36,14.58],[204.28,303.04,15.84],[240.61,320.36,14.58],[652.56,304.58,13.68],[730,299.76,12.96],[770.41,310.26,10.98],[224,338.94,12.24],[268,349.85,12.6],[286.75,342.63,13.5],[343.69,348.8,8.82],[621.66,343.13,15.48],[689,360,16.02],[698.46,354.03,11.88],[750.14,337.77,16.92],[211,399.86,16.56],[251,385.36,14.58],[302,396.54,13.86],[359,404.89,8.46],[634,404.99,12.06],[667,399.72,13.14],[737,404.3,10.8],[769,386.21,11.16],[212,445.26,10.98],[244.42,430.31,14.76],[302,436.86,16.56],[358,429.53,9.9],[630,426.9,12.42],[673,441.91,16.38],[712,436.31,14.76],[784,423.17,11.34],[240.13,468.72,13.14],[314,471.35,10.62],[368,464.03,11.88],[618,481.35,10.62],[676,475.82,16.74],[731,472.22,15.12],[758,475.44,10.26],[225,503.04,15.84],[261.33,516.82,16.74],[280.28,519.04,15.84],[371,505.12,11.52],[587,518.26,10.98],[644,528.21,11.16],[664,516,16.02],[718.33,519.82,16.74],[753.8,514.4,14.4],[209.79,555.35,10.62],[258.22,563.21,11.16],[307,564.3,10.8],[336.47,566.09,15.66],[621.75,543.63,13.5],[669.56,566.58,13.68],[722.98,554.39,10.44],[745.75,547.63,13.5],[276,607.35,10.62],[295,594.82,16.74],[341,585.94,12.24],[437,589.71,9.18],[598,606.48,10.08],[646,601.67,13.32],[657.17,608.43,10.26],[737,607.03,11.88],[753.28,610.04,15.84],[332.65,633.08,11.7],[455,640.57,9.72],[536.03,640.17,11.34],[572.27,633.99,12.06],[681.79,638.35,10.62],[715.85,633.17,15.3],[758.08,639.94,12.24],[476,544.37,3],[524,544.37,3]],"l":[{"x":476,"y":531},{"x":524,"y":531}],"f":[],"d":[[595.2,135,0.15,0.58],[409.35,484,1,0.77],[562.76,355,3.56,0.8],[380.89,525,3.9,0.44],[655.36,159,1.12,0.36],[373.47,387,2.61,0.5],[360.03,413,0.78,0.47],[435.75,235,4.96,0.48],[367.24,422,5.92,0.83],[397.13,601,3.5,0.85],[623.15,556,2.86,0.86],[601.47,128,3.06,0.45],[407.81,448,2.96,0.35],[545.64,401,2.83,0.76],[596.14,175,3.79,0.83],[570.78,513,4.7,0.8],[440.13,252,6.02,0.84],[629.06,185,1.49,0.55],[610.18,548,2.27,0.55],[416.94,444,5.41,0.68],[616.68,179,3.69,0.6],[537.02,279,3.06,0.73],[419.52,231,0.46,0.85],[383.68,215,1.35,0.53],[599.97,261,0.25,0.84],[387.58,194,0.21,0.44],[368.4,441,2.31,0.71],[399,218,2.73,0.33],[593.26,576,5.55,0.6],[391.44,505,0,0.34],[506.51,390,4.96,0.43],[668.15,139,2.69,0.82],[582.1,280,2.71,0.85],[525.39,351,4.96,0.47],[522.27,415,3.28,0.73],[628.56,610,1.61,0.35],[378.77,478,5.52,0.83],[579.2,339,0.22,0.42],[428.82,479,4.13,0.47],[434.15,242,5.83,0.5],[429.75,507,5.15,0.86],[488.75,155,5.07,0.39],[526.83,350,4.5,0.45],[444.65,224,3.56,0.55],[574.12,404,2.84,0.81],[389.19,437,3.48,0.76],[601.92,554,2.38,0.57],[587.8,333,3.35,0.46],[523.39,365,0.41,0.46],[588.5,409,3.71,0.71],[549.08,367,3.85,0.75],[603.98,243,2.76,0.36],[340.53,388,3.86,0.74],[600.13,592,0.58,0.41],[420.07,522,4.2,0.61],[398.39,557,0.98,0.51],[372.87,476,3.11,0.47],[326,368,5.77,0.41],[428.92,274,4,0.7],[617.95,499,1.5,0.44],[538.42,431,5.11,0.46],[539.73,453,4.59,0.82],[450.98,167,3.28,0.49],[410.74,185,2.48,0.47]],"w":[]},{"a":[[287,434.62,9.54],[325,458.75,18],[671,321.62,19.08],[427.24,796.11,7.56],[420.5,780.25,7.02],[409.19,763.57,9.72],[411.46,747.39,10.44],[377.21,654.11,7.56],[376.15,637.57,9.72],[325.25,392.8,8.82],[387.14,293.75,9],[413.92,277.44,10.26],[420.09,249.84,8.64],[417.08,234.11,7.56],[446.78,218.34,6.66],[444.79,81.89,8.46],[466.21,65.89,8.46],[464.58,49.66,9.36],[582.76,796.29,6.84],[579.5,780.02,7.92],[575.96,764.38,6.48],[574.72,748.02,7.92],[555.01,732.02,7.92],[507.07,402.47,6.12],[518.46,385.98,8.1],[527.25,369.71,9.18],[522.04,354.34,6.66],[608.5,185.48,10.08],[612.85,169.71,9.18],[627.61,153.79,8.82],[203.94,58.67,13.32],[261,51.54,13.86],[304,58.72,13.14],[331.28,77.04,15.84],[387,62,16.02],[460,55.66,9.36],[490.74,53.57,9.72],[541,61.3,10.8],[667.42,77.31,14.76],[739,62.03,11.88],[755,63.45,14.22],[224,114.54,13.86],[246.17,101.44,10.26],[302,107.63,13.5],[355,111.3,10.8],[396,98.86,16.56],[440,114.03,11.88],[639,109.03,11.88],[691,116.76,12.96],[709,102.95,16.2],[770.56,94.58,13.68],[213,138.49,14.04],[238.23,144.26,14.94],[300,155.81,12.78],[347,140.03,11.88],[373.42,151.31,14.76],[679,158.99,12.06],[715,145.82,16.74],[766,156.63,13.5],[217.98,182.39,10.44],[268,190,16.02],[290.18,187.49,14.04],[343,178.72,13.14],[396,177.39,10.44],[612.03,180.17,11.34],[673,191.27,14.94],[733,195.54,13.86],[768,198.85,12.6],[208,233.03,11.88],[258,224.91,16.38],[313,219,16.02],[354,218.27,14.94],[381.7,237.85,12.6],[674.32,241.76,12.96],[709,233.27,14.94],[756.75,238.63,13.5],[226,258.82,16.74],[258.7,267.85,12.6],[308,258.18,15.3],[335.6,260.3,10.8],[390.41,265.26,10.98],[715,267.03,11.88],[768,273.94,12.24],[200.7,322.85,12.6],[255.37,318.54,13.86],[753.33,321.82,16.74],[231,340.76,12.96],[250,362.13,15.48],[314,341.48,10.08],[747.79,359.35,10.62],[214.8,399.4,14.4],[257.61,388.36,14.58],[285.08,396.94,12.24],[740.66,384.13,15.48],[257,433.86,16.56],[484.03,436.17,11.34],[760.37,440.54,13.86],[245.65,483.08,11.7],[736,462.27,14.94],[760,483.4,14.4],[253.33,501.82,16.74],[310.84,525.12,11.52],[686,505.04,15.84],[714,521.77,16.92],[759,515.63,13.5],[208.09,558,16.02],[264,554.35,10.62],[308,562.17,15.3],[339.65,546.08,11.7],[632.13,560.72,13.14],[686,550.77,16.92],[713,566.08,11.7],[766,559.35,10.62],[257,606.95,16.2],[308,600.45,14.22],[334.17,593.43,10.26],[600,595.03,11.88],[637,593.54,13.86],[653.17,595.43,10.26],[701.99,586.45,14.22],[777,595.04,15.84],[224,629.39,10.44],[265.13,630.72,13.14],[284.37,631.54,13.86],[360,650.89,8.46],[619,630.08,11.7],[670,626.4,14.4],[738,637.76,12.96],[781,636.17,15.3],[216.94,682.67,13.32],[266,675.54,13.86],[288.66,679.13,15.48],[359.31,670.71,9.18],[623.13,670.72,13.14],[675,684.86,16.56],[709.61,672.36,14.58],[756.33,679.82,16.74],[221,710.12,11.52],[276,723.99,12.06],[305.03,728.17,11.34],[333.32,710.76,12.96],[632.37,710.54,13.86],[685,720.03,11.88],[739,730.82,16.74],[770,727.31,14.76],[199.79,756.35,10.62],[260.99,749.45,14.22],[317,764.45,14.22],[342,748.67,13.32],[409,759.71,9.18],[571.12,759.66,9.36],[609.46,769.03,11.88],[673,754.17,11.34],[737,766.12,11.52],[755,769.22,15.12],[242.37,789.54,13.86],[304,815.39,10.44],[352,815.67,13.32],[579,813.3,10.8],[647,796.85,12.6],[677,803.9,12.42],[703.56,811.58,13.68],[751.75,799.63,13.5],[216.85,830.18,15.3],[275,834.39,10.44],[303,852.72,13.14],[352.03,838.17,11.34],[400,841.03,11.88],[525.03,857.17,11.34],[582.41,847.26,10.98],[627,840.35,10.62],[671,839.22,15.12],[722,830.9,12.42],[748.75,852.63,13.5],[476,761.37,3],[524,761.37,3],[520,674.33,3]],"l":[{"x":476,"y":748},{"x":524,"y":748},{"x":520,"y":660}],"f":[{"x":325,"y":456,"w":50},{"x":671,"y":319,"w":53}],"d":[[335.56,532,6.24,0.69],[461.42,178,5.21,0.59],[618.78,123,3.07,0.75],[358.86,584,5.97,0.74],[383.98,260,4.44,0.85],[391.67,789,4.09,0.31],[533.32,438,4.33,0.41],[460.85,127,1.69,0.6],[320.21,604,2.65,0.84],[300.91,412,5.41,0.44],[404.06,586,3.38,0.4],[534.36,625,3.97,0.81],[293.89,442,3.85,0.66],[382.98,675,2.33,0.4],[626.52,176,5.78,0.36],[371.56,582,0.71,0.83],[490.77,141,1.17,0.42],[593.92,694,3.57,0.71],[592.98,257,6.2,0.79],[331.69,378,0.6,0.73],[590.57,314,5.04,0.55],[537.96,466,4.55,0.51],[334.52,509,1.38,0.61],[496.44,492,2.95,0.37],[497.13,615,0.46,0.36],[587.2,269,3.59,0.66],[330.28,342,2.22,0.36],[435.4,213,4.66,0.57],[663.52,155,1.47,0.72],[566.08,809,5.39,0.56],[322.96,632,2.7,0.73],[566.33,594,6.01,0.37],[366.86,627,0.6,0.83],[404.45,556,5.46,0.81],[417.01,175,2.29,0.38],[606.81,750,3.62,0.34],[532.4,635,2.32,0.64],[391.14,302,1.15,0.52],[597.78,245,4.98,0.86],[436.76,819,4.32,0.86],[379.09,362,4.34,0.35],[340.57,427,1.2,0.38],[366.44,346,0.66,0.45],[575.21,316,1.29,0.49],[486.88,475,5.71,0.39],[363.63,532,0.81,0.36],[561.07,317,5.58,0.73],[528.26,610,5.84,0.41],[566.48,593,3.05,0.83],[359.18,741,4.1,0.4],[622.68,743,1.49,0.64],[571.85,599,3.97,0.38],[571.31,690,0.48,0.62],[593.05,538,1.31,0.5],[442.32,176,3.9,0.64],[392.31,342,3.41,0.54],[356.01,489,3.85,0.36],[292.67,424,4.56,0.69],[511.49,593,1.69,0.64],[333.49,653,5.46,0.58],[503.2,570,3.01,0.85],[355.53,529,2.47,0.63],[628.22,136,1.75,0.83],[561.37,314,1.66,0.37]],"w":[[594,235,1.04],[601,235,4.72],[600,237,5.57],[613,239,1.6],[588,240,3.25],[586,243,3.3],[608,245,2.21],[589,247,1.53],[637,248,3.89],[617,249,1.06],[641,249,0.98],[652,249,5.48],[644,250,3.81],[658,250,5.74],[598,251,4.1],[611,252,1.44],[571,253,4.68],[575,254,4.91],[586,254,3.1],[663,254,3.53],[640,256,2.54],[664,256,1.56],[666,256,2.43],[620,259,0.04],[568,261,5.43],[598,261,2.86],[579,262,3.29],[646,262,4.24],[659,264,3.15],[675,264,0.81],[600,265,3.04],[640,267,2.93],[682,267,4.58],[639,273,5.4],[579,274,2.4],[589,275,0.52],[622,275,2.47],[676,275,5.46],[683,275,4.28],[559,276,2.34],[569,276,5.33],[653,276,1.75],[674,277,0.15],[687,277,2.88],[616,280,4.57],[634,280,1.13],[606,281,4.92],[675,281,3.59],[591,282,5.58],[664,282,4.37],[611,283,1.34],[673,283,4.1],[693,283,0.77],[620,284,5.43],[684,284,5.87],[634,285,0.5],[557,286,5.81],[587,287,1.01],[631,287,2.41],[663,288,4.64],[630,289,3.24],[667,289,1.86],[565,291,0.87],[628,291,2.91],[641,291,1.94],[675,291,2.86],[564,292,4.18],[610,292,0.11],[615,293,2.11],[676,294,3.78],[565,295,2.74],[630,295,0.49],[659,295,2.53],[572,296,0.62],[557,297,2.8],[592,297,4.4],[669,297,4.21],[693,297,0.65],[601,298,1.24],[619,298,3.93],[574,299,0.69],[681,300,3.88],[622,301,2.8],[657,301,5.94],[700,301,3.11],[703,301,3.56],[574,303,3.39],[670,304,2.16],[690,304,3.73],[706,305,2.21],[680,307,4.46],[706,307,3.18],[630,309,0.94],[681,309,0.25],[557,311,5.7],[687,311,1.62],[688,311,1.52],[693,311,2.59],[699,311,0.25],[718,311,0.65],[678,312,1.33],[657,316,1.41],[664,316,4.7],[709,316,1.1],[612,317,0.66],[635,320,2.12],[647,320,4.99],[572,323,4.21],[663,323,0.15],[615,325,0.84],[636,325,2.87],[585,326,2.94],[649,327,4.72],[560,328,2.3],[617,328,0.19],[577,329,3.51],[603,330,1.81],[695,330,4.32],[715,330,5.83],[673,331,2.13],[601,332,1.07],[612,332,0.95],[613,332,4.49],[640,332,3.83],[579,333,1.99],[625,333,3.79],[633,333,5.71],[708,334,2.53],[562,336,0.57],[588,336,3.16],[622,336,5.92],[588,338,4.06],[685,338,0.26],[699,338,2.67],[713,338,2.53],[566,340,0.19],[590,340,1.44],[665,341,1.7],[691,341,4.91],[652,342,5.51],[695,343,1.6],[563,344,0.5],[676,345,5.19],[694,345,3.55],[567,346,2.88],[669,346,5],[716,346,0.44],[706,348,5.64],[711,348,0.65],[713,348,3.37],[707,349,5.41],[641,351,3.15],[693,351,0.86],[609,354,4.94],[620,355,4.14],[557,356,4.92],[615,356,0.59],[709,356,4.18],[586,357,5.67],[605,357,3.67],[679,357,5.15],[655,359,4.01],[623,360,3.5],[655,361,1.71],[694,361,2.03],[707,361,0.28],[712,361,2.16],[607,362,0.08],[632,363,5.92],[592,364,3.84],[608,364,0.12],[636,364,3.72],[640,364,0.5],[557,367,1.2],[611,367,3.82],[721,367,2.22],[697,368,3.05],[700,368,0.88],[557,369,1.02],[692,369,2.1],[589,370,3.53],[601,371,4.74],[631,371,3.37],[693,371,2.85],[563,372,4.29],[709,373,4.35],[703,374,3.71],[626,375,3.98],[568,376,4.47],[579,376,3.96],[661,376,3.1],[592,377,5.89],[656,377,2.1],[670,377,1.96],[607,378,5.42],[610,378,1.96],[590,379,3.66],[698,379,0.25],[580,380,1.45],[659,380,3.18],[717,380,4.12],[569,381,0.74],[707,381,5.51],[693,382,0.75],[687,383,4.83],[602,384,2.72],[619,384,5.5],[565,385,3.51],[636,385,4.47],[652,385,3.27],[696,385,2.28],[588,386,5.64],[649,386,2.76],[623,387,3.96],[659,387,1.96],[660,388,4.27],[681,388,2.47],[552,389,5],[611,390,3.43],[624,390,2.13],[674,390,4.59],[676,390,3.35],[711,390,1.54],[575,391,4.3],[676,391,1.21],[694,392,0.88],[583,393,0.59],[690,393,5.38],[612,394,3.86],[656,394,0.04],[701,394,2.13],[551,395,0.67],[701,395,4.39],[648,396,0.62],[694,396,2.2],[620,397,4.11],[653,397,4.63],[670,397,2.1],[709,397,2.61],[587,398,5.2],[590,398,3.45],[617,398,0.34],[637,398,4.91],[605,399,3.14],[695,399,1.68],[700,400,4.51],[699,401,0.97],[578,402,5.23],[664,402,1.31],[709,403,2.71],[538,404,0.11],[674,407,0.17],[575,409,0.16],[702,409,0.82],[652,410,4.71],[554,412,5.07],[706,412,2.58],[676,413,3.67],[611,414,4.71],[709,414,1.11],[548,416,4.77],[597,416,3.31],[611,416,0.39],[693,417,2.84],[543,420,0.86],[554,420,5.82],[582,421,1.29],[549,422,4.91],[559,422,2.59],[567,422,5.44],[607,422,2.94],[569,423,0.75],[593,423,5.44],[688,424,1.04],[585,426,0.05],[555,429,4.49],[624,429,1.4],[569,430,3.36],[573,430,0.79],[628,430,1.77],[669,431,3.8],[585,432,0.48],[634,432,1.32],[324,435,0.19],[561,435,1.25],[676,435,5.96],[318,436,1.17],[599,436,5.13],[543,438,4.09],[585,439,1.11],[690,440,2.77],[585,441,4.18],[645,442,1.31],[393,443,2.88],[545,443,2.73],[376,444,3.73],[360,446,5.74],[378,446,0.16],[394,446,4.61],[556,446,1.62],[573,446,1.45],[607,446,2.74],[688,446,4.66],[693,446,3.88],[552,447,4.53],[595,447,5.36],[456,448,2.4],[636,448,0.38],[342,449,4.39],[307,450,2.5],[564,450,1.25],[384,451,0.91],[473,451,3.19],[522,451,4.14],[570,451,1.4],[639,451,2.96],[685,451,3.92],[448,452,2.53],[514,452,3.01],[610,452,1.76],[341,453,3.38],[381,453,4.32],[516,453,2.03],[570,453,4.04],[640,453,1.43],[619,454,0.65],[643,454,1.15],[395,455,0.05],[455,455,4.49],[360,456,4.17],[618,456,4.48],[608,457,1.89],[295,458,1.12],[399,458,5.81],[514,458,0.3],[522,458,4.05],[503,459,5.95],[523,459,2.42],[546,459,4.51],[378,460,1.31],[664,460,2.84],[310,461,2.47],[339,461,0.71],[470,461,1.09],[485,461,0.02],[380,462,1.73],[537,462,3.19],[448,463,3.79],[466,463,5.6],[516,463,3.8],[528,463,1.18],[580,463,2.29],[352,464,2.7],[504,464,4.39],[542,464,2.04],[552,464,2.88],[579,464,3.79],[583,464,5.07],[462,465,2.81],[477,465,4.23],[551,465,0.94],[398,466,2],[480,466,2.55],[486,467,3.29],[632,467,3.82],[476,468,5.47],[518,468,0.56],[315,471,4.02],[504,471,5.97],[530,471,0.33],[313,472,0.28],[319,472,4.94],[580,472,4.06],[638,472,3.66],[331,473,1.99],[538,474,4.86],[542,474,2.98],[343,475,1.62],[498,475,5.21],[601,476,4.09],[623,476,2.22],[615,479,1.99],[632,482,1.75],[590,483,3.81],[628,483,0.53],[332,485,3.34],[337,487,0.41]]}];

const assets=window.arcaneArt.map(url=>{if(!url)return null;let im=new Image();im.src=url;return im})
Promise.all(assets.map(im=>im?.decode())).then(()=>{launch();document.getElementById('start').remove()}).catch(e=>{document.getElementById('start').textContent='Could not open course. '+e.message})
})()
