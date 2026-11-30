import { smoothLogoPath } from './smooth-logo-path.js?v=20261117-7';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Verified local asset backgrounds. Colored logos already separate from white UI.
const lightLogos = new Set([
  'assets/stores/laminat/logo.jpg', 'assets/stores/mvideo/logo.jpg', 'assets/stores/resurs/logo.jpg',
  ...['216674363','858299','119485579','750154','892410','1001084','183049902'].map(id => `assets/store-roster/${id}/logo.jpg`)
]);
export const logoHasLightBackground = src => lightLogos.has(src);
let logoFilterId = 0;
// These three source logos have colored counters rather than white ones.
const inkLevels = {
  'assets/store-roster/924574/logo.jpg': [2, 4.2],
  'assets/store-roster/142552581/logo.jpg': [2, 2.4],
  'assets/stores/multiplayer/logo.jpg': [2, 3.4]
};
export const logoInkLevels = src => inkLevels[src] || [3, 9];

// Figma 2366:91623: 48px outer box, 1px padding, 46px image, INSIDE stroke.
// Tabbar: 22px/r5/60%; outside stroke requested on 02.11 after Figma 2429:19006.
export function shopLogo(src, size = 48, radius = 8, className = '', borderWidth, contentInset, borderAlign = 'inside', forceBorder = false) {
  borderWidth = (forceBorder || logoHasLightBackground(src)) ? (borderWidth ?? 1) : 0;
  contentInset ??= borderWidth ? 1 : 0;
  const path = smoothLogoPath(size, radius);
  const imageSize = size - contentInset * 2;
  const imagePath = smoothLogoPath(imageSize, radius);
  const outside = borderAlign === 'outside';
  const filterId = `shop-logo-ink-${++logoFilterId}`;
  const [slope, bias] = logoInkLevels(src);
  // A flat ink mask: remove white paper/counters, preserve source alpha and edges.
  // Unlike grayscale + opacity, the resulting ink is independent of brand color.
  const inkFilter = `<svg class="shop-logo-filter" width="0" height="0" aria-hidden="true"><defs><filter id="${filterId}" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${-slope} ${-slope} ${-slope} 0 ${bias}" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in" result="inkMask"/><feFlood flood-color="currentColor"/><feComposite in2="inkMask" operator="in"/></filter></defs></svg>`;
  return `<span class="shop-logo ${outside ? 'shop-logo--outside ' : ''}${escape(className)}" style="--shop-logo-size:${size}px;--shop-logo-stroke:${borderWidth * 2};--shop-logo-inset:${contentInset}px;--shop-logo-ink:url(#${filterId});--shop-logo-clip:path('${path}');${outside ? '' : `clip-path:path('${path}')`}" aria-hidden="true">${inkFilter}<span class="shop-logo-image" style="clip-path:path('${imagePath}')"><img src="${escape(src)}" width="${imageSize}" height="${imageSize}" alt=""></span><svg class="shop-logo-border" viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${path}"/></svg></span>`;
}
