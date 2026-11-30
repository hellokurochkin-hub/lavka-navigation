import {setupPrototypeKeyboard} from '../prototype/prototype-keyboard.js';
export function setupMobilePreview() {
  const screen=document.querySelector('.viewport');
  setupPrototypeKeyboard(screen);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const phone=matchMedia('(pointer: coarse) and (max-width: 600px)');
  const forcedPhone=new URLSearchParams(location.search).get('preview')==='phone';
  const syncViewport=()=>{
    const isPhone=phone.matches||forcedPhone;
    document.documentElement.classList.toggle('phone-preview',isPhone);
    document.documentElement.dataset.previewMode=isPhone?'phone':'framed';
    document.documentElement.style.setProperty('--app-viewport-height',(visualViewport?.height||innerHeight)+'px');
    document.documentElement.classList.toggle('keyboard-open',isPhone&&innerHeight-(visualViewport?.height||innerHeight)>120);
    if(isPhone)document.documentElement.style.setProperty('--device-scale','1');
  };
  syncViewport();phone.addEventListener('change',syncViewport);
  addEventListener('resize',syncViewport,{passive:true});
  visualViewport?.addEventListener('resize',syncViewport,{passive:true});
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
  const glide=(scroller,velocity)=>{
    if(reduced.matches||Math.abs(velocity)<.03)return;
    let previous=performance.now();
    const tick=now=>{
      const elapsed=Math.min(32,now-previous);previous=now;
      const before=scroller.scrollTop;
      scroller.scrollTop-=velocity*elapsed;
      velocity*=Math.exp(-elapsed/180);
      if(Math.abs(velocity)>.03&&Math.abs(scroller.scrollTop-before)>.1)momentum=requestAnimationFrame(tick);
      else momentum=0;
    };
    momentum=requestAnimationFrame(tick);
  };
  screen.addEventListener('pointerdown',event=>{
    stopMomentum();suppressClick=false;
    if(event.pointerType!=='mouse'||event.button!==0||!event.isPrimary)return;
    if(event.target.closest('input,textarea,[contenteditable="true"],.sheet-grab'))return;
    const scroller=event.target.closest('[data-native-scroll]');
    if(!scroller||scroller.scrollHeight<=scroller.clientHeight)return;
    const scale=screen.getBoundingClientRect().width/screen.offsetWidth;
    drag={scroller,id:event.pointerId,start:event.clientY,last:event.clientY,time:event.timeStamp,velocity:0,scale,moved:false};
  },{passive:true});
  screen.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(!drag.moved&&Math.abs(event.clientY-drag.start)<6)return;
    if(!drag.moved){drag.moved=true;drag.scroller.setPointerCapture(event.pointerId);clearPressed();}
    event.preventDefault();
    const delta=(event.clientY-drag.last)/drag.scale;
    drag.scroller.scrollTop-=delta;
    drag.velocity=.3*drag.velocity+.7*delta/Math.max(1,event.timeStamp-drag.time);
    drag.last=event.clientY;drag.time=event.timeStamp;
  },{passive:false});
  const finishDrag=(event,cancelled=false)=>{
    if(!drag||drag.id!==event.pointerId)return;
    const current=drag;drag=null;suppressClick=current.moved;
    if(current.scroller.hasPointerCapture(event.pointerId))current.scroller.releasePointerCapture(event.pointerId);
    if(current.moved&&!cancelled&&event.timeStamp-current.time<80)glide(current.scroller,current.velocity);
  };
  addEventListener('pointerup',event=>finishDrag(event),{passive:true});
  addEventListener('pointercancel',event=>finishDrag(event,true),{passive:true});
  screen.addEventListener('click',event=>{
    if(suppressClick){event.preventDefault();event.stopImmediatePropagation();suppressClick=false;}
  },true);
  screen.addEventListener('wheel',stopMomentum,{passive:true});
  addEventListener('blur',()=>{stopMomentum();drag=null;});
}
