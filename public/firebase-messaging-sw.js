// Firebase Cloud Messaging Service Worker
// Handles background push notifications when the app is not in focus.
// This file is served from /public and cannot use Vite env vars directly —
// the app injects the config at runtime via a postMessage from firebase.js.

importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

let messaging = null;

// Config is sent from the main app thread after the SW is registered.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(event.data.config);
      }
      messaging = firebase.messaging();
      messaging.onBackgroundMessage((payload) => {
        const { title, body, icon } = payload.notification || {};
        self.registration.showNotification(title || 'Physique Tracker', {
          body: body || '',
          icon: icon || '/favicon.svg',
          badge: '/favicon.svg',
          vibrate: [200, 100, 200],
          data: payload.data,
          actions: [
            { action: 'open', title: 'Open app' },
          ],
        });
      });
    } catch (e) {
      console.error('[SW] Firebase init error:', e);
    }
  }

  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Handle notification click — open / focus the app
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const appUrl = 'https://jakesphysiquetracker.netlify.app/';
      for (const client of clientList) {
        if (client.url.includes('jakesphysiquetracker') && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(appUrl);
    })
  );
});
