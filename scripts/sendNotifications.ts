import 'dotenv/config'

import { MAX_NOTIFICATION_ATTEMPTS, fetchPendingNotifications, markNotificationProcessing, persistAttemptResult } from '@/lib/notifications'
import { smsService } from '@/lib/smsService'

const BATCH_SIZE = Number(process.env.NOTIFICATION_BATCH_SIZE ?? '20')

async function processBatch() {
  const pending = await fetchPendingNotifications(BATCH_SIZE)

  if (!pending.length) {
    console.log('No pending notifications to process.')
    return
  }

  console.log(`Processing ${pending.length} pending notification(s).`)

  for (const notification of pending) {
    const locked = await markNotificationProcessing(notification.id)
    if (!locked) {
      continue
    }

    const attempts = notification.attempts + 1
    const variables = notification.variables ?? {}

    try {
      const result = await smsService.send({
        to: notification.phone,
        template: notification.template,
        variables
      })

      await persistAttemptResult({
        id: notification.id,
        status: 'sent',
        attempts,
        providerMessageId: result.providerMessageId,
        lastError: null
      })

      console.log(`Notification ${notification.id} sent (provider ${result.providerMessageId}).`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown MessageBird error'
      const hasRetriesLeft = attempts < MAX_NOTIFICATION_ATTEMPTS

      await persistAttemptResult({
        id: notification.id,
        status: hasRetriesLeft ? 'pending' : 'failed',
        attempts,
        lastError: message
      })

      console.error(`Notification ${notification.id} failed on attempt ${attempts}: ${message}`)
    }
  }
}

if (require.main === module) {
  processBatch()
    .then(() => {
      console.log('Notification worker finished.')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Notification worker crashed', error)
      process.exit(1)
    })
}


