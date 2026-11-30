import {animateFrom,animateTo,cancelMotion} from './product-motion.js';

// The same sheet geometry, backdrop and motion as product-sheet; the store DOM
// stays alive underneath so closing a campaign restores the exact feed position.
export function createPromotionSheet({phone,onDismiss}) {
 let overlay,shell,backdrop,page,source,anchor,focus,drag,closing=false;
 const scale=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--device-scale'))||1;
 function clear({inert=false}={}) {
  if(!overlay)return;
  cancelMotion(shell);cancelMotion(backdrop);
  anchor.replaceWith(page);delete page.dataset.adModal;page.inert=inert;
  source.hidden=true;source.inert=true;
  overlay.remove();overlay=shell=backdrop=page=source=anchor=drag=null;closing=false;
 }
 async function hide({immediate=false}={}) {
  if(!overlay||closing)return;
  closing=true;const previousFocus=focus,previousInert=page.inert;page.inert=true;
  if(!immediate)await Promise.all([
   animateTo(shell,{transform:'translateY(100%)'},420,'cubic-bezier(.4,0,.7,.2)'),
   animateTo(backdrop,{opacity:'0'},420,'ease-in-out')
  ]);
  clear({inert:previousInert});return previousFocus;
 }
 function mount(next,under,{opener=document.activeElement}={}) {
  if(page===next)return;
  clear();page=next;source=under;focus=opener;
  anchor=document.createComment('promoted store');page.before(anchor);
  overlay=document.createElement('div');overlay.className='promotion-overlay';
  overlay.innerHTML='<div class="km-backdrop"></div><section class="km-sheet promotion-sheet" role="dialog" aria-modal="true" aria-label="Рекламное предложение"><div class="promotion-drag" data-promotion-drag aria-hidden="true"></div></section>';
  shell=overlay.querySelector('.km-sheet');backdrop=overlay.querySelector('.km-backdrop');
  page.dataset.adModal='true';shell.append(page);phone.append(overlay);
  source.hidden=false;source.inert=true;
  backdrop.addEventListener('click',()=>onDismiss());
  overlay.addEventListener('keydown',event=>{
   if(event.key!=='Tab'||page.inert)return;
   const items=[...page.querySelectorAll('button:not(:disabled),input,a,[tabindex="0"]')].filter(n=>!n.closest('[hidden],[inert]')&&n.getClientRects().length);
   if(!items.length)return;
   if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1).focus();}
   else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0].focus();}
  });
  overlay.addEventListener('pointerdown',event=>{
   if(closing||page.inert||event.button!==0||!event.isPrimary||event.target.closest('button,input,a'))return;
   const handle=event.target.closest('[data-promotion-drag]'),scroll=event.target.closest('.fb-scroll');
   if(!handle&&(!scroll||scroll.scrollTop>0||event.pointerType==='touch'))return;
   drag={id:event.pointerId,y:event.clientY,x:event.clientX,moving:false};
  });
  overlay.addEventListener('pointermove',event=>{
   if(!drag||event.pointerId!==drag.id)return;
   const dy=(event.clientY-drag.y)/scale(),dx=Math.abs(event.clientX-drag.x)/scale();
   if(!drag.moving){if(dy<0||dx>Math.max(8,dy)){drag=null;return;}if(dy<6)return;drag.moving=true;cancelMotion(shell);cancelMotion(backdrop);shell.setPointerCapture(event.pointerId);}
   event.preventDefault();event.stopPropagation();
   const offset=Math.max(0,dy*.72);shell.style.transform=`translateY(${offset}px)`;backdrop.style.opacity=String(Math.max(.15,1-offset/shell.clientHeight));
  },{passive:false});
  function end(event,cancelled=false){
   if(!drag||event.pointerId!==drag.id)return;
   const previous=drag;drag=null;if(!previous.moving)return;
   event.preventDefault();if(shell.hasPointerCapture(event.pointerId))shell.releasePointerCapture(event.pointerId);
   if(!cancelled&&(event.clientY-previous.y)/scale()>Math.max(170,shell.clientHeight*.24))onDismiss();
   else{void animateTo(shell,{transform:'translateY(0)'},460,'cubic-bezier(.22,1,.36,1)');void animateTo(backdrop,{opacity:'1'},460,'cubic-bezier(.22,1,.36,1)');}
  }
  overlay.addEventListener('pointerup',end);overlay.addEventListener('pointercancel',event=>end(event,true));
 }
 async function reveal(){
  if(!overlay)return;const opened=shell;page.inert=true;
  await Promise.all([animateFrom(shell,{transform:'translateY(100%)'},{transform:'translateY(0)'},560,'cubic-bezier(.22,1,.36,1)'),animateFrom(backdrop,{opacity:'0'},{opacity:'1'},560,'ease-out')]);
  if(shell===opened){shell.style.transform='none';page.inert=false;page.querySelector(page.dataset.header==='full'?'.fb-toolbar>[data-fb-header-action]':'.fb-kirill-share')?.focus({preventScroll:true});}
 }
 return {mount,reveal,hide,clear,get active(){return !!overlay;},get source(){return source;}};
}
