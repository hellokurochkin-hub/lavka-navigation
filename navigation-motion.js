// Navigation only: data/quantity patches never restart the page animation.
const running=new Map();
const easing='cubic-bezier(.22,1,.36,1)';
export function cancelNavigationMotion(element) {
  const entry=running.get(element);
  if(!entry)return;
  running.delete(element);entry.animation.cancel();element.style.willChange=entry.willChange;
}
export async function runNavigationMotion(element,frames,{duration=360}={}) {
  if(!element)return false;
  const previous=running.get(element);
  if(previous){
    const painted=getComputedStyle(element);
    frames=[{transform:painted.transform,opacity:painted.opacity},...frames.slice(1)];
  }
  cancelNavigationMotion(element);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches||element.hidden)return true;
  // A document-length page cannot slide by 100% without moving fixed chrome.
  const documentPage=element.hasAttribute?.('data-document-page');
  if(documentPage)frames=frames.map(frame=>({...frame,transform:'none'}));
  const entry={willChange:element.style.willChange};
  element.style.willChange=documentPage?'opacity':'transform, opacity';
  entry.animation=element.animate(frames,{duration,easing,fill:'both'});
  running.set(element,entry);
  const finish=()=>{if(reduced.matches)entry.animation.finish();};
  reduced.addEventListener?.('change',finish);
  try {
    await entry.animation.finished;
    if(running.get(element)!==entry)return false;
    return true;
  } catch { return false; }
  finally {
    reduced.removeEventListener?.('change',finish);
    if(running.get(element)===entry){running.delete(element);entry.animation.cancel();element.style.willChange=entry.willChange;}
  }
}
export function enterPage(element,{kind='page',back=false}={}) {
  const transform=kind==='tab'?'translateY(8px)':kind==='search'?'translateY(12px)':`translateX(${back?-20:20}px)`;
  return runNavigationMotion(element,[{transform,opacity:.55},{transform:'none',opacity:1}],{duration:kind==='tab'?280:360});
}
