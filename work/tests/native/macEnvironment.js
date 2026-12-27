const noop=()=>{}, cc=new Proxy({},{get:(t,k)=>t[k]??(()=>({addColorStop:noop}))})
const stub=()=>({style:{},width:1250,height:800,getContext:()=>cc,addEventListener:noop})
let loaded=false,errorText='',images=0
const canvas=stub(),start={remove(){loaded=true},set textContent(e){errorText=e}}
const document={createElement:stub,getElementById:k=>k==='game'?canvas:k==='start'?start:{}}
const localStorage={setItem:noop,getItem:noop},events={}
const window={devicePixelRatio:1,innerWidth:1250,innerHeight:800,addEventListener(k,f){events[k]=f}}
const performance={now:()=>0},frames=[],requestAnimationFrame=f=>frames.push(f),setTimeout=noop,clearTimeout=noop
const key=key=>events.keydown({key,preventDefault:noop})
class Image {constructor(){images++;this.width=300;this.height=480}set src(url){this.complete=true;this.naturalWidth=300;this.onload()}}
const console={log:(...args)=>printLine(args.join(" "))}
const assert=condition=>{if(!condition)throw Error("Assertion failed")}
assert.equal=(a,b)=>{if(a!==b)throw Error("Expected "+a+" to match "+b)}
const require=()=>assert
