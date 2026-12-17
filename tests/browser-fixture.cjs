// Optional local browser fixture using the owner's private YOOtheme files.
// Run: YT_THEME_DIR=/path/to/yootheme node tests/browser-fixture.cjs
// Requires Playwright and a Chromium executable. Never publishes theme files.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const theme = process.env.YT_THEME_DIR;
if (!theme) throw Error('Set YT_THEME_DIR to your own YOOtheme 5.0.58 installation');
const files = {
  '/uikit.js': path.join(theme, 'vendor/assets/uikit/dist/js/uikit.js'),
  '/uikit-icons.js': path.join(theme, 'vendor/assets/uikit/dist/js/uikit-icons.js'),
  '/vue.js': path.join(theme, 'assets/admin/js/vue.js'),
  '/icons.js': path.join(__dirname, '../yt-icons/assets/icons.js')
};
const iconDir=path.join(__dirname,'../yt-icons/assets');
const editor = `<!doctype html><html><head>
<script defer src="/uikit.js"></script><script defer src="/uikit-icons.js"></script>
<script type="module">
import Vue from '/vue.js';
window.Vue=Vue;
const handlers=[];
Vue.events={on:(name,cb,priority)=>handlers.push({name,cb,priority})};
document.addEventListener('DOMContentLoaded',()=>{
  let result;
  handlers.sort((a,b)=>b.priority-a.priority).forEach(({name,cb})=>{
    if(name==='iconsModalTabs'){const next=cb({result});if(next!==undefined)result=next;}
  });
  const tab=result?.find(x=>x.name==='YT Icons');
  if(!tab)throw Error('Missing test tab');
  new Vue({render(h){return h(tab.component,{on:{select:id=>document.body.dataset.selected=id}})}}).$mount('#fixture');
});
</script><script src="/icons.js" data-yti-context="editor"></script></head><body><main id="fixture"></main></body></html>`;
const frontend = `<!doctype html><html><head><script src="/uikit.js"></script><script src="/uikit-icons.js"></script><script src="/icons.js" data-yti-context="frontend"></script></head><body><span id="custom" style="color:rgb(120,30,40)" uk-icon="icon: yti-lucide-book-open; ratio:2"></span><span id="native" uk-icon="home"></span></body></html>`;

(async()=>{
  let browser;
  const server = http.createServer((req,res)=>{
    if(files[req.url]){
      res.writeHead(200,{'Content-Type':'text/javascript'});
      return res.end(fs.readFileSync(files[req.url]));
    }
    if(/^\/(?:(?:lucide|tabler\/(?:outline|filled)|phosphor)\/index\.json|(?:lucide|tabler\/(?:outline|filled)|phosphor\/(?:regular|thin|light|bold|fill|duotone))\/[a-z0-9-]+\.svg)$/.test(req.url)) {
      const p=path.join(iconDir,req.url.slice(1));
      if(!fs.existsSync(p)){res.writeHead(404);return res.end();}
      res.writeHead(200,{'Content-Type':p.endsWith('.svg')?'image/svg+xml':'application/json'});return res.end(fs.readFileSync(p));
    }
    if(req.url==='/favicon.ico'){res.writeHead(204);return res.end();}
    res.writeHead(200,{'Content-Type':'text/html'});res.end(req.url==='/editor'?editor:frontend);
  });
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',headless:true,args:['--no-sandbox']});
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    await page.goto(base+'/editor');
    await page.getByText('17830 icons').waitFor();
    assert.equal(await page.getByRole('button',{name:'Select Lighthouse'}).count(),1);
    await page.getByRole('searchbox').fill('book open');
    await page.getByRole('button',{name:'Select book open (Lucide)',exact:true}).click();
    await page.waitForFunction(()=>document.body.dataset.selected==='yti-lucide-book-open');
    await page.getByRole('combobox',{name:'Icon collection'}).selectOption('tabler-filled');
    await page.getByRole('searchbox').fill('heart');
    await page.getByRole('button',{name:'Select heart (Tabler filled)',exact:true}).click();
    await page.waitForFunction(()=>document.body.dataset.selected==='yti-tabler-filled-heart');
    await page.getByRole('combobox',{name:'Icon collection'}).selectOption('phosphor-duotone');
    await page.getByRole('searchbox').fill('heart');
    await page.getByRole('button',{name:'Select heart (Phosphor duotone)',exact:true}).click();
    await page.waitForFunction(()=>document.body.dataset.selected==='yti-phosphor-duotone-heart');
    await page.getByRole('searchbox').fill('impossible');
    assert.equal(await page.getByText('No matching icons.').count(),1);
    await page.goto(base+'/frontend');
    await page.locator('#custom svg').waitFor();
    await page.locator('#native svg').waitFor();
    const rendered=await page.locator('#custom svg').evaluate(svg=>({width:svg.getAttribute('width'),stroke:getComputedStyle(svg).stroke}));
    assert.equal(rendered.width,'40');
    assert.equal(rendered.stroke,'rgb(120, 30, 40)');
    assert.deepEqual(errors,[]);
    console.log('PASS: real bundled Vue renders collection and selection; real UIkit renders custom and native SVGs, applies ratio and inherits colour; no uncaught page errors.');
  } finally {if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
