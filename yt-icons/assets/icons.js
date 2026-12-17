/* YT Icons v0.1.0-alpha.1 — original proof-of-concept artwork. */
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

    let iconsReady = false;
    let pickerReady = false;
    function registerIcons() {
        if (iconsReady) return true;
        const registry = window.UIkit && window.UIkit.icon;
        if (!registry || typeof registry.add !== 'function') return false;
        registry.add(entries);
        iconsReady = true;
        return true;
    }

    // Render our own collection view, hosted in the native modal.
    // Do not copy/replace the built-in picker component.
    const Collection = {
        name: 'YtIconsTestCollection',
        data() { return { search: '' }; },
        computed: {
            results() {
                const terms = this.search.toLowerCase().trim().split(/\s+/).filter(Boolean);
                return catalog.filter(icon => terms.every(term =>
                    (icon.id + ' ' + icon.label + ' ' + icon.keywords).toLowerCase().includes(term)));
            }
        },
        render(h) {
            const count = this.results.length;
            return h('section', { attrs: { 'aria-label': 'YT Icons test collection' } }, [
                h('label', { class: 'uk-form-label', attrs: { for: 'yti-search' } }, 'Search test icons'),
                h('input', {
                    class: 'uk-input uk-margin-small-bottom',
                    attrs: { id: 'yti-search', type: 'search', placeholder: 'Name or keyword', autofocus: true },
                    domProps: { value: this.search },
                    on: { input: event => { this.search = event.target.value; } }
                }),
                h('p', { class: 'uk-text-meta', attrs: { role: 'status' } },
                    count + (count === 1 ? ' icon' : ' icons')),
                count ? h('div', { class: 'uk-grid-small uk-child-width-1-2 uk-child-width-1-4@s', attrs: { 'uk-grid': '' } },
                    this.results.map(icon => h('div', { key: icon.id }, [
                        h('button', {
                            class: 'uk-button uk-button-default uk-width-1-1 uk-padding-small',
                            attrs: { type: 'button', title: icon.id, 'aria-label': 'Select ' + icon.label },
                            on: { click: () => this.$emit('select', icon.id) }
                        }, [
                            h('span', { attrs: { 'uk-icon': 'icon: ' + icon.id + '; ratio: 1.5', 'aria-hidden': 'true' } }),
                            h('span', { class: 'uk-display-block uk-text-small uk-text-normal uk-margin-small-top' }, icon.label)
                        ])
                    ]))) : h('p', 'No matching icons.')
            ]);
        }
    };

    function registerPicker() {
        if (pickerReady || !iconsReady || context !== 'editor') return;
        const bus = window.Vue && window.Vue.events;
        if (!bus || typeof bus.on !== 'function') return;
        bus.on('iconsModalTabs', event => {
            const prior = event && event.result;
            // Do not override other extensions' results.
            if (prior !== undefined && !Array.isArray(prior)) return;
            const tabs = prior || [];
            if (tabs.some(tab => tab && tab.name === 'YT Icons')) return;
            return [...tabs, { name: 'YT Icons', component: Collection }];
        }, -1000);
        pickerReady = true;
    }

    function install() {
        registerIcons();
        registerPicker();
    }

    // The frontend registry is usually present immediately. In the editor,
    // the UIkit deferred scripts and the Vue module finish before DOMContentLoaded.
    install();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', install, { once: true });
    }
})();
