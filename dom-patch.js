// Update a retained subtree without reloading unchanged images, losing input
// values/focus, or remounting the delivery meter's SVG animation.
const key=node=>node.nodeType===1?(node.id?`#${node.id}`:node.hasAttribute('data-cart-product')?`product:${node.dataset.cartProduct}`:`${node.tagName}.${node.classList[0]||''}`):null;
function compatible(a,b){return a?.nodeType===b.nodeType&&(a.nodeType!==1||a.tagName===b.tagName);}
function patch(target,source){
  if(target.nodeType!==1){if(target.nodeValue!==source.nodeValue)target.nodeValue=source.nodeValue;return;}
  if(target.matches('.cart-delivery')&&source.matches('.cart-delivery'))return;
  for(const attr of [...target.attributes])if(!source.hasAttribute(attr.name))target.removeAttribute(attr.name);
  for(const attr of source.attributes)if(target.getAttribute(attr.name)!==attr.value)target.setAttribute(attr.name,attr.value);
  patchChildren(target,source);
}
function patchChildren(target,source){
  let cursor=target.firstChild;const used=new Set();
  for(const incoming of [...source.childNodes]){
    const identity=key(incoming);
    let retained=identity?[...target.childNodes].find(node=>!used.has(node)&&key(node)===identity&&compatible(node,incoming)):compatible(cursor,incoming)&&!key(cursor)?cursor:null;
    if(retained){if(retained!==cursor)target.insertBefore(retained,cursor);patch(retained,incoming);}
    else{retained=incoming.cloneNode(true);target.insertBefore(retained,cursor);}
    used.add(retained);cursor=retained.nextSibling;
  }
  while(cursor){const next=cursor.nextSibling;cursor.remove();cursor=next;}
}
export function patchMarkup(target,html){
  const template=document.createElement('template');template.innerHTML=html;
  patchChildren(target,template.content);
}
