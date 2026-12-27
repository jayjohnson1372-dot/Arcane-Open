'use strict'
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),PI=Math.PI,TAU=PI*2,{sin,cos,abs,sqrt,floor,ceil,round,min,max,hypot,atan2,pow}=Math
let c=ctx,rand=Math.random
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function R(a,b){return a+rand()*(b-a)}
function I(a,b){return floor(R(a,b+1))}
function pick(a){return a[floor(rand()*a.length)]}
function clamp(v,l,h){return max(l,min(v,h))}
function make(w,h,paint,reuse=null){
 const a=reuse||document.createElement('canvas')
 if(a.width!==w)a.width=w
 if(a.height!==h)a.height=h
 let t=c
 try{
  c=a.getContext('2d')
  if(reuse){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)}
  c.save();c.imageSmoothingEnabled=false;paint();c.restore()
  return a
 }finally{c=t}
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,col,s=1){rect(x,y,s,s,col)}
function oval(x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,max(.1,w),max(.1,h),0,0,TAU)
 c.fillStyle=col;c.fill()
}
function ln(x,y,u,v,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function poly(pts,col){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function grad(x,y,u,v,colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function star(x,y,s,col){
 const v=s*.29
 poly([x,y-s*1.28,x+v,y-v,x+s,y,x+v,y+v,x,y+s*1.28,x-v,y+v,x-s,y,x-v,y-v],col)
}
const ink='#201126',cream='#fff3cb',gold='#ffd256',aqua='#85f6ff'
function icon(name,x,y,size=32){
 c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24)
 const black='#271228',white='#fffae0',honey='#ffc329'
 c.lineJoin=c.lineCap='round'
 const path=(points,col,w=2)=>{c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);brush(w,col)}
 const gem=(pts,color,stroke=black,w=1.4)=>{poly(pts,color);brush(w,stroke)}
 switch(name){
 case 'coin':
  ring(12,12,10.5,10.5,black,'#b74620',1.6);ring(12,11,9.7,9.7,'#ffdd5a','#ffa31b',1.5)
  ring(12,11,6.8,6.8,'#c66618','#ffcd24',1.4)
  poly([12,5,16,11,12,17,8,11],'#c05315');poly([12,5,12,12,8,11],'#fff2ac')
  star(6,5,3.5,white);break
 case 'gem':
  gem([12,1,22,11,12,23,2,11],'#3186ff',black,2)
  poly([2,11,12,1,21,11,12,8],'#b1ffff');poly([2,11,12,8,12,22],'#34e3ff')
  poly([12,8,15,11,12,17,8,11],'#ffffff');poly([13,20,21,11,17,11],'#142871')
  break
 case 'deck':
  gem([6,3,21,5,18,23,4,20],honey)
  gem([1,3,15,1,18,19,4,21],'#ffedab')
  poly([3,5,14,3,16,17,5,19],'#6d36ac');star(9.6,11,5,honey);break
 case 'sound':case 'mute':
  gem([1,8,6,8,13,2,13,22,6,16,1,16],white)
  poly([3,13,7,13,12,9,12,19,6,15,3,15],honey)
  if(name==='mute'){path([16,9,22,15],'#ff713b',2.8);path([22,9,16,15],'#ff713b',2.8)}
  else for(let r of [5,9]){c.beginPath();c.arc(13,12,r,-.8,.8);brush(2.1,honey)}
  break
 case 'menu':
  for(let i of [5,12,19])gem([2,i-2,22,i-2,21,i+2,1,i+2],i===12?honey:white,black,1.1)
  break
 case 'left':case 'right':
  if(name==='left'){c.translate(24,0);c.scale(-1,1)}
  gem([6,3,12,3,21,12,12,21,6,21,13,12],honey);break
 case 'ball':
  for(let j=0;j<3;j++)poly([0,13+4*j,10+j,7+4*j,12+j,10+4*j],j===1?white:honey)
  ring(15,10,8,8,black,'#ad96ca',1.4);oval(14,8,6.6,6,white)
  for(const [u,v] of [[17,9],[15,13],[20,12],[18,15]])oval(u,v,1.25,1.1,'#67456b')
  star(12,5,2.8,'#fff');break
 case 'range':
  c.beginPath();c.moveTo(2,18);c.quadraticCurveTo(11,-5,21,15);brush(2.1,white)
  path([1,21,23,21],honey);dia(21,15,3,honey);break
 case 'spread':
  for(const r of [10,6,2])ring(12,12,r,r,r===6?honey:white,null,1.8)
  break
 case 'undo':
  c.beginPath();c.arc(12,13,8,-2.29,2.5);brush(3.1,white)
  gem([2,12,4,1,13,9],honey);break
 case 'close':case 'plus':
  if(name==='close'){c.translate(12,12);c.rotate(.7854);c.translate(-12,-12)}
  for(let j of [6,3.7]){let col=j===6?black:white;path([2,12,22,12],col,j);path([12,2,12,22],col,j)}break
 case 'flag':
  c.translate(5,22);c.scale(.46,.46);flag(0,0);break
 case 'sun':oval(12,12,9,9,'#ff8c26');star(12,12,10,honey);oval(12,12,5,5,white);break
 default:{
  const id=['driver','iron','wedge','putter'].indexOf(name)
  if(id>=0){c.imageSmoothingEnabled=true;c.drawImage(tile('club'+[0,8,16,10][id]),0,0,24,24)}
 }
 }
 c.restore()
}
