// Each plate has six original scenes. The name scroll covers the upper
// corners of the art, so each picture has its own vertical framing.
const groveScenes=new Map()
const groveCrop=[
 6,44,12,0,0,56,
 49,10,28,0,24,29,
 19,44,6,36,47,0,
 65,42,17,0,0,18,
 46,22,63,38,0,0,
 0,0,48,66,7,43,
 0,54,22,0,32,0,
 75,75,68,60,41,23,
 43,0,15,29,12,26,
 56,0,21,19,13,0,
 30,45,59,39,4,49,
 62,64,22,52,35,44,
 20,55,41,6,0,0
]
function woodlandPrint(id){
 const n=id-groveFirst
 if(groveScenes.has(n))return groveScenes.get(n)
 if(id>=wildwoodFirst){
  // Each plate is a three-by-two atlas. Keep the small creature faces
  // below the title scroll, with an inset against neighbouring artwork.
  const index=id-wildwoodFirst
  const sheet=assets[471+floor(index/6)],cw=sheet.width/3,ch=sheet.height/2
  const crop=[9,55,77,27,52,77,6,40,44,39,20,22][index]
  const picture=make(500,388,()=>{
   c.drawImage(sheet,cw*(index%3)+6,ch*(floor(index/3)%2)+crop,cw-12,388,0,0,500,388)
  })
  groveScenes.set(n,picture)
  return picture
 }
 const sheet=assets[355+floor(n/6)]
 const cw=sheet.width/3,ch=sheet.height/2
 const picture=make(258,201,()=>{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high"
  const x=(n%3)*cw+5,y=(floor(n/3)%2)*ch+(groveCrop[n]??40)
  const pad=({52:28,58:23,66:18,71:24,77:37,78:11,79:12,80:14,85:22,88:12,90:35,98:22,104:8,106:12,108:12,125:38,126:11})[id]||0
  if(pad)c.drawImage(sheet,x,y+4,cw-10,3,0,0,258,pad+1)
  c.drawImage(sheet,x,y+4,cw-10,(id===121?315:273)-pad,0,pad,258,201-pad)
 })
 groveScenes.set(n,picture)
 return picture
}
function groveLettering(s,x,y,size,width){
 c.save();c.translate(x,y)
 c.font='bold '+size+'px "Times New Roman",Times,serif'
 c.textAlign='center';c.textBaseline='alphabetic'
 const measure=t=>c.measureText(t).width
 c.fillStyle='#1c0e07'
 {
  // Set each letter along the crest of the original arched scroll.
  const letters=Array.from(s),advance=letters.map(t=>measure(t)),span=advance.reduce((a,b)=>a+b,0)
  const k=min(1,width/max(1,span))
  let u=-span*k/2
  for(const [i,letter] of letters.entries()){
   const dx=advance[i]*k/2
   u+=dx
   c.save()
   c.translate(u,u*u*.00037)
   c.rotate(Math.atan(u*.00074));c.scale(k,1)
   c.fillText(letter,0,0)
   c.restore();u+=dx
  }
 }
 c.restore()
}
// Transcribed from the supplied prints. Spells use shorter text for the
// HUD and bots, so they cannot stand in for the lettering on these cards.
// This is the player's original wording, with breaks for the larger panel.
const originalLettering={
 1:['+10% Distance.'],2:['-10% Spread.'],3:['+1 Scramble'],
 4:['Draw 1.','-5% Spread'],5:['Draw 3','Put a card on','top of deck'],
 6:['+1 Topple.'],7:['+1 Hop.'],8:['+30% Distance.','+5% Spread'],
 9:['+1 Focus.','Exile.'],10:['-50% Spread'],
 12:['+70% Distance','+20% Spread'],13:['Gain 15 Gold.','Exile.'],
 14:['Double your Hop.'],
 15:['You can take up to 20','yards off your shot.'],
 16:['+2 Hop.','Draw 2 cards.'],17:['+2 Hop.','-10% Spread.'],
 18:['The cards in your','hand cost 1 less.'],
 20:['Give your shot a','25 yard curve','to the right.'],
 21:['Give your shot a','25 yard curve','to the Left.'],
 22:['Lower your Arc.','+20% Distance.'],
 23:['Draw 1.'],
 24:['Ignore rough','penalties.'],26:['+3 Scramble.'],
 27:['Move the ball','10 yards to the side','before your shot.'],
 28:['Draw 2.','Ignore rough','penalties.'],
 29:['Re-do your last','shot with your','current hand.'],
 45:['+20% Distance','-30% Spread'],
 46:['Discard any','number of cards,','and draw that many'],
 47:['+1 Bullseye.'],48:['+2 Bullseye.','-10% Spread.']
}
function cardEffects(id){
 if(isHex(id))return [spells[id][3],...spells[id][2].split(' • ').map(line=>line+'.'),'Play to discard.']
 if(originalLettering[id])return originalLettering[id]
 const [,,a,b]=spells[id]
 let lines=groveSpecs[id-groveFirst]?.lines
 if(!lines){
  // Original prints 19 and 25 keep every word, including capitalization.
  // Break at spaces only, then bypass the generated-card style rules.
  if(id===19)return [...a.split(/ (?=a card)/),b]
  if(id===25)return [a,...b.split(/ (?=after this shot)/)]
  if(id===35)return ['Return 1 discard','to hand.','Exile.']
  lines=[a,b].filter(Boolean).flatMap(s=>s.split(' • '))
 }
 return lines.map(s=>s.replace(/\b(distance|spread|gold|rough|sand)\b/g,w=>w[0].toUpperCase()+w.slice(1)).replace(/([^.!])$/,'$1.'))
}
// A shared type size, irrespective of card family, cost or line count.
const effectTypeSize=60
function measureEffects(lines,marked=false,smallest=10){
 // Every effect uses the full parchment. Reserve the sides of the last
 // line for the two live keyword indicators. Center the ink, not baselines.
 const top=708,bottom=961
 for(let size=effectTypeSize;size>=smallest;size--){
  c.font='italic bold '+size+'px "Times New Roman",Times,serif'
  const rows=lines.map(text=>{
   const m=c.measureText(text)
   const a=m.actualBoundingBoxAscent||size*.78,d=m.actualBoundingBoxDescent??size*.23
   const left=m.actualBoundingBoxLeft??m.width/2,right=m.actualBoundingBoxRight??m.width/2
   return {text,a,d,x:375+(left-right)/2,width:max(m.width,left+right)}
  })
  if(rows.some((r,i)=>r.width>(marked&&i===rows.length-1?536:570)))continue
  const space=bottom-top-rows[0].a-rows.at(-1).d
  const step=min(size*1.2,space/max(1,rows.length-1))
  if(space<0||rows.slice(1).some((r,i)=>rows[i].d+r.a+max(4,.10*size)>step))continue
  const total=rows[0].a+step*(rows.length-1)+rows.at(-1).d
  const y=top+(bottom-top-total)/2+rows[0].a
  rows.forEach((r,i)=>r.y=y+i*step)
  return {rows,size}
 }
}
function printEffects(id){
 c.save()
 c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#1c0e07'
 const lines=cardEffects(id)
 const paper=assets[spriteBook.parchment]
 c.imageSmoothingEnabled=true
 c.drawImage(paper,0,923,paper.width,paper.height-923,0,647,750,393)
 const conditional=id>=wildwoodFirst&&groveCard(id)
 const sheet=measureEffects(lines,conditional)
 for(const row of sheet.rows){
  if(conditional&&row===sheet.rows.at(-1)){
   const word=groveSpecs[id-groveFirst].word
   wordMarkRows.set(id,{y:row.y+(row.d-row.a)*.5})
   c.fillStyle=({Lead:'#74210e',Clutch:'#153257',Rescue:'#29402b'})[word]||'#1c0e07'
  }
  c.fillText(row.text,row.x,row.y)
 }
 c.restore()
}
function groveFront(id,cost,im){
 const [title]=spells[id]
 c.save()
 c.imageSmoothingEnabled=false
 if(mythic(id))portraitWindow(assets[470],id-127,3,2)
 else portraitWindow(woodlandPrint(id),0,1,1)
 c.imageSmoothingEnabled=true
 c.drawImage(im,214,714,324,54,224,78,301,62)
 groveLettering(title,395,122,69,448)
 // Reuse the actual printed laurel numerals, including any Focus discount.
 const tab=assets[[89,81,88,90][cost]]
 if(tab&&tab!==im)c.drawImage(tab,37,33,82,96,37,33,82,96)
 c.restore()
}
