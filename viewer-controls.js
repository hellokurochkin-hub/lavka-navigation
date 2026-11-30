// Shared pause UI. Native video events, not the last click, are the source of truth.
export function bindViewerControls({video,slide,controls,tap,sound,soundIcons}) {
 function sync() {
  const paused=video.paused||video.ended;
  slide.classList.toggle('is-playing',!paused);
  if(!paused&&controls.contains(controls.ownerDocument.activeElement))tap.focus({preventScroll:true});
  controls.hidden=!paused;
  controls.inert=!paused;
  controls.setAttribute('aria-hidden',String(!paused));
  tap.setAttribute('aria-label',paused?'Воспроизвести видео':'Приостановить видео');
  sound.setAttribute('aria-label',video.muted?'Включить звук':'Выключить звук');
  sound.setAttribute('aria-pressed',String(!video.muted));
  sound.querySelector('img').setAttribute('src',video.muted?soundIcons.muted:soundIcons.audible);
 }
 const events=['play','pause','ended','volumechange','error'];
 events.forEach(event=>video.addEventListener(event,sync));
 sync();
 return ()=>events.forEach(event=>video.removeEventListener(event,sync));
}
