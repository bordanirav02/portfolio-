import { useFrame } from '@react-three/fiber'
import { Sky as DreiSky, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useWorldStore } from '../store/worldStore'

// We mutate a lerped config object each frame and pass it directly as props.
// DreiSky re-renders when props change — instead we override its shader uniforms directly.

const lerpedConfig = {
  sunX: 100, sunY: 10, sunZ: 100,
  turbidity: 8,
  rayleigh: 2,
}

const TARGET_CONFIGS = [
  // District 0 — golden hour
  { sunX: 100, sunY: 10,  sunZ: 100, turbidity: 8,  rayleigh: 2,   fogColor: '#E8A87C', fogNear: 80,  fogFar: 220 },
  // District 1 — late afternoon
  { sunX: 50,  sunY: 5,   sunZ: 80,  turbidity: 10, rayleigh: 2.5, fogColor: '#C9856B', fogNear: 70,  fogFar: 200 },
  // District 2 — dusk / purple
  { sunX: 0,   sunY: -5,  sunZ: 50,  turbidity: 14, rayleigh: 3,   fogColor: '#3d2b5e', fogNear: 60,  fogFar: 180 },
  // District 3 — blue hour
  { sunX: -50, sunY: -20, sunZ: 0,   turbidity: 20, rayleigh: 3.5, fogColor: '#0d1a3a', fogNear: 50,  fogFar: 160 },
  // District 4+ — night
  { sunX: -100,sunY: -50, sunZ: 0,   turbidity: 20, rayleigh: 4,   fogColor: '#050510', fogNear: 40,  fogFar: 130 },
  { sunX: -100,sunY: -60, sunZ:-50,  turbidity: 20, rayleigh: 4,   fogColor: '#020208', fogNear: 30,  fogFar: 100 },
]

function SkyController() {
  useFrame(({ scene }) => {
    const { currentDistrict } = useWorldStore.getState()
    const d = Math.min(currentDistrict, TARGET_CONFIGS.length - 1)
    const c = TARGET_CONFIGS[d]
    const alpha = 0.012

    lerpedConfig.sunX        += (c.sunX        - lerpedConfig.sunX)        * alpha
    lerpedConfig.sunY        += (c.sunY        - lerpedConfig.sunY)        * alpha
    lerpedConfig.sunZ        += (c.sunZ        - lerpedConfig.sunZ)        * alpha
    lerpedConfig.turbidity   += (c.turbidity   - lerpedConfig.turbidity)   * alpha
    lerpedConfig.rayleigh    += (c.rayleigh    - lerpedConfig.rayleigh)    * alpha

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(new THREE.Color(c.fogColor), 0.015)
      scene.fog.near  += (c.fogNear - scene.fog.near) * 0.015
      scene.fog.far   += (c.fogFar  - scene.fog.far)  * 0.015
    }
  })
  return null
}

export default function Sky() {
  const { currentDistrict } = useWorldStore.getState()
  const isNight = currentDistrict >= 4

  return (
    <>
      <SkyController />
      {!isNight && (
        <DreiSky
          distance={450000}
          sunPosition={[lerpedConfig.sunX, lerpedConfig.sunY, lerpedConfig.sunZ]}
          turbidity={lerpedConfig.turbidity}
          rayleigh={lerpedConfig.rayleigh}
          mieCoefficient={0.005}
          mieDirectionalG={0.7}
        />
      )}
      {isNight && (
        <Stars radius={120} depth={50} count={6000} factor={4} saturation={0} fade speed={0.5} />
      )}
    </>
  )
}
