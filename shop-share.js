export function shopShareData(store, href) {
  const url = new URL(href);
  if (['localhost', '127.0.0.1'].includes(url.hostname)) {
    url.protocol = 'https:'; url.hostname = 'lavka-navigation.vovakurochkin.chatgpt.site'; url.port = ''; url.pathname = '/';
  }
  url.hash = `${store.id}/catalog`;
  return {title: store.name, url: url.href};
}

// Call directly from a user gesture: Web Share must retain transient activation.
export async function shareShop(store, href, platform = navigator) {
  const data = shopShareData(store, href);
  if (typeof platform.share === 'function') {
    try { await platform.share(data); return 'shared'; }
    catch (error) { if (error.name === 'AbortError') return 'cancelled'; throw error; }
  }
  if (!platform.clipboard?.writeText) throw new Error('Sharing unavailable');
  await platform.clipboard.writeText(data.url);
  return 'copied';
}
