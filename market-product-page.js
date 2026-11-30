import {setupFigmaShapes} from './market-page/smooth-corners.js';
import {MARKET_PAGE_TEMPLATE} from './market-page/template.js';
import {animateFrom,animateTo} from './product-motion.js';

export function createMarketProductPage({cart,onChange,onCart}){
 const host=document.querySelector('#phone'),surface=document.querySelector('#app-surface');
 host.insertAdjacentHTML('beforeend',MARKET_PAGE_TEMPLATE);
 const root=host.querySelector('#market-product-page'),scroller=root.querySelector('.product-scroll');
 const add=root.querySelector('[data-market-action="add"]');
 add.insertAdjacentHTML('afterend','<div class="market-page-counter" hidden><button type="button" data-market-action="minus" aria-label="Убрать одну">−</button><span aria-live="polite"></span><button type="button" data-market-action="plus" aria-label="Добавить одну">+</button></div>');
 setupFigmaShapes(root);
 let current=null,opener=null,closing=false;
 const number=n=>new Intl.NumberFormat('ru-RU').format(n);
 function sync(){if(!current)return;const qty=cart.quantity(current.id),counter=root.querySelector('.market-page-counter');add.hidden=!!qty;counter.hidden=!qty;counter.querySelector('span').textContent=qty;}
 function close({fromHistory=false,immediate=false}={}){
  if(root.hidden||closing)return;closing=true;
  const finish=()=>{root.hidden=true;root.style.transform='none';surface.inert=false;closing=false;opener?.focus({preventScroll:true});if(!fromHistory&&history.state?.marketProduct)history.back();};
  if(immediate)finish();else void animateTo(root,{transform:'translateX(100%)'},420,'cubic-bezier(.4,0,.7,.2)').then(finish);
 }
 function open(p,trigger){
  current=p;opener=trigger;root.hidden=false;root.dataset.state='opening';surface.inert=true;root.dataset.product=p.id;root.setAttribute('aria-label',p.name);
  const image=root.querySelector('[data-market-image]');if(image.getAttribute('src')!==p.image)image.src=p.image;image.alt=p.name;
  const values={brand:'',title:p.name,rating:p.rating.toFixed(1),ratingCount:`(${p.ratingCount})`,bought:`${p.bought} купили`,price:number(p.price),installment:`${number(Math.ceil(p.price/4))} ₽`,schedule:`4 платежа по ${number(Math.ceil(p.price/4))} ₽ раз в 2 недели`,description:p.description||p.name};
  root.querySelectorAll('[data-market-field]').forEach(n=>{if(n.dataset.marketField==='installment')n.innerHTML=`<span class="f111">${number(Math.ceil(p.price/4))}</span><span class="f113"> ₽</span>`;else n.textContent=values[n.dataset.marketField];});
  root.querySelector('.updated-review-score p').textContent=p.rating.toFixed(1);
  root.querySelector('.updated-review-counts p').textContent=`${p.ratingCount} оценок`;
  root.querySelector('.updated-review-counts p+p').textContent='';
  selectTab(0);sync();scroller.scrollTop=0;
  history.pushState({...history.state,marketProduct:p.id},'',`#market-product/${p.id}`);
  root.querySelector('[data-market-action="back"]').focus({preventScroll:true});
  void animateFrom(root,{transform:'translateX(100%)'},{transform:'translateX(0)'},540,'cubic-bezier(.22,1,.36,1)').then(()=>{root.style.transform='none';root.dataset.state='open';});
 }
 function selectTab(index){
  root.querySelectorAll('[data-market-tab]').forEach((n,i)=>{n.classList.toggle('about-tab-active',i===index);n.setAttribute('aria-selected',i===index);});
  root.querySelector('.about-copy').textContent=index===0?(current?.description||current?.name||''):`${current?.name||''}. Растворимый кофе; упаковка и масса указаны в названии товара.`;
 }
 root.addEventListener('click',e=>{
  const tab=e.target.closest('[data-market-tab]');if(tab){selectTab(Number(tab.dataset.marketTab));return;}
  const action=e.target.closest('[data-market-action]')?.dataset.marketAction;if(!action)return;
  if(action==='back'||action==='search'){close();return;}
  if(action==='cart'){close({immediate:true,fromHistory:true});onCart();return;}
  if(['add','plus','minus','buy'].includes(action)){cart.setQuantity(current.id,Math.min(current.stock,Math.max(0,cart.quantity(current.id)+(action==='minus'?-1:1))));onChange(current.id);sync();}
 });
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
 addEventListener('popstate',()=>{if(!root.hidden&&history.state?.marketProduct!==current?.id)close({fromHistory:true});});
 return {open,close,sync,get isOpen(){return !root.hidden;}};
}
