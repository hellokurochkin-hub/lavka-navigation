import {getSvgPath} from './vendor/figma-squircle.js';

// Local approximation of Figma corner smoothing, with dimensions from layout,
// unaffected by the presentation zoom. Exact Figma values live on each node.
const observed=new Set();
const observer=new ResizeObserver(entries=>{
 for(const {target:element} of entries){
  const {width,height}=getComputedStyle(element);
  const path=getSvgPath({width:parseFloat(width),height:parseFloat(height),cornerRadius:Number(element.dataset.cornerRadius),cornerSmoothing:Number(element.dataset.cornerSmoothing??.6)});
  element.style.clipPath=`path('${path}')`;
  element.style.borderRadius='0';
 }
});
export function smoothCorners(root){
 for(const element of observed)if(!element.isConnected){observer.unobserve(element);observed.delete(element);}
 for(const element of root.querySelectorAll('[data-corner-radius]'))if(!observed.has(element)){observer.observe(element);observed.add(element);}
}
