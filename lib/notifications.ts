import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Supabase service credentials are required for notification operations.')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)
const NOTIFICATIONS_TABLE = 'notifications'

export const MAX_NOTIFICATION_ATTEMPTS = 3

export type NotificationStatus = 'pending' | 'processing' | 'sent' | 'delivered' | 'failed'

export interface NotificationRow {
  id: string
  phone: string
  template: string
  variables: Record<string, unknown> | null
  body: string
  status: NotificationStatus
  provider_message_id: string | null
  attempts: number
  last_error: string | null
  created_at: string
  delivered_at: string | null
}

export interface CreateNotificationInput {
  phone: string
  template: string
  variables: Record<string, unknown>
  body: string
}

export function isValidE164(phone: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(phone)
}

export async function createPendingNotification(input: CreateNotificationInput): Promise<NotificationRow> {
  const { data, error } = await supabase
    .from(NOTIFICATIONS_TABLE)
    .insert({
      phone: input.phone,
      template: input.template,
      variables: input.variables,
      body: input.body,
      status: 'pending'
    })
    .select('*')
    .single()

  if (error) {
    throw new Error(`Failed to create notification: ${error.message}`)
  }

  return data as NotificationRow
}

export async function fetchPendingNotifications(limit = 25): Promise<NotificationRow[]> {
  const { data, error } = await supabase
    .from(NOTIFICATIONS_TABLE)
    .select('*')
    .eq('status', 'pending')
    .lt('attempts', MAX_NOTIFICATION_ATTEMPTS)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) {
    throw new Error(`Failed to load pending notifications: ${error.message}`)
  }

  return (data ?? []) as NotificationRow[]
}

export async function markNotificationProcessing(id: string): Promise<boolean> {
  const { data, error } = await supabase
    .from(NOTIFICATIONS_TABLE)
    .update({ status: 'processing' })
    .eq('id', id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) {
    throw new Error(`Failed to lock notification ${id}: ${error.message}`)
  }

  return Boolean(data?.id)
}

interface AttemptResultArgs {
  id: string
  status: NotificationStatus
  attempts: number
  providerMessageId?: string | null
  lastError?: string | null
  deliveredAt?: string | null
}

export async function persistAttemptResult(args: AttemptResultArgs): Promise<void> {
  const { id, status, attempts, providerMessageId, lastError, deliveredAt } = args

  const updatePayload: Record<string, unknown> = {
    status,
    attempts,
    last_error: lastError ?? null
  }

  if (providerMessageId) {
    updatePayload.provider_message_id = providerMessageId
  }

  if (deliveredAt) {
    updatePayload.delivered_at = deliveredAt
  }

  const { error } = await supabase
    .from(NOTIFICATIONS_TABLE)
    .update(updatePayload)
    .eq('id', id)

  if (error) {
    throw new Error(`Failed to update notification ${id}: ${error.message}`)
  }
}

export async function updateStatusFromWebhook(
  providerMessageId: string,
  status: 'delivered' | 'failed',
  deliveredAt?: string,
  lastError?: string
): Promise<boolean> {
  const updatePayload: Record<string, unknown> = {
    status,
    last_error: status === 'failed' ? (lastError ?? 'MessageBird reported failure') : null
  }

  if (status === 'delivered') {
    updatePayload.delivered_at = deliveredAt ?? new Date().toISOString()
  }

  const { data, error } = await supabase
    .from(NOTIFICATIONS_TABLE)
    .update(updatePayload)
    .eq('provider_message_id', providerMessageId)
    .select('id')

  if (error) {
    throw new Error(`Failed to update notification via webhook: ${error.message}`)
  }

  return (data ?? []).length > 0
}


