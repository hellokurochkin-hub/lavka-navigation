export const DEFAULT_QUERY='кроссовки nike';
export const ROWS_AFTER_SHELF=4;
export const INITIAL_SHELF_Y=404;
export function searchState({scrollTop,query,focused=false,navigationVisible=false,measuredWidth=0,availableWidth=265}) {
  return {scrolled:scrollTop>8&&!focused&&!navigationVisible,long:measuredWidth>availableWidth-40,query};
}
export function reviewIndex(value,length) {
  const index=Number(value);
  return Number.isInteger(index)&&index>=0&&index<length?index:0;
}
export function matchesProduct(product,query) {
  const normalize=s=>s.toLowerCase().replaceAll('найк','nike').replaceAll('ё','е');
  return normalize(query).trim().split(/\s+/).every(word=>normalize(product.title).includes(word));
}

export const HOME_ROWS=20;
export const HOME_COLUMNS=2;
export const HOME_ROWS_BEFORE_SHELF=4;
export function screenFromSearch(search){return new URLSearchParams(search).get('screen')==='home'?'home':'serp';}

// The colored hero must leave first; reveal controls over the following toolbar-height of travel.
export function homeHeaderProgress(scrollTop,feedStart,statusHeight,toolbarHeight=54){
 return Math.max(0,Math.min(1,(scrollTop-(feedStart-statusHeight))/toolbarHeight));
}
