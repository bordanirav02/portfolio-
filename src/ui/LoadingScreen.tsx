import { useEffect, useRef, useState } from 'react'

interface LoadingScreenProps {
  onComplete: () => void
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const rafRef = useRef<number>(0)
  const startRef = useRef<number>(0)

  useEffect(() => {
    const duration = 2200
    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now
      const elapsed = now - startRef.current
      const p = Math.min(elapsed / duration, 1)
      const eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p
      setProgress(Math.round(eased * 100))
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setDone(true)
        setTimeout(onComplete, 500)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [onComplete])

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#05050F',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        transition: done ? 'opacity 0.5s ease' : 'none',
        opacity: done ? 0 : 1,
        pointerEvents: done ? 'none' : 'all',
      }}
    >
      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.35)',
          marginBottom: 32,
        }}
      >
        NIRAV BORDA
      </p>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 28,
          fontWeight: 700,
          color: '#fff',
          letterSpacing: '-0.03em',
          marginBottom: 8,
        }}
      >
        Loading World
      </p>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 13,
          color: 'rgba(255,255,255,0.35)',
          marginBottom: 40,
        }}
      >
        Building your 3D city...
      </p>

      <div
        style={{
          width: 260,
          height: 2,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: 1,
          overflow: 'hidden',
          marginBottom: 12,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: '#FF85A1',
            borderRadius: 1,
            transition: 'width 0.1s linear',
            boxShadow: '0 0 8px rgba(255,133,161,0.8)',
          }}
        />
      </div>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          color: 'rgba(255,255,255,0.3)',
        }}
      >
        {progress}%
      </p>
    </div>
  )
}
