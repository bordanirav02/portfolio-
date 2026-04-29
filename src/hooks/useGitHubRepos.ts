import { useState, useEffect } from 'react'

const GITHUB_USERNAME = 'bordanirav02'
const GITHUB_API = 'https://api.github.com'
const CACHE_KEY = 'nirav_github_repos_cache'
const CACHE_TTL = 1000 * 60 * 10 // 10 minutes

export interface PortfolioMeta {
  title?: string
  description?: string
  longDescription?: string
  demoUrl?: string
  difficulty?: 'legendary' | 'epic' | 'rare' | 'coming-soon'
  thumbnail?: string
  techStack?: string[]
  featured?: boolean
  order?: number
  status?: 'live' | 'wip' | 'coming-soon' | 'archived'
}

export interface Project {
  id: number
  name: string
  title: string
  description: string
  longDescription: string
  githubUrl: string
  demoUrl: string | null
  stars: number
  language: string
  topics: string[]
  updatedAt: string
  difficulty: 'legendary' | 'epic' | 'rare' | 'coming-soon'
  techStack: string[]
  thumbnail: string | null
  featured: boolean
  status: 'live' | 'wip' | 'coming-soon' | 'archived'
  order: number
}

interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  stargazers_count: number
  language: string | null
  topics: string[]
  updated_at: string
  fork: boolean
  archived: boolean
  private: boolean
}

function inferDifficulty(repo: GitHubRepo, meta: PortfolioMeta): Project['difficulty'] {
  if (meta.difficulty) return meta.difficulty
  if (repo.topics.includes('coming-soon')) return 'coming-soon'
  if (repo.topics.includes('legendary') || repo.topics.includes('ai-ml')) return 'legendary'
  if (repo.topics.includes('epic') || repo.topics.includes('fullstack')) return 'epic'
  return 'rare'
}

function inferTechStack(repo: GitHubRepo, meta: PortfolioMeta): string[] {
  if (meta.techStack && meta.techStack.length > 0) return meta.techStack
  const stack: string[] = []
  if (repo.language) stack.push(repo.language)
  const techTopics = repo.topics.filter((t) =>
    [
      'react', 'typescript', 'python', 'flask', 'nodejs', 'mongodb',
      'postgresql', 'docker', 'aws', 'gcp', 'nextjs', 'tailwind',
      'stable-diffusion', 'yolov8', 'langchain', 'fastapi',
    ].includes(t)
  )
  return [...new Set([...stack, ...techTopics])]
}

async function fetchPortfolioMeta(repoName: string): Promise<PortfolioMeta> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' }
    const token = import.meta.env.VITE_GITHUB_TOKEN as string | undefined
    if (token) headers['Authorization'] = `token ${token}`

    const url = `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repoName}/main/portfolio.json`
    const res = await fetch(url, { headers })
    if (!res.ok) return {}
    return await res.json() as PortfolioMeta
  } catch {
    return {}
  }
}

function repoToProject(repo: GitHubRepo, meta: PortfolioMeta): Project {
  return {
    id: repo.id,
    name: repo.name,
    title: meta.title ?? repo.name.replace(/-/g, ' ').replace(/_/g, ' '),
    description: meta.description ?? repo.description ?? 'No description provided.',
    longDescription: meta.longDescription ?? meta.description ?? repo.description ?? '',
    githubUrl: repo.html_url,
    demoUrl: meta.demoUrl ?? repo.homepage ?? null,
    stars: repo.stargazers_count,
    language: repo.language ?? 'Unknown',
    topics: repo.topics,
    updatedAt: repo.updated_at,
    difficulty: inferDifficulty(repo, meta),
    techStack: inferTechStack(repo, meta),
    thumbnail: meta.thumbnail ?? null,
    featured: meta.featured ?? repo.topics.includes('featured'),
    status: meta.status ?? (repo.topics.includes('coming-soon') ? 'coming-soon' : 'live'),
    order: meta.order ?? 999,
  }
}

