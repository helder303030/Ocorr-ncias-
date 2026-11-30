importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

const CACHE_NAME = "sentinela-cache-v1";
const BASE_PATH = "/Ocorr-ncias-/";
const ICON_PATH = "icone-de-distintivo-policial-3d-azul-brilhante-com-uma-estrela-central-dentro-de-um-escudo-isolado-em-um-fundo-transparente_1281529-53279.jpg";

const ASSETS_TO_CACHE = [
  BASE_PATH,
  `${BASE_PATH}index.html`,
  `${BASE_PATH}manifest.json`,
  `${BASE_PATH}${ICON_PATH}`
];

firebase.initializeApp({
  apiKey: "AIzaSyAOwkC_FV9VwZTrRit0YQNbe4pyfJwdpEM",
  authDomain: "sentinela-app-e3628.firebaseapp.com",
  projectId: "sentinela-app-e3628",
  storageBucket: "sentinela-app-e3628.firebasestorage.app",
  messagingSenderId: "632640489943",
  appId: "1:632640489943:web:0217e2075850ee1afce392"
});

const messaging = firebase.messaging();

// Guarda os ficheiros essenciais para abrir sem internet
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// Limpa caches antigas quando atualizas a versão
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Responde com cache se não houver rede (apenas para pedidos GET da própria app)
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, responseClone));
        }
        return networkResponse;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(req);
        if (cachedResponse) {
          return cachedResponse;
        }
        if (req.mode === "navigate") {
          return caches.match(`${BASE_PATH}index.html`) || caches.match(BASE_PATH);
        }
      })
  );
});

// Trata notificações recebidas quando a app está fechada ou em segundo plano
messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const notif = payload.notification || {};

  const title = notif.title || data.title || "Sentinela — Novo Alerta";
  const body = notif.body || data.body || "Existe uma nova ocorrência ou atualização.";
  const targetUrl = data.url || BASE_PATH;
  const fullIconPath = `${BASE_PATH}${ICON_PATH}`;

  const options = {
    body,
    icon: fullIconPath,
    badge: fullIconPath,
    data: { url: targetUrl },
    tag: data.tag || "sentinela-alerta",
    renotify: true
  };

  self.registration.showNotification(title, options);
});

// Abre ou foca a aplicação quando o utilizador toca na notificação
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) || BASE_PATH;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(BASE_PATH) && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
