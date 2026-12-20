/* Juljakten i Alfta – original illustrated opening cinematic (v5: authentic Alfta locations). */
(()=>{
'use strict';
const ASSET_URLS={
 'night-alfta':'./intro-v2/assets/night-alfta.webp',
 'night-nabban':'./intro-v2/assets/night-nabban.webp',
 'storm-ungmansvagen':'./intro-v2/assets/storm-ungmansvagen.webp',
 'dawn-alfta-nabban':'./intro-v2/assets/dawn-alfta-nabban.webp',
 'cannon':'./intro-v1/assets/cannon.webp',
 'sleigh':'./intro-v1/assets/sleigh.webp',
 'room':'./intro-v1/assets/room.webp',
 'reporter':'./intro-v1/assets/reporter.webp'
};
const scenes=[['night-alfta','night-nabban','cannon','sleigh'],['storm-ungmansvagen'],['dawn-alfta-nabban'],['room','reporter']], images={}, inflight={};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},between=(t,a,b)=>clamp((t-a)/(b-a)),W=1600,H=900,DURATION=76;
const captions=[
[1,8.5,'Natten till den 23 december flög tomten med sitt slädspann över ett gnistrande, julpyntat Alfta.'],
[9,15.3,'Men på Nabban träffades renarna plötsligt av snökanonens kraftiga stråle. Slädspannet tappade kontrollen.'],
[15.6,22.7,'Släden slog till snökanonen. Tomten lyckades flyga vidare – men maskinen fick en allvarlig skada.'],
[23,30.5,'Det sprakade av elektricitet och rök steg mot himlen. Snökanonen gick på högvarv och gick inte längre att stänga av.'],
[30.8,38.2,'Snön vräkte ner över Alfta. Gator, bilar och hela kvarter försvann under ett allt tjockare täcke.'],
[39,44.7,'När solen steg nästa morgon hade Alfta förvandlats till ett nästan helt insnöat samhälle.'],
[48,55.2,'Alfta är helt insnöat! Snökanonen på Nabban fortsätter att spruta ut snö över hela samhället.'],
[55.3,62.2,'Så länge den fortsätter finns det ingen chans att hinna gräva fram Alfta innan julafton.'],
[62.3,67.9,'Någon måste ta sig till Nabban och få stopp på snökanonen – innan det är för sent!']
];
const reporterSpeech=captions.slice(-3).map(x=>x[2]).join(' ');
function loadImage(name){
 if(images[name])return Promise.resolve(images[name]);
 if(inflight[name])return inflight[name];
 inflight[name]=new Promise((resolve,reject)=>{
  const i=new Image();
  i.decoding='async';
  i.onload=()=>{images[name]=i;resolve(i)};
  i.onerror=()=>{delete inflight[name];reject(new Error('Intro artwork missing: '+name))};
  i.src=ASSET_URLS[name]||('./intro-v1/assets/'+name+'.webp');
 });
 return inflight[name];
}
const loadGroup=names=>Promise.all(names.map(loadImage));
const hasGroup=names=>names.every(n=>!!images[n]);
const seeded=(n)=>{let v=Math.sin(n*127.1+311.7)*43758.5453123;return v-Math.floor(v)};
let audio=null,fxBus=null,noiseBuffer=null;
window.prepareJuljaktenIntro=()=>{
 try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}
 // Begin loading only Scene 1 artwork during the title fade-out (zero title-screen eager preload).
 loadGroup(scenes[0]).catch(console.warn);
};
function bus(){
 if(fxBus)return fxBus;
 let limiter=audio.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=14;limiter.ratio.value=5;limiter.attack.value=.008;limiter.release.value=.24;
 fxBus=audio.createGain();fxBus.gain.value=.8;fxBus.connect(limiter).connect(audio.destination);return fxBus;
}
function texture(){
 if(noiseBuffer)return noiseBuffer;
 noiseBuffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);let d=noiseBuffer.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 return noiseBuffer;
}
function route(node,pan=0){
 if(audio.createStereoPanner){let p=audio.createStereoPanner();p.pan.value=pan;node.connect(p);p.connect(bus())}else node.connect(bus());
}
function envelope(g,t,d,amp,attack=.03,release=.15){
 let a=Math.min(attack,d*.4),r=Math.min(release,d*.5);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+a);g.gain.setValueAtTime(amp,Math.max(t+a,t+d-r));g.gain.exponentialRampToValueAtTime(.0001,t+d);
}
function noise(d,amp,frequency,type='bandpass',pan=0,delay=0,attack=.07,release=.3){
 let t=audio.currentTime+delay,src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=texture();src.loop=true;f.type=type;f.frequency.setValueAtTime(frequency,t);f.Q.value=.75;envelope(g,t,d,amp,attack,release);src.connect(f).connect(g);route(g,pan);src.start(t,Math.random()*2.5);src.stop(t+d+.03);
}
function tone(f,d,amp,shape='sine',pan=0,delay=0,end=f,attack=.012,release=.18){
 let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=shape;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+d);envelope(g,t,d,amp,attack,release);o.connect(g);route(g,pan);o.start(t);o.stop(t+d+.03);
}
function makeSound(kind){
 if(window.__julAudio?.isMuted?.())return;
 if(!audio||audio.state!=='running')return;
 try{
  switch(kind){
   case 'night':noise(8,.12,320,'lowpass',0,0,1.3,1.2);break;
   case 'bells':for(let i=0;i<10;i++){let f=[784,1047,880,1175,988][i%5],p=-.7+i*.14;for(let h of [1,2.38,4.12])tone(f*h,.62,.045/h,'sine',p,i*.26,f*h*.997,.008,.53)}break;
   case 'fan':noise(8.7,.22,720,'lowpass',.72,0,.4,.6);tone(72,8.7,.045,'triangle',.7,0,85,.6,.75);tone(145,8.7,.022,'triangle',.7,0,170,.8,.8);noise(8.7,.12,1800,'bandpass',.58,0,.5,.75);break;
   case 'hitSnow':noise(2.4,.31,980,'lowpass',.2,0,.06,.65);noise(.75,.23,2600,'bandpass',.25,0,.02,.4);tone(190,.8,.07,'triangle',.2,0,75,.02,.55);break;
   case 'panic':for(let i=0;i<5;i++){noise(.16,.08,1300,'bandpass',.3,i*.29,.01,.12);tone(920+i*75,.35,.035,'sine',.35,i*.29,730+i*75,.008,.29)}break;
   case 'impact':noise(.36,.65,140,'lowpass',.68,0,.005,.34);noise(.65,.39,2500,'bandpass',.65,0,.005,.55);tone(90,.58,.21,'sine',.68,0,28,.006,.56);for(let i=0;i<5;i++){tone([292,457,743,1180,1860][i],1.2-i*.13,.09/(1+i*.25),'triangle',.7,i*.035,[220,321,462,710,1120][i],.006,.6)}noise(1.3,.19,620,'bandpass',.7,.28,.05,.8);break;
   case 'spark':for(let i=0;i<12;i++){let d=.035+(i%3)*.035;noise(d,.25,2900+i*190,'bandpass',.65,i*.095,.003,.025);tone(420+i*38,d+.02,.034,'sawtooth',.7,i*.094,150,.003,.035)}break;
   case 'malfunction':noise(3,.19,800,'bandpass',.73,0,.08,.8);tone(63,3,.055,'sawtooth',.7,0,125,.09,.8);tone(120,3,.033,'triangle',.7,0,250,.1,.8);break;
   case 'runaway':noise(10,.33,760,'lowpass',.65,0,.6,.8);noise(10,.22,1900,'bandpass',.45,0,1,.65);tone(108,10,.054,'triangle',.7,0,154,.5,.75);break;
   case 'storm':noise(9,.30,440,'lowpass',-.15,0,.9,1.3);noise(9,.17,1400,'bandpass',.24,0,.8,1.2);for(let i=0;i<4;i++){noise(2.2,.19,760,'bandpass',i%2?.65:-.65,i*1.7,.65,.85)}break;
   case 'window':noise(6.5,.20,650,'lowpass',-.2,0,.5,2.7);noise(3.2,.14,1200,'bandpass',.4,0,.5,1.4);break;
   case 'morning':noise(5.8,.075,650,'lowpass',0,0,1.4,1.5);for(let i=0;i<3;i++){tone(580+i*175,1.9,.023,'sine',-.15,i*.65,580+i*175,.4,1.3)}break;
   case 'tv':noise(.23,.18,3100,'bandpass',0,0,.015,.15);[440,587,784].forEach((f,i)=>tone(f,.29,.085,'triangle',0,i*.16,f,.025,.17));break;
   case 'report':noise(19,.045,1100,'bandpass',0,0,.2,1.5);break;
   case 'end':for(let i=0;i<4;i++){let f=[392,494,587,784][i];tone(f,2.7,.048,'sine',0,i*.12,f,.18,1.5);tone(f*2,1.2,.023,'sine',0,i*.12,f*2,.03,.9)}break;
  }
 }catch(e){console.warn('Intro sound effect',kind,e)}
}
function speakReporter(){
 if(window.__julAudio?.isMuted?.())return;
 try{if(!window.speechSynthesis)return;let voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('sv'));if(!voice)return;let u=new SpeechSynthesisUtterance(reporterSpeech);u.lang='sv-SE';u.voice=voice;u.rate=.97;u.pitch=1;u.volume=.85;speechSynthesis.speak(u)}catch{}
}
window.playJuljaktenIntro=async()=>{
 const menu=document.getElementById('julStart');
 if(!menu)return;
 try{await Promise.race([loadGroup(scenes[0]),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Intro scene 1 timeout')),12000))])}catch(e){console.warn(e);return}
 const root=document.createElement('section');root.className='jul-film';root.innerHTML=`
 <style>
 #julStart .jul-film{position:absolute;inset:0;background:#03060c;display:grid;place-items:center;overflow:hidden;isolation:isolate;color:#fff;z-index:2;touch-action:manipulation;opacity:1}
 #julStart .jul-film-frame{position:relative;width:min(100vw,177.778dvh);height:min(100dvh,56.25vw);background:#03060c;overflow:hidden;box-shadow:0 0 70px #000}
 #julStart .jul-film canvas{width:100%;height:100%;display:block}
 #julStart .jul-film-caption{position:absolute;left:8%;right:8%;bottom:4.7%;z-index:3;max-width:980px;margin:0 auto;text-align:center;padding:11px 20px 12px;color:#fff9ee;font:600 clamp(17px,2.1vw,30px)/1.42 system-ui,sans-serif;letter-spacing:.008em;text-shadow:0 2px 6px #000,0 1px 2px #000;white-space:normal;background:linear-gradient(90deg,transparent,#02050ad9 13%,#02050ad9 87%,transparent);pointer-events:none;opacity:0}
 #julStart .jul-film-skip{position:absolute;top:max(15px,env(safe-area-inset-top,0px));right:max(15px,env(safe-area-inset-right,0px));bottom:auto;left:auto;z-index:5;pointer-events:auto;font:600 13px system-ui,sans-serif;color:#eee;background:#04091470;border:1px solid #ffffff42;border-radius:20px;padding:8px 14px;cursor:pointer;transition:background .2s}
 #julStart .jul-film-skip:hover,#julStart .jul-film-skip:focus-visible{background:#233248}
 #julStart .jul-film-end{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:8%;pointer-events:none;opacity:0;z-index:4;background:radial-gradient(ellipse at center,#101b36 0%,#03060c 72%);}
 #julStart .jul-film-end h2{color:#f8dfac;font:700 clamp(32px,5vw,74px)/1.1 Georgia,serif;text-shadow:0 0 32px #be8f424e;margin:0 0 22px}
 #julStart .jul-film-end p{color:#fff7e5;font:500 clamp(18px,2.5vw,34px)/1.4 system-ui,sans-serif;max-width:780px;margin:0}
 #julStart .jul-film-end .jul-rule{height:1px;width:90px;background:#d9af66;margin:0 auto 23px}
 @media(max-aspect-ratio:5/4){#julStart .jul-film{display:flex;flex-direction:column;justify-content:center;align-items:center;}#julStart .jul-film-frame{height:auto;aspect-ratio:16/9;width:100%;}#julStart .jul-film-caption{position:relative;left:auto;right:auto;bottom:auto;margin:15px 12px 0;min-height:110px;padding:12px 8px;max-width:92vw;font-size:clamp(17px,4.2vw,24px);background:none;}#julStart .jul-film-end h2{font-size:clamp(30px,8vw,48px)}#julStart .jul-film-end p{font-size:clamp(18px,4.8vw,26px)}}
 @media(max-height:460px) and (min-aspect-ratio:5/4){#julStart .jul-film-caption{font-size:clamp(14px,2.1vw,20px);padding:4px 12px;bottom:2.5%;}#julStart .jul-film-skip{top:7px;right:8px;padding:6px 10px;font-size:11px}}
 </style>
 <div class="jul-film-frame"><canvas width="1600" height="900" aria-label="Animerad berättelse om snökanonens olycka"></canvas></div>
 <div class="jul-film-caption" role="status" aria-live="off"></div>
 <button class="jul-film-skip" type="button">Hoppa över intro</button>
 <div class="jul-film-end"><h2>Nu är det upp till dig!</h2><div class="jul-rule"></div><p>Hjälp invånarna, lös mysteriet och få stopp på snökanonen.<br>Rädda julafton i Alfta!</p></div>`;
 menu.append(root);
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),cap=root.querySelector('.jul-film-caption'),end=root.querySelector('.jul-film-end'),skip=root.querySelector('.jul-film-skip'),frame=root.querySelector('.jul-film-frame');
 let portrait=matchMedia('(max-aspect-ratio:5/4)').matches;
 const setCaptionPlace=()=>{portrait=matchMedia('(max-aspect-ratio:5/4)').matches;if(portrait)root.insertBefore(cap,skip);else frame.append(cap)};
 setCaptionPlace();window.addEventListener('resize',setCaptionPlace);
 const music=document.getElementById('mainTheme'),oldVol=music?.volume??.3;if(music&&!window.__julAudio?.isMuted?.())music.volume=.17;
 const fade=(alpha,color='#03060c')=>{if(alpha<=0)return;ctx.fillStyle=color;ctx.globalAlpha=clamp(alpha);ctx.fillRect(0,0,W,H);ctx.globalAlpha=1};
 function art(name,scale=1,cx=.5,cy=.5){let im=images[name];if(!im)return;let k=Math.max(W/im.width,H/im.height)*scale,w=im.width*k,h=im.height*k;let x=clamp(W/2-cx*w,W-w,0),y=clamp(H/2-cy*h,H-h,0);ctx.drawImage(im,x,y,w,h)}
 function sprite(name,x,y,width,angle=0){let im=images[name];if(!im)return 0;let h=width*im.height/im.width;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,-width/2,-h/2,width,h);ctx.restore();return h}
 function snow(t,count,wind=65,opacity=.74,scale=1){ctx.save();ctx.fillStyle='#f6fbff';for(let i=0;i<count;i++){let seed=seeded(i+30),speed=(20+seed*140)*scale,r=(.5+seed*2.7)*scale,x=((seeded(i*3+1)*W+t*wind*(.5+seed))%(W+80)+W+80)%(W+80)-40,y=(seeded(i*7+1)*H+t*speed)%(H+40)-20;ctx.globalAlpha=opacity*(.3+seed*.7);ctx.beginPath();ctx.ellipse(x,y,r,Math.max(r,r*(1+Math.abs(wind)/160)),wind<0?-.3:.3,0,Math.PI*2);ctx.fill()}ctx.restore()}
 function spray(t,x,y,tx,ty,intensity=1){let dx=tx-x,dy=ty-y;ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<420*intensity;i++){let s=seeded(i+5000),p=(seeded(i+1300)+t*(.56+s*.68))%1,spread=(5+125*p)*intensity,px=x+dx*p+(seeded(i+350)-.5)*spread,py=y+dy*p+(seeded(i+221)-.5)*spread;ctx.globalAlpha=(1-p)*(.12+s*.35);ctx.fillStyle=s>.54?'#f5faff':'#b9d9ee';ctx.beginPath();ctx.arc(px,py,1+s*3.2+p*2,0,Math.PI*2);ctx.fill()}ctx.restore()}
 function smoke(t,x,y){ctx.save();for(let i=0;i<30;i++){let p=(seeded(i+33)+t*.19)%1,r=8+p*48,px=x+p*115+Math.sin(i+t)*16,py=y-p*195;let gradient=ctx.createRadialGradient(px,py,0,px,py,r);gradient.addColorStop(0,'rgba(48,55,67,.23)');gradient.addColorStop(.6,'rgba(66,72,82,.12)');gradient.addColorStop(1,'rgba(60,70,80,0)');ctx.fillStyle=gradient;ctx.fillRect(px-r,py-r,r*2,r*2)}ctx.restore()}
 function arcs(t,x,y,scale=1){ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';for(let i=0;i<5;i++){let tick=Math.floor(t*13),s=seeded(tick*19+i);if(s<.28)continue;let x1=x+(seeded(tick+i*4)-.5)*145*scale,y1=y+(seeded(tick+13+i*5)-.5)*120*scale,dx=(seeded(tick*7+i)-.5)*100*scale,dy=(seeded(tick*9+i)-.5)*95*scale;ctx.beginPath();ctx.moveTo(x1,y1);for(let j=1;j<=6;j++)ctx.lineTo(x1+dx*j/6+(seeded(tick+i*13+j)-.5)*18*scale,y1+dy*j/6+(seeded(tick+i*17+j)-.5)*18*scale);ctx.strokeStyle='#52baff';ctx.lineWidth=7*scale;ctx.shadowColor='#2584ff';ctx.shadowBlur=22;ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#e7faff';ctx.lineWidth=2*scale;ctx.stroke()}ctx.restore()}
 function vignette(){let g=ctx.createRadialGradient(W/2,H*.43,H*.22,W/2,H*.5,W*.74);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.29)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 function night(t){
   // 0–7.2s: Santa flies over authentic aerial central Alfta (Ref 3).
   // 7.2–8.4s: Seamless dissolve to Nabbaberget overlooking Alfta Church & lake (Refs 1 & 2).
   let k=between(t,0,30),cx=lerp(.5,.58,smooth(k)),zoom=1+.07*smooth(k);
   let mixNabban=smooth(between(t,7.1,8.3));
   if(mixNabban<1){art('night-alfta',1+.05*smooth(between(t,0,8.4)),lerp(.48,.53,smooth(between(t,0,8.4))),.52)}
   if(mixNabban>0){ctx.save();ctx.globalAlpha=mixNabban;art('night-nabban',zoom,cx,.6);ctx.restore()}
   let cannonX=1265,cannonY=677,tilt=t<16.2?0:Math.sin((t-16.2)*12)*.17*Math.exp(-(t-16.2)*2);
   if(t>16.2)tilt-=.055*smooth((t-16.2)/2);
   // Normal spray before the accident; runaway spray after.
   if(t>8&&t<16.6)spray(t,cannonX-83,cannonY-74,725,238,.84);
   if(t>19){let strength=smooth((t-19)/4);smoke(t,cannonX+22,cannonY-60);spray(t,cannonX-92,cannonY-72,lerp(730,-160,strength),lerp(220,95,strength),1+strength*.9);arcs(t,cannonX,cannonY,1.15)}
   if(mixNabban>0){ctx.save();ctx.globalAlpha=mixNabban;sprite('cannon',cannonX,cannonY,310,tilt);ctx.restore()}
   if(t<21){
     let x,y,angle,width;
     if(t<8){let p=between(t,0,8);x=lerp(-380,680,smooth(p));y=lerp(195,260,p)+Math.sin(t*1.7)*9;angle=.015*Math.sin(t*2);width=610}
     else if(t<13){let p=between(t,8,13);x=lerp(680,1005,p);y=lerp(260,401,smooth(p))+Math.sin(t*8)*9;angle=.18*smooth(p)+.08*Math.sin(t*7);width=610}
     else if(t<16.2){let p=between(t,13,16.2);x=lerp(1005,1515,smooth(p));y=lerp(401,628,smooth(p));angle=.16+.18*Math.sin(p*Math.PI);width=610}
     else{let p=between(t,16.2,21);x=lerp(1515,2150,p);y=lerp(628,125,smooth(p));angle=lerp(.0,-.55,smooth(p));width=610}
     sprite('sleigh',x,y,width,angle)
   }
   if(t>=16.2&&t<17.1){let p=(t-16.2)/.9;for(let i=0;i<45;i++){let a=seeded(i+77)*Math.PI*2,r=p*(35+seeded(i+99)*105);ctx.fillStyle=i%2?'#fff5b2':'#edb75c';ctx.globalAlpha=(1-p)*.85;ctx.fillRect(cannonX+Math.cos(a)*r,cannonY-45+Math.sin(a)*r,2+seeded(i)*4,2)}ctx.globalAlpha=1;fade(.2*(1-p),'#dcecfc')}
   let strength=between(t,20,30);snow(t,Math.floor(70+strength*590),lerp(30,-230,strength),.65,.85+strength*.58);
 }
 function street(t){let p=between(t,30.5,39.3);art('storm-ungmansvagen',1+3.7*smooth(p),.5,.49);snow(t,570,-200,.83,1.24);if(p>.82)fade(smooth((p-.82)/.18));}
 function dawn(t){let p=between(t,39.4,46.6);art('dawn-alfta-nabban',1.01+.075*p,.49,.5);snow(t,75,25,.45,.8);fade(1-smooth(p*3));if(p>.85)fade(smooth((p-.85)/.15))}
 // TV coordinates calibrated against final living-room matte, then the broadcast fills the film.
 const tv={x:416,y:176,w:770,h:410};
 function report(t,x,y,w,h){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(w/W,h/H);let p=between(t,48,68);art('reporter',1.015+.025*p,.49,.48);snow(t,100,-47,.6,.75);ctx.fillStyle='#bd273d';ctx.fillRect(48,46,142,48);ctx.fillStyle='white';ctx.font='bold 26px system-ui';ctx.textBaseline='middle';ctx.fillText('EXTRA',69,70);ctx.fillStyle='#f8f2e7';ctx.fillRect(190,46,540,48);ctx.fillStyle='#122642';ctx.font='bold 28px system-ui';ctx.fillText('ALFTA HELT INSNÖAT',211,70);ctx.fillStyle='#162b46';ctx.fillRect(48,94,682,36);ctx.fillStyle='#fff7e9';ctx.font='600 21px system-ui';ctx.fillText('Snökaos på Nabban • Julafton hotad',67,112);ctx.restore()}
 function news(t){let p=between(t,49,51.4);if(p<1){let z=1+1.05*smooth(p);ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2);art('room',1,.5,.5);report(t,tv.x,tv.y,tv.w,tv.h);ctx.restore();fade(1-smooth((t-46.6)/1.1));if(p>.82){ctx.globalAlpha=smooth((p-.82)/.18);report(t,0,0,W,H);ctx.globalAlpha=1}}else report(t,0,0,W,H);if(t>67.4)fade(smooth((t-67.4)/1.4))}
 const played=new Set(),sceneWaits={};let done=false,raf=0,start=performance.now(),lastNow=start,lastCaption=-1,resolve;
 const finished=new Promise(r=>resolve=r);
 // Progressively preload Scenes 2, 3 and 4 sequentially ahead of playback; stops immediately if skipped.
 (async()=>{
  for(let idx=1;idx<scenes.length;idx++){
   if(done)return;
   try{await loadGroup(scenes[idx])}catch(e){console.warn(e)}
  }
 })();
 const syncMute=()=>{if(fxBus&&audio){fxBus.gain.value=window.__julAudio?.isMuted?.()?0:.8;}if(window.__julAudio?.isMuted?.()){try{speechSynthesis.cancel()}catch{}}};
 const unsubMute=window.__julAudio?.onChange?.(syncMute)||null;
 syncMute();
 function close(){if(done)return;done=true;unsubMute?.();cancelAnimationFrame(raf);window.removeEventListener('resize',setCaptionPlace);window.removeEventListener('keydown',key);try{speechSynthesis.cancel()}catch{};if(music&&!window.__julAudio?.isMuted?.())music.volume=oldVol;root.remove();if(audio){audio.close().catch(()=>{});audio=null;fxBus=null;noiseBuffer=null}resolve()}
 const key=e=>{if(e.key==='Escape'){e.preventDefault();close()}};window.addEventListener('keydown',key);
 skip.onclick=close;
 function at(t,when,sound){if(t>=when&&!played.has(when)){played.add(when);makeSound(sound)}}
 function needScene(t){
  if(t>=46.6&&!hasGroup(scenes[3]))return {idx:3,hold:46.6};
  if(t>=39.4&&!hasGroup(scenes[2]))return {idx:2,hold:39.4};
  if(t>=30.5&&!hasGroup(scenes[1]))return {idx:1,hold:30.5};
  return null;
 }
 function tick(now){
   if(done)return;
   const dtMs=Math.max(0,now-lastNow);lastNow=now;
   let t=Math.min(DURATION,(now-start)/1000);
   // On very slow connections, hold cleanly on the black fade boundary until the next scene image arrives (max 10s).
   const wait=needScene(t);
   if(wait){
    sceneWaits[wait.idx]=(sceneWaits[wait.idx]||0)+dtMs;
    if(sceneWaits[wait.idx]<10000){
     start+=dtMs;
     ctx.fillStyle='#03060c';ctx.fillRect(0,0,W,H);
     cap.style.opacity='0';
     loadGroup(scenes[wait.idx]).catch(()=>{});
     raf=requestAnimationFrame(tick);return;
    }
   }
   ctx.clearRect(0,0,W,H);ctx.fillStyle='#03060c';ctx.fillRect(0,0,W,H);
   if(t<30.5){night(t);fade(1-smooth(t/1.5));if(t>29.3)fade(smooth((t-29.3)/1.2))}
   else if(t<39.4){street(t);if(t<31.6)fade(1-smooth((t-30.5)/1.1))}
   else if(t<46.6)dawn(t);
   else if(t<68.8)news(t);
   vignette();
   let index=captions.findIndex(c=>t>=c[0]&&t<c[1]);if(index!==lastCaption){lastCaption=index;cap.textContent=index<0?'':captions[index][2]}
   if(index>=0){let c=captions[index];cap.style.opacity=String(Math.min(smooth((t-c[0])/.42),smooth((c[1]-t)/.38)))}else cap.style.opacity='0';
   if(t>68.8){end.style.opacity=String(Math.min(smooth((t-68.8)/.85),smooth((DURATION-t)/1.1)));end.style.pointerEvents='none'}
   at(t,.15,'night');at(t,2.5,'bells');at(t,8,'fan');at(t,10.5,'hitSnow');at(t,12.1,'panic');at(t,16.2,'impact');at(t,17.1,'spark');at(t,18.3,'malfunction');at(t,20.1,'runaway');at(t,21.4,'spark');at(t,25.9,'spark');at(t,28,'storm');at(t,33,'window');at(t,39.7,'morning');at(t,47.1,'tv');at(t,49,'report');at(t,69.1,'end');
   if(t>=48&&!played.has('reporter')){played.add('reporter');speakReporter()}
   if(t>=DURATION){close();return}raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick);return finished
};
})();
