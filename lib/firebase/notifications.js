// Ainda não está ligado à app: preparação das notificações push (Firebase Cloud Messaging),
// para os avisos chegarem com a app fechada. Ver TAREFAS.md › PWA e notificações.
import { getMessaging, getToken } from "firebase/messaging"
import { app, firebaseEnabled } from "./firebase"

export async function enablePushNotifications() {
  if (!firebaseEnabled || !app || typeof Notification === "undefined" || !("serviceWorker" in navigator)) return { status: "unavailable" }
  const permission = await Notification.requestPermission()
  if (permission !== "granted") return { status: permission }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
  if (!vapidKey) return { status: "missing-vapid-key" }

  const registration = await navigator.serviceWorker.ready
  const messaging = getMessaging(app)
  const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration })
  return { status: token ? "enabled" : "unavailable", token }
}
