import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Text } from '@react-three/drei'
import * as THREE from 'three'
import Building from '../objects/Building'
import StreetLight from '../objects/StreetLight'
import { useGitHubRepos, Project } from '../hooks/useGitHubRepos'
import { timeAgo } from '../hooks/useGitHubStats'

interface Props {
  characterPosition: THREE.Vector3
  visible: boolean
}

const DIFFICULTY_CONFIG = {
  legendary: { label: 'LEGENDARY', color: '#EF9F27', glow: 'rgba(239,159,39,0.25)', border: '#EF9F27' },
  epic:      { label: 'EPIC',      color: '#7F77DD', glow: 'rgba(127,119,221,0.25)', border: '#7F77DD' },
  rare:      { label: 'RARE',      color: '#1D9E75', glow: 'rgba(29,158,117,0.25)',  border: '#1D9E75' },
  'coming-soon': { label: 'MYTHIC', color: '#D85A30', glow: 'rgba(216,90,48,0.25)',  border: '#D85A30' },
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178C6', JavaScript: '#F7DF1E', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#DEA584', Java: '#B07219', 'C++': '#F34B7D',
  CSS: '#563D7C', HTML: '#E34C26', Unknown: '#888',
}

function getLangColor(lang: string) {
  return LANG_COLORS[lang] ?? '#888'
}

function LoadingBillboard({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (ref.current) {
      const m = ref.current.material as THREE.MeshStandardMaterial
      m.emissiveIntensity = 0.3 + Math.sin(s.clock.elapsedTime * 2) * 0.2
    }
  })
  return (
    <mesh ref={ref} position={position}>
      <boxGeometry args={[9, 6, 0.3]} />
      <meshStandardMaterial color="#0d0d1a" emissive="#6C63FF" emissiveIntensity={0.3} roughness={0.5} />
    </mesh>
  )
}

