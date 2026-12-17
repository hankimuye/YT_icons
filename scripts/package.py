from pathlib import Path
import json
import zipfile
base=Path(__file__).resolve().parent.parent
plugin=base/'yt-icons'
icons=plugin/'assets/lucide'
names=json.loads((icons/'index.json').read_text())
assert len(names)==1695 and len(set(names))==1695
expected={plugin/'yt-icons.php',plugin/'readme.txt',plugin/'assets/icons.js',icons/'index.json',icons/'LICENSE.txt'} | {icons/(n+'.svg') for n in names}
assert {p for p in plugin.rglob('*') if p.is_file()}==expected
dest=base.parent/'YT_Icons_0.2.0-beta.1.zip'
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(expected):z.write(p,p.relative_to(base))
with zipfile.ZipFile(dest) as z:
    assert z.testzip() is None
    assert len(z.namelist())==1700
    for p in expected:assert z.read(str(p.relative_to(base)))==p.read_bytes()
print(dest)
