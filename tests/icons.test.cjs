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
function harness(context, delayed=false, body=element({})) {
  let registrations=[], events=[], listeners=[], requests=[], observers=[];
  const window={};
  const setup=()=>{
    window.UIkit={icon:{add:(...args)=>registrations.push(args)}};
    window.Vue={events:{on:(...args)=>events.push(args)}};
  };
  if(!delayed)setup();
  const document={body,currentScript:{src:base+'icons.js',getAttribute:()=>context},readyState:'loading',
    addEventListener(name,callback,options){listeners.push({name,callback,options});}};
  const fetch=async url=>{
    requests.push(url);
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
      localName:'svg',namespaceURI:'http://www.w3.org/2000/svg',attributes:Object.keys(attrs).map(name=>({name})),
      children:[],getAttribute:name=>attrs[name]??null,outerHTML:svg
    }};
  }}
  vm.runInNewContext(source,{window,document,URL,fetch,MutationObserver,DOMParser});
  return {registrations,events,listeners,setup,requests,observers};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const component=h=>h.events[0][1]({})[0].component;
test('legacy IDs and SVGs remain identical in both contexts',()=>{
  const editor=harness('editor'),frontend=harness('frontend');
  assert.equal(editor.registrations.length,1); assert.equal(frontend.events.length,0);
  assert.deepEqual(Object.keys(editor.registrations[0][0]),['yti-test-lighthouse','yti-test-sailing-boat','yti-test-heritage-arch','yti-test-scroll']);
  assert.deepEqual(Object.keys(editor.registrations[0][0]),Object.keys(frontend.registrations[0][0]));
});
test('native tab appends without mutating other extensions',()=>{
  const h=harness('editor');const [name,cb,priority]=h.events[0];assert.equal(name,'iconsModalTabs');assert.equal(priority,-1000);
  const old=Object.freeze([{name:'Other'}]);const tabs=cb({result:old});assert.equal(tabs[0],old[0]);assert.equal(tabs[1].name,'YT Icons');assert.equal(old.length,1);
  assert.equal(cb({result:tabs}),undefined);assert.equal(cb({result:123}),undefined);
});
test('full catalogue, collection filters, names, original keywords, pagination',()=>{
  const C=component(harness('editor'));
  const search=(s,collection='all')=>Array.from(C.computed.results.call({search:s,collection,loaded}),x=>x.id);
  assert.equal(search('').length,17830);assert.equal(search('','lucide').length,1695);assert.equal(search('','test').length,4);assert.equal(search('','tabler-outline').length,5683);assert.equal(search('','tabler-filled').length,1376);
  assert(search('hospital','tabler-outline').includes('yti-tabler-outline-ambulance'));
  assert.equal(search('','tabler').length,7059);assert.equal(search('','phosphor').length,9072);for(const style of styles)assert.equal(search('','phosphor-'+style).length,1512);
  assert(search('vegetable','phosphor-thin').includes('yti-phosphor-thin-acorn'));
  assert.deepEqual(search('sea harbour','test'),['yti-test-lighthouse','yti-test-sailing-boat']);
  assert(search('BOOK OPEN','lucide').includes('yti-lucide-book-open'));assert.deepEqual(search('no-icon-with-this-name'),[]);
  const results=search('','lucide');assert.equal(C.computed.pages.call({results}),18);
  assert.equal(C.computed.items.call({results,page:1}).length,96);
  assert.equal(C.computed.items.call({results,page:18}).length,63);
});
test('index loads only when collection component is mounted',async()=>{
  const h=harness('editor');assert.equal(h.requests.length,0);const C=component(h);
  const vmState=C.data();C.mounted.call(vmState);await settle();
  assert.equal(h.requests.length,4);assert.equal(h.requests.filter(url=>url.endsWith('phosphor/index.json')).length,1);assert(h.requests.every(r=>r.endsWith('/index.json')));assert.equal(vmState.loaded.lucide.length,1695);assert.equal(vmState.loaded['tabler-filled'].length,1376);assert.equal(vmState.loaded['phosphor-duotone'].length,1512);assert.equal(vmState.loading,false);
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
