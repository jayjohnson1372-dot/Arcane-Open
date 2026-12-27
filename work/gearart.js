// Equipment art is indexed by club and ball ID in the illustrated atlas.
const trailColors=[['#ff9216','#ffe26c'],['#65caff','#eaffff'],['#406dff','#cbf7ff'],['#ba41ff','#ffceff'],['#58e04e','#dcff9c'],['#9c5bff','#5bffff']]
function legendaryTrail(id,b,r,angle,fly){
 let [a,z]=trailColors[id-18],t=clock*6.5
 glow(0,0,3.35*r,a+'b0')
 // Each legendary has a different signature behind the ball, oriented along the shot.
 for(let i=0;i<19;i++){
  let f=(i+clock*12)%19/19,x=-f*r*9,d=r*(1.38-f*.87),y=d*sin(f*19+t)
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
 const power=heat===2?1.6:1
 const hit=frame>=8,fly=!hit&&frame>=4
 c.save();c.scale(r,r);if(!fly)c.rotate(PI*.5)
 const wave=sin(clock*21)
 const length=power*(fly?5:hit?2.2:2.7)
 for(const [k,col] of [[1,'#4b1428'],[.89,'#f73c18'],[.70,'#ff9621'],[.45,'#fffc96']]){
  c.save();c.scale(k,k)
  c.beginPath();c.moveTo(.67,0)
  c.quadraticCurveTo(.5,-1.7,-length*.84,-1.5+.3*wave)
  c.quadraticCurveTo(-length*.52,-1.03,-length*.48,-.43)
  c.lineTo(-length-.6*wave,.2);c.lineTo(-length*.54,.38)
  c.quadraticCurveTo(-length*.51,.84,-length*.78,1.04+.32*wave)
  c.quadraticCurveTo(-1.1,1.7,.67,0);flood(col)
  c.restore()
 }
 for(let j=0;j<4;j++){
  const u=(clock*2+j*.31)%1
  dia(-.82-u*length,(1.3+.37*sin(j+clock*8))*(j%2?1:-1),.31*(1-u),j%2?'#ffdc47':'#ff6425')
 }
 c.restore()
}
function magicBall(p,st,mode='',angle=0,r=6,echo=false){
 let b=screenPos(p),id=st.ballId,fire=st.heat
 c.save()
 // Retain fractional position through the full flight, especially at the apex.
 if(mode){c.translate(b.x,b.y);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'}
 else c.translate(round(b.x),round(b.y))
 c.save()
 if(mode=='fly')c.rotate(angle)
 if(ballInfo(id).tier===3)legendaryTrail(id>24?id-24:({9:22,16:18,22:21})[id],b,r,angle,mode==='fly')
 if(fire){
 let i=floor(clock*(fire==2?10:7))%4
 if(mode=='fly')i+=4
 if(mode=='hit')i+=8
 fireAnim(fire,i,r*1.18)
 }
 c.restore()
 {
 if(mode!=='fly'){
  oval(1,r*.76,r*.98,r*.46,'#14231565')
  if(r<=5.6)oval(0,0,r+.87,r+.87,'#21182bdf')
 }
 c.drawImage(pixelTile('orb'+id,36,36),-r,-r,2*r,2*r)
 }
 if(!fire&&id==0){
  if(mode)oval(-r*.32,-r*.43,r*.24,r*.16,'#ffffffdc')
  else dot(-r*.48,-r*.55,'#fff',2)
 }
 c.restore()
}
