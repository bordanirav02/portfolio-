import { useEffect, useRef, useState, Suspense, lazy } from 'react'
import { Canvas } from '@react-three/fiber'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useWorldStore } from './store/worldStore'
import World from './world/World'
import LoadingScreen from './ui/LoadingScreen'
import ScrollProgress from './ui/ScrollProgress'
import DistrictLabel from './ui/DistrictLabel'
import MuteButton from './ui/MuteButton'
import MenuButton from './ui/MenuButton'
import AudioManager from './ui/AudioManager'
import { resumeAudio } from './audio/AudioEngine'

gsap.registerPlugin(ScrollTrigger)

const ContactForm = lazy(() => import('./ui/ContactForm'))

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const prevScrollRef = useRef(0)
  const prevTimeRef = useRef(Date.now())

  const setScrollProgress = useWorldStore((s) => s.setScrollProgress)
  const setScrollSpeed = useWorldStore((s) => s.setScrollSpeed)
  const showContact = useWorldStore((s) => s.showContact)
  const setShowContact = useWorldStore((s) => s.setShowContact)
  const scrollProgress = useWorldStore((s) => s.scrollProgress)
  const currentDistrict = useWorldStore((s) => s.currentDistrict)

  // Resume audio on first interaction
  useEffect(() => {
    const handler = () => { resumeAudio() }
    window.addEventListener('pointerdown', handler, { once: true })
    window.addEventListener('wheel', handler, { once: true })
    return () => {
      window.removeEventListener('pointerdown', handler)
      window.removeEventListener('wheel', handler)
    }
  }, [])

  // Initialize Lenis smooth scroll
  useEffect(() => {
    let lenis: { scrollTo: (y: number, opts?: object) => void; destroy: () => void; raf: (time: number) => void } | null = null
    let rafId: number

    const initLenis = async () => {
      try {
        const { default: Lenis } = await import('lenis')
        const l = new Lenis({
          duration: 1.6,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          smoothWheel: true,
        });
        (window as unknown as Record<string, unknown>).__lenis = l
        lenis = l as typeof lenis

        const raf = (time: number) => {
          l.raf(time)
          rafId = requestAnimationFrame(raf)
        }
        rafId = requestAnimationFrame(raf)
      } catch {
        console.warn('Lenis not available, using native scroll')
      }
    }

    initLenis()
    return () => {
      lenis?.destroy()
      cancelAnimationFrame(rafId)
    }
  }, [])

  // GSAP ScrollTrigger drives scrollProgress
  useEffect(() => {
    if (!scrollContainerRef.current) return

    const trigger = ScrollTrigger.create({
      trigger: scrollContainerRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scroller: window,
      onUpdate: (self) => {
        const progress = self.progress
        setScrollProgress(progress)

        const now = Date.now()
        const dt = (now - prevTimeRef.current) / 1000
        const dp = Math.abs(progress - prevScrollRef.current)
        setScrollSpeed(dt > 0 ? dp / dt : 0)
        prevScrollRef.current = progress
        prevTimeRef.current = now
      },
    })

    return () => trigger.kill()
  }, [setScrollProgress, setScrollSpeed])

  // Show wordmark after District 1
  const showWordmark = scrollProgress > 0.12

  return (
    <>
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}

      {/* Tall scroll container — drives the world via ScrollTrigger */}
      <div
        id="scroll-container"
        ref={scrollContainerRef}
        style={{
          height: window.innerWidth <= 480 ? '1400vh' : window.innerWidth <= 768 ? '1200vh' : '800vh',
          position: 'relative',
        }}
      />

      {/* Fixed 3D canvas */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'auto',
        }}
      >
        <Canvas
          camera={{ position: [0, 3.5, 9], fov: 60, near: 0.1, far: 800 }}
          shadows
          gl={{
            antialias: window.innerWidth > 768,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          style={{ background: '#0A0510' }}
          dpr={window.innerWidth <= 768 ? [1, 1.5] : [1, 2]}
        >
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </Canvas>
      </div>

      {/* UI Layer */}
      {loaded && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, pointerEvents: 'none' }}>
          {/* Wordmark */}
          <div
            className="wordmark"
            style={{ opacity: showWordmark ? 0.6 : 0, pointerEvents: 'none' }}
          >
            NIRAV BORDA
          </div>

          {/* District label */}
          <DistrictLabel />

          {/* Controls — pointer events re-enabled */}
          <div style={{ pointerEvents: 'all' }}>
            <MuteButton />
            <MenuButton />
          </div>

          {/* Progress bar */}
          <ScrollProgress />

          {/* Mobile banner */}
          <div className="mobile-banner">
            📱 For full experience, view on desktop
          </div>
        </div>
      )}

      {/* Contact form overlay */}
      {loaded && (
        <Suspense fallback={null}>
          <ContactForm
            visible={showContact}
            onClose={() => setShowContact(false)}
          />
        </Suspense>
      )}

      {/* Audio manager — no render output */}
      {loaded && <AudioManager />}

      {/* District context UI for districts 3+ */}
      {loaded && currentDistrict >= 3 && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            left: 24,
            zIndex: 200,
            pointerEvents: 'none',
          }}
        >
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.35)',
            }}
          >
            {currentDistrict === 3
              ? '→ SCROLL TO VIEW PROJECTS'
              : currentDistrict >= 4
              ? '→ LEAVE A MESSAGE'
              : ''}
          </p>
        </div>
      )}
    </>
  )
}
