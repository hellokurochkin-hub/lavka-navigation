import {isPhonePresentation} from './phone-detection.js';
import {phoneViewport} from './phone-viewport.js';
export function setupMobilePreview() {
  const screen=document.querySelector('.viewport');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const phone=matchMedia('(pointer: coarse)');
  const forcedPhone=new URLSearchParams(location.search).get('preview')==='phone';
  const syncViewport=()=>{
    const isPhone=isPhonePresentation({forced:forcedPhone,userAgent:navigator.userAgent,mobile:navigator.userAgentData?.mobile,coarse:phone.matches,width:window.screen.width,height:window.screen.height});
    document.documentElement.classList.toggle('phone-preview',isPhone);
    document.documentElement.dataset.previewMode=isPhone?'phone':'framed';
    const viewport=window.visualViewport;
    const editing=!!document.activeElement?.matches('input:not([type=button]):not([type=checkbox]):not([type=radio]),textarea,[contenteditable="true"]');
    const geometry=phoneViewport({layoutHeight:innerHeight,visualHeight:viewport?.height,offsetTop:viewport?.offsetTop,scale:viewport?.scale,editing});
    if(geometry){
      document.documentElement.style.setProperty('--app-viewport-height',geometry.height+'px');
      document.documentElement.style.setProperty('--app-viewport-top',isPhone?geometry.top+'px':'0px');
      document.documentElement.classList.toggle('keyboard-open',isPhone&&geometry.keyboard);
    }
    if(isPhone)document.documentElement.style.setProperty('--device-scale','1');
  };
  syncViewport();phone.addEventListener('change',syncViewport);
  addEventListener('resize',syncViewport,{passive:true});
  window.visualViewport?.addEventListener('resize',syncViewport,{passive:true});
  window.visualViewport?.addEventListener('scroll',syncViewport,{passive:true});
  document.addEventListener('focusin',syncViewport);
  document.addEventListener('focusout',()=>requestAnimationFrame(syncViewport));
  let pressed, feedback;
  const clearPressed=()=>{pressed?.classList.remove('is-pressed');pressed=null;};
  const clearFeedback=()=>{feedback?.remove();feedback=null;};
  screen.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return;
    clearPressed();pressed=event.target.closest('button:not(:disabled)');
    pressed?.classList.add('is-pressed');
    if(event.pointerType!=='mouse'||reduced.matches||event.target.closest('input,textarea,[contenteditable="true"]'))return;
    clearFeedback();feedback=document.createElement('span');
    feedback.className='tap-feedback';feedback.setAttribute('aria-hidden','true');
    feedback.style.left=event.clientX+'px';feedback.style.top=event.clientY+'px';
    document.body.append(feedback);
  },{passive:true});
  addEventListener('pointermove',event=>{
    if(!feedback)return;
    feedback.style.left=event.clientX+'px';feedback.style.top=event.clientY+'px';
  },{passive:true});
  addEventListener('pointerup',()=>{
    clearPressed();
    const ripple=feedback;feedback=null;
    if(!ripple)return;
    if(reduced.matches){ripple.remove();return;}
    ripple.animate([{opacity:1,transform:'scale(.85)'},{opacity:0,transform:'scale(1.65)'}],{duration:360,easing:'cubic-bezier(.2,0,.2,1)'}).finished.finally(()=>ripple.remove());
  },{passive:true});
  addEventListener('pointercancel',()=>{clearPressed();clearFeedback();},{passive:true});
  addEventListener('blur',()=>{clearPressed();clearFeedback();});
  screen.addEventListener('dragstart',event=>{if(event.target.closest('img'))event.preventDefault();});

  // Touch keeps native scrolling. A mouse can drag the same scroll surface.
  let drag=null, suppressClick=false, momentum=0;
  const stopMomentum=()=>{cancelAnimationFrame(momentum);momentum=0;};
  const glide=(scroller,velocity,property)=>{
    if(reduced.matches||Math.abs(velocity)<.03)return;
    let previous=performance.now();
    const tick=now=>{
      const elapsed=Math.min(32,now-previous);previous=now;
      const before=scroller[property];
      scroller[property]-=velocity*elapsed;
      velocity*=Math.exp(-elapsed/180);
      if(Math.abs(velocity)>.03&&Math.abs(scroller[property]-before)>.1)momentum=requestAnimationFrame(tick);
      else momentum=0;
    };
    momentum=requestAnimationFrame(tick);
  };
  screen.addEventListener('pointerdown',event=>{
    stopMomentum();suppressClick=false;
    if(event.pointerType!=='mouse'||event.button!==0||!event.isPrimary)return;
    if(event.target.closest('input,textarea,[contenteditable="true"],.sheet-grab'))return;
    const scroller=event.target.closest('[data-native-scroll]');
    if(!scroller)return;
    const horizontal=scroller.dataset.scrollAxis==='x';
    if(horizontal?scroller.scrollWidth<=scroller.clientWidth:scroller.scrollHeight<=scroller.clientHeight)return;
    const scale=screen.getBoundingClientRect().width/screen.offsetWidth;
    const coordinate=horizontal?'clientX':'clientY',cross=horizontal?'clientY':'clientX';
    drag={scroller,id:event.pointerId,coordinate,cross,crossStart:event[cross],property:horizontal?'scrollLeft':'scrollTop',start:event[coordinate],last:event[coordinate],time:event.timeStamp,velocity:0,scale,moved:false};
  },{passive:true});
  screen.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(!drag.moved){
      const distance=Math.abs(event[drag.coordinate]-drag.start);
      if(Math.abs(event[drag.cross]-drag.crossStart)>Math.max(6,distance)){drag=null;return;}
      if(distance<6)return;
    }
    if(!drag.moved){drag.moved=true;drag.scroller.setPointerCapture(event.pointerId);clearPressed();}
    event.preventDefault();
    const delta=(event[drag.coordinate]-drag.last)/drag.scale;
    drag.scroller[drag.property]-=delta;
    drag.velocity=.3*drag.velocity+.7*delta/Math.max(1,event.timeStamp-drag.time);
    drag.last=event[drag.coordinate];drag.time=event.timeStamp;
  },{passive:false});
  const finishDrag=(event,cancelled=false)=>{
    if(!drag||drag.id!==event.pointerId)return;
    const current=drag;drag=null;suppressClick=current.moved;
    if(current.scroller.hasPointerCapture(event.pointerId))current.scroller.releasePointerCapture(event.pointerId);
    if(current.moved&&!cancelled&&event.timeStamp-current.time<80)glide(current.scroller,current.velocity,current.property);
  };
  addEventListener('pointerup',event=>finishDrag(event),{passive:true});
  addEventListener('pointercancel',event=>finishDrag(event,true),{passive:true});
  screen.addEventListener('click',event=>{
    if(suppressClick){event.preventDefault();event.stopImmediatePropagation();suppressClick=false;}
  },true);
  screen.addEventListener('wheel',stopMomentum,{passive:true});
  addEventListener('blur',()=>{stopMomentum();drag=null;});
}
