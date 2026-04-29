import { useWorldStore } from '../store/worldStore'

export default function MuteButton() {
  const audioMuted = useWorldStore((s) => s.audioMuted)
  const toggleMute = useWorldStore((s) => s.toggleMute)

  return (
    <button className="mute-btn" onClick={toggleMute} title={audioMuted ? 'Unmute' : 'Mute'}>
      {audioMuted ? '🔇' : '🔊'}
    </button>
  )
}
