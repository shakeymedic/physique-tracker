/**
 * Physique Tracker — Firebase Cloud Functions
 *
 * Provides scheduled daily push notifications to registered devices.
 * Runs at a configurable time each day (default 08:00 Europe/London).
 *
 * Setup:
 *   firebase functions:config:set notifications.hour="8" notifications.timezone="Europe/London"
 *
 * Deploy:
 *   firebase deploy --only functions
 */

import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()
const db = admin.firestore()
const messaging = admin.messaging()

// ── helpers ──────────────────────────────────────────────────────────────────

function todayStr(tz = 'Europe/London'): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: tz })
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)
}

function isMedDueToday(
  med: Record<string, unknown>,
  today: string,
  lastTaken: string | null
): boolean {
  const freq = med.frequency as string | undefined
  switch (freq) {
    case 'daily':
      return lastTaken !== today
    case 'weekly': {
      if (!lastTaken) return true
      return daysBetween(lastTaken as string, today) >= 7
    }
    case 'specific-days': {
      const dow = new Date(today + 'T00:00:00').getDay()
      const selected = Array.isArray(med.daysOfWeek) ? med.daysOfWeek as number[] : []
      if (!selected.includes(dow)) return false
      return lastTaken !== today
    }
    default:
      return false
  }
}

function lastScheduledDose(
  logs: Array<Record<string, unknown>>,
  medId: string
): string | null {
  const filtered = logs
    .filter(l => l.medId === medId && !l.outOfSchedule && !l.stat)
    .map(l => l.date as string)
    .filter(Boolean)
    .sort()
  return filtered.length ? filtered[filtered.length - 1] : null
}

// ── build notification message ───────────────────────────────────────────────

async function buildDailyMessage(uid: string): Promise<{ title: string; body: string } | null> {
  const today = todayStr()

  // Load settings
  const settingsSnap = await db.doc(`users/${uid}/meta/settings`).get()
  if (!settingsSnap.exists) return null
  const settings = settingsSnap.data() as Record<string, unknown>

  // FCM token required
  const fcmToken = settings.fcmToken as string | undefined
  if (!fcmToken) return null

  const profile = (settings.profile as Record<string, unknown>) || {}
  const firstName = (profile.name as string || '').split(' ')[0] || 'there'
  const activityGoals = (settings.activityGoals as Record<string, unknown>) || {}
  const gymGoal = (activityGoals.gymPerWeek as number) || 3
  const notifPrefs = (settings.notificationPrefs as Record<string, unknown>) || {}

  const items: string[] = []

  // ── Weight log ──
  if (notifPrefs.weightReminder !== false) {
    const weightSnap = await db
      .collection(`users/${uid}/weights`)
      .where('date', '==', today)
      .limit(1)
      .get()
    if (weightSnap.empty) items.push('Log your weight')
  }

  // ── Medications due ──
  if (notifPrefs.medReminder !== false) {
    const [medsSnap, logsSnap] = await Promise.all([
      db.collection(`users/${uid}/medications`).get(),
      db.collection(`users/${uid}/medicationLog`).get(),
    ])
    const meds = medsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Record<string, unknown>))
    const logs = logsSnap.docs.map(d => d.data() as Record<string, unknown>)
    const dueMeds = meds
      .filter(m => m.frequency !== 'asNeeded')
      .filter(m => isMedDueToday(m, today, lastScheduledDose(logs, m.id as string)))
    if (dueMeds.length > 0) {
      items.push(dueMeds.map(m => `${m.name as string} ${m.dose}${m.unit}`).join(', '))
    }
  }

  // ── Gym sessions this week ──
  if (notifPrefs.gymReminder !== false) {
    const weekStart = (() => {
      const d = new Date(today + 'T12:00:00')
      const day = d.getDay()
      const diff = (day === 0 ? -6 : 1 - day)
      d.setDate(d.getDate() + diff)
      return d.toISOString().slice(0, 10)
    })()
    const liftsSnap = await db
      .collection(`users/${uid}/lifts`)
      .where('date', '>=', weekStart)
      .get()
    const uniqueDays = new Set(liftsSnap.docs.map(d => d.data().date as string))
    const sessionsThisWeek = uniqueDays.size
    if (sessionsThisWeek < gymGoal) {
      items.push(`${sessionsThisWeek}/${gymGoal} gym sessions this week`)
    }
  }

  // ── Nutrition ──
  if (notifPrefs.nutritionReminder !== false) {
    const nutritionSnap = await db
      .collection(`users/${uid}/nutritionLog`)
      .where('date', '==', today)
      .limit(1)
      .get()
    if (nutritionSnap.empty) items.push('Log your meals')
  }

  // ── Planner tasks due today ──
  if (notifPrefs.plannerReminder !== false) {
    const todayDow = new Date(today + 'T12:00:00').getDay()
    const plannerSnap = await db.collection(`users/${uid}/planner`).get()
    const tasks = plannerSnap.docs.map(d => ({ id: d.id, ...d.data() } as Record<string, unknown>))
    const todayTasks = tasks.filter(t => {
      if (t.specificDate) return t.specificDate === today
      if (Array.isArray(t.days)) return (t.days as number[]).includes(todayDow)
      return false
    })
    const completionsSnap = await db
      .collection(`users/${uid}/checklistCompletions`)
      .where('date', '==', today)
      .get()
    const doneTasks = new Set(completionsSnap.docs.map(d => d.data().itemId as string))
    const pending = todayTasks.filter(t => !doneTasks.has(t.id as string))
    if (pending.length > 0) {
      items.push(`${pending.length} task${pending.length > 1 ? 's' : ''} on planner`)
    }
  }

  if (items.length === 0) {
    // Everything done — send a positive message
    return {
      title: `Good work, ${firstName}!`,
      body: 'Everything logged for today. Keep it up.',
    }
  }

  return {
    title: `Morning, ${firstName} 👋`,
    body: items.join(' · '),
  }
}

