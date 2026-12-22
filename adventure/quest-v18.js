/* Juljakten i Alfta — v3.76: Tactile UI Foley (backpack open, item tap, reward music-box chime). */
export const MISSION_LIST = [
 {id:'wash',company:'Woxnadalens Bilservice',item:'Gammalt bildäck',icon:0,locations:[[1200,2065]],stage:2,intro:'Hej! Bilhallen är full av olja och lera. Hjälper du oss att tvätta rent får du ett gammalt bildäck som vi inte behöver.',use:'Ett rejält gammalt bildäck från verkstaden.'},
 {id:'ica',company:'ICA Alftahallen',item:'Fryst julskinka',icon:1,locations:[[815,500]],stage:0,intro:'Hej! Det är fullt upp i kassan inför jul. Kan du hjälpa våra kunder? Då skickar vi med en fryst julskinka!',use:'En tung, stenhård fryst julskinka från charken.'},
 {id:'ekmans',company:'Ekmans Hem & Färg',item:'Snöskyffel',icon:2,locations:[[382,545]],stage:2,intro:'Julhandeln är i full gång! Hjälp oss att ta hand om kunderna så får du låna vår stadiga snöskyffel.',use:'En stadig snöskyffel – perfekt för att gräva i djup snö!'},
 {id:'grill',company:'Grillhuset',item:'Grilltång',icon:3,locations:[[1190,867]],stage:3,intro:'Vi har ett helt gäng hungriga kunder. Fixar du deras hamburgare får du en extra grilltång.',use:'En lång grilltång i rostfritt stål.'},
 {id:'pizza',company:'Alfta Restaurang & Pizzeria',item:'Pizzaspade',icon:4,locations:[[2435,742],[2340,910]],stage:1,intro:'Hej, pizzabagare! Vi behöver hjälp med julens beställningar. När alla pizzor är levererade får du en liten pizzaspade.',use:'En smidig träspade från pizzerian.'},
 {id:'school',company:'Alftaskolan',item:'Måttband',icon:5,locations:[[645,1210]],stage:0,intro:'En tomtenisse har tagit Vildas ryggsäck! Hjälp henne att få tillbaka den, så får du skolans extra måttband.',use:'Ett praktiskt måttband för exakta mått.'},
 {id:'apotek',company:'Apoteket',item:'Elastisk binda',icon:6,locations:[[2308,565]],stage:3,intro:'Vi har tabletter som behöver sorteras inför jul. Hjälp oss att lägga dem i rätt burkar så får du en rulle elastisk binda.',use:'En mjuk och stark elastisk binda från apoteket.'},
 {id:'rek',company:'Rekonomerna',item:'Ritblock',icon:7,locations:[[15,538]],stage:3,intro:'Oj, vad mycket papper det blev! Hjälp oss att få ordning på kontoret så får du ett nytt ritblock.',use:'Ett blankt ritblock för smarta skisser och planer.'},
 {id:'lin',company:'Linbageriet',item:'Kavel',icon:8,locations:[[2810,2655]],stage:1,intro:'Någon har ställt till det i bageriet! Hjälp oss att städa och få tillbaka julmyset, så får du en fin träkavel.',use:'En rejäl kavel från bageriet.'},
 {id:'flora',company:'Interflora',item:'Blomsterkruka',icon:9,locations:[[-365,-448]],stage:1,intro:'Välkommen till julverkstaden! Hjälp oss att göra fem fina julgrupper, så får du en klassisk blomsterkruka.',use:'En robust blomsterkruka i lergods.'},
 {id:'permia',company:'Permia Inredningar',item:'Möbelben',icon:10,locations:[[1675,2337],[1695,2695],[2105,2678]],stage:2,intro:'Vi ska göra vår utställning klar till jul. Hjälp oss att montera möblerna så får du ett extra möbelben.',use:'Ett svarvat möbelben i stabilt trä.'},
 {id:'napoli',company:'Napoli',item:'Pizzakartonger',icon:11,locations:[[3103,728]],stage:3,intro:'Oj, alla pizzakartonger måste vikas! Hjälp oss att göra dem klara så får du med dig en bunt pizzakartonger.',use:'En stapel stadiga pizzakartonger.'},
 {id:'sport',company:'Alfta Sporthall',item:'Innebandyklubba',icon:12,locations:[[-260,1178],[-20,1178]],stage:0,intro:'Dags för straffläggning i innebandy! Kan du göra fem mål? Då får du vår extra innebandyklubba.',use:'En lätt innebandyklubba med bra grepp.'},
 {id:'ok',company:'OKQ8',item:'Verktygslåda',icon:13,locations:[[3156,2550]],stage:1,intro:'Hjälp Fritz med ett busigt julskämt på macken! Smyg bakom hyllorna och kasta frukt på kollegorna tills du fått fem träffar – utan att bli upptäckt. Då får du en rejäl verktygslåda.',controlsDesktop:'Kontroller (dator): Styr Fritz med WASD eller piltangenterna. Sikta med musen och klicka (eller tryck Mellanslag) för att kasta frukt.',controlsMobile:'Kontroller (mobil): Styr Fritz med joysticken till vänster. Tryck direkt där du vill kasta frukt.',use:'En röd verktygslåda full med bra-att-ha-grejer.'},
 {id:'gnutt',company:'Bobo & Gnuttarna',item:'Julbelysning',icon:14,locations:[[2943,1520],[2915,1793]],stage:0,intro:'Gnuttarna vill också ha julfint! Hjälp dem att pynta huset och bygga snölyktor, så får du en slinga julbelysning.',use:'En varmt lysande slinga julbelysning.'},
 {id:'hem',company:'Hemköp',item:'Lastpall',icon:15,locations:[[-155,-1385],[95,-1614]],stage:2,intro:'Lastbilen är full av julvaror. Hjälp oss att få in pallarna i lagret så får du en tom lastpall.',use:'En stadig lastpall i trä.'}
];
export const FINALE = [
 {title:'Steg 1',hint:'Välj prylar.',after:'Klart!'},
 {title:'Steg 2',hint:'Välj prylar.',after:'Klart!'},
 {title:'Steg 3',hint:'Välj prylar.',after:'Klart!'},
 {title:'Steg 4',hint:'Välj prylar.',after:'Klart!'}
];
export const DAN_DIALOGUES = {
 trapped: 'Hallå! Är det någon där?! Jag skulle bara ta en liten skidtur!',
 needShovel: 'Du behöver något att gräva med. Ekmans kanske har något som kan hjälpa dig?',
 hasShovelHint: 'Du har en snöskyffel i ryggsäcken! Öppna ryggsäcken och välj Snöskyffel för att gräva fram personen.',
 rescued: [
  'Nämen, tack ska du ha! Där kunde jag ha blivit kvar till påsk!',
  'Har du också märkt att snökanonen på Nabban har fått fnatt?',
  'Jag tror faktiskt att jag har en idé... Följ med mig!'
 ]
};
export const DAN_REVEAL_LINES = [
 'En fryst julskinka, en blomkruka, lite julbelysning... Jajamän!',
 'Det här är ju precis vad vi behöver!',
 'Nu ska Nabban få smaka på julen!'
];
export const DAN_WAYPOINT = { key: 'dan', company: 'Dan vid vita huset', x: -333, z: -255, locations: [[-333, -255]] };
export const CHECKPOINT_DAN_WHITE_HOUSE = 'dan_rescued_meet_white_house';
export const CHECKPOINT_DAN_WAITING = 'dan_waiting_items';
export const CHECKPOINT_CANNON_READY = 'cannon_ready';
export const CHECKPOINT_VICTORY = 'victory';

