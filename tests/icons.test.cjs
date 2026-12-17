const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../yt-icons/assets/icons.js'), 'utf8');
const iconsPath=path.join(__dirname,'../yt-icons/assets/lucide');
const names=JSON.parse(fs.readFileSync(path.join(iconsPath,'index.json')));
const tablerPath=path.join(__dirname,'../yt-icons/assets/tabler');
const outline=JSON.parse(fs.readFileSync(path.join(tablerPath,'outline/index.json')));
const filled=JSON.parse(fs.readFileSync(path.join(tablerPath,'filled/index.json')));
const phosphorPath=path.join(__dirname,'../yt-icons/assets/phosphor');
const phonames=JSON.parse(fs.readFileSync(path.join(phosphorPath,'index.json')));
const styles=['regular','thin','light','bold','fill','duotone'];
const loaded={lucide:names.map(n=>[n,'']),'tabler-outline':outline,'tabler-filled':filled,...Object.fromEntries(styles.map(s=>['phosphor-'+s,phonames]))};
const base='https://example.test/wp-content/plugins/yt-icons/assets/';
function element(attrs,children=[]) {
  return {nodeType:1,getAttribute:name=>Object.hasOwn(attrs,name)?attrs[name]:null,querySelectorAll:()=>children};
}
function harness(context, delayed=false, body=element({}),tabs=null) {
  let registrations=[], events=[], listeners=[], requests=[], observers=[];
  const window={};
  const setup=()=>{
    window.UIkit={icon:{add:(...args)=>registrations.push(args)}};
    window.Vue={events:{on:(...args)=>events.push(args)}};
  };
  if(!delayed)setup();
  const document={body,currentScript:{src:base+'icons.js',getAttribute:name=>({'data-yti-context':context,'data-yti-endpoint':'https://example.test/wp-admin/admin-ajax.php','data-yti-nonce':'testnonce','data-yti-manage':'1','data-yti-tabs':tabs}[name]??null)},readyState:'loading',
    addEventListener(name,callback,options){listeners.push({name,callback,options});}};
  const fetch=async (url,options)=>{
    requests.push(url);
    if(url.includes('admin-ajax.php')){
      const action=options?.body?.get('action')||new URL(url).searchParams.get('action');
      const row={id:'yti-custom-12345678-1234-4123-8123-123456789abc',label:'My lighthouse',keywords:'sea coast'};
      let data;
      if(action==='yti_custom_list')data=[row];
      else if(action==='yti_custom_svg')data={svg:'<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor"><path d="M1 1"/></svg>'};
      else if(action==='yti_custom_upload')data=row;
      else if(action==='yti_custom_update')data={...row,label:options.body.get('label'),keywords:options.body.get('keywords')};
      else return {ok:false,json:async()=>({success:false,data:{message:'No action'}})};
      return {ok:true,json:async()=>({success:true,data})};
    }
    const relative=url.slice(base.length);
    if(!/^(?:(?:lucide|tabler\/(?:outline|filled)|phosphor)\/index\.json|(?:lucide|tabler\/(?:outline|filled)|phosphor\/(?:regular|thin|light|bold|fill|duotone))\/[a-z0-9-]+\.svg)$/.test(relative))return {ok:false};
    const filename=path.join(__dirname,'../yt-icons/assets',relative);
    if(!fs.existsSync(filename))return {ok:false};
    if(relative.endsWith('index.json'))return {ok:true,json:async()=>JSON.parse(fs.readFileSync(filename))};
    return {ok:true,text:async()=>fs.readFileSync(filename,'utf8')};
  };
  class MutationObserver {constructor(cb){this.cb=cb;observers.push(this);}observe(){}}
  // A minimal parser double; real generated XML is independently checked by
  // the catalogue validation test and the optional browser fixture.
  class DOMParser {parseFromString(svg){
    const rootMarkup=svg.slice(0,svg.indexOf('>'));
    const attrs={fill:rootMarkup.match(/fill="([^"]+)"/)[1]};
    const stroke=rootMarkup.match(/stroke="([^"]+)"/);if(stroke)attrs.stroke=stroke[1];
    return {doctype:null,querySelector:()=>null,documentElement:{
      localName:'svg',namespaceURI:'http://www.w3.org/2000/svg',attributes:Object.keys(attrs).map(name=>({name,value:attrs[name]})),
      children:[],getAttribute:name=>attrs[name]??null,outerHTML:svg
    }};
  }}
  vm.runInNewContext(source,{window,document,URL,fetch,MutationObserver,DOMParser,FormData});
  return {registrations,events,listeners,setup,requests,observers};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const component=(h,name="Lucide")=>h.events[0][1]({}).find(tab=>tab.name===name).component;
