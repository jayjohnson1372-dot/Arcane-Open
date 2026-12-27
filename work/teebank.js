// Physical tee, stroke origin and yard grid stay at the surveyed point.
// Give the active tee its own mown surround, using the same camera scale
// as the boots. Non-playing pads remain part of the original artwork.
function playingPad(){
 if(map.plateIndex==null){
  let k=0
  for(let i=1;i<map.pads.length;i++)
   if(dist(tee,map.point(map.pads[i]))<dist(tee,map.point(map.pads[k])))k=i
  map.plateIndex=k
 }
 return map.plateIndex
}
// Height at a 1:1 camera, in authored layout order. Short clearings
// such as Wren Hollow need a smaller figure than the longer tree-lined
// approaches. Keep each silhouette legible against its nearest crowns.
const teeRegisters=[
 26,30,31,30,32,29,30,27,30, // Pineglass to Last Light
 25,30,30,29,31,32,30,29,30, // Goldleaf to Crown Lake
 28,29,28,25,31,27,30,28,30, // Laurel Bend to Old North
 25,29,25,28,31,28,27,28,30, // The Gauntlet to Scarlet Pass
 28,26,30,28,27,26,31,28,29, // First Tracks to Hearthside
 29,25,30,26,28,29,27,30,29, // White Hart to Starfall Gate
 31,30,29,31,29,32,30,29,31,32,30, // Frostveil Sound
 31,29,29,25,29,30,29,25,31, // Twin Banks to Dusk Crown
 31,28,29,25,30,30,29,25,32  // The Narrows to The Gilded Road
]
function fieldFigure(z){
 // Camera scale drives both views. Changing modes never changes the
 // figure's height in a single frame while the camera is still moving.
 const unit=teeRegisters[holes.indexOf(map)]??29
 return clamp(unit*Math.pow(max(.01,z),.55),19,93)
}
function cutTee(z){
 // All golfers share one platform. Leave room for either handed stance
 // of the Giant, including the outside foot when hitting a return shot.
 const base=fieldFigure(z),half=base*1.23
 const tilt=(map.pads[playingPad()]?.[4]||0)*PI/180+map.yaw
 const angle=.10*sin(tilt*2)
 return {a:half,b:half,w:2*half,h:base*1.09,angle}
}
function teeBank(live,mini=false){
 const pad=map.pads[playingPad()]
 if(!pad)return
 let z=sx,a,b,w,h,angle
 if(live){
  const p=screenPos(tee)
  if(p.x<-220||p.x>W+220||p.y<-150||p.y>H+150)return
  ;({a,b,w,h,angle}=cutTee(z))
 }else{
  z=1
  w=max(24,min(42,pad[2]*map.scale));h=w*.53
  a=b=w/2;angle=.18*sin((pad[4]||0)*PI/90+map.yaw*2)
 }
 c.save();c.translate(tee.x,tee.y);c.scale(1/z,1/z);c.rotate(angle)
 const s=w/108
 c.scale(s,s)
 const x=-a/s,y=-h*.52/s,l=108,t=h/s,r=t*.2
 c.lineJoin='round';c.lineCap='round'
 const winter=map.winter
 function turf(expand=0,drop=0){
  c.beginPath()
  c.roundRect(x-expand,y-expand+drop,l+expand*2,t+expand*2,r+.65*expand)
 }
 // Feather the apron into the grass, with a little deeper turf on the
 // south lip. The flat center is quiet enough to read the flight line.
 // The winter links mow blue-green turf. A raised, snowy edge ties
 // the active tee to the fairway while leaving the two caps visible.
 const mint=layoutIndex()<45
 const grass=!winter?['#a8d72d','#98ca1b','#82b11d']:
  mint?['#81d19e','#60b68b','#3d936b']:['#71cbb0','#51ae96','#388577']
 turf(5,3);flood(winter?'#314e7850':'#182e0880')
 turf(3,1.7);flood(winter?'#b9daed':'#497b1c')
 turf(1.5,1.3);flood(winter?'#244c55':'#263f0b')
 turf();flood(grad(0,y,0,y+t,grass))
 brush(1.9,winter?'#133f42':'#283e0d')
 c.save();c.clip()
 for(let i=-1;i<6;i++){
  const dx=x+i*24
  poly([dx+8,y,dx+20,y,dx+11,y+t,dx-1,y+t],winter?'#d3f6c148':'#e2f9514f')
 }
 for(let j=0;j<24;j++){
  const u=x+4+(j*47)%100,v=y+2+((j*j*17+23*j+9)%round(t-4))
  ln(u,v,u+1.5,v-.5,j%2?'#53780444':'#ffffab54',.9)
 }
 c.restore()
 turf(-1.8);brush(1.25,winter?'#bcfff1bf':'#ceee54c9')
 if(winter){
  for(let i=0;i<14;i++){
   const xx=x+9+(i*39)%91,yy=y+(i%4?t+2.5:-1.6),w=2+(i*5)%7
   oval(xx+.5,yy+1,w,1.65,'#617aabbd')
   oval(xx,yy,w,1.45,'#e3f4ff')
   oval(xx-.32*w,yy-.6,w*.7,1.36,'#fffefa')
  }
 }else for(let j=0;j<10;j++){
  const xx=x+(j*35+14)%101,yy=y+(j%3?t+3.5:-1)
  poly([xx-2,yy,xx-3,yy-3.5,xx,yy-1,xx+2,yy-4,xx+1,yy],j%2?'#7fad24':'#9abe34')
 }
 // Painted hardwood stakes with blue ceramic caps. Keep them clear of
 // the strike, including the oversize Driver and the Giant's stance.
 for(const u of [x+6,x+l-6]){
  const v=y+5
  oval(u+2,v+1.7,7.1,2.7,'#19291694')
  c.beginPath();c.roundRect(u-3.8,v-11,7.6,12,2.5);flood('#794522');brush(1.8,'#352010')
  ln(u-1.4,v-8,u-1.4,v-1.5,'#e6943d',1.55)
  ln(u-3,v-4,u+3,v-4,'#f8c250',1.4)
  oval(u,v-10,5.1,4.3,'#181f30')
  oval(u,v-10.4,3.7,2.9,pineRadial(u-1.6,v-11.3,4,['#c1f9ff','#0fc8ee','#09629e']))
  oval(u-1.4,v-11.1,1.4,1,'#fcffff')
 }
 c.restore()
}
