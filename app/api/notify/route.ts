import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createPendingNotification, isValidE164 } from '@/lib/notifications'
import { resolveTemplate } from '@/lib/smsService'

const requestSchema = z.object({
  phone: z.string().min(1, 'Phone is required'),
  template: z.string().min(1, 'Template is required'),
  variables: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional().default({})
})

export async function POST(request: NextRequest) {
  try {
    const parsed = requestSchema.safeParse(await request.json())

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsed.error.flatten()
        },
        { status: 400 }
      )
    }

    const { phone, template, variables } = parsed.data

    if (!isValidE164(phone)) {
      return NextResponse.json(
        { error: 'Phone number must be in E.164 format (e.g. +14155552671)' },
        { status: 400 }
      )
    }

    let body: string
    try {
      body = resolveTemplate(template, variables)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Template resolution failed'
      return NextResponse.json({ error: message }, { status: 400 })
    }

    const notification = await createPendingNotification({
      phone,
      template,
      variables,
      body
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          id: notification.id,
          status: notification.status
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/notify failed', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

