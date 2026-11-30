import {setupFigmaShapes} from './market-page/smooth-corners.js';
import {createMarketProductPage} from './market-product-page.js';
import {COFFEE_PRODUCTS} from './coffee-products.js';
import {SEARCH_SURFACE} from './search/surface.js?v=2';
import {renderGridAppK} from './search/grid-app-k.js?v=2';
import {renderAppTabbar} from './search/app-tabbar.js';
import {bindScrollTabbar} from './search/scroll-tabbar.js';
import {setupPrototypeAnnotations,bindAnnotationSwitch} from './prototype-annotations.js?v=4';

export const matchesCoffee=(product,query)=>query.toLocaleLowerCase('ru').replaceAll('ё','е').trim().split(/\s+/).every(word=>product.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(word));
export const coffeeDestination=product=>product.isLavka?'lavka-page':'market-page';

export function setupSearchExperiment({productSheet,cart,navigate,onChange}){
 const surface=document.querySelector('#app-surface'),phone=document.querySelector('#phone');
 surface.insertAdjacentHTML('beforeend',SEARCH_SURFACE);
 const root=document.querySelector('#coffee-serp'),grid=root.querySelector('#coffee-grid'),input=root.querySelector('#coffee-query'),scroller=root.querySelector('#serp-scroll');
 const toggle=document.querySelector('#search-scenario-switch'),cards=new Map(),favorites=new Set();
 root.insertAdjacentHTML('beforeend',renderAppTabbar('search/assets/tabbar',{current:null}));
 let enabled=false,ascending=false,tabbar;
 const marketPage=createMarketProductPage({cart,onChange,onCart:()=>leave('cart')});
 function leave(view='catalog'){toggle.checked=false;toggle.dispatchEvent(new Event('change'));navigate(view);}
 function syncSearch(){
  const compact=scroller.scrollTop>8&&document.activeElement!==input&&!tabbar?.visible;
  const toolbar=root.querySelector('#search-toolbar'),header=root.querySelector('#search-header'),verticals=root.querySelector('#search-verticals');
  toolbar.dataset.scroll=compact?'yes':'no';header.dataset.presentation=compact?'compact':'expanded';header.dataset.atTop=scroller.scrollTop<=8?'yes':'no';
  verticals.inert=compact;verticals.setAttribute('aria-hidden',String(compact));
  const context=document.createElement('canvas').getContext('2d');context.font='13px "YS Text"';
  const width=context.measureText(input.value).width;toolbar.style.setProperty('--query-width',`${Math.ceil(width+44)}px`);toolbar.dataset.long=String(width>toolbar.clientWidth-168);
 }
 function sync(){
  marketPage.sync();
  for(const p of COFFEE_PRODUCTS){
   const card=cards.get(p.id);if(!card)continue;
   const badge=card.querySelector('.count-badge'),count=cart.quantity(p.id);
   if(badge.textContent!==String(count))badge.textContent=count;badge.hidden=!count;
   card.querySelector('[data-favorite]').setAttribute('aria-pressed',favorites.has(p.id));
  }
  const badge=root.querySelector('.tab-cart-count'),total=cart.snapshot().count;badge.textContent=total;badge.hidden=!total;
 }
 function render(){
  const items=COFFEE_PRODUCTS.filter(p=>matchesCoffee(p,input.value));
  if(ascending)items.sort((a,b)=>a.price-b.price);
  const visible=new Set(items.map(p=>p.id));
  for(const card of [...grid.children])if(!visible.has(card.dataset.product))card.remove();
  items.forEach((p,index)=>{
   let card=cards.get(p.id);
   if(!card){
    const fragment=document.createElement('template');fragment.innerHTML=renderGridAppK(p,index);card=fragment.content.firstElementChild;cards.set(p.id,card);setupFigmaShapes(card);
    card.dataset.seller=p.isLavka?'lavka':'market';
    const link=card.querySelector('.product-link');link.href=`#${p.isLavka?'lavka-product':'market-product'}/${p.id}`;link.removeAttribute('target');link.setAttribute('aria-label',`${p.title}${p.isLavka?' — Яндекс Лавка':''}`);if(p.isLavka)card.querySelector('.delivery img')?.setAttribute('src','search/assets/snippets/0d4c6.svg');
   }
   if(grid.children[index]!==card)grid.insertBefore(card,grid.children[index]||null);
  });
  root.querySelector('#coffee-empty').hidden=items.length>0;root.querySelector('#coffee-heading').textContent=input.value;sync();
 }
 root.addEventListener('click',event=>{
  const favorite=event.target.closest('[data-favorite]');
  if(favorite){favorites.has(favorite.dataset.favorite)?favorites.delete(favorite.dataset.favorite):favorites.add(favorite.dataset.favorite);sync();return;}
  if(event.target.closest('[data-add]'))return; // Existing cart handler updates the same model.
  const sort=event.target.closest('[data-sort]');
  if(sort){ascending=!ascending;root.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',String(ascending)));render();return;}
  if(event.target.closest('[data-tab="home"],[data-tab="grocery"]')){toggle.checked=false;toggle.dispatchEvent(new Event('change'));return;}
  if(event.target.closest('[data-tab="basket"]')){navigate('cart');toggle.checked=false;toggle.dispatchEvent(new Event('change'));return;}
  const card=event.target.closest('.search-card');if(!card)return;
  const product=COFFEE_PRODUCTS.find(p=>p.id===card.dataset.product);
  event.preventDefault();
  if(coffeeDestination(product)==='lavka-page')productSheet.open(product.id,event.target.closest('a')||card,{presentation:'page'});
  else marketPage.open(product,event.target.closest('a')||card);
 });
 root.querySelector('#search-toolbar').addEventListener('submit',event=>{event.preventDefault();render();input.blur();scroller.scrollTop=0;syncSearch();});
 for(const type of ['input','focus','blur'])input.addEventListener(type,syncSearch);
 scroller.addEventListener('scroll',syncSearch,{passive:true});
 tabbar=bindScrollTabbar({scroller,bar:root.querySelector('.app-tabbar'),onVisibilityChange:syncSearch});
 render();setupPrototypeAnnotations();
 bindAnnotationSwitch(toggle,async next=>{
  enabled=next;root.hidden=!enabled;phone.toggleAttribute('data-search-mode',enabled);
  if(enabled){
   sync();syncSearch();
   const firstImages=[...grid.querySelectorAll('.product-link img')].slice(0,4);
   await Promise.all(firstImages.map(img=>img.decode()));
  }
 });
 document.addEventListener('click',event=>{if(enabled&&event.target.closest('[data-add],[data-decrease]'))sync();});
 // Restore an explicit search-product URL after a reload. Normal entry keeps the switch off.
 const route=location.hash.match(/^#(lavka-product|market-product)\/([^/]+)/);
 if(route){
  const product=COFFEE_PRODUCTS.find(p=>p.id===decodeURIComponent(route[2]));
  if(product){
   enabled=true;toggle.checked=true;root.hidden=false;phone.setAttribute('data-search-mode','');
   history.replaceState(null,'',`${location.pathname}${location.search}#catalog`);
   if(product.isLavka)productSheet.open(product.id,null,{presentation:'page'});else marketPage.open(product);
  }
 }
 return{sync,leave,openMarketProduct:(product,trigger)=>marketPage.open(product,trigger),get enabled(){return enabled;}};
}
