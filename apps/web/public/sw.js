/**
 * Service Worker for handling push notifications
 * Handles push events, notification display, and user interactions
 */

/**
 * Handle incoming push notifications
 */
self.addEventListener('push', (event) => {
  if (!event.data) {
    return;
  }

  try {
    const data = event.data.json();

    const options = {
      body: data.body || '',
      icon: data.icon || '/icons/icon-192x192.png',
      badge: data.badge || '/icons/badge-72x72.png',
      tag: data.tag || 'notification',
      data: data.data || {},
      vibrate: data.vibrate || [100, 50, 100],
      actions: data.actions || [
        { action: 'view', title: 'View' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
      requireInteraction: false,
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'Notification', options)
    );
  } catch (error) {
    console.error('Error parsing push notification:', error);
    event.waitUntil(
      self.registration.showNotification('Zhero Notification', {
        body: 'You have a new notification',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
      })
    );
  }
});

/**
 * Handle notification clicks
 */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/';
  const action = event.action || 'view';

  if (action === 'dismiss') {
    return;
  }

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    }).then((clientList) => {
      // Check if app is already open
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }

      // Open new window if not already open
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

/**
 * Handle notification close (dismissal)
 */
self.addEventListener('notificationclose', (event) => {
  // Optional: Send analytics or update state
  console.log('Notification closed:', event.notification.tag);
});

/**
 * Handle service worker messages (from client)
 */
self.addEventListener('message', (event) => {
  const { type } = event.data;

  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

/**
 * Background sync for periodic tasks
 */
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-notifications') {
    event.waitUntil(
      fetch('/api/trpc/notifications.list?limit=10')
        .then((response) => response.json())
        .catch((error) => console.error('Sync error:', error))
    );
  }
});
