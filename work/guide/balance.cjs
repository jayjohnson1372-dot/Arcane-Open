// Offline, deterministic report and review table. Run audit.cjs first.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../../benchmarks'))
const read=k=>JSON.parse(fs.readFileSync(path.join(dir,k+'.json'),'utf8'))
const save=(k,data)=>fs.writeFileSync(path.join(dir,k),data)
const {book}=read('folio'),main=read('ledger'),full=read('full'),audit=read('audit')
const lookup=id=>book.find(q=>q.id===id)
const score=(id,run=main)=>run.entries.find(e=>e.id===id)
const all=main.entries.filter(v=>v.id).sort((a,b)=>b.saved-a.saved||a.id-b.id)
assert.equal(all.length,86)
assert.equal(audit.scored,1155360)
assert.equal(main.perCard,10624)
assert.equal(full.perCard,2656)
const stats=id=>audit.cards[id]
const cut=all.filter(a=>!a.gold).slice(-6).reverse()
const num=n=>n.toLocaleString('en-US')
const cap=s=>s[0].toUpperCase()+s.slice(1)
const fixed=(n,k=2)=>n.toFixed(k)
const sign=(v,k=2)=>Math.abs(v)<.5/(10**k)?fixed(0,k):(v>=0?'+':'−')+fixed(Math.abs(v),k)
const pm=(d,k=2)=>sign(d.saved,k)+' ± '+fixed(d.ci,k)
const named=id=>'#'+id+' '+lookup(id).name
const list=ids=>ids.map(named).join(', ')
const names=rows=>rows.map(v=>v.name).join(', ')
const group=row=>row.tier==='legendary'?'Legendary':row.fresh?'Wildwood':row.original?'Original':'Woodland'
const l=[],p=(...a)=>l.push(...a)
const [a,b]=audit.leader
const top5=audit.topFive
const overlap=top5.filter(id=>audit.fullTopFive.includes(id))
const bottom=all.at(-1)
const confident=all.filter(e=>e.saved-e.ci>0)
const below=all.filter(e=>e.saved+e.ci<0)
const repeat=all.filter(e=>e.saved+e.ci<0&&score(e.id,full).saved+score(e.id,full).ci<0&&!e.gold)
const workhorse=all.find(e=>e.price===1)
const leader=all[0]
function compactTable(rows){
 p('| Card | Focus | Main | Full bot | Classic | Signature |','|:--|--:|--:|--:|--:|--:|')
 for(const r of rows){
  const c=stats(r.id)
  p('| '+named(r.id)+' | '+r.price+' | '+pm(r)+' | '+pm(c.deep.total)+' | '+sign(c.classic.saved)+' | '+sign(c.signature.saved)+' |')
 }
 p('')
}
p('# The Arcane Open · Card results','',
'**Build 87**  ·  '+num(book.length)+' playable cards  ·  '+num(audit.scored)+' scored holes  ·  8 golfers  ·  83 layouts','',
'**What to take.** '+named(a)+' led the main test, saving '+fixed(leader.saved)+' strokes per nine against skipping. Its direct advantage over '+named(b)+' was '+pm(audit.headToHead,3)+' strokes per nine. '+(audit.headToHead.saved<audit.headToHead.ci?'Treat those two as tied.':'Both were strong choices.')+' The highest scoring one-Focus addition was '+named(workhorse.id)+' at '+pm(workhorse)+'.','',
'**What to review.** The lowest point estimates among cards without gold income were '+list(cut.slice(0,3).map(e=>e.id))+'. '+(repeat.length?'The losses for '+names(repeat)+' cleared the approximate margin in both tests.':'No non-gold card fell clearly below skipping in both tests.')+' If a starter card ranks low, that measures the cost of another copy in a 16-card deck. It does not establish the effect of removing one from the original 15.','',
'**How to compare cards.** Figures are strokes saved per nine. Positive values mean fewer strokes. The main test used '+num(main.perCard)+' holes per choice. The full in-game bot played '+num(full.perCard)+' more with new seeds. Classic and Signature split the main results by starting deck. All three legendary cards were added directly for comparison. They remain earned rewards.','',
'## Strongest additions','')
compactTable(all.slice(0,6))
p('The full search placed '+list(audit.fullTopFive)+' in its top five. '+overlap.length+' of these also made the main top five.','',
'## Weakest additions without gold income','')
compactTable(cut)
p('The lowest raw score across the full pool was '+named(bottom.id)+' at '+pm(bottom)+'. '+(bottom.gold?'It also generated '+fixed(bottom.gold,1)+' gold per nine. ':'')+'The bots did no shopping, so these scores exclude any benefit from spending the gold.','',
'## Gold income','',
'| Card | Gold per nine | Strokes saved | Full bot |','|:--|--:|--:|--:|')
for(const id of audit.gold)p('| '+named(id)+' | '+fixed(score(id).gold,1)+' | '+pm(score(id))+' | '+pm(score(id,full))+' |')
const trim=score(19),pr=audit.thin
const removals=Object.entries(trim.cuts).sort((a,b)=>b[1]-a[1]).map(([id,count])=>lookup(+id).name+' × '+num(count))
const trend=Math.abs(pr.persist.saved)<pr.persist.ci?'The effect of retaining those cuts was too small to separate from sampling variation.':pr.persist.saved>0?'The decks with persistent cuts used fewer strokes on average.':'Carrying cuts forward cost strokes on average under this policy.'
const hop=score(7),base=score(0)
p('','## What the bot actually did','',
'**Hop.** The bot estimated routes through water, compared them with dry lines, and checked the club and remaining rollout. With an extra Bounce Shot it chose '+num(hop.skips)+' routes that aimed to skip off water, compared with '+num(base.skips)+' in the control. These are planned water skips. Wind and spread can change where the shot lands. In a separate Pineglass test, it played Bounce Shot before Hop-Scotch. On a seven-yard wedge it left both unused, including for Prince Hopper.','',
'**Practice Swing.** The extra copy led to '+num(trim.pruned)+' permanent cuts in '+num(pr.trimmed)+' of '+num(main.groups)+' course runs. The deck ended at '+fixed(pr.avgSize)+' cards on average, from 16. The cuts were '+removals.join(', ')+'. The main result against skipping was '+pm(trim)+'.','',
'To isolate deck thinning, we replayed '+num(audit.controlReplayHoles)+' holes with the same starting conditions, comparing the control and Practice Swing. The second version restored the removed prints at each new tee. It still spent Focus and resolved the card within the hole. The difference in strokes saved per nine from keeping the cuts was '+pm(pr.persist,3)+'. '+trend+' The experiment covers a single course of nine or eleven holes. A longer campaign with upgrades may differ.','',
'**Timing and hidden cards.** When given a draw, a returned discard or a choice, the bot resolves the play and reevaluates the hand. It can use the visible hand, costs, owned cards, lies and public piles. It cannot inspect the order of future draws or a future spread sample. Replaying '+num(audit.uncachedHoles)+' holes without saved route evaluations reproduced every recorded row, including the card use counts.','',
'## Ranking of all 86 cards','',
'Numbers beginning with # are permanent card IDs. The leftmost column is the rank by mean strokes saved, with ties given the same rank. “Plays” counts uses of the added copy. A card may be played more than once on a hole. “Bonus” is the percentage of its plays that met a Lead, Clutch or Rescue condition.','',
'| Rank | Card | Rarity | Focus | Main ± margin | Full bot ± margin | Plays | Bonus | Gold / 9 |',
'|--:|:--|:--|--:|--:|--:|--:|--:|--:|')
for(const e of all){
 const a=stats(e.id)
 p('| '+[a.rank,named(e.id),cap(e.tier),e.price,pm(e,3),pm(a.deep.total,3),num(e.plays),e.word?e.word+' '+fixed(e.rate*100,1)+'%':'—',e.gold?fixed(e.gold,1):'—'].join(' | ')+' |')
}
p('','## Method and limits','',
'- The 86 permanent cards are unchanged from Build 85. These matches use uncursed practice holes. See VESPER.md for the separate campaign comparison with and without the three curses.',
'- Build 85 removed Distance Control, Stinger, Dispel, Foot Wedge, Barkskin and Badger Burrow. The Giant’s Signature deck uses Clean and Place. Sir Rowan’s uses Briar Patch. The original Classic deck is unchanged.',
'- Fourteen of the sixteen starting decks and all retained card effects were unchanged between Builds 84 and 85. For those combinations we kept the existing matched trials and excluded the six removed additions. We replayed both changed Signature decks across all courses and seeds with the new pool, including the thinning check. The included raw rows contain only the final 86 cards and the skip control.',
'- Each golfer started with the regular 15-card deck or its signature variant, alternating by seed. The test compared one extra unupgraded copy with leaving that slot empty. A print was shuffled into a uniformly sampled position each tee. The other cards kept the same relative shuffle across the comparisons. The weather, initial gear, lie and spread seed for each swing were matched.',
'- The tests played all the way through each hole with the game’s physics, penalties, putts and Scramble choices. The decision planner compared legal card sequences with an unmodified swing. The faster pass considered up to 64 card states and sampled up to 20 final landings per route. The full pass allowed 160 states and 64 final landings per route. Distinct seeds test how the rankings generalize.',
'- The main pass used 16 seeds (84–99). The full pass used four more (104–107). Both covered '+audit.courses.join(', ')+'. Each pass had 86 additions and one unchanged control. The full test therefore consists of '+num(main.count)+' main and '+num(full.count)+' full-search holes. Replays for verification are separate.',
'- The ± value is an approximate 95% margin for the difference against skipping, grouped by golfer, course and seed. Every hole has equal weight. The top-two comparison and the Practice Swing replay compare the two indicated choices directly. The deck splits and individual course estimates have fewer observations.',
'- '+confident.length+' main estimates cleared zero on the positive side and '+below.length+' on the negative side. The intervals describe individual comparisons without a correction for selecting among 86 cards. Treat small rank differences as uncertain. The tests measure immediate scoring, with no later spending, upgrades or equipment changes. Ranks are for review. A low ranking does not automatically cut a card or change its rarity.','')
save('BALANCE.md',l.join('\n'))
const columns=['Rank','Card ID','Name','Rarity','Focus','Starter copies','Card text','Keyword','Main saved per 9','Main 95% margin','Full bot saved per 9','Full 95% margin','Classic saved per 9','Signature saved per 9','Gold per 9','Plays','Holes seen','Bonus triggers','Trigger rate (%)','Better holes','Same holes','Worse holes','Planned water skips','Penalties per 9','Permanent cuts','Category','Alternate art','Mark cut']
const csv=[columns]
for(const e of all){
 const q=lookup(e.id),z=stats(e.id)
 const vals=[z.rank,q.id,q.name,cap(q.tier),q.price,q.starter,'“'+q.labels.join(' ')+'”',q.word,
    fixed(e.saved,4),fixed(e.ci,4),fixed(z.deep.total.saved,4),fixed(z.deep.total.ci,4),fixed(z.classic.saved,4),fixed(z.signature.saved,4),fixed(e.gold,2),e.plays,e.seen,e.word?e.activations:'',e.word?fixed(e.rate*100,1):'',z.better,z.equal,z.worse,e.skips,fixed(e.pen,3),e.pruned,group(q),q.editions?'Dwarf and Wizard':'','']
 assert.equal(vals.length,columns.length)
 assert.equal(z.better+z.equal+z.worse,main.perCard)
 csv.push(vals)
}
const quote=s=>'"'+String(s).replaceAll('"','""')+'"'
save('CARDS.csv','\ufeff'+csv.map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n')
console.log('Ranked '+all.length+' prints. '+num(audit.scored)+' scored holes. Main top five '+list(top5)+'. Lowest three excluding income '+list(cut.slice(0,3).map(q=>q.id))+'.')

