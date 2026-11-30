// Adapted from the approved “Градусник” prototype: dist/motion.js and dist/app.js.
export const MOTION = Object.freeze({
  easing: 'cubic-bezier(.4,0,.2,1)',
  // Shared meter: 400 ms within a tier, at most 800 ms across a paid threshold.
  fill: 400, stage: 460, text: 390, morph: 490,
  meterColor: 260, meterFade: 200,
  // Cart layout/copy changes run alongside the next fill, without a blank frame.
  cartLayout: 260, cartCopy: 160,
  panel: 520, sheetOpen: 480, sheetClose: 360,
});
const active = new WeakMap();
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function cancelMotion(element) {
  const current = active.get(element);
  if (!current) return;
  const computed = getComputedStyle(element);
  for (const key of current.keys) element.style[key] = computed[key];
  active.delete(element);
  current.animation.cancel();
}

export async function animateFrom(element, from, to, duration, easing=MOTION.easing) {
  cancelMotion(element);
  if (reducedMotion()) { Object.assign(element.style, to); return true; }
  Object.assign(element.style, from);
  const animation = element.animate([from, to], {duration, easing, fill:'both'});
  active.set(element, {animation, keys:Object.keys(to)});
  try {
    await animation.finished;
    if (active.get(element)?.animation !== animation) return false;
    Object.assign(element.style, to);
    active.delete(element);
    animation.cancel();
    return true;
  } catch { return false; }
}

export function animateTo(element, to, duration, easing=MOTION.easing) {
  const style = getComputedStyle(element);
  const from = Object.fromEntries(Object.keys(to).map(key => [key, style[key]]));
  return animateFrom(element, from, to, duration, easing);
}

// Computed transforms are matrices. A zero-scale matrix is singular, so mixing
// it with scaleX() makes browsers interpolate discretely. Keep both keyframes
// as scaleX(), including zero, and retarget from the currently painted value.
export function animateProgress(element, value, {duration=MOTION.fill,reveal=false}={}) {
  const style=getComputedStyle(element),transform=style.transform;
  const from=transform==='none'?1:new DOMMatrixReadOnly(transform).a;
  const to=Math.max(0,Math.min(1,value));
  const opacity=reveal?'0':style.opacity;
  return animateFrom(element,{transform:`scaleX(${from})`,opacity},{transform:`scaleX(${to})`,opacity:'1'},Math.abs(from-to)<.00001&&opacity==='1'?0:duration);
}

export async function fadeText(element, text) {
  if (element.dataset.nextText === text || (element.dataset.nextText === undefined && element.textContent === text)) return;
  element.dataset.nextText = text;
  if (!await animateTo(element, {opacity:'0'}, MOTION.text/2)) return;
  if (element.dataset.nextText !== text) return;
  element.textContent = text;
  await animateTo(element, {opacity:'1'}, MOTION.text/2);
}

export function animateHeight(element, before) {
  cancelMotion(element);
  element.style.height = '';
  const after = element.offsetHeight;
  if (Math.abs(after-before) < 1) return;
  void animateFrom(element, {height:before+'px'}, {height:after+'px'}, MOTION.panel)
    .then(finished => { if(finished) element.style.height=''; });
}
