import {createTransition,SCREEN_MOTION} from './shared/prototype/screen-transition.js';

// The shop tab opens the KM viewer. Keep the separate Fabrika handoff experiment on its explicit URL.
export function createStoreReviews({phone,surface,onClose,onProducts,onCart,onFavorite,profile}){
 const panel=document.createElement('section');
 panel.id='store-reviews-panel';panel.hidden=true;panel.setAttribute('aria-label','Обзоры '+profile.name);
 const frame=document.createElement('iframe');frame.id='store-reviews-frame';frame.title='Обзоры '+profile.name;frame.allow='autoplay; fullscreen';panel.append(frame);phone.append(panel);
 let loaded=false,started=false,active=false,trigger=null,resolveReady,rejectReady;
 const requests=new Map();let requestId=0;
 const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});ready.catch(()=>{});
 const send=data=>frame.contentWindow?.postMessage(data,location.origin);
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=createTransition({duration:SCREEN_MOTION.duration,reduced:preference.matches,
  render(p){panel.hidden=p===0;panel.style.transform=p<1?`translateX(${(1-p)*phone.clientWidth}px)`:'';surface.style.transform=p>0&&p<1?`translateX(${-p*phone.clientWidth*SCREEN_MOTION.parallax}px)`:'';surface.style.filter=p>0&&p<1?`brightness(${1-.12*p})`:'';},
  onStatus(status,destination){surface.inert=destination===1;panel.inert=destination===0;if(status==='idle'&&destination===0){panel.hidden=true;trigger?.focus({preventScroll:true});}}
 });
 preference.addEventListener('change',()=>motion.setReduced(preference.matches));
 function warm(){if(!started){started=true;const handoff=['fabrika','market-83022309'].includes(profile.id)&&new URL(location.href).searchParams.get('review-transition')==='1';frame.src=(handoff?'market-feed/?embedded=1&collection=pragma&review=0&store=':'km-reviews/?store=')+encodeURIComponent(profile.id)+(document.documentElement.classList.contains('phone-preview')?'&preview=phone':'');setTimeout(()=>{if(!loaded)rejectReady(new Error('Не удалось загрузить обзоры'));},20000);}return ready;}
 async function open(button){
  active=true;trigger=button||trigger;trigger?.setAttribute('aria-busy','true');
  try{await warm();if(!active)return;send({type:'store-reviews-open'});panel.hidden=false;motion.to(1);}
  catch(error){active=false;throw error;}
  finally{trigger?.removeAttribute('aria-busy');}
 }
 function close({notify=true,instant=false}={}){active=false;send({type:'store-reviews-pause'});motion.to(0,{instant});if(notify)onClose?.();}
 function suspend(){send({type:'store-reviews-pause'});panel.hidden=true;panel.inert=true;}
 function resume(){if(active&&loaded){panel.hidden=false;panel.inert=false;surface.inert=true;send({type:'store-reviews-open'});}}
 addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==frame.contentWindow)return;
  const data=event.data;
  if(data?.type==='store-reviews-hypothesis-ready'||data?.type==='store-reviews-hypothesis-error'){const request=requests.get(data.requestId);if(request){clearTimeout(request.timer);requests.delete(data.requestId);data.type.endsWith('-error')?request.reject(new Error('Не удалось переключить ленту')):request.resolve();}}
  if(data?.type==='store-reviews-error')rejectReady(new Error('Не удалось загрузить обзоры магазина'));
  if(data?.type==='store-reviews-ready'){loaded=true;onProducts?.(data.products);resolveReady();}
  if(data?.type==='store-reviews-close')close();
  if(data?.type==='store-reviews-cart')onCart?.(data.id,data.quantity);
  if(data?.type==='store-reviews-favorite')onFavorite?.(data.id,data.selected);
 });
 async function setHypothesis(enabled){if(!enabled&&!started)return;await warm();const id=++requestId;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{requests.delete(id);reject(new Error('Не удалось переключить ленту'));},15000);requests.set(id,{resolve,reject,timer});send({type:'store-reviews-hypothesis',enabled,requestId:id});});}
 return {warm,open,close,suspend,resume,setHypothesis,get active(){return active;},syncState:state=>send({type:'store-reviews-state',...state})};
}
