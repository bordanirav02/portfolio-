import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  EffectComposer,
  Bloom,
  Vignette,
  DepthOfField,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useWorldStore } from '../store/worldStore'

export default function PostFX() {
  const bloomIntensityRef = useRef(0.8)
  const dofBokehRef = useRef(2)

  useFrame(() => {
    const { currentDistrict } = useWorldStore.getState()

    const targetBloom = currentDistrict === 2 ? 1.6 : currentDistrict >= 4 ? 1.2 : 0.8
    const targetDof = currentDistrict < 2 ? 2 : 0

    bloomIntensityRef.current += (targetBloom - bloomIntensityRef.current) * 0.02
    dofBokehRef.current += (targetDof - dofBokehRef.current) * 0.02
  })

  return (
    <EffectComposer>
      <Bloom
        intensity={bloomIntensityRef.current}
        luminanceThreshold={0.55}
        luminanceSmoothing={0.3}
        blendFunction={BlendFunction.ADD}
      />
      <DepthOfField
        focusDistance={0}
        focalLength={0.025}
        bokehScale={dofBokehRef.current}
      />
      <Vignette
        offset={0.3}
        darkness={0.65}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  )
}
