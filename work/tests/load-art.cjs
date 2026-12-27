// Exercise the loader from the actual HTML with failed local requests.
// Use a real decoder for both inline and local files, including retries.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const {loadImage}=require('@napi-rs/canvas')
const file=path.resolve(process.argv[2]),dir=path.dirname(file)
const html=fs.readFileSync(file,'utf8')
const section=html.slice(html.indexOf('const assets=new Array('))
const script=section.slice(0,section.indexOf('})()\n</script>'))
const records=section.split('\n').filter(s=>s.startsWith('<script>window.arcane')&&!s.includes('window.arcaneSong')).map(s=>s.slice(8,-9)).join(';')
const art=path.resolve(__dirname,'../art'),files=fs.readdirSync(art)
const url=id=>{
 const f=files.find(n=>n.startsWith('art-'+id+'.'))
 assert(f,'Unknown native asset '+id)
 return 'data:image/'+f.split('.').pop()+';base64,'+fs.readFileSync(path.join(art,f)).toString('base64')
}
async function test(breakPng){
 const calls=[],requests=[]
 const boot={status:'loading',progress(){},reveal(){},ready(){this.status='ready'},fail(message){this.error=message;this.status='error'}}
 class Image {
  set src(src){
   requests.push(src.slice(0,25))
   const external=!src.startsWith('data:')
   if((external&&/^art-(158|159|160|39|500|504)\./.test(src))||(breakPng&&src===boot.scenery?.[158])){
    if(!(breakPng&&src.startsWith('art-158.')))return queueMicrotask(()=>this.onerror?.())
   }
   let target=external?path.join(dir,src.split('?')[0]):Buffer.from(src.split(',')[1],'base64')
   // The buffer decoder mistakes the title PNG's embedded XML for SVG.
   // Verify the bytes before using the extension-aware file decoder.
   if(!external&&src.startsWith('data:image/png;')&&src!==boot.scenery?.[158]){
    const f=files.find(f=>f.endsWith('.png')&&fs.statSync(path.join(art,f)).size===target.length&&target.equals(fs.readFileSync(path.join(art,f))))
    assert(f,'Unrecognised PNG')
    target=path.join(art,f)
   }
   loadImage(target).then(im=>{this.complete=true;this.naturalWidth=im.width;this.naturalHeight=im.height;this.onload?.()},()=>this.onerror?.())
  }
  decode(){return Promise.resolve()}
 }
 const ctx={window:{arcaneBoot:boot,webkit:{messageHandlers:{arcaneArtwork:{postMessage(i){calls.push(i);return Promise.resolve(url(i))}}}}},Image,requestAnimationFrame:queueMicrotask,setTimeout,clearTimeout,launch(){}}
 vm.runInNewContext(script+'\n;globalThis.bank=assets;\n'+records,ctx)
 const ids=[158,159,160]
 for(let i=0;i<600;i++){
  assert(!boot.error,boot.error)
  if(boot.status==='ready'&&boot.request(ids))break
  await new Promise(r=>setTimeout(r,10))
 }
 assert.equal(boot.status,'ready')
 const supplied=fs.readdirSync(path.resolve(__dirname,'../art')).filter(f=>/^art-\d+\.(webp|png|jpeg)$/.test(f)).map(f=>Number(f.match(/\d+/)[0]))
 assert.deepEqual(Array.from(boot.registered).sort((a,b)=>a-b),supplied.sort((a,b)=>a-b))
 for(const id of ids){assert.equal(ctx.bank[id].naturalWidth,1254);assert.equal(ctx.bank[id].naturalHeight,1254)}
 // Confirm the actual Mac/standalone loaders decode both merchants,
 // both velvet trays, the dialogue and ledger wood, and all 24 in-betweens.
 const newSheets=[496,497,498,499,500,501,502,503,504]
 assert(newSheets.every(id=>ctx.bank[id]===false),'Tent sheets decoded at startup')
 for(let i=0;i<600&&!boot.request(newSheets);i++){
  assert(!boot.error,boot.error)
  await new Promise(r=>setTimeout(r,10))
 }
 for(const id of newSheets){
  assert.equal(ctx.bank[id].naturalWidth,1536,'Width for '+id)
  assert.equal(ctx.bank[id].naturalHeight,1024,'Height for '+id)
 }
 if(requests.includes('art-504.png'))assert(calls.includes(500)&&calls.includes(504))
 assert(!Object.keys(boot.scenery).length)
 assert(requests.some(r=>r.startsWith('data:image/png;')))
 if(!breakPng)assert(!requests.some(r=>r.startsWith('art-158.')))
 if(requests.includes('art-39.webp'))assert(calls.includes(39))
 console.log('Loaded title and all three full-size scenery sheets.',breakPng?'Forced PNG failure':'Missing WebP sheets', 'Native fallback requests',calls)
}
test(false).then(()=>test(true)).catch(e=>{console.error(e);process.exitCode=1})