test('legacy IDs and SVGs remain identical in both contexts',()=>{
  const editor=harness('editor'),frontend=harness('frontend');
  assert.equal(editor.registrations.length,1); assert.equal(frontend.events.length,0);
  assert.deepEqual(Object.keys(editor.registrations[0][0]),['yti-test-lighthouse','yti-test-sailing-boat','yti-test-heritage-arch','yti-test-scroll']);
  assert.deepEqual(Object.keys(editor.registrations[0][0]),Object.keys(frontend.registrations[0][0]));
});
test('native tab appends without mutating other extensions',()=>{
  const h=harness('editor');const [name,cb,priority]=h.events[0];assert.equal(name,'iconsModalTabs');assert.equal(priority,-1000);
  const old=Object.freeze([{name:'Other'}]);const tabs=cb({result:old});assert.equal(tabs[0],old[0]);assert.deepEqual(Array.from(tabs,x=>x.name),['Other','Lucide','Tabler','My Icons']);assert.equal(old.length,1);
  assert.equal(cb({result:tabs}),undefined);assert.equal(cb({result:123}),undefined);
});
test('visibility settings hide only picker tabs; preserve old IDs and other extensions',async()=>{
  const h=harness('editor',false,element({},[element({'uk-icon':'yti-lucide-book-open'}),element({'uk-icon':'yti-custom-12345678-1234-4123-8123-123456789abc'})]),'tabler');
  const tabs=h.events[0][1]({result:[{name:'Native'}]});
  assert.deepEqual(Array.from(tabs,t=>t.name),['Native','Tabler']);
  await settle();
  assert(h.registrations.some(r=>r[0]==='yti-lucide-book-open'));
  assert(h.registrations.some(r=>r[0]==='yti-custom-12345678-1234-4123-8123-123456789abc'));
  const allHidden=harness('editor',false,element({}),'');
  assert.equal(allHidden.events[0][1]({result:[{name:'Native'}]}),undefined);
});
test('separate collections, name search, Tabler style and pagination',()=>{
  const h=harness('editor'),L=component(h),T=component(h,'Tabler');
  const search=(C,s,collection)=>Array.from(C.computed.results.call({search:s,collection,loaded}),x=>x.id);
  assert.equal(search(L,'','lucide').length,1695);
  assert.equal(search(T,'','tabler').length,7059);
  assert.equal(search(T,'','tabler-outline').length,5683);
  assert.equal(search(T,'','tabler-filled').length,1376);
  assert(search(T,'hospital','tabler-outline').includes('yti-tabler-outline-ambulance'));
  assert(search(L,'BOOK OPEN','lucide').includes('yti-lucide-book-open'));
  assert.deepEqual(search(L,'','phosphor'),[]);
  assert.deepEqual(search(T,'','lucide'),[]);
  const results=search(L,'','lucide');assert.equal(L.computed.pages.call({results}),18);
  assert.equal(L.computed.items.call({results,page:18}).length,63);
});
// Vue render functions exercised without needing the proprietary theme or a browser.
function vnode(tag,props,children) {
  if(typeof props==='string'||Array.isArray(props))return {tag,props:{},children:props};
  return {tag,props:props||{},children:children??[]};
}
function nodes(node,predicate) {
  if(!node||typeof node!=='object')return [];
  return [...(predicate(node)?[node]:[]),...(Array.isArray(node.children)?node.children.flatMap(n=>nodes(n,predicate)):[])];
}
function renderedState(C,extra={}){
  const state={...C.data(),...extra,$refs:{grid:{scrollTop:400}},$emit:()=>{}};
  for(const [key,method] of Object.entries(C.methods))state[key]=method.bind(state);
  for(const [key,method] of Object.entries(C.computed))Object.defineProperty(state,key,{get:method.bind(state)});
  return state;
}
test('compact Tabler picker uses icon-only accessible tiles, style filter and pagination',()=>{
  const C=component(harness('editor'),'Tabler');
  const state=renderedState(C,{loaded,loading:false});
  let v=C.render.call(state,vnode);
  const tiles=nodes(v,n=>n.props?.class==='yti-tile');
  assert.equal(tiles.length,96);
  const tile=tiles[0],label=tile.props.attrs.title;
  assert.equal(tile.props.attrs['aria-label'],'Select '+label);
  assert.match(label,/Tabler outline/);
  assert.equal(tile.children.length,1);
  assert.equal(tile.children[0].props.class,'yti-preview yti-preview-static');
  assert.match(tile.children[0].props.style['--yti-preview-url'],/tabler\/outline\//);
  tile.props.on.focus(); assert.equal(state.activeName,label);
  tile.props.on.blur({currentTarget:{matches:()=>false}});assert.equal(state.activeName,'');
  const next=nodes(v,n=>n.tag==='button'&&n.children==='Next')[0];next.props.on.click();
  assert.equal(state.page,2);assert.equal(state.$refs.grid.scrollTop,0);
  const search=nodes(v,n=>n.tag==='input'&&n.props.attrs.type==='search')[0];
  state.$refs.grid.scrollTop=500;search.props.on.input({target:{value:'heart'}});
  assert.equal(state.page,1);assert.equal(state.$refs.grid.scrollTop,0);
  const filter=nodes(v,n=>n.tag==='select')[0];
  filter.props.on.change({target:{value:'tabler-filled'}});
  assert.equal(state.collection,'tabler-filled');assert(state.results.every(x=>x.collection==='tabler-filled'));
});
test('My Icons uses the same tile style and retains labelled editing and upload',()=>{
  const C=component(harness('editor'),'My Icons');
  const row={id:'yti-custom-12345678-1234-4123-8123-123456789abc',label:'My icon',keywords:'test'};
  const state=renderedState(C,{rows:[row],loading:false});
  const v=C.render.call(state,vnode);
  const tile=nodes(v,n=>n.props?.class==='yti-tile')[0];
  assert.equal(tile.props.attrs.title,'My icon');assert.equal(tile.children.length,1);
  assert.match(tile.children[0].props.attrs['uk-icon'],/ratio: 1.8/);
  const edit=nodes(v,n=>n.props?.class==='yti-edit')[0];
  assert.equal(edit.props.attrs['aria-label'],'Edit My icon');
  edit.props.on.click();assert.equal(state.editing,row.id);
  assert.equal(nodes(v,n=>n.tag==='input'&&n.props.attrs.type==='file').length,1);
});
test('editor stylesheet is scoped and contains responsive grid, larger previews and focus treatment',()=>{
  const css=fs.readFileSync(path.join(__dirname,'../yt-icons/assets/picker.css'),'utf8');
  assert.match(css,/grid-template-columns: repeat\(auto-fill, minmax\(68px, 1fr\)\)/);
  assert.match(css,/\.yti-picker \.yti-tile:focus-visible/);
  assert.match(css,/width: 36px/);
  assert.match(css,/mask: var\(--yti-preview-url\)/);
});
test('each tab loads only its own index, never Phosphor',async()=>{
  const h=harness('editor');assert.equal(h.requests.length,0);
  const L=component(h),T=component(h,'Tabler');
  const l=L.data(),t=T.data();await L.mounted.call(l);
  assert.deepEqual(h.requests,[base+'lucide/index.json']);
  await T.mounted.call(t);
  assert.deepEqual(h.requests.slice(1).sort(),[base+'tabler/filled/index.json',base+'tabler/outline/index.json']);
  assert.equal(t.loaded['tabler-filled'].length,1376);
});
test('My Icons lists, searches, uploads, edits, registers and emits persistent ID',async()=>{
  const h=harness('editor'),C=component(h,'My Icons'),events=[];
  const state={...C.data(),$emit:(...args)=>events.push(args)};
  await C.mounted.call(state);
  assert.equal(state.rows.length,1);state.search='sea';
  assert.equal(C.computed.results.call(state).length,1);
  const row=state.rows[0];await C.methods.choose.call(state,row);
  assert.deepEqual(events,[['select',row.id]]);
  assert.equal(h.registrations.at(-1)[0],row.id);
  const file=new Blob(['<svg/>'],{type:'image/svg+xml'});Object.defineProperty(file,'name',{value:'test.svg'});
  await C.methods.upload.call(state,[file]);assert.equal(state.rows.length,2);
  assert.equal(state.notice,'1 icon uploaded.');
  await C.methods.upload.call(state,[{name:'bad.html',size:10}]);assert.match(state.error,/Choose a .svg/);
  C.methods.edit.call(state,row);state.label='Renamed';state.keywords='new';
  await C.methods.save.call(state);assert.equal(state.rows[0].label,'Renamed');assert.equal(state.rows[0].id,row.id);
});
test('custom frontend fetches only the requested UUID, never lists icons',async()=>{
  const id='yti-custom-12345678-1234-4123-8123-123456789abc';
  const h=harness('frontend',false,element({},[element({'uk-icon':id}),element({'uk-icon':id}),element({'uk-icon':'yti-custom-../test'})]));
  await settle();
  assert.equal(h.requests.length,1);assert.match(h.requests[0],/action=yti_custom_svg/);
  assert.equal(h.registrations.at(-1)[0],id);
});
test('select waits for selected local SVG before emitting the native ID',async()=>{
  const h=harness('editor');const C=component(h);const events=[];
  const state={...C.data(),$emit:(...args)=>events.push(args)};
  await C.methods.choose.call(state,{id:'yti-lucide-book-open'});
  assert.deepEqual(events,[['select','yti-lucide-book-open']]);assert(h.requests[0].endsWith('/book-open.svg'));
  assert.equal(h.registrations[1][0],'yti-lucide-book-open');assert.equal(state.selectionFailed,false);
  await C.methods.choose.call(state,{id:'yti-tabler-outline-anchor'});
  await C.methods.choose.call(state,{id:'yti-tabler-filled-heart'});
  assert.deepEqual(events.slice(1),[['select','yti-tabler-outline-anchor'],['select','yti-tabler-filled-heart']]);
  assert(h.requests.some(url=>url.endsWith('tabler/filled/heart.svg')));
  await C.methods.choose.call(state,{id:'yti-phosphor-duotone-heart'});assert.deepEqual(events.at(-1),['select','yti-phosphor-duotone-heart']);assert(h.requests.some(url=>url.endsWith('phosphor/duotone/heart.svg')));
});
test('frontend loads only visible/added custom IDs, deduplicates and ignores traversal',async()=>{
  const body=element({},[element({'uk-icon':'icon: yti-lucide-book-open; ratio:2'}),element({'uk-icon':'home'}),element({'uk-icon':'yti-lucide-book-open'}),element({'uk-icon':'yti-lucide-../secret'})]);
  const h=harness('frontend',false,body);await settle();
  assert.deepEqual(h.requests,[base+'lucide/book-open.svg']);
  h.observers[0].cb([{type:'childList',addedNodes:[element({'data-uk-icon':'yti-tabler-filled-heart'})]}]);await settle();
  assert.deepEqual(h.requests,[base+'lucide/book-open.svg',base+'tabler/filled/heart.svg']);h.observers[0].cb([{type:'childList',addedNodes:[element({'uk-icon':'yti-phosphor-light-acorn'})]}]);await settle();
  assert.equal(h.requests.at(-1),base+'phosphor/light/acorn.svg');assert(!h.requests.some(r=>r.endsWith('index.json')));
});
test('delayed registry initializes once and absent runtime fails safely',()=>{
  const h=harness('editor',true);assert.equal(h.registrations.length,0);h.setup();h.listeners[0].callback();h.listeners[0].callback();assert.equal(h.registrations.length,1);assert.equal(h.events.length,1);
  const missing=harness('editor',true);assert.doesNotThrow(()=>missing.listeners[0].callback());
});
test('all 1695 actual files available with stable local index and licence',()=>{
  assert.equal(names.length,1695);assert.equal(new Set(names).size,1695);
  for(const name of names){assert.match(name,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);const data=fs.readFileSync(path.join(iconsPath,name+'.svg'),'utf8');assert(data.startsWith('<svg '));assert(data.includes('stroke="currentColor"'));assert.doesNotMatch(data,/<script|onload=|href=|<foreignObject/i);}
  const license=fs.readFileSync(path.join(iconsPath,'LICENSE.txt'),'utf8');assert(license.includes('ISC License'));assert(license.includes('MIT License'));
});

test('all Tabler variants preserve style, names, local asset paths and licence',()=>{
  let total=0;
  for(const [style,rows,expected] of [['outline',outline,5683],['filled',filled,1376]]){
    assert.equal(rows.length,expected);
    assert.equal(new Set(rows.map(r=>r[0])).size,expected);
    for(const [name,keywords] of rows){
      assert.match(name,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.equal(typeof keywords,'string');
      const data=fs.readFileSync(path.join(tablerPath,style,name+'.svg'),'utf8');
      assert(data.startsWith('<svg '));
      assert(data.includes(style==='outline'?'stroke="currentColor"':'fill="currentColor"'));
      assert.doesNotMatch(data,/<script|onload=|href=|<foreignObject/i);total++;
    }
  }
  assert.equal(total,7059);assert(fs.readFileSync(path.join(tablerPath,'LICENSE.txt'),'utf8').includes('MIT License'));
});

test('all six Phosphor styles have the same 1512 IDs, local paths and MIT licence',()=>{
  assert.equal(phonames.length,1512);assert.equal(new Set(phonames.map(r=>r[0])).size,1512);
  let total=0;
  for(const style of styles)for(const [name,keywords] of phonames){
    assert.match(name,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.equal(typeof keywords,'string');
    const data=fs.readFileSync(path.join(phosphorPath,style,name+'.svg'),'utf8');
    assert(data.startsWith('<svg '));assert(data.includes('fill="currentColor"'));assert(data.includes('viewBox="0 0 256 256"'));
    assert.doesNotMatch(data,/<script|onload=|href=|<foreignObject/i);total++;
  }
  assert.equal(total,9072);assert(fs.readFileSync(path.join(phosphorPath,'LICENSE.txt'),'utf8').includes('MIT License'));
  assert(fs.readFileSync(path.join(phosphorPath,'duotone/heart.svg'),'utf8').includes('opacity="0.2"'));
});
