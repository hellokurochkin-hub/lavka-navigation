// Shared web/native pilot: real target-store products, 12 unique products per campaign.
const adStoreIDs = ['fabrika', 'market-83022309', 'lavka', 'market-163880634'];
export const SHOP_ADS = [
  {
    "storeIDs": adStoreIDs,
    "afterProducts": 4,
    "targetStoreID": "market-119485579",
    "id": "mvideo-laptops",
    "query": "Ноутбуки и электроника",
    "label": "Реклама: ноутбуки и электроника в М.Видео",
    "productIDs": [
      "market-119485579-4728459155",
      "market-119485579-5569694916",
      "market-119485579-5781692733",
      "market-119485579-extra-5781799399",
      "market-119485579-extra-5877645722",
      "market-119485579-extra-4342009396",
      "market-119485579-extra-5042185428",
      "market-119485579-5116559020",
      "market-119485579-extra-5640049019",
      "market-119485579-extra-232533200285663232",
      "market-119485579-extra-5709676069",
      "market-119485579-extra-6044904584"
    ]
  },
  {
    "storeIDs": adStoreIDs,
    "afterProducts": 4,
    "targetStoreID": "market-119485579",
    "id": "mvideo-tvs",
    "query": "Телевизоры и аудио",
    "label": "Реклама: телевизоры и аудио в М.Видео",
    "productIDs": [
      "market-119485579-extra-103712621804",
      "market-119485579-extra-4835058446",
      "market-119485579-extra-5745477862",
      "market-119485579-extra-4417853366",
      "market-119485579-extra-103708455156",
      "market-119485579-extra-5701551481",
      "market-119485579-extra-5225634956",
      "market-119485579-extra-5042128256",
      "market-119485579-5042197002",
      "market-119485579-extra-103514652838",
      "market-119485579-extra-103259284409",
      "market-119485579-extra-4823017823"
    ]
  }
];
export function shopAds(storeID,view='catalog') {
 return view==='catalog'?SHOP_ADS.filter(ad=>ad.storeIDs.includes(storeID)):[];
}
export function promotedProducts(storeID,query,products) {
 const key=query.trim().toLocaleLowerCase('ru');
 const ad=SHOP_ADS.find(ad=>ad.targetStoreID===storeID && ad.query.toLocaleLowerCase('ru')===key);
 return ad?ad.productIDs.map(id=>products.find(p=>p.id===id)).filter(Boolean):null;
}
