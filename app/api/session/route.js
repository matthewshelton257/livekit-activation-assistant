import { randomUUID } from 'node:crypto'
import { AccessToken, RoomConfiguration, RoomAgentDispatch } from 'livekit-server-sdk'
import { TrackSource } from '@livekit/protocol'

export const runtime = 'nodejs'

export async function POST(request) {
  // Restrict ordinary browser requests to this site. Add an edge rate limit
  // before exposing this optional SDK route to anonymous traffic.
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (!origin || !host || ![ `https://${host}`, `http://${host}` ].includes(origin)) {
    return Response.json({ error: 'Invalid request origin' }, { status: 403 })
  }

  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_AGENT_NAME, LIVEKIT_SDK_ENABLED } = process.env
  if (LIVEKIT_SDK_ENABLED !== 'true' || !LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return Response.json({ error: 'Voice demo is unavailable' }, { status: 503 })
  }

  const room = `activation-${randomUUID()}`
  const access = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: `visitor-${randomUUID()}`,
    ttl: '2m',
  })
  access.addGrant({
    roomJoin: true,
    room,
    canPublish: true,
    canPublishSources: [TrackSource.MICROPHONE],
    canSubscribe: true,
    canPublishData: false,
  })
  access.roomConfig = new RoomConfiguration({
    maxParticipants: 2,
    emptyTimeout: 20,
    departureTimeout: 10,
    agents: [new RoomAgentDispatch({ agentName: LIVEKIT_AGENT_NAME || 'activation-assistant' })],
  })
  return Response.json({ serverUrl: LIVEKIT_URL, token: await access.toJwt() }, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