// ── Scheduled function — runs daily at 08:00 Europe/London ───────────────────
// Cron: "0 8 * * *" = every day at 08:00 UTC (adjust if your timezone needs offset)
// For 08:00 BST (UTC+1): use "0 7 * * *". For GMT: "0 8 * * *".
// You can also override via:  firebase functions:config:set notifications.cron="0 7 * * *"

export const sendDailyNotifications = functions
  .runWith({ timeoutSeconds: 120, memory: '256MB' })
  .pubsub
  .schedule('0 7 * * *')       // 08:00 BST (UTC+1). Change to "0 8 * * *" in winter (GMT).
  .timeZone('UTC')
  .onRun(async () => {
    functions.logger.info('Running daily notification job')

    // Iterate all users who have an FCM token
    const usersSnap = await db.collectionGroup('meta').get()
    // collectionGroup doesn't filter well — iterate users directly
    const usersRef = db.collection('users')
    const usersListSnap = await usersRef.listDocuments()

    const results = await Promise.allSettled(
      usersListSnap.map(async (userRef) => {
        const uid = userRef.id
        const settingsSnap = await db.doc(`users/${uid}/meta/settings`).get()
        if (!settingsSnap.exists) return
        const settings = settingsSnap.data() as Record<string, unknown>
        const fcmToken = settings.fcmToken as string | undefined
        if (!fcmToken) return

        // Check if notifications are enabled for this user
        const notifPrefs = (settings.notificationPrefs as Record<string, unknown>) || {}
        if (notifPrefs.enabled === false) return

        const msg = await buildDailyMessage(uid)
        if (!msg) return

        await messaging.send({
          token: fcmToken,
          notification: {
            title: msg.title,
            body: msg.body,
          },
          webpush: {
            notification: {
              icon: '/favicon.svg',
              badge: '/favicon.svg',
              requireInteraction: false,
            },
            fcmOptions: {
              link: 'https://jakesphysiquetracker.netlify.app/',
            },
          },
          android: {
            notification: {
              icon: 'ic_notification',
              color: '#22d3ee',
              priority: 'high',
            },
          },
        })

        functions.logger.info(`Sent notification to user ${uid}: ${msg.body}`)
      })
    )

    const errors = results.filter(r => r.status === 'rejected')
    if (errors.length) {
      errors.forEach(e => functions.logger.error('Notification failed', (e as PromiseRejectedResult).reason))
    }

    return null
  })

// ── HTTP callable — send a test notification immediately ────────────────────
// Call from the app to test that notifications are working.
export const sendTestNotification = functions
  .runWith({ timeoutSeconds: 30 })
  .https
  .onCall(async (data, context) => {
    if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be signed in')
    const uid = context.auth.uid

    const msg = await buildDailyMessage(uid)
    if (!msg) throw new functions.https.HttpsError('not-found', 'No FCM token registered or no data to notify about')

    const settingsSnap = await db.doc(`users/${uid}/meta/settings`).get()
    const settings = settingsSnap.data() as Record<string, unknown>
    const fcmToken = settings.fcmToken as string | undefined
    if (!fcmToken) throw new functions.https.HttpsError('not-found', 'No FCM token — enable push notifications in Settings first')

    await messaging.send({
      token: fcmToken,
      notification: { title: `[TEST] ${msg.title}`, body: msg.body },
      webpush: {
        notification: { icon: '/favicon.svg' },
        fcmOptions: { link: 'https://jakesphysiquetracker.netlify.app/' },
      },
    })

    return { success: true, message: msg.body }
  })
