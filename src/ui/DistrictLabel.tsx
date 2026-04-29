import { useEffect, useRef, useState } from 'react'
import { useWorldStore, DISTRICT_NAMES, District } from '../store/worldStore'

export default function DistrictLabel() {
  const currentDistrict = useWorldStore((s) => s.currentDistrict)
  const [displayDistrict, setDisplayDistrict] = useState<District>(currentDistrict)
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)

    setVisible(false)
    timerRef.current = setTimeout(() => {
      setDisplayDistrict(currentDistrict)
      setVisible(true)
      timerRef.current = setTimeout(() => setVisible(false), 3000)
    }, 200)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [currentDistrict])

  return (
    <div
      className="district-label"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}
    >
      {DISTRICT_NAMES[displayDistrict]}
    </div>
  )
}
