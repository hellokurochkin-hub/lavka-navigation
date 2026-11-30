// Scroll up means decreasing scrollTop. Ignore rubber-banding and tiny direction jitter.
export function bindScrollTabbar({scroller,bar,threshold=6,initialVisible=scroller.scrollTop<=0,alwaysVisible=false,onVisibilityChange=()=>{}}) {
 const position=()=>Math.max(0,Math.min(scroller.scrollTop,Math.max(0,scroller.scrollHeight-scroller.clientHeight)));
 let previous=position(),travel=0,direction=0,visible=initialVisible,published;
 function show(next) {
  next=alwaysVisible||next;
  visible=next;
  bar.dataset.visible=String(next);
  bar.inert=!next;
  bar.setAttribute('aria-hidden',String(!next));
  if(published!==next){published=next;onVisibilityChange(next);}
 }
 function onScroll() {
  const top=position(),delta=top-previous;
  previous=top;
  if(top<=0){travel=0;direction=0;show(true);return;}
  if(!delta)return;
  const nextDirection=Math.sign(delta);
  travel=nextDirection===direction?travel+Math.abs(delta):Math.abs(delta);
  direction=nextDirection;
  if(travel>=threshold)show(direction<0);
 }
 function reset(next=visible){previous=position();travel=0;direction=0;show(next);}
 scroller.addEventListener('scroll',onScroll,{passive:true});
 show(visible);
 return {get visible(){return visible;},reset,destroy(){scroller.removeEventListener('scroll',onScroll);}};
}
