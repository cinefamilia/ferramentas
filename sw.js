// Service worker só do jogo de paciência (paciencia.html), para funcionar offline.
// Não mexe em mais nada do site (sheetapp.html, filmes.js etc. passam direto pela internet).
const CACHE = "paciencia-offline-v4";
const JOGO = new URL("./paciencia.html", self.location).href;

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add(JOGO)));
});

// Apaga qualquer cache antigo (inclusive o "spider-2naipes-offline-v3" que prendia o catálogo)
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Só o jogo: qualquer outro pedido segue normal, sem cache do service worker
  if (url.origin !== self.location.origin || url.pathname !== new URL(JOGO).pathname) return;

  // Internet primeiro (pega sempre a versão nova); sem conexão, usa a cópia guardada
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200) {
          const copia = res.clone();
          caches.open(CACHE).then(c => c.put(JOGO, copia));
        }
        return res;
      })
      .catch(() => caches.match(JOGO))
  );
});
