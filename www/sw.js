/* Service worker: guarda os arquivos do app para funcionar sem internet.
 * Ao alterar qualquer arquivo, aumente a VERSAO para os aparelhos baixarem a nova versão. */
const VERSAO = "mare-pesca-v2.5.0";
const ARQUIVOS = [
  "./", "index.html", "manifest.webmanifest", "css/app.css",
  "js/nucleo.js", "js/mare.js", "js/astro.js", "js/clima.js", "js/dicas.js", "js/fotos.js", "js/app.js", "js/meuspontos.js",
  "data/regioes/sao-luis.js", "data/regioes/florianopolis.js", "data/regioes/sao-francisco-do-sul.js",
  "data/regioes/bertioga.js", "data/regioes/angra-dos-reis.js", "data/regioes/recife.js", "data/regioes/fortaleza.js",
  "data/regioes/canavieiras.js", "data/regioes/manaus.js", "data/regioes/barcelos.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== FOTOS).map(k => caches.delete(k)))));
  self.clients.claim();
});
const FOTOS = "pesca-fotos";   // fotos dos peixes (iNaturalist/Wikimedia): guardadas para ver sem internet
self.addEventListener("fetch", e => {
  const host = new URL(e.request.url).hostname;
  if (e.request.method === "GET" && (host === "upload.wikimedia.org" || host === "inaturalist-open-data.s3.amazonaws.com" || host === "static.inaturalist.org" || (host === "commons.wikimedia.org" && e.request.url.includes("Special:FilePath")))) {
    e.respondWith(caches.open(FOTOS).then(c => c.match(e.request).then(r => r || fetch(e.request).then(resp => {
      if (resp.ok || resp.type === "opaque") c.put(e.request, resp.clone());
      return resp;
    }))));
    return;
  }
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
