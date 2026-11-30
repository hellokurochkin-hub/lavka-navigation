import {FABRIKA_PRODUCTS,fabrikaDetails} from './fabrika-data.js';
import {LAVKA_PRODUCTS,LAVKA_SECTIONS} from './store-data/lavka.js';
import {KANT_PRODUCTS} from './store-data/kant.js';
import {MARKET_STORE_DATA} from './market-store-data.js';
import {REQUESTED_STORE_DATA} from './requested-store-data.js';
import {ADDITIONAL_PRODUCTS} from './assortment-data.js';
import {LAVKA_MILK_PRODUCTS} from './store-data/lavka-milk.js';
const genericDetails=p=>({brand:p.brand,title:p.name,subtitle:null,description:p.name,nutrition:null,characteristics:[{label:'Бренд',value:p.brand}],reviews:null});
export const STORE_PROFILES={
 fabrika:{id:'fabrika',name:'Яндекс Фабрика',subtitle:'Техника, гаджеты и аксессуары',logo:'assets/fabrika/5b4b6.png',products:FABRIKA_PRODUCTS,details:fabrikaDetails,reviews:true,initialBanner:1,category:'Товары',stats:[['4.9','1.4М оценок'],['96.2K','заказов'],['7.4K','подписчиков'],['3 года','на Маркете']],promos:[['–10','Промокод MARKET2026','Для подписчиков · до 24.08'],['–20','Скидка ваша','Любимая категория']],
 categories:['Muted','Commo','Tuvio','Pragma'].map(name=>({name,query:name,image:'assets/fabrika/brand-'+name.toLowerCase()+'.svg'})),
 banners:[{image:'assets/stores/fabrika/shelf-1.png',title:'Как у Овечкина дома',query:''},{image:'assets/stores/fabrika/shelf-2.png',title:'Lunnen Airis 14',query:'Lunnen'},{image:'assets/stores/fabrika/shelf-3.png',title:'Матрасы Pragma',query:'Pragma'}]},
 kant:{id:'kant',name:'Кант',subtitle:'Всё для спорта и активного отдыха',logo:'assets/stores/kant/logo.png',products:KANT_PRODUCTS,details:genericDetails,category:'Спорт',
 categories:[{name:'Велоспорт',query:'Велоспорт',image:KANT_PRODUCTS[3].image},{name:'Туризм',query:'Туризм',image:KANT_PRODUCTS[4].image},{name:'Обувь',query:'Обувь',image:KANT_PRODUCTS[5].image},{name:'Одежда',query:'Одежда',image:KANT_PRODUCTS[8].image}],
 banners:[{image:'assets/stores/kant/hero.png',title:'Кант — спорт и активный отдых',query:''}]},
 lavka:{id:'lavka',name:'Яндекс Лавка',subtitle:'Продукты и всё для дома',deliveryTime:'10–20 мин',deliveryMeter:true,storefrontSections:LAVKA_SECTIONS,logo:'assets/figma/cart-imgUiSpot.png',products:LAVKA_PRODUCTS,details:genericDetails,category:'Продукты',
 stats:[['4.8','660.5K оценок'],['2.6M','заказов'],['83.7K','подписчиков'],['2 года','на Маркете']],promos:[],
 categories:[{name:'Молочное',query:'Молоко',image:LAVKA_PRODUCTS[4].image},{name:'Бакалея',query:'Сахар',image:LAVKA_PRODUCTS[1].image},{name:'Мясо',query:'Филе',image:LAVKA_PRODUCTS[3].image},{name:'Для дома',query:'бумага',image:LAVKA_PRODUCTS[0].image}],banners:[{image:'assets/stores/lavka/groceries-banner.png',title:'Продукты и не только',query:'Продукты',aspectRatio:316/104},{image:'assets/stores/lavka/ready-banner.png',title:'Готовая еда',query:'Готовая еда',aspectRatio:316/104}]},
 ...Object.fromEntries(Object.entries({...MARKET_STORE_DATA,...REQUESTED_STORE_DATA}).map(([id,profile])=>[id,{...profile,details:genericDetails}]))
};
// Figma 2399:17096: both Fabrika routes use the same shop description.
STORE_PROFILES['market-83022309'].subtitle=STORE_PROFILES.fabrika.subtitle;
// Keep original card identities/order and append the same assortment on web/iOS.
for (const [id, products] of Object.entries(ADDITIONAL_PRODUCTS)) {
 STORE_PROFILES[id].products = [...STORE_PROFILES[id].products, ...products];
}
// Figma 2364:90550, shared by both design branches and both Lavka routes.
const lavkaServiceTiles = [
 {title:'Продукты\nи не только',query:'Продукты',image:'assets/lavka-flow-2026-10-28/groceries.png'},
 {title:'Готовая еда',query:'Готовая еда',image:'assets/lavka-flow-2026-10-28/ready-meals.png'},
 {title:'Доставка\nиз магазинов',query:'',image:'assets/lavka-flow-2026-10-28/stores.png'}
];
for (const id of ['lavka','market-163880634']) {
 STORE_PROFILES[id].products.push(...LAVKA_MILK_PRODUCTS.map(product=>({...product,id:`${id}-milk-${product.sourceId}`})));
 Object.assign(STORE_PROFILES[id], {subtitle:'Продукты и всё для дома', banners:[], storefrontSections:[], serviceTiles:lavkaServiceTiles, deliveryMeter:true, deliveryTime:'40–60 мин', deliveryTrustTime:'40–60 мин'});
}
// Preserve the previous fixtures separately from the refreshed public snapshots.
export const LEGACY_STORE_IDS=['fabrika','multiplayer','laminat','mvideo','rivegauche','resurs','lavka'];
export const REQUESTED_STORE_IDS=Object.keys(REQUESTED_STORE_DATA);
export const PRIMARY_STORE_IDS=['market-83022309','market-924574','market-163880634','market-119485579'];
export const STAND_STORE_GROUPS=[
 {id:'requested',title:'Основные магазины',storeIDs:PRIMARY_STORE_IDS},
 {id:'previous',title:'Другие магазины',storeIDs:[...REQUESTED_STORE_IDS.filter(id=>!PRIMARY_STORE_IDS.includes(id)),...LEGACY_STORE_IDS.filter(id=>!['fabrika','lavka','mvideo'].includes(id))]}
];
// Keep legacy routes and their saved state available without duplicate picker rows.
export const STAND_STORE_IDS=[...REQUESTED_STORE_IDS,...LEGACY_STORE_IDS];
