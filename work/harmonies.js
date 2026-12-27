// A crest belongs to a model, not its picture or display name. Reserve
// clubs never count. The active three clubs and specialty ball are the
// only four sockets, so a pair and a full set cannot stack together.
const crests=[
 {key:'storm',name:'Stormcaller',tone:'#9edfff',pic:84,clubs:[5,7,15,20,23,24,28,29,30,44,45,46,58,65,67,82,84,87,102,108,113,137,140],
  balls:[2,4,8,14,17,21],pair:'Wind drift −20%',full:'−45% drift and −8% spread in storms',tip:'Watch the wind before you swing.'},
 {key:'coin',name:'Treasure Hunter',tone:'#ffce68',pic:88,clubs:[9,22,33,37,47,62,68,76,88,98,101,106,110,118,119,125,126,132,134,135],
  balls:[7,9,22],pair:'+5 gold for finishing a hole',full:'+9 gold total and −5 at the workshop',tip:'Stacks with Dilly Dally and Goldvein.'},
 {key:'grove',name:'Druid',tone:'#a4ec81',pic:94,clubs:[4,12,18,25,27,31,36,42,49,64,73,77,78,80,83,91,92,93,94,105,107,114,115,122,131,139],
  balls:[5,12,18],pair:'−12% spread in rough',full:'Pass the first tree of each shot',tip:'The tree pass is spent before Topple.'},
 {key:'flame',name:'Pyromancer',tone:'#ff9261',pic:34,clubs:[1,2,6,10,17,21,26,32,34,35,38,43,85,96,97,99,103,104,109,117,128,129],
  balls:[10,16,20,24],pair:'+3% distance per cast, up to +9%',full:'+5% more with a power spell',tip:'Count casts, even zero-Focus spells.'},
 {key:'rime',name:'Frost',tone:'#9ff4f4',pic:59,clubs:[3,11,19,55,56,59,60,71,72,79,86,123,124,130,136],
  balls:[3,11,15,19],pair:'−18% roll after first contact',full:'−35% roll total, −8% spread in winter',tip:'Does not shorten Hop or water skips.'},
 {key:'steel',name:'Knight',tone:'#ffcfba',pic:63,clubs:[13,14,40,41,53,54,63,81,89,90,95,100,111,112,116,120,121,127,133,138],
  balls:[1,6,13,23],pair:'−6% spread and −30% rebound',full:'Recover +10% distance from bad lies',tip:'Recovery applies to rough or sand.'}
]
const crestClub=[],crestBall=[]
crests.forEach((set,i)=>{
 for(const id of set.clubs)crestClub[id]=i
 for(const id of set.balls)crestBall[id]=i
})
function crestOf(a){return a?.kind==null?crestBall[a?.id]:crestClub[a.id]}
const crestName=a=>crests[crestOf(a)]?.name||'Unbound'
function fittedGear(p=P){return [...p.selected.map(id=>clubBook[id]),ballInfo(activeBallId(p))]}
let priorCrest=null
function harmony(p=P,swap=null){
 const a=p.selected,b=activeBallId(p)
 const stamp=((a[0]*192+a[1])*192+a[2])*64+b
 if(!swap&&priorCrest?.stamp===stamp)return priorCrest
 const slots=fittedGear(p)
 if(swap)slots[swap.kind??3]=swap
 const ids=slots.map(crestOf),counts=crests.map((_,i)=>ids.filter(s=>s===i).length)
 const [storm,coin,grove,flame,rime,steel]=counts
 const result={stamp,slots,ids,counts,storm,coin,grove,flame,rime,steel}
 if(!swap)priorCrest=result
 return result
}
function attunement(a=null){
 const before=harmony(),after=a?harmony(P,a):before
 if(!a){
  const names=crests.flatMap((q,i)=>after.counts[i]>=2?[q.name+' '+(after.counts[i]>=3?'III':'II')]:[])
  return names.join('   ·   ')||'Match two pieces for a bonus'
 }
 const c=crestOf(a),lost=[]
 for(const [i,q] of crests.entries()){
  if(i!==c&&before.counts[i]>=2&&before.counts[i]>after.counts[i]&&after.counts[i]<3)
   lost.push(q.name+' '+before.counts[i]+' → '+after.counts[i])
 }
 const n=c==null?'Unbound':crestName(a)+'   '+before.counts[c]+' → '+after.counts[c]+' fitted'
 return n+(lost.length?'   ·   '+lost.join('   ·   '):c!=null&&after.counts[c]>=2?'   ·   '+(after.counts[c]>=3?crests[c].full:crests[c].pair):'')
}
function setPulse(){
 if(!projectingCast&&P?.fx&&assets.length)cueBell('gear')
 if(!P?.fx||projectingCast||!assets.length||!detailAmount())return
 powerPulse={fx:P.fx,at:clock}
 const q=harmony()
 if(q.storm>=2)magicQueue({x:W-118,y:H-284,type:'breeze'})
 if(q.rime>=2)magicQueue({x:80,y:H-100,type:'ice',r:stats().radius+5})
}
let crestProposal=null
function openCrests(a=null){
 crestProposal=a
 openMenu('sets')
}
function crestLine(a,b,prefix='',end=''){
 return prefix+String(a)+(a===b?'':'  →  '+b)+end
}
function setPanel(panel){
 const m=W*.5,y=panel(1170,810,'Equipment sets'),x=m-546,before=harmony(),after=harmony(P,crestProposal)
 const a=crestProposal
 ledgerText(a?'If equipped   ·   '+a.name:'Three equipped clubs and the ball in play count toward sets.',m,y+98,19,bookTeal,'center',0,700,1040)
 for(const [j,g] of after.slots.entries()){
  const left=x+j*276
  const change=g!==before.slots[j]
  tray(left,y+123,262,92,change,change)
  itemArt(g.pic,left+39,y+169,j===3?62:76)
  ledgerText(clubs[j]||'Ball',left+80,y+145,14,bookRed,'left',0,700,166)
  paperHeading(g.name,left+80,y+169,18,171,'left',bookInk)
  ledgerText(crestName(g),left+80,y+194,15,bookTeal,'left',0,700,163)
 }
 for(const [i,set] of crests.entries()){
  const left=x+(i%2)*554,top=y+232+floor(i/2)*134,w=538
  const v=after.counts[i],old=before.counts[i],active=v>=2,lit=v>=3
  enamel(left,top,w,123,lit?'amber':active?'tide':'slate',active)
  const cx=left+47,cy=top+62
  if(active)glow(cx,cy,54,set.tone+'4d')
  ring(cx,cy,33,33,active?set.tone:'#836d66','#101628d2',2.5)
  itemArt('club'+set.pic,cx,cy,70)
  const l=left+94
  brassType(set.name,l,top+23,20,292,set.tone,'left')
  fieldText(crestLine(old,v,'',v>=3?' • Full':' / 3'),left+w-17,top+23,17,108,v<old?'#ffa990':active?'#9afabd':'#d1d5df','right')
  for(const [j,row] of [set.pair,set.full].entries()){
   const ok=v>=2+j
   dia(l+6,top+49+j*24,6.4,ok?set.tone:'#6d7781')
   if(!ok)dia(l+6,top+49+j*24,4.4,'#1c2434')
   fieldText((j?'III   ':'II    ')+row,l+19,top+49+j*24,15,w-135,ok?'#fffcde':'#d1d6e3','left')
  }
  const missing=['driver','iron','wedge','ball'].filter((_,j)=>after.ids[j]!==i)
  fieldText(lit?set.tip:'Open slots   ·   '+missing.join(', '),l,top+100,14,w-112,lit?'#ffe4af':'#adcfdb','left')
  zone(left,top,w,123,()=>{},set.tip+'   '+(lit?'Full set.':'Try '+clubBook[set.pic].name+' or '+ballBook[set.balls[0]].name+'.'))
 }
 const live=attunement(a)
 ledgerText(live,m,y+646,18,bookTeal,'center',0,700,1024)
 const test=appraiseGear(a)
 ledgerText(test,m,y+677,17,bookInk,'center',0,700,1040)
 btn(m-145,y+716,290,56,a?'Back to comparison':'Back to golf bag',closeMenu,true,20,'Esc')
}
// Compare in a throwaway loadout. In the Glade use a clean full-power
// tee so an exhausted hand cannot leak into next-hole estimates.
function appraiseGear(a){
 const old=P,town=inIntermission()||screen==='reward'
 const club=a?.kind??old.club
 const examine=g=>{
  P={...old,club,selected:[...old.selected],balls:[...old.balls]}
  if(g?.kind!=null)P.selected[club]=g.id
  else if(g)P.balls[P.slot]=g.id
  if(town){
   Object.assign(P,{ball:tee,strokes:0,retee:false,focus:3,spores:false,hand:[],distance:0,tight:0,
    fx:{cast:0,power:0,reduce:0,echo:0,hops:0,ignore:0,curve:0,loft:0,trim:0,extraSpread:0},aim:pin,effort:1,approach:false})
  }
  return stats()
 }
 try{
  const st=examine(),v=a?examine(a):st
  const change=(key,unit=' yd')=>crestLine(spreadYards(st[key]),spreadYards(v[key]),'',unit)
  return [town?'Base tee estimate':clubs[club]+' • current lie','Distance '+change('range'),'Spread ±'+change('radius'),
    'Roll budget '+change('roll'),'Topple '+change('ignore',''),'Hop '+change('hops','')].join('    ·    ')
 }finally{P=old}
}
function compareCrestButton(a,x,y,w){
 const hot=zone(x,y-17,w,34,()=>openCrests(a),'See equipped pieces, lost bonuses and new bonuses before buying.')
 c.save()
 box(x,y-16,w,32,hot?'#775022':'#573520',7)
 box(x+2,y-14,w-4,28,hot?'#286657':'#14434a',6)
 dia(x+13,y,5,'#ffc35f')
 fieldText(attunement(a),x+w/2,y,15,w-49,'#ffe9bc')
 fieldText('›',x+w-13,y,22,14,'#fff2ce')
 c.restore()
}
