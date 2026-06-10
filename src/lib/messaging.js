/**
 * Firebase Cloud Messaging — client-side setup.
 * Handles permission, token registration, SW config injection, and foreground messages.
 */
import { getMessaging, getToken, onMessage } from 'firebase/messaging'
import { app, isConfigured } from '../firebase'
import { saveSettings } from '../data.js'

/**
 * Inject Firebase config into the service worker so it can initialise FCM.
 * Must be called after the SW is registered (done in main.jsx / vite-plugin-pwa).
 */
async function injectConfigIntoSW() {
  if (!navigator.serviceWorker) return
  try {
    const reg = await navigator.serviceWorker.ready
    if (reg.active) {
      reg.active.postMessage({
        type: 'FIREBASE_CONFIG',
        config: {
          apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
          authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
          storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId:             import.meta.env.VITE_FIREBASE_APP_ID,
        },
      })
    }
  } catch (e) {
    console.warn('[Messaging] Could not inject config into SW:', e)
  }
}

/**
 * Request notification permission, register for FCM, save token to Firestore.
 * @param {string} uid - Firebase user ID
 * @param {string} vapidKey - VAPID key from Firebase console
 * @returns {string|null} FCM token or null if permission denied
 */
export async function requestNotificationPermission(uid, vapidKey) {
  if (!isConfigured || !app) throw new Error('Firebase not configured')
  if (!vapidKey) throw new Error('VAPID key not set — add VITE_FIREBASE_VAPID_KEY to Netlify env vars')

  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return null

  // Inject config into SW so it can handle background messages
  await injectConfigIntoSW()

  const messaging = getMessaging(app)
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: await navigator.serviceWorker.ready,
  })

  if (uid && token) {
    await saveSettings(uid, { fcmToken: token })
  }
  return token
}

/**
 * Listen for foreground messages (app is in focus).
 * Shows a toast — the SW handles background messages.
 * @param {function} onMsg - callback({ title, body })
 * @returns unsubscribe function
 */
export function onForegroundMessage(onMsg) {
  if (!isConfigured || !app) return () => {}
  try {
    const messaging = getMessaging(app)
    return onMessage(messaging, (payload) => {
      const { title, body } = payload.notification || {}
      onMsg({ title, body })
    })
  } catch {
    return () => {}
  }
}
