// Catalog facts are preserved; descriptions and nutrition are explicit demo data.
import {DEMO_PRODUCT_CONTENT} from './product-demo-content.js?v=50';
const catalogSource = Object.freeze({
  kind: 'previous-prototype',
  file: 'prototypes/lavka-catalog-cart/dist/model.js',
  fields: ['name', 'brand', 'format', 'size'],
});
const storefrontSource = Object.freeze({
  kind: 'previous-prototype',
  file: 'prototypes/lavka-catalog-cart/references/product-images.json',
  url: 'https://market.yandex.ru/business--yandex-lavka/163880634',
  fields: ['name', 'brand', 'size', 'image'],
});
const coffeeSource = Object.freeze({
  kind: 'figma-design',
  fileKey: 'VRjDSgivBz1jQT7fmhCZ3I',
  nodeId: '44:6668',
  url: 'https://www.figma.com/design/VRjDSgivBz1jQT7fmhCZ3I?node-id=44-6668',
  fields: ['title', 'subtitle'],
});

const row = (label, value) => Object.freeze({label, value});
const details = (content, source = catalogSource) => Object.freeze({
  ingredients: null,
  nutrition: null,
  reviews: null,
  provenance: Object.freeze([source]),
  ...content,
  characteristics: Object.freeze(content.characteristics || []),
});

