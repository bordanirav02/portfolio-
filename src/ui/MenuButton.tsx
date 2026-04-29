import { useState } from 'react'
import { useWorldStore, DISTRICT_SCROLL_TARGETS, District } from '../store/worldStore'

export default function MenuButton() {
  const [open, setOpen] = useState(false)
  const scrollProgress = useWorldStore((s) => s.scrollProgress)
  void scrollProgress

  const scrollTo = (district: District) => {
    const targetProgress = DISTRICT_SCROLL_TARGETS[district]
    const scrollContainer = document.getElementById('scroll-container')
    if (!scrollContainer) return
    const maxScroll = scrollContainer.scrollHeight - window.innerHeight
    const targetY = targetProgress * maxScroll

    // Use lenis if available, otherwise native
    const lenis = (window as unknown as Record<string, unknown>).__lenis as { scrollTo: (y: number, opts?: object) => void } | undefined
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.5 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
    setOpen(false)
  }

  return (
    <>
      <button className="menu-btn" onClick={() => setOpen(true)} title="Menu">
        ≡
      </button>

      {open && (
        <div className="nav-overlay" onClick={() => setOpen(false)}>
          <button className="nav-close" onClick={() => setOpen(false)}>✕</button>
          {(
            [
              { label: 'HERO', district: 0 },
              { label: 'ABOUT', district: 1 },
              { label: 'SKILLS', district: 2 },
              { label: 'PROJECTS', district: 3 },
              { label: 'CONTACT', district: 4 },
            ] as { label: string; district: District }[]
          ).map((item) => (
            <a
              key={item.label}
              onClick={(e) => {
                e.stopPropagation()
                scrollTo(item.district)
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </>
  )
}
