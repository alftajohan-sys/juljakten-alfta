import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {build,html,imports} from './release.mjs';
let n=0,seen=new Set();
function check(file){const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(r.status,0,file+'\n'+r.stderr);n++}
function module(file){if(seen.has(file))return;seen.add(file);assert(fs.existsSync(file),'Missing local module '+file);check(file);const src=fs.readFileSync(file,'utf8');for(const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.[^'"]+\.js)['"]/g))module(path.normalize(path.join(path.dirname(file),m[1])))}
for(const f of imports)module(f);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jul-qa-'));
try{let i=0;for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(m[1].trim()){const f=path.join(tmp,'chunk'+i+++'.mjs');fs.writeFileSync(f,m[1]);check(f)}}}finally{fs.rmSync(tmp,{recursive:true,force:true})}
console.log('PASS',build,n,'scripts/modules syntax-checked, all local imported modules present');
