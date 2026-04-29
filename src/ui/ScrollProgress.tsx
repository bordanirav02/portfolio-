import { useWorldStore } from '../store/worldStore'

export default function ScrollProgress() {
  const scrollProgress = useWorldStore((s) => s.scrollProgress)
  return (
    <div
      className="progress-bar"
      style={{ width: `${scrollProgress * 100}%` }}
    />
  )
}
