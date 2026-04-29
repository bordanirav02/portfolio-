import { useRef, useState, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import Building from '../objects/Building'
import StreetLight from '../objects/StreetLight'

interface Props {
  characterPosition: THREE.Vector3
  visible: boolean
}

interface SkillSign {
  text: string
  z: number
  side: 'left' | 'right'
  color: string
  xp: number
  years: string
}

const SKILLS: SkillSign[] = [
  { text: 'REACT.JS',          z: -92,  side: 'left',  color: '#61DAFB', xp: 92, years: '3yr' },
  { text: 'TYPESCRIPT',        z: -102, side: 'right', color: '#4A90D9', xp: 90, years: '2yr' },
  { text: 'PYTHON',            z: -112, side: 'left',  color: '#EF9F27', xp: 88, years: '3yr' },
  { text: 'THREE.JS',          z: -120, side: 'right', color: '#9A70FF', xp: 75, years: '1yr' },
  { text: 'NODE.JS',           z: -128, side: 'left',  color: '#68C063', xp: 84, years: '2yr' },
  { text: 'FLASK / FASTAPI',   z: -136, side: 'right', color: '#aaaaaa', xp: 85, years: '2yr' },
  { text: 'POSTGRESQL',        z: -143, side: 'left',  color: '#4E8BC9', xp: 78, years: '2yr' },
  { text: 'AWS · GCP',         z: -150, side: 'right', color: '#FF9900', xp: 72, years: '2yr' },
  { text: 'STABLE DIFFUSION',  z: -158, side: 'left',  color: '#D85A30', xp: 85, years: '1yr' },
  { text: 'YOLOV8 · SAM',      z: -165, side: 'right', color: '#D85A30', xp: 80, years: '1yr' },
]

function XPBar({ xp, color, width }: { xp: number; color: string; width: number }) {
  const filled = Math.round(xp / 10)
  return (
    <div style={{ display: 'flex', gap: 2, marginTop: 5 }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          style={{
            width: width / 10 - 2,
            height: 4,
            borderRadius: 2,
            background: i < filled ? color : 'rgba(255,255,255,0.1)',
            boxShadow: i < filled ? `0 0 4px ${color}` : 'none',
            transition: 'background 0.3s',
          }}
        />
      ))}
    </div>
  )
}

