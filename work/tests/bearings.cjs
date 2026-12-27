// Read-only registration. Use the span of the two soles to set the base point.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path')
;(async()=>{
 const who=[]
 for(let j=0;j<4;j++){
  const image=await loadImage(path.join(__dirname,'..','art','art-'+(454+j)+'.png'))
  const c=createCanvas(image.width,image.height).getContext('2d');c.drawImage(image,0,0)
  for(let n=0;n<16;n++){
   const k=n%4,m=Math.floor(n/4),x=Math.round(k*image.width/4),y=Math.round(m*image.height/4)
   const w=Math.round((k+1)*image.width/4)-x,h=Math.round((m+1)*image.height/4)-y
   const d=c.getImageData(x,y,w,h).data
   const seen=(a,b)=>d[4*(a+b*w)+3]>135
   let foot=h,top=0
   function row(b){
    let count=0
    for(let a=0;a<w;a++)if(seen(a,b))count++
    return count
   }
   while(foot>0&&row(foot-1)<12)foot--
   while(top<h&&row(top)<8)top++
   let lo=w,hi=0
   for(let b=foot-26;b<foot;b++)for(let a=0;a<w;a++)if(seen(a,b)){lo=Math.min(lo,a);hi=Math.max(hi,a)}
   const id=j*2+Math.floor(n/8)
   if(n%8===0)who[id]=[]
   who[id].push([x,y,w,h,Math.round((lo+hi)/2),foot,hi-lo,foot-top])
  }
 }
 const name=path.join(__dirname,'..','spriteBook.json')
 const atlas=JSON.parse(fs.readFileSync(name))
 atlas.response=who
 console.table(who.map(g=>g.map(q=>q.slice(4).join('/'))))
 fs.writeFileSync(name,JSON.stringify(atlas))
})().catch(e=>{console.error(e);process.exit(1)})
