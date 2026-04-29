interface TreeProps {
  position: [number, number, number]
  scale?: number
  darkMode?: boolean
}

export default function Tree({ position, scale = 1, darkMode = false }: TreeProps) {
  const trunkColor = darkMode ? '#1a0d05' : '#5C3A1E'
  const foliageColor = darkMode ? '#0d1a0a' : '#3A7A2A'

  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh castShadow position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 1.2, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={1} />
      </mesh>
      {/* Bottom foliage */}
      <mesh castShadow position={[0, 2.0, 0]}>
        <coneGeometry args={[0.9, 1.5, 6]} />
        <meshStandardMaterial color={foliageColor} roughness={0.9} flatShading />
      </mesh>
      {/* Mid foliage */}
      <mesh castShadow position={[0, 2.9, 0]}>
        <coneGeometry args={[0.65, 1.3, 6]} />
        <meshStandardMaterial color={foliageColor} roughness={0.9} flatShading />
      </mesh>
      {/* Top foliage */}
      <mesh castShadow position={[0, 3.7, 0]}>
        <coneGeometry args={[0.4, 1.0, 6]} />
        <meshStandardMaterial color={foliageColor} roughness={0.9} flatShading />
      </mesh>
    </group>
  )
}
