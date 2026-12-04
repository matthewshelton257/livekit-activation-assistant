'use client'

import { useEffect, useRef, useState } from 'react'

const bars = [9, 19, 29, 13, 24, 41, 58, 31, 47, 70, 52, 27, 59, 81, 56, 34, 45, 63, 38, 21, 51, 35, 18, 29, 14, 9]
const prompts = [
  'I created a Cloud project. What should I do next?',
  'My room connects, but the agent never joins.',
  'It works locally. How do I deploy and verify it?',
]

export default function VoiceDemo({ sdkReady, widgetReady }) {
  const session = useRef(null)
  const audio = useRef(null)
  const [phase, setPhase] = useState('idle')
  const [message, setMessage] = useState('')
  const [muted, setMuted] = useState(false)
  const [needsAudio, setNeedsAudio] = useState(false)
  const [level, setLevel] = useState(0)

  function cleanUp(active) {
    if (session.current !== active) return
    session.current = null
    clearTimeout(active.timer)
    clearTimeout(active.limit)
    clearInterval(active.meter)
    active.abort.abort()
    active.room?.disconnect()
    active.track?.stop()
    setLevel(0)
    setMuted(false)
    setNeedsAudio(false)
  }

  useEffect(() => () => {
    const active = session.current
    if (!active) return
    session.current = null
    clearTimeout(active.timer)
    clearTimeout(active.limit)
    clearInterval(active.meter)
    active.abort.abort()
    active.room?.disconnect()
    active.track?.stop()
  }, [])

  async function start() {
    if (session.current) return
    const active = { abort: new AbortController() }
    session.current = active
    setPhase('connecting')
    setMessage('')
    active.timer = setTimeout(() => {
      cleanUp(active)
      setPhase('idle')
      setMessage('The agent took too long to join. Try a new session.')
    }, 25000)

    try {
      const { Room, RoomEvent, Track, createLocalAudioTrack } = await import('livekit-client')
      if (session.current !== active) return
      const track = await createLocalAudioTrack()
      if (session.current !== active) {
        track.stop()
        return
      }
      active.track = track
      const response = await fetch('/api/session', { method: 'POST', signal: active.abort.signal })
      if (!response.ok) throw new Error('Session unavailable')
      const { serverUrl, token } = await response.json()
      if (session.current !== active) return
      const room = new Room()
      active.room = room

      room.on(RoomEvent.TrackSubscribed, (remoteTrack, _publication, participant) => {
        if (session.current !== active || remoteTrack.kind !== Track.Kind.Audio) return
        if (!participant.isAgent && participant.identity === room.localParticipant.identity) return
        remoteTrack.attach(audio.current)
        active.remoteTrack = remoteTrack
        active.agent = participant
        active.audioReady = true
        if (active.published) {
          clearTimeout(active.timer)
          setPhase('live')
        }
      })
      room.on(RoomEvent.TrackUnsubscribed, remoteTrack => remoteTrack.detach())
      room.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        if (session.current === active) setNeedsAudio(!room.canPlaybackAudio)
      })
      room.on(RoomEvent.Disconnected, () => {
        if (session.current !== active) return
        cleanUp(active)
        setPhase('idle')
        setMessage('The call disconnected. You can start again.')
      })
      await room.connect(serverUrl, token)
      if (session.current !== active) return
      await room.localParticipant.publishTrack(track, { source: Track.Source.Microphone })
      if (session.current !== active) return
      active.published = true
      if (active.audioReady) {
        clearTimeout(active.timer)
        setPhase('live')
      }
      active.meter = setInterval(() => {
        setLevel(Math.max(room.localParticipant.audioLevel || 0, active.agent?.audioLevel || 0))
      }, 85)
      active.limit = setTimeout(() => {
        cleanUp(active)
        setPhase('idle')
        setMessage('The demo session reached its time limit. Start a new call to keep going.')
      }, 180000)
    } catch (error) {
      if (session.current !== active) return
      cleanUp(active)
      setPhase('idle')
      setMessage(
        error.name === 'NotAllowedError' ? 'Allow microphone access in your browser and try again.'
          : error.name === 'NotFoundError' ? 'Connect a microphone and try again.'
            : 'The voice session is unavailable. Try again in a moment.'
      )
    }
  }

  function end() {
    if (session.current) cleanUp(session.current)
    setPhase('idle')
    setMessage('')
  }

  async function toggleMute() {
    const active = session.current
    if (!active?.track) return
    try {
      await (muted ? active.track.unmute() : active.track.mute())
      if (session.current === active) setMuted(!muted)
    } catch {
      if (session.current === active) setMessage('Microphone control is unavailable. Rejoin the call to reset it.')
    }
  }

  const useSdk = sdkReady && !widgetReady
  const status = phase === 'connecting' ? 'Connecting' : phase === 'live' ? 'In session' : widgetReady || useSdk ? 'Ready to try' : 'Demo offline'
  return (
    <aside className="demo" aria-labelledby="voice-title">
      <div className="demo-top"><h2 id="voice-title">Try the assistant</h2><span className="status" role="status"><i/>{status}</span></div>
      <div className="wave" aria-hidden="true">{bars.map((bar, index) => (
        <i key={index} style={{ height: `${bar * (phase === 'live' ? 0.32 + Math.min(level * 2, 0.85) : 0.72)}%` }} />
      ))}</div>
      {useSdk && <div className="controls">
        {phase === 'idle' ? <button className="primary" onClick={start}>Start voice demo</button>
          : <><button className="primary" onClick={end}>{phase === 'live' ? 'End call' : 'Cancel'}</button>
            {phase === 'live' && <button onClick={toggleMute}>{muted ? 'Unmute mic' : 'Mute mic'}</button>}</>}
        {needsAudio && <button onClick={() => session.current?.room.startAudio().catch(() => setMessage('Browser audio could not start.'))}>Enable audio</button>}
      </div>}
      {widgetReady && <p className="demo-help"><span aria-hidden="true">↘</span> Open the green voice button. If the mic icon is muted, turn it on and allow browser access.</p>}
      {!widgetReady && !useSdk && <p className="demo-help">The voice demo is currently unavailable.</p>}
      {message && <p className="demo-help" role="status">{message}</p>}
      <p className="prompt-title">Try asking</p>
      <ul className="prompts">{prompts.map(prompt => <li key={prompt}>“{prompt}”</li>)}</ul>
      <p className="privacy">Voice is processed by LiveKit Inference. Keep API keys and private logs out of the conversation.</p>
      <audio ref={audio} autoPlay />
    </aside>
  )
}
