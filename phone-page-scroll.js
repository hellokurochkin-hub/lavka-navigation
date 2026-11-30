// On a physical phone the shop is a document, so Safari can collapse its chrome.
// Desktop and advertising sheets retain their independent scroll containers.
const ports = new Set();
let active = null, observed = false, locked = false;
const isPhone = () => document.documentElement.classList.contains('phone-preview');
const eligible = port => isPhone() && !port.root.hidden && port.root.dataset.adModal !== 'true';
const top = () => Math.max(0, window.scrollY);

function synchronize() {
  const next = [...ports].find(eligible) || null;
  if (next !== active) {
    if (active) {
      if (!locked) active.saved = top();
      active.root.removeAttribute('data-document-page');
    }
    active = next;
    locked = false;
    document.documentElement.classList.remove('phone-scroll-locked');
    document.documentElement.classList.toggle('phone-document-scroll', !!active);
    if (active) active.root.setAttribute('data-document-page', '');
    window.scrollTo({top: active?.saved || 0, behavior: 'instant'});
  }
  const shouldLock = !!active && (active.root.inert || active.element.inert);
  if (shouldLock !== locked) {
    if (shouldLock) active.saved = top();
    locked = shouldLock;
    document.documentElement.classList.toggle('phone-scroll-locked', locked);
    if (!locked && active) window.scrollTo({top: active.saved, behavior: 'instant'});
  }
}

export function createPhonePageScroll(root, element) {
  const port = {root, element, saved: element.scrollTop};
  ports.add(port);
  if (!observed) {
    observed = true;
    // Observe route/overlay state only, never scroll-driven header attributes.
    new MutationObserver(synchronize).observe(document.querySelector('#phone'), {
      subtree: true, attributes: true, attributeFilter: ['hidden', 'inert', 'data-ad-modal'],
    });
    new MutationObserver(synchronize).observe(document.documentElement, {
      attributes: true, attributeFilter: ['class'],
    });
    window.addEventListener('scroll', () => {
      if (active && !locked) active.saved = top();
    }, {passive: true});
    history.scrollRestoration = 'manual';
  }
  return {
    get scrollTop() {
      synchronize();
      return active === port ? (locked ? port.saved : top()) : isPhone() && root.dataset.adModal !== 'true' ? port.saved : element.scrollTop;
    },
    set scrollTop(value) { this.scrollTo({top: value, behavior: 'instant'}); },
    get scrollHeight() { synchronize(); return active === port ? document.documentElement.scrollHeight : element.scrollHeight; },
    get clientHeight() { return active === port ? window.innerHeight : element.clientHeight; },
    scrollTo(options) {
      synchronize();
      port.saved = Math.max(0, options.top || 0);
      if (active === port) {
        if (!locked) window.scrollTo(options);
      } else element.scrollTo(options);
    },
    addEventListener(type, callback, options) {
      element.addEventListener(type, event => { if (active !== port) callback(event); }, options);
      if (type === 'scroll') window.addEventListener(type, event => {
        if (active === port && !locked) callback(event);
      }, options);
    },
  };
}
