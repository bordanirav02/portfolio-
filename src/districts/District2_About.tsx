import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import Building from '../objects/Building'
import Tree from '../objects/Tree'
import StreetLight from '../objects/StreetLight'
import { useGitHubStats } from '../hooks/useGitHubStats'

interface Props {
  characterPosition: THREE.Vector3
  visible: boolean
}

function FerrisWheel({ position }: { position: [number, number, number] }) {
  const wheelRef = useRef<THREE.Group>(null)
  useFrame(() => {
    if (wheelRef.current) wheelRef.current.rotation.z += 0.0025
  })
  const gondolas = Array.from({ length: 8 }).map((_, i) => ({
    x: Math.cos((i / 8) * Math.PI * 2) * 6.5,
    y: Math.sin((i / 8) * Math.PI * 2) * 6.5,
  }))
  return (
    <group position={position}>
      <mesh position={[-3, 4, 0]} rotation={[0, 0, 0.48]}>
        <cylinderGeometry args={[0.14, 0.2, 9, 6]} />
        <meshStandardMaterial color="#7B3F10" roughness={0.8} />
      </mesh>
      <mesh position={[3, 4, 0]} rotation={[0, 0, -0.48]}>
        <cylinderGeometry args={[0.14, 0.2, 9, 6]} />
        <meshStandardMaterial color="#7B3F10" roughness={0.8} />
      </mesh>
      <group ref={wheelRef} position={[0, 8, 0]}>
        <mesh>
          <torusGeometry args={[6.5, 0.22, 8, 48]} />
          <meshStandardMaterial color="#8B4513" roughness={0.7} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
            <boxGeometry args={[0.08, 13, 0.08]} />
            <meshStandardMaterial color="#6B3410" roughness={0.9} />
          </mesh>
        ))}
        {gondolas.map((g, i) => (
          <mesh key={i} position={[g.x, g.y, 0.2]}>
            <boxGeometry args={[0.55, 0.45, 0.45]} />
            <meshStandardMaterial color="#C4744A" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string
  value: string | number
  color: string
}) {
  return (
    <div
      style={{
        flex: 1,
        background: `${color}18`,
        border: `1px solid ${color}44`,
        borderRadius: 10,
        padding: '12px 10px',
        textAlign: 'center',
        minWidth: 70,
      }}
    >
      <div
        style={{
          fontSize: 20,
          fontWeight: 800,
          color,
          letterSpacing: '-0.03em',
          lineHeight: 1,
          marginBottom: 4,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 9,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.4)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}
      >
        {label}
      </div>
    </div>
  )
}

function AboutPanel({
  position,
  characterPosition,
}: {
  position: [number, number, number]
  characterPosition: THREE.Vector3
}) {
  const { stats } = useGitHubStats()
  const dist = characterPosition.distanceTo(new THREE.Vector3(...position))
  const opacity = dist < 18 ? Math.max(0, Math.min(1, (18 - dist) / 12)) : 0

  return (
    <Html position={position} center distanceFactor={15} zIndexRange={[20, 0]}>
      <div
        style={{
          opacity,
          transition: 'opacity 0.35s ease',
          background: 'rgba(8,8,20,0.92)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 14,
          padding: '22px 24px',
          fontFamily: 'Inter, sans-serif',
          width: 280,
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          {stats.avatarUrl ? (
            <img
              src={stats.avatarUrl}
              alt="Nirav Borda"
              style={{ width: 40, height: 40, borderRadius: '50%', border: '2px solid rgba(255,133,161,0.5)' }}
            />
          ) : (
            <div
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'linear-gradient(135deg, #6C63FF, #FF85A1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 700, color: '#fff',
                flexShrink: 0,
              }}
            >
              NB
            </div>
          )}
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Nirav Borda</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 1 }}>
              {stats.location || 'New York, USA'}
            </div>
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, marginBottom: 16 }}>
          MS CS @ Pace University — Graduating May 2026.
          Building AI-powered apps and full-stack platforms.
        </p>

        {/* GitHub stats */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          <StatCard label="Repos"     value={stats.publicRepos || '—'} color="#6C63FF" />
          <StatCard label="Stars"     value={stats.totalStars  || '—'} color="#FFD700" />
          <StatCard label="Top Lang"  value={stats.topLanguage || '—'} color="#FF85A1" />
        </div>

        {/* GitHub link */}
        <a
          href="https://github.com/bordanirav02"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 11, color: 'rgba(255,255,255,0.5)',
            textDecoration: 'none', transition: 'color 0.2s',
          }}
        >
          <span style={{ opacity: 0.6 }}>⬡</span>
          github.com/bordanirav02
        </a>
      </div>
    </Html>
  )
}

