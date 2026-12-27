// Pack the painted cels with a common registration point rather than retiming a full grid.
// Alpha gutters keep filtered edges of adjacent drawings separate.
const sharp=require('sharp'),fs=require('fs')
const art='repacked/'
process.chdir(__dirname)
fs.mkdirSync(art,{recursive:true})
const table=[]
async function put(src,index,left,top,width,height,x,y,scale){
 const unit=320,align=(u)=>Math.round(u*scale)
 const x0=144-align(x-left),y0=272-align(y-top)
 const w=align(width),h=align(height)
 const bounds=[x0,y0,x0+w,y0+h]; if(x0<0||y0<0||x0+w>unit||y0+h>unit)throw Error(index+' '+bounds)
 table.push({input:await sharp(src).extract({left,top,width,height}).resize(w,h,{fit:'fill'}).png().toBuffer(),left:unit*(index%6)+x0,top:unit*Math.floor(index/6)+y0})
}
const blank=(w,h)=>sharp({create:{width:w,height:h,channels:4,background:'#00000000'}})
async function pack(){
 for(let i=0;i<6;i++){
  let x=i%3*320,y=Math.floor(i/3)*320
  await put('old240.webp',i,x+32,y+28,252,272,x+160,y+293,.915)
 }
 for(let i=0;i<12;i++){
  let x=i%4*362,y=Math.floor(i/4)*362
  await put('swing98.png',i+6,x+1,y+8,360,329,x+166,y+320,.83)
 }
 const tuck=[[228,378],[665,379],[1105,378],[1550,350],[226,756],[665,798],[1113,826],[1550,836]]
 for(let i=0;i<8;i++){
  let [x,y]=tuck[i]
  await put('tuck98.png',i+18,x-155,i<4?42:459,310,i<4?351:y-459+20,x,y,.70)
 }
 await blank(1920,1600).composite(table).webp({quality:96,alphaQuality:100,effort:5}).toFile(art+'art-240.webp')
 const breeze=[]
 for(let i=0;i<12;i++){
  const [x,y]=i<8?[[237,216],[620,216],[954,216],[1260,216],[237,521],[620,521],[954,521],[1260,521]][i]:[[217,854],[555,856],[909,856],[1255,856]][i-8]
  const wid=[195,174,100,70,193,174,100,70,172,168,153,166][i],height=i<8?148:163
  const raw=await sharp('breeze98.png').extract({left:x-wid,top:y-height,width:2*wid,height:2*height}).resize({width:Math.round(wid*.46),height:Math.round(height*.46),fit:'fill'}).png().toBuffer()
  breeze.push({input:raw,left:i%4*96+48-Math.round(wid*.23),top:Math.floor(i/4)*96+48-Math.round(height*.23)})
 }
 await blank(384,288).composite(breeze).webp({lossless:true}).toFile(art+'art-495.webp')
 await sharp('den98.png').resize(512,256).webp({quality:97,alphaQuality:100}).toFile(art+'art-238.webp')
 for(const id of [238,240,495]){
  const name='art-'+id+'.webp'
  console.log(name,fs.readFileSync(art+name).equals(fs.readFileSync('../../work/art/'+name))?'matches the shipped sheet':'repacked. Compare before replacing the game sheet.')
 }
}
pack().catch(e=>{console.error(e);process.exitCode=1})
