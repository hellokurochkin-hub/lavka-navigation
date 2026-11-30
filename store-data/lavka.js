// Storefront snapshot 27.10.2026. Source: https://market.yandex.ru/business--yandex-lavka/163880634
export const LAVKA_PRODUCTS = [
  {
    "id": "lavka-papia",
    "name": "Туалетная бумага Papia Bali Flower, 3 слоя, 8 рулонов",
    "price": 209,
    "brand": "Papia",
    "stock": 99,
    "image": "assets/stores/lavka/papia.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-sugar",
    "name": "Сахар-песок Русский сахар, 1 кг",
    "price": 85,
    "brand": "Русский сахар",
    "stock": 99,
    "image": "assets/stores/lavka/sugar.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-cheese",
    "name": "Сыр Брест-Литовск Российский, 50%, 200 г",
    "price": 171,
    "brand": "Брест-Литовск",
    "stock": 99,
    "image": "assets/stores/lavka/cheese.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-chicken",
    "name": "Филе цыпленка-бройлера Троекурово, охлажденное, 0,9 кг",
    "price": 429,
    "brand": "Троекурово",
    "stock": 99,
    "image": "assets/stores/lavka/chicken.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-milk",
    "name": "Молоко Простоквашино, 2,5%, пастеризованное, 0,93 л",
    "price": 85,
    "brand": "Простоквашино",
    "stock": 99,
    "image": "assets/stores/lavka/milk.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-eggs",
    "name": "Яйца куриные, первой категории С1, 10 штук",
    "price": 86,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/eggs.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-nuggets",
    "name": "Наггетсы Мираторг, хрустящие, замороженные",
    "price": 156,
    "brand": "Мираторг",
    "stock": 99,
    "image": "assets/stores/lavka/nuggets.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  },
  {
    "id": "lavka-oil",
    "name": "Масло подсолнечное Слобода, рафинированное, 1 л",
    "price": 145,
    "brand": "Слобода",
    "stock": 99,
    "image": "assets/stores/lavka/oil.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер"
  }
];

// Ready-food collection reached from the shop: /search?businessId=163880634&sub-key=3015
LAVKA_PRODUCTS.push(...[
  {
    "id": "lavka-sitnik",
    "name": "Ситник с ветчиной и сыром Кофе Пью, 110 г",
    "price": 223,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/food-14.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер",
    "keywords": "Готовая еда Сэндвичи Кофейни"
  },
  {
    "id": "lavka-croissant",
    "name": "Круассан с ветчиной и сыром Братья Караваевы, 130 г",
    "price": 245,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/food-18.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер",
    "keywords": "Готовая еда Кофейни Выпечка Рестораны"
  },
  {
    "id": "lavka-hotdog",
    "name": "Хот-дог BBQ Есть Горячее, 190 г",
    "price": 326,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/food-19.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер",
    "keywords": "Готовая еда Сэндвичи"
  },
  {
    "id": "lavka-vareniki",
    "name": "Ленивые вареники со сливочным маслом, 200 г",
    "price": 326,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/food-21.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер",
    "keywords": "Готовая еда Завтраки"
  },
  {
    "id": "lavka-salad",
    "name": "Салат Монастырский с капустой, перцем и огурцами, 150 г",
    "price": 171,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/food-23.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер",
    "keywords": "Готовая еда Салаты"
  },
  {
    "id": "lavka-borsch",
    "name": "Борщ с курицей, большая порция, 1000 г",
    "price": 512,
    "brand": "Яндекс Лавка",
    "stock": 99,
    "image": "assets/stores/lavka/food-24.png",
    "hasPay": true,
    "delivery": "10–20 мин, курьер",
    "keywords": "Готовая еда Супы"
  }
]);
export const LAVKA_SECTIONS = [
  {
    "title": "Готовим для вас",
    "tiles": [
      {
        "title": "Кофейни",
        "query": "Кофейни",
        "image": "assets/stores/lavka/ready-0.png",
        "aspectRatio": 4.753623188405797
      }
    ]
  },
  {
    "title": "Вся готовая еда",
    "tiles": [
      {
        "title": "Собрали всё в одном месте",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-1.png",
        "aspectRatio": 4.753623188405797
      }
    ]
  },
  {
    "title": "Основное меню",
    "tiles": [
      {
        "title": "Завтраки",
        "query": "Завтраки",
        "image": "assets/stores/lavka/ready-2.png",
        "aspectRatio": 0.8641975308641975
      },
      {
        "title": "Супы и вторые блюда",
        "query": "Супы",
        "image": "assets/stores/lavka/ready-3.png",
        "aspectRatio": 0.8641975308641975
      },
      {
        "title": "Сэндвичи",
        "query": "Сэндвичи",
        "image": "assets/stores/lavka/ready-4.png",
        "aspectRatio": 0.8641975308641975
      },
      {
        "title": "Салаты и закуски",
        "query": "Салаты",
        "image": "assets/stores/lavka/ready-5.png",
        "aspectRatio": 0.8641975308641975
      },
      {
        "title": "Выпечка, десерты и напитки",
        "query": "Выпечка",
        "image": "assets/stores/lavka/ready-6.png",
        "aspectRatio": 0.8641975308641975
      }
    ]
  },
  {
    "title": "Лавка х рестораны",
    "tiles": [
      {
        "title": "Готовим вместе с ресторанами",
        "query": "Рестораны",
        "image": "assets/stores/lavka/ready-7.png",
        "aspectRatio": 4.753623188405797
      }
    ]
  },
  {
    "title": "Что-то особенное",
    "tiles": [
      {
        "title": "Наши бренды",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-8.png",
        "aspectRatio": 1.5198412698412698
      },
      {
        "title": "Другие бренды",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-9.png",
        "aspectRatio": 1.5198412698412698
      },
      {
        "title": "Здоровый рацион",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-10.png",
        "aspectRatio": 1.5198412698412698
      },
      {
        "title": "Кухни мира",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-11.png",
        "aspectRatio": 1.5198412698412698
      },
      {
        "title": "Большие порции",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-12.png",
        "aspectRatio": 1.5198412698412698
      },
      {
        "title": "Детское меню",
        "query": "Готовая еда",
        "image": "assets/stores/lavka/ready-13.png",
        "aspectRatio": 1.5198412698412698
      }
    ]
  }
];
