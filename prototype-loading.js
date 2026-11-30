// Small first-paint gate shared by mobile and desktop prototype scenes.
// The inline head bootstrap hides the scene before any external module loads.
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));

function visibleImage(image){
  const rect=image.getBoundingClientRect();
  return rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<innerHeight&&rect.left<innerWidth;
}
function decoded(image){
  if(image.decode)return image.decode();
  if(image.complete)return image.naturalWidth?Promise.resolve():Promise.reject(new Error('Image unavailable'));
  return new Promise((resolve,reject)=>{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',reject,{once:true});});
}

export async function revealPrototype({ready=Promise.resolve(),fonts=[],imageUrls=[],minimumMs=1000}={}){
  const root=document.documentElement,boot=window.prototypeBoot;
  if(!boot)return true;
  const scene=[...document.querySelectorAll('.workspace,.scenario-panel')];
  const inert=scene.map(element=>element.inert);
  scene.forEach(element=>{element.inert=true;element.setAttribute('aria-busy','true');});
  try{
    // Count the minimum dot time while route data and fonts load, not afterwards.
    // Two animation frames still guarantee a painted dot after blocking CSS.
    const [,visibleAt]=await Promise.all([
      ready,
      paint().then(()=>performance.now()),
      Promise.all(fonts.map(font=>document.fonts.load(font).then(faces=>{
        if(!faces.length)throw new Error('Required font unavailable');
      }))),
    ]);
    const images=[...document.images].filter(visibleImage);
    const extras=imageUrls.map(url=>{const image=new Image();image.src=url;return image;});
    await Promise.all([
      ...images.concat(extras).map(decoded),
    ]);
    await wait(Math.max(0,minimumMs-(performance.now()-visibleAt)));
    if(root.dataset.prototypeState!=='loading')return false;
    clearTimeout(boot.timer);
    root.dataset.prototypeState='revealing';
    const animations=[];
    try{
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        for(const element of scene)animations.push(element.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'}));
        await Promise.allSettled(animations.map(animation=>animation.finished));
      }
    }finally{
      animations.forEach(animation=>animation.cancel());
      root.dataset.prototypeState='ready';
      scene.forEach((element,index)=>{element.inert=inert[index];element.removeAttribute('aria-busy');});
      document.querySelector('.prototype-boot')?.remove();
      dispatchEvent(new CustomEvent('prototypeready'));
    }
    return true;
  }catch(error){
    boot.fail();
    console.error('Prototype startup:',error);
    return false;
  }
}
