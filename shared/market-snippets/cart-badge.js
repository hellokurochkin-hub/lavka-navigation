// Reused from the approved Lavka catalog: keep the basket glyph and animate its red counter.
const badgeMotions=new WeakMap();
export function updateCartBadge(button,count){
  const badge=button.querySelector('.count-badge');
  if(!badge)return;
  const previous=Number(badge.textContent)||0;
  button.querySelector('img').hidden=false;
  badge.textContent=count;badge.hidden=!count;
  if(previous===count)return;
  badgeMotions.get(badge)?.cancel();
  if(count>previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const animation=badge.animate([{transform:'scale(.9)',opacity:.65},{transform:'scale(1.16)',opacity:1,offset:.45},{transform:'scale(1)',opacity:1}],{duration:220,easing:'ease-out'});
    badgeMotions.set(badge,animation);
    animation.finished.catch(()=>{}).finally(()=>{if(badgeMotions.get(badge)===animation)badgeMotions.delete(badge);});
  }
}
