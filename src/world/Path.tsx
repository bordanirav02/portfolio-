import * as THREE from 'three'

// The main spline path the character follows through the world.
// Z axis: 0 (start) → -280 (end of contact zone).
// X varies slightly to give a natural curved path through each district.
export const worldPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(2, 0, -20),
  new THREE.Vector3(-1, 0, -40),
  new THREE.Vector3(1, 0, -60),
  new THREE.Vector3(0, 0, -80),
  new THREE.Vector3(-2, 0, -100),
  new THREE.Vector3(3, 0, -120),
  new THREE.Vector3(1, 0, -140),
  new THREE.Vector3(0, 0, -160),
  new THREE.Vector3(-1, 0, -180),
  new THREE.Vector3(2, 0, -200),
  new THREE.Vector3(0, 0, -220),
  new THREE.Vector3(-1, 0, -240),
  new THREE.Vector3(0, 0, -260),
  new THREE.Vector3(0, 0, -280),
], false, 'catmullrom', 0.5)

// Get world position at scroll progress [0..1]
export function getPathPosition(t: number): THREE.Vector3 {
  return worldPath.getPointAt(Math.max(0, Math.min(1, t)))
}

// Get tangent direction at scroll progress [0..1]
export function getPathTangent(t: number): THREE.Vector3 {
  return worldPath.getTangentAt(Math.max(0, Math.min(1, t)))
}
