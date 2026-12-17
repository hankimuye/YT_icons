"""Generate trusted, validated Tabler assets from a pinned npm package."""
from pathlib import Path
import json, os, re, shutil, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
package=Path(os.environ.get('TABLER_DIR',root/'node_modules/@tabler/icons'))
version=json.loads((package/'package.json').read_text())
assert version['name']=='@tabler/icons' and version['version']=='3.59.0'
source=package/'icons'
metadata=json.loads((package/'icons.json').read_text())
out=root/'yt-icons/assets/tabler'
ns='{http://www.w3.org/2000/svg}'
ET.register_namespace('',ns[1:-1])
allowed={'d','fill','stroke','opacity'}
root_attrs={'width','height','viewBox','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','class'}
counts={'outline':5683,'filled':1376}
total=0
for style,count in counts.items():
    files=sorted((source/style).glob('*.svg'))
    assert len(files)==count,(style,len(files))
    dest=out/style
    dest.mkdir(parents=True,exist_ok=True)
    records=[]
    for f in files:
        name=f.stem
        assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',name),name
        data=f.read_bytes()
        assert b'<!DOCTYPE' not in data.upper() and b'<!ENTITY' not in data.upper()
        svg=ET.fromstring(data)
        assert svg.tag==ns+'svg' and svg.get('viewBox')=='0 0 24 24',name
        assert set(svg.attrib)<=root_attrs,name
        assert svg.get('fill')==('none' if style=='outline' else 'currentColor'),name
        assert svg.get('stroke')==('currentColor' if style=='outline' else None),name
        svg.attrib.pop('class',None)
        svg.set('width','20')
        svg.set('height','20')
        for child in svg:
            assert child.tag==ns+'path' and len(child)==0 and set(child.attrib)<=allowed,name
            assert 'd' in child.attrib and child.attrib.get('fill','none') in {'none','currentColor'},name
            assert child.attrib.get('stroke','none')=='none',name
            if 'opacity' in child.attrib: assert 0<=float(child.attrib['opacity'])<=1
        # No script, links, CSS, custom attributes, or additional namespaces.
        (dest/(name+'.svg')).write_bytes(ET.tostring(svg,encoding='utf-8')+b'\n')
        info=metadata.get(name,{})
        tags=info.get('tags',[])
        category=info.get('category','')
        assert isinstance(tags,list) and all(t is None or isinstance(t,(str,int)) for t in tags) and isinstance(category,str)
        records.append([name,' '.join([category,*(str(t) for t in tags if t is not None)]).strip()])
    (dest/'index.json').write_text(json.dumps(records,ensure_ascii=False,separators=(',',':'))+'\n')
    print(style,len(records))
    total+=len(records)
shutil.copyfile(package/'LICENSE',out/'LICENSE.txt')
print('Generated',total,'validated Tabler SVGs and two search indexes.')
