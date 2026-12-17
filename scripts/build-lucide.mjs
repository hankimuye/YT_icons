import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const moduleRoot = process.env.LUCIDE_DIR || path.dirname(require.resolve('lucide/package.json'));
const packageInfo = JSON.parse(await fs.readFile(path.join(moduleRoot, 'package.json'), 'utf8'));
if (packageInfo.name !== 'lucide' || packageInfo.version !== '1.8.0') throw Error('Expected lucide 1.8.0');
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../yt-icons/assets/lucide');
const source = path.join(moduleRoot, 'dist/esm/icons');
const names = (await fs.readdir(source)).filter(f => f.endsWith('.js')).sort();
const tags = new Set(['path','circle','rect','polyline','line','ellipse','polygon']);
const attrs = new Set(['d','cx','cy','r','width','height','x','y','rx','ry','points','x1','x2','y1','y2','fill']);
const safeName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
if (names.length !== 1695) throw Error('Unexpected Lucide canonical icon count: ' + names.length);
await fs.mkdir(out, {recursive:true});
const index = [];
for (const filename of names) {
  const name = filename.slice(0,-3);
  if (!safeName.test(name)) throw Error('Unsupported icon filename: '+filename);
  const {default: children} = await import(pathToFileURL(path.join(source, filename)).href);
  if (!Array.isArray(children) || !children.length) throw Error('Invalid icon: '+filename);
  const body = children.map(([tag,props]) => {
    if (!tags.has(tag)) throw Error('Unsupported element '+tag);
    const attributes = Object.entries(props).map(([key,value]) => {
      if (!attrs.has(key) || !['string','number'].includes(typeof value)) throw Error('Unsupported attribute '+key);
      if (key === 'fill' && !['none','currentColor'].includes(value)) throw Error('Unexpected fill '+value);
      if (/[<>]/.test(String(value))) throw Error('Unexpected markup in attribute');
      return key+'="'+escape(value)+'"';
    }).join(' ');
    return '<'+tag+' '+attributes+'/>';
  }).join('');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  await fs.writeFile(path.join(out,name+'.svg'),svg+'\n');
  index.push(name);
}
await fs.writeFile(path.join(out,'index.json'),JSON.stringify(index)+'\n');
await fs.copyFile(path.join(moduleRoot,'LICENSE'),path.join(out,'LICENSE.txt'));
console.log('Generated '+index.length+' canonical Lucide files, index and upstream licence.');
