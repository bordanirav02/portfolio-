import { useEffect, useRef } from 'react'
import { useWorldStore } from '../store/worldStore'
import {
  playDistrict,
  setMuted,
  resumeAudio,
  playTick,
  playTransitionWhoosh,
} from '../audio/AudioEngine'

export { playTick, playTransitionWhoosh }

export default function AudioManager() {
  const currentDistrict = useWorldStore((s) => s.currentDistrict)
  const audioMuted = useWorldStore((s) => s.audioMuted)
  const prevDistrictRef = useRef(-1)
  const interactedRef = useRef(false)

  // Resume AudioContext on first user interaction (browser policy)
  useEffect(() => {
    const handler = () => {
      if (interactedRef.current) return
      interactedRef.current = true
      resumeAudio()
      // Kick off the current district's soundscape now that we have a gesture
      if (!audioMuted) playDistrict(currentDistrict)
    }
    window.addEventListener('pointerdown', handler, { once: true })
    window.addEventListener('keydown', handler, { once: true })
    window.addEventListener('wheel', handler, { once: true })
    return () => {
      window.removeEventListener('pointerdown', handler)
      window.removeEventListener('keydown', handler)
      window.removeEventListener('wheel', handler)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // React to district changes
  useEffect(() => {
    if (currentDistrict === prevDistrictRef.current) return
    prevDistrictRef.current = currentDistrict
    if (!interactedRef.current) return
    playDistrict(currentDistrict)
  }, [currentDistrict])

  // React to mute toggle
  useEffect(() => {
    setMuted(audioMuted)
  }, [audioMuted])

  return null
}

export function playSound(name: 'whoosh' | 'land' | 'success' | 'footstep') {
  const { audioMuted } = useWorldStore.getState()
  if (audioMuted) return
  switch (name) {
    case 'whoosh': playTransitionWhoosh(); break
    case 'footstep': playTick(180, 0.04); break
    case 'land': playTick(120, 0.12); break
    case 'success': playTick(880, 0.18); break
  }
}
