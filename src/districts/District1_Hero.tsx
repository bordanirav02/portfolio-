import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import Building from '../objects/Building'
import Tree from '../objects/Tree'
import StreetLight from '../objects/StreetLight'

interface Props {
  characterPosition: THREE.Vector3
  visible: boolean
}

function AnimatedFountain({ position }: { position: [number, number, number] }) {
  const waterRef = useRef<THREE.Mesh>(null)
  const rippleRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.PointLight>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (waterRef.current) {
      const mat = waterRef.current.material as THREE.MeshStandardMaterial
      mat.opacity = 0.7 + Math.sin(t * 1.5) * 0.1
    }
    if (rippleRef.current) {
      rippleRef.current.scale.x = 1 + Math.sin(t * 1.2) * 0.06
      rippleRef.current.scale.z = 1 + Math.sin(t * 1.2 + 0.5) * 0.06
    }
    if (glowRef.current) {
      glowRef.current.intensity = 1.2 + Math.sin(t * 2) * 0.4
    }
  })

  return (
    <group position={position}>
      {/* Outer basin */}
      <mesh receiveShadow>
        <cylinderGeometry args={[3.2, 3.5, 0.7, 28]} />
        <meshStandardMaterial color="#A05030" roughness={0.75} />
      </mesh>
      {/* Inner water */}
      <mesh ref={waterRef} position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.8, 28]} />
        <meshStandardMaterial
          color="#5BA8D4"
          roughness={0.05}
          metalness={0.2}
          transparent
          opacity={0.8}
        />
      </mesh>
      {/* Ripple ring */}
      <mesh ref={rippleRef} position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 2.6, 28]} />
        <meshBasicMaterial color="#7BC8E8" transparent opacity={0.25} />
      </mesh>
      {/* Pillar */}
      <mesh castShadow position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.2, 0.26, 2.2, 10]} />
        <meshStandardMaterial color="#C4744A" roughness={0.65} />
      </mesh>
      {/* Upper bowl */}
      <mesh castShadow position={[0, 2.6, 0]}>
        <cylinderGeometry args={[1.1, 1.2, 0.32, 20]} />
        <meshStandardMaterial color="#A05030" roughness={0.75} />
      </mesh>
      {/* Water light */}
      <pointLight ref={glowRef} position={[0, 1.5, 0]} color="#60B8FF" intensity={1.2} distance={16} decay={2} />
      <pointLight position={[0, 0.5, 0]} color="#FF8C00" intensity={0.9} distance={14} decay={2} />
    </group>
  )
}

function HeroText({ characterPosition }: { characterPosition: THREE.Vector3 }) {
  const nameRef = useRef<THREE.Group>(null)
  const subtitleRef = useRef<THREE.Group>(null)
  const scrollPromptRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)

  const nameOpacity = useRef(0)
  const subtitleOpacity = useRef(0)
  const scrollOpacity = useRef(0)

  useFrame((state) => {
    const t = state.clock.elapsedTime

    // Proximity-based opacity
    const d = characterPosition.distanceTo(new THREE.Vector3(0, 5.5, -15))
    const targetName = d < 60 ? Math.min(1, (60 - d) / 40) : 0
    nameOpacity.current += (targetName - nameOpacity.current) * 0.04

    const targetSub = d < 55 ? Math.min(1, (55 - d) / 35) : 0
    subtitleOpacity.current += (targetSub - subtitleOpacity.current) * 0.035

    const targetScroll = characterPosition.z > -12 ? 1 : 0
    scrollOpacity.current += (targetScroll - scrollOpacity.current) * 0.05

    // Float animation
    if (nameRef.current) {
      nameRef.current.position.y = 5.5 + Math.sin(t * 0.6) * 0.1
    }
    if (subtitleRef.current) {
      subtitleRef.current.position.y = 4.1 + Math.sin(t * 0.6 + 0.5) * 0.08
    }
    if (scrollPromptRef.current) {
      scrollPromptRef.current.position.y = 0.7 + Math.sin(t * 2) * 0.08
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.4
      ringRef.current.rotation.x = Math.sin(t * 0.3) * 0.2
      const mat = ringRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.15 + Math.sin(t * 1.5) * 0.05
    }
  })

  return (
    <>
      {/* Decorative orbit ring behind name */}
      <mesh ref={ringRef} position={[0, 5.5, -16]} rotation={[0.3, 0, 0]}>
        <torusGeometry args={[4.5, 0.04, 8, 60]} />
        <meshBasicMaterial color="#FF85A1" transparent opacity={0.15} />
      </mesh>

      {/* Name */}
      <group ref={nameRef} position={[0, 5.5, -15]}>
        <Text
          fontSize={2.6}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fillOpacity={nameOpacity.current}
          outlineWidth={0.04}
          outlineColor="#FF85A180"
          outlineOpacity={nameOpacity.current * 0.4}
          letterSpacing={0.02}
        >
          NIRAV BORDA
        </Text>
      </group>

      {/* Subtitle */}
      <group ref={subtitleRef} position={[0, 4.1, -15]}>
        <Text
          fontSize={0.58}
          color="#FF85A1"
          anchorX="center"
          anchorY="middle"
          fillOpacity={subtitleOpacity.current}
          outlineWidth={0.015}
          outlineColor="#000"
          letterSpacing={0.12}
        >
          FULL STACK · AI/ML ENGINEER · PACE UNIVERSITY 2026
        </Text>
      </group>

      {/* Scroll prompt */}
      <group ref={scrollPromptRef} position={[0, 0.7, -5]}>
        <Text
          fontSize={0.38}
          color="rgba(255,255,200,0.9)"
          anchorX="center"
          anchorY="middle"
          fillOpacity={scrollOpacity.current}
          letterSpacing={0.18}
        >
          SCROLL TO EXPLORE
        </Text>
      </group>
    </>
  )
}

