import { useRef, forwardRef, useImperativeHandle, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWorldStore } from '../store/worldStore'
import { getPathPosition, getPathTangent } from './Path'

export interface CharacterHandle {
  group: THREE.Group | null
}

// Smooth value interpolator class
class Lerped {
  value: number
  constructor(init: number) { this.value = init }
  to(target: number, alpha: number) {
    this.value += (target - this.value) * alpha
    return this.value
  }
}

const Character = forwardRef<CharacterHandle>((_, ref) => {
  const groupRef    = useRef<THREE.Group>(null)
  const bodyRef     = useRef<THREE.Group>(null)   // entire upper body group
  const headRef     = useRef<THREE.Mesh>(null)
  const torsoRef    = useRef<THREE.Mesh>(null)
  const lArmRef     = useRef<THREE.Group>(null)
  const rArmRef     = useRef<THREE.Group>(null)
  const lLegRef     = useRef<THREE.Group>(null)
  const rLegRef     = useRef<THREE.Group>(null)
  const shadowRef   = useRef<THREE.Mesh>(null)
  const motoRef     = useRef<THREE.Group>(null)

  // Shadow plane material (blob shadow)
  const shadowMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }),
    []
  )

  // Lerped values for smooth state transitions
  const lerpedY     = useRef(new Lerped(0))
  const lerpedLean  = useRef(new Lerped(0))
  const lerpedBob   = useRef(new Lerped(0))
  const prevScroll  = useRef(0)
  const tRef        = useRef(0)
  const targetY     = useRef(0)
  const isRidingRef = useRef(false)
  const wasRiding   = useRef(false)

  useImperativeHandle(ref, () => ({ group: groupRef.current }))

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) // cap delta
    tRef.current += dt
    const t = tRef.current

    const state = useWorldStore.getState()
    const { scrollProgress, currentDistrict, isFalling, setCharacterPosition } = state

    // Scroll speed
    const rawSpeed = Math.abs(scrollProgress - prevScroll.current) / dt
    prevScroll.current = scrollProgress
    const speed = Math.min(rawSpeed, 4)

    const isMoving = speed > 0.002
    const isRiding = currentDistrict === 2
    isRidingRef.current = isRiding

    // World position from path
    const pos   = getPathPosition(scrollProgress)
    const tang  = getPathTangent(scrollProgress)
    const angle = Math.atan2(tang.x, tang.z) + Math.PI

    if (!groupRef.current) return

    // Y position (handle fall)
    if (isFalling) {
      targetY.current -= dt * 14
    } else {
      targetY.current = pos.y
    }
    lerpedY.current.to(targetY.current, isFalling ? 1 : dt * 8)
    groupRef.current.position.set(pos.x, lerpedY.current.value, pos.z)
    setCharacterPosition(groupRef.current.position.clone())

    // Rotation — smooth yaw toward path tangent
    const curY = groupRef.current.rotation.y
    let delta_a = angle - curY
    while (delta_a > Math.PI) delta_a -= Math.PI * 2
    while (delta_a < -Math.PI) delta_a += Math.PI * 2
    groupRef.current.rotation.y = curY + delta_a * Math.min(dt * 6, 1)

    // Shadow blob scales with height off ground
    if (shadowRef.current) {
      const shadowScale = Math.max(0.2, 1 - Math.max(lerpedY.current.value, 0) * 0.03)
      shadowRef.current.scale.setScalar(shadowScale)
      const sm = shadowRef.current.material as THREE.MeshBasicMaterial
      sm.opacity = shadowScale * 0.35
      shadowRef.current.position.y = -lerpedY.current.value + 0.02
    }

    // Motorcycle visibility
    if (motoRef.current) {
      motoRef.current.visible = isRiding
      if (!wasRiding.current && isRiding) {
        // Mount animation — character pops onto bike
      }
    }
    wasRiding.current = isRiding

    // ── ANIMATION STATES ──────────────────────────────────────────────

    if (isRiding) {
      // Riding: lean forward, spread legs over tank
      const lean = lerpedLean.current.to(0.35, dt * 5)
      if (bodyRef.current) bodyRef.current.rotation.x = lean
      if (headRef.current) headRef.current.rotation.x = -lean * 0.3

      if (lArmRef.current) {
        lArmRef.current.rotation.x = 0.8
        lArmRef.current.position.set(-0.28, 0, 0.22)
      }
      if (rArmRef.current) {
        rArmRef.current.rotation.x = 0.8
        rArmRef.current.position.set(0.28, 0, 0.22)
      }
      if (lLegRef.current) {
        lLegRef.current.rotation.x = 0.6
        lLegRef.current.position.set(-0.22, -0.38, 0)
      }
      if (rLegRef.current) {
        rLegRef.current.rotation.x = 0.6
        rLegRef.current.position.set(0.22, -0.38, 0)
      }

      // Engine vibration
      if (torsoRef.current) torsoRef.current.position.y = Math.sin(t * 30) * 0.004

    } else if (isMoving) {
      // Walking / running
      const freq = 5 + speed * 1.5
      const amp  = Math.min(0.1 + speed * 0.04, 0.55)
      const swing = Math.sin(t * freq) * amp
      const strideZ = Math.cos(t * freq) * 0.04

      if (bodyRef.current) bodyRef.current.rotation.x = lerpedLean.current.to(0, dt * 4)
      if (headRef.current) headRef.current.rotation.x = 0

      // Arms swing (opposite to legs)
      if (lArmRef.current) {
        lArmRef.current.rotation.x = swing
        lArmRef.current.rotation.z = -0.08
        lArmRef.current.position.set(-0.34, 0, strideZ)
      }
      if (rArmRef.current) {
        rArmRef.current.rotation.x = -swing
        rArmRef.current.rotation.z = 0.08
        rArmRef.current.position.set(0.34, 0, -strideZ)
      }

      // Leg stride
      if (lLegRef.current) {
        lLegRef.current.rotation.x = -swing * 0.85
        lLegRef.current.position.set(-0.14, -0.38, 0)
      }
      if (rLegRef.current) {
        rLegRef.current.rotation.x = swing * 0.85
        rLegRef.current.position.set(0.14, -0.38, 0)
      }

      // Body bob — subtle up/down
      const bob = lerpedBob.current.to(Math.abs(Math.sin(t * freq * 2)) * 0.03, dt * 10)
      if (torsoRef.current) torsoRef.current.position.y = bob

    } else {
      // Idle — breathing + weight shift
      const breathe = Math.sin(t * 1.2) * 0.012
      const sway = Math.sin(t * 0.7) * 0.015

      if (bodyRef.current) {
        bodyRef.current.rotation.x = lerpedLean.current.to(0, dt * 3)
        bodyRef.current.rotation.z = sway * 0.2
      }
      if (headRef.current) {
        headRef.current.rotation.x = 0
        headRef.current.rotation.y = Math.sin(t * 0.4) * 0.08 // idle look-around
      }
      if (torsoRef.current) {
        torsoRef.current.position.y = breathe
      }
      if (lArmRef.current) {
        lArmRef.current.rotation.x = 0
        lArmRef.current.rotation.z = -0.12 + sway
        lArmRef.current.position.set(-0.34, 0, 0)
      }
      if (rArmRef.current) {
        rArmRef.current.rotation.x = 0
        rArmRef.current.rotation.z = 0.12 - sway
        rArmRef.current.position.set(0.34, 0, 0)
      }
      if (lLegRef.current) {
        lLegRef.current.rotation.x = 0
        lLegRef.current.position.set(-0.14, -0.38, 0)
      }
      if (rLegRef.current) {
        rLegRef.current.rotation.x = 0
        rLegRef.current.position.set(0.14, -0.38, 0)
      }
      lerpedBob.current.to(0, dt * 4)
    }
  })

  // Materials
  const skinMat  = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FFCD94', roughness: 0.75 }), [])
  const hairMat  = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1A0C06', roughness: 0.95 }), [])
  const jacketMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#16162A', roughness: 0.65, metalness: 0.1 }), [])
  const jacketAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6C63FF', roughness: 0.5, emissive: '#6C63FF', emissiveIntensity: 0.3 }), [])
  const pantsMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1E1E38', roughness: 0.8 }), [])
  const shoesMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0A0A0A', roughness: 0.7 }), [])
  const motoMat  = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0a0a14', roughness: 0.3, metalness: 0.7 }), [])
  const motoAccMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6C63FF', roughness: 0.3, emissive: '#6C63FF', emissiveIntensity: 0.6 }), [])
  const wheelMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.6, metalness: 0.4 }), [])

  return (
    <group ref={groupRef}>
      {/* Blob shadow on ground */}
      <mesh ref={shadowRef} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.55, 16]} />
        <primitive object={shadowMat} />
      </mesh>

      {/* ── UPPER BODY GROUP (pivots for lean) ── */}
      <group ref={bodyRef} position={[0, 1.02, 0]}>
        {/* Torso */}
        <mesh ref={torsoRef} castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.5, 0.68, 0.26]} />
          <primitive object={jacketMat} />
        </mesh>

        {/* Jacket collar accent stripe */}
        <mesh castShadow position={[0, 0.28, 0.14]}>
          <boxGeometry args={[0.22, 0.08, 0.02]} />
          <primitive object={jacketAccent} />
        </mesh>

        {/* Collar */}
        <mesh castShadow position={[0, 0.32, 0.05]}>
          <boxGeometry args={[0.28, 0.1, 0.08]} />
          <primitive object={skinMat} />
        </mesh>

        {/* Head */}
        <group ref={headRef} position={[0, 0.58, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.4, 0.34]} />
            <primitive object={skinMat} />
          </mesh>
          {/* Hair top */}
          <mesh castShadow position={[0, 0.22, 0]}>
            <boxGeometry args={[0.38, 0.1, 0.32]} />
            <primitive object={hairMat} />
          </mesh>
          {/* Hair back */}
          <mesh castShadow position={[0, 0.12, -0.17]}>
            <boxGeometry args={[0.34, 0.22, 0.05]} />
            <primitive object={hairMat} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.1, 0.04, 0.18]}>
            <boxGeometry args={[0.07, 0.06, 0.01]} />
            <meshBasicMaterial color="#1a0a05" />
          </mesh>
          <mesh position={[0.1, 0.04, 0.18]}>
            <boxGeometry args={[0.07, 0.06, 0.01]} />
            <meshBasicMaterial color="#1a0a05" />
          </mesh>
          {/* Eye shine */}
          <mesh position={[-0.09, 0.07, 0.185]}>
            <boxGeometry args={[0.025, 0.025, 0.01]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.11, 0.07, 0.185]}>
            <boxGeometry args={[0.025, 0.025, 0.01]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* LEFT ARM GROUP */}
        <group ref={lArmRef} position={[-0.34, 0, 0]}>
          {/* Upper arm */}
          <mesh castShadow position={[0, -0.15, 0]}>
            <boxGeometry args={[0.15, 0.3, 0.15]} />
            <primitive object={jacketMat} />
          </mesh>
          {/* Elbow joint */}
          <mesh castShadow position={[0, -0.3, 0]}>
            <boxGeometry args={[0.13, 0.08, 0.13]} />
            <primitive object={jacketMat} />
          </mesh>
          {/* Forearm */}
          <mesh castShadow position={[0, -0.44, 0]}>
            <boxGeometry args={[0.12, 0.22, 0.12]} />
            <primitive object={skinMat} />
          </mesh>
          {/* Hand */}
          <mesh castShadow position={[0, -0.58, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.08]} />
            <primitive object={skinMat} />
          </mesh>
        </group>

        {/* RIGHT ARM GROUP */}
        <group ref={rArmRef} position={[0.34, 0, 0]}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <boxGeometry args={[0.15, 0.3, 0.15]} />
            <primitive object={jacketMat} />
          </mesh>
          <mesh castShadow position={[0, -0.3, 0]}>
            <boxGeometry args={[0.13, 0.08, 0.13]} />
            <primitive object={jacketMat} />
          </mesh>
          <mesh castShadow position={[0, -0.44, 0]}>
            <boxGeometry args={[0.12, 0.22, 0.12]} />
            <primitive object={skinMat} />
          </mesh>
          <mesh castShadow position={[0, -0.58, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.08]} />
            <primitive object={skinMat} />
          </mesh>
        </group>
      </group>

      {/* ── LOWER BODY ── */}
      {/* Hip connector */}
      <mesh castShadow position={[0, 0.68, 0]}>
        <boxGeometry args={[0.44, 0.16, 0.24]} />
        <primitive object={pantsMat} />
      </mesh>

      {/* LEFT LEG */}
      <group ref={lLegRef} position={[-0.14, 0.62, 0]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <boxGeometry args={[0.17, 0.36, 0.18]} />
          <primitive object={pantsMat} />
        </mesh>
        {/* Knee */}
        <mesh castShadow position={[0, -0.38, 0]}>
          <boxGeometry args={[0.15, 0.1, 0.16]} />
          <primitive object={pantsMat} />
        </mesh>
        {/* Lower leg */}
        <mesh castShadow position={[0, -0.55, 0]}>
          <boxGeometry args={[0.14, 0.26, 0.15]} />
          <primitive object={pantsMat} />
        </mesh>
        {/* Shoe */}
        <mesh castShadow position={[0, -0.72, 0.04]}>
          <boxGeometry args={[0.15, 0.1, 0.22]} />
          <primitive object={shoesMat} />
        </mesh>
      </group>

      {/* RIGHT LEG */}
      <group ref={rLegRef} position={[0.14, 0.62, 0]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <boxGeometry args={[0.17, 0.36, 0.18]} />
          <primitive object={pantsMat} />
        </mesh>
        <mesh castShadow position={[0, -0.38, 0]}>
          <boxGeometry args={[0.15, 0.1, 0.16]} />
          <primitive object={pantsMat} />
        </mesh>
        <mesh castShadow position={[0, -0.55, 0]}>
          <boxGeometry args={[0.14, 0.26, 0.15]} />
          <primitive object={pantsMat} />
        </mesh>
        <mesh castShadow position={[0, -0.72, 0.04]}>
          <boxGeometry args={[0.15, 0.1, 0.22]} />
          <primitive object={shoesMat} />
        </mesh>
      </group>

      {/* ── MOTORCYCLE ── */}
      <group ref={motoRef} visible={false} position={[0, -0.08, 0.12]}>
        {/* Main tank / body */}
        <mesh castShadow position={[0, 0.5, 0]}>
          <boxGeometry args={[0.4, 0.28, 1.5]} />
          <primitive object={motoMat} />
        </mesh>
        {/* Tank top */}
        <mesh position={[0, 0.66, -0.1]}>
          <boxGeometry args={[0.36, 0.1, 0.7]} />
          <primitive object={motoAccMat} />
        </mesh>
        {/* Headlight */}
        <mesh position={[0, 0.55, -0.78]}>
          <boxGeometry args={[0.18, 0.12, 0.08]} />
          <meshStandardMaterial color="#FFF8E0" emissive="#FFF8E0" emissiveIntensity={2} />
        </mesh>
        {/* Headlight glow */}
        <pointLight position={[0, 0.55, -1]} color="#FFF8E0" intensity={0.8} distance={5} decay={2} />
        {/* Seat */}
        <mesh castShadow position={[0, 0.68, 0.3]}>
          <boxGeometry args={[0.32, 0.08, 0.65]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.9} />
        </mesh>
        {/* Front fork */}
        <mesh position={[0, 0.3, -0.72]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.06, 0.65, 0.06]} />
          <meshStandardMaterial color="#555" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Handlebar */}
        <mesh position={[0, 0.72, -0.55]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.65, 8]} />
          <meshStandardMaterial color="#666" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Front wheel */}
        <group position={[0, 0.28, -0.72]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.3, 0.09, 8, 20]} />
            <primitive object={wheelMat} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#888" metalness={0.9} />
          </mesh>
        </group>
        {/* Back wheel */}
        <group position={[0, 0.28, 0.72]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.3, 0.09, 8, 20]} />
            <primitive object={wheelMat} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#888" metalness={0.9} />
          </mesh>
        </group>
        {/* Exhaust */}
        <mesh position={[0.24, 0.32, 0.7]} rotation={[0.1, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.6, 8]} />
          <meshStandardMaterial color="#555" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Engine glow */}
        <pointLight position={[0, 0.4, 0]} color="#FF4000" intensity={0.5} distance={2} decay={2} />
      </group>
    </group>
  )
})

Character.displayName = 'Character'
export default Character