const byId=Object.fromEntries(MISSION_LIST.map(m=>[m.id,m]));
const STORAGE='juljakten.adventure.v1';

export function createAdventureState(storage){
 let raw={};try{raw=JSON.parse(storage?.getItem(STORAGE)||'{}')||{}}catch{}
 const earned=new Set(Array.isArray(raw.earned)?raw.earned.filter(id=>byId[id]):[]);
 let finalStage=earned.size===MISSION_LIST.length?Math.max(0,Math.min(4,Number.isInteger(raw.finalStage)?raw.finalStage:0)):0;
 let won=raw.won===true&&earned.size===MISSION_LIST.length;
 let danRescued=raw.danRescued===true;
 let danHeardHelp=raw.danHeardHelp===true||danRescued;
 let danAtHouse=danRescued&&raw.danAtHouse===true;
 let cannonBuilt=danRescued&&earned.size===MISSION_LIST.length&&raw.cannonBuilt===true;
 if(cannonBuilt)danAtHouse=true;
 if(won&&!cannonBuilt){won=finalStage===4;}
 let snowCannonStopped=raw.snowCannonStopped===true||(won&&cannonBuilt);
 let finaleCheckpoint=(won&&cannonBuilt)?CHECKPOINT_VICTORY:cannonBuilt?CHECKPOINT_CANNON_READY:danAtHouse?CHECKPOINT_DAN_WAITING:danRescued?(typeof raw.finaleCheckpoint==='string'?raw.finaleCheckpoint:CHECKPOINT_DAN_WHITE_HOUSE):null;
 const save=()=>{try{storage?.setItem(STORAGE,JSON.stringify({earned:[...earned],finalStage,won,danRescued,danHeardHelp,danAtHouse,cannonBuilt,snowCannonStopped,finaleCheckpoint}))}catch{}};
 return {
  has:id=>earned.has(id),
  get count(){return earned.size},
  get ready(){return earned.size===MISSION_LIST.length},
  get finalStage(){return finalStage},
  get won(){return won},
  get danRescued(){return danRescued},
  get danHeardHelp(){return danHeardHelp},
  get danAtHouse(){return danAtHouse},
  get cannonBuilt(){return cannonBuilt},
  get snowCannonStopped(){return snowCannonStopped},
  get finaleCheckpoint(){return finaleCheckpoint},
  get canUseShovel(){return earned.has('ekmans')&&!danRescued},
  markDanHeard(){if(danHeardHelp)return false;danHeardHelp=true;save();return true},
  rescueDan(){if(!earned.has('ekmans')||danRescued)return false;danRescued=true;danHeardHelp=true;finaleCheckpoint=CHECKPOINT_DAN_WHITE_HOUSE;save();return true},
  markDanAtHouse(){if(!danRescued||danAtHouse)return false;danAtHouse=true;if(!cannonBuilt)finaleCheckpoint=CHECKPOINT_DAN_WAITING;save();return true},
  completeCannonBuild(){if(!danRescued||earned.size!==MISSION_LIST.length||cannonBuilt)return false;danAtHouse=true;cannonBuilt=true;if(!won)finaleCheckpoint=CHECKPOINT_CANNON_READY;save();return true},
  completeFinale(){if(!cannonBuilt||earned.size!==MISSION_LIST.length||won)return false;won=true;snowCannonStopped=true;finalStage=4;finaleCheckpoint=CHECKPOINT_VICTORY;save();return true},
  earn(id){if(!byId[id]||earned.has(id))return false;earned.add(id);save();return true},
  advance(ids){if(earned.size!==MISSION_LIST.length||finalStage>=4)return false;const required=MISSION_LIST.filter(m=>m.stage===finalStage).map(m=>m.id);if(new Set(ids).size!==required.length||!required.every(id=>ids.includes(id)))return false;finalStage++;save();return true},
  win(){if(finalStage!==4||earned.size!==MISSION_LIST.length||won)return false;won=true;save();return true},
  replaceSnapshot(snap={}){
   earned.clear();
   for(const id of (Array.isArray(snap.earned)?snap.earned:[]))if(byId[id])earned.add(id);
   danRescued=snap.danRescued===true;
   danHeardHelp=snap.danHeardHelp===true||danRescued;
   danAtHouse=danRescued&&snap.danAtHouse===true;
   cannonBuilt=danRescued&&earned.size===MISSION_LIST.length&&snap.cannonBuilt===true;
   if(cannonBuilt)danAtHouse=true;
   won=cannonBuilt&&snap.won===true;
   snowCannonStopped=won||snap.snowCannonStopped===true;
   finalStage=won?4:0;
   finaleCheckpoint=won?CHECKPOINT_VICTORY:cannonBuilt?CHECKPOINT_CANNON_READY:danAtHouse?CHECKPOINT_DAN_WAITING:danRescued?CHECKPOINT_DAN_WHITE_HOUSE:null;
   save();
  }
 };
}
export function nearestMission(state,x,z){
 let best=null,dist=Infinity;for(const m of MISSION_LIST){if(state.has(m.id))continue;for(const [a,b] of m.locations){const d=Math.hypot(x-a,z-b);if(d<dist){dist=d;best=m}}}return best;
}
const SPEAKERS={wash:'Mekaniker',ica:'ICA Alftahallen',ekmans:'Butikspersonal',grill:'Kock',pizza:'Pizzabagare',school:'Vilda',apotek:'Apotekspersonal',rek:'Kontorspersonal',lin:'Bagare',flora:'Florist',permia:'Montör',napoli:'Pizzeriapersonal',sport:'Tränare',ok:'Personal på macken',gnutt:'Gnuttarna',hem:'Lagerpersonal'};
export const SCENES=Object.fromEntries(MISSION_LIST.map(m=>[m.id,{speaker:SPEAKERS[m.id],asset:m.id==='gnutt'?'scenes/gnutt-v2.webp':'scenes/'+m.id+'.webp',portrait:m.id==='ica'||m.id==='school'}]));
const css=`
#julAdventure{--cream:#fff2d6;--gold:#edc37b;--green:#253f36;--ink:#172b30;font:15px/1.45 system-ui,sans-serif;color:var(--cream)}
#julAdventure *,#julAdventure *::before,#julAdventure *::after{box-sizing:border-box}
#julAdventure [hidden]{display:none!important}
#julAdventure button{position:relative;inset:auto;cursor:pointer;touch-action:manipulation;white-space:normal;font:650 14px/1.2 system-ui,sans-serif;transition:background .16s,transform .16s;appearance:none;-webkit-tap-highlight-color:transparent}
#julAdventure button:focus-visible{outline:2px solid #ffe2a6;outline-offset:3px}
#julAdventure button:active{transform:translateY(1px)}
#julAdventure button:disabled{opacity:.42;cursor:default}
#julAdventure .qa-hud{position:fixed;inset:0;pointer-events:none;z-index:25}
#julAdventure .qa-tracker{position:absolute;left:50%;top:max(13px,env(safe-area-inset-top));transform:translateX(-50%);pointer-events:auto;background:#203733ed;border:1px solid #d5c69c88;border-radius:12px;padding:10px 18px;min-width:220px;max-width:calc(100vw - 290px);text-align:left;box-shadow:0 6px 20px #111f2a40;color:#fff4de;backdrop-filter:blur(4px)}
#julAdventure .qa-tracker:active{transform:translate(-50%,1px)}
#julAdventure .qa-trackrow{display:flex;align-items:center;justify-content:space-between;gap:14px;font-weight:760;font-size:14px;line-height:1.2}
#julAdventure .qa-trackrow>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#julAdventure .qa-count{font:700 12px system-ui;color:#e8c67f;white-space:nowrap;flex:none}
#julAdventure .qa-meter{height:5px;border-radius:9px;background:#ffffff25;overflow:hidden;margin-top:8px}
#julAdventure .qa-meter>i{display:block;height:100%;background:linear-gradient(90deg,#96b393,#edc37b);border-radius:8px;transition:width .35s ease}
#julAdventure .qa-bagbutton{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));display:flex;gap:11px;align-items:center;min-height:60px;padding:9px 13px;background:linear-gradient(160deg,#2c4b43,#1b332f);color:#fff4dd;border:1px solid #d5c69caa;border-radius:13px;box-shadow:0 4px 0 #112821,0 8px 18px #172a35aa;pointer-events:auto;text-align:left;max-width:calc(100vw - 180px)}
#julAdventure .qa-bagbutton:hover{background:#36584c}
#julAdventure .qa-pack{display:inline-block;width:29px;height:34px;background:linear-gradient(120deg,#bc654f,#8c4036);border:1.5px solid #efb58a;border-radius:11px 11px 6px 6px;position:relative;box-shadow:inset -4px 0 #652e2a35}
#julAdventure .qa-pack:before{content:'';position:absolute;left:7px;top:-6px;width:13px;height:7px;border-radius:5px 5px 0 0;border:2px solid #e6b085;border-bottom:0}
#julAdventure .qa-pack:after{content:'';position:absolute;left:4px;right:4px;bottom:4px;height:11px;border:1px solid #efb58a99;border-radius:4px;background:#a24a3d;box-shadow:inset 0 2px #f4c38b}
#julAdventure .qa-bagbutton small{display:block;margin-top:4px;color:#cbd9cc;font-size:11px}
#julAdventure kbd{border:1px solid #afbdac80;border-bottom-width:2px;background:#0d231f55;border-radius:5px;padding:3px 5px;font:700 11px system-ui}
#julAdventure .qa-guide{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:6;will-change:transform}
#julAdventure .qa-guide.qa-guide-searching{opacity:.64}
#julAdventure .qa-guide-rot{position:absolute;width:49px;height:58px;left:-24.5px;top:-29px;transform-origin:center;will-change:transform}
#julAdventure .qa-guide-bob{position:relative;width:100%;height:100%;animation:qa-guide-nudge 1.08s ease-in-out infinite;filter:drop-shadow(0 3px 2px #131c26d9) drop-shadow(0 0 7px #f4bc6b80)}
#julAdventure .qa-guide-bob:before,#julAdventure .qa-guide-bob:after{content:'';position:absolute;inset:0;clip-path:polygon(50% 0%,100% 48%,73% 48%,73% 100%,27% 100%,27% 48%,0% 48%)}
#julAdventure .qa-guide-bob:before{background:#1b3035}
#julAdventure .qa-guide-bob:after{inset:4px;background:linear-gradient(180deg,#fff1ad 0%,#f9d078 48%,#e7aa4a 100%)}
#julAdventure .qa-bagbutton .qa-guide-status{color:#f5d399;font-weight:650;font-size:11px;max-width:min(165px,36vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes qa-guide-nudge{0%,100%{transform:translateY(3px) scale(.96)}48%{transform:translateY(-7px) scale(1.035)}}
@media(max-width:600px){#julAdventure .qa-guide-rot{width:42px;height:50px;left:-21px;top:-25px}}
@media(prefers-reduced-motion:reduce){#julAdventure .qa-guide-bob{animation:none}}
#julAdventure .qa-overlay{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:clamp(8px,2.4vw,25px);background:#071922a8;backdrop-filter:blur(4px);overscroll-behavior:contain}
#julAdventure .qa-sheet{position:relative;width:min(1080px,100%);max-height:calc(100dvh - 26px);overflow:auto;background:linear-gradient(125deg,#29443e,#132b2c);border:1px solid #c5aa6e9c;border-radius:22px;box-shadow:0 20px 70px #05131dc4,inset 0 1px #ffffff18;animation:qa-open .22s ease-out;color:#f9edda;scrollbar-color:#bca476 #203a34}
@keyframes qa-open{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
#julAdventure .qa-top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 26px 15px;border-bottom:1px solid #e9dcb62a}
#julAdventure .qa-top h2{margin:0;font:750 clamp(22px,3vw,34px)/1.08 system-ui;letter-spacing:-.04em}
#julAdventure .qa-top p{margin:5px 0 0;color:#c5d3c6;font-size:13px}
#julAdventure .qa-close{background:#ffffff0b;border:1px solid #fff1d13a;border-radius:10px;width:38px;height:38px;font-size:23px;color:#f9e9cf;flex:none;padding:0}
#julAdventure .qa-close:hover{background:#ffffff20}
#julAdventure .qa-main{display:grid;grid-template-columns: minmax(0,1.8fr) minmax(240px,1fr);gap:20px;padding:19px 24px 22px}
#julAdventure .qa-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;align-content:start}
#julAdventure .qa-item{min-width:0;min-height:112px;border-radius:11px;border:1px solid #dfcfab29;background:#0b241f44;color:#fff2d9;padding:7px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px;box-shadow:inset 0 1px #ffffff0a}
#julAdventure .qa-item:hover{background:#42625990}
#julAdventure .qa-item[aria-pressed=true]{border-color:#f0c579;background:#48644e85;box-shadow:0 0 0 1px #f1ca70}
#julAdventure .qa-item.earned{background:linear-gradient(145deg,#405a465c,#223d35);border-color:#9bb38e70}
#julAdventure .qa-item .qa-name{font-size:11px;font-weight:750;line-height:1.15;overflow-wrap:anywhere}
#julAdventure .qa-item .qa-company{font-size:10px;color:#c2d2c2;line-height:1.18}
#julAdventure .qa-item:not(.earned) .qa-icon{filter:grayscale(1) brightness(.42);opacity:.7}
#julAdventure .qa-item:not(.earned) .qa-name{color:#c3d0c0}
#julAdventure .qa-icon{display:inline-block;width:58px;height:58px;background-image:var(--qa-atlas);background-size:400% 400%;background-repeat:no-repeat;background-position:var(--bx) var(--by);flex:none;filter:drop-shadow(0 3px 3px #031b2170)}
#julAdventure .qa-detail{display:flex;flex-direction:column;min-width:0;background:#112c294d;border:1px solid #ced0ab30;border-radius:16px;padding:16px 18px;gap:9px}
#julAdventure .qa-detail h3{margin:0;font-size:23px;letter-spacing:-.045em;line-height:1.15}
#julAdventure .qa-detail p{margin:0;color:#d5dfd0;line-height:1.5;font-size:14px}
#julAdventure .qa-detail .qa-icon{width:112px;height:112px;align-self:center}
#julAdventure .qa-label{color:#c7cfae;font-size:12px;font-weight:700;letter-spacing:.015em}
#julAdventure .qa-next{border-top:1px solid #d8d1ae38;margin-top:auto;padding-top:12px}
#julAdventure .qa-next h4{margin:0 0 5px;font-size:15px;color:#ffe1a0}
#julAdventure .qa-next p{font-size:12px}
#julAdventure .qa-primary,#julAdventure .qa-secondary{min-height:43px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;padding:10px 17px;border:1px solid #e7c889;background:linear-gradient(180deg,#f3d396,#d9ab66);color:#26352d;box-shadow:0 3px 0 #916e3c;font-weight:800}
#julAdventure .qa-primary:hover:not(:disabled){background:#ffe5a7}
#julAdventure .qa-secondary{color:#f5edda;background:#ffffff0c;box-shadow:none;border-color:#aabf9e70}
#julAdventure .qa-secondary:hover:not(:disabled){background:#ffffff20}
#julAdventure .qa-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center;flex-wrap:wrap;margin-top:18px}
#julAdventure .qa-detail .qa-primary,#julAdventure .qa-detail .qa-secondary{width:100%;margin-top:5px}
#julAdventure .qa-small{width:min(580px,100%);padding:26px 30px}
#julAdventure .qa-small h2{font-size:clamp(23px,3vw,32px);line-height:1.1;letter-spacing:-.035em;margin:0 0 12px}
#julAdventure .qa-small p{font-size:16px;line-height:1.53;margin:0 0 12px;color:#e1e9db}
#julAdventure .qa-reward{text-align:center;background:radial-gradient(ellipse at 50% 30%,#65724e,#29483a 48%,#142f2d 85%)}
#julAdventure .qa-reward>.qa-icon{width:170px;height:170px;animation:qa-gift .6s cubic-bezier(.15,.8,.25,1.2) both}
@keyframes qa-gift{from{opacity:0;transform:scale(.6) rotate(-8deg)}to{opacity:1;transform:none}}
#julAdventure .qa-reward .qa-actions{justify-content:center}
#julAdventure .qa-reward .qa-count{font-size:14px}
#julAdventure .qa-dan-dialog{background:linear-gradient(145deg,#203b43,#13262d);border-color:#a7cbdc88}
#julAdventure .qa-dan-badge{display:inline-flex;align-items:center;gap:8px;color:#ffe2a0;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px}
#julAdventure .qa-dan-hint{margin-top:12px;padding:12px 14px;border-radius:12px;background:#0f2027aa;border:1px solid #d5b67555;color:#ffe8ba;font-size:14px;line-height:1.45}
#julAdventure .qa-dan-quote{font-size:clamp(17px,2.2vw,22px)!important;line-height:1.45!important;color:#fff7e8!important;font-weight:600}
#julAdventure .qa-handover{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:14px 0 6px;padding:10px;border-radius:12px;background:#0b1f27aa;border:1px solid #d5b67544}
#julAdventure .qa-handover .qa-icon{width:40px;height:40px;margin:auto;animation:qa-gift .45s cubic-bezier(.15,.8,.25,1.2) both}
@media(max-width:600px){#julAdventure .qa-handover{grid-template-columns:repeat(4,minmax(0,1fr))}}
#julAdventure .qa-overlay.qa-cinematic{display:flex;align-items:center;justify-content:center;padding:0;background:#101b22;backdrop-filter:none;isolation:isolate;overflow:auto;touch-action:pan-y;animation:qa-cut-in .32s ease-out}
#julAdventure .qa-scene{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:0;min-height:100%;width:100%;max-width:1500px;padding:clamp(10px,2vh,28px) clamp(12px,4vw,70px);touch-action:pan-y}
#julAdventure .qa-scene::before{content:'';position:fixed;inset:-32px;z-index:-1;background:linear-gradient(180deg,#0c192c93,#0b1922ee),var(--qa-sceneart) center/cover no-repeat;filter:blur(19px);opacity:.85}
#julAdventure .qa-scene-frame{position:relative;width:min(100%,1180px);height:min(67dvh,58vw);min-height:0;display:grid;place-items:center;overflow:hidden;border-radius:12px 12px 0 0;background:#0b1521;box-shadow:0 10px 60px #0006;isolation:isolate}
#julAdventure .qa-scene-frame::before{content:'';position:absolute;inset:-12px;background:var(--qa-sceneart) center/cover no-repeat;filter:blur(12px);opacity:.32;z-index:-1}
#julAdventure .qa-scene-image{width:100%;height:100%;object-fit:contain;object-position:center;display:block;image-rendering:auto;opacity:0;transform-origin:56% 43%}
#julAdventure .qa-scene-image.qa-loaded{opacity:1;animation:qa-cinematic-camera 10s cubic-bezier(.16,.65,.25,1) both}
#julAdventure .qa-scene-header{position:absolute;top:0;left:0;right:0;display:flex;align-items:flex-start;justify-content:space-between;padding:18px 22px;background:linear-gradient(#0b1521d9,transparent);color:#fff3dd;pointer-events:none}
#julAdventure .qa-scene-company{font-size:clamp(15px,2vw,22px);font-weight:760;text-shadow:0 2px 6px #000}
#julAdventure .qa-scene-header button{pointer-events:auto;background:#111b22bf;color:#fff4df;border:1px solid #ffffff47;border-radius:8px;padding:9px 13px;font-size:12px;box-shadow:none}
#julAdventure .qa-scene-dialogue{width:min(100%,1180px);background:linear-gradient(125deg,#203733,#12272b);border:1px solid #c5aa6e66;border-top:2px solid #d5b274;border-radius:0 0 13px 13px;box-shadow:0 8px 40px #0005;padding:clamp(13px,2.1vw,25px) clamp(16px,3vw,34px);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:end;animation:qa-dialogue-in .55s .2s both}
#julAdventure .qa-scene-speaker{font-size:clamp(14px,1.3vw,18px);font-weight:720;color:#e8c67f;display:flex;align-items:center;gap:9px;margin-bottom:7px}
#julAdventure .qa-scene-speaker::before{content:'';height:7px;width:7px;flex-shrink:0;border-radius:50%;background:#dfc184;box-shadow:0 0 10px #f4c27e88}
#julAdventure .qa-scene-speech{font-size:clamp(15px,1.65vw,20px);line-height:1.55;color:#fff5e3;margin:0;max-width:850px;min-height:3em;white-space:normal}
#julAdventure .qa-scene-controls{margin-top:8px;padding:7px 11px;border-radius:8px;background:#0d2126b8;border:1px solid #d5b27455;color:#f5e4bc;font-size:clamp(12.5px,1.2vw,14px);line-height:1.4;font-weight:600;max-width:850px}
#julAdventure .qa-scene-gift{display:flex;align-items:center;gap:8px;color:#ddd9bc;font-size:13px;font-weight:650;margin-top:8px}
#julAdventure .qa-scene-gift .qa-icon{width:31px;height:31px;flex:none}
#julAdventure .qa-scene-actions{display:flex;align-items:flex-end;justify-content:flex-end;gap:10px}
#julAdventure .qa-scene-actions .qa-primary{min-width:145px;white-space:nowrap;min-height:48px}
#julAdventure .qa-cinematic.qa-leaving{animation:qa-cut-out .24s ease-in both;pointer-events:none}
@keyframes qa-cut-in{from{opacity:0}to{opacity:1}}
@keyframes qa-cut-out{from{opacity:1}to{opacity:0}}
@keyframes qa-cinematic-camera{from{opacity:0;transform:scale(1)}8%{opacity:1}to{opacity:1;transform:scale(1.055)}}
@keyframes qa-dialogue-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:760px){#julAdventure .qa-overlay.qa-cinematic{align-items:center}#julAdventure .qa-scene{padding:10px;justify-content:center}#julAdventure .qa-scene-frame{height:min(49dvh,62vw);border-radius:8px 8px 0 0}#julAdventure .qa-scene-header{padding:10px 12px}#julAdventure .qa-scene-header button{padding:6px 9px}#julAdventure .qa-scene-dialogue{grid-template-columns:1fr;padding:13px 15px;gap:8px}#julAdventure .qa-scene-speech{min-height:0;font-size:15px;line-height:1.45}#julAdventure .qa-scene-speaker{font-size:14px}#julAdventure .qa-scene-actions .qa-primary{width:100%}}
@media(max-height:500px) and (min-width:650px){#julAdventure .qa-scene{padding:6px 14px}#julAdventure .qa-scene-frame{height:55dvh}#julAdventure .qa-scene-dialogue{padding:9px 16px;gap:9px}#julAdventure .qa-scene-speech{font-size:14px;min-height:0;line-height:1.35}#julAdventure .qa-scene-gift{margin-top:0}#julAdventure .qa-scene-gift .qa-icon{width:22px;height:22px}}
@media(prefers-reduced-motion:reduce){#julAdventure .qa-scene-image.qa-loaded,#julAdventure .qa-scene-dialogue,#julAdventure .qa-overlay.qa-cinematic,#julAdventure .qa-cinematic.qa-leaving{animation:none;opacity:1}}
@media(max-width:760px){#julAdventure .qa-tracker{left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));transform:none;min-width:0;max-width:calc(100vw - 144px);padding:8px 11px;border-radius:11px}#julAdventure .qa-tracker:active{transform:translateY(1px)}#julAdventure .qa-trackrow{gap:8px;font-size:12px}#julAdventure .qa-count{font-size:11px}#julAdventure .qa-meter{height:4px;margin-top:5px}#julAdventure .qa-bagbutton{right:max(12px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));padding:8px 11px;min-height:52px;gap:9px;max-width:calc(100vw - 168px)}#julAdventure .qa-bagbutton kbd{display:none}#julAdventure .qa-close{width:44px;height:44px}#julAdventure .qa-main{display:flex;flex-direction:column;gap:12px;padding:12px}#julAdventure .qa-detail{order:-1;padding:12px;display:grid;grid-template-columns:66px 1fr;gap:5px 12px}#julAdventure .qa-detail>.qa-icon{width:64px;height:64px;grid-row:1/4;align-self:start}#julAdventure .qa-detail h3{font-size:19px}#julAdventure .qa-detail p{font-size:12px}#julAdventure .qa-detail .qa-next,#julAdventure .qa-detail button{grid-column:1/-1}#julAdventure .qa-top{padding:14px}#julAdventure .qa-item{min-height:91px}#julAdventure .qa-item .qa-icon{width:45px;height:45px}#julAdventure .qa-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}#julAdventure .qa-small{padding:20px}#julAdventure .qa-sheet{border-radius:15px}}
@media(max-height:500px) and (min-width:560px){#julAdventure .qa-tracker{left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);padding:7px 13px;min-width:190px;max-width:calc(100vw - 260px)}#julAdventure .qa-tracker:active{transform:translate(-50%,1px)}#julAdventure .qa-trackrow{font-size:12.5px;gap:10px}#julAdventure .qa-meter{margin-top:5px}#julAdventure .qa-bagbutton{right:max(12px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));min-height:50px;padding:7px 10px;gap:8px}#julAdventure .qa-bagbutton kbd{display:none}#julAdventure .qa-top{padding:12px 18px 10px}#julAdventure .qa-top h2{font-size:20px}#julAdventure .qa-main{padding:12px 16px 14px;gap:12px}#julAdventure .qa-detail{padding:12px 14px}#julAdventure .qa-detail .qa-icon{width:74px;height:74px}#julAdventure .qa-small{padding:16px 20px}#julAdventure .qa-sheet{max-height:calc(100dvh - 16px)}}
@media(max-width:400px){#julAdventure .qa-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){#julAdventure *{animation:none!important;transition:none!important}}
`;
export function createGuideState({holdMs=280,rate=11}={}){
 let heading=null,last=0,arrived=false,leftAt=null;
 return {
  reset(){heading=null;last=0;arrived=false;leftAt=null},
  update(pose,near,now){
   if(near){arrived=true;leftAt=null}
   else if(arrived){if(leftAt==null)leftAt=now;if(now-leftAt>=holdMs){arrived=false;leftAt=null;heading=null}}
   if(arrived||!pose)return {visible:false,arrived,heading};
   const dt=last?Math.min(.1,Math.max(0,(now-last)/1000)):.016;last=now;
   if(heading==null)heading=pose.angle;
   else{const d=Math.atan2(Math.sin(pose.angle-heading),Math.cos(pose.angle-heading));if(Math.abs(d)>.012){const s=d*(1-Math.exp(-dt*rate)),m=dt*6.5;heading+=Math.max(-m,Math.min(m,s))}}
   return {visible:true,arrived,heading};
  }
 };
}
export function createAdventure({resetInput=()=>{},getPosition=()=>({x:0,z:0}),canOpen=()=>true,isNearDan=()=>false,onUseShovel=()=>{},onAfterDanRescued=()=>{},onPrepareLaunch=()=>{},onShowVictory=()=>{},storage:customStorage}={}){
 let storage=customStorage;if(!storage){try{storage=window.localStorage}catch{}}const state=createAdventureState(storage);
 const root=document.createElement('div');root.id='julAdventure';root.style.setProperty('--qa-atlas','url("'+new URL('gadgets-v2.webp',import.meta.url).href+'")');root.style.setProperty('--qa-storm','url("'+new URL('../intro-v1/assets/storm.webp',import.meta.url).href+'")');root.style.setProperty('--qa-dawn','url("'+new URL('../intro-v1/assets/dawn.webp',import.meta.url).href+'")');
 const style=document.createElement('style');style.textContent=css;root.append(style);
 const hud=document.createElement('div');hud.className='qa-hud';hud.innerHTML='<button class="qa-tracker" aria-label="Öppna ryggsäcken"><div class="qa-trackrow"><span>Rädda julen i Alfta</span><span class="qa-count"></span></div><div class="qa-meter"><i></i></div></button><button class="qa-bagbutton" aria-label="Öppna ryggsäck"><span class="qa-pack" aria-hidden="true"></span><span>Ryggsäck<small class="qa-bagcount"></small><small class="qa-guide-status" hidden></small></span><kbd>I</kbd></button><div class="qa-guide" aria-hidden="true" hidden><div class="qa-guide-rot"><div class="qa-guide-bob"></div></div></div>';root.append(hud);
 const overlay=document.createElement('div');overlay.className='qa-overlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');root.append(overlay);document.body.append(root);
 const guide=createGuideState();let modal='',inGame=false,activeMission=null,pending=null,introResolve=null,waypoint=null,selected=null,arrived=false,searching=false,heading=null,lastGuideStatus='';
 const $=s=>root.querySelector(s),q=s=>overlay.querySelector(s);const icon=(m,cls='')=>'<span aria-hidden="true" class="qa-icon '+cls+'" style="--bx:'+(m.icon%4)*100/3+'%;--by:'+Math.floor(m.icon/4)*100/3+'%"></span>';
 function guideStatus(){const status=$('.qa-guide-status'),name=waypoint==='dan'?DAN_WAYPOINT.company:waypoint?byId[waypoint].company:'',text=name?(arrived?'Framme · ':searching?'Hittar väg · ':'Till ')+name:'';status.hidden=!waypoint;if(lastGuideStatus!==text){status.textContent=text;lastGuideStatus=text}}
 function sync(){hud.hidden=inGame;$('.qa-count').textContent=state.won?'Julen räddad!':state.count+' av '+MISSION_LIST.length;$('.qa-meter i').style.width=(state.count/MISSION_LIST.length*100)+'%';$('.qa-bagcount').textContent=state.count+' / '+MISSION_LIST.length+' prylar';$('.qa-guide').hidden=true;guideStatus();}
 function show(mode,html){modal=mode;overlay.classList.toggle('qa-cinematic',mode==='intro');overlay.classList.remove('qa-leaving');overlay.hidden=false;overlay.innerHTML=html;resetInput();requestAnimationFrame(()=>{if(modal===mode){const b=q(mode==='intro'?'[data-start]':'button');b?.focus({preventScroll:true})}});}
 function close(){if(modal==='intro'&&introResolve){const resolve=introResolve;introResolve=null;resolve(false)}modal='';overlay.hidden=true;overlay.classList.remove('qa-cinematic','qa-leaving');overlay.innerHTML='';resetInput();sync()}
 function top(title,sub){return '<div class="qa-top"><div><h2>'+title+'</h2><p>'+sub+'</p></div><button class="qa-close" aria-label="Stäng">×</button></div>'}
 function showBag(id){if(inGame||!canOpen())return;if(modal!=='bag')try{window.__julSfx?.play?.('ui-bag-open')}catch{};const pos=getPosition(),near=nearestMission(state,pos.x,pos.z);selected=id&&byId[id]?id:selected&&byId[selected]?selected:near?.id||MISSION_LIST[0].id;const m=byId[selected],got=state.has(m.id);
 const nearDanNow=!state.danRescued&&isNearDan();
 const canDigHere=m.id==='ekmans'&&got&&nearDanNow;
 const cells=MISSION_LIST.map(a=>'<button class="qa-item '+(state.has(a.id)?'earned':'')+'" data-item="'+a.id+'" aria-pressed="'+(a.id===selected)+'" aria-label="'+a.company+' – '+(state.has(a.id)?a.item:'inte hämtad')+'">'+icon(a)+'<span class="qa-name">'+(state.has(a.id)?a.item:a.company)+'</span><span class="qa-company">'+(state.has(a.id)?a.company:'Inte hämtad')+'</span></button>').join('');
 const nextTitle=state.won?'Du räddade julen!'
  :state.cannonBuilt?'Julskinkekanon 3000 är klar!'
  :state.danAtHouse?(state.ready?'Återvänd till Dan':'Dan väntar vid vita huset')
  :state.danRescued?'Följ med Dan':'Slutet på julmysteriet';
 const nextText=state.won
  ?'Tack vare dig kan Alfta fira jul igen! Julskinkekanon 3000 och Dan står kvar vid vita huset medan du utforskar.'
  :state.cannonBuilt
   ?'Julskinkekanon 3000 står laddad på taket! Gå till Dan vid vita huset för det sista skottet.'
   :state.danAtHouse
    ?(state.ready?'Du har alla 16 prylar! Gå till Dan vid det vita huset mittemot Interflora och visa ryggsäcken.':'Dan väntar vid det vita huset mittemot Interflora. Samla resten av prylarna ('+state.count+' / '+MISSION_LIST.length+') och kom tillbaka!')
    :state.danRescued
     ?'Dan är räddad! Följ med honom till det vita huset mittemot Interflora.'
     :(state.ready?'Alla 16 prylar är samlade! Fortsätt att utforska Alfta – kanske hörs något i snödrivorna i nordost?'
      :'Hjälp de 16 arbetsplatserna i valfri ordning och samla deras prylar. Utforska gärna hela Alfta!');
 const danGuideBtn=(state.danAtHouse&&!state.won)
  ?(waypoint==='dan'?'<button class="qa-secondary" data-cancel-guide>Avsluta vägvisning</button>':'<button class="qa-primary" data-guide="dan">Visa vägen till Dan</button>')
  :state.won?'<button class="qa-secondary" data-show-victory>Visa segerskärm</button>':'';
 show('bag','<section class="qa-sheet">'+top('Min ryggsäck',state.count+' av '+MISSION_LIST.length+' prylar samlade')+'<div class="qa-main"><div class="qa-grid" role="group" aria-label="Utrustning">'+cells+'</div><aside class="qa-detail">'+icon(m)+'<div class="qa-label">'+m.company+' · '+(got?'Hämtad':'Inte hämtad')+'</div><h3>'+m.item+'</h3><p>'+m.use+'</p>'+(canDigHere?'<button class="qa-primary" data-use-shovel>Använd Snöskyffel · gräv fram Dan</button>':'')+(got?'':waypoint===m.id?'<button class="qa-secondary" data-cancel-guide>Avsluta vägvisning</button>':'<button class="qa-primary" data-guide="'+m.id+'">Visa vägen</button>')+(near&&near.id!==m.id?'<button class="qa-secondary" data-guide="'+near.id+'">Närmaste uppdrag: '+near.company+'</button>':'')+'<div class="qa-next"><h4>'+nextTitle+'</h4><p>'+nextText+'</p>'+danGuideBtn+'<div class="qa-meter"><i style="width:'+state.count/MISSION_LIST.length*100+'%"></i></div></div></aside></div></section>');
 q('.qa-close').onclick=()=>{try{window.__julSfx?.play?.('ui-tap')}catch{};close()};overlay.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{try{window.__julSfx?.play?.('ui-tap')}catch{};showBag(b.dataset.item)});overlay.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{try{window.__julSfx?.play?.('ui-tap')}catch{};waypoint=b.dataset.guide;if(byId[waypoint])selected=waypoint;arrived=false;searching=false;heading=null;close()});const cancelGuide=q('[data-cancel-guide]');if(cancelGuide)cancelGuide.onclick=()=>{try{window.__julSfx?.play?.('ui-tap')}catch{};waypoint=null;arrived=false;searching=false;heading=null;sync();showBag(m.id)};
 const digBtn=q('[data-use-shovel]');if(digBtn)digBtn.onclick=()=>{if(!state.canUseShovel)return;close();onUseShovel()};
 const vicBtn=q('[data-show-victory]');if(vicBtn)vicBtn.onclick=()=>{close();onShowVictory()};
 }
 function showDanTrapped(){
  if(modal||inGame||!canOpen()||state.danRescued)return;
  state.markDanHeard();
  const hasShovel=state.has('ekmans');
  const hint=hasShovel?DAN_DIALOGUES.hasShovelHint:DAN_DIALOGUES.needShovel;
  show('dan-trapped','<section class="qa-sheet qa-small qa-dan-dialog"><div class="qa-dan-badge">● Röst under snön</div><p class="qa-dan-quote">“'+DAN_DIALOGUES.trapped+'”</p><div class="qa-dan-hint">'+hint+'</div><div class="qa-actions">'+(hasShovel?'<button class="qa-primary" data-open-bag>Öppna ryggsäck</button>':'')+'<button class="qa-secondary" data-close>Okej</button></div></section>');
  q('[data-close]').onclick=close;
  const ob=q('[data-open-bag]');if(ob)ob.onclick=()=>{close();showBag('ekmans')};
 }
 function showDanRescued(step=0,afterFn=null){
  if(inGame)return;
  const lines=DAN_DIALOGUES.rescued;
  const isLast=step>=lines.length-1;
  show('dan-rescued','<section class="qa-sheet qa-small qa-dan-dialog"><div class="qa-dan-badge">● Dan</div><p class="qa-dan-quote">“'+lines[step]+'”</p><div class="qa-actions"><button class="qa-primary" data-step>'+(isLast?'Följ med Dan →':'Nästa →')+'</button></div></section>');
  q('[data-step]').onclick=()=>{if(isLast){close();(afterFn||onAfterDanRescued)()}else showDanRescued(step+1,afterFn)};
 }
 function showDanWaiting(){
  if(modal||inGame||!canOpen())return;
  const left=MISSION_LIST.length-state.count;
  show('dan-waiting','<section class="qa-sheet qa-small qa-dan-dialog"><div class="qa-dan-badge">● Dan vid vita huset</div><p class="qa-dan-quote">“Det ser lovande ut, men vi saknar fortfarande '+left+' '+(left===1?'pryl':'prylar')+' innan vi kan börja bygga!”</p><div class="qa-dan-hint">Samla alla 16 prylar i ryggsäcken ('+state.count+' / '+MISSION_LIST.length+'). Använd ”Visa vägen till Dan” i ryggsäcken när du är redo!</div><div class="qa-actions"><button class="qa-secondary" data-open-bag>Öppna ryggsäck</button><button class="qa-primary" data-close>Okej</button></div></section>');
  q('[data-close]').onclick=close;
  q('[data-open-bag]').onclick=()=>{close();showBag()};
 }
 function showDanReveal(onStartBuild,step=0){
  if(inGame)return;
  if(step===0&&modal)return;
  const isLast=step>=DAN_REVEAL_LINES.length-1;
  const handover=step===0?'<div class="qa-handover" aria-label="Överlämnar alla 16 prylar">'+MISSION_LIST.map((m,i)=>'<span style="animation-delay:'+(i*40)+'ms">'+icon(m)+'</span>').join('')+'</div>':'';
  show('dan-reveal','<section class="qa-sheet qa-small qa-dan-dialog"><div class="qa-dan-badge">● Dan</div><p class="qa-dan-quote">“'+DAN_REVEAL_LINES[step]+'”</p>'+handover+'<div class="qa-actions"><button class="qa-primary" data-step>'+(isLast?'Bygg på taket! →':'Nästa →')+'</button></div></section>');
  q('[data-step]').onclick=()=>{if(isLast){close();if(waypoint==='dan'){waypoint=null;arrived=false;searching=false;heading=null;guide.reset()}sync();onStartBuild?.()}else showDanReveal(onStartBuild,step+1)};
 }
 function showCannonReady(){
  if(inGame||modal)return;
  if(state.won){
   show('dan-won','<section class="qa-sheet qa-small qa-dan-dialog"><div class="qa-dan-badge">● Dan</div><p class="qa-dan-quote">“Det där gick ju som smort! Fast nästa år får vi nog köpa två julskinkor...”</p><div class="qa-actions"><button class="qa-secondary" data-show-vic>Segerskärm</button><button class="qa-primary" data-close>God jul!</button></div></section>');
   q('[data-close]').onclick=close;
   q('[data-show-vic]').onclick=()=>{close();onShowVictory()};
   return;
  }
  show('cannon-ready','<section class="qa-sheet qa-small qa-dan-dialog"><div class="qa-dan-badge">● Julskinkekanon 3000</div><h2>Redo på taket!</h2><p class="qa-dan-quote">“Nu gäller det! Vi har bara en julskinka!”</p><div class="qa-actions"><button class="qa-primary" data-launch>Förbered sista skottet! →</button></div></section>');
  q('[data-launch]').onclick=()=>{close();onPrepareLaunch()};
 }
 function completeDanRescue(){
  const changed=state.rescueDan();
  sync();
  if(changed)showDanRescued(0,onAfterDanRescued);
  return changed;
 }
 function intro(id){if(modal||inGame||!canOpen()||!byId[id])return Promise.resolve(false);const m=byId[id],got=state.has(id),scene=SCENES[id],art=new URL(scene.asset,import.meta.url).href;
 const speech=got?'Vad roligt att du är tillbaka! Du har redan fått vår pryl, men du får gärna hjälpa oss igen.':m.intro;
 const isMobIntro=window.matchMedia?.('(pointer:coarse),(any-pointer:coarse)')?.matches||(navigator.maxTouchPoints>0&&Math.min(window.innerWidth,window.innerHeight)<=920);
 const ctrlText=isMobIntro?m.controlsMobile:m.controlsDesktop;
 show('intro','<section class="qa-scene" style="--qa-sceneart:url(&quot;'+art+'&quot;)"><div class="qa-scene-frame"><img class="qa-scene-image" alt="" src="'+art+'" decoding="async" fetchpriority="high"><div class="qa-scene-header"><div class="qa-scene-company">'+m.company+'</div><button data-cancel aria-label="Tillbaka till kartan">Tillbaka</button></div></div><div class="qa-scene-dialogue"><div><div class="qa-scene-speaker">'+scene.speaker+'</div><p class="qa-scene-speech">'+speech+'</p>'+(ctrlText?'<div class="qa-scene-controls">'+ctrlText+'</div>':'')+'<div class="qa-scene-gift">'+icon(m)+'<span>'+(got?'Redan samlad: ':'Belöning: ')+m.item+'</span></div></div><div class="qa-scene-actions"><button class="qa-primary" data-start>'+(got?'Spela igen':'Hjälp till →')+'</button></div></div></section>');
 const img=q('.qa-scene-image'),reveal=()=>img.classList.add('qa-loaded');if(img.complete&&img.naturalWidth)reveal();else img.addEventListener('load',reveal,{once:true});
 return new Promise(resolve=>{introResolve=resolve;q('[data-cancel]').onclick=close;q('[data-start]').onclick=()=>{const btn=q('[data-start]');if(btn.disabled)return;btn.disabled=true;overlay.classList.add('qa-leaving');const delay=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:240;setTimeout(()=>{if(modal!=='intro'||introResolve!==resolve)return;introResolve=null;activeMission=id;inGame=true;if(waypoint===id){waypoint=null;arrived=false;searching=false;heading=null;guide.reset()}close();sync();resolve(true)},delay)};});
 }
 function reward(id){const m=byId[id];try{window.__julSfx?.play?.('ui-reward')}catch{};show('reward','<section class="qa-sheet qa-small qa-reward"><div class="qa-label">Tack för hjälpen, hälsar '+m.company+'</div>'+icon(m)+'<h2>Du fick '+m.item.toLowerCase()+'!</h2><p>'+m.use+'</p><div class="qa-count">'+state.count+' av '+MISSION_LIST.length+' prylar i ryggsäcken</div><div class="qa-meter"><i style="width:'+(state.count/MISSION_LIST.length*100)+'%"></i></div>'+(state.ready&&state.danAtHouse&&!state.cannonBuilt?'<p style="margin-top:15px;color:#ffe0a2">Du har alla 16 prylar! Gå tillbaka till Dan vid det vita huset mittemot Interflora!</p>':state.ready&&!state.danRescued?'<p style="margin-top:15px;color:#ffe0a2">Du har samlat alla 16 prylar! Fortsätt gärna att utforska nordost om staden.</p>':'')+'<div class="qa-actions"><button class="qa-secondary" data-pack>Öppna ryggsäcken</button><button class="qa-primary" data-continue>Fortsätt</button></div></section>');q('[data-continue]').onclick=close;q('[data-pack]').onclick=()=>showBag(id);}
 function collect(id){if(id!==activeMission||!inGame||!state.earn(id))return false;pending=id;if(waypoint===id){waypoint=null;arrived=false;heading=null}sync();return true}
 const onComplete=e=>collect(e.detail?.id);window.addEventListener('juljakten:mission-complete',onComplete);
 function returnToMap(){inGame=false;activeMission=null;resetInput();const item=pending;pending=null;sync();try{window.__julSfx?.setAmbience?.(true)}catch{};if(item)reward(item)}
 function abort(){activeMission=null;inGame=false;pending=null;close();sync()}
 $('.qa-bagbutton').onclick=()=>showBag(waypoint&&byId[waypoint]?waypoint:null);$('.qa-tracker').onclick=()=>showBag(waypoint&&byId[waypoint]?waypoint:null);
 window.addEventListener('keydown',e=>{if(inGame)return;if(document.body?.dataset?.diplomaOpen==='1'||/^(INPUT|TEXTAREA|SELECT)$/i.test(e.target?.tagName||''))return;const k=e.key.toLowerCase();if(k==='i'||k==='b'){if(e.repeat)return;e.preventDefault();e.stopImmediatePropagation();if(modal==='bag')close();else if(!modal)showBag();return}if(k==='escape'&&modal){e.preventDefault();e.stopImmediatePropagation();close();return}if(modal&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e','shift'].includes(k)){e.preventDefault();e.stopImmediatePropagation()}},true);
 let lockedLoc=null,lockedFor=null;
 function target(){if(!waypoint)return null;if(waypoint==='dan')return {id:DAN_WAYPOINT.key,x:DAN_WAYPOINT.x,z:DAN_WAYPOINT.z,locations:DAN_WAYPOINT.locations};const m=byId[waypoint],pos=getPosition(),dist=l=>Math.hypot(l[0]-pos.x,l[1]-pos.z);const best=m.locations.reduce((x,y)=>dist(y)<dist(x)?y:x);if(lockedFor!==waypoint||!m.locations.includes(lockedLoc))lockedLoc=null;lockedFor=waypoint;if(!lockedLoc||dist(best)+150<dist(lockedLoc))lockedLoc=best;return {id:waypoint,x:lockedLoc[0],z:lockedLoc[1],locations:m.locations}}
 function nav(pose,near=false){const node=$('.qa-guide');if(!waypoint||inGame||modal){node.hidden=true;return}
  if(heading==null)guide.reset();
  const planning=!!pose?.calculating,g=guide.update(pose,near,performance.now());
  if(arrived!==g.arrived||searching!==planning){arrived=g.arrived;searching=planning;guideStatus()}node.classList.toggle('qa-guide-searching',planning);
  if(!g.visible){node.hidden=true;return}
  heading=g.heading;node.hidden=false;node.style.transform='translate3d('+pose.x.toFixed(1)+'px,'+pose.y.toFixed(1)+'px,0)';$('.qa-guide-rot').style.transform='rotate('+heading+'rad)';
 }
 function setWaypoint(id){if(id===null){waypoint=null;arrived=false;searching=false;heading=null;guide.reset();sync();return true}if(id!=='dan'&&(!byId[id]||state.has(id)))return false;waypoint=id;if(byId[id])selected=id;arrived=false;searching=false;heading=null;guide.reset();sync();return true}
 sync();return {state,intro,returnToMap,abort,collect,target,nav,sync,setWaypoint,openBag:showBag,showDanTrapped,showDanRescued,showDanWaiting,showDanReveal,showCannonReady,completeDanRescue,get locked(){return !!modal||inGame},get won(){return state.won},get hasWaypoint(){return !!waypoint},get heading(){return heading}};
}
