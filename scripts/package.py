from pathlib import Path
import json
import zipfile
base=Path(__file__).resolve().parent.parent
plugin=base/'yt-icons'
expected={plugin/'LICENSE.txt',plugin/'assets/picker.css',plugin/'includes/settings.php',plugin/'assets/brand.svg',plugin/'includes/svg.php',plugin/'includes/custom.php',plugin/'yt-icons.php',plugin/'readme.txt',plugin/'assets/icons.js',plugin/'assets/lucide/LICENSE.txt',plugin/'assets/tabler/LICENSE.txt'}
for folder,count in [(plugin/'assets/lucide',1695),(plugin/'assets/tabler/outline',5683),(plugin/'assets/tabler/filled',1376)]:
    rows=json.loads((folder/'index.json').read_text())
    names=[row if isinstance(row,str) else row[0] for row in rows]
    assert len(names)==count and len(set(names))==count
    expected.add(folder/'index.json')
    expected.update(folder/(n+'.svg') for n in names)
phosphor=plugin/'assets/phosphor'
names=[row[0] for row in json.loads((phosphor/'index.json').read_text())]
assert len(names)==1512 and len(set(names))==1512
expected.update([phosphor/'index.json',phosphor/'LICENSE.txt'])
for style in ['regular','thin','light','bold','fill','duotone']:
    expected.update(phosphor/style/(name+'.svg') for name in names)
assert {p for p in plugin.rglob('*') if p.is_file()}==expected
dest=base.parent/'YT_Icons_1.0.1.zip'
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(expected):z.write(p,p.relative_to(base))
with zipfile.ZipFile(dest) as z:
    assert z.testzip() is None
    assert len(z.namelist())==17842
    for p in expected:assert z.read(str(p.relative_to(base)))==p.read_bytes()
print(dest)