export function useGitHubRepos() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rateLimited, setRateLimited] = useState(false)

  useEffect(() => {
    async function load() {
      // Check session cache
      try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        if (cached) {
          const parsed = JSON.parse(cached) as { data: Project[]; timestamp: number }
          if (Date.now() - parsed.timestamp < CACHE_TTL) {
            setProjects(parsed.data)
            setLoading(false)
            return
          }
        }
      } catch {
        // ignore cache errors
      }

      try {
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github.v3+json',
        }
        const token = import.meta.env.VITE_GITHUB_TOKEN as string | undefined
        if (token) headers['Authorization'] = `token ${token}`

        const res = await fetch(
          `${GITHUB_API}/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=50&type=public`,
          { headers }
        )

        if (res.status === 403 || res.status === 429) {
          setRateLimited(true)
          throw new Error('GitHub API rate limit reached')
        }
        if (!res.ok) throw new Error(`GitHub API error: ${res.status}`)

        const repos = (await res.json()) as GitHubRepo[]
        const relevant = repos.filter(
          (r) => !r.fork && !r.private && !r.topics.includes('hidden')
        )

        const metaResults = await Promise.allSettled(
          relevant.map((r) => fetchPortfolioMeta(r.name))
        )

        const projectList: Project[] = relevant
          .map((repo, i) => {
            const m = metaResults[i].status === 'fulfilled' ? metaResults[i].value : {}
            return repoToProject(repo, m as PortfolioMeta)
          })
          .sort((a, b) => {
            if (a.featured && !b.featured) return -1
            if (!a.featured && b.featured) return 1
            if (a.order !== b.order) return a.order - b.order
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          })

        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data: projectList, timestamp: Date.now() })
          )
        } catch {
          // ignore storage errors
        }

        setProjects(projectList)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load projects'
        setError(msg)
        setProjects(FALLBACK_PROJECTS)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return { projects, loading, error, rateLimited }
}

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    name: 'ai-interior-designer-v2',
    title: 'AI Interior Designer v2',
    description: 'AI-powered room redesign using Stable Diffusion + ControlNet on A100 GPU.',
    longDescription:
      'Upload any room photo and select a design style. The pipeline uses YOLOv8 for object detection, SAM for segmentation, and Stable Diffusion v1.5 + ControlNet for AI-powered redesign running on Google Colab A100 GPU.',
    githubUrl: 'https://github.com/bordanirav02/ai-interior-designer-v2',
    demoUrl: null,
    stars: 0,
    language: 'Python',
    topics: ['ai-ml', 'featured', 'stable-diffusion', 'react', 'flask'],
    updatedAt: new Date().toISOString(),
    difficulty: 'legendary',
    techStack: ['React', 'Flask', 'Python', 'Stable Diffusion', 'ControlNet', 'YOLOv8', 'SAM', 'Firebase'],
    thumbnail: null,
    featured: true,
    status: 'live',
    order: 1,
  },
  {
    id: 2,
    name: 'techhub',
    title: 'TechHub E-Commerce',
    description: 'Full-stack e-commerce with real user base, Stripe payments & AWS S3.',
    longDescription:
      'Complete e-commerce platform built with React, Node.js, PostgreSQL. Features product listings, shopping cart, Stripe checkout flow, admin dashboard, and AWS S3 image storage.',
    githubUrl: 'https://github.com/bordanirav02',
    demoUrl: null,
    stars: 0,
    language: 'TypeScript',
    topics: ['fullstack', 'featured', 'react', 'nodejs', 'postgresql'],
    updatedAt: new Date().toISOString(),
    difficulty: 'epic',
    techStack: ['React', 'Node.js', 'PostgreSQL', 'Stripe', 'AWS S3', 'TypeScript'],
    thumbnail: null,
    featured: true,
    status: 'live',
    order: 2,
  },
  {
    id: 3,
    name: 'stealth-project',
    title: 'Stealth Project',
    description: '████████████████████',
    longDescription: 'CLASSIFIED',
    githubUrl: 'https://github.com/bordanirav02',
    demoUrl: null,
    stars: 0,
    language: 'Unknown',
    topics: ['coming-soon', 'featured'],
    updatedAt: new Date().toISOString(),
    difficulty: 'coming-soon',
    techStack: [],
    thumbnail: null,
    featured: true,
    status: 'coming-soon',
    order: 3,
  },
]
