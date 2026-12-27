// A signature hand replaces one copy of each duplicate basic. The original
// fifteen and every acquired print in a continuing run remain available.
let deckStyle=read('packStyle',0)===1?1:0
const houseCards=[[62,64],[91,28],[97,101],[117,84],[54,63],[50,70],[69,66],[121,95]]
const fondOf=[3,2,0,4,2,4,3,5]
const voices=[
 ['Right on the rivet!','A finger too far.','I’ll be needing a towel.','Forged by a master.','I’ll keep my own score.'],
 ['Just a gentle tap.','A breath would do it.','I can wade in.','That’ll do nicely.','Tea after the ninth?'],
 ['As foretold.','Off by one rune.','I meant to summon rain.','I know this enchantment.','Mind the hat.'],
 ['Quick as a leaf.','The wind turned.','That wasn’t a shortcut.','Perfectly balanced.','No second chances.'],
 ['That’s how it’s done.','Stay in there!','I blame the fish.','This one won’t break.','Last one in buys.'],
 ['Fit for a prince!','A whisker short.','Home sweet home.','A royal treasure!','Your move, commoner.'],
 ['Hear that thunder?','One more inch!','Too much muscle.','Made for these hands!','Try to keep up.'],
 ['For the dawn!','Steady, Rowan.','Time to oil the armour.','A worthy heirloom.','May the best swing win.']
]
function houseDeck(id,style){
 const ids=starter.slice()
 if(style===1){
  const [one,two]=houseCards[id]
  ids[1]=one;ids[5]=two
 }
 return ids.map(id=>({id}))
}
function nextPack(){
 deckStyle=1-deckStyle;storeData('packStyle',deckStyle)
 tone(599,.08)
}
function crewPage(dir){
 pickHeroes[0]=((floor(pickHeroes[0]/3)+dir+3)%3)*3
 mx=my=-200
}
function rosterChoice(panel){
 const m=W*.5,y=panel(1176,844,'Choose your golfer')
 const group=floor(pickHeroes[0]/3),top=y+94,list=group===2?[6,7]:[group*3,group*3+1,group*3+2]
 const X=i=>m+310*(i-(list.length-1)*.5)
 for(const [j,i] of list.entries()){
  const x=X(j)
  const choose=()=>{pickHeroes[0]=i;tone(329+i*54);confirmHero()}
  if(zone(x-bannerWidth/2,top-7,bannerWidth,bannerHeight+7,choose,'',
   (px,py)=>bannerHit(px-x,max(0,py-top))))pickHeroes[0]=i
 }
 list.forEach((id,j)=>paintBanner(id,X(j),top,id===pickHeroes[0]))
 for(const dir of [-1,1])btn(m+dir*508-29,top+199,58,71,dir===1?'›':'‹',()=>crewPage(dir),false,35,dir>0?'More golfers':'Previous golfers')
 const i=pickHeroes[0],chosen=golfers[i]
 paperHeading(chosen[2],m,y+613,21,1030,'center',bookInk)
 insetRule(m-484,y+641,968,false)
 const ids=houseCards[i]
 btn(m-475,y+662,239,54,deckStyle?'Signature deck':'Classic deck',nextPack,deckStyle===1,19,'Change the starting deck   ·   D')
 ledgerText(deckStyle?ids.map(id=>spells[id][0]).join('  +  '):'15 cards  ·  Original deck',m+14,y+676,19,bookTeal,'center',1,800,472)
 ledgerText(deckStyle?'Replaces one Step on It and one Punch Shot':'Keep all the original starting cards.',m+14,y+702,16,bookInk,'center',0,600,486)
 const cst=crests[fondOf[i]]
 ledgerText('Favoured set',m+392,y+676,16,bookInk,'center',1,700,188)
 paperHeading(cst.name,m+392,y+702,20,187,'center',bookRed)
 const action=pickingPractice?(winterPreview&&winterTarget!=null?'Play '+holes[winterTarget].name:'Choose a hole'):'Tee off'
 btn(m-143,y+749,286,61,action,confirmHero,true,24,'Enter')
 btn(m+319,y+755,207,49,'Golfer gallery',visitGallery,false,17,'A')
 ledgerText('1–8   ·   Choose a golfer',m-496,y+779,17,bookTeal,'left',1,700,274)
 for(let j=0;j<3;j++)dia(m+(j-1)*22,y+735,group===j?6:4,group===j?'#942b15':'#b48350')
}
// The registration data comes from opaque boot/hoof baselines in each of
// the sixty-four full-body paintings. Timing leaves the feet stationary.
const responseBeats=[
 [1,2,1,2,3],[0,1,2,3,3],[4,1,2,2,3],[0,1,1,2,2],
 [1,2,3,2,3],[4,1,3,2,3],[1,1,2,3,3],[0,1,2,1,2]
]
const reactionTracks=new Map()
function expressionTrack(h,feeling){
 const k=h+'|'+feeling
 if(reactionTracks.has(k))return reactionTracks.get(k)
 const r=responseBeats[h],slow=[.93,1.16,1.08,.95,.91,.87,1.12,1][h]
 const frames={
  joy:[0,...r,2,1,0],proud:[0,0,1,2,1,0,0,0,0],
  glad:[0,1,1,1,0,0,0,0,0],rare:[0,4,4,0,1,2,3,2,1],
  doubt:[0,4,5,5,7,7,5,5,5],dismay:[0,5,6,6,7,7,7,7,7],
  water:[0,4,4,5,h%2?6:7,6,7,7,5],near:[0,4,4,5,5,5,0,0,0],
  shock:[0,4,4,0,1,2,2,1,0]
 }
 const spans=[.085,.11,.14,.13,.19,.18,.12,.15,6]
 const track=(frames[feeling]||frames.glad).map((id,i)=>[id,spans[i]*slow])
 reactionTracks.set(k,track)
 return track
}
function drawExpression(h,x,y,height,feeling,seconds,flip=false){
 const sprite=assets[454+floor(h/2)],cells=spriteBook.response?.[h]
 if(!sprite||!cells){restPose(h,0,x,y,height,0,false);return}
 const track=expressionTrack(h,feeling)
 const time=reduceIdle.matches?.59:clamp(seconds,0,2.3)
 const {a,b,u}=timedPose(track,time,.077)
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.translate(x,y);c.scale(height/200*(flip?-1:1)*figureWidth(h),height/200)
 const scale=200/cells[0][7]
 // A full change of silhouette is a held key, never two translucent arms.
 // Reserve the short in-between exposure for adjacent breathing poses.
 const gentle=a<=1&&b<=1
 exposeInk(a,b,gentle?u:0,f=>{
  const [left,top,w,v,r,s]=cells[f]
  fieldInk(h,454+floor(h/2),left,top,w,v,-r*scale,-s*scale,w*scale,v*scale)
 })
 c.restore()
}
function portraitAnswer(h,x,y,d,feeling,t){
 c.save();c.imageSmoothingEnabled=true
 ring(x,y,d*.52,d*.52,'#6b391b','#e6a548',2.6)
 ring(x,y,d*.467,d*.467,'#fff2af',grad(x,y-d*.52,x,y+d*.5,['#0c2340','#144960','#bc873c']),1.8)
 c.clip()
 const a=d*1.54
 drawExpression(h,x,y+a*.731,a,feeling,t)
 c.restore()
}
