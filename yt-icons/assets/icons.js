/* YT Icons v0.9.0-rc.1 — Lucide, Tabler and My Icons. */
(function () {
    'use strict';

    const script = document.currentScript;
    if (!script) return;
    const context = script.getAttribute('data-yti-context');
    if (!['editor', 'frontend'].includes(context)) return;

    const svg = (paths) => '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    const catalog = Object.freeze([
        { id: 'yti-test-lighthouse', label: 'Lighthouse', keywords: 'sea coast navigation harbour', svg: svg('<path d="M7 21h10l-2-12H9L7 21ZM8 9h8V5H8zM7 5l5-3 5 3M5 8H2m20 0h-3M11 21v-4h2v4M10 12h4"/>') },
        { id: 'yti-test-sailing-boat', label: 'Sailing boat', keywords: 'ship sea harbour sail water', svg: svg('<path d="M12 3v14m0-14 8 12H12M10 6l-7 9h7M2 17h20l-4 4H6z"/>') },
        { id: 'yti-test-heritage-arch', label: 'Heritage arch', keywords: 'history monument gate architecture building', svg: svg('<path d="M3 21V10a9 9 0 0 1 18 0v11M7 21V10a5 5 0 0 1 10 0v11M2 21h6m8 0h6M3 15h4m10 0h4M5 5l3 3m11-3-3 3M12 1v4"/>') },
        { id: 'yti-test-scroll', label: 'Ancient scroll', keywords: 'scripture book text manuscript history', svg: svg('<path d="M5 3h12a3 3 0 0 1 0 6h-2v9a3 3 0 0 0 3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3m8 6V6M7 8h5m-5 4h5m-5 4h3m8 5a3 3 0 0 0 0-6h-3"/>') }
    ]);
    const entries = Object.fromEntries(catalog.map(icon => [icon.id, icon.svg]));

    const sources = Object.freeze([
        { key:'lucide', family:'lucide', label:'Lucide', prefix:'yti-lucide-', base:new URL('lucide/',script.src), count:1695, filled:false, metadata:false },
        { key:'tabler-outline', family:'tabler', label:'Tabler outline', prefix:'yti-tabler-outline-', base:new URL('tabler/outline/',script.src), count:5683, filled:false, metadata:true },
        { key:'tabler-filled', family:'tabler', label:'Tabler filled', prefix:'yti-tabler-filled-', base:new URL('tabler/filled/',script.src), count:1376, filled:true, metadata:true },
        ...['regular','thin','light','bold','fill','duotone'].map(style=>({
            key:'phosphor-'+style,family:'phosphor',label:'Phosphor '+style,
            prefix:'yti-phosphor-'+style+'-',base:new URL('phosphor/'+style+'/',script.src),
            indexBase:new URL('phosphor/',script.src),count:1512,filled:true,metadata:true
        }))
    ]);
    const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const customPattern = /^yti-custom-([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/;
    const endpoint = script.getAttribute('data-yti-endpoint');
    const nonce = script.getAttribute('data-yti-nonce');
    const canManage = script.getAttribute('data-yti-manage') === '1';
    async function readResponse(response) {
        const payload = await response.json();
        if (!response.ok || payload.success !== true) throw Error(payload.data?.message || 'Request failed. Reload the builder and try again.');
        return payload.data;
    }
    async function ajax(action, fields = {}, file) {
        if (!endpoint || !nonce) throw Error('Reload the builder to continue.');
        const body = new FormData();
        body.append('action',action); body.append('nonce',nonce);
        for (const [key,value] of Object.entries(fields)) body.append(key,value);
        if (file) body.append('svg',file);
        return readResponse(await fetch(endpoint,{method:'POST',credentials:'same-origin',body}));
    }
    function customRow(row) {
        if (!row || !customPattern.test(row.id) || typeof row.label !== 'string' || typeof row.keywords !== 'string') throw Error('Invalid icon record.');
        return row;
    }
    function validateCustomSvg(svg) {
        if (typeof svg !== 'string' || svg.length > 65536 || svg.includes('<!')) throw Error('Invalid SVG');
        const doc = new DOMParser().parseFromString(svg,'image/svg+xml'), root=doc.documentElement;
        const tags = new Set(['svg','g','path','circle','ellipse','rect','line','polygon','polyline']);
        const attrs = new Set('d points fill stroke fill-rule clip-rule stroke-linecap stroke-linejoin transform opacity fill-opacity stroke-opacity x y x1 y1 x2 y2 cx cy r rx ry width height stroke-width stroke-miterlimit'.split(' '));
        let count=0;
        function safe(el,depth) {
            if (++count>512 || depth>16 || !tags.has(el.localName) || el.namespaceURI!=='http://www.w3.org/2000/svg' || (depth>0 && el.localName==='svg')) return false;
            for (const a of el.attributes) {
                if (depth===0 && a.name==='xmlns' && a.value==='http://www.w3.org/2000/svg') continue;
                if (a.namespaceURI || !(attrs.has(a.name) || (depth===0 && a.name==='viewBox'))) return false;
                if (['fill','stroke'].includes(a.name) && !/^(?:none|currentColor|#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|[a-z]{1,24})$/i.test(a.value)) return false;
                if (!['fill','stroke'].includes(a.name) && /[<>;&]/.test(a.value)) return false;
            }
            return [...el.children].every(child=>safe(child,depth+1));
        }
        if (doc.doctype || doc.querySelector('parsererror') || root.localName!=='svg' || !safe(root,0)) throw Error('Invalid SVG');
        return root.outerHTML;
    }
    const cache = new Map();
    const indexes = new Map();
    const pageSize = 96;
    const sourceFor = id => sources.find(source => id.startsWith(source.prefix));
    let iconsReady = false;
    let pickerReady = false;
    let observer;
    function registerIcons() {
        if (iconsReady) return true;
        const registry = window.UIkit && window.UIkit.icon;
        if (!registry || typeof registry.add !== 'function') return false;
        registry.add(entries);
        iconsReady = true;
        return true;
    }

    function iconUrl(source,name) {
        return new URL(name + '.svg', source.base).href;
    }
    function fetchIndex(source) {
        const indexUrl=new URL('index.json',source.indexBase||source.base).href;
        if (!indexes.has(indexUrl)) {
            const promise = fetch(indexUrl,{credentials:'same-origin'})
                .then(r=>{if(!r.ok)throw Error('Index unavailable');return r.json();})
                .then(rows=>{
                    if(!Array.isArray(rows)||rows.length!==source.count)throw Error('Invalid collection index');
                    const valid=rows.map(row=>{
                        if(source.metadata){
                            if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||typeof row[1]!=='string')throw Error('Invalid metadata');
                            return row;
                        }
                        if(typeof row!=='string')throw Error('Invalid icon name');
                        return [row,''];
                    });
                    if(valid.some(([name])=>!namePattern.test(name)||name.length>100)||new Set(valid.map(row=>row[0])).size!==valid.length)throw Error('Invalid collection names');
                    return valid;
                }).catch(err=>{indexes.delete(indexUrl);throw err;});
            indexes.set(indexUrl,promise);
        }
        return indexes.get(indexUrl);
    }

    // Only the requested, locally bundled SVG is fetched on public pages.
    // No directory paths or arbitrary remote URLs accepted from saved layouts.
    function ensureIcon(id) {
        if (Object.hasOwn(entries,id)) return Promise.resolve(true);
        const custom = id.match(customPattern);
        if (custom) {
            if (!endpoint || !registerIcons()) return Promise.resolve(false);
            if (!cache.has(id)) {
                const url = new URL(endpoint,script.src);
                url.searchParams.set('action','yti_custom_svg');
                url.searchParams.set('id',custom[1]);
                cache.set(id,fetch(url.href,{credentials:'same-origin'})
                    .then(readResponse).then(data=>{
                        window.UIkit.icon.add(id,validateCustomSvg(data.svg)); return true;
                    }).catch(()=>{cache.delete(id);return false;}));
            }
            return cache.get(id);
        }
        const source=sourceFor(id);
        if(!source)return Promise.resolve(false);
        const name = id.slice(source.prefix.length);
        if (!namePattern.test(name) || name.length > 100 || !registerIcons()) return Promise.resolve(false);
        if (!cache.has(id)) {
            const request = fetch(iconUrl(source,name), {credentials:'same-origin'})
                .then(r => { if (!r.ok) throw Error('Icon unavailable'); return r.text(); })
                .then(svg => {
                    // Registry takes SVG markup; verify the exact allowed markup
                    // shape before registering (also see strict build validator).
                    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                    const root = doc.documentElement;
                    const allowed = new Set(['path','circle','rect','polyline','line','ellipse','polygon']);
                    const innerAttrs = new Set(['d','cx','cy','r','width','height','x','y','rx','ry','points','x1','x2','y1','y2','fill','stroke','opacity']);
                    const outerAttrs = new Set(['xmlns','width','height','viewBox','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin']);
                    if (root.localName !== 'svg' || root.namespaceURI !== 'http://www.w3.org/2000/svg' ||
                        doc.doctype || doc.querySelector('parsererror') ||
                        [...root.attributes].some(a => !outerAttrs.has(a.name)) ||
                        [...root.children].some(el => !allowed.has(el.localName) || el.namespaceURI !== root.namespaceURI ||
                            el.children.length || [...el.attributes].some(a => !innerAttrs.has(a.name) ||
                                (a.name === 'fill' && !['none','currentColor'].includes(a.value)) ||
                                (a.name === 'stroke' && a.value !== 'none') ||
                                (a.name === 'opacity' && !(Number(a.value)>=0 && Number(a.value)<=1)))) ||
                        root.getAttribute('stroke') !== (source.filled ? null : 'currentColor') || root.getAttribute('fill') !== (source.filled ? 'currentColor' : 'none')) {
                        throw Error('Unexpected SVG');
                    }
                    window.UIkit.icon.add(id, root.outerHTML);
                    return true;
                }).catch(() => false);
            cache.set(id,request);
        }
        return cache.get(id);
    }
    function idsIn(el) {
        if (!el || el.nodeType !== 1) return [];
        const flag = el.getAttribute('uk-icon') ?? el.getAttribute('data-uk-icon');
        if (flag === null) return [];
        const explicit = el.getAttribute('icon');
        const match = flag.match(/(?:^|;)\s*icon\s*:\s*([^;]+)/);
        const id = (match ? match[1] : explicit || flag).trim();
        return sourceFor(id) || customPattern.test(id) ? [id] : [];
    }
    const selector = '[uk-icon],[data-uk-icon]';
    function scan(root) {
        const ids = new Set(idsIn(root));
        if (root.querySelectorAll) for (const el of root.querySelectorAll(selector)) {
            for (const id of idsIn(el)) ids.add(id);
        }
        for (const id of ids) void ensureIcon(id);
    }
    function watchIcons() {
        if (observer || !iconsReady || typeof MutationObserver !== 'function' || !document.body) return;
        scan(document.body);
        observer = new MutationObserver(records => {
            for (const mutation of records) {
                if (mutation.type === 'attributes') for (const id of idsIn(mutation.target)) void ensureIcon(id);
                else for (const node of mutation.addedNodes) if (node.nodeType === 1) scan(node);
            }
        });
        observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['uk-icon','data-uk-icon','icon']});
    }

    function makeCollection(family) { return {
        name: 'YtIconsCollection',
        data() { return { search:'', collection:family, loaded:{}, loading:true, failed:[], page:1, selecting:false, selectionFailed:false }; },
        async mounted() {
            const loaded={}, failed=[];
            await Promise.all(sources.filter(source=>source.family===family).map(async source=>{
                try { loaded[source.key]=await fetchIndex(source); }
                catch { failed.push(source.label); }
            }));
            this.loaded=loaded;this.failed=failed;this.loading=false;
        },
        computed: {
            results() {
                const terms = this.search.toLowerCase().trim().split(/\s+/).filter(Boolean);
                const found=[];
                for(const source of sources) {
                    if(source.family!==family || (this.collection!==source.key&&this.collection!==family))continue;
                    for(const [name,keywords] of this.loaded[source.key]||[]) found.push({
                        id:source.prefix+name,label:name.replaceAll('-',' '),keywords:source.label+' '+keywords,
                        collection:source.key,source,name
                    });
                }
                return found.filter(icon=>terms.every(term=>
                    (icon.id+' '+icon.label+' '+icon.keywords).toLowerCase().includes(term)));
            },
            pages() { return Math.max(1,Math.ceil(this.results.length/pageSize)); },
            items() { return this.results.slice((this.page-1)*pageSize,this.page*pageSize); }
        },
        methods: {
            async choose(icon) {
                if (this.selecting) return;
                this.selecting=true;this.selectionFailed=false;
                const ready=await ensureIcon(icon.id);
                this.selecting=false;
                if (ready) this.$emit('select',icon.id);
                else this.selectionFailed=true;
            }
        },
        render(h) {
            const count = this.results.length;
            return h('section', {attrs:{'aria-label':'YT Icons collection'}}, [
                h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'center'}},[
                    h('input',{class:'uk-input',style:{flex:'1',minWidth:'180px'},
                        attrs:{type:'search',placeholder:'Search icons',autofocus:true,'aria-label':'Search icons'},
                        domProps:{value:this.search},on:{input:e=>{this.search=e.target.value;this.page=1;}}}),
                    family==='tabler' ? h('select',{class:'uk-select',style:{width:'205px'},attrs:{'aria-label':'Icon style'},
                        domProps:{value:this.collection},on:{change:e=>{this.collection=e.target.value;this.page=1;}}},
                        [h('option',{attrs:{value:'tabler'}},'All styles'),
                         ...sources.filter(source=>source.family==='tabler').map(source=>h('option',{attrs:{value:source.key}},source.filled?'Filled':'Outline'))]) : null
                ]),
                h('p',{class:'uk-text-meta',attrs:{role:'status'}},this.loading?'Loading collection…':count+(count===1?' icon':' icons')),
                this.failed.length?h('p',{attrs:{role:'alert'}},'Unavailable: '+this.failed.join(', ')+'. Reopen the picker to retry.'):null,
                this.selectionFailed?h('p',{attrs:{role:'alert'}},'The selected icon could not be loaded. Reopen the builder to retry.'):null,
                count ? h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(86px,1fr))',gap:'6px',maxHeight:'52vh',overflowY:'auto'}},
                    this.items.map(icon=>h('button',{
                        key:icon.id, class:'uk-button uk-button-default',style:{minHeight:'75px',padding:'8px 4px',lineHeight:'1.2',borderRadius:'4px',textTransform:'none'},
                        attrs:{type:'button',title:icon.id,'aria-label':'Select '+icon.label+(icon.source?' ('+icon.source.label+')':''),disabled:this.selecting},
                        on:{click:()=>this.choose(icon)}
                    },[
                        icon.source ? h('img',{style:{width:'28px',height:'28px'},attrs:{src:iconUrl(icon.source,icon.name),alt:'',loading:'lazy',width:'28',height:'28'}})
                            :h('span',{attrs:{'uk-icon':'icon: '+icon.id+'; ratio: 1.4','aria-hidden':'true'}}),
                        h('span',{style:{display:'block',fontSize:'10px',marginTop:'5px',overflowWrap:'anywhere'}},icon.label),
                        this.collection==='tabler'&&icon.source?h('span',{style:{display:'block',fontSize:'9px',opacity:0.75}},icon.source.label):null
                    ]))) : !this.loading?h('p','No matching icons.'):null,
                this.pages>1 ? h('div',{style:{display:'flex',alignItems:'center',justifyContent:'center',gap:'12px',marginTop:'12px'}},[
                    h('button',{class:'uk-button uk-button-default uk-button-small',attrs:{type:'button',disabled:this.page<=1},on:{click:()=>{this.page--;}}},'Previous'),
                    h('span',{attrs:{role:'status'}},'Page '+this.page+' of '+this.pages),
                    h('button',{class:'uk-button uk-button-default uk-button-small',attrs:{type:'button',disabled:this.page>=this.pages},on:{click:()=>{this.page++;}}},'Next')
                ]):null
            ]);
        }
    }; }

    const MyIcons = {
        name:'YtIconsCustomCollection',
        data(){return {rows:[],search:'',page:1,loading:true,busy:false,error:'',notice:'',themeColor:true,editing:null,label:'',keywords:'',selecting:false};},
        async mounted(){
            try {this.rows=(await ajax('yti_custom_list')).map(customRow);}
            catch(e){this.error=e.message;}
            finally{this.loading=false;}
        },
        computed:{
            results(){
                const terms=this.search.toLowerCase().trim().split(/\s+/).filter(Boolean);
                return this.rows.filter(row=>terms.every(term=>(row.label+' '+row.keywords).toLowerCase().includes(term))).sort((a,b)=>a.label.localeCompare(b.label));
            },
            pages(){return Math.max(1,Math.ceil(this.results.length/pageSize));},
            items(){return this.results.slice((this.page-1)*pageSize,this.page*pageSize);}
        },
        methods:{
            async choose(row){
                if(this.selecting)return;
                this.selecting=true;this.error='';
                if(await ensureIcon(row.id))this.$emit('select',row.id);
                else this.error='Unable to load this icon. Please try again.';
                this.selecting=false;
            },
            async upload(files){
                if(!canManage||this.busy||!files.length)return;
                this.busy=true;this.error='';this.notice='';
                const errors=[];let added=0;
                for(const file of files){
                    try{
                        if(!/\.svg$/i.test(file.name)||file.size>65536)throw Error('Choose a .svg file up to 64 KiB.');
                        const row=customRow(await ajax('yti_custom_upload',{theme_color:this.themeColor?'1':'0'},file));
                        this.rows.push(row);added++;
                    }catch(e){errors.push(file.name+': '+e.message);}
                }
                this.search='';this.page=1;this.busy=false;
                this.notice=added?added+' icon'+(added===1?'':'s')+' uploaded.':'';
                this.error=errors.join(' | ');
            },
            edit(row){this.editing=row.id;this.label=row.label;this.keywords=row.keywords;this.error='';},
            async save(){
                if(!canManage||this.busy||!this.editing)return;
                this.busy=true;this.error='';
                try{
                    const row=customRow(await ajax('yti_custom_update',{id:this.editing.slice(11),label:this.label,keywords:this.keywords}));
                    this.rows=this.rows.map(r=>r.id===row.id?row:r);this.editing=null;this.page=1;this.notice='Icon details saved.';
                }catch(e){this.error=e.message;}
                finally{this.busy=false;}
            }
        },
        render(h){
            const button=(label,click,disabled=false)=>h('button',{class:'uk-button uk-button-default uk-button-small',attrs:{type:'button',disabled},on:{click}},label);
            const field=(label,value,update,maxlength)=>h('label',{style:{display:'block',flex:'1'}},[label,h('input',{class:'uk-input',attrs:{maxlength},domProps:{value},on:{input:e=>update(e.target.value)}})]);
            return h('section',{attrs:{'aria-label':'My Icons'}},[
                canManage?h('div',{style:{marginBottom:'16px'}},[
                    h('label',{style:{display:'block',marginBottom:'8px'}},['Upload SVG icons',h('input',{class:'uk-input',attrs:{type:'file',accept:'.svg,image/svg+xml',multiple:true,disabled:this.busy||this.loading},on:{change:e=>{const files=Array.from(e.target.files);e.target.value='';void this.upload(files);}}})]),
                    h('label',[h('input',{class:'uk-checkbox',attrs:{type:'checkbox',disabled:this.busy},domProps:{checked:this.themeColor},on:{change:e=>{this.themeColor=e.target.checked;}}}),' Use theme color']),
                    h('p',{class:'uk-text-meta'},'Simple SVG paths and shapes, max. 64 KiB per file; up to 300 icons. Uploaded artwork can be displayed publicly.')
                ]):null,
                h('input',{class:'uk-input',attrs:{type:'search',placeholder:'Search my icons','aria-label':'Search my icons'},domProps:{value:this.search},on:{input:e=>{this.search=e.target.value;this.page=1;}}}),
                h('p',{class:'uk-text-meta',attrs:{role:'status'}},this.loading?'Loading icons…':this.busy?'Saving…':this.results.length+' icons'),
                this.error?h('p',{attrs:{role:'alert'}},this.error):null,
                this.notice?h('p',{attrs:{role:'status'}},this.notice):null,
                this.editing&&canManage?h('div',{style:{display:'flex',gap:'8px',alignItems:'end',flexWrap:'wrap',marginBottom:'12px'}},[
                    field('Name',this.label,v=>{this.label=v;},100),field('Keywords',this.keywords,v=>{this.keywords=v;},300),
                    button('Save',()=>this.save(),this.busy||!this.label.trim()),button('Cancel',()=>{this.editing=null;},this.busy)
                ]):null,
                this.items.length?h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(100px,1fr))',gap:'8px',maxHeight:'46vh',overflowY:'auto'}},this.items.map(row=>h('div',{key:row.id},[
                    h('button',{class:'uk-button uk-button-default',style:{width:'100%',minHeight:'75px',padding:'8px 4px',lineHeight:'1.2',borderRadius:'4px',textTransform:'none'},attrs:{type:'button','aria-label':'Select '+row.label,disabled:this.selecting},on:{click:()=>this.choose(row)}},[
                        h('span',{attrs:{'uk-icon':'icon: '+row.id+'; ratio: 1.4','aria-hidden':'true'}}),
                        h('span',{style:{display:'block',fontSize:'10px',marginTop:'5px',overflowWrap:'anywhere'}},row.label)
                    ]),canManage?button('Edit',()=>this.edit(row),this.busy):null
                ]))):!this.loading?h('p',this.rows.length?'No matching icons.':'No custom icons yet.'):null,
                this.pages>1?h('div',{style:{display:'flex',justifyContent:'center',alignItems:'center',gap:'12px',marginTop:'12px'}},[
                    button('Previous',()=>{this.page--;},this.page<=1),h('span','Page '+this.page+' of '+this.pages),button('Next',()=>{this.page++;},this.page>=this.pages)
                ]):null
            ]);
        }
    };
    const configuredTabs=script.getAttribute('data-yti-tabs');
    const visibleTabs=new Set(configuredTabs===null ? ['lucide','tabler','custom'] : configuredTabs.split(','));
    const pickerTabs=[
        {key:'lucide',name:'Lucide',component:makeCollection('lucide')},
        {key:'tabler',name:'Tabler',component:makeCollection('tabler')},
        {key:'custom',name:'My Icons',component:MyIcons}
    ].filter(tab=>visibleTabs.has(tab.key)).map(({name,component})=>({name,component}));

    function registerPicker() {
        if (pickerReady || !iconsReady || context !== 'editor') return;
        const bus = window.Vue && window.Vue.events;
        if (!bus || typeof bus.on !== 'function') return;
        bus.on('iconsModalTabs',event=>{
            const prior=event && event.result;
            if (prior!==undefined && !Array.isArray(prior)) return;
            const tabs=prior||[];
            const added=pickerTabs.filter(candidate=>!tabs.some(tab=>tab && tab.name===candidate.name));
            if(added.length)return [...tabs,...added];
        },-1000);
        pickerReady=true;
    }
    function install() {
        registerIcons();
        registerPicker();
        watchIcons();
    }
    install();
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
})();
