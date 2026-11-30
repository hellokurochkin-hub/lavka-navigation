// Local adapter of grid-app-k+ actions: default / active / unlike.
// Visual source: jWFyXDasOq6sDIRj1gDzor, 2040:4429 and 2040:4458.
// This is not a native Market DS import.
const urls=Object.fromEntries(['default','active','remove'].map(state=>[state,new URL(`./assets/heart-${state}.svg`,import.meta.url).href]));
export function syncSnippetFavorite(button,selected,{removable=false}={}){
 if(!button)return;
 button.setAttribute('aria-pressed',String(selected));
 const image=button.querySelector('img');
 const url=urls[removable?'remove':selected?'active':'default'];
 if(image&&image.src!==url)image.src=url;
 button.dataset.snippetFavorite=removable?'remove':selected?'active':'default';
}
