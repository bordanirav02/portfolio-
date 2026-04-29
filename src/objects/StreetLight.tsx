interface StreetLightProps {
  position: [number, number, number]
  lightColor?: string
  intensity?: number
}

export default function StreetLight({
  position,
  lightColor = '#FFE8A0',
  intensity = 1.2,
}: StreetLightProps) {
  return (
    <group position={position}>
      {/* Pole */}
      <mesh castShadow position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 5, 6]} />
        <meshStandardMaterial color="#888" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Arm */}
      <mesh position={[0.5, 4.9, 0]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.04, 0.04, 1.2, 6]} />
        <meshStandardMaterial color="#888" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Lamp housing */}
      <mesh position={[0.95, 4.75, 0]}>
        <boxGeometry args={[0.3, 0.15, 0.2]} />
        <meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Light bulb */}
      <mesh position={[0.95, 4.67, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial
          color={lightColor}
          emissive={lightColor}
          emissiveIntensity={2}
          roughness={0.1}
        />
      </mesh>
      {/* Point light */}
      <pointLight
        position={[0.95, 4.5, 0]}
        color={lightColor}
        intensity={intensity}
        distance={12}
        decay={2}
      />
    </group>
  )
}