function SkillSignBoard({
  skill,
  characterPosition,
}: {
  skill: SkillSign
  characterPosition: THREE.Vector3
}) {
  const groupRef  = useRef<THREE.Group>(null)
  const glowRef   = useRef<THREE.PointLight>(null)
  const [hovered, setHovered] = useState(false)
  const [opacity, setOpacity] = useState(0)
  const scaleRef  = useRef(1)

  const xOffset = skill.side === 'left' ? -10.5 : 10.5
  const worldPos = useMemo(() => new THREE.Vector3(xOffset, 3.2, skill.z), [xOffset, skill.z])
  const rotY = skill.side === 'left' ? Math.PI * 0.07 : -Math.PI * 0.07

  useFrame((_, delta) => {
    const dist = characterPosition.distanceTo(worldPos)

    // Opacity based on proximity
    const targetOpacity = dist < 28 ? Math.max(0, Math.min(1, (28 - dist) / 18)) : 0
    setOpacity((prev) => prev + (targetOpacity - prev) * 0.06)

    // Scale pulse when approached
    const targetScale = dist < 20 ? 1.04 : 1
    scaleRef.current += (targetScale - scaleRef.current) * delta * 5

    if (groupRef.current) groupRef.current.scale.setScalar(scaleRef.current)

    // Glow flicker
    if (glowRef.current) {
      glowRef.current.intensity = (hovered ? 1.6 : 0.7) + Math.sin(Date.now() * 0.004) * 0.15
    }
  })

  return (
    <group
      ref={groupRef}
      position={[xOffset, 3.2, skill.z]}
      rotation={[0, rotY, 0]}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Sign mount bracket */}
      <mesh position={[0, 0.06, -0.22]}>
        <boxGeometry args={[5.8, 2.3, 0.18]} />
        <meshStandardMaterial color="#07070F" roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Neon border frame */}
      <mesh position={[0, 0.06, -0.14]}>
        <boxGeometry args={[6.0, 2.5, 0.06]} />
        <meshStandardMaterial
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={hovered ? 0.7 : 0.35}
          roughness={0.2}
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Corner accents */}
      {[[-2.7, 1.05],[2.7,1.05],[-2.7,-1.05],[2.7,-1.05]].map(([cx,cy],i)=>(
        <mesh key={i} position={[cx, cy + 0.06, -0.08]}>
          <boxGeometry args={[0.22, 0.22, 0.1]} />
          <meshStandardMaterial color={skill.color} emissive={skill.color} emissiveIntensity={1.5} />
        </mesh>
      ))}

      {/* Tech name text */}
      <Text
        position={[0, 0.42, 0]}
        fontSize={0.56}
        color={skill.color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.012}
        outlineColor="#000"
        fillOpacity={opacity}
        letterSpacing={0.06}
      >
        {skill.text}
      </Text>

      {/* Years badge */}
      <Text
        position={[2.1, 0.42, 0]}
        fontSize={0.2}
        color="rgba(255,255,255,0.4)"
        anchorX="center"
        anchorY="middle"
        fillOpacity={opacity * 0.8}
      >
        {skill.years}
      </Text>

      {/* XP value */}
      <Text
        position={[0, -0.38, 0]}
        fontSize={0.22}
        color={skill.color}
        anchorX="center"
        anchorY="middle"
        fillOpacity={opacity * 0.9}
      >
        {`${'▰'.repeat(Math.round(skill.xp / 10))}${'▱'.repeat(10 - Math.round(skill.xp / 10))}  ${skill.xp}%`}
      </Text>

      {/* Glow light */}
      <pointLight
        ref={glowRef}
        position={[0, 0, 1.2]}
        color={skill.color}
        intensity={0.7}
        distance={10}
        decay={2}
      />

      {/* Floor reflection pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, -0.5]}>
        <planeGeometry args={[5.5, 3.5]} />
        <meshStandardMaterial
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={0.08}
          transparent
          opacity={0.15}
          roughness={0.1}
        />
      </mesh>
    </group>
  )
}

function AvenueLights() {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const count = 80
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const skillColors = SKILLS.map((s) => new THREE.Color(s.color))
    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 22
      positions[i * 3 + 1] = Math.random() * 14 + 1
      positions[i * 3 + 2] = -82 - Math.random() * 85
      const c = skillColors[Math.floor(Math.random() * skillColors.length)]
      colors[i * 3]     = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color',    new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  useFrame((s) => {
    if (ref.current) {
      const pos = ref.current.geometry.attributes.position.array as Float32Array
      for (let i = 0; i < pos.length / 3; i++) {
        pos[i * 3 + 1] += Math.sin(s.clock.elapsedTime * 0.6 + i) * 0.003
      }
      ref.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial vertexColors size={0.12} transparent opacity={0.7} sizeAttenuation />
    </points>
  )
}

export default function District3_Skills({ characterPosition, visible }: Props) {
  return (
    <group visible={visible}>
      {/* Ground — dark asphalt avenue */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -127]}>
        <planeGeometry args={[80, 92]} />
        <meshStandardMaterial color="#0E0A18" roughness={0.95} />
      </mesh>

      {/* Road center markings */}
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -84 - i * 5.5]}>
          <planeGeometry args={[0.22, 2.8]} />
          <meshStandardMaterial color="#2a2240" roughness={1} />
        </mesh>
      ))}

      {/* Road edge glow strips */}
      {[-4.5, 4.5].map((x, i) => (
        <mesh key={i} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -127]}>
          <planeGeometry args={[0.12, 92]} />
          <meshStandardMaterial color="#6C63FF" emissive="#6C63FF" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* Left buildings (sign hosts) */}
      {SKILLS.filter((s) => s.side === 'left').map((s, i) => (
        <Building key={`lb${i}`} position={[-17, 5, s.z]} width={7} height={10} depth={7}
          color="#0d0818" emissive={s.color} emissiveIntensity={0.08} />
      ))}

      {/* Right buildings */}
      {SKILLS.filter((s) => s.side === 'right').map((s, i) => (
        <Building key={`rb${i}`} position={[17, 5, s.z]} width={7} height={10} depth={7}
          color="#0a0614" emissive={s.color} emissiveIntensity={0.08} />
      ))}

      {/* Filler buildings */}
      {[-97,-107,-115,-123,-130,-138,-148,-155,-163,-170].map((z, i) => (
        <group key={i}>
          <Building position={[-17, 3, z]} width={5} height={6} depth={5} color="#0b0714" />
          <Building position={[17, 3, z]} width={5} height={6} depth={5} color="#09050f" />
        </group>
      ))}

      {/* Skill signs */}
      {SKILLS.map((s) => (
        <SkillSignBoard key={s.text} skill={s} characterPosition={characterPosition} />
      ))}

      {/* Floating neon particles */}
      <AvenueLights />

      {/* Street lamps — neon purple */}
      {[-83,-93,-103,-113,-123,-133,-143,-153,-163,-170].map((z,i)=>(
        <StreetLight key={`l${i}`} position={[-6.5,0,z]} lightColor="#9060FF" intensity={0.7} />
      ))}
      {[-83,-93,-103,-113,-123,-133,-143,-153,-163,-170].map((z,i)=>(
        <StreetLight key={`r${i}`} position={[6.5,0,z]} lightColor="#9060FF" intensity={0.7} />
      ))}

      {/* Avenue ambient */}
      <pointLight position={[0, 12, -127]} color="#3010AA" intensity={2.5} distance={80} />
      <pointLight position={[-12, 6, -100]} color="#4020BB" intensity={0.7} distance={45} />
      <pointLight position={[12, 6, -150]} color="#6030CC" intensity={0.7} distance={45} />
    </group>
  )
}