function ContribGraphPanel({
  position,
  characterPosition,
}: {
  position: [number, number, number]
  characterPosition: THREE.Vector3
}) {
  const dist = characterPosition.distanceTo(new THREE.Vector3(...position))
  const opacity = dist < 18 ? Math.max(0, Math.min(1, (18 - dist) / 12)) : 0

  return (
    <Html position={position} center distanceFactor={15} zIndexRange={[20, 0]}>
      <div
        style={{
          opacity,
          transition: 'opacity 0.35s ease',
          background: 'rgba(8,8,20,0.92)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 14,
          padding: '18px 20px',
          fontFamily: 'Inter, sans-serif',
          width: 300,
          backdropFilter: 'blur(16px)',
        }}
      >
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.35)',
            marginBottom: 12,
          }}
        >
          GitHub Contributions
        </div>
        <img
          src="https://ghchart.rshah.org/6C63FF/bordanirav02"
          alt="GitHub contribution chart"
          style={{
            width: '100%',
            borderRadius: 8,
            opacity: 0.85,
            filter: 'brightness(1.1)',
          }}
        />
        <div
          style={{
            fontSize: 10,
            color: 'rgba(255,255,255,0.25)',
            marginTop: 8,
            textAlign: 'right',
          }}
        >
          via ghchart.rshah.org
        </div>
      </div>
    </Html>
  )
}

export default function District2_About({ characterPosition, visible }: Props) {
  return (
    <group visible={visible}>
      {/* Ground */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -60]}>
        <planeGeometry args={[80, 52]} />
        <meshStandardMaterial color="#B87050" roughness={1} />
      </mesh>

      {/* Grass patches */}
      {[[-6,-52],[6,-52],[-8,-65],[8,-65],[-5,-72],[5,-72]].map(([x,z],i)=>(
        <mesh key={i} receiveShadow rotation={[-Math.PI/2,0,0]} position={[x,0.02,z]}>
          <circleGeometry args={[3.2,14]} />
          <meshStandardMaterial color="#7ab648" roughness={0.9} />
        </mesh>
      ))}

      {/* Park benches */}
      {[[-4,-55],[4,-55],[-4,-69],[4,-69]].map(([x,z],i)=>(
        <group key={i} position={[x,0,z]}>
          <mesh position={[0,0.35,0]}>
            <boxGeometry args={[1.5,0.1,0.5]} />
            <meshStandardMaterial color="#8B4513" roughness={0.9} />
          </mesh>
          <mesh position={[-0.6,0.18,0]}>
            <boxGeometry args={[0.1,0.36,0.46]} />
            <meshStandardMaterial color="#6B3410" roughness={0.9} />
          </mesh>
          <mesh position={[0.6,0.18,0]}>
            <boxGeometry args={[0.1,0.36,0.46]} />
            <meshStandardMaterial color="#6B3410" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Buildings */}
      <Building position={[-14,4,-50]}  width={5} height={8}  depth={5} color="#A06040" />
      <Building position={[-14,5,-65]}  width={4} height={10} depth={5} color="#B07050" />
      <Building position={[-14,4,-78]}  width={5} height={8}  depth={5} color="#A05535" />
      <Building position={[14, 4,-50]}  width={5} height={8}  depth={5} color="#B07050" />
      <Building position={[14, 5,-65]}  width={5} height={10} depth={5} color="#A06040" />
      <Building position={[14, 4,-78]}  width={4} height={8}  depth={4} color="#C07055" />

      {/* Trees */}
      <Tree position={[-7,0,-48]} />
      <Tree position={[7,0,-48]} />
      <Tree position={[-9,0,-62]} scale={1.2} />
      <Tree position={[9,0,-62]} scale={0.9} />
      <Tree position={[-6,0,-75]} scale={1.1} />
      <Tree position={[6,0,-75]} scale={1.0} />

      {/* Street lamps */}
      {[-48,-58,-68,-78].map((z,i)=>(
        <StreetLight key={`l${i}`} position={[-9,0,z]} lightColor="#FFD080" />
      ))}
      {[-48,-58,-68,-78].map((z,i)=>(
        <StreetLight key={`r${i}`} position={[9,0,z]} lightColor="#FFD080" />
      ))}

      {/* Ferris wheel */}
      <FerrisWheel position={[24,0,-68]} />

      {/* About panel with GitHub stats */}
      <AboutPanel position={[-4,3,-54]} characterPosition={characterPosition} />

      {/* Contribution graph panel */}
      <ContribGraphPanel position={[5,3,-70]} characterPosition={characterPosition} />

      {/* Ambient fills */}
      <pointLight position={[0,8,-62]} color="#90C060" intensity={0.3} distance={32} />
      <pointLight position={[20,10,-68]} color="#CC6030" intensity={0.4} distance={25} />
    </group>
  )
}
