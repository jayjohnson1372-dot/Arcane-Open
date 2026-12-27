// Shared shot and tee rules.
function bellTurn(){return false}
function firstSpell(){return !P.spent.length&&!P.exile.some(v=>v.used)}
function specialRows(ls){}
function openTee(){
 handStart=clock;overview=false;updateView();checkpoint()
}
function startTee(){if(assets.length){openTee();callWitch()}}
function mirrorShot(st){
 const [x,y]=sampleOffset(st)
 return [landing(st,x,y),landing(st,-x,-y)]
}

const routeDecor=[]
function weather(){wildWeather()}
