import path from 'node:path';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const build=process.argv[2]||'v358.html';
if(!/^v\d+\.html$/.test(build)||!fs.existsSync(path.join(root,build)))throw Error('Supply an existing numbered build, e.g. npm --prefix qa test -- v358.html');
const cases=[['syntax.mjs'],['immutable.mjs'],['headers.mjs'],['logic.mjs'],['routes.mjs'],['navigation.mjs'],['mobile-v363.mjs'],['dan-rescue.mjs'],['finale-v365.mjs'],['finale-v366.mjs'],['dev-finale-v367.mjs'],['v368-checks.mjs'],['v369-checks.mjs'],['audio-v371.mjs'],['public-v372.mjs'],['minigame-init-v373.mjs'],['soundtracks-v375.mjs'],['sfx-v376.mjs'],['checkout.mjs','desktop'],['checkout.mjs','portrait'],['school.mjs']];
const fails=[];
for(const [file,mode] of cases){
 console.log('\n=== '+file+(mode?' / '+mode:'')+' ('+build+') ===');
 const result=spawnSync(process.execPath,[path.join(root,'qa',file),...mode?[mode]:[]],{cwd:root,env:{...process.env,JUL_BUILD:build},stdio:'inherit'});
 if(result.status!==0)fails.push(file+(mode?' / '+mode:''));
}
if(fails.length){console.error('\nFAILED:',fails.join(', '));process.exitCode=1}
else console.log('\nAutomated regression suite passed. Real browser/device visual and gameplay acceptance still required.');
