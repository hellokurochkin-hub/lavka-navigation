// Shop entry for the viewer from obzory-na-km (Figma 6131:38282).
import {STORE_PROFILES} from '../store-profiles.js';
import {isLavkaStore} from '../prototype-features.js';
import {renderListAppNight} from '../shared/market-snippets/list-app-night.js?v=20261126-1';
import {updateCartBadge} from '../shared/market-snippets/cart-badge.js';
import {bindViewerControls} from '../shared/prototype/viewer-controls.js';
import {setupMobilePreview} from '../mobile-preview.js?v=20261130-1';

const store=STORE_PROFILES[new URL(location.href).searchParams.get('store')];
const feed=document.querySelector('#review-feed');
const back=document.querySelector('[data-close-review]');
const iconRoot='../market-feed/assets/figma/';
const icon=(file,w=24,h=w)=>`<img src="${iconRoot}${file}.svg" width="${w}" height="${h}" alt="">`;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=path=>new URL('../'+path,location.href).href;
const send=(type,detail={})=>parent.postMessage({type,...detail},location.origin);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false,active=0,muted=true,slides=[],cart={},favorites=new Set();
async function getClips(){
 if(!isLavkaStore(store.id)){
  return store.products.slice(0,8).map(product=>({product,author:store.name,caption:product.name,avatar:asset(store.logo),poster:asset(product.image)}));
 }
 const response=await fetch('../assets/lavka-reviews/clips.json');
 if(!response.ok)throw Error('Не удалось загрузить обзоры Лавки');
 const clips=await response.json();
 return clips.flatMap(clip=>{
  const product=store.products.find(p=>p.id.endsWith('-'+clip.sku));
  if(!product)return [];
  return [{product,author:clip.author,caption:clip.caption,src:asset('assets/lavka-reviews/'+clip.file+'.mp4'),poster:asset('assets/lavka-reviews/'+clip.file+'.jpg')}];
 });
}
function slideMarkup(clip,i){
 const p=clip.product,title=p.name;
 const media=clip.src?`<video data-viewer-video playsinline muted preload="none" poster="${esc(clip.poster)}" data-src="${esc(clip.src)}" aria-label="${esc(clip.caption)}"></video><button type="button" class="review-visual-tap" aria-label="Воспроизвести видео"></button>`:`<img class="review-photo" src="${esc(clip.poster)}" alt="${esc(title)}">`;
 const avatar=clip.avatar?`<img class="review-avatar" src="${esc(clip.avatar)}" alt="">`:`<span class="review-initial">${esc(clip.author[0].toUpperCase())}</span>`;
 return `<article class="review-slide" data-review-index="${i}" aria-label="${esc(title)}"><div class="review-content">${media}<div class="review-bottom-fade"></div><div class="review-description"><div class="review-author">${avatar}<span class="review-author-name">${esc(clip.author)}</span><span class="review-follow">Подписаться</span></div><p class="review-caption">${esc(clip.caption)}</p></div><div class="review-side-actions" aria-hidden="true"><span>${icon('38059')}</span><span>${icon('d9c49')}</span><span>${icon('50392')}</span></div>${clip.src?`<div class="review-segments" role="progressbar" aria-label="Время текущего видео" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div><div class="review-playback"><button class="review-sound" data-review-sound aria-label="Включить звук">${icon('speaker-muted-white',16)}</button><button class="review-play" data-review-play aria-label="Воспроизвести видео">${icon('746ff',24,32)}</button></div>`:''}</div><div class="review-footer">${renderListAppNight({...p,title,productImage:asset(p.image)},{appearance:'shop-review'})}</div></article>`;
}
function play(video){video.play().catch(()=>{});}
function syncPlayback(){
 slides.forEach((slide,i)=>{
  const video=slide.querySelector('video');if(!video)return;
  if(!opened||document.hidden||i!==active){video.pause();return;}
  if(!video.getAttribute('src'))video.src=video.dataset.src;
  video.muted=muted;play(video);
 });
}
function syncActions(){
 for(const b of feed.querySelectorAll('[data-add]'))updateCartBadge(b,cart[b.dataset.add]||0);
 for(const b of feed.querySelectorAll('[data-favorite]'))b.setAttribute('aria-pressed',String(favorites.has(b.dataset.favorite)));
}
function select(index,animate){
 const next=Math.max(0,Math.min(slides.length-1,index));if(!slides[next])return;
 if(next!==active){active=next;syncPlayback();}
 feed.scrollTo({top:slides[next].offsetTop-slides[0].offsetTop,behavior:animate&&!reduced.matches?'smooth':'instant'});
}
function bindSlide(slide,i){
 const video=slide.querySelector('video');if(!video)return;
 const tap=slide.querySelector('.review-visual-tap'),controls=slide.querySelector('.review-playback'),sound=slide.querySelector('[data-review-sound]');
 bindViewerControls({video,slide,controls,tap,sound,soundIcons:{muted:iconRoot+'speaker-muted-white.svg',audible:iconRoot+'speaker-white.svg'}});
 const toggle=()=>{if(video.paused)play(video);else video.pause();};
 tap.addEventListener('click',toggle);slide.querySelector('[data-review-play]').addEventListener('click',toggle);
 sound.addEventListener('click',()=>{muted=!video.muted;slides.forEach(s=>{const v=s.querySelector('video');if(v)v.muted=muted;});});
 const bar=slide.querySelector('.review-segments');
 video.addEventListener('timeupdate',()=>{const p=video.duration?video.currentTime/video.duration:0;bar.style.setProperty('--progress',String(p));bar.setAttribute('aria-valuenow',String(Math.round(p*100)));});
 video.addEventListener('ended',()=>{if(opened&&i===active&&i+1<slides.length)select(i+1,true);});
}
feed.addEventListener('scroll',()=>{
 if(!opened||!slides.length)return;
 const nearest=Math.max(0,Math.min(slides.length-1,Math.round(feed.scrollTop/(slides[0].offsetHeight||1))));
 if(nearest!==active){active=nearest;syncPlayback();}
},{passive:true});
feed.addEventListener('click',event=>{
 const add=event.target.closest('[data-add]'),fav=event.target.closest('[data-favorite]');
 if(add){const id=add.dataset.add;cart[id]=(cart[id]||0)+1;send('store-reviews-cart',{id,quantity:cart[id]});}
 if(fav){const id=fav.dataset.favorite;if(favorites.has(id))favorites.delete(id);else favorites.add(id);send('store-reviews-favorite',{id,selected:favorites.has(id)});}
 if(add||fav)syncActions();
});
function close(){opened=false;syncPlayback();send('store-reviews-close');}
back.addEventListener('click',close);
document.addEventListener('keydown',e=>{if(!opened)return;if(e.key==='Escape'){e.preventDefault();close();}else if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();select(active+(e.key==='ArrowDown'?1:-1),true);}});
document.addEventListener('visibilitychange',syncPlayback);
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent)return;
 const m=e.data;
 if(m.type==='store-reviews-open'){
  opened=true;muted=true;
  for(const video of feed.querySelectorAll('video'))if(video.readyState>0)video.currentTime=0;
  select(0,false);syncPlayback();feed.focus({preventScroll:true});
 }
 if(m.type==='store-reviews-pause'){opened=false;syncPlayback();}
 if(m.type==='store-reviews-state'){cart={...m.cart};favorites=new Set(m.favorites);syncActions();}
 if(m.type==='store-reviews-hypothesis')send(m.enabled?'store-reviews-hypothesis-error':'store-reviews-hypothesis-ready',{requestId:m.requestId});
});
async function init(){
 const clips=await getClips();if(!clips.length)throw Error('Нет обзоров для этого магазина');
 feed.innerHTML=clips.map(slideMarkup).join('');slides=[...feed.querySelectorAll('.review-slide')];slides.forEach(bindSlide);
 feed.setAttribute('aria-label','Обзоры товаров '+store.name);setupMobilePreview();syncActions();
 send('store-reviews-ready',{products:[]});
}
init().catch(()=>send('store-reviews-error'));