function EiffelTower() {
  return (
    <group position={[-32, 0, -82]}>
      {/* Legs — 4 tapered bases */}
      {[[-3,-3],[-3,3],[3,-3],[3,3]].map(([x,z],i)=>(
        <mesh key={i} position={[x, 7, z]}>
          <boxGeometry args={[1.2, 14, 1.2]} />
          <meshStandardMaterial color="#1a0d30" roughness={1} />
        </mesh>
      ))}
      {/* Mid level crossbar */}
      <mesh position={[0, 16, 0]}>
        <boxGeometry args={[8, 0.9, 8]} />
        <meshStandardMaterial color="#1a0d30" roughness={1} />
      </mesh>
      {/* Tower body */}
      <mesh position={[0, 24, 0]}>
        <boxGeometry args={[3.2, 16, 3.2]} />
        <meshStandardMaterial color="#1a0d30" roughness={1} />
      </mesh>
      {/* Spire */}
      <mesh position={[0, 36, 0]}>
        <coneGeometry args={[1, 10, 6]} />
        <meshStandardMaterial color="#140a25" roughness={1} />
      </mesh>
      {/* Spire light */}
      <pointLight position={[0, 42, 0]} color="#FF6090" intensity={0.5} distance={20} decay={2} />
    </group>
  )
}

function FloatingParticles() {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const count = 120
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 40
      positions[i * 3 + 1] = Math.random() * 12
      positions[i * 3 + 2] = -5 - Math.random() * 50
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [])

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.008
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#FFC070" size={0.12} transparent opacity={0.55} sizeAttenuation />
    </points>
  )
}

import { useMemo } from 'react'

export default function District1_Hero({ characterPosition, visible }: Props) {
  return (
    <group visible={visible}>
      {/* Ground */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -20]}>
        <planeGeometry args={[80, 55]} />
        <meshStandardMaterial color="#C9856B" roughness={1} />
      </mesh>

      {/* Plaza cobblestone */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]}>
        <circleGeometry args={[9, 36]} />
        <meshStandardMaterial color="#B8704A" roughness={0.88} />
      </mesh>
      {/* Radial lines in plaza */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          receiveShadow
          rotation={[-Math.PI / 2, 0, (i / 8) * Math.PI * 2]}
          position={[0, 0.02, -10]}
        >
          <planeGeometry args={[0.08, 8.5]} />
          <meshStandardMaterial color="#A06040" roughness={1} />
        </mesh>
      ))}

      {/* Fountain */}
      <AnimatedFountain position={[0, 0, -10]} />

      {/* Hero text */}
      <HeroText characterPosition={characterPosition} />

      {/* Eiffel tower silhouette */}
      <EiffelTower />

      {/* Floating golden particles */}
      <FloatingParticles />

      {/* Left buildings */}
      <Building position={[-12, 5,  -5]} width={5} height={10} depth={5} color="#C4744A" />
      <Building position={[-12, 7, -18]} width={5} height={14} depth={5} color="#B86A40" />
      <Building position={[-12, 4, -30]} width={4} height={8}  depth={4} color="#CC7A50" />
      <Building position={[-14, 9, -42]} width={6} height={18} depth={6} color="#C07055" />

      {/* Right buildings */}
      <Building position={[12, 5,  -5]} width={5} height={10} depth={5} color="#B86A40" />
      <Building position={[12, 6, -18]} width={4} height={12} depth={5} color="#C4744A" />
      <Building position={[12, 4, -30]} width={5} height={8}  depth={4} color="#BC7055" />
      <Building position={[14, 8, -42]} width={6} height={16} depth={6} color="#C87060" />

      {/* Trees */}
      {[[-5,0,-3],[5,0,-3],[-6,0,-22],[6,0,-22],[-4,0,-35],[4,0,-35]].map(([x,y,z],i)=>(
        <Tree key={i} position={[x,y,z]} scale={0.9 + Math.random() * 0.4} />
      ))}

      {/* Street lamps */}
      {[-8,-18,-28,-38].map((z,i)=>(
        <StreetLight key={`l${i}`} position={[-8,0,z]} lightColor="#FFD080" intensity={1.1} />
      ))}
      {[-8,-18,-28,-38].map((z,i)=>(
        <StreetLight key={`r${i}`} position={[8,0,z]} lightColor="#FFD080" intensity={1.1} />
      ))}

      {/* Warm ambient fills */}
      <pointLight position={[-15,14,-25]} color="#FF6030" intensity={0.8} distance={45} />
      <pointLight position={[15, 12,-25]} color="#FF8040" intensity={0.6} distance={40} />
      <pointLight position={[0,   6, -2]} color="#FFA040" intensity={0.4} distance={20} />
    </group>
  )
}
