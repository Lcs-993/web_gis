/* ============================================================
   SERVICE WORKER DO WEBGIS CAMPO (escopo /mobile/)

   - App e GeoJSON locais: cache primeiro, com revalidação em
     segundo plano. Abre na hora com sinal fraco ou sem sinal.
     Ao mudar VERSION, a versão nova é baixada inteira e o app
     mostra o aviso "Atualizar". A revalidação usa a
     cache HTTP do navegador (ETag), então um GeoJSON sem mudança
     não é baixado de novo.
   - Usina, fazendas e talhões: vêm do Supabase (POST, fora deste
     service worker); mobile.js guarda a última cópia no cache
     "webgis-mobile-supabase" e a usa quando não há sinal.
   - Camadas do servidor do app de campo (/api/v1/camadas/):
     rede primeiro, com limite de espera; sem resposta, usa a
     última cópia guardada.
   - Mapa-base (Esri) não é guardado.
   ============================================================ */

/* Aparece no painel Camadas do app. Aumente a cada publicação: é o que dispara o aviso de atualização. */
const VERSION = "v8";
const CACHE = `webgis-mobile-${VERSION}`;
const REMOTE_CACHE = `webgis-mobile-campo-${VERSION}`;
const REMOTE_TIMEOUT_MS = 8000;

const SHELL = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./mobile.css",
    "./mobile.js",
    "./geo.js",
    "./field-store.js",
    "./symbology.js",
    "./vendor/leaflet.css",
    "./vendor/leaflet.js",
    "./vendor/images/marker-icon.png",
    "./vendor/images/marker-icon-2x.png",
    "./vendor/images/marker-shadow.png",
    "../js/config.js",
    "../js/data/campo-api.js",
    "../js/data/supabase.js",
    "../js/data/schema.js",
    "../js/data/theme.js",
    "../js/data/values.js",
    "../js/data/ramps.js",
    "../js/map/label-anchor.js",
    "../js/map/marker-icons.js",
    "../assets/icons/ui/sprite.svg",
    "../assets/png/favcon_red_green.png",
    "../assets/sgv/icone_usina_canavieira.png",
    "../assets/icons/icon-192.png",
    "../assets/icons/icon-512.png",
    "../assets/icons/icon-maskable-192.png",
    "../assets/icons/icon-maskable-512.png"
];
/* Usina, fazendas e talhões vêm do Supabase (mobile.js guarda a última cópia em "webgis-mobile-supabase"). */
const DATA = [
    "../geojson/coletas_demo.geojson"
];

const scopeUrl = (path) => new URL(path, self.registration.scope).href;
const PRECACHED = new Set([...SHELL, ...DATA].map(scopeUrl));

self.addEventListener("install", (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        /* "no-cache" confere cada arquivo com o servidor: sem isso, a versão nova poderia guardar cópias antigas do cache HTTP. */
        await cache.addAll([...SHELL, ...DATA].map((path) => new Request(scopeUrl(path), { cache: "no-cache" })));
        await self.skipWaiting();
    })());
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        const keep = new Set([CACHE, REMOTE_CACHE, "webgis-mobile-supabase"]);
        const keys = await caches.keys();
        await Promise.all(keys
            .filter((key) => key.startsWith("webgis-mobile-") && !keep.has(key))
            .map((key) => caches.delete(key)));
        await self.clients.claim();
    })());
});

/* O app pergunta a versão para mostrá-la no painel Camadas. */
self.addEventListener("message", (event) => {
    if (event.data === "version") event.ports[0]?.postMessage(VERSION);
});

async function cacheFirst(event, request) {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: request.mode === "navigate" });
    const refresh = fetch(request, { cache: "no-cache" })
        .then(async (response) => {
            if (response.ok) await cache.put(request, response.clone());
            return response;
        });
    if (cached) {
        event.waitUntil(refresh.catch(() => {}));
        return cached;
    }
    try {
        return await refresh;
    } catch (error) {
        if (request.mode === "navigate") {
            const shell = await cache.match(scopeUrl("./index.html"));
            if (shell) return shell;
        }
        if (request.url.endsWith(".geojson")) {
            return new Response("Dados offline ainda não foram armazenados. Abra o app conectado antes de usá-lo offline.", {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        }
        throw error;
    }
}

async function networkFirst(request) {
    const cache = await caches.open(REMOTE_CACHE);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REMOTE_TIMEOUT_MS);
    try {
        const response = await fetch(request, { signal: controller.signal });
        if (response.ok) await cache.put(request, response.clone());
        return response;
    } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET") return;
    const url = new URL(request.url);

    if (url.pathname.includes("/api/v1/camadas/")) {
        event.respondWith(networkFirst(request));
        return;
    }
    if (url.origin !== self.location.origin) return;

    const inScope = request.url.startsWith(self.registration.scope);
    if (PRECACHED.has(url.href) || (request.mode === "navigate" && inScope)) {
        event.respondWith(cacheFirst(event, request));
    }
});
