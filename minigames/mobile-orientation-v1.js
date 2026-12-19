// Mobile landscape control: use native fullscreen/orientation when available;
// for the two canvas games, a rotated local surface is the fallback.
export function gamePoint(root,element,clientX,clientY){
 const r=element.getBoundingClientRect();
 return root?.classList.contains('jul-wide-forced')
  ?{x:(clientY-r.top)/Math.max(1,r.height),y:(r.right-clientX)/Math.max(1,r.width)}
  :{x:(clientX-r.left)/Math.max(1,r.width),y:(clientY-r.top)/Math.max(1,r.height)};
}
export function attachOrientation(button,{root=null,onChange=()=>{},notice=null}={}){
 const q=window.matchMedia('(orientation: landscape)'),touch=window.matchMedia('(any-pointer:coarse), (max-width:760px)');
 let forced=false,busy=false,closed=false,ownsLock=false,ownsFullscreen=false,wide=null,lastForced=null,pendingNotice=null;
 function tell(message){if(notice){notice.textContent=message;notice.hidden=!message}}
 function sync(){
  if(closed)return;
  if(q.matches&&forced){forced=false;root?.classList.remove('jul-wide-forced')}
  const next=forced||q.matches;
  root?.classList.toggle('jul-wide',next&&touch.matches);
  button.textContent=next?'▯ Stående':'▭ Liggande';
  button.setAttribute('aria-label',next?'Byt till stående skärm':'Byt till liggande skärm');
  button.setAttribute('aria-pressed',String(next));button.hidden=!touch.matches;
  if(wide!==next||lastForced!==forced){wide=next;lastForced=forced;onChange()}
  if(pendingNotice!==null&&q.matches===pendingNotice){pendingNotice=null;tell('')}
 }
 async function toggle(){
  if(busy||closed)return;busy=true;
  const toWide=!(forced||q.matches);pendingNotice=null;tell('');
  try{
   if(!toWide&&forced){forced=false;root?.classList.remove('jul-wide-forced');tell('');return}
   if(toWide&&!document.fullscreenElement&&document.documentElement.requestFullscreen){
    try{await document.documentElement.requestFullscreen({navigationUI:'hide'});ownsFullscreen=true}catch{}
   }
   if(closed){if(ownsFullscreen&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});return}
   try{
    if(!screen.orientation?.lock)throw Error('Orientation lock unavailable');
    await screen.orientation.lock(toWide?'landscape':'portrait');
    ownsLock=true; if(closed){screen.orientation.unlock?.();return}
    tell('');
   }catch{
    if(toWide&&root&&!q.matches){forced=true;root.classList.add('jul-wide-forced');tell('');}
    else {try{screen.orientation?.unlock?.()}catch{};ownsLock=false;pendingNotice=toWide;tell(toWide?'Vrid mobilen åt sidan. Aktivera automatisk rotation om det behövs.':'Vrid mobilen tillbaka till stående läge.')}
   }
  }finally{busy=false;sync()}
 }
 function resize(){sync()}
 function fullscreenChange(){if(!document.fullscreenElement)ownsFullscreen=false;sync()}
 button.addEventListener('click',toggle);window.addEventListener('resize',resize);q.addEventListener?.('change',resize);document.addEventListener('fullscreenchange',fullscreenChange);sync();
 return {dispose(){closed=true;button.removeEventListener('click',toggle);window.removeEventListener('resize',resize);q.removeEventListener?.('change',resize);document.removeEventListener('fullscreenchange',fullscreenChange);if(ownsLock)try{screen.orientation?.unlock?.()}catch{};if(ownsFullscreen&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});root?.classList.remove('jul-wide','jul-wide-forced')},sync};
}
