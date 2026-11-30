// Native muted loops, only while the thumbnail is on screen and its parent feed is active.
// The poster stays mounted as a fallback; changing variants preserves both scrolls.
export function createPreviewPlayback({root, cards, reviews, canPlay}) {
  let enabled=false;
  const visible=new Set(), media=new Map();
  function videoFor(card) {
    if(media.has(card))return media.get(card);
    const review=reviews[Number(card.dataset.review)],video=document.createElement('video');
    video.className='preview-video';video.muted=true;video.defaultMuted=true;
    video.loop=true;video.playsInline=true;video.preload='none';
    video.setAttribute('aria-hidden','true');video.setAttribute('tabindex','-1');
    video.poster=review.poster;video.src=review.src;
    video.addEventListener('playing',()=>card.classList.toggle('preview-playing',enabled&&canPlay()));
    video.addEventListener('error',()=>card.classList.remove('preview-playing'));
    card.prepend(video);media.set(card,video);return video;
  }
  function pause(){for(const video of media.values())video.pause();}
  function sync(){
    for(const card of cards){
      if(enabled&&canPlay()&&visible.has(card)){
        const video=videoFor(card);
        if(video.paused)video.play().catch(()=>card.classList.remove('preview-playing'));
      }else media.get(card)?.pause();
    }
  }
  function readyFrame(video){
    if(video.readyState>=2)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const done=error=>{clearTimeout(timeout);video.removeEventListener('loadeddata',loaded);video.removeEventListener('error',failed);error?reject(error):resolve();};
      const loaded=()=>done(),failed=()=>done(new Error('Preview video unavailable'));
      const timeout=setTimeout(()=>done(new Error('Preview video timeout')),10000);
      video.addEventListener('loadeddata',loaded,{once:true});video.addEventListener('error',failed,{once:true});
      video.preload='auto';video.load();
    });
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.isIntersecting&&entry.intersectionRatio>0?visible.add(entry.target):visible.delete(entry.target);
    sync();
  },{root,threshold:0});
  cards.forEach(card=>observer.observe(card));
  return {
    sync,pause,
    async setEnabled(value){
      enabled=value;pause();
      for(const card of cards){card.classList.toggle('preview-animated',value);if(!value)card.classList.remove('preview-playing');}
      // Load only visible cards. Off-screen clips are loaded as they enter view.
      if(value)await Promise.all([...visible].map(card=>readyFrame(videoFor(card))));
    },
    dispose(){observer.disconnect();pause();}
  };
}
