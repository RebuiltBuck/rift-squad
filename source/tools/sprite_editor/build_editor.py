# Builds the Rift Squad sprite editor page (tools/sprite_editor/index.html) with every hero's current sprite embedded.
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = json.load(open(os.path.join(ROOT, 'src/sprites_gba.json')))
d = open(os.path.join(ROOT, 'src/data.js')).read()
HEROES = re.findall(r"\{ id: '(\w+)',\s+(?:captain: true, )?name: '([^']+)'", d)[:20]
DRAFTS = json.loads(open(sys.argv[1]).read()) if len(sys.argv) > 1 else {}
R = open(os.path.join(ROOT, 'src/render.js')).read()
BX = {k: json.loads(v) for k, v in re.findall(r"(\w+): (\[\[[\d, \[\]]*\]\])", re.search(r"const BLINK_EXTRA = \{(.*?)\};", R).group(1))}
def blink_of(hid, s):
    if s.get('blink'): return s['blink']
    b = BX.get(hid, [])
    if s['w'] < 24: b = [[x + (24 - s['w']) // 2, y + 21 - len(s['rows'])] for x, y in b]
    return b
def boxed(s):
    rows = list(s['rows'])
    if s['w'] < 24:                                     # old 16x20 heroes go in the 24x22 box: centred, feet on row 20
        padx = (24 - s['w']) // 2
        rows = ['.' * padx + r + '.' * (24 - s['w'] - padx) for r in rows]
        rows = ['.' * 24] * (21 - len(rows)) + rows + ['.' * 24]
    return rows
out = []
for hid, name in HEROES:
    g = S[hid]; s = DRAFTS.get(hid) or g
    e = {'id': hid, 'name': name, 'w': 24, 'h': len(boxed(s)), 'pal': s['pal'], 'rows': boxed(s),
         'front': s.get('front', []), 'blink': blink_of(hid, s), 'draft': hid in DRAFTS}
    if hid in DRAFTS:                                   # keep the in-game version for the side-by-side preview
        e['game'] = {'h': len(boxed(g)), 'pal': g['pal'], 'rows': boxed(g), 'front': g.get('front', []), 'blink': blink_of(hid, g)}
    out.append(e)
data = json.dumps(out, separators=(',', ':')).replace('<', '\\u003c')
html = open(os.path.join(ROOT, 'tools/sprite_editor/template.html')).read().replace('/*HEROES*/[]', data)
open(os.path.join(ROOT, 'tools/sprite_editor/index.html'), 'w').write(html)
print('ok', len(html))
