import './vendor/lottie-light-5.13.0.js';
const lottie=window.lottie;
import {MOTION,reducedMotion} from './motion.js?v=43';
import {fillData,exitData} from './lottie-data.js?v=44';

// Portable, linear Lottie assets. A finite clock supplies the UI easing and
// retargets from the last painted frame; no idle animation loop or CSS scaling.
// These tiny assets ship with the module so JSON network requests cannot block
// application startup. Their portable originals remain in assets/lottie.
const fills=new WeakMap(),exits=new WeakMap(),clamp=n=>Math.max(0,Math.min(1,n));
function player(element,data) {
  const animation=lottie.loadAnimation({container:element,renderer:'svg',autoplay:false,loop:false,
    animationData:structuredClone(data),rendererSettings:{preserveAspectRatio:'none',hideOnTransparent:false}});
  animation.setSubframe(true);
  element.dataset.motionRenderer='lottie';
  return animation;
}
function state(element) {
  if(!fills.has(element)){
    const s={animation:player(element,fillData),value:0,motion:null};
    fills.set(element,s);
    // DOMLoaded can occur after the first target was assigned.
    s.animation.addEventListener('DOMLoaded',()=>s.animation.goToAndStop(s.value*60,true));
  }
  return fills.get(element);
}
function paint(element,s,value) {
  s.value=clamp(value);s.animation.goToAndStop(s.value*60,true);
  element.dataset.progress=String(s.value);
}
export function cancelProgress(element) {
  const s=fills.get(element);if(!s?.motion)return;
  cancelAnimationFrame(s.motion.frame);s.motion.resolve(false);s.motion=null;
}
export function setProgress(element,value) {
  cancelProgress(element);const s=state(element);paint(element,s,value);element.style.opacity='1';
}
// cubic-bezier(.4,0,.2,1), inverted along x, matching the approved UI clock.
export function meterEase(x) {
  let low=0,high=1,t=x;
  for(let i=0;i<16;i++){
    const bx=3*(1-t)*(1-t)*t*.4+3*(1-t)*t*t*.2+t*t*t;
    if(bx<x)low=t;else high=t;t=(low+high)/2;
  }
  return 3*(1-t)*t*t+t*t*t;
}
export function animateProgress(element,value,{duration=MOTION.fill,reveal=false}={}) {
  cancelProgress(element);const s=state(element),from=s.value,to=clamp(value);
  const opacity=reveal?0:Number(getComputedStyle(element).opacity);
  if(reducedMotion()||duration<=0||(Math.abs(from-to)<.00001&&opacity===1)){
    setProgress(element,to);return Promise.resolve(true);
  }
  return new Promise(resolve=>{
    const motion={resolve,frame:0},start=performance.now();s.motion=motion;
    const draw=now=>{
      const p=clamp((now-start)/duration),e=meterEase(p);
      paint(element,s,from+(to-from)*e);element.style.opacity=String(opacity+(1-opacity)*e);
      if(p<1)motion.frame=requestAnimationFrame(draw);
      else{s.motion=null;paint(element,s,to);element.style.opacity='1';resolve(true);}
    };
    draw(start);
  });
}
export function cancelSegmentExit(element) {
  const motion=exits.get(element);if(!motion)return;
  cancelAnimationFrame(motion.frame);motion.animation.destroy();exits.delete(element);motion.resolve(false);
}
export function animateSegmentExit(element) {
  if(reducedMotion())return Promise.resolve(true);
  const animation=player(element,exitData);
  return new Promise(resolve=>{
    const motion={animation,resolve,frame:0},start=performance.now();exits.set(element,motion);
    const draw=now=>{
      const p=clamp((now-start)/MOTION.cartLayout);
      animation.goToAndStop(meterEase(p)*60,true);
      if(p<1)motion.frame=requestAnimationFrame(draw);
      else{animation.destroy();exits.delete(element);resolve(true);}
    };
    draw(start);
  });
}
