// Own semantic milestones, grouped retrospectively from this prototype history.
// Separate from Sites deployments; show the latest release and keep older entries here.
export const prototypeVersions = [
  {
    "version": "1.4",
    "date": "2026-11-30",
    "changes": [
      "Версия для телефона без рамки",
      "Лавка открывается по умолчанию",
      "Публикация на GitHub Pages",
      "Прокрутка страницы и таббар у нижнего края",
      "Тёмная верхняя область на телефоне"
    ]
  },
  {
    "version": "1.3",
    "date": "2026-11-26",
    "changes": [
      "Тогл «Выход в навбаре»",
      "Шапка и форматы Лавки",
      "Количество товаров",
      "Блок Лавки в корзине",
      "Сниппеты в обзорах",
      "Сквозной навбар с Ghost-кнопками",
      "Уточнены иконки, аватар и отступы",
      "История версий прототипа",
      "Ускорена загрузка шрифтов, фото и обзоров"
    ]
  },
  {
    "version": "1.2",
    "date": "2026-11-25",
    "changes": [
      "Glass и выход снизу по умолчанию",
      "Раздельный возврат из поиска и рекламы",
      "Обновлённый таббар Маркета",
      "Панель добавленного товара",
      "Яркий счётчик корзины",
      "Компактный поиск при прокрутке",
      "Сброс прототипа с очисткой пути"
    ]
  },
  {
    "version": "1.1",
    "date": "2026-11-18",
    "changes": [
      "Поиск отдельной страницей",
      "Сохранение выдачи при смене таба",
      "Поиск из избранного и корзины",
      "Кнопка сброса на стенде",
      "Десять видов молока в Лавке"
    ]
  }
];

export function renderPrototypeHistory(container) {
  if (!container) return;
  const fragment = document.createDocumentFragment();
  for (const release of prototypeVersions.slice(0, 1)) {
    const entry = document.createElement('section');
    entry.className = 'prototype-version';
    const heading = document.createElement('h2');
    heading.textContent = `Версия ${release.version}`;
    const list = document.createElement('ul');
    for (const text of release.changes.slice(0, 5)) {
      const item = document.createElement('li');
      item.textContent = text;
      list.append(item);
    }
    entry.append(heading, list);
    if (release.changes.length > 5) {
      const more = document.createElement('p');
      more.className = 'prototype-version-more';
      more.textContent = '…';
      more.setAttribute('aria-label', 'Были и другие изменения');
      entry.append(more);
    }
    fragment.append(entry);
  }
  container.replaceChildren(fragment);
}
