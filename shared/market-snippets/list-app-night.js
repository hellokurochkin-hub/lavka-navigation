import {PRODUCT_DETAILS_ENABLED} from '../../prototype-features.js';
// Local adapter: _list-app / list_small, Theme=Night Static.
// Figma ATlyEj1mHFxS7H5KfnHA3D / 6027:14144 + favorite overlay 6027:14145.
// Favorite and basket are separate actions; this is not native Market UIKit.
const assets=new URL('./assets/list-night/',import.meta.url).href;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,size)=>`<img src="${assets}${name}.svg" width="${size}" height="${size}" alt="">`;
function deliveryMarkup(delivery){
 if(!delivery)return '';
 const [date,...parts]=delivery.split(',');
 const details=parts.join(',').trim();
 const byClick=/по клику/i.test(details),pickup=/ПВЗ/i.test(details);
 const meta=byClick?`по клику${pickup?' · ПВЗ':''}`:details;
 return `<span class="list-snippet-delivery">${icon('delivery',12)}<b>${esc(date.trim())}</b>${meta?`<span>,&nbsp;${esc(meta)}</span>`:''}</span>`;
}
export function renderListAppNight(product,{favoriteKey=product.id,cartKey=product.id,appearance='default'}={}){
 const review=appearance==='shop-review';
 const title=product.title||`Кроссовки ${product.model}`;
 const price=Math.round(product.price).toLocaleString('ru-RU').replace(/\s/g,'\u2006');
 return `<article class="market-list-snippet${review?' market-list-snippet--shop-review':''}" ${review?'data-figma-file="SjZgmA4m7JDiV8QH7I0e29" data-figma-node="I199:35430;11087:130377;11087:119482;11087:130824" data-figma-variant="_list-app / Night Static / without Sale"':'data-figma-file="ATlyEj1mHFxS7H5KfnHA3D" data-figma-node="6027:14144" data-figma-component="4018:9993" data-figma-variant="list_small / Night Static"'}>
  <span class="list-snippet-background" data-corner-radius="13" aria-hidden="true"></span>
  <${PRODUCT_DETAILS_ENABLED?'a':'span'} class="list-snippet-main" ${PRODUCT_DETAILS_ENABLED?`href="${esc(product.priceSource)}" target="_blank" rel="noopener" aria-label="${esc(title)} — ${esc(product.shopLabel||'на Маркете')}"`:``}>
   <span class="list-snippet-gallery" data-corner-radius="7"><img src="${esc(product.productImage)}" width="80" height="80" alt="${esc(title)}"></span>
   <span class="list-snippet-copy">
    <span class="list-snippet-description"><span class="list-snippet-title">${esc(title)}</span></span>
    <span class="list-snippet-offer"><span class="list-snippet-price"><strong class="list-snippet-value"><span>${price}</span><span class="list-snippet-currency">₽</span></strong><span class="list-snippet-price-space" aria-hidden="true"> </span><span class="list-snippet-pay"><span class="list-snippet-pay-icon" aria-hidden="true"></span><span class="list-snippet-price-space" aria-hidden="true"> </span><span>Пэй</span></span></span></span>
    ${deliveryMarkup(product.delivery)}
   </span>
  </${PRODUCT_DETAILS_ENABLED?'a':'span'}>
  <button type="button" class="list-snippet-favorite" data-figma-node="${review?'2013:41266':'6027:14145'}" data-favorite="${esc(favoriteKey)}" aria-label="В избранное: ${esc(title)}" aria-pressed="false">${icon(review?'review-favorite':'favorite',24)}</button>
  <button type="button" class="basket" data-add="${esc(cartKey)}" aria-label="Добавить: ${esc(product.model||title)}"><span class="list-snippet-basket-shape" data-corner-radius="13" aria-hidden="true"><span class="list-snippet-basket-fill" data-corner-radius="11"></span></span>${icon('basket',24)}<span class="quantity count-badge" hidden></span></button>
 </article>`;
}
