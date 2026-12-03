/* Ancien planneur fermé : ce service worker efface son propre cache et se désinstalle.
   Il ne touche pas au cache de Bifröst (bifrost-*). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith('planneur-')).map(k => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach(c => { if (!new URL(c.url).pathname.includes('/bifrost/')) c.navigate('./bifrost/'); });
  })());
});
