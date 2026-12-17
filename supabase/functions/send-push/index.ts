import { withSupabase } from 'npm:@supabase/server@1.10.0'
import {
  ApplicationServer,
  importVapidKeys,
  PushMessageError,
  Urgency,
} from 'jsr:@negrel/webpush@0.5.0'

type Payload = { title: string; body: string; url: string; tag: string }

type NoteRecord = {
  id: string
  home_id: string
  author_id: string
  kind: string
  body: string | null
}

type Subscription = {
  id: string
  endpoint: string
  p256dh: string
  auth: string
}

let appServer: Promise<ApplicationServer> | null = null

function getAppServer(): Promise<ApplicationServer> {
  appServer ??= (async () => {
    const keys = Deno.env.get('VAPID_KEYS')
    const subject = Deno.env.get('VAPID_SUBJECT')
    if (!keys || !subject) {
      throw new Error('VAPID_KEYS and VAPID_SUBJECT secrets must be set')
    }
    return ApplicationServer.new({
      contactInformation: subject,
      vapidKeys: await importVapidKeys(JSON.parse(keys)),
    })
  })()
  return appServer
}

function isNoteRecord(value: unknown): value is NoteRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    ['id', 'home_id', 'author_id', 'kind'].every(
      (key) => typeof record[key] === 'string',
    ) &&
    (typeof record.body === 'string' || record.body === null)
  )
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`
}

export default {
  fetch: withSupabase({ auth: 'secret:push' }, async (req, ctx) => {
    const event: unknown = await req.json().catch(() => null)
    const table =
      typeof event === 'object' && event !== null && 'table' in event
        ? event.table
        : null
    const record =
      typeof event === 'object' && event !== null && 'record' in event
        ? event.record
        : null
    if (table !== 'fridge_notes' || !isNoteRecord(record)) {
      return Response.json({ error: 'Unsupported event' }, { status: 400 })
    }

    const admin = ctx.supabaseAdmin
    const { data: author } = await admin
      .from('profiles')
      .select('display_name')
      .eq('id', record.author_id)
      .maybeSingle()
    const { data: subscriptions, error } = await admin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .neq('user_id', record.author_id)
    if (error) {
      console.error('Could not load subscriptions', error)
      return Response.json(
        { error: 'Could not load subscriptions' },
        { status: 500 },
      )
    }

    const name = author?.display_name ?? 'your partner'
    const isPhoto = record.kind === 'photo'
    const payload: Payload = {
      title: isPhoto ? `New photo from ${name}` : `New note from ${name}`,
      body: isPhoto
        ? 'A photo was pinned to the board 📷'
        : truncate(record.body ?? '', 140),
      url: `/homes/${record.home_id}`,
      tag: `note-${record.id}`,
    }

    const server = await getAppServer()
    const results = await Promise.all(
      (subscriptions as Subscription[]).map(async (subscription) => {
        try {
          await server
            .subscribe({
              endpoint: subscription.endpoint,
              keys: { p256dh: subscription.p256dh, auth: subscription.auth },
            })
            .pushTextMessage(JSON.stringify(payload), {
              urgency: Urgency.Normal,
              ttl: 24 * 60 * 60,
            })
          await admin
            .from('push_subscriptions')
            .update({ last_success_at: new Date().toISOString() })
            .eq('id', subscription.id)
          return 'sent'
        } catch (err) {
          const status =
            err instanceof PushMessageError ? err.response.status : null
          if (status === 404 || status === 410) {
            await admin
              .from('push_subscriptions')
              .delete()
              .eq('id', subscription.id)
            return 'removed'
          }
          console.error('Push failed', status, String(err))
          return 'failed'
        }
      }),
    )

    return Response.json({
      sent: results.filter((result) => result === 'sent').length,
      removed: results.filter((result) => result === 'removed').length,
      failed: results.filter((result) => result === 'failed').length,
    })
  }),
}
