import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
export const build=process.env.JUL_BUILD || 'v358.html';
if(!/^v\d+\.html$/.test(build)||!fs.existsSync(build))throw Error('Missing/invalid numbered build '+build);
export const html=fs.readFileSync(build,'utf8');
export const imports=[...html.matchAll(/\bimport\(['"](\.\/[^'"]+)['"]\)/g)].map(m=>m[1].slice(2));
export function active(prefix){const matches=[...new Set(imports.filter(x=>path.basename(x).startsWith(prefix)))];if(matches.length!==1)throw Error('Expected exactly one active module for '+prefix+': '+matches);return matches[0]}
export const url=p=>pathToFileURL(path.resolve(root,p)).href;
export const load=prefix=>import(url(active(prefix)));
const temporary=new Set();
export function instrument(file,modify){
 const src=fs.readFileSync(file,'utf8'),updated=modify(src);
 if(updated===src)throw Error('Instrumentation anchor changed for '+file+' — inspect/update QA adapter, not game behavior.');
 const tmp=path.join(path.dirname(file),'.qa-'+process.pid+'-'+path.basename(file).replace(/\.js$/,'.mjs'));
 fs.writeFileSync(tmp,updated,{flag:'wx'});temporary.add(tmp);return import(url(tmp));
}
process.on('exit',()=>{for(const t of temporary)fs.rmSync(t,{force:true})});
