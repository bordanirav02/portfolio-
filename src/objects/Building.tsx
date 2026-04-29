import { useMemo } from 'react'
import * as THREE from 'three'

interface BuildingProps {
  position: [number, number, number]
  width?: number
  height?: number
  depth?: number
  color?: string
  emissive?: string
  emissiveIntensity?: number
  windowRows?: number
  windowCols?: number
}

export default function Building({
  position,
  width = 4,
  height = 8,
  depth = 4,
  color = '#C4744A',
  emissive = '#000000',
  emissiveIntensity = 0,
  windowRows = 4,
  windowCols = 3,
}: BuildingProps) {
  const windowPositions = useMemo(() => {
    const pos: [number, number, number][] = []
    for (let r = 0; r < windowRows; r++) {
      for (let c = 0; c < windowCols; c++) {
        const x = (c - (windowCols - 1) / 2) * (width / (windowCols + 1))
        const y = (r + 0.5) * (height / (windowRows + 1)) - height / 2
        pos.push([x, y, depth / 2 + 0.05])
      }
    }
    return pos
  }, [width, height, depth, windowRows, windowCols])

  const windowColor = useMemo(
    () => (Math.random() > 0.4 ? '#FFD580' : '#1a1a2e'),
    []
  )

  return (
    <group position={position}>
      {/* Main body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={color}
          roughness={0.85}
          metalness={0.05}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Rooftop trim */}
      <mesh position={[0, height / 2 + 0.15, 0]}>
        <boxGeometry args={[width + 0.3, 0.3, depth + 0.3]} />
        <meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.7).getStyle()} roughness={0.9} />
      </mesh>

      {/* Windows */}
      {windowPositions.map((wp, i) => (
        <mesh key={i} position={wp}>
          <planeGeometry args={[width * 0.18, height * 0.08]} />
          <meshStandardMaterial
            color={windowColor}
            emissive={windowColor}
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  )
}
