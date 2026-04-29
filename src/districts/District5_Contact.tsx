import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import Building from '../objects/Building'
import StreetLight from '../objects/StreetLight'

interface Props {
  characterPosition: THREE.Vector3
  visible: boolean
}

function StringLights({ startX, endX, y, z }: { startX: number; endX: number; y: number; z: number }) {
  const positions = Array.from({ length: 12 }).map((_, i) => {
    const t = i / 11
    return new THREE.Vector3(startX + (endX - startX) * t, y - Math.sin(t * Math.PI) * 0.5, z)
  })

  return (
    <>
      {positions.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[0.06, 6, 6]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? '#FFD080' : i % 3 === 1 ? '#FF85A1' : '#80C0FF'}
            emissive={i % 3 === 0 ? '#FFD080' : i % 3 === 1 ? '#FF85A1' : '#80C0FF'}
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}
    </>
  )
}

function ArchPortal({ position }: { position: [number, number, number] }) {
  const archRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (archRef.current) {
      const t = state.clock.elapsedTime
      const colors = ['#FF85A1', '#7F77DD', '#1D9E75', '#EF9F27']
      const idx = Math.floor(t * 0.5) % colors.length
      // Pulsing done via emissiveIntensity
    }
  })

  // Arch path
  const archCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-4, 0, 0),
    new THREE.Vector3(0, 7, 0),
    new THREE.Vector3(4, 0, 0)
  )

  const points = archCurve.getPoints(20)

  return (
    <group ref={archRef} position={position}>
      {/* Left pillar */}
      <mesh position={[-4, 3, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.4, 6, 8]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Right pillar */}
      <mesh position={[4, 3, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.4, 6, 8]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Arch segments */}
      {points.slice(0, -1).map((p, i) => {
        const next = points[i + 1]
        const mid = p.clone().add(next).multiplyScalar(0.5)
        const dir = next.clone().sub(p)
        const len = dir.length()
        return (
          <mesh key={i} position={[mid.x, mid.y, mid.z]}>
            <cylinderGeometry args={[0.12, 0.12, len, 6]} />
            <meshStandardMaterial
              color="#FF85A1"
              emissive="#FF85A1"
              emissiveIntensity={0.8}
              roughness={0.3}
            />
          </mesh>
        )
      })}

      {/* Portal glow fill */}
      <mesh position={[0, 3.5, -0.1]}>
        <planeGeometry args={[7.5, 7]} />
        <meshStandardMaterial
          color="#FF85A1"
          emissive="#FF85A1"
          emissiveIntensity={0.15}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Strong portal point light */}
      <pointLight position={[0, 4, 2]} color="#FF85A1" intensity={3} distance={20} decay={2} />

      {/* Text above arch */}
      <Text
        position={[0, 8.5, 0]}
        fontSize={0.5}
        color="rgba(255,255,255,0.8)"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#000"
      >
        THE END IS A NEW BEGINNING
      </Text>
    </group>
  )
}

export default function District5_Contact({ characterPosition: _cp, visible }: Props) {
  return (
    <group visible={visible}>
      {/* Ground — narrow alley */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -255]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#05050A" roughness={1} />
      </mesh>

      {/* Alley cobblestones */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -235 - i * 5]}>
          <planeGeometry args={[6, 4.5]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#0c0c18' : '#0a0a14'}
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* Closing buildings on both sides — narrowing alley */}
      <Building position={[-9, 6, -235]} width={4} height={12} depth={5} color="#08080F" />
      <Building position={[9, 6, -235]} width={4} height={12} depth={5} color="#08080F" />
      <Building position={[-8, 6, -248]} width={4} height={12} depth={5} color="#06060C" />
      <Building position={[8, 6, -248]} width={4} height={12} depth={5} color="#06060C" />
      <Building position={[-7, 7, -260]} width={4} height={14} depth={5} color="#05050A" />
      <Building position={[7, 7, -260]} width={4} height={14} depth={5} color="#05050A" />

      {/* String lights across the alley */}
      <StringLights startX={-8} endX={8} y={6} z={-238} />
      <StringLights startX={-7} endX={7} y={6} z={-248} />
      <StringLights startX={-6} endX={6} y={6} z={-258} />
      <StringLights startX={-8} endX={8} y={5.5} z={-243} />
      <StringLights startX={-7} endX={7} y={5.5} z={-253} />

      {/* Street lamps */}
      {[-233, -243, -253, -263].map((z, i) => (
        <StreetLight key={`l${i}`} position={[-5.5, 0, z]} lightColor="#FFD080" intensity={0.8} />
      ))}
      {[-233, -243, -253, -263].map((z, i) => (
        <StreetLight key={`r${i}`} position={[5.5, 0, z]} lightColor="#FFD080" intensity={0.8} />
      ))}

      {/* End arch portal */}
      <ArchPortal position={[0, 0, -272]} />

      {/* End wall */}
      <mesh position={[0, 8, -278]}>
        <boxGeometry args={[20, 16, 0.5]} />
        <meshStandardMaterial color="#03030A" roughness={1} />
      </mesh>

      {/* Ambient night fill */}
      <pointLight position={[0, 8, -250]} color="#0010AA" intensity={0.5} distance={40} />
      <pointLight position={[0, 4, -265]} color="#FF85A1" intensity={0.4} distance={25} />
    </group>
  )
}
