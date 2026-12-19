import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {build,html,imports} from './release.mjs';
let n=0,seen=new Set();
function check(file){const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(r.status,0,file+'\n'+r.stderr);n++}
function module(file){file=path.normalize(file);if(seen.has(file))return;seen.add(file);assert(fs.existsSync(file),'Missing local script/module '+file);check(file);const src=fs.readFileSync(file,'utf8');for(const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.[^'"]+\.js)['"]/g))module(path.join(path.dirname(file),m[1]))}
for(const f of imports)module(f);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jul-qa-'));
try{let i=0;for(const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)){const attrs=m[1]||'',srcMatch=attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);if(srcMatch){const ref=(srcMatch[1]||srcMatch[2]||srcMatch[3]).replace(/[?#].*$/,'');if(ref&&!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref))module(ref)}if(m[2].trim()){const f=path.join(tmp,'chunk'+i+++'.mjs');fs.writeFileSync(f,m[2]);check(f)}}}finally{fs.rmSync(tmp,{recursive:true,force:true})}
console.log('PASS',build,n,'scripts/modules syntax-checked, all local scripts and imported modules present');
