// The Lavka foundation is unchanged. This adapter only adds product navigation.
export function setupProductEntry({productSheet,productById,openMarketProduct}) {
  const grid=document.querySelector('#product-grid');
  function labelCards(){
    for(const card of grid.children){
      card.tabIndex=0;
      card.setAttribute('role','button');
      card.setAttribute('aria-label',`Открыть карточку: ${productById(card.dataset.product).name}`);
      card.setAttribute('aria-haspopup','dialog');
    }
  }
  labelCards();
  new MutationObserver(labelCards).observe(grid,{childList:true});
  document.addEventListener('click',event=>{
    if(event.target.closest('button,input,a,[role="checkbox"]'))return;
    const card=event.target.closest('#product-grid [data-product]');
    const cartItem=event.target.closest('[data-cart-product]');
    const cartLink=event.target.closest('.cart-image,.cart-item-name');
    if(card)productSheet.open(card.dataset.product,card);
    else if(cartItem&&cartLink){const p=productById(cartItem.dataset.cartProduct);if(p?.isLavka===false)openMarketProduct(p,cartLink);else productSheet.open(p.id,cartLink);}
  });
  grid.addEventListener('keydown',event=>{
    if(event.target.matches('[data-product]')&&['Enter',' '].includes(event.key)){
      event.preventDefault();productSheet.open(event.target.dataset.product,event.target);
    }
  });
  const id=new URL(location.href).searchParams.get('product')||location.hash.match(/^#product\/([^/]+)/)?.[1];
  if(id&&productById(id)){
    history.replaceState(null,'',`${location.pathname}${location.search}#catalog`);
    productSheet.open(id);
  }
}
