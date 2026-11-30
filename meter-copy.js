import {MOTION,animateFrom,animateTo,cancelMotion,reducedMotion} from './motion.js?v=43';
const pending=new WeakMap();
export function setMeterCopy(element,html,{animate=false}={}){
  const previous=pending.get(element);
  if(!animate||reducedMotion()){
    pending.delete(element);cancelMotion(element);
    if(element.innerHTML!==html)element.innerHTML=html;
    element.style.opacity='1';return Promise.resolve();
  }
  if(previous?.html===html)return previous.promise;
  if(!previous&&element.innerHTML===html)return Promise.resolve();
  const job={html};pending.set(element,job);
  job.promise=(async()=>{
    // Swap the whole sentence only at opacity zero. No moving duplicate text,
    // changing visible line width, or interference with the panel's own height.
    if(!await animateTo(element,{opacity:'0'},MOTION.copyOut)||pending.get(element)!==job)return;
    element.innerHTML=html;
    await animateFrom(element,{opacity:'0'},{opacity:'1'},MOTION.copyIn);
  })().finally(()=>{if(pending.get(element)===job)pending.delete(element);});
  return job.promise;
}