const SOURCE_DETAILS = Object.freeze({
  coffee: details({
    brand: 'Monarch',
    title: 'Кофе Monarch Original',
    subtitle: 'лимитированный, стеклянная банка, 95 г',
    description: 'Кофе Monarch Original из лимитированной серии. Стеклянная банка, 95 г.',
    characteristics: [row('Бренд', 'Monarch'), row('Серия', 'Original'), row('Упаковка', 'Стеклянная банка'), row('Вес', '95 г')],
  }, coffeeSource),
  croissant: details({
    brand: 'Братья Караваевы',
    title: 'Круассан с ветчиной и сыром',
    subtitle: '«Братья Караваевы»',
    description: 'Круассан с ветчиной и сыром «Братья Караваевы».',
    characteristics: [row('Бренд', 'Братья Караваевы'), row('Вид', 'Круассан'), row('Начинка', 'Ветчина и сыр')],
  }),
  eggs: details({
    brand: null,
    title: 'Яйца куриные, отборной категории С0',
    subtitle: '10 штук в упаковке, 620 г',
    description: 'Куриные яйца отборной категории С0. В упаковке 10 штук, 620 г.',
    characteristics: [row('Вид', 'Куриные яйца'), row('Категория', 'Отборная, С0'), row('Количество', '10 шт.'), row('Вес', '620 г')],
  }),
  milk: details({
    brand: 'Parmalat',
    title: 'Молоко безлактозное Parmalat Comfort',
    subtitle: '1,8%, ультрапастеризованное',
    description: 'Безлактозное ультрапастеризованное молоко Parmalat Comfort жирностью 1,8%.',
    characteristics: [row('Бренд', 'Parmalat'), row('Серия', 'Comfort'), row('Жирность', '1,8%'), row('Обработка', 'Ультрапастеризованное'), row('Особенность', 'Безлактозное')],
  }),
  shampoo: details({
    brand: 'Matrix',
    title: 'Шампунь Matrix Mega Sleek',
    subtitle: 'для гладкости волос, 1000 мл',
    description: 'Шампунь Matrix Mega Sleek для гладкости волос. Для всех типов волос, объём 1000 мл.',
    characteristics: [row('Бренд', 'Matrix'), row('Серия', 'Mega Sleek'), row('Тип волос', 'Для всех типов'), row('Объём', '1000 мл')],
  }),
  potatoes: details({
    brand: null,
    title: 'Картофель «Белый ранний»',
    subtitle: '1 кг',
    description: 'Картофель «Белый ранний», упаковка 1 кг.',
    characteristics: [row('Наименование', 'Белый ранний'), row('Вес', '1 кг')],
  }, storefrontSource),
  bread: details({
    brand: 'Коломенское',
    title: 'Батон Коломенское «Нарезной»',
    subtitle: '200 г',
    description: 'Батон Коломенское «Нарезной», 200 г.',
    characteristics: [row('Бренд', 'Коломенское'), row('Вид', 'Батон «Нарезной»'), row('Вес', '200 г')],
  }, storefrontSource),
  'sour-cream': details({
    brand: 'Простоквашино',
    title: 'Сметана Простоквашино',
    subtitle: '15%, 300 г',
    description: 'Сметана Простоквашино жирностью 15%, 300 г.',
    characteristics: [row('Бренд', 'Простоквашино'), row('Жирность', '15%'), row('Вес', '300 г')],
  }, storefrontSource),
  banana: details({
    brand: null,
    title: 'Банан',
    subtitle: '1 шт.',
    description: 'Банан, 1 штука.',
    characteristics: [row('Вид', 'Банан'), row('Количество', '1 шт.')],
  }, storefrontSource),
  dill: details({
    brand: null,
    title: 'Укроп',
    subtitle: '50 г',
    description: 'Укроп, 50 г.',
    characteristics: [row('Вид', 'Укроп'), row('Вес', '50 г')],
  }, storefrontSource),
  chickenburger: details({
    brand: 'Есть Горячее',
    title: 'Чикенбургер «Есть Горячее»',
    subtitle: '120 г',
    description: 'Чикенбургер «Есть Горячее», 120 г.',
    characteristics: [row('Бренд', 'Есть Горячее'), row('Вид', 'Чикенбургер'), row('Вес', '120 г')],
  }, storefrontSource),
  'green-beans': details({
    brand: 'Из Лавки',
    title: 'Фасоль стручковая резаная',
    subtitle: '«Из Лавки», 400 г',
    description: 'Резаная стручковая фасоль «Из Лавки», 400 г.',
    characteristics: [row('Бренд', 'Из Лавки'), row('Вид', 'Стручковая фасоль'), row('Форма', 'Резаная'), row('Вес', '400 г')],
  }, storefrontSource),
  kinder: details({
    brand: 'Kinder',
    title: 'Пирожное Kinder «Молочный ломтик»',
    subtitle: '28 г',
    description: 'Пирожное Kinder «Молочный ломтик», 28 г.',
    characteristics: [row('Бренд', 'Kinder'), row('Наименование', 'Молочный ломтик'), row('Вес', '28 г')],
  }, storefrontSource),
  'orange-nectar': details({
    brand: 'Добрый',
    title: 'Нектар Добрый «Апельсин»',
    subtitle: '1 л',
    description: 'Апельсиновый нектар Добрый, 1 л.',
    characteristics: [row('Бренд', 'Добрый'), row('Вид', 'Нектар'), row('Вкус', 'Апельсин'), row('Объём', '1 л')],
  }, storefrontSource),
  'tomato-paste': details({
    brand: 'Из Лавки',
    title: 'Томатная паста «Из Лавки»',
    subtitle: '70 г',
    description: 'Томатная паста «Из Лавки», 70 г.',
    characteristics: [row('Бренд', 'Из Лавки'), row('Вид', 'Томатная паста'), row('Вес', '70 г')],
  }, storefrontSource),
});

export const PRODUCT_DETAILS = Object.freeze(Object.fromEntries(Object.entries(SOURCE_DETAILS).map(([id,content])=>[id,Object.freeze({...content,...DEMO_PRODUCT_CONTENT[id],provenance:Object.freeze([...content.provenance,{kind:'user-requested-demo',date:'2026-10-05',fields:['description','nutrition']}])})])));

export function productDetails(product) {
  if (!product || typeof product.id !== 'string') throw new TypeError('Expected a catalog product');
  return PRODUCT_DETAILS[product.id] || details({
    brand: null,
    title: product.name,
    subtitle: '',
    description: product.name,
    nutrition: product.nutrition || null,
    characteristics: [],
  }, Object.freeze({kind: 'catalog-model', fields: ['name']}));
}
