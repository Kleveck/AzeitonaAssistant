const CACHE_NAME = "azeitona-assistant-v5"
const APP_SHELL = ["/", "/manifest.webmanifest", "/icons/azeitona-icon-192-c.png"]

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)))
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),),
  )
  self.clients.claim()
})

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone()
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
        return response
      })
      .catch(() => caches.match(event.request).then((response) => response || caches.match("/"))),
  )
})

self.addEventListener("push", (event) => {
  const data = event.data?.json?.() ?? { title: "Azeitona Assistant", body: "Tens uma nova notificação." }
  event.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: "/icons/azeitona-icon-192-c.png", data: { url: data.url || "/" } }))
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(clients.openWindow(event.notification.data?.url || "/"))
})
