import {patchMarkup} from './dom-patch.js';
import {animateFrom,animateTo,cancelMotion} from './product-motion.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const number=value=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(value);
const value=(amount,strike=false)=>`<span class="price-detail-value${strike?' price-detail-strike':''}"><b>${number(amount)}</b><small>₽</small></span>`;

// Use the current offer; missing regular prices do not imply a fabricated discount.
export function priceBreakdown(product){
  const price=product.price;
  const regularPrice=Math.max(price,Number.isFinite(product.regularPrice)?product.regularPrice:price);
  const discount=regularPrice-price;
  return {price,regularPrice,discount,discountPercent:regularPrice?Math.round(discount/regularPrice*100):0};
}

export function createPriceDetails({getHost,getScale,cart,onChange,controls,requestClose}){
  let layer=null,panel=null,underlay=null,opener=null,product=null,closing=false,drag=null,dragged=false,dismissRequested=false;
  function dismiss(){if(closing||dismissRequested)return;dismissRequested=true;requestClose();}
  function sync(){
    if(!layer)return;
    const action=document.activeElement?.hasAttribute('data-km-minus')?'minus':'plus';
    const focused=panel.contains(document.activeElement)&&document.activeElement?.matches('[data-km-plus],[data-km-minus]');
    patchMarkup(panel.querySelector('.price-details-actions'),controls());
    if(focused)(panel.querySelector(`[data-km-${action}]:not(:disabled)`)||panel.querySelector('[data-km-minus]'))?.focus({preventScroll:true});
  }
  function destroy({focus=true}={}){
    if(!layer)return;
    cancelMotion(panel);cancelMotion(layer.querySelector('.price-details-backdrop'));
    layer.remove();layer=null;panel=null;drag=null;closing=false;dismissRequested=false;
    if(underlay?.isConnected)underlay.inert=false;
    if(focus&&opener?.isConnected)opener.focus({preventScroll:true});
    underlay=null;opener=null;product=null;
  }
  async function close({immediate=false,focus=true}={}){
    if(!layer)return;
    if(immediate){destroy({focus});return;}
    if(closing)return;
    closing=true;panel.dataset.state='closing';
    const current=layer;
    await Promise.all([animateTo(panel,{transform:'translateY(100%)'},380,'cubic-bezier(.4,0,.7,.2)'),animateTo(layer.querySelector('.price-details-backdrop'),{opacity:'0'},380,'ease-in-out')]);
    if(layer===current)destroy({focus});
  }
  function open({item,surface,trigger}){
    if(layer)return;
    product=item;underlay=surface;opener=trigger;underlay.inert=true;closing=false;dismissRequested=false;
    const data=priceBreakdown(item);
    layer=document.createElement('div');layer.className='price-details-overlay';
    layer.innerHTML=`<div class="price-details-backdrop"></div><section class="price-details-sheet" role="dialog" aria-modal="true" aria-labelledby="price-details-title" data-node-id="83:30365" data-state="opening"><header class="price-details-header"><div class="price-details-grab" data-price-drag aria-hidden="true"><span></span></div><h2 id="price-details-title">Детали цены</h2><button type="button" class="price-details-close" data-price-close aria-label="Закрыть детали цены"><img src="assets/km/3269b.svg" width="16" height="16" alt=""></button></header><div class="price-details-body" data-native-scroll><section class="price-details-summary"><h3>${escape(item.name)}</h3><div><div class="price-details-options"><div class="price-details-option price-details-pay"><div class="price-details-amount">${value(data.price)}</div><div class="price-details-pay-label"><span><img src="assets/km/53d2d.svg" width="16" height="16" alt=""><span>Пэй</span></span><span class="price-details-open-label"> • Открыть</span></div></div><div class="price-details-option price-details-regular"><div class="price-details-amount">${value(data.regularPrice)}</div><span class="price-details-without">без карты</span></div></div><dl class="price-details-lines"><div><dt>Обычная цена</dt><dd>${value(data.regularPrice,data.discount>0)}</dd></div><div><dt>Скидка ${data.discountPercent}<small>%</small></dt><dd><span class="price-details-minus">−</span>${value(data.discount)}</dd></div></dl></div></section></div><div class="price-details-actions"></div><div class="home-indicator" aria-hidden="true"><span></span></div></section>`;
    getHost().append(layer);panel=layer.querySelector('.price-details-sheet');sync();
    const curtain=layer.querySelector('.price-details-backdrop');
    layer.addEventListener('click',event=>{
      event.stopPropagation();if(closing||dragged){dragged=false;return;}
      if(event.target===curtain||event.target.closest('[data-price-close]')){dismiss();return;}
      const button=event.target.closest('[data-km-plus],[data-km-minus]');
      if(button){const delta=button.hasAttribute('data-km-plus')?1:-1;cart.setQuantity(product.id,Math.max(0,Math.min(product.stock,cart.quantity(product.id)+delta)));onChange(product.id);sync();}
    });
    layer.addEventListener('keydown',event=>{
      event.stopPropagation();
      if(event.key==='Escape'){event.preventDefault();dismiss();}
      if(event.key==='Tab'){
        const buttons=[...panel.querySelectorAll('button:not(:disabled)')];
        if(event.shiftKey&&document.activeElement===buttons[0]){event.preventDefault();buttons.at(-1).focus();}
        else if(!event.shiftKey&&document.activeElement===buttons.at(-1)){event.preventDefault();buttons[0].focus();}
      }
    });
    layer.addEventListener('pointerdown',event=>{
      event.stopPropagation();if(closing||event.button!==0||!event.isPrimary||!event.target.closest('[data-price-drag]'))return;
      drag={id:event.pointerId,start:event.clientY,moving:false};dragged=false;
    });
    layer.addEventListener('pointermove',event=>{
      if(!drag||drag.id!==event.pointerId)return;event.stopPropagation();
      const distance=(event.clientY-drag.start)/(getScale()||1);
      if(!drag.moving){if(distance<6)return;cancelMotion(panel);cancelMotion(curtain);drag.offset=new DOMMatrixReadOnly(getComputedStyle(panel).transform).m42;drag.moving=true;dragged=true;panel.setPointerCapture(event.pointerId);panel.dataset.state='dragging';}
      event.preventDefault();const offset=Math.max(0,drag.offset+distance*.72);panel.style.transform=`translateY(${offset}px)`;curtain.style.opacity=String(Math.max(.15,1-offset/panel.clientHeight));
    },{passive:false});
    const release=(event,cancelled=false)=>{
      event.stopPropagation();if(!drag||drag.id!==event.pointerId)return;const moved=drag.moving,distance=(event.clientY-drag.start)/(getScale()||1);drag=null;if(!moved)return;
      if(panel.hasPointerCapture(event.pointerId))panel.releasePointerCapture(event.pointerId);
      if(!cancelled&&distance>Math.max(120,panel.clientHeight*.3))dismiss();
      else{const current=panel;void animateTo(current,{transform:'translateY(0)'},460,'cubic-bezier(.22,1,.36,1)').then(done=>{if(done&&current.isConnected){current.style.transform='none';current.dataset.state='open';}});void animateTo(curtain,{opacity:'1'},460,'ease-out');}
      setTimeout(()=>{dragged=false;},0);
    };
    layer.addEventListener('pointerup',release);layer.addEventListener('pointercancel',event=>release(event,true));
    const current=panel;
    void animateFrom(current,{transform:'translateY(100%)'},{transform:'translateY(0)'},520,'cubic-bezier(.22,1,.36,1)').then(done=>{if(done&&current.isConnected){current.style.transform='none';current.dataset.state='open';}});
    void animateFrom(curtain,{opacity:'0'},{opacity:'1'},400,'ease-out');
    panel.querySelector('[data-price-close]').focus({preventScroll:true});
  }
  return {open,close,sync,get isOpen(){return !!layer;}};
}
