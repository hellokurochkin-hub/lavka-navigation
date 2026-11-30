import {COFFEE_PRODUCTS} from './coffee-products.js';
import {RECOMMENDATION_PRODUCTS} from './recommendation-products.js';
export const PRODUCTS = Object.freeze([
{id:'croissant',name:'Круассан с ветчиной и сыром «Братья Караваевы»',price:496,regularPrice:590,image:'assets/figma/catalog-imgImage.png',stock:2},
{id:'eggs',name:'Яйца куриные, отборной категории С0, 10 штук в упаковке, 620 грамм',price:278,image:'assets/figma/catalog-imgImage1.png',stock:99},
{id:'milk',name:'Молоко безлактозное 1,8% Parmalat Comfort ультрапастеризованное',price:321,image:'assets/figma/catalog-imgImage2.png',stock:99},
{id:'shampoo',name:'Шампунь Matrix Mega Sleek, для гладкости волос, для всех типов волос, 1000 мл',summary:'Шампунь Matrix Mega Sleek, для гладких и сухих\u2028волос, 1000 мл',price:1096,regularPrice:3840,image:'assets/figma/catalog-imgImage3.png',thumbnail:'assets/figma/added-imgRectangle240661799.png',stock:99},
// Additional products from the user-selected Lavka storefront. Prices are demo values.
{"id":"potatoes","name":"Картофель «Белый ранний», 1 кг","price":329,"image":"assets/products/potatoes.png","stock":99},
{"id":"bread","name":"Батон Коломенское «Нарезной», 200 г","price":269,"image":"assets/products/bread.png","stock":99},
{"id":"sour-cream","name":"Сметана Простоквашино 15%, 300 г","price":309,"image":"assets/products/sour-cream.png","stock":99},
{"id":"banana","name":"Банан, 1 шт","price":249,"image":"assets/products/banana.png","stock":99},
{"id":"dill","name":"Укроп, 50 г","price":259,"image":"assets/products/dill.png","stock":99},
{"id":"chickenburger","name":"Чикенбургер «Есть Горячее», 120 г","price":339,"image":"assets/products/chickenburger.png","stock":99},
{"id":"green-beans","name":"Фасоль стручковая резаная «Из Лавки», 400 г","price":359,"image":"assets/products/green-beans.png","stock":99},
{"id":"kinder","name":"Пирожное Kinder «Молочный ломтик», 28 г","price":259,"image":"assets/products/kinder.png","stock":99},
{"id":"orange-nectar","name":"Нектар Добрый «Апельсин», 1 л","price":349,"image":"assets/products/orange-nectar.png","stock":99},
{"id":"tomato-paste","name":"Томатная паста «Из Лавки», 70 г","price":249,"image":"assets/products/tomato-paste.png","stock":99},
]);
export const CATALOG_ORDER=PRODUCTS.map(product=>product.id);
export const DELIVERY_TIERS=Object.freeze([{from:0,fee:299},{from:900,fee:199},{from:3000,fee:99},{from:4000,fee:0}]);
const LEGACY_COFFEE={id:'coffee',name:'Кофе Monarch Original лимитированный, стеклянная банка, 95 г',price:209,image:'assets/km/bae24.png',stock:99};
export const NAV_PRODUCTS=Object.freeze([{id:"yogurt",name:'Йогурт греческий «Савушкин» Teos, натуральный 2%, 250 г',price:79,image:"assets/navigation/favorites-27c64.png",stock:99},{id:"oil",name:'Масло подсолнечное Слобода, рафинированное, 1 л',price:132,image:"assets/navigation/favorites-29380.png",stock:99}]);
export const productById=id=>NAV_PRODUCTS.find(product=>product.id===id)||PRODUCTS.find(product=>product.id===id)||COFFEE_PRODUCTS.find(product=>product.id===id)||RECOMMENDATION_PRODUCTS.find(product=>product.id===id)||(id==='coffee'?LEGACY_COFFEE:undefined);
export const money=amount=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(amount)+' ₽';
export function searchProducts(query='') {const words=query.toLocaleLowerCase('ru').replaceAll('ё','е').trim().split(/\s+/).filter(Boolean);return PRODUCTS.filter(product=>words.every(word=>product.name.toLocaleLowerCase('ru').replaceAll('ё','е').includes(word)));}
export function deliveryFor(subtotal) {if(!Number.isFinite(subtotal)||subtotal<0)throw new RangeError('Invalid subtotal');const i=DELIVERY_TIERS.findLastIndex(tier=>subtotal>=tier.from),current=DELIVERY_TIERS[i],next=DELIVERY_TIERS[i+1];return {fee:current.fee,nextFee:next?.fee??0,remaining:next?next.from-subtotal:0,progress:next?(subtotal-current.from)/(next.from-current.from):1};}
export function createCart(lookup=productById){const quantities=new Map(),excluded=new Set();let fixedFee=null;return {
setDeliveryMode(fee=null){if(fee!==null&&(!Number.isFinite(fee)||fee<0))throw new RangeError('Invalid fixed delivery fee');fixedFee=fee;return this.snapshot();},
quantity(id){return quantities.get(id)||0;},
setQuantity(id,quantity){const product=lookup(id);if(!product||!Number.isInteger(quantity)||quantity<0||quantity>product.stock)throw new RangeError('Invalid product quantity');if(quantity)quantities.set(id,quantity);else{quantities.delete(id);excluded.delete(id);}return this.snapshot();},
toggleSelected(id){if(!quantities.has(id))throw new RangeError('Product not in cart');if(excluded.has(id))excluded.delete(id);else excluded.add(id);return this.snapshot();},
selectAll(selected){excluded.clear();if(!selected)for(const id of quantities.keys())excluded.add(id);return this.snapshot();},
clear(){quantities.clear();excluded.clear();return this.snapshot();},
snapshot(){const items=[...quantities].map(([id,quantity])=>({...lookup(id),quantity,selected:!excluded.has(id)}));const count=items.reduce((sum,item)=>sum+item.quantity,0),selectedCount=items.filter(item=>item.selected).reduce((sum,item)=>sum+item.quantity,0),subtotal=items.filter(item=>item.selected).reduce((sum,item)=>sum+item.price*item.quantity,0),delivery=fixedFee===null?deliveryFor(subtotal):{fee:fixedFee,fixedFee,nextFee:null,remaining:0,progress:1};return {items,count,selectedCount,subtotal,delivery,total:selectedCount?subtotal+delivery.fee:0};}
};}
