const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas')
const d=__dirname,root=path.dirname(d),base=process.env.BASE?path.join(d,'base'):root
const sheet=process.env.OUT||(process.env.BASE?'before':'qa'),out=path.resolve(d,sheet)
fs.mkdirSync(out,{recursive:true})
const main=createCanvas(1440,900)
let memory={},testTime=0,handlers={}
const testDoc={createElement:()=>createCanvas(1,1),getElementById:()=>main,addEventListener:(k,v)=>handlers[k]=v}
const env={document:testDoc,console,localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v,removeItem:k=>delete memory[k]},performance:{now:()=>testTime},window:{matchMedia:()=>({matches:!!process.env.REDUCE}),addEventListener:(k,v)=>handlers[k]=v,innerWidth:1440,innerHeight:900,devicePixelRatio:1},requestAnimationFrame(){},setTimeout,clearTimeout,save:(n='shot',im=main)=>fs.writeFileSync(path.join(out,n+'.png'),im.toBuffer('image/png')),tick:t=>testTime+=t}
main.addEventListener=(k,v)=>handlers[k]=v;main.style={}
main.getBoundingClientRect=()=>({left:0,top:0,width:main.width,height:main.height})
Object.assign(global,env)
const access=new Set(),bank=[],assets=new Proxy(bank,{get(a,k){if(!isNaN(Number(k)))access.add(+k);return a[k]}})
const ms=()=>Number(process.hrtime.bigint())/1e6, startLoad=ms()

const pre=fs.readFileSync(path.join(d,'pre'),'utf8'),code=fs.readFileSync(path.join(d,process.argv[2]||'smoke'),'utf8')
async function runChecks(){
 const modules=JSON.parse(fs.readFileSync(path.join(base,'current.json')))
 const prefix='(()=>{const spriteBook='+fs.readFileSync(path.join(base,'spriteBook.json'),'utf8')+'\n'+modules.map(s=>fs.readFileSync(path.join(base,s+'.js'),'utf8')).join('\n')
 if(process.env.ART)for(const f of fs.readdirSync(path.join(base,'art'))){
  const id=+f.match(/^art-(\d+)\./)?.[1]
  if(Number.isFinite(id)){assert(!bank[id],'Conflicting art ID '+id);assets[id]=await loadImage(path.join(base,'art',f))}
 }
 const program=process.env.PACK?fs.readFileSync(process.env.PACK,'utf8').split('<script>\n')[1].split('const assets=new Array(')[0]:prefix
 return eval(program+'\n'+pre+'\n'+code+'\n})()')
}
runChecks().catch(e=>{console.error(e);process.exitCode=1})
