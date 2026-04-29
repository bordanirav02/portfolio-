import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

interface FloatingTextProps {
  text: string
  position: [number, number, number]
  color?: string
  size?: number
  proximityDistance?: number
  characterPosition?: THREE.Vector3
  subText?: string
  depth?: number
  floatAmplitude?: number
}

export default function FloatingText({
  text,
  position,
  color = '#ffffff',
  size = 1.2,
  proximityDistance = 18,
  characterPosition,
  subText,
  depth = 0.2,
  floatAmplitude = 0.06,
}: FloatingTextProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [opacity, setOpacity] = useState(0)
  const timeRef = useRef(0)

  useFrame((_, delta) => {
    timeRef.current += delta

    if (!groupRef.current) return

    // Proximity fade
    if (characterPosition) {
      const worldPos = new THREE.Vector3(...position)
      const dist = characterPosition.distanceTo(worldPos)
      const targetOpacity = dist < proximityDistance ? Math.max(0, (proximityDistance - dist) / proximityDistance) : 0
      setOpacity((prev) => prev + (targetOpacity - prev) * 0.06)
    } else {
      setOpacity(1)
    }

    // Float
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.8) * floatAmplitude
  })

  return (
    <group ref={groupRef} position={position}>
      <Text
        fontSize={size}
        color={color}
        anchorX="center"
        anchorY="middle"
        fillOpacity={opacity}
        outlineWidth={0.02}
        outlineColor="#000000"
        outlineOpacity={opacity * 0.5}
      >
        {text}
      </Text>

      {subText && (
        <Text
          position={[0, -size * 0.9, 0]}
          fontSize={size * 0.45}
          color={color}
          anchorX="center"
          anchorY="middle"
          fillOpacity={opacity * 0.75}
        >
          {subText}
        </Text>
      )}
      {depth}
    </group>
  )
}