function ProjectCard({ project, size }: { project: Project; size: 'large' | 'small' }) {
  const cfg = DIFFICULTY_CONFIG[project.difficulty]
  const isComingSoon = project.status === 'coming-soon'
  const w = size === 'large' ? 340 : 260
  const updated = timeAgo(project.updatedAt)

  return (
    <div
      style={{
        width: w,
        background: 'rgba(8,8,20,0.97)',
        border: `1.5px solid ${cfg.border}`,
        borderRadius: 12,
        padding: size === 'large' ? '20px 22px' : '14px 16px',
        fontFamily: 'Inter, sans-serif',
        boxShadow: `0 0 32px ${cfg.glow}, inset 0 0 24px rgba(0,0,0,0.6)`,
        backdropFilter: 'blur(16px)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top shimmer line */}
      <div
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, height: 1,
          background: `linear-gradient(90deg, transparent, ${cfg.border}, transparent)`,
          opacity: 0.6,
        }}
      />

      {/* Thumbnail / language badge */}
      <div
        style={{
          width: '100%',
          height: size === 'large' ? 80 : 50,
          borderRadius: 8,
          marginBottom: 12,
          background: project.thumbnail
            ? `url(${project.thumbnail}) center/cover no-repeat`
            : `linear-gradient(135deg, ${getLangColor(project.language)}22, ${cfg.border}22)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `1px solid rgba(255,255,255,0.07)`,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {!project.thumbnail && (
          <span style={{ fontSize: size === 'large' ? 28 : 20, opacity: 0.4 }}>
            {project.language[0]}
          </span>
        )}
        {/* Stars badge */}
        {project.stars > 0 && (
          <div
            style={{
              position: 'absolute', top: 6, right: 8,
              background: 'rgba(0,0,0,0.7)',
              borderRadius: 12,
              padding: '2px 8px',
              fontSize: 10,
              color: '#FFD700',
              fontWeight: 600,
            }}
          >
            ⭐ {project.stars}
          </div>
        )}
      </div>

      {/* Difficulty badge */}
      <div
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: `${cfg.glow}`,
          border: `1px solid ${cfg.border}`,
          borderRadius: 4,
          padding: '2px 8px',
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: cfg.color,
          marginBottom: 8,
        }}
      >
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.color, display: 'inline-block' }} />
        {cfg.label}
      </div>

      {/* Title */}
      {isComingSoon ? (
        <div
          style={{
            fontSize: size === 'large' ? 15 : 12,
            fontWeight: 700,
            color: cfg.color,
            marginBottom: 6,
            letterSpacing: '-0.01em',
            position: 'relative',
          }}
        >
          <span data-text={project.title} className="glitch-text" style={{ position: 'relative', display: 'inline-block' }}>
            {project.title}
          </span>
        </div>
      ) : (
        <h3
          style={{
            fontSize: size === 'large' ? 15 : 12,
            fontWeight: 700,
            color: '#fff',
            margin: '0 0 6px',
            letterSpacing: '-0.01em',
            lineHeight: 1.3,
          }}
        >
          {project.title}
        </h3>
      )}

      {/* Description */}
      {isComingSoon ? (
        <div style={{ fontSize: 11, color: cfg.color, letterSpacing: '0.05em', marginBottom: 8, fontFamily: 'monospace' }}>
          ████████████████████████████
        </div>
      ) : (
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', margin: '0 0 10px', lineHeight: 1.5 }}>
          {project.description.length > (size === 'large' ? 110 : 70)
            ? project.description.slice(0, size === 'large' ? 110 : 70) + '…'
            : project.description}
        </p>
      )}

      {/* Tech stack pills */}
      {!isComingSoon && project.techStack.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
          {project.techStack.slice(0, size === 'large' ? 5 : 3).map((t) => (
            <span
              key={t}
              style={{
                fontSize: 9,
                padding: '2px 7px',
                borderRadius: 4,
                background: 'rgba(255,255,255,0.07)',
                color: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(255,255,255,0.08)',
                whiteSpace: 'nowrap',
              }}
            >
              {t}
            </span>
          ))}
          {project.techStack.length > (size === 'large' ? 5 : 3) && (
            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', alignSelf: 'center' }}>
              +{project.techStack.length - (size === 'large' ? 5 : 3)}
            </span>
          )}
        </div>
      )}

      {/* Coming soon progress */}
      {isComingSoon && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', marginBottom: 4, fontFamily: 'monospace' }}>
            LOADING... 23%
          </div>
          <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
            <div style={{ width: '23%', height: '100%', background: cfg.color, borderRadius: 2 }} />
          </div>
        </div>
      )}

      {/* Footer: last updated + buttons */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {!isComingSoon && (
          <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.25)', flexShrink: 0 }}>
            {updated ? `Updated ${updated}` : ''}
          </span>
        )}
        {isComingSoon && (
          <span style={{ fontSize: 9, color: cfg.color, letterSpacing: '0.1em', fontFamily: 'monospace' }}>
            CLASSIFIED
          </span>
        )}

        {!isComingSoon && (
          <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 10, padding: '5px 10px', borderRadius: 6,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff', textDecoration: 'none', fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              GitHub ↗
            </a>
            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 10, padding: '5px 10px', borderRadius: 6,
                  background: cfg.color,
                  color: '#000', textDecoration: 'none', fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                Demo ↗
              </a>
            ) : (
              <span
                style={{
                  fontSize: 10, padding: '5px 10px', borderRadius: 6,
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: 'rgba(255,255,255,0.2)',
                  whiteSpace: 'nowrap',
                  cursor: 'not-allowed',
                }}
              >
                Demo —
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function FloatingBillboard({
  project,
  position,
  rotation = [0, 0, 0] as [number, number, number],
  characterPosition,
  size,
}: {
  project: Project
  position: [number, number, number]
  rotation?: [number, number, number]
  characterPosition: THREE.Vector3
  size: 'large' | 'small'
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [visible, setVisible] = useState(false)
  const cfg = DIFFICULTY_CONFIG[project.difficulty]
  const panelH = size === 'large' ? 7 : 5.5
  const panelW = size === 'large' ? 10 : 8

  useFrame((s) => {
    if (!groupRef.current) return
    groupRef.current.position.y = position[1] + Math.sin(s.clock.elapsedTime * 0.5 + position[2] * 0.1) * 0.07
    const dist = characterPosition.distanceTo(new THREE.Vector3(...position))
    setVisible(dist < 35)
  })

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Frame */}
      <mesh castShadow>
        <boxGeometry args={[panelW, panelH, 0.25]} />
        <meshStandardMaterial color="#07070F" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Emissive border */}
      <mesh>
        <boxGeometry args={[panelW + 0.15, panelH + 0.15, 0.1]} />
        <meshStandardMaterial
          color={cfg.border}
          emissive={cfg.border}
          emissiveIntensity={0.6}
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* Poles */}
      {[-(panelW / 2 - 0.5), panelW / 2 - 0.5].map((x, i) => (
        <mesh key={i} position={[x, -(panelH / 2 + 2.5), 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 5, 6]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.7} metalness={0.4} />
        </mesh>
      ))}

      {/* Glow light */}
      <pointLight position={[0, 0, 2.5]} color={cfg.border} intensity={1.4} distance={18} decay={2} />

      {/* HTML panel */}
      {visible && (
        <Html
          position={[0, 0, 0.2]}
          center
          distanceFactor={size === 'large' ? 11 : 9}
          zIndexRange={[50, 0]}
          transform
        >
          <ProjectCard project={project} size={size} />
        </Html>
      )}
    </group>
  )
}

function RepoCountFloater({
  count,
  characterPosition,
}: {
  count: number
  characterPosition: THREE.Vector3
}) {
  const ref = useRef<THREE.Group>(null)
  const [opacity, setOpacity] = useState(0)

  useFrame((s) => {
    if (!ref.current) return
    ref.current.position.y = 9 + Math.sin(s.clock.elapsedTime * 0.4) * 0.1
    const dist = characterPosition.distanceTo(new THREE.Vector3(0, 9, -168))
    setOpacity(Math.max(0, Math.min(1, (30 - dist) / 20)))
  })

  return (
    <group ref={ref} position={[0, 9, -168]}>
      <Text
        fontSize={0.38}
        color="#FF85A1"
        anchorX="center"
        anchorY="middle"
        fillOpacity={opacity}
        outlineWidth={0.012}
        outlineColor="#000"
      >
        {count > 0 ? `${count} PUBLIC REPOS · github.com/${GITHUB_USERNAME}` : 'LOADING REPOSITORIES...'}
      </Text>
    </group>
  )
}

const GITHUB_USERNAME = 'bordanirav02'

export default function District4_Projects({ characterPosition, visible }: Props) {
  const { projects, loading, rateLimited } = useGitHubRepos()

  const featured = projects.filter((p) => p.featured).slice(0, 3)
  const others = projects.filter((p) => !p.featured && p.status !== 'coming-soon').slice(0, 6)
  const comingSoon = projects.filter((p) => p.status === 'coming-soon').slice(0, 2)

  // Billboard positions for featured (up to 3)
  const featuredPositions: [number, number, number][] = [
    [-13, 5.5, -177],
    [0,   5.5, -193],
    [13,  5.5, -177],
  ]
  const featuredRotations: [number, number, number][] = [
    [0, 0.25, 0],
    [0, 0, 0],
    [0, -0.25, 0],
  ]

  // Side panel positions
  const sidePositions: [number, number, number][] = [
    [-20, 4, -213], [20, 4, -213],
    [-20, 4, -225], [20, 4, -225],
    [-20, 4, -237], [20, 4, -237],
  ]
  const sideRotations: [number, number, number][] = [
    [0, 0.4, 0], [0, -0.4, 0],
    [0, 0.3, 0], [0, -0.3, 0],
    [0, 0.4, 0], [0, -0.4, 0],
  ]

  return (
    <group visible={visible}>
      {/* Ground — textured plaza */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -200]}>
        <planeGeometry args={[80, 90]} />
        <meshStandardMaterial color="#07070F" roughness={0.95} />
      </mesh>

      {/* Tile grid pattern */}
      {Array.from({ length: 9 }).map((_, row) =>
        Array.from({ length: 7 }).map((_, col) => (
          <mesh
            key={`${row}-${col}`}
            receiveShadow
            rotation={[-Math.PI / 2, 0, 0]}
            position={[(col - 3) * 9, 0.003, -163 - row * 10]}
          >
            <planeGeometry args={[8.6, 9.6]} />
            <meshStandardMaterial
              color={(row + col) % 2 === 0 ? '#0D0D1F' : '#0A0A18'}
              roughness={0.92}
              metalness={0.08}
            />
          </mesh>
        ))
      )}

      {/* Glowing ground lines */}
      {[-8, 0, 8].map((x, i) => (
        <mesh key={i} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, -200]}>
          <planeGeometry args={[0.08, 80]} />
          <meshStandardMaterial color="#6C63FF" emissive="#6C63FF" emissiveIntensity={0.5} />
        </mesh>
      ))}

      {/* Surrounding architecture */}
      <Building position={[-22, 8, -170]} width={7} height={16} depth={7} color="#080815" emissive="#4040CC" emissiveIntensity={0.12} />
      <Building position={[22, 8, -170]} width={7} height={16} depth={7} color="#080815" emissive="#4040CC" emissiveIntensity={0.12} />
      <Building position={[-22, 6, -205]} width={6} height={12} depth={6} color="#070712" emissive="#3030AA" emissiveIntensity={0.1} />
      <Building position={[22, 6, -205]} width={6} height={12} depth={6} color="#070712" emissive="#3030AA" emissiveIntensity={0.1} />
      <Building position={[-22, 5, -238]} width={6} height={10} depth={6} color="#060610" />
      <Building position={[22, 5, -238]} width={6} height={10} depth={6} color="#060610" />

      {/* NB letters on plaza floor */}
      <Text
        position={[-3, 0.04, -188]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={4}
        color="#FF85A1"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.08}
        outlineColor="#FF85A120"
      >
        N
      </Text>
      <Text
        position={[3, 0.04, -188]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={4}
        color="#FF85A1"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.08}
        outlineColor="#FF85A120"
      >
        B
      </Text>

      {/* Repo count floater */}
      <RepoCountFloater count={projects.length} characterPosition={characterPosition} />

      {/* Rate limited banner */}
      {rateLimited && (
        <Html position={[0, 7, -168]} center distanceFactor={12}>
          <div
            style={{
              background: 'rgba(216,90,48,0.15)',
              border: '1px solid rgba(216,90,48,0.4)',
              borderRadius: 6,
              padding: '6px 14px',
              fontSize: 10,
              color: '#D85A30',
              fontFamily: 'Inter, sans-serif',
              whiteSpace: 'nowrap',
            }}
          >
            Showing cached projects — GitHub API limit reached
          </div>
        </Html>
      )}

      {/* Loading state billboards */}
      {loading && (
        <>
          <LoadingBillboard position={[-13, 5.5, -177]} />
          <LoadingBillboard position={[0, 5.5, -193]} />
          <LoadingBillboard position={[13, 5.5, -177]} />
        </>
      )}

      {/* Featured project billboards */}
      {!loading &&
        featured.map((project, i) => (
          <FloatingBillboard
            key={project.id}
            project={project}
            position={featuredPositions[i] ?? [0, 5.5, -193 - i * 15]}
            rotation={featuredRotations[i] ?? [0, 0, 0]}
            characterPosition={characterPosition}
            size="large"
          />
        ))}

      {/* Side wall panels — other repos */}
      {!loading &&
        others.map((project, i) => (
          <FloatingBillboard
            key={project.id}
            project={project}
            position={sidePositions[i] ?? [0, 4, -250 - i * 12]}
            rotation={sideRotations[i] ?? [0, 0, 0]}
            characterPosition={characterPosition}
            size="small"
          />
        ))}

      {/* Coming soon teasers */}
      {!loading &&
        comingSoon.map((project, i) => (
          <FloatingBillboard
            key={project.id}
            project={project}
            position={[i === 0 ? -8 : 8, 4.5, -248]}
            rotation={[0, i === 0 ? 0.2 : -0.2, 0]}
            characterPosition={characterPosition}
            size="small"
          />
        ))}

      {/* Street lamps with blue-purple hue */}
      {[-164, -178, -192, -206, -220, -234].map((z, i) => (
        <StreetLight key={`l${i}`} position={[-9, 0, z]} lightColor="#A080FF" intensity={1.1} />
      ))}
      {[-164, -178, -192, -206, -220, -234].map((z, i) => (
        <StreetLight key={`r${i}`} position={[9, 0, z]} lightColor="#A080FF" intensity={1.1} />
      ))}

      {/* Ambient lighting */}
      <pointLight position={[0, 16, -195]} color="#1A1050" intensity={3} distance={90} />
      <pointLight position={[-15, 8, -177]} color="#EF9F27" intensity={0.8} distance={35} />
      <pointLight position={[15, 8, -195]} color="#7F77DD" intensity={0.8} distance={35} />
      <pointLight position={[0, 8, -213]} color="#D85A30" intensity={0.5} distance={30} />
    </group>
  )
}
