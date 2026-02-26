const MESSAGEBIRD_REST_ENDPOINT = 'https://rest.messagebird.com/messages'
const MESSAGEBIRD_FLOW_ENDPOINT = 'https://flow.messagebird.com/messages'
const TEMPLATE_TOKEN_REGEX = /{{\s*([\w.-]+)\s*}}/g

export type TemplateVariables = Record<string, string | number | boolean | null>

export interface SendSmsInput {
  to: string
  template: string
  variables?: TemplateVariables
}

export interface SendSmsResult {
  providerMessageId: string
  status: string
  body: string
  rawResponse?: unknown
}

function requireEnv(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`)
  }
  return value
}

export function resolveTemplate(template: string, variables: TemplateVariables = {}): string {
  if (!template || !template.trim()) {
    throw new Error('SMS template is required')
  }

  return template.replace(TEMPLATE_TOKEN_REGEX, (_, key) => {
    if (!Object.prototype.hasOwnProperty.call(variables, key) || variables[key] === undefined || variables[key] === null) {
      throw new Error(`Missing template variable: ${key}`)
    }

    const value = variables[key]
    return typeof value === 'string' ? value : String(value)
  })
}

class SmsService {
  private apiKey = process.env.MESSAGEBIRD_API_KEY
  private originator = process.env.MESSAGEBIRD_ORIGINATOR
  private flowIdentifier = process.env.MESSAGEBIRD_FLOW_ID
  private reportUrl = process.env.MESSAGEBIRD_STATUS_WEBHOOK_URL

  private get endpoint() {
    return this.flowIdentifier ? MESSAGEBIRD_FLOW_ENDPOINT : MESSAGEBIRD_REST_ENDPOINT
  }

  private get headers(): Record<string, string> {
    const apiKey = requireEnv('MESSAGEBIRD_API_KEY', this.apiKey)

    return {
      Authorization: `AccessKey ${apiKey}`,
      'Content-Type': 'application/json'
    }
  }

  async send({ to, template, variables = {} }: SendSmsInput): Promise<SendSmsResult> {
    const originator = requireEnv('MESSAGEBIRD_ORIGINATOR', this.originator)
    const body = resolveTemplate(template, variables)

    const payload: Record<string, unknown> = this.flowIdentifier
      ? {
          to,
          from: originator,
          type: 'sms',
          flow: { id: this.flowIdentifier },
          content: { text: body },
          reportUrl: this.reportUrl
        }
      : {
          recipients: [to],
          originator,
          body,
          reportUrl: this.reportUrl,
          reference: this.flowIdentifier
        }

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      const errorBody = await response.text()
      throw new Error(`MessageBird request failed (${response.status}): ${errorBody}`)
    }

    const data = await response.json()
    const providerMessageId =
      data?.id ??
      data?.message?.id ??
      data?.messages?.[0]?.id ??
      data?.data?.message?.id ??
      null

    if (!providerMessageId) {
      throw new Error('MessageBird response missing message ID')
    }

    const status =
      data?.status ??
      data?.recipients?.items?.[0]?.status ??
      data?.message?.status ??
      'unknown'

    return {
      providerMessageId,
      status,
      body,
      rawResponse: data
    }
  }
}

export const smsService = new SmsService()

