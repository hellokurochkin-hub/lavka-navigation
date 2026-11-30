import {animateTo,cancelMotion,reducedMotion} from './product-motion.js';

// Both pages stay painted throughout navigation. Reversing reuses the current
// transforms instead of snapping either page back to an initial keyframe.
export const PAGE_MOTION=Object.freeze({duration:540,backDuration:480,easing:'cubic-bezier(.32,0,.16,1)',parallax:'-22%'});
export function createPageMotion(){
  let active=null;
  function finish(run){
    if(active!==run)return;
    active=null;
    for(const node of [run.from,run.to]){
      node.style.transform='none';node.style.willChange='';node.style.zIndex='';
    }
    run.to.dataset.state='open';run.done();
  }
  function settle(){
    if(!active)return;
    const run=active;cancelMotion(run.from);cancelMotion(run.to);finish(run);
  }
  function cancel(){
    if(!active)return;
    const run=active;active=null;cancelMotion(run.from);cancelMotion(run.to);
  }
  async function play(from,to,{back=false,done=()=>{}}={}){
    const reversing=active?.from===to&&active?.to===from;
    if(reversing)cancel();else settle();
    const run={from,to,done,back};active=run;
    from.hidden=false;to.hidden=false;from.inert=true;to.inert=false;
    from.style.zIndex=back?'2':'1';to.style.zIndex=back?'1':'2';
    from.style.willChange='transform';to.style.willChange='transform';
    from.dataset.state='leaving';to.dataset.state='entering';
    if(!reversing){from.style.transform='none';to.style.transform=`translateX(${back?PAGE_MOTION.parallax:'100%'})`;}
    // The clicked thumbnail already loaded this asset; decoding before movement
    // prevents its large image from appearing halfway through the transition.
    if(!back&&!reducedMotion()){
      const hero=to.querySelector('.km-hero>img');
      if(hero?.decode)await hero.decode().catch(()=>{});
      if(active!==run)return false;
    }
    const duration=back?PAGE_MOTION.backDuration:PAGE_MOTION.duration;
    await Promise.all([
      animateTo(from,{transform:`translateX(${back?'100%':PAGE_MOTION.parallax})`},duration,PAGE_MOTION.easing),
      animateTo(to,{transform:'translateX(0)'},duration,PAGE_MOTION.easing),
    ]);
    if(active!==run)return false;
    finish(run);return true;
  }
  return {play,settle,cancel,get running(){return !!active;},get returning(){return !!active?.back;}};
}
