import {fitScale} from './lib/geometry.js';
export function setupPresentation() {}
export function fitPresentationDevice() {
  if(document.documentElement.classList.contains('phone-preview'))return;
  const device=document.querySelector('.device'),style=getComputedStyle(document.querySelector('.workspace'));
  const paddingX=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight);
  const paddingY=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
  const availableWidth=document.documentElement.clientWidth-paddingX;
  const availableHeight=innerHeight-paddingY-(document.querySelector('.playback-toggle')?.offsetHeight||0);
  const scale=fitScale({availableWidth,availableHeight:Math.max(500,availableHeight),width:device.offsetWidth,height:device.offsetHeight});
  document.documentElement.style.setProperty('--device-scale',scale);
}
