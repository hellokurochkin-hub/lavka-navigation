import {animateFrom,animateTo,cancelMotion} from './product-motion.js';
import {emptyShopFilters,hasShopFilters,validShopPriceRange,shopFilterOptions,applyShopFilters} from './shop-filter-model.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>new Intl.NumberFormat('ru-RU').format(value);

// Product-specific filter data inside the existing KM sheet geometry/motion.
// Figma 2584:80084: option h40, price h48, title13/14, bottom button h56.
export function createShopFilterSheet({phone,surface,storeID,onApply}){
 let layer,panel,opener,draft,initial,products,entry,closing=false,drag;
 const scale=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--device-scale'))||1;
 function destroy({focus=true}={}){
  if(!layer)return;
  cancelMotion(panel);cancelMotion(layer.querySelector('.km-backdrop'));
  layer.remove();layer=panel=null;closing=false;drag=null;surface.inert=false;
  if(focus&&opener?.isConnected&&!opener.closest('[hidden],[inert]'))opener.focus({preventScroll:true});
 }
 async function close({immediate=false,focus=true}={}){
  if(!layer)return;if(immediate){destroy({focus});return;}if(closing)return;
  closing=true;const current=layer;panel.inert=true;document.activeElement?.blur();
  await Promise.all([animateTo(panel,{transform:'translateY(100%)'},420,'cubic-bezier(.4,0,.7,.2)'),animateTo(layer.querySelector('.km-backdrop'),{opacity:'0'},420,'ease-in-out')]);
  if(layer===current)destroy({focus});
 }
 function dismiss(){if(closing)return;if(history.state?.shopFilterEntry===entry)history.back();else void close();}
 addEventListener('popstate',()=>{if(layer&&history.state?.shopFilterEntry!==entry)void close();});
 function sync(){
  const changed=hasShopFilters(draft)||hasShopFilters(initial),valid=validShopPriceRange(draft);
  panel.querySelectorAll('[data-filter-option]').forEach(button=>button.setAttribute('aria-pressed',String(draft[button.dataset.filterGroup].includes(button.dataset.filterOption))));
  panel.querySelectorAll('[data-filter-switch]').forEach(button=>{const on=draft[button.dataset.filterSwitch];button.setAttribute('aria-checked',String(on));button.querySelector('img').src=`assets/filter-sheet-2026-11-20/switch-${on?'on':'off'}.svg`;});
  const action=panel.querySelector('[data-filter-apply]');action.textContent=changed?`Показать товары · ${applyShopFilters(products,draft).length}`:'Отменить';action.dataset.primary=String(changed);action.disabled=!valid;
  panel.querySelector('[data-filter-reset]').hidden=!changed;
  panel.querySelector('.shop-filter-error').hidden=valid;
 }
 function group(key,title,values){return values.length?`<section class="shop-filter-block"><h3>${title}</h3><div class="shop-filter-options">${values.map(value=>`<button type="button" data-filter-group="${key}" data-filter-option="${esc(value)}" aria-pressed="false">${esc(value)}</button>`).join('')}</div></section>`:'';}
 function open({items,value,trigger}){
  if(layer)return;products=items;initial=structuredClone(value||emptyShopFilters());draft=structuredClone(initial);opener=trigger;
  const options=shopFilterOptions(items);surface.inert=true;document.activeElement?.blur();
  entry=`${storeID}-${Date.now()}`;history.pushState({...history.state,shopFilterEntry:entry},'',location.href);
  layer=document.createElement('div');layer.className='shop-filter-overlay';
  layer.innerHTML=`<div class="km-backdrop"></div><section class="km-sheet shop-filter-sheet" role="dialog" aria-modal="true" aria-label="Фильтры" data-node-id="2584:80084"><div class="shop-filter-drag" data-filter-drag></div><header class="shop-filter-header"><button type="button" data-filter-reset hidden>Сбросить</button><h2>Фильтры</h2><button type="button" class="shop-filter-close" data-filter-close aria-label="Закрыть фильтры"><img src="assets/close-exit/cross.svg" width="20" height="20" alt=""></button></header><form class="shop-filter-form"><div class="shop-filter-scroll" data-native-scroll>${group('types','Категория',options.types)}<section class="shop-filter-block"><h3>Цена</h3><div class="shop-filter-price"><input type="number" inputmode="numeric" min="0" step="1" aria-label="Цена от" data-filter-price="min" value="${esc(draft.min)}" placeholder="от ${Number.isFinite(options.min)?money(options.min):0} ₽"><input type="number" inputmode="numeric" min="0" step="1" aria-label="Цена до" data-filter-price="max" value="${esc(draft.max)}" placeholder="до ${Number.isFinite(options.max)?money(options.max):0} ₽"></div><p class="shop-filter-error" role="status" hidden>Цена «от» должна быть не больше цены «до»</p></section>${group('deliveries','Доставка',options.deliveries)}<section class="shop-filter-toggles">${[['inStock','Только в наличии'],['pay','Оплата с Пэй']].map(([key,label])=>`<div class="shop-filter-toggle"><span>${label}</span><button type="button" role="switch" aria-label="${label}" aria-checked="false" data-filter-switch="${key}"><img src="assets/filter-sheet-2026-11-20/switch-off.svg" width="42" height="28" alt=""></button></div>`).join('')}</section>${group('brands','Бренд',options.brands)}</div><footer class="shop-filter-footer"><button type="submit" data-filter-apply>Отменить</button></footer></form></section>`;
  phone.append(layer);panel=layer.querySelector('.shop-filter-sheet');
  if(surface.dataset.adModal==='true')panel.dataset.nested='true';
  sync();const curtain=layer.querySelector('.km-backdrop');
  layer.addEventListener('click',event=>{
   event.stopPropagation();if(closing)return;const button=event.target.closest('button');
   if(event.target===curtain||button?.hasAttribute('data-filter-close')){dismiss();return;}
   if(!button)return;
   if(button.hasAttribute('data-filter-option')){const key=button.dataset.filterGroup,value=button.dataset.filterOption;draft[key]=draft[key].includes(value)?draft[key].filter(x=>x!==value):[...draft[key],value];}
   else if(button.hasAttribute('data-filter-switch')){const key=button.dataset.filterSwitch;draft[key]=!draft[key];}
   else if(button.hasAttribute('data-filter-reset')){draft=emptyShopFilters();panel.querySelectorAll('[data-filter-price]').forEach(input=>input.value='');}
   sync();
  });
  layer.addEventListener('input',event=>{const key=event.target.dataset.filterPrice;if(key){draft[key]=event.target.value;sync();}});
  layer.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();if(!validShopPriceRange(draft))return;if(hasShopFilters(draft)||hasShopFilters(initial))onApply(structuredClone(draft));dismiss();});
  layer.addEventListener('keydown',event=>{
   event.stopPropagation();if(event.key==='Escape'){event.preventDefault();dismiss();return;}
   if(event.key==='Tab'){const controls=[...panel.querySelectorAll('button:not(:disabled),input')].filter(n=>!n.hidden&&n.getClientRects().length);if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0].focus();}}
  });
  layer.addEventListener('pointerdown',event=>{if(!closing&&event.button===0&&event.isPrimary&&event.target.closest('[data-filter-drag]'))drag={id:event.pointerId,y:event.clientY};});
  layer.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const offset=Math.max(0,(event.clientY-drag.y)/scale());if(offset<6&&!drag.moving)return;drag.moving=true;cancelMotion(panel);cancelMotion(curtain);panel.setPointerCapture(event.pointerId);event.preventDefault();panel.style.transform=`translateY(${offset*.72}px)`;curtain.style.opacity=String(Math.max(.15,1-offset/panel.clientHeight));},{passive:false});
  function release(event,cancelled=false){if(!drag||drag.id!==event.pointerId)return;const moved=drag.moving,offset=(event.clientY-drag.y)/scale();drag=null;if(!moved)return;if(panel.hasPointerCapture(event.pointerId))panel.releasePointerCapture(event.pointerId);if(!cancelled&&offset>170)dismiss();else{void animateTo(panel,{transform:'translateY(0)'},460,'cubic-bezier(.22,1,.36,1)');void animateTo(curtain,{opacity:'1'},460,'ease-out');}}
  layer.addEventListener('pointerup',release);layer.addEventListener('pointercancel',event=>release(event,true));
  const current=panel;void animateFrom(panel,{transform:'translateY(100%)'},{transform:'translateY(0)'},520,'cubic-bezier(.22,1,.36,1)').then(()=>{if(panel===current&&!closing)panel.style.transform='none';});
  void animateFrom(curtain,{opacity:'0'},{opacity:'1'},400,'ease-out');panel.querySelector('[data-filter-close]').focus({preventScroll:true});
 }
 return {open,close,dismiss,get isOpen(){return !!layer;}};
}
