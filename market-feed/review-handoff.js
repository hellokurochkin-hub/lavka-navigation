import {clamp,handoffProgress,handoffDistance,canHandoff,HANDOFF_PEEK} from './review-handoff-model.js';

export function createReviewHandoff({viewer,feed,getState,getNext,getPreview,commit,previous,onCancel=()=>{}}){
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const portal=document.createElement('div');
 portal.className='review-handoff';portal.hidden=true;
 portal.innerHTML='<div class="handoff-preview" inert aria-hidden="true"></div><div class="handoff-shade"></div><div class="handoff-cue" aria-hidden="true"><svg class="handoff-arrow" width="32" height="12" viewBox="0 0 32 12" fill="none"><path d="M3 9L16 5L29 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="handoff-label">Лента всех обзоров</span></div><button type="button" class="sr-only handoff-keyboard">Перейти в общую ленту обзоров</button><span class="sr-only handoff-status" role="status" aria-live="polite"></span>';
 viewer.append(portal);
 viewer.style.setProperty('--handoff-peek',HANDOFF_PEEK+'px');
 let drag=null,frame=0,lift=0,progress=0,available=false,busy=false,suppress=false,lastArrival=0,wheelDistance=0,wheelTimer,lastWheel=0,wheelBoundaryReady=false;
 const cue=portal.querySelector('.handoff-cue'),preview=portal.querySelector('.handoff-preview');
 let previewId=null,visibilityTimer=0;
 const keyboard=portal.querySelector('.handoff-keyboard');
 const height=()=>viewer.clientHeight;
 const state=(phase)=>{viewer.dataset.handoffState=phase;};
 function setPreviewVisible(visible){
  portal.classList.toggle('is-leaving',!visible);portal.inert=!visible;
  if(visible){clearTimeout(visibilityTimer);visibilityTimer=0;portal.hidden=false;}
  else if(preference.matches){portal.hidden=true;}
  else if(!portal.hidden&&!visibilityTimer){visibilityTimer=setTimeout(()=>{portal.hidden=true;visibilityTimer=0;},140);}
 }
 function syncPreviewPosition(){
  if(busy)return;
  const last=feed.querySelector('.review-slide:last-of-type');
  setPreviewVisible(available&&!!last&&feed.scrollTop>=last.offsetTop-1);
 }
 feed.addEventListener('scroll',syncPreviewPosition,{passive:true});
 function paint(nextLift,nextProgress=progress){
  lift=nextLift;progress=nextProgress;
  portal.style.setProperty('--handoff-lift',lift+'px');
  portal.style.setProperty('--handoff-progress',progress);
  portal.style.setProperty('--handoff-blur',(6*(1-clamp(progress)))+'px');
  const p=clamp(lift/(height()-HANDOFF_PEEK));
  portal.style.setProperty('--handoff-open',clamp((p-.12)/.7));
  portal.style.setProperty('--handoff-media-offset',(-150*(1-clamp(p/.75)))+'px');
  feed.style.transform=lift?'translateY('+(-lift)+'px) scale('+(1-.045*p)+')':'';
  feed.style.transformOrigin='center top';
  viewer.style.setProperty('--handoff-chrome-opacity',1-clamp((p-.12)*1.7));
  viewer.dataset.handoffProgress=progress.toFixed(3);
  cue.classList.toggle('is-armed',progress>=1);
 }
 function animate(to,duration,done){
  cancelAnimationFrame(frame);const from=lift,fromProgress=progress,start=performance.now();
  if(preference.matches){paint(to,to?1:0);done?.();return;}
  function tick(now){const t=clamp((now-start)/duration),e=1-Math.pow(1-t,4);paint(from+(to-from)*e,fromProgress+((to?1:0)-fromProgress)*e);if(t<1)frame=requestAnimationFrame(tick);else{frame=0;done?.();}}
  frame=requestAnimationFrame(tick);
 }
 function cancel(){drag=null;viewer.removeAttribute('data-handoff-dragging');wheelDistance=0;state('returning');animate(0,680,()=>{state('idle');onCancel();});}
 async function complete(){
  if(busy||!available)return;busy=true;state('committing');keyboard.inert=true;
  animate(height()-HANDOFF_PEEK,900,async()=>{
   await commit();paint(0,0);busy=false;keyboard.inert=false;portal.hidden=true;state('complete');sync();
  });
 }
 function sync(){
  if(busy||drag)return;
  const next=canHandoff(getState());
  if(next&&!available){lastArrival=lastWheel=performance.now();wheelDistance=0;wheelBoundaryReady=false;}
  available=next;syncPreviewPosition();
  feed.classList.toggle('handoff-boundary',available);
  viewer.toggleAttribute('data-handoff-available',available);
  if(available){
   const next=getNext();
   if(next?.id!==previewId){
    previewId=next.id;preview.innerHTML=getPreview();
    const video=preview.querySelector('video');
    if(video){const image=document.createElement('img');image.className='review-photo';image.src=next.poster;image.alt='';image.draggable=false;video.replaceWith(image);}
   }
   state('idle');
  }
  else{cancelAnimationFrame(frame);clearTimeout(wheelTimer);paint(0,0);}
 }
 function begin(event){
  if(!available||busy||event.button!==0||!event.isPrimary||event.target.closest('.viewer-nav,.review-tabs,.review-actions,.review-author,.review-caption,.playback-controls,.review-footer'))return;
  cancelAnimationFrame(frame);clearTimeout(wheelTimer);
  drag={id:event.pointerId,y:event.clientY,x:event.clientX,scale:viewer.getBoundingClientRect().height/height(),moving:false,initial:handoffDistance(lift,height()),top:feed.scrollTop,back:false,index:getState().index};
  viewer.setAttribute('data-handoff-dragging','');
  // Own boundary gestures so the normal drag-to-scroll does not also move this page.
  event.stopPropagation();
 }
 function move(event){
  if(!drag||event.pointerId!==drag.id)return;
  const dy=(drag.y-event.clientY)/drag.scale,dx=Math.abs((event.clientX-drag.x)/drag.scale);
  if(!drag.moving&&Math.max(Math.abs(dy),dx)<6)return;
  if(!drag.moving&&dx>Math.abs(dy)){drag=null;viewer.removeAttribute('data-handoff-dragging');return;}
  if(dy<0&&!drag.moving&&drag.initial===0)drag.back=true;
  if(!drag.moving){drag.moving=true;suppress=true;viewer.setPointerCapture(event.pointerId);}
  event.preventDefault();event.stopPropagation();
  if(drag.back){setPreviewVisible(false);feed.scrollTop=drag.top+Math.min(0,dy);return;}
  const p=handoffProgress(drag.initial+dy,height());paint(p.lift,p.progress);state(p.armed?'armed':'pulling');
  portal.querySelector('.handoff-status').textContent=p.armed?'Отпустите, чтобы открыть общую ленту':'';
 }
 function finish(event,cancelled=false){
  if(!drag||event.pointerId!==drag.id)return;
  const d=drag;drag=null;viewer.removeAttribute('data-handoff-dragging');if(viewer.hasPointerCapture(event.pointerId))viewer.releasePointerCapture(event.pointerId);
  if(!d.moving)return;
  event.preventDefault();event.stopPropagation();
  const distance=d.initial+(d.y-event.clientY)/d.scale;
  if(d.back){if(distance<-60)previous?.(d.index);else feed.scrollTop=d.top;suppress=true;setTimeout(()=>{suppress=false;},0);sync();return;}
  if(!cancelled&&handoffProgress(distance,height()).armed)void complete();else cancel();
  setTimeout(()=>{suppress=false;},0);
 }
 viewer.addEventListener('pointerdown',begin,{capture:true});
 viewer.addEventListener('pointermove',move,{capture:true,passive:false});
 viewer.addEventListener('pointerup',e=>finish(e),{capture:true});
 viewer.addEventListener('pointercancel',e=>finish(e,true),{capture:true});
 viewer.addEventListener('click',event=>{if(suppress||event.target.closest('.handoff-cue')){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
 keyboard.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();void complete();}});
 viewer.addEventListener('wheel',event=>{
  if(!available||busy||event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  const now=performance.now();
  if(event.deltaY<0&&lift===0){setPreviewVisible(false);return;}
  event.preventDefault();event.stopPropagation();
  // Inertia from the previous review cannot silently cross the store boundary.
  if(!wheelBoundaryReady){if(now-lastArrival<450||now-lastWheel<220){lastWheel=now;return;}wheelBoundaryReady=true;}
  if(now-lastWheel>220)wheelDistance=0;lastWheel=now;
  const units=event.deltaMode===1?16:event.deltaMode===2?height():1;
  wheelDistance=Math.max(0,wheelDistance+event.deltaY*units*.65);
  const p=handoffProgress(wheelDistance,height());cancelAnimationFrame(frame);paint(p.lift,p.progress);state(p.armed?'armed':'pulling');
  clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{if(p.armed)void complete();else cancel();},180);
 },{capture:true,passive:false});
 addEventListener('blur',()=>{if(drag)cancel();});
 return {sync,cancel,get busy(){return busy;},reset(){cancelAnimationFrame(frame);clearTimeout(wheelTimer);drag=null;viewer.removeAttribute('data-handoff-dragging');busy=false;paint(0,0);sync();}};
}
