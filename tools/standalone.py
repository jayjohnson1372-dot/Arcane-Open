"""Build a single-file edition from the offline game. Requires only Python 3."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
page = (root / "index.html").read_text(encoding="utf-8")
game = (root / "arcane.js").read_text(encoding="utf-8")
sheets = []
for name in re.findall(r'<script src="(art/[^"]+)"></script>', page):
    script = (root / name).read_text(encoding="utf-8").strip()
    if not script.startswith("window.arcaneArt.push(") or not script.endswith(");"):
        raise ValueError("Unrecognized sprite pack " + name)
    sheets.append(script[len("window.arcaneArt.push("):-2])
game = game.replace("window.arcaneArt.map", "[" + ",".join(sheets) + "].map")
single = page.split("<script>")[0] + "<script>\n" + game + "</script></html>"
output = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "Arcane Open.html"
output.write_text(single, encoding="utf-8")
print("Built", output)
