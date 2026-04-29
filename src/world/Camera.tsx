import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useWorldStore } from '../store/worldStore'

const _offset = new THREE.Vector3()
const _target = new THREE.Vector3()
const _lookAt = new THREE.Vector3()

interface CameraProps {
  characterGroupRef: React.RefObject<THREE.Group | null>
}

export default function Camera({ characterGroupRef }: CameraProps) {
  const { camera } = useThree()
  const dampRef = useRef(0.04)

  useFrame(() => {
    const char = characterGroupRef.current
    if (!char) return

    const { isFalling, currentDistrict } = useWorldStore.getState()

    // Vary camera offset by district for cinematic feel
    let offsetZ = 9
    let offsetY = 3.5

    if (currentDistrict === 2) {
      // Motorcycle district — slightly wider/lower
      offsetZ = 11
      offsetY = 3
    } else if (currentDistrict === 3) {
      // Projects — higher up for dramatic view
      offsetZ = 10
      offsetY = 5
    }

    if (isFalling) {
      // Camera stays put while character falls — dramatic effect
      dampRef.current = 0.015
      offsetZ = 14
      offsetY = 8
    } else {
      dampRef.current = 0.04
    }

    // Compute offset in character's local space
    _offset.set(0, offsetY, offsetZ)
    _offset.applyEuler(char.rotation)
    _target.copy(char.position).add(_offset)

    camera.position.lerp(_target, dampRef.current)

    // Look at just above character
    _lookAt.copy(char.position).add(new THREE.Vector3(0, 1.5, 0))
    camera.lookAt(_lookAt)
  })

  return null
}
