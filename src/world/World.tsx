import { useRef, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { useWorldStore } from '../store/worldStore'
import Character, { CharacterHandle } from './Character'
import Camera from './Camera'
import Sky from './Sky'
import PostFX from './PostFX'
import District1_Hero from '../districts/District1_Hero'
import District2_About from '../districts/District2_About'
import District3_Skills from '../districts/District3_Skills'
import District4_Projects from '../districts/District4_Projects'
import District5_Contact from '../districts/District5_Contact'

const FALL_TRIGGER_PROGRESS = 0.50

export default function World() {
  const characterRef = useRef<CharacterHandle>(null)
  const charGroupRef = useRef<THREE.Group | null>(null)
  const prevDistrictRef = useRef(0)
  const fallTriggeredRef = useRef(false)
  const pixelRatioRef = useRef(window.devicePixelRatio)

  const characterPosition = useWorldStore((s) => s.characterPosition)
  const currentDistrict = useWorldStore((s) => s.currentDistrict)
  const isFalling = useWorldStore((s) => s.isFalling)
  const setIsFalling = useWorldStore((s) => s.setIsFalling)
  const setShowContact = useWorldStore((s) => s.setShowContact)
  const scrollProgress = useWorldStore((s) => s.scrollProgress)

  // Pass character group ref through to Camera
  useFrame(() => {
    if (characterRef.current?.group && !charGroupRef.current) {
      charGroupRef.current = characterRef.current.group
    }

    // Fall transition trigger at 50% scroll (district 2→3)
    if (
      scrollProgress >= FALL_TRIGGER_PROGRESS &&
      !fallTriggeredRef.current &&
      prevDistrictRef.current < 3
    ) {
      fallTriggeredRef.current = true
      setIsFalling(true)
      setTimeout(() => setIsFalling(false), 1200)
    }

    if (scrollProgress < FALL_TRIGGER_PROGRESS - 0.05) {
      fallTriggeredRef.current = false
    }

    // Show contact form in district 4+
    setShowContact(scrollProgress >= 0.70)

    prevDistrictRef.current = currentDistrict
  })

  // Frustum culling by district
  const d = currentDistrict
  const isVisible = (districtIndex: number) => Math.abs(districtIndex - d) <= 1

  return (
    <>
      <PerformanceMonitor
        onDecline={() => {
          if (pixelRatioRef.current > 1) {
            pixelRatioRef.current -= 0.5
          }
        }}
      />

      {/* Scene fog */}
      <fog attach="fog" args={['#C9856B', 80, 220]} />

      {/* Global lighting */}
      <ambientLight intensity={0.35} color="#FFF0E0" />
      <directionalLight
        position={[20, 40, 20]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={400}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
        color="#FFE8C0"
      />
      <directionalLight position={[-20, 20, -20]} intensity={0.3} color="#8080FF" />

      {/* Sky */}
      <Suspense fallback={null}>
        <Sky />
      </Suspense>

      {/* Ground — full length base */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -140]}>
        <planeGeometry args={[120, 300]} />
        <meshStandardMaterial color="#8B5A3A" roughness={1} />
      </mesh>

      {/* Districts */}
      <Suspense fallback={null}>
        <District1_Hero characterPosition={characterPosition} visible={isVisible(0)} />
        <District2_About characterPosition={characterPosition} visible={isVisible(1)} />
        <District3_Skills characterPosition={characterPosition} visible={isVisible(2)} />
        <District4_Projects characterPosition={characterPosition} visible={isVisible(3)} />
        <District5_Contact characterPosition={characterPosition} visible={isVisible(4) || d >= 4} />
      </Suspense>

      {/* Character */}
      <Character ref={characterRef} />

      {/* Camera */}
      <Camera characterGroupRef={charGroupRef} />

      {/* Fall flash overlay handled in App.tsx */}

      {/* Post-processing */}
      <Suspense fallback={null}>
        <PostFX />
      </Suspense>

      {/* Fall transition white flash effect via a transparent plane */}
      {isFalling && (
        <mesh position={[0, 0, -1]} rotation={[0, 0, 0]}>
          <planeGeometry args={[999, 999]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthTest={false} />
        </mesh>
      )}
    </>
  )
}
