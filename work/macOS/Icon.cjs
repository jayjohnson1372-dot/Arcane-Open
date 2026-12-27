// Pack the original square wizard-ball illustration for the macOS Dock.
const {createCanvas,loadImage}=require(process.env.ARCANE_CANVAS||'@napi-rs/canvas')
const fs=require('node:fs')
const path=require('node:path')
async function badge(){
 const output=process.argv[2]
 if(!output)throw new Error('Pass an output .iconset directory')
 fs.mkdirSync(output,{recursive:true})
 const art=await loadImage(path.join(__dirname,'ArcaneIcon.png'))
 const canvas=createCanvas(1024,1024), c=canvas.getContext('2d')
 c.translate(512,512)
 function ramp(...values){
   let g=c.createLinearGradient(0,-410,0,410)
   values.forEach((x,i)=>g.addColorStop(i/(values.length-1),x))
   return g
 }
 function frame(v,color){
   const k=v*.52
   const h=v*.91
   c.beginPath();c.moveTo(-k,-v)
   c.lineTo(k,-v);c.bezierCurveTo(h,-v,v,-h,v,-k)
   c.lineTo(v,k);c.bezierCurveTo(v,h,h,v,k,v)
   c.lineTo(-k,v);c.bezierCurveTo(-h,v,-v,h,-v,k)
   c.lineTo(-v,-k);c.bezierCurveTo(-v,-h,-h,-v,-k,-v)
   c.closePath();c.fillStyle=color;c.fill()
 }
 c.save();c.shadowColor='#110a1c77';c.shadowBlur=21;c.shadowOffsetY=16
 frame(414,'#1a0b25');c.restore()
 frame(412,ramp('#fff3b8','#ecb660','#976530','#5b3022'))
 frame(407,'#162023')
 c.save();c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(art,-407,-407,814,814);c.restore()
 // Reduce in steps so the dimple pattern holds together on small displays.
 const levels=new Map([[1024,canvas]])
 function size(s){
   if(levels.has(s))return levels.get(s)
   const target=createCanvas(s,s),g=target.getContext('2d')
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   g.drawImage(size(s*2),0,0,s,s);levels.set(s,target)
   return target
 }
 for(const k of [16,32,128,256,512])for(let n=1;n<=2;n++){
   fs.writeFileSync(path.join(output,'icon_'+k+'x'+k+(n===2?'@2x':'')+'.png'),size(k*n).toBuffer('image/png'))
 }
 // Finder's small non-Retina entries use planar colour and separate
 // alpha. Store literal packets to keep these two tiny blocks simple.
 const header=(tag,length)=>{const b=Buffer.alloc(8);b.write(tag);b.writeUInt32BE(length+8,4);return b}
 function small(n,image,mask){
   const pixels=size(n).getContext('2d').getImageData(0,0,n,n).data
   const channel=p=>Buffer.from(pixels.filter((_,i)=>i%4===p))
   const rgb=Buffer.concat([channel(0),channel(1),channel(2)]),alpha=channel(3)
   const planes=[]
   for(let i=0;i<rgb.length;i+=128)planes.push(Buffer.from([127]),rgb.subarray(i,i+128))
   const b=Buffer.concat(planes)
   return [header(image,b.length),b,header(mask,alpha.length),alpha]
 }
 const types={ic07:'128x128',ic08:'256x256',ic09:'512x512',ic10:'512x512@2x',ic11:'16x16@2x',ic12:'32x32@2x',ic13:'128x128@2x',ic14:'256x256@2x'}
 const data=Buffer.concat([...small(16,'is32','s8mk'),...small(32,'il32','l8mk'),...Object.entries(types).flatMap(([tag,key])=>{
   const b=fs.readFileSync(path.join(output,'icon_'+key+'.png'))
   return [header(tag,b.length),b]
 })])
 fs.writeFileSync(path.join(__dirname,'Game.icns'),Buffer.concat([header('icns',data.length),data]))
}
badge().catch(e=>{console.error(e);process.exitCode=1})
