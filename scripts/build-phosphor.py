"""Generate a validated Phosphor pack backed by the official pinned package."""
from pathlib import Path
import json, os, re, shutil, subprocess, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
package=Path(os.environ.get('PHOSPHOR_DIR',root/'node_modules/@phosphor-icons/core')).resolve()
version=json.loads((package/'package.json').read_text())
assert version['name']=='@phosphor-icons/core' and version['version']=='2.1.1'
source=package/'assets'
out=root/'yt-icons/assets/phosphor'
ns='{http://www.w3.org/2000/svg}'
ET.register_namespace('',ns[1:-1])
styles=['regular','thin','light','bold','fill','duotone']
canonical=None
for style in styles:
    files=sorted((source/style).glob('*.svg'))
    assert len(files)==1512,(style,len(files))
    dest=out/style
    dest.mkdir(parents=True,exist_ok=True)
    names=set()
    for f in files:
        if style=='regular': name=f.stem
        else:
            assert f.stem.endswith('-'+style),f.name
            name=f.stem.removesuffix('-'+style)
        assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',name) and name not in names,name
        names.add(name)
        data=f.read_bytes()
        assert b'<!DOCTYPE' not in data.upper() and b'<!ENTITY' not in data.upper()
        svg=ET.fromstring(data)
        assert svg.tag==ns+'svg' and svg.get('viewBox')=='0 0 256 256',name
        assert set(svg.attrib)=={'viewBox','fill'} and svg.get('fill')=='currentColor',name
        svg.set('width','20')
        svg.set('height','20')
        for child in svg:
            assert child.tag==ns+'path' and len(child)==0 and set(child.attrib)<={'d','opacity'},name
            assert 'd' in child.attrib,name
            if 'opacity' in child.attrib: assert 0<=float(child.attrib['opacity'])<=1
        (dest/(name+'.svg')).write_bytes(ET.tostring(svg,encoding='utf-8')+b'\n')
    if canonical is None:canonical=names
    else:assert names==canonical,style
    print(style,len(names))
# One shared metadata index suffices for the six identical name sets.
meta_js="const {icons}=await import(process.argv[1]);console.log(JSON.stringify(icons));"
meta=json.loads(subprocess.check_output(['node','--input-type=module','-e',meta_js,(package/'dist/index.mjs').as_uri()]))
by_name={item['name']:item for item in meta}
assert len(by_name)==1512 and set(by_name)==canonical
rows=[]
for name in sorted(canonical):
    item=by_name[name]
    keywords=[*item.get('categories',[]),*item.get('tags',[])]
    assert all(isinstance(k,str) for k in keywords),name
    rows.append([name,' '.join(keywords)])
(out/'index.json').write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n')
shutil.copyfile(package/'LICENSE',out/'LICENSE.txt')
print('Generated',len(canonical)*len(styles),'validated Phosphor SVGs and shared keyword index.')
