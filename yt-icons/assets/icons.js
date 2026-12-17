/* YT Icons v0.2.0-beta.1 — test collection and Lucide 1.8.0. */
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

    const base = new URL('lucide/', script.src);
    const prefix = 'yti-lucide-';
    const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const cache = new Map();
    const pageSize = 96;
    let indexPromise;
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

    function iconUrl(name) {
        return new URL(name + '.svg', base).href;
    }
    function fetchIndex() {
        if (!indexPromise) {
            indexPromise = fetch(new URL('index.json',base).href, {credentials: 'same-origin'})
                .then(r => { if (!r.ok) throw Error('Index unavailable'); return r.json(); })
                .then(names => {
                    if (!Array.isArray(names) || names.length !== 1695 ||
                        names.some(n => typeof n !== 'string' || !namePattern.test(n)) ||
                        new Set(names).size !== names.length) throw Error('Invalid Lucide index');
                    return names;
                }).catch(err => { indexPromise = undefined; throw err; });
        }
        return indexPromise;
    }

    // Only the requested, locally bundled SVG is fetched on public pages.
    // No directory paths or arbitrary remote URLs accepted from saved layouts.
    function ensureIcon(id) {
        if (Object.hasOwn(entries,id)) return Promise.resolve(true);
        if (!id.startsWith(prefix)) return Promise.resolve(false);
        const name = id.slice(prefix.length);
        if (!namePattern.test(name) || name.length > 100 || !registerIcons()) return Promise.resolve(false);
        if (!cache.has(id)) {
            const request = fetch(iconUrl(name), {credentials:'same-origin'})
                .then(r => { if (!r.ok) throw Error('Icon unavailable'); return r.text(); })
                .then(svg => {
                    // Registry takes SVG markup; verify the exact allowed markup
                    // shape before registering (also see strict build validator).
                    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                    const root = doc.documentElement;
                    const allowed = new Set(['path','circle','rect','polyline','line','ellipse','polygon']);
                    const innerAttrs = new Set(['d','cx','cy','r','width','height','x','y','rx','ry','points','x1','x2','y1','y2','fill']);
                    const outerAttrs = new Set(['xmlns','width','height','viewBox','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin']);
                    if (root.localName !== 'svg' || root.namespaceURI !== 'http://www.w3.org/2000/svg' ||
                        doc.doctype || doc.querySelector('parsererror') ||
                        [...root.attributes].some(a => !outerAttrs.has(a.name)) ||
                        [...root.children].some(el => !allowed.has(el.localName) || el.namespaceURI !== root.namespaceURI ||
                            el.children.length || [...el.attributes].some(a => !innerAttrs.has(a.name) ||
                                (a.name === 'fill' && !['none','currentColor'].includes(a.value)))) ||
                        root.getAttribute('stroke') !== 'currentColor' || root.getAttribute('fill') !== 'none') {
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
        return id.startsWith(prefix) ? [id] : [];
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

    const Collection = {
        name: 'YtIconsCollection',
        data() { return { search:'', collection:'all', names:[], loading:true, failed:false, page:1, selecting:false, selectionFailed:false }; },
        mounted() {
            fetchIndex().then(names => { this.names=names; }).catch(() => { this.failed=true; }).finally(() => { this.loading=false; });
        },
        computed: {
            results() {
                const terms = this.search.toLowerCase().trim().split(/\s+/).filter(Boolean);
                const found = [];
                if (this.collection !== 'lucide') for (const icon of catalog) found.push({...icon, collection:'test'});
                if (this.collection !== 'test') for (const name of this.names) found.push({
                    id:prefix+name, label:name.replaceAll('-',' '), keywords:'lucide', collection:'lucide', name
                });
                return found.filter(icon => terms.every(term =>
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
                    h('select',{class:'uk-select',style:{width:'155px'},attrs:{'aria-label':'Icon collection'},
                        domProps:{value:this.collection},on:{change:e=>{this.collection=e.target.value;this.page=1;}}},
                        [['all','All collections'],['lucide','Lucide'],['test','Test icons']].map(([value,label])=>h('option',{attrs:{value}},label)))
                ]),
                h('p',{class:'uk-text-meta',attrs:{role:'status'}},this.loading?'Loading collection…':count+(count===1?' icon':' icons')),
                this.failed?h('p',{attrs:{role:'alert'}},'Lucide collection unavailable. Reopen the picker to retry.'):null,
                this.selectionFailed?h('p',{attrs:{role:'alert'}},'The selected icon could not be loaded. Reopen the builder to retry.'):null,
                count ? h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(86px,1fr))',gap:'6px',maxHeight:'52vh',overflowY:'auto'}},
                    this.items.map(icon=>h('button',{
                        key:icon.id, class:'uk-button uk-button-default',style:{minHeight:'75px',padding:'8px 4px',lineHeight:'1.2',borderRadius:'4px',textTransform:'none'},
                        attrs:{type:'button',title:icon.id,'aria-label':'Select '+icon.label,disabled:this.selecting},
                        on:{click:()=>this.choose(icon)}
                    },[
                        icon.collection==='lucide' ? h('img',{style:{width:'28px',height:'28px'},attrs:{src:iconUrl(icon.name),alt:'',loading:'lazy',width:'28',height:'28'}})
                            :h('span',{attrs:{'uk-icon':'icon: '+icon.id+'; ratio: 1.4','aria-hidden':'true'}}),
                        h('span',{style:{display:'block',fontSize:'10px',marginTop:'5px',overflowWrap:'anywhere'}},icon.label)
                    ]))) : !this.loading?h('p','No matching icons.'):null,
                this.pages>1 ? h('div',{style:{display:'flex',alignItems:'center',justifyContent:'center',gap:'12px',marginTop:'12px'}},[
                    h('button',{class:'uk-button uk-button-default uk-button-small',attrs:{type:'button',disabled:this.page<=1},on:{click:()=>{this.page--;}}},'Previous'),
                    h('span',{attrs:{role:'status'}},'Page '+this.page+' of '+this.pages),
                    h('button',{class:'uk-button uk-button-default uk-button-small',attrs:{type:'button',disabled:this.page>=this.pages},on:{click:()=>{this.page++;}}},'Next')
                ]):null
            ]);
        }
    };

    function registerPicker() {
        if (pickerReady || !iconsReady || context !== 'editor') return;
        const bus = window.Vue && window.Vue.events;
        if (!bus || typeof bus.on !== 'function') return;
        bus.on('iconsModalTabs',event=>{
            const prior=event && event.result;
            if (prior!==undefined && !Array.isArray(prior)) return;
            const tabs=prior||[];
            if (tabs.some(tab=>tab && tab.name==='YT Icons')) return;
            return [...tabs,{name:'YT Icons',component:Collection}];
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
