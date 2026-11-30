// Local adaptation of market-live-search / Figma 2626:53954.
// One persistent panel per shop; quantities use the existing shop cart.
export function createShopCartPreview({bar,scroller,cart,productById,getContext,onChange,onBuy}){
 const panel=document.createElement('section');
 panel.className='fb-cart-preview';panel.hidden=true;
 panel.setAttribute('aria-label','Добавленный товар');
 panel.dataset.nodeId='2626:53954';
 panel.innerHTML=`<div class="fb-cart-preview-content"><img width="40" height="40" alt=""><p class="fb-cart-preview-title"></p><button type="button" data-preview="close" aria-label="Закрыть панель товара"><img src="assets/cart-preview/cross.svg" width="16" height="16" alt=""></button></div><div class="fb-cart-preview-actions"><button type="button" data-preview="buy">Купить сейчас</button><div class="fb-cart-preview-counter"><button type="button" data-preview="minus" aria-label="Уменьшить количество"><img src="assets/cart-preview/minus.svg" width="16" height="16" alt=""></button><span data-preview-count aria-live="polite" aria-atomic="true"></span><button type="button" data-preview="plus" aria-label="Увеличить количество"><img src="assets/cart-preview/plus.svg" width="16" height="16" alt=""></button></div></div>`;
 bar.insertBefore(panel,bar.querySelector('nav'));
 const image=panel.querySelector('.fb-cart-preview-content>img'),title=panel.querySelector('p'),count=panel.querySelector('[data-preview-count]'),plus=panel.querySelector('[data-preview=plus]');
 let productID=null,contextKey=null,opener=null,scrollOrigin=scroller.scrollTop;
 function sync(){
  const context=getContext(),product=productById(productID),quantity=cart.quantity(productID);
  if(productID&&(!quantity||context.key!==contextKey))productID=null;
  const visible=!!(productID&&product&&quantity&&context.enabled);
  panel.hidden=!visible;bar.classList.toggle('has-cart-preview',visible);
  if(!visible)return;
  if(image.getAttribute('src')!==product.image)image.src=product.image;
  if(image.alt!==product.name)image.alt=product.name;
  if(title.textContent!==product.name)title.textContent=product.name;
  if(count.textContent!==String(quantity))count.textContent=quantity;
  plus.disabled=quantity>=product.stock;
 }
 function hide({restoreFocus=true}={}){productID=null;sync();if(restoreFocus&&opener?.isConnected)opener.focus({preventScroll:true});}
 function show(id,trigger){
  if(!getContext().enabled)return;
  productID=id;contextKey=getContext().key;opener=trigger;scrollOrigin=scroller.scrollTop;sync();
 }
 // Dismiss on actual content movement, without moving focus back to a card.
 scroller.addEventListener('scroll',()=>{if(productID&&Math.abs(scroller.scrollTop-scrollOrigin)>1)hide({restoreFocus:false});},{passive:true});
 panel.addEventListener('click',event=>{
  const button=event.target.closest('[data-preview]');if(!button)return;
  event.stopPropagation();
  const action=button.dataset.preview;
  if(action==='close'){hide();return;}
  if(action==='buy'){onBuy(productID);return;}
  const product=productById(productID);if(!product)return;
  cart.setQuantity(productID,Math.max(0,Math.min(product.stock,cart.quantity(productID)+(action==='plus'?1:-1))));
  onChange();sync();
  if(panel.hidden&&opener?.isConnected)opener.focus({preventScroll:true});
 });
 return {show,sync,hide};
}
