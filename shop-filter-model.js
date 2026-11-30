export const emptyShopFilters=()=>({types:[],brands:[],deliveries:[],min:'',max:'',inStock:false,pay:false});
const types=[[/ноутбук/i,'Ноутбуки'],[/смартфон|телефон/i,'Смартфоны'],[/наушники|колонка|саундбар/i,'Аудио'],[/телевизор/i,'Телевизоры'],[/молоко/i,'Молоко'],[/сыр\b|сыр /i,'Сыры'],[/чехол/i,'Чехлы'],[/кабель|пауэрбанк|заряд/i,'Аксессуары'],[/фен|стайлер/i,'Фены и стайлеры']];
export function shopProductType(product){return types.find(([pattern])=>pattern.test(product.name))?.[1]||'Другие товары';}
export function shopFilterOptions(products){
 const unique=values=>[...new Set(values.filter(Boolean))];
 return {types:unique(products.map(shopProductType)),brands:unique(products.map(p=>p.brand)),deliveries:unique(products.map(p=>p.delivery)),min:Math.min(...products.map(p=>p.price)),max:Math.max(...products.map(p=>p.price))};
}
export function hasShopFilters(f){return ['types','brands','deliveries'].some(k=>f[k]?.length)||f.min!==''||f.max!==''||f.inStock||f.pay;}
export function validShopPriceRange(f){return (f.min===''||Number(f.min)>=0)&&(f.max===''||Number(f.max)>=0)&&(f.min===''||f.max===''||Number(f.min)<=Number(f.max));}
export function applyShopFilters(products,f=emptyShopFilters()){
 if(!validShopPriceRange(f))return [];
 return products.filter(p=>(!f.types.length||f.types.includes(shopProductType(p)))&&(!f.brands.length||f.brands.includes(p.brand))&&(!f.deliveries.length||f.deliveries.includes(p.delivery))&&(f.min===''||p.price>=Number(f.min))&&(f.max===''||p.price<=Number(f.max))&&(!f.inStock||p.stock>0)&&(!f.pay||p.hasPay!==false));
}
