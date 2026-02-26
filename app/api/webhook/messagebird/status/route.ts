import { NextRequest, NextResponse } from 'next/server'

import { updateStatusFromWebhook } from '@/lib/notifications'

type JsonRecord = Record<string, unknown>

const STATUS_MAP: Record<string, 'delivered' | 'failed' | null> = {
  delivered: 'delivered',
  read: 'delivered',
  expired: 'failed',
  failed: 'failed',
  rejected: 'failed',
  buffered: null,
  scheduled: null,
  sent: null,
  sending: null,
  pending: null
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function coerceString(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return undefined
}

function getNestedValue(value: unknown, path: string[]): unknown {
  let current: unknown = value
  for (const key of path) {
    if (!isRecord(current)) {
      return undefined
    }
    current = current[key]
  }
  return current
}

function getNestedString(value: unknown, path: string[]): string | undefined {
  return coerceString(getNestedValue(value, path))
}

function normalizeStatus(status: unknown): 'delivered' | 'failed' | null {
  if (!status) return null
  const normalized = String(status).toLowerCase()
  return STATUS_MAP.hasOwnProperty(normalized) ? STATUS_MAP[normalized] : null
}

function extractMessageId(payload: JsonRecord): string | null {
  return (
    coerceString(payload.id) ??
    coerceString(payload.messageId) ??
    getNestedString(payload, ['message', 'id']) ??
    getNestedString(payload, ['message', 'messageId']) ??
    getNestedString(payload, ['data', 'id']) ??
    getNestedString(payload, ['data', 'message', 'id']) ??
    getNestedString(payload, ['report', 'id']) ??
    getNestedString(payload, ['report', 'messageId']) ??
    null
  )
}

function extractStatusTimestamp(payload: JsonRecord): string | undefined {
  return (
    getNestedString(payload, ['statusDatetime']) ??
    getNestedString(payload, ['message', 'statusDatetime']) ??
    getNestedString(payload, ['data', 'statusDatetime']) ??
    getNestedString(payload, ['report', 'statusDatetime']) ??
    getNestedString(payload, ['timestamp'])
  )
}

function extractErrorDescription(payload: JsonRecord): string | undefined {
  const directMessage =
    getNestedString(payload, ['statusReason']) ??
    getNestedString(payload, ['errorDescription']) ??
    getNestedString(payload, ['report', 'statusReason']) ??
    getNestedString(payload, ['report', 'errorDescription'])

  if (directMessage) {
    return directMessage
  }

  const errorsValue = payload.errors ?? getNestedValue(payload, ['report', 'errors'])
  if (Array.isArray(errorsValue) && errorsValue.length > 0) {
    const firstError = errorsValue[0]
    if (isRecord(firstError)) {
      return getNestedString(firstError, ['description'])
    }
  }

  return undefined
}

export async function POST(request: NextRequest) {
  try {
    const parsed = (await request.json()) as unknown

    if (!isRecord(parsed)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const providerMessageId = extractMessageId(parsed)
    const normalizedStatus = normalizeStatus(
      parsed.status ??
        getNestedString(parsed, ['message', 'status']) ??
        getNestedString(parsed, ['data', 'status']) ??
        getNestedString(parsed, ['report', 'status'])
    )

    if (!providerMessageId) {
      return NextResponse.json({ error: 'Missing message ID' }, { status: 400 })
    }

    if (!normalizedStatus) {
      return NextResponse.json({ success: true, ignored: true }, { status: 200 })
    }

    const deliveredAt = extractStatusTimestamp(parsed)
    const lastError = normalizedStatus === 'failed' ? extractErrorDescription(parsed) : undefined

    const updated = await updateStatusFromWebhook(providerMessageId, normalizedStatus, deliveredAt, lastError)

    if (!updated) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('MessageBird webhook error', error)
    return NextResponse.json({ error: 'Failed to handle webhook' }, { status: 500 })
  }
}

