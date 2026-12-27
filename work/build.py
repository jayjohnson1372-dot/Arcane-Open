# Rebuild offline HTML from the release art and editable JavaScript modules.
import base64,pathlib,json,sys,os,tempfile
root=pathlib.Path(__file__).resolve().parent
def get(name):return (root/(name+'.js')).read_text()
files={int(f.stem[4:]):f for f in (root/'art').glob('art-*.*')}
assert len(files)==len(list((root/'art').glob('art-*.*'))),'Conflicting art IDs'
art=[None]*(max(files)+1)
for i,f in files.items():
    fmt=f.suffix[1:]
    assert fmt in ('png','webp','jpeg'),f
    art[i]='data:image/'+fmt+';base64,'+base64.b64encode(f.read_bytes()).decode()
scripts=json.loads((root/'current.json').read_text())
js='\n'.join(get(k) for k in scripts)
book=json.loads((root/'spriteBook.json').read_text())
js='const spriteBook='+json.dumps(book,separators=(',',':'))+'\n'+js
embedded=''.join('<script>window.arcaneImage('+str(i)+','+json.dumps(u)+')</script>\n' for i,u in enumerate(art) if u)
# This record stays inline when the native packer splits the art files.
# 158 has a full-resolution PNG path independent of WebP and file access.
rescue={158:'data:image/png;base64,'+base64.b64encode((root/'recovery/158.png').read_bytes()).decode(),159:art[159],160:art[160]}
embedded+='<script>window.arcaneBoot.scenery='+json.dumps(rescue,separators=(',',':'))+'</script>\n'
count=sum(bool(u) for u in art)
track=base64.b64encode((root/'audio/fairway-light.mp3').read_bytes()).decode()
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no"><title>Arcane Open</title>
<style>
html,body{padding:0;margin:0;overflow:hidden;background:#10162c;color:#ffdb8b;touch-action:none;user-select:none;-webkit-user-select:none}
canvas{display:block;position:absolute;top:50%;left:50%;outline:none}
#start{position:absolute;inset:0;z-index:1;display:grid;justify-items:center;align-items:end;background-color:#180f24;background-image:linear-gradient(transparent 42%,#061e20df 83%,#031a1bf5),url('"""+art[39]+"""');background-position:72% 40%;background-repeat:no-repeat;background-size:100% 100%,cover}
#lodge{position:relative;width:min(80vw,410px);margin:0 0 clamp(22px,8.5vh,86px);text-align:center;font:700 clamp(19px,3.3vh,28px)/1.25 Georgia,serif;color:#ffefbc;text-shadow:0 2px 5px #241122}
#lodge small{display:block;font:600 14px/1.4 "Trebuchet MS",sans-serif;letter-spacing:.08em;color:#f6d998;margin:14px auto 0}
progress{display:block;box-sizing:border-box;width:100%;height:12px;border:2px solid #d39849;border-radius:7px;background:#110f22;color:#ffce5b;margin:18px auto 0;overflow:hidden;appearance:none;-webkit-appearance:none}
progress[hidden]{display:none}
progress::-webkit-progress-bar{background:#110f22}
progress::-webkit-progress-value{background:linear-gradient(90deg,#e98125,#ffc44e,#fff3ab)}
progress::-moz-progress-bar{background:linear-gradient(90deg,#e98125,#ffc44e,#fff3ab)}
button{border:2px solid #f9c371;border-radius:8px;font:700 17px Georgia;color:#38210d;background:#ffdb8b;cursor:pointer;margin:20px auto 0;padding:10px 25px}
/* A composited loading indicator stays in motion while the course canvas
   finishes a large paint. Its anchor uses the same rotation as the game. */
#travel-lights{position:absolute;pointer-events:none;left:50%;top:50%;width:0;height:0;z-index:1}
#travel-lights i{position:absolute;top:-3.5px;left:-3.5px;width:7px;height:7px;background:#ffd462;transform:rotate(45deg);animation:pulse 1.05s ease-in-out infinite}
#travel-lights i:nth-child(2){left:13.5px;animation-delay:-.87s;background:#fff2c6}
#travel-lights i:nth-child(3){left:30.5px;animation-delay:-.69s}
@keyframes pulse{0%,100%{opacity:.55;transform:rotate(45deg) scale(.72)}50%{opacity:1;transform:rotate(45deg) scale(1.23)}}
</style><div id="travel-lights" hidden aria-hidden="true"><i></i><i></i><i></i></div><main id="start"><div id="lodge"><span id="progress" role="status">Opening the clubhouse…</span><progress id="artwork" value="0" max="100" aria-label="Game artwork"></progress><small>Arcane Open  ·  Build 102</small><button id="retry" hidden>Try again</button></div></main>
<script>"""+get("startup")+"""</script>
<canvas id="game" aria-label="Arcane Open, a turn-based fantasy golf game. Press Enter to start or continue, T for the tutorial, P for practice, W for the winter preview, G on the title screen to view golfers, M for play modes, J for your journal, E for the course editor, O for settings, I for the Encyclopedia and H for the Field Guide. Hover over a card to read its abilities. Choose a golfer by clicking a banner or pressing 1 through 8 and Enter. Click a target to aim. Shift-click to mark a spot. Use minus or plus for power, 1 through 8 for cards, Q and E for clubs, R to aim toward the pin at your chosen power, F for wedge lock and Space to swing. For Scramble, click a highlighted ball after both stop. Choose a reward with 1, 2 or 3 or skip with S. Walk with WASD and press E to visit a stop in the Glade. Pay for one tree deal per visit, then select and confirm your card."></canvas>
<script>
(()=>{
"""+js+"""
const assets=new Array("""+str(len(art))+""").fill(null)
"""+get("boot")+"""
})()
</script>
<script>window.arcaneSong='"""+track+"""'</script>
"""+embedded+'<script>window.arcaneFinish('+str(count)+')</script>\n</html>'

out=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'outputs/Arcane Open.html'
out.parent.mkdir(exist_ok=True,parents=True)
with tempfile.TemporaryDirectory(dir=out.parent) as stage:
    tmp=pathlib.Path(stage)/'Arcane Open.html'
    tmp.write_text(html)
    os.replace(tmp,out)
print(out,count,'images',len(scripts),'modules')
