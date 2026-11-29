importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAOwkC_FV9VwZTrRit0YQNbe4pyfJwdpEM",
  authDomain: "sentinela-app-e3628.firebaseapp.com",
  projectId: "sentinela-app-e3628",
  storageBucket: "sentinela-app-e3628.firebasestorage.app",
  messagingSenderId: "632640489943",
  appId: "1:632640489943:web:0217e2075850ee1afce392"
});

const messaging = firebase.messaging();

// Trata notificações recebidas quando a app está fechada ou em segundo plano
messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const notif = payload.notification || {};

  const title = notif.title || data.title || "Sentinela — Novo Alerta";
  const body = notif.body || data.body || "Existe uma nova ocorrência ou atualização.";
  const targetUrl = data.url || "/Ocorr-ncias-/";
  const iconPath = "icone-de-distintivo-policial-3d-azul-brilhante-com-uma-estrela-central-dentro-de-um-escudo-isolado-em-um-fundo-transparente_1281529-53279.jpg";

  const options = {
    body,
    icon: iconPath,
    badge: iconPath,
    data: { url: targetUrl },
    tag: data.tag || "sentinela-alerta",
    renotify: true
  };

  self.registration.showNotification(title, options);
});

// Abre ou foca a aplicação quando o utilizador toca na notificação
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) || "/Ocorr-ncias-/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes("/Ocorr-ncias-/") && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
