// Shared prototype availability; exported to the native catalog as well.
export const PRODUCT_DETAILS_ENABLED = false;

export const isShopCollectionTab = tab => ['discounts', 'favorites', 'cart'].includes(tab);

export const isLavkaStore = id => id === 'lavka' || id === 'market-163880634';

export function isShopTabAvailable(tab, {arrowExit = false, closeExit = false, darkSections = false, storeID} = {}) {
  if (tab === 'discounts' && isLavkaStore(storeID)) return false;
  if (darkSections && isShopCollectionTab(tab)) return true;
  if (tab === 'catalog' || tab === 'reviews') return true;
  if (tab === 'favorites' || tab === 'cart') return arrowExit || closeExit;
  return false;
}
